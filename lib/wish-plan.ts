// Where to go for a list of wanted items (owner, 13 Dec 2026). Two answers,
// never one ranking: the maps that give several of the items at once, and the
// best map for each item. One table would either send a player to a map where
// everything drops at 0.01%, or bury every card under the 5% materials.

export interface WishDrop {
  item_id: number;
  monster_id: number;
  rate: number | null;
}

/** One monster on one map, channel copies already folded. */
export interface WishSpawn {
  map: string;
  monster_id: number;
  amount: number | null;
}

export interface WishHit {
  itemId: number;
  monsterId: number;
  map: string;
  rate: number | null;
  amount: number | null;
  /** Pieces per full clear of the map; null without a rate or a count. */
  perClear: number | null;
}

export interface WishPlan {
  /** Maps holding droppers of two or more of the items. */
  together: { map: string; hits: WishHit[] }[];
  /** item -> its best map. An item absent here has no dropper on these maps. */
  best: Map<number, WishHit>;
}

export const TOGETHER_LIMIT = 4;

/**
 * A map counts as giving an item only with at least this share of what the
 * item's best map gives. Without it Prontera Labyrinth, five of everything,
 * came first for any list of beginner drops (13 Dec 2026).
 */
export const WORTH_SHARE = 0.05;

/** Best first: a known yield, then the higher rate, then more of the monster. */
function better(a: WishHit, b: WishHit): number {
  return (
    Number(b.perClear !== null) - Number(a.perClear !== null) ||
    (b.perClear ?? 0) - (a.perClear ?? 0) ||
    (b.rate ?? -1) - (a.rate ?? -1) ||
    (b.amount ?? -1) - (a.amount ?? -1) ||
    a.map.localeCompare(b.map) ||
    a.monsterId - b.monsterId
  );
}

export function planWishes(drops: WishDrop[], spawns: WishSpawn[]): WishPlan {
  const spawnsOf = new Map<number, WishSpawn[]>();
  for (const s of spawns) spawnsOf.set(s.monster_id, [...(spawnsOf.get(s.monster_id) ?? []), s]);

  // Per map and item, the one monster to hunt: the best yield on that map.
  const byMap = new Map<string, Map<number, WishHit>>();
  const best = new Map<number, WishHit>();
  for (const d of drops) {
    for (const s of spawnsOf.get(d.monster_id) ?? []) {
      const hit: WishHit = {
        itemId: d.item_id,
        monsterId: d.monster_id,
        map: s.map,
        rate: d.rate,
        amount: s.amount,
        perClear: d.rate !== null && s.amount ? (d.rate / 100) * s.amount : null,
      };
      const onMap = byMap.get(s.map) ?? new Map<number, WishHit>();
      const current = onMap.get(d.item_id);
      if (!current || better(hit, current) < 0) onMap.set(d.item_id, hit);
      byMap.set(s.map, onMap);
      const top = best.get(d.item_id);
      if (!top || better(hit, top) < 0) best.set(d.item_id, hit);
    }
  }

  // An unknown yield is kept: not knowing the count is no evidence against it.
  const worth = (h: WishHit) => h.perClear === null || h.perClear >= WORTH_SHARE * (best.get(h.itemId)?.perClear ?? 0);

  // More of the items first. Between equals, the chance of seeing each one in
  // a clear, capped at one apiece: 40 Jellopies must not outweigh a card.
  const score = (hits: WishHit[]) => hits.reduce((sum, h) => sum + Math.min(1, h.perClear ?? 0), 0);
  const together = [...byMap]
    .map(([map, hits]) => ({ map, hits: [...hits.values()].filter(worth).sort(better) }))
    .filter((m) => m.hits.length > 1)
    .sort((a, b) => b.hits.length - a.hits.length || score(b.hits) - score(a.hits) || a.map.localeCompare(b.map))
    .slice(0, TOGETHER_LIMIT);

  return { together, best };
}

/**
 * Folds channel copies into the map that owns the page. Several spawn groups
 * of a monster in one code add up; copies of a map do not -- a channel is the
 * same field again, so the largest one stands for all.
 */
export function foldSpawns(
  rows: { map_code: string; monster_id: number; amount: number | null }[],
  canonical: Record<string, string>,
): WishSpawn[] {
  const perCode = new Map<string, { map_code: string; monster_id: number; amount: number | null }>();
  for (const r of rows) {
    const key = `${r.map_code}|${r.monster_id}`;
    const same = perCode.get(key);
    if (same) same.amount = same.amount === null || r.amount === null ? null : same.amount + r.amount;
    else perCode.set(key, { ...r });
  }
  const out = new Map<string, WishSpawn>();
  for (const r of perCode.values()) {
    const map = canonical[r.map_code] ?? r.map_code;
    const key = `${map}|${r.monster_id}`;
    const same = out.get(key);
    if (!same) out.set(key, { map, monster_id: r.monster_id, amount: r.amount });
    else if (r.amount !== null) same.amount = Math.max(same.amount ?? 0, r.amount);
  }
  return [...out.values()];
}
