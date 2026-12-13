// The tools a monster page points into (owner, 8 Dec 2026). GA4 over the
// 28 days to 1 Dec: monster pages had 46k views and sent 365 of them on to a
// tool, so most readers never learnt the tools exist. The strip under the
// monster's numbers says what they can do with this one.
//
// Bot setup only takes a map the farm data ranks: the same three rules its
// route applies (app/tools/leveling-spots/farm-data/route.ts) -- channel
// copies folded to their page, no walk-in-closed map, no map not yet open on
// Global. An MVP or a champion copy is never a bot target.

import { isCVariant } from './c-variant';
import { mapRelease } from './map-availability';
import { walkInReason } from './zeny-farm';
import type { SpawnRow } from './spawn-chips';

export interface MonsterToolLink {
  href: string;
  label: string;
}

/** The open, walk-in map with the most of this monster, or null. */
export function botMapFor(spawns: SpawnRow[], byCode: Record<string, string>): { code: string; name: string } | null {
  let best: { code: string; name: string; amount: number } | null = null;
  for (const row of spawns) {
    const code = byCode[row.map_code] ?? row.map_code;
    if (walkInReason(code) || walkInReason(row.map_code)) continue;
    if (mapRelease(code) || mapRelease(row.map_code)) continue;
    // A map whose only name is its code (tow_d02_a) tells the reader nothing,
    // and is a channel copy or an unopened map more often than a place to go.
    const name = row.map_display_name;
    if (!name || name === row.map_code) continue;
    const amount = row.amount ?? 0;
    if (!best || amount > best.amount) best = { code, name, amount };
  }
  return best && { code: best.code, name: best.name };
}

export function monsterToolLinks(
  monster: { id: number; name_en: string | null; is_mvp: boolean | null },
  spawns: SpawnRow[],
  byCode: Record<string, string>,
): MonsterToolLink[] {
  const links: MonsterToolLink[] = [{ href: `/tools/build?monster=${monster.id}`, label: 'ดูบิลด์คุณตีตัวนี้' }];
  if (!monster.is_mvp && !isCVariant(monster.name_en ?? '')) {
    const map = botMapFor(spawns, byCode);
    if (map) {
      const q = new URLSearchParams({ map: map.code, tick: String(monster.id) });
      links.push({ href: `/tools/bot-setup?${q.toString()}`, label: `ตั้งบอทเก็บตัวนี้ที่ ${map.name}` });
    }
  }
  return links;
}
