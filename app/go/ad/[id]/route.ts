// Every advertising click passes through here on its way out, so the click
// count is ours rather than the advertiser's word, and an ad blocker cannot
// hide it the way it hides GA4.
//
// The count itself still goes to GA4, server side, through the Measurement
// Protocol -- which needs GA4_API_SECRET (GA4 admin > Data Streams > Measurement
// Protocol API secrets). Without it the redirect still works and the click
// simply goes uncounted, because sending a reader to a dead end to record a
// number would be the wrong trade.
//
// Each click is also written to ad_clicks (supabase/migrations/0011), which
// /admin/ads reads to show clicks as they happen (owner, 30 Nov 2026). Link
// previews and crawlers (lib/ad-clicks botName) are written with their name
// and NOT sent to GA4, so the advertiser's weekly report counts people only.
// Both writes run together and the database gets CLICK_WRITE_MS at most: a
// slow database costs us a row, never the reader's wait.

import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { botName, deviceOf, fromPath } from '@/lib/ad-clicks';
import { liveAd } from '@/lib/ads';
import { adminEnabled } from '@/lib/admin';
import { SITE_URL } from '@/lib/site';
import { supabaseAdmin } from '@/lib/supabase';

const CLICK_WRITE_MS = 1500;

async function recordClick(row: { ad_id: string; slot: string; device: string; from_path: string | null; bot: string | null }) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const write = supabaseAdmin()
    .from('ad_clicks')
    .insert(row)
    .then(({ error }) => {
      if (error) console.error('ad click not stored', error.message);
    });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<void>((resolve) => {
    timer = setTimeout(() => {
      console.error('ad click store too slow, skipped');
      resolve();
    }, CLICK_WRITE_MS);
  });
  await Promise.race([write, late]);
  clearTimeout(timer);
}

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const today = new Date().toISOString().slice(0, 10);
  // Any slot: this looked in top and inline only, so a sold detail banner
  // would have sent its clicks to /advertise.
  const ad = liveAd(params.id, today);
  // SITE_URL, not request.url: behind the proxy the request carries the
  // container's own host, and the fallback sent readers to localhost:3000
  // (seen on production, 23 Sep 2026).
  if (!ad) return NextResponse.redirect(new URL('/advertise', SITE_URL), 302);

  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const secret = process.env.GA4_API_SECRET;
  // Not on our own machines: a click on the preview or a dev server is us
  // testing the link. Told apart by ENABLE_ADMIN (lib/admin), which only the
  // PC has, not by the Host header: behind Coolify's proxy the request can
  // carry the container's address, and a Host test (devHost, 27 Nov 2026)
  // may have been dropping every live click since -- GA4 has 0 clicks from
  // 28 Nov on 9,755 impressions.
  if (adminEnabled()) return NextResponse.redirect(ad.href, 302);
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').replace(/:\d+$/, '');

  const ua = request.headers.get('user-agent');
  const bot = botName(ua, request.method);
  // What happened to the GA4 send, on the redirect as x-ga-click: GA4 had no
  // clicks from 28 Nov 2026 although ad_clicks had people clicking, and the
  // server's logs are not readable from here (1 Dec 2026). The Measurement
  // Protocol answers 2xx even to a wrong secret, so the header also carries
  // the first 8 hex of the secret's SHA-256 to compare with the PC's copy --
  // not the secret, and not enough to recover it.
  const secretTag = secret ? createHash('sha256').update(secret).digest('hex').slice(0, 8) : 'none';
  let gaResult = 'not-tried';
  const sendToGa = async () => {
    if (bot) return void (gaResult = `skipped-bot:${bot}`);
    if (!gaId || !secret) return void (gaResult = `no-config:id=${gaId ? 'yes' : 'no'},secret=${secret ? 'yes' : 'no'}`);
    const started = Date.now();
    try {
      const res = await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${gaId}&api_secret=${secret}`, {
        method: 'POST',
        body: JSON.stringify({
          // No cookie is read here, so each click is its own anonymous client:
          // the number of clicks is what the report needs, not who made them.
          client_id: `${Date.now()}.${Math.floor(Math.random() * 1e9)}`,
          events: [{ name: 'banner_click', params: { ad_id: ad.id, ad_slot: ad.slot, advertiser: ad.advertiser } }],
        }),
        signal: AbortSignal.timeout(CLICK_WRITE_MS),
      });
      gaResult = `sent:${res.status}:${Date.now() - started}ms`;
    } catch (error) {
      gaResult = `failed:${error instanceof Error ? error.name : 'error'}:${Date.now() - started}ms`;
      console.error('ad click not counted', error);
    }
  };
  await Promise.all([
    sendToGa(),
    recordClick({ ad_id: ad.id, slot: ad.slot, device: deviceOf(ua), from_path: fromPath(request.headers.get('referer'), host), bot }),
  ]);

  const out = NextResponse.redirect(ad.href, 302);
  out.headers.set('x-ga-click', `${gaResult};id=${gaId ?? 'none'};secret=${secretTag}`);
  out.headers.set('cache-control', 'no-store');
  return out;
}
