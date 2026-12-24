// The 9 Days Advent Calendar (16-24 Dec 2026): one code a day on the official
// site, every code valid to 31 Dec 2026 UTC (Update Notice 222, 10 Dec 2026).
// Days are UTC, so each opens at 07:00 Thai time. Codes are not announced
// ahead: fill `code` in on the day, from the official site or Discord.

export interface AdventDay {
  day: number;
  code: string | null;
  /** Box the code gives, official English name; null until seen. */
  reward: string | null;
}

// Rewards are the box names shown in the redeem history of the owner's own
// GNJOY account (member.mygnjoy.com, read 22-24 Dec 2026); the notice never lists them.
const CODES: Record<number, { code: string; reward: string | null }> = {
  16: { code: 'ROZGSNOW', reward: '[Event] Yellow Potion Box' },
  17: { code: 'WHITEFESTA2026', reward: '[Event] Blue Potion 10 Box' },
  18: { code: 'LUTIE2026', reward: '[Event] Life Insurance 10 Box' },
  19: { code: 'ROZGSANTA', reward: '[Event] Mimir Well 10 Box' },
  20: { code: 'ROZGADVENT2026', reward: '[Event] Premium Course Meal 10 Box' },
  21: { code: 'CUTESANTAPORING', reward: '[Event] Growth Elixir 5 Box' },
  22: { code: 'SNOWINLUTIE2026', reward: '[Event] Bubble Gum 5 Box' },
  23: { code: 'PORINGINSNOW', reward: '[Event] Challenge Drink 10 Box' },
  24: { code: 'HAPPYROZGXMAS', reward: '[Event] Unlimited Drink 10 Box' },
};

export const ADVENT_DAYS: AdventDay[] = [16, 17, 18, 19, 20, 21, 22, 23, 24].map((day) => ({
  day,
  code: CODES[day]?.code ?? null,
  reward: CODES[day]?.reward ?? null,
}));

export const ADVENT_START = Date.UTC(2026, 11, 16);
/** The last day's code is out by the end of 24 Dec UTC. */
export const ADVENT_LAST_DAY_END = Date.UTC(2026, 11, 25);
/** Codes stop working at the end of 31 Dec UTC = 07:00 on 1 Jan, Thai time. */
export const ADVENT_CODES_END = Date.UTC(2027, 0, 1);

export type AdventState = 'waiting' | 'out' | 'unlisted' | 'expired';

/** waiting: not its day yet · out: we have the code · unlisted: its day has
 *  come but the code is not on this site yet · expired: past 31 Dec. */
export function adventState(d: AdventDay, now: number): AdventState {
  if (now >= ADVENT_CODES_END) return 'expired';
  if (d.code) return 'out';
  return now >= Date.UTC(2026, 11, d.day) ? 'unlisted' : 'waiting';
}
