// Seasonal dress for the homepage (owner, 3 Dec 2026: "decorate the homepage
// in this Christmas theme too"). On from 1 December to the end of 27
// December, Thai time -- the last Find the Santa weekend -- every year, so it
// switches itself on and off without a deploy.

const BKK_OFFSET_MS = 7 * 3600 * 1000;

export function isXmasSeason(now: number): boolean {
  const d = new Date(now + BKK_OFFSET_MS);
  return d.getUTCMonth() === 11 && d.getUTCDate() <= 27;
}

/** The New Year dress: 28 December to 3 January, Thai time, every year. Gives
 *  the year being welcomed (CE: the site is going bilingual, owner 28 Dec 2026)
 *  and the moment it starts, or null. */
export function newYearSeason(now: number): { year: number; target: number } | null {
  const d = new Date(now + BKK_OFFSET_MS);
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  const inDec = month === 11 && day >= 28;
  if (!inDec && !(month === 0 && day <= 3)) return null;
  const ce = d.getUTCFullYear() + (inDec ? 1 : 0);
  return { year: ce, target: Date.UTC(ce, 0, 1) - BKK_OFFSET_MS };
}

export function countdownLabel(target: number, now: number): string {
  const min = Math.ceil((target - now) / 60_000);
  if (min <= 0) return 'สวัสดีปีใหม่';
  if (min < 60) return `อีก ${min} นาที`;
  const h = Math.floor(min / 60);
  const days = Math.floor(h / 24);
  return days ? `อีก\u00a0${days}\u00a0วัน ${h % 24}\u00a0ชม.` : `อีก ${h} ชม.`;
}
