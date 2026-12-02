// /admin/ads -- banner clicks as they happen, for the owner (30 Nov 2026), with
// a range, slot and device filter, charts and a click-through rate per slot
// (owner, 2 Dec 2026: to show the shop what it gets, and to price each slot).
// Local only: 404 unless ENABLE_ADMIN=1 (lib/admin), never indexed. Open it
// from a phone through the Tailscale preview.
//
// Filters live in the URL, so the 15 s refresh (Refresh.tsx) keeps them and a
// filtered view can be bookmarked. Clicks come from ad_clicks, written by
// /go/ad/[id] on every click on the live site; views only GA4 has, and they
// settle hours late, so GA4 is read up to yesterday and its answers are kept
// for GA_TTL_MS -- the page refreshes every 15 s and GA4 has a daily quota.
// The sums are lib/ad-stats; the charts are plain SVG.

import './page.css';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import data from '@/data/ads.json';
import { thaiDay, thaiDayStart } from '@/lib/ad-clicks';
import { buildStats, type ClickRow, type Device, type Stats, type ViewRow } from '@/lib/ad-stats';
import { adminEnabled } from '@/lib/admin';
import type { Ad, AdSlot } from '@/lib/ads';
import { fetchAllRows } from '@/lib/fetch-all-rows';
import { impressionRows } from '@/lib/ga4-report';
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
// One colour per slot, the same in every chart and legend.
const SLOT_COLOUR: Record<AdSlot, string> = {
  top: '#39e6ff',
  inline: '#ff3fa4',
  list: '#ffe14d',
  detail: '#7cff6b',
  bonus: '#b48cff',
  guide: '#ff9a3d',
};

const addDays = (day: string, n: number) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

const GA_TTL_MS = 10 * 60000;
const gaCache = new Map<string, { at: number; rows: ViewRow[] }>();

async function gaViews(ids: string[], from: string, to: string): Promise<ViewRow[]> {
  const yesterday = addDays(thaiDay(), -1);
  const end = to < yesterday ? to : yesterday;
  if (from > end || !ids.length) return [];
  const key = `${ids.join(',')}|${from}|${end}`;
  const hit = gaCache.get(key);
  if (hit && Date.now() - hit.at < GA_TTL_MS) return hit.rows;
  const rows = await impressionRows(ids, from, end);
  gaCache.set(key, { at: Date.now(), rows });
  return rows;
}

type Search = { range?: string; from?: string; to?: string; slot?: string; device?: string };
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const n = (x: number) => x.toLocaleString('th-TH');
const pct = (r: number | null) => (r === null ? '–' : `${(r * 100).toFixed(2)}%`);
const clock = (iso: string) => new Date(iso).toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour12: false });
const shortDay = (day: string) => `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`;

