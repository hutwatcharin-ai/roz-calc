// The "ตามหา" list: items a player starred because they are hunting them
// (owner, 13 Dec 2026). Kept in this browser only, like lib/recent.ts and for
// the same reasons: storage is passed in, every read validates, and a storage
// that throws means "no list", never a crash.
//
// Where to farm is never stored. The list page asks for it (/api/wishlist), so
// a spawn count corrected tomorrow reaches a list starred today.

export type WishKind = 'item' | 'equipment' | 'costume' | 'card';

export interface Wish {
  kind: WishKind;
  id: number;
  name: string;
  icon: string | null;
  /** When it was starred, epoch ms. Tells a return visit from the first one. */
  at: number;
}

export const WISH_STORAGE_KEY = 'roz-calc:wishlist';
/** Fired on window after a change, so every star and box on the page agrees. */
export const WISH_EVENT = 'roz-calc:wishlist-change';
export const WISH_LIMIT = 40;

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KINDS: readonly string[] = ['item', 'equipment', 'costume', 'card'];

function isWish(value: unknown): value is Wish {
  if (typeof value !== 'object' || value === null) return false;
  const w = value as Record<string, unknown>;
  return (
    typeof w.kind === 'string' &&
    KINDS.includes(w.kind) &&
    Number.isInteger(w.id) &&
    (w.id as number) > 0 &&
    typeof w.name === 'string' &&
    w.name.length > 0 &&
    (w.icon === null || typeof w.icon === 'string') &&
    typeof w.at === 'number' &&
    Number.isFinite(w.at)
  );
}

/** The stored list, newest first. Missing, corrupt or throwing storage reads as empty. */
export function readWishes(storage: StorageLike): Wish[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(WISH_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<number>();
    return parsed
      .filter(isWish)
      .filter((w) => !seen.has(w.id) && Boolean(seen.add(w.id)))
      .slice(0, WISH_LIMIT);
  } catch {
    return [];
  }
}

export type WishResult = 'added' | 'removed' | 'full' | 'blocked';

/** Stars an item, or takes the star off. A failed save is reported, not hidden. */
export function toggleWish(storage: StorageLike, wish: Wish): WishResult {
  const list = readWishes(storage);
  const had = list.some((w) => w.id === wish.id);
  if (!had && list.length >= WISH_LIMIT) return 'full';
  const next = had ? list.filter((w) => w.id !== wish.id) : [wish, ...list];
  try {
    storage.setItem(WISH_STORAGE_KEY, JSON.stringify(next));
  } catch {
    return 'blocked';
  }
  return had ? 'removed' : 'added';
}

export function wishHref(w: Pick<Wish, 'kind' | 'id'>): string {
  const route = { item: 'items', equipment: 'equipment', costume: 'costumes', card: 'cards' }[w.kind];
  return `/database/${route}/${w.id}`;
}

/** Opened on a later calendar day than the oldest star: the player came back for it. */
export function isReturnVisit(list: Wish[], now: Date): boolean {
  if (!list.length) return false;
  const first = new Date(Math.min(...list.map((w) => w.at)));
  const day = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
  return day(now) > day(first);
}
