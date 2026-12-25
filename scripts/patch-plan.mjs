// The decisions behind scripts/patch.mjs that need no disk or network, so
// scripts/patch-plan.test.ts can hold them still.

/**
 * Clock Tower keeps its rozerodb counts (owner, 30 Oct 2026: the client says 1
 * High Orc where the game shows many). tow_d* are its channel copies.
 */
export const isClockTower = (map) => /^(c_tower|alde_d|tow_d)/.test(map);

/**
 * Which monster_spawns rows get the client's count.
 * @param {Record<string, number>} client "map|monsterId" -> count
 * @param {{ id: number, map_code: string, monster_id: number, amount: number | null }[]} rows
 */
export function planSpawns(client, rows) {
  const fill = [];
  const change = [];
  const unknown = []; // empty here and not in the client either
  const known = new Set();
  for (const r of rows) {
    const key = `${r.map_code}|${r.monster_id}`;
    known.add(key);
    if (isClockTower(r.map_code)) continue;
    const to = client[key];
    if (!to) {
      if (r.amount == null) unknown.push(r);
      continue;
    }
    if (r.amount == null) fill.push({ ...r, to });
    else if (r.amount !== to) change.push({ ...r, to });
  }
  const missing = Object.keys(client).filter((k) => !known.has(k) && !isClockTower(k)).sort();
  return { fill, change, unknown, missing };
}

/** Entries of `now` that `before` lacks; null when there is nothing to compare with. */
export const added = (now, before) => {
  if (!before) return null;
  const old = new Set(before);
  return now.filter((x) => !old.has(x));
};

/** Ledger rows ("| 2026-12-26 | text |") under "วันหมดอายุ" dated before `today`. */
export function overdue(ledger, today) {
  const section = ledger.split(/^## /m).find((s) => s.startsWith('วันหมดอายุ')) ?? '';
  return [...section.matchAll(/^\| (\d{4}-\d{2}-\d{2}) \| (.+?) \|\s*$/gm)]
    .filter((m) => m[1] < today)
    .map((m) => ({ date: m[1], text: m[2] }));
}

const DAY = 86400e3;
/**
 * The maintenance the Discord inbox is currently about: the newest
 * "Scheduled Maintenance" post of the last five days, and whether the server
 * is back. Null in a week without one.
 * @param {{ title: string, at: string, kind?: string }[]} posts
 * @param {number} now
 */
export function maintenance(posts, now) {
  const recent = posts
    .filter((p) => p.kind !== 'player' && /Scheduled Maintenance/i.test(p.title))
    .filter((p) => now - Date.parse(p.at) < 5 * DAY && Date.parse(p.at) <= now)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  if (!recent.length) return null;
  const last = recent.at(-1);
  return { title: last.title, at: last.at, completed: /Completed/i.test(last.title), begun: /Has Begun/i.test(last.title) };
}
