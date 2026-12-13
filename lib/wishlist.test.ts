import { describe, expect, it } from 'vitest';
import { isReturnVisit, readWishes, toggleWish, WISH_LIMIT, WISH_STORAGE_KEY, wishHref, type Wish } from './wishlist';
import { foldSpawns, planWishes } from './wish-plan';

const store = (raw?: string) => {
  const m = new Map<string, string>(raw === undefined ? [] : [[WISH_STORAGE_KEY, raw]]);
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const wish = (id: number, at = 1): Wish => ({ kind: 'card', id, name: `W${id}`, icon: null, at });

describe('wishlist storage', () => {
  it('adds newest first, then takes the star off', () => {
    const s = store();
    expect(toggleWish(s, wish(1))).toBe('added');
    expect(toggleWish(s, wish(2))).toBe('added');
    expect(readWishes(s).map((w) => w.id)).toEqual([2, 1]);
    expect(toggleWish(s, wish(2))).toBe('removed');
    expect(readWishes(s).map((w) => w.id)).toEqual([1]);
  });
  it('reads corrupt, foreign and duplicate data as what is valid in it', () => {
    expect(readWishes(store('{oops'))).toEqual([]);
    expect(readWishes(store('{"a":1}'))).toEqual([]);
    expect(readWishes(store(JSON.stringify([wish(1), wish(1), { id: 2 }, { ...wish(3), kind: 'monster' }])))).toEqual([wish(1)]);
  });
  it('refuses past the limit but still removes', () => {
    const s = store(JSON.stringify(Array.from({ length: WISH_LIMIT }, (_, i) => wish(i + 1))));
    expect(toggleWish(s, wish(999))).toBe('full');
    expect(toggleWish(s, wish(5))).toBe('removed');
  });
  it('says so when the browser refuses to save', () => {
    expect(toggleWish({ getItem: () => null, setItem: () => { throw new Error('quota'); } }, wish(1))).toBe('blocked');
  });
  it('links each kind to its own route', () => {
    expect(wishHref({ kind: 'item', id: 9 })).toBe('/database/items/9');
    expect(wishHref({ kind: 'costume', id: 9 })).toBe('/database/costumes/9');
  });
  it('counts a return only on a later calendar day', () => {
    const at = new Date(2026, 11, 31, 23, 50).getTime();
    expect(isReturnVisit([wish(1, at)], new Date(2026, 11, 31, 23, 59))).toBe(false);
    expect(isReturnVisit([wish(2, at + 9e8), wish(1, at)], new Date(2027, 0, 1, 0, 5))).toBe(true);
    expect(isReturnVisit([], new Date())).toBe(false);
  });
});

describe('planWishes', () => {
  // A: two rare items. B: one common item, plenty of it.
  const drops = [
    { item_id: 1, monster_id: 10, rate: 0.01 },
    { item_id: 2, monster_id: 11, rate: 0.01 },
    { item_id: 3, monster_id: 12, rate: 5 },
    { item_id: 1, monster_id: 12, rate: 0.02 },
  ];
  const spawns = [
    { map: 'A', monster_id: 10, amount: 10 },
    { map: 'A', monster_id: 11, amount: 10 },
    { map: 'B', monster_id: 12, amount: 80 },
  ];
  it('lists maps with several items, and the best map of every item', () => {
    const p = planWishes(drops, spawns);
    expect(p.together.map((m) => m.map)).toEqual(['B', 'A']);
    expect(p.best.get(1)).toMatchObject({ map: 'B', monsterId: 12 });
    expect(p.best.get(2)).toMatchObject({ map: 'A' });
    expect(p.best.get(3)!.perClear).toBeCloseTo(4);
  });
  it('puts three items ahead of two, though two of them are rare', () => {
    const p = planWishes([...drops, { item_id: 3, monster_id: 11, rate: 3 }], spawns);
    expect(p.together[0]).toMatchObject({ map: 'A' });
    expect(p.together[0].hits).toHaveLength(3);
  });
  it('does not count an item a map barely gives', () => {
    const p = planWishes(
      [{ item_id: 1, monster_id: 10, rate: 1 }, { item_id: 2, monster_id: 11, rate: 1 }],
      [
        { map: 'thin', monster_id: 10, amount: 4 },
        { map: 'thin', monster_id: 11, amount: 4 },
        { map: 'full', monster_id: 10, amount: 100 },
        { map: 'ok', monster_id: 10, amount: 5 },
        { map: 'ok', monster_id: 11, amount: 50 },
      ],
    );
    expect(p.together.map((m) => m.map)).toEqual(['ok']);
  });
  it('goes where the monster is most when the rate is unknown', () => {
    const p = planWishes([{ item_id: 1, monster_id: 10, rate: null }], [
      { map: 'a', monster_id: 10, amount: 30 },
      { map: 'b', monster_id: 10, amount: 131 },
    ]);
    expect(p.best.get(1)!.map).toBe('b');
  });
  it('ranks an unknown count after a known one and reports no dropper as absent', () => {
    const p = planWishes([{ item_id: 1, monster_id: 10, rate: 1 }, { item_id: 9, monster_id: 77, rate: 1 }], [
      { map: 'A', monster_id: 10, amount: null },
      { map: 'Z', monster_id: 10, amount: 2 },
    ]);
    expect(p.best.get(1)!.map).toBe('Z');
    expect(p.best.has(9)).toBe(false);
    expect(p.together).toEqual([]);
  });
});

describe('foldSpawns', () => {
  it('adds groups inside one map and never adds channels', () => {
    const rows = [
      { map_code: 'm', monster_id: 1, amount: 10 },
      { map_code: 'm', monster_id: 1, amount: 5 },
      { map_code: 'm_a', monster_id: 1, amount: 15 },
      { map_code: 'm_b', monster_id: 1, amount: null },
    ];
    expect(foldSpawns(rows, { m_a: 'm', m_b: 'm' })).toEqual([{ map: 'm', monster_id: 1, amount: 15 }]);
  });
});
