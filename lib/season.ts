// Seasonal dress for the homepage (owner, 3 Dec 2026: "decorate the homepage
// in this Christmas theme too"). On from 1 December to the end of 27
// December, Thai time -- the last Find the Santa weekend -- every year, so it
// switches itself on and off without a deploy.

const BKK_OFFSET_MS = 7 * 3600 * 1000;

export function isXmasSeason(now: number): boolean {
  const d = new Date(now + BKK_OFFSET_MS);
  return d.getUTCMonth() === 11 && d.getUTCDate() <= 27;
}
