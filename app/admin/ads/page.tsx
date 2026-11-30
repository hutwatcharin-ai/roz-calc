// /admin/ads -- banner clicks as they happen, for the owner (30 Nov 2026).
// Local only: 404 unless ENABLE_ADMIN=1 (lib/admin), never indexed. Open it
// from a phone through the Tailscale preview.
//
// Today's clicks come from ad_clicks, written by /go/ad/[id] on every click
// on the live site. Impressions only GA4 has (the reader's browser sends
// them), and GA4's daily numbers settle hours late, so those are shown up to
// yesterday, beside GA4's own click count for the same days. GA4 answers are
// kept for GA_TTL_MS: the page refreshes every 15 s and GA4 has a daily quota.

import './page.css';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import data from '@/data/ads.json';
import { thaiDay, thaiDayStart } from '@/lib/ad-clicks';
import { adminEnabled } from '@/lib/admin';
import type { Ad, AdSlot } from '@/lib/ads';
import { eventsByAd } from '@/lib/ga4-report';
import { supabaseAdmin } from '@/lib/supabase';
import Refresh from './Refresh';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export const metadata: Metadata = {
  title: 'ยอดกดแบนเนอร์',
  robots: { index: false, follow: false },
};

const SLOT_TH: Record<AdSlot, string> = {
  top: 'บนสุดทุกหน้า',
  inline: 'แทรกในเนื้อหา',
  list: 'ตารางการ์ดหน้ามอนสเตอร์',
  detail: 'หน้ารายละเอียด',
  bonus: 'Cash Shop แพตช์ อีเวนต์',
  guide: 'ท้ายไกด์อาชีพ',
};
const SLOT_ORDER = Object.keys(SLOT_TH) as AdSlot[];

const GA_TTL_MS = 10 * 60000;
type GaNumbers = { yView: Record<string, number>; yClick: Record<string, number>; allView: Record<string, number>; allClick: Record<string, number> };
let gaCache: { key: string; at: number; value: GaNumbers } | null = null;

async function gaNumbers(ids: string[], from: string): Promise<GaNumbers> {
  const key = ids.join(',') + from;
  if (gaCache && gaCache.key === key && Date.now() - gaCache.at < GA_TTL_MS) return gaCache.value;
  // A campaign whose counting starts today or later has no GA4 days yet.
  const started = from < thaiDay();
  const none = async () => ({});
  const [yView, yClick, allView, allClick] = await Promise.all([
    eventsByAd('banner_impression', ids, 'yesterday', 'yesterday'),
    eventsByAd('banner_click', ids, 'yesterday', 'yesterday'),
    started ? eventsByAd('banner_impression', ids, from, 'yesterday') : none(),
    started ? eventsByAd('banner_click', ids, from, 'yesterday') : none(),
  ]);
  const value = { yView, yClick, allView, allClick };
  gaCache = { key, at: Date.now(), value };
  return value;
}

type Click = { at: string; ad_id: string; slot: string; device: string; from_path: string | null; bot: string | null };

const n = (x: number | undefined) => (x ?? 0).toLocaleString('th-TH');
const pct = (clicks: number | undefined, views: number | undefined) => (views ? `${(((clicks ?? 0) / views) * 100).toFixed(2)}%` : '–');
const clock = (iso: string) => new Date(iso).toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour12: false });

