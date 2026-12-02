// The numbers /admin/ads shows for a chosen range, slot and device (owner,
// 2 Dec 2026: "ดูได้ละเอียดกว่านี้ ... filter ได้ มีกราฟ"). Pure: the page
// reads ad_clicks and GA4, this turns the rows into what is drawn.
//
// Clicks are ours (ad_clicks, people only unless counting bots); views are
// GA4's, which arrive hours late, so a click-through rate is only worked out
// over days GA4 has views for -- today's clicks over yesterday's views would
// read as a jump that is not there.

import { thaiDay } from '@/lib/ad-clicks';

export type Device = 'mobile' | 'desktop';

export interface ClickRow {
  at: string;
  ad_id: string;
  slot: string;
  device: string;
  from_path: string | null;
  bot: string | null;
}

/** One GA4 impression count: a Thai day, an ad, a device. */
export interface ViewRow {
  day: string;
  adId: string;
  device: Device;
  views: number;
}

export interface StatsFilter {
  from: string; // Thai day, inclusive
  to: string; // Thai day, inclusive
  slot: string | null;
  device: Device | null;
}

export interface Stats {
  days: string[];
  clicks: number;
  bots: number;
  views: number;
  /** Clicks on the days GA4 has views for, the top of the click-through rate. */
  clicksOnViewedDays: number;
  ctr: number | null;
  /** Per day: clicks per slot and the day's views. */
  daily: { day: string; bySlot: Record<string, number>; clicks: number; views: number | null }[];
  slots: { slot: string; clicks: number; views: number; ctr: number | null }[];
  pages: { path: string; clicks: number }[];
  hours: number[];
  devices: Record<Device, number>;
}

/** Every Thai day from `from` to `to`, inclusive. */
export function dayRange(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = new Date(from + 'T00:00:00Z'); d <= new Date(to + 'T00:00:00Z'); d = new Date(+d + 86400000)) {
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/** The hour of the day in Thailand, 0-23. */
export function thaiHour(iso: string): number {
  return (new Date(iso).getUTCHours() + 7) % 24;
}

const rate = (clicks: number, views: number) => (views > 0 ? clicks / views : null);

export function buildStats(
  clickRows: ClickRow[],
  viewRows: ViewRow[],
  slotOf: (adId: string) => string | undefined,
  f: StatsFilter,
): Stats {
  const days = dayRange(f.from, f.to);
  const inRange = (day: string) => day >= f.from && day <= f.to;
  const keep = (slot: string | undefined, device: string) =>
    (!f.slot || slot === f.slot) && (!f.device || device === f.device);

  const rows = clickRows.filter((r) => inRange(thaiDay(new Date(r.at))) && keep(r.slot, r.device));
  const people = rows.filter((r) => !r.bot);
  const views = viewRows.filter((v) => inRange(v.day) && keep(slotOf(v.adId), v.device));

  const viewsByDay = new Map<string, number>();
  for (const v of views) viewsByDay.set(v.day, (viewsByDay.get(v.day) ?? 0) + v.views);

  const daily = days.map((day) => ({ day, bySlot: {} as Record<string, number>, clicks: 0, views: viewsByDay.get(day) ?? null }));
  const at = new Map(daily.map((d) => [d.day, d]));
  const hours = Array.from({ length: 24 }, () => 0);
  const pages = new Map<string, number>();
  const devices: Record<Device, number> = { mobile: 0, desktop: 0 };
  for (const r of people) {
    const d = at.get(thaiDay(new Date(r.at)))!;
    d.clicks += 1;
    d.bySlot[r.slot] = (d.bySlot[r.slot] ?? 0) + 1;
    hours[thaiHour(r.at)] += 1;
    const path = r.from_path ?? '(ไม่รู้หน้า)';
    pages.set(path, (pages.get(path) ?? 0) + 1);
    if (r.device === 'mobile' || r.device === 'desktop') devices[r.device] += 1;
  }

  const viewedDays = new Set(viewsByDay.keys());
  const clicksOnViewedDays = people.filter((r) => viewedDays.has(thaiDay(new Date(r.at)))).length;
  const totalViews = views.reduce((s, v) => s + v.views, 0);

  const slotNames = new Set<string>([...people.map((r) => r.slot), ...views.map((v) => slotOf(v.adId)).filter((s): s is string => !!s)]);
  const slots = [...slotNames].map((slot) => {
    const c = people.filter((r) => r.slot === slot);
    const v = views.filter((x) => slotOf(x.adId) === slot).reduce((s, x) => s + x.views, 0);
    const cv = c.filter((r) => viewedDays.has(thaiDay(new Date(r.at)))).length;
    return { slot, clicks: c.length, views: v, ctr: rate(cv, v) };
  });
  slots.sort((a, b) => (b.ctr ?? -1) - (a.ctr ?? -1) || b.clicks - a.clicks);

  return {
    days,
    clicks: people.length,
    bots: rows.length - people.length,
    views: totalViews,
    clicksOnViewedDays,
    ctr: rate(clicksOnViewedDays, totalViews),
    daily,
    slots,
    pages: [...pages].map(([path, clicks]) => ({ path, clicks })).sort((a, b) => b.clicks - a.clicks).slice(0, 10),
    hours,
    devices,
  };
}
