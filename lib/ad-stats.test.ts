import { describe, expect, it } from 'vitest';
import { buildStats, dayRange, thaiHour, type ClickRow, type ViewRow } from './ad-stats';

const slotOf = (id: string) => ({ a: 'top', b: 'inline' } as Record<string, string>)[id];
const click = (at: string, ad: string, device = 'mobile', bot: string | null = null, from: string | null = '/'): ClickRow => ({
  at, ad_id: ad, slot: slotOf(ad)!, device, from_path: from, bot,
});

describe('dayRange and thaiHour', () => {
  it('lists the days inclusive and reads the hour in Thailand', () => {
    expect(dayRange('2026-11-30', '2026-12-02')).toEqual(['2026-11-30', '2026-12-01', '2026-12-02']);
    expect(thaiHour('2026-12-01T17:30:00Z')).toBe(0);
    expect(thaiHour('2026-12-01T01:00:00Z')).toBe(8);
  });
});

describe('buildStats', () => {
  const clicks = [
    click('2026-12-01T01:00:00Z', 'a'), // 1 Dec 08:00
    click('2026-12-01T02:00:00Z', 'b', 'desktop', null, '/database/monsters'),
    click('2026-12-01T03:00:00Z', 'a', 'desktop', 'google'),
    click('2026-12-01T18:00:00Z', 'a'), // 2 Dec 01:00 Thai: today, no views yet
    click('2026-11-30T10:00:00Z', 'a'), // before the range
  ];
  const views: ViewRow[] = [
    { day: '2026-12-01', adId: 'a', device: 'mobile', views: 80 },
    { day: '2026-12-01', adId: 'b', device: 'desktop', views: 20 },
  ];
  const all = buildStats(clicks, views, slotOf, { from: '2026-12-01', to: '2026-12-02', slot: null, device: null });

  it('counts people, sets bots apart and leaves out days outside the range', () => {
    expect(all.clicks).toBe(3);
    expect(all.bots).toBe(1);
    expect(all.views).toBe(100);
  });
  it('works the click-through rate only over days GA4 has views for', () => {
    expect(all.clicksOnViewedDays).toBe(2);
    expect(all.ctr).toBeCloseTo(0.02);
    expect(all.daily.map((d) => [d.day, d.clicks, d.views])).toEqual([
      ['2026-12-01', 2, 100],
      ['2026-12-02', 1, null],
    ]);
  });
  it('splits by slot, page, hour and device', () => {
    expect(all.slots.find((s) => s.slot === 'inline')).toEqual({ slot: 'inline', clicks: 1, views: 20, ctr: 0.05 });
    expect(all.pages[0]).toEqual({ path: '/', clicks: 2 });
    expect(all.hours[8]).toBe(1);
    expect(all.devices).toEqual({ mobile: 2, desktop: 1 });
  });
  it('filters clicks and views by slot and device together', () => {
    const s = buildStats(clicks, views, slotOf, { from: '2026-12-01', to: '2026-12-02', slot: 'top', device: 'mobile' });
    expect(s.clicks).toBe(2);
    expect(s.views).toBe(80);
    const d = buildStats(clicks, views, slotOf, { from: '2026-12-01', to: '2026-12-02', slot: null, device: 'desktop' });
    expect(d.clicks).toBe(1);
    expect(d.views).toBe(20);
  });
});