export default async function AdsAdminPage() {
  if (!adminEnabled()) notFound();

  const today = thaiDay();
  const live = (data.ads as Ad[]).filter((ad) => ad.starts <= today && ad.ends >= today);
  const ids = live.map((ad) => ad.id);
  const from = live.reduce((d, ad) => {
    const start = ad.countFrom ?? ad.starts;
    return start < d ? start : d;
  }, today);

  const db = supabaseAdmin();
  const [todayRes, latestRes] = await Promise.all([
    db.from('ad_clicks').select('at, ad_id, slot, device, from_path, bot').gte('at', thaiDayStart(today)).order('at', { ascending: false }).limit(5000),
    db.from('ad_clicks').select('at, ad_id, slot, device, from_path, bot').is('bot', null).order('at', { ascending: false }).limit(20),
  ]);
  const dbError = todayRes.error?.message ?? latestRes.error?.message ?? null;
  const todayRows = (todayRes.data ?? []) as Click[];
  const latest = (latestRes.data ?? []) as Click[];

  let ga: GaNumbers | null = null;
  let gaError: string | null = null;
  try {
    ga = await gaNumbers(ids, from);
  } catch (error) {
    gaError = error instanceof Error ? error.message : String(error);
  }

  const people = todayRows.filter((r) => !r.bot);
  const bots = todayRows.filter((r) => r.bot);
  const byAd = (rows: Click[], id: string) => rows.filter((r) => r.ad_id === id).length;
  const botNames = Object.entries(
    bots.reduce<Record<string, number>>((m, r) => ({ ...m, [r.bot as string]: (m[r.bot as string] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]);
  const slotOf = (id: string) => live.find((ad) => ad.id === id)?.slot;
  const sorted = [...live].sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  const sum = (m: Record<string, number> | undefined) => ids.reduce((s, id) => s + (m?.[id] ?? 0), 0);

  return (
    <main className="shell aa">
      <h1>ยอดกดแบนเนอร์</h1>
      <Refresh seconds={15} at={clock(new Date().toISOString())} />

      {dbError && <p className="aa__err">อ่านฐานข้อมูลไม่ได้: {dbError}</p>}
      {gaError && <p className="aa__err">อ่าน GA4 ไม่ได้: {gaError}</p>}

      <section className="aa__big">
        <div>
          <b>{n(people.length)}</b>
          <span>คลิกวันนี้ (คน)</span>
        </div>
        <div>
          <b>{n(people.filter((r) => r.device === 'mobile').length)}</b>
          <span>จากมือถือ</span>
        </div>
        <div>
          <b>{n(bots.length)}</b>
          <span>บอตที่กรองออก</span>
        </div>
      </section>

      <ul className="aa__slots">
        {sorted.map((ad) => (
          <li key={ad.id}>
            <div className="aa__slot">
              <b>{SLOT_TH[ad.slot]}</b>
              <small>{ad.advertiser}</small>
            </div>
            <div className="aa__today">
              <b>{n(byAd(people, ad.id))}</b>
              <small>กดวันนี้</small>
            </div>
            <div className="aa__ga">
              <span>
                เมื่อวาน: เห็น {n(ga?.yView[ad.id])} · กด {n(ga?.yClick[ad.id])} · {pct(ga?.yClick[ad.id], ga?.yView[ad.id])}
              </span>
              <span>
                ตั้งแต่ {from}: เห็น {n(ga?.allView[ad.id])} · กด {n(ga?.allClick[ad.id])} · {pct(ga?.allClick[ad.id], ga?.allView[ad.id])}
              </span>
            </div>
          </li>
        ))}
        <li className="aa__total">
          <div className="aa__slot">
            <b>รวมทุกจุด</b>
          </div>
          <div className="aa__today">
            <b>{n(people.length)}</b>
            <small>กดวันนี้</small>
          </div>
          <div className="aa__ga">
            <span>
              เมื่อวาน: เห็น {n(sum(ga?.yView))} · กด {n(sum(ga?.yClick))} · {pct(sum(ga?.yClick), sum(ga?.yView))}
            </span>
            <span>
              ตั้งแต่ {from}: เห็น {n(sum(ga?.allView))} · กด {n(sum(ga?.allClick))} · {pct(sum(ga?.allClick), sum(ga?.allView))}
            </span>
          </div>
        </li>
      </ul>
      <p className="aa__note">
        &quot;กดวันนี้&quot; นับเองทุกคลิก ไม่รวมบอต ตัวเลข GA4 มาช้าหลายชั่วโมง จึงแสดงถึงเมื่อวาน และคลิกก่อน 30 พ.ย. 2569
        ยังรวมบอตอยู่
      </p>

      <h2>คลิกล่าสุด</h2>
      {latest.length ? (
        <ol className="aa__list">
          {latest.map((c, i) => (
            <li key={`${c.at}-${i}`}>
              <time>{clock(c.at)}</time>
              <span>{SLOT_TH[(slotOf(c.ad_id) ?? c.slot) as AdSlot] ?? c.slot}</span>
              <span className="aa__dev">{c.device === 'mobile' ? 'มือถือ' : 'คอม'}</span>
              <span className="aa__from">{c.from_path ?? '–'}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="aa__note">ยังไม่มีคลิก</p>
      )}

      {botNames.length > 0 && (
        <>
          <h2>บอตวันนี้</h2>
          <p className="aa__note">{botNames.map(([name, count]) => `${name} ${count}`).join(' · ')}</p>
        </>
      )}
    </main>
  );
}
