// "Farm until it drops": how many kills one card takes, rolled from its real
// drop rate. Pure, with an injectable random source, so tests can pin it.

/** Kills until the first drop, for a rate in percent. One draw from the
 *  geometric distribution, so 0.01% costs no more time than 50%. */
export function killsUntilDrop(ratePct: number, rng: () => number = Math.random): number {
  if (ratePct >= 100) return 1;
  return Math.max(1, Math.ceil(Math.log(1 - rng()) / Math.log(1 - ratePct / 100)));
}

/** Percent of runs that need more kills than this one. */
export function pctNeedingMore(ratePct: number, kills: number): number {
  return Math.pow(1 - ratePct / 100, kills) * 100;
}

export function luckLine(pct: number): string {
  const n = pct > 99 ? 'กว่า 99' : pct < 1 ? 'ไม่ถึง 1' : String(Math.round(pct));
  if (pct >= 50) return `ดวงดี! มี ${n}% ที่ต้องฆ่ามากกว่านี้`;
  if (pct >= 20) return `ดวงกลางๆ มี ${n}% ที่ต้องฆ่ามากกว่านี้`;
  return `เกลือ… มี${pct < 1 ? '' : 'แค่ '}${n}% ที่ต้องฆ่ามากกว่านี้`;
}
