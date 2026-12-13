// GET /api/wishlist?ids=4001,1201: where to farm the starred items
// (components/WishBoard). The list lives in the player's browser; only item
// numbers reach here, and nothing is kept.
import { NextResponse } from 'next/server';
import { supabaseRead } from '@/lib/supabase';
import { fetchAllRows } from '@/lib/fetch-all-rows';
import { getMapCanonical } from '@/lib/map-canonical';
import { mapRelease } from '@/lib/map-availability';
import { mapDisplayName } from '@/lib/npcs';
import { walkInReason } from '@/lib/zeny-farm';
import { isCVariant } from '@/lib/c-variant';
import { isAbsentFromGame } from '@/lib/game-absent';
import { monsterLabel } from '@/lib/monster-known-as';
import { boundTwinsOf } from '@/lib/costume-twins';
import { itemHref } from '@/lib/item-href';
import { foldSpawns, planWishes, type WishHit } from '@/lib/wish-plan';
import { WISH_LIMIT } from '@/lib/wishlist';
import type { WishAnswer, WishSpot } from '@/lib/wish-answer';

export const dynamic = 'force-dynamic';

const fail = () => NextResponse.json({ failed: true }, { status: 503, headers: { 'cache-control': 'no-store' } });

export async function GET(req: Request) {
  const ids = [...new Set((new URL(req.url).searchParams.get('ids') ?? '').split(',').map(Number))]
    .filter((id) => Number.isInteger(id) && id > 0 && id < 1e9)
    .slice(0, WISH_LIMIT);
  if (!ids.length) return NextResponse.json({ items: [], maps: [] } satisfies WishAnswer);

  const db = supabaseRead();
  // A costume is usually farmed as its Bound copy, whose page is the free
  // one's (lib/costume-twins), so a star on the free one means either.
  const ownerOf = new Map<number, number>();
  for (const id of ids) for (const copy of [id, ...boundTwinsOf(id)]) ownerOf.set(copy, id);

  const [items, drops, canonical] = await Promise.all([
    db.from('items').select('id, name_en, slots, icon_url, category').in('id', ids),
    fetchAllRows<any>((from, to) =>
      db.from('monster_drops').select('id, item_id, monster_id, rate, monsters(name_en, level, image_url, is_mvp)').in('item_id', [...ownerOf.keys()]).order('id').range(from, to),
    ),
    getMapCanonical(),
  ]);
  if (items.error || drops.error || canonical.failed) {
    console.error('wishlist query failed', items.error ?? drops.error ?? 'map canonical');
    return fail();
  }

  // Champions replace an ordinary spawn at random, so no map "has" them.
  const rows = (drops.data ?? [])
    .filter((d) => d.monsters && !isCVariant(d.monsters.name_en) && !isAbsentFromGame(d.item_id))
    .map((d) => ({ item_id: ownerOf.get(d.item_id)!, monster_id: d.monster_id as number, rate: d.rate as number | null, m: d.monsters }));
  const monster = new Map(rows.map((r) => [r.monster_id, r.m]));

  const spawns = monster.size
    ? await fetchAllRows<{ map_code: string; map_display_name: string | null; monster_id: number; amount: number | null }>((from, to) =>
        db.from('monster_spawns').select('id, map_code, map_display_name, monster_id, amount').in('monster_id', [...monster.keys()]).order('id').range(from, to),
      )
    : { data: [], error: null };
  if (spawns.error) {
    console.error('wishlist spawns failed', spawns.error);
    return fail();
  }
  const all = spawns.data ?? [];
  const nameOf = new Map(all.map((s) => [s.map_code, s.map_display_name]));
  const isClosed = (code: string) => Boolean(mapRelease(code) ?? mapRelease(canonical.byCode[code] ?? code));
  const open = all.filter((s) => !isClosed(s.map_code));
  const walkable = open.filter((s) => !walkInReason(s.map_code));
  const plan = planWishes(rows, foldSpawns(walkable, canonical.byCode));
  // Castles, instances and quest maps: offered only for an item nothing else gives.
  const gated = planWishes(rows, foldSpawns(open.filter((s) => walkInReason(s.map_code)), canonical.byCode));

  const spot = (h: WishHit): WishSpot => {
    const m = monster.get(h.monsterId);
    return {
      itemId: h.itemId,
      map: { code: h.map, name: nameOf.get(h.map) ?? mapDisplayName(h.map) ?? h.map },
      gate: walkInReason(h.map),
      monster: { id: h.monsterId, name: monsterLabel(h.monsterId, m.name_en), level: m.level ?? null, image: m.image_url ?? null, mvp: m.is_mvp === true },
      rate: h.rate,
      amount: h.amount,
      perClear: h.perClear,
    };
  };

  const spawnsSomewhere = new Set(all.map((s) => s.monster_id));
  const found = (items.data ?? []).filter((i) => !isAbsentFromGame(i.id));
  const noDrop = found.filter((i) => !rows.some((r) => r.item_id === i.id));

  // "Shield" is two ids and one of them drops: starring the other would read
  // as "nothing drops this" (same trap as /drop-finder's pickDroppable).
  const twinOf = new Map<number, { name: string; href: string }>();
  if (noDrop.length) {
    const { data: same, error } = await db
      .from('items')
      .select('id, name_en, slots, category, monster_drops!inner(id)')
      .in('name_en', [...new Set(noDrop.map((i) => i.name_en))])
      .order('id')
      .limit(200);
    if (error) console.error('wishlist same-name lookup failed', error);
    for (const i of noDrop) {
      const t = (same ?? []).find((s) => s.name_en === i.name_en && s.id !== i.id && s.category === i.category && !isAbsentFromGame(s.id));
      if (t) twinOf.set(i.id, { name: t.slots > 0 ? `${t.name_en} [${t.slots}]` : t.name_en, href: itemHref(t.id, t.category) });
    }
  }

  const answer: WishAnswer = {
    items: found.map((i) => {
      const hit = plan.best.get(i.id) ?? gated.best.get(i.id);
      const mine = rows.filter((r) => r.item_id === i.id);
      return {
        id: i.id,
        name: i.slots > 0 ? `${i.name_en} [${i.slots}]` : i.name_en,
        icon: i.icon_url,
        category: i.category,
        href: itemHref(i.id, i.category),
        best: hit ? spot(hit) : null,
        why: hit ? null : !mine.length ? 'no-drop' : mine.some((r) => spawnsSomewhere.has(r.monster_id)) ? 'closed' : 'no-spawn',
        droppers: hit ? [] : mine.slice(0, 3).map((r) => monsterLabel(r.monster_id, r.m.name_en)),
        twin: twinOf.get(i.id) ?? null,
      };
    }),
    maps: plan.together.map((m) => ({ code: m.map, name: spot(m.hits[0]).map.name, hits: m.hits.map(spot) })),
  };
  return NextResponse.json(answer, { headers: { 'cache-control': 'private, max-age=300', 'x-robots-tag': 'noindex' } });
}
