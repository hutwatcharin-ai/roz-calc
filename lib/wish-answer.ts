// What /api/wishlist answers and components/WishBoard draws.

export interface WishSpot {
  itemId: number;
  map: { code: string; name: string };
  /** Why a player cannot simply walk in ("Memorial Dungeon"); null on a field. */
  gate: string | null;
  monster: { id: number; name: string; level: number | null; image: string | null; mvp: boolean };
  rate: number | null;
  amount: number | null;
  perClear: number | null;
}

export interface WishItem {
  id: number;
  name: string;
  icon: string | null;
  category: string | null;
  href: string;
  best: WishSpot | null;
  /** Why there is no map: nothing drops it, its maps are not open, or we know no spawn. */
  why: 'no-drop' | 'closed' | 'no-spawn' | null;
  droppers: string[];
  /** Another item of the same name that does drop. */
  twin: { name: string; href: string } | null;
}

export interface WishAnswer {
  items: WishItem[];
  maps: { code: string; name: string; hits: WishSpot[] }[];
}
