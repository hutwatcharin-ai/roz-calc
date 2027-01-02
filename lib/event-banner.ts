// The event strip under the homepage search. Each line runs until the first
// event it names has ended, then the next takes over, so the strip changes
// without a deploy. Times are Thai; the ends match /news/patch-2026-12-24.
// For the next patch: replace the rows and the link.

export type EventBanner = { tag: string; text: string; href: string };

const HREF = '/news/patch-2026-12-24';

export const BANNER_ROWS: { until: string; tag: string; text: string }[] = [
  { until: '2026-12-26T07:00:00+07:00', tag: '❄ XMAS', text: 'อีเวนต์คริสต์มาส: Let It Snow 25 ธ.ค. วันเดียว · Reset Cat รีเซ็ตฟรี · Year End Rush แจกคอสตูม' },
  { until: '2026-12-28T07:00:00+07:00', tag: '❄ XMAS', text: 'Find the Santa รอบสุดท้าย · Reset Cat รีเซ็ตฟรีถึง 28 ธ.ค. · Year End Rush แจกคอสตูม' },
  { until: '2026-12-29T07:00:00+07:00', tag: 'EVENT', text: 'Reset Cat รีเซ็ตฟรีวันสุดท้าย · Year End Rush ถึงเช้า 1 ม.ค. · A Song of Ice and Wind ถึง 7 ม.ค.' },
  { until: '2027-01-04T07:00:00+07:00', tag: 'EVENT', text: 'Year End Rush Overdrive ยอดนับ 2 เท่า ถึงเช้า 4 ม.ค. · A Song of Ice and Wind ที่ Lutie ถึง 7 ม.ค.' },
  { until: '2027-01-07T08:00:00+07:00', tag: 'EVENT', text: 'A Song of Ice and Wind ที่ Lutie · White Festa ที่ Aldebaran · ถึง 7 ม.ค.' },
];

export function eventBanner(now: number): EventBanner | null {
  const row = BANNER_ROWS.find((r) => now < Date.parse(r.until));
  return row ? { tag: row.tag, text: row.text, href: HREF } : null;
}