export default async function AdsAdminPage({ searchParams }: { searchParams: Search }) {
  if (!adminEnabled()) notFound();

  const today = thaiDay();
  const ads = (data.ads as Ad[]).filter((ad) => ad.ends >= addDays(today, -400));
  const live = ads.filter((ad) => ad.starts <= today && ad.ends >= today);
  const campaignFrom = live.reduce((d, ad) => {
    const start = ad.countFrom ?? ad.starts;
    return start < d ? start : d;
  }, today);

  // The range: today, the last 7 days, the campaign so far, or two dates.
  const range = ['today', '7d', 'campaign', 'custom'].includes(searchParams.range ?? '') ? searchParams.range! : 'campaign';
  let from = range === 'today' ? today : range === '7d' ? addDays(today, -6) : campaignFrom;
  let to = today;
  if (range === 'custom') {
    if (searchParams.from && DAY_RE.test(searchParams.from)) from = searchParams.from;
    if (searchParams.to && DAY_RE.test(searchParams.to)) to = searchParams.to;
    if (to > today) to = today;
    if (from > to) from = to;
  }
  const slot = SLOT_ORDER.includes(searchParams.slot as AdSlot) ? (searchParams.slot as AdSlot) : null;
  const device: Device | null = searchParams.device === 'mobile' || searchParams.device === 'desktop' ? searchParams.device : null;

  const ids = ads.map((ad) => ad.id);
  const slotOf = (id: string) => ads.find((ad) => ad.id === id)?.slot;

  const db = supabaseAdmin();
  const [clicksRes, latestRes] = await Promise.all([
    fetchAllRows<ClickRow & { id: number }>((a, b) =>
      db
        .from('ad_clicks')
        .select('id, at, ad_id, slot, device, from_path, bot')
        .gte('at', thaiDayStart(from))
        .lt('at', thaiDayStart(addDays(to, 1)))
        .order('id')
        .range(a, b),
    ),
    db.from('ad_clicks').select('at, ad_id, slot, device, from_path, bot').is('bot', null).order('at', { ascending: false }).limit(20),
  ]);
  const dbError = clicksRes.error?.message ?? latestRes.error?.message ?? null;

  let views: ViewRow[] = [];
  let gaError: string | null = null;
  try {
    views = await gaViews(ids, from, to);
  } catch (error) {
    gaError = error instanceof Error ? error.message : String(error);
  }

  const stats = buildStats(clicksRes.data ?? [], views, slotOf, { from, to, slot, device });
  const botNames = Object.entries(
    (clicksRes.data ?? []).filter((r) => r.bot).reduce<Record<string, number>>((m, r) => ({ ...m, [r.bot!]: (m[r.bot!] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]);
  const latest = ((latestRes.data ?? []) as ClickRow[]).filter((r) => (!slot || r.slot === slot) && (!device || r.device === device));

  // A link to this page with one filter changed and the rest kept.
  const href = (change: Partial<Search>) => {
    const next: Search = { range, slot: slot ?? undefined, device: device ?? undefined, ...(range === 'custom' ? { from, to } : {}), ...change };
    const q = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]);
    return `/admin/ads${q.size ? `?${q}` : ''}`;
  };
  const chip = (label: string, change: Partial<Search>, on: boolean) => (
    <Link key={label} href={href(change)} className={on ? 'aa__chip is-on' : 'aa__chip'} scroll={false}>
      {label}
    </Link>
  );
  const usedSlots = SLOT_ORDER.filter((s) => live.some((ad) => ad.slot === s) || stats.slots.some((x) => x.slot === s));

  return (
    <main className="shell aa">
      <h1>ยอดกดแบนเนอร์</h1>
      <Refresh seconds={15} at={clock(new Date().toISOString())} />

      {dbError && <p className="aa__err">อ่านฐานข้อมูลไม่ได้: {dbError}</p>}
      {gaError && <p className="aa__err">อ่าน GA4 ไม่ได้: {gaError}</p>}

      <section className="aa__filters" aria-label="ตัวกรอง">
        <div className="aa__row">
          <span className="aa__label">ช่วง</span>
          {chip('วันนี้', { range: 'today', from: undefined, to: undefined }, range === 'today')}
          {chip('7 วัน', { range: '7d', from: undefined, to: undefined }, range === '7d')}
          {chip(`ทั้งแคมเปญ (ตั้งแต่ ${shortDay(campaignFrom)})`, { range: 'campaign', from: undefined, to: undefined }, range === 'campaign')}
          <form action="/admin/ads" className="aa__dates">
            <input type="hidden" name="range" value="custom" />
            {slot && <input type="hidden" name="slot" value={slot} />}
            {device && <input type="hidden" name="device" value={device} />}
            <input type="date" name="from" defaultValue={from} max={today} aria-label="ตั้งแต่" />
            <span>–</span>
            <input type="date" name="to" defaultValue={to} max={today} aria-label="ถึง" />
            <button type="submit" className={range === 'custom' ? 'aa__chip is-on' : 'aa__chip'}>ดู</button>
          </form>
        </div>
        <div className="aa__row">
          <span className="aa__label">จุด</span>
          {chip('ทุกจุด', { slot: undefined }, !slot)}
          {usedSlots.map((s) => chip(SLOT_TH[s], { slot: s }, slot === s))}
        </div>
        <div className="aa__row">
          <span className="aa__label">เครื่อง</span>
          {chip('ทั้งหมด', { device: undefined }, !device)}
          {chip('มือถือ', { device: 'mobile' }, device === 'mobile')}
          {chip('คอม', { device: 'desktop' }, device === 'desktop')}
        </div>
      </section>

      <p className="aa__range">
        {from === to ? from : `${from} ถึง ${to}`} · {stats.days.length} วัน
      </p>

      <section className="aa__big">
        <div>
          <b>{n(stats.clicks)}</b>
          <span>คลิก (คน)</span>
        </div>
        <div>
          <b>{n(stats.views)}</b>
          <span>ครั้งที่เห็น (GA4 ถึงเมื่อวาน)</span>
        </div>
        <div>
          <b>{pct(stats.ctr)}</b>
          <span>อัตราคลิก</span>
        </div>
        <div className="aa__dim">
          <b>{n(stats.bots)}</b>
          <span>บอตที่กรองออก</span>
        </div>
      </section>

      <h2>คลิกรายวัน</h2>
      <DailyChart stats={stats} />
      <p className="aa__legend">
        {usedSlots.filter((s) => !slot || s === slot).map((s) => (
          <span key={s}>
            <i style={{ background: SLOT_COLOUR[s] }} />
            {SLOT_TH[s]}
          </span>
        ))}
        <span>
          <i className="aa__viewline" />
          ครั้งที่เห็น (แกนขวา)
        </span>
      </p>

      <h2>แต่ละจุด</h2>
      <table className="aa__table">
        <thead>
          <tr>
            <th>จุด</th>
            <th>เห็น</th>
            <th>คลิก</th>
            <th>อัตราคลิก</th>
          </tr>
        </thead>
        <tbody>
          {stats.slots.map((s) => (
            <tr key={s.slot}>
              <td>
                <i style={{ background: SLOT_COLOUR[s.slot as AdSlot] ?? '#888' }} />
                {SLOT_TH[s.slot as AdSlot] ?? s.slot}
              </td>
              <td>{n(s.views)}</td>
              <td>{n(s.clicks)}</td>
              <td>{pct(s.ctr)}</td>
            </tr>
          ))}
          {stats.slots.length === 0 && (
            <tr>
              <td colSpan={4}>ยังไม่มีข้อมูลในช่วงนี้</td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="aa__note">อัตราคลิกนับเฉพาะวันที่ GA4 ส่งยอดเห็นมาแล้ว วันนี้จึงยังไม่อยู่ในอัตราคลิก</p>

      <div className="aa__two">
        <section>
          <h2>กดจากหน้าไหน</h2>
          {stats.pages.length ? (
            <ol className="aa__pages">
              {stats.pages.map((p) => (
                <li key={p.path}>
                  <span>{p.path}</span>
                  <b>{n(p.clicks)}</b>
                  <i style={{ width: `${(p.clicks / stats.pages[0].clicks) * 100}%` }} />
                </li>
              ))}
            </ol>
          ) : (
            <p className="aa__note">ยังไม่มีคลิก</p>
          )}
        </section>
        <section>
          <h2>กดช่วงไหนของวัน</h2>
          <HourChart hours={stats.hours} />
          <p className="aa__note">
            มือถือ {n(stats.devices.mobile)} · คอม {n(stats.devices.desktop)}
          </p>
        </section>
      </div>

      <h2>คลิกล่าสุด</h2>
      {latest.length ? (
        <ol className="aa__list">
          {latest.map((c, i) => (
            <li key={`${c.at}-${i}`}>
              <time>{clock(c.at)}</time>
              <span>{SLOT_TH[(slotOf(c.ad_id) ?? c.slot) as AdSlot] ?? c.slot}</span>
              <span className="aa__dev">{c.device === 'mobile' ? 'มือถือ' : 'คอม'}</span>
              <span className="aa__from">
                {new Date(c.at).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short' })} · {c.from_path ?? '–'}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="aa__note">ยังไม่มีคลิก</p>
      )}

      {botNames.length > 0 && (
        <>
          <h2>บอตในช่วงนี้</h2>
          <p className="aa__note">{botNames.map(([name, count]) => `${name} ${count}`).join(' · ')}</p>
        </>
      )}
    </main>
  );
}

// Stacked bars of clicks per slot per day, with GA4's views as a line on its
// own scale (views run in the hundreds, clicks in ones and tens).
function DailyChart({ stats }: { stats: Stats }) {
  const W = 640;
  const H = 200;
  const pad = { l: 28, r: 40, t: 10, b: 22 };
  const days = stats.daily;
  const maxClicks = Math.max(1, ...days.map((d) => d.clicks));
  const maxViews = Math.max(1, ...days.map((d) => d.views ?? 0));
  const bw = (W - pad.l - pad.r) / days.length;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / maxClicks);
  const yv = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / maxViews);
  const every = Math.ceil(days.length / 10);
  const line = days
    .map((d, i) => (d.views === null ? null : `${pad.l + bw * i + bw / 2},${yv(d.views)}`))
    .filter(Boolean)
    .join(' ');
  return (
    <div className="aa__chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="กราฟคลิกรายวัน">
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={pad.l} x2={W - pad.r} y1={y(maxClicks * f)} y2={y(maxClicks * f)} className="aa__grid" />
            <text x={pad.l - 4} y={y(maxClicks * f) + 4} textAnchor="end" className="aa__axis">
              {Math.round(maxClicks * f)}
            </text>
            <text x={W - pad.r + 4} y={yv(maxViews * f) + 4} className="aa__axis aa__axis--views">
              {Math.round(maxViews * f)}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          let top = 0;
          return (
            <g key={d.day}>
              {SLOT_ORDER.map((s) => {
                const v = d.bySlot[s] ?? 0;
                if (!v) return null;
                const y0 = y(top + v);
                const h = y(top) - y0;
                top += v;
                return <rect key={s} x={pad.l + bw * i + bw * 0.15} y={y0} width={bw * 0.7} height={h} fill={SLOT_COLOUR[s]} />;
              })}
              {d.clicks > 0 && (
                <text x={pad.l + bw * i + bw / 2} y={y(d.clicks) - 3} textAnchor="middle" className="aa__val">
                  {d.clicks}
                </text>
              )}
              {i % every === 0 && (
                <text x={pad.l + bw * i + bw / 2} y={H - 6} textAnchor="middle" className="aa__axis">
                  {shortDay(d.day)}
                </text>
              )}
            </g>
          );
        })}
        {line && <polyline points={line} className="aa__line" />}
        {days.map((d, i) =>
          d.views === null ? null : <circle key={d.day} cx={pad.l + bw * i + bw / 2} cy={yv(d.views)} r={2.5} className="aa__dot" />,
        )}
      </svg>
    </div>
  );
}

function HourChart({ hours }: { hours: number[] }) {
  const W = 320;
  const H = 120;
  const max = Math.max(1, ...hours);
  const bw = (W - 8) / 24;
  return (
    <div className="aa__chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="กราฟคลิกตามชั่วโมง">
        {hours.map((v, h) => {
          const bh = (H - 22) * (v / max);
          return (
            <g key={h}>
              <rect x={4 + bw * h + 1} y={H - 18 - bh} width={bw - 2} height={bh} className="aa__hour" />
              {h % 3 === 0 && (
                <text x={4 + bw * h + bw / 2} y={H - 4} textAnchor="middle" className="aa__axis">
                  {h}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
