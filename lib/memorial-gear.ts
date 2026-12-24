// The memorial-dungeon gear ladder, joined to the items table.
//
// Two halves, from two places, on purpose:
//
//   the stats  come from the game client, through our own items table. The
//              client's description carries the base stats, every per-refine
//              bonus and the set bonus -- more than any guide prints.
//   the shape  comes from data/memorial-gear.json: which piece upgrades into
//              which, what that costs, which four go together, and how
//              enchanting works. The client describes items one at a time and
//              can say none of that.
//
// Whether a rank is reachable is not an opinion either: it is the piece's own
// required_level against the server's level cap.

import { gameThaiDescription } from '@/lib/game-items';
import handThai from '@/data/memorial-gear-th.json';
import { itemFormerNames } from '@/lib/item-former-names';
import file from '@/data/memorial-gear.json';
import { supabaseRead } from '@/lib/supabase';
import { fetchAllRows } from '@/lib/fetch-all-rows';
import { BASE_LEVEL_CAP } from '@/lib/level-cap';

/**
 * Ranks III, II and I need 70, 80 and 90. Until 12 Nov 2026 the base level
 * cap decided what the page showed as reachable. The 12 Nov patch raised the
 * cap to 80 but its notice only adds "Level 70 Memorial Dungeon Equipment"
 * (rank III), so the page stayed at 70 until the 24 Dec 2026 Update Notice
 * added "Level 80 Memorial Dungeon Equipment" (rank II).
 */
export const LEVEL_CAP = Math.min(BASE_LEVEL_CAP, 80);

export interface GearPiece {
  id: number | null;
  name: string;
  icon: string | null;
  /** The client's own text, with its trailing DEF line dropped. */
  effect: string | null;
  level: number | null;
  slots: number | null;
}

export interface GearSet {
  rank: string;
  role: string;
  pieces: GearPiece[];
}

export interface GearRank {
  rank: string;
  name: string;
  level: number;
  from: string;
  crystal: string | null;
  crystalAmount: number;
  /** Wearable at the current cap. */
  open: boolean;
  sets: GearSet[];
}

type Meta = { _meta: Record<string, string> };
type Raw = Meta & {
  ranks: { rank: string; name: string; level: number; from: string; crystal: string | null; crystalAmount: number }[];
  sets: { rank: string; role: string; pieces: string[] }[];
  stoneFor: Record<string, { stone: string; amount: number }[]>;
  stoneFromFragment: { stone: string; fragment: string; amount: number }[];
  accessories: { name: string; side: string; materials: { item: string; amount: number }[]; dungeon: string | null }[];
  enchantRules: {
    costs: { action: string; cost: string; destroyChance: string }[];
    slotByRank: { rank: string; piece: string; slot: number | null }[];
    outcomes: EnchantOutcome[];
  };
};

export interface EnchantOutcome {
  stat: string;
  value: string;
  /** Percent, or null when the slot has no such roll at all. Never 0: a rate
   *  of zero would read as "cannot happen", which is a different claim. */
  armor: number | null;
  garment: number | null;
  shoes: number | null;
}

export const memorialGear = file as unknown as Raw;

/** The client appends "DEF : 46" to armour text; the site shows DEF from the
 *  stat line already, and the trailing fragment reads as noise mid-sentence. */
function cleanEffect(description: string | null): string | null {
  if (!description) return null;
  return description.replace(/\s*DEF\s*:\s*\d+\s*$/, '').trim() || null;
}

/**
 * The effect in Thai, from the Thai client's own item text (owner, 1 Oct
 * 2026: "translate the stats"). The client lines open with a line or two of
 * flavour ("ชุดเกราะที่มอบให้เป็นรางวัล...") and close with type / DEF /
 * weight / level / job rows the page shows elsewhere; both are cut, colour
 * codes dropped. Lines are kept apart because "เมื่อ..." conditions only read
 * right on their own line. Null when the client has no Thai text.
 */
export function thaiEffect(id: number): string | null {
  const lines = gameThaiDescription(id);
  // Ranks II and I are not in the Thai client yet: our own translation.
  if (!lines) return (handThai as { items: Record<string, string> }).items[String(id)] ?? null;
  const clean = lines.map((l) => l.replace(/\^[0-9A-Fa-f]{6}_?/g, '').trim()).filter((l) => l && l !== '_');
  const end = clean.findIndex((l) => /^ประเภท\s*:/.test(l));
  const body = end === -1 ? clean : clean.slice(0, end);
  const start = body.findIndex((l) => /[\d%+]|^เพิ่ม|^ลด|^เมื่อ/.test(l));
  const kept = start === -1 ? [] : body.slice(start);
  return kept.length ? joinConditions(kept).join('\n') : null;
}

/** The client wraps a long condition over several lines ("เมื่อสวมใส่ร่วมกับ",
 *  one set piece per line, "และ ... Ring,") and ends it with a comma. Put it
 *  back on one line, so the pieces do not read as effects of their own. */
export function joinConditions(lines: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith('เมื่อ')) { out.push(lines[i]); continue; }
    let end = i;
    while (end < lines.length && end - i <= 5 && !lines[end].endsWith(',') && !(end > i && lines[end].startsWith('เมื่อ'))) end += 1;
    if (!lines[end]?.endsWith(',')) { out.push(lines[i]); continue; }
    const parts = lines.slice(i, end + 1).map((l) => l.replace(/,$/, ''));
    // Only set-piece names (Latin) are a list; wrapped Thai runs straight on.
    out.push(parts.reduce((s, l) => s + (/[A-Za-z]$/.test(s) && /^[A-Za-z]/.test(l) ? ', ' : ' ') + l));
    i = end;
  }
  return out;
}

function key(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Every piece and every material the page names, looked up once.
 *
 * Matched on name because that is the only join the guide gives us -- it has
 * no ids. A name that finds nothing comes back with `id: null` and renders
 * without a link rather than silently disappearing, so a rename upstream is
 * visible on the page instead of quietly shrinking it.
 */
export async function loadMemorialGear(): Promise<{ ranks: GearRank[]; items: Map<string, GearPiece>; failed: boolean }> {
  const db = supabaseRead();
  const { data, error } = await fetchAllRows<{
    id: number;
    name_en: string;
    icon_url: string | null;
    description: string | null;
    required_level: number | null;
    slots: number | null;
  }>((from, to) =>
    db
      .from('items')
      .select('id, name_en, icon_url, description, required_level, slots')
      .order('id')
      .range(from, to),
  );
  if (error) console.error('memorial gear item lookup failed', error);

  const byName = new Map<string, GearPiece>();
  for (const row of data ?? []) {
    const piece = {
      id: row.id,
      name: row.name_en,
      icon: row.icon_url,
      effect: thaiEffect(row.id) ?? cleanEffect(row.description),
      level: row.required_level,
      slots: row.slots,
    };
    byName.set(key(row.name_en), piece);
    // The gear file names pieces as this table did before the rename to the
    // game's own names; the former name still finds the row.
    for (const former of itemFormerNames(row.id)) if (!byName.has(key(former))) byName.set(key(former), piece);
  }

  const piece = (name: string): GearPiece =>
    byName.get(key(name)) ?? { id: null, name, icon: null, effect: null, level: null, slots: null };

  const ranks: GearRank[] = memorialGear.ranks.map((r) => ({
    ...r,
    open: r.level <= LEVEL_CAP,
    sets: memorialGear.sets
      .filter((s) => s.rank === r.rank)
      .map((s) => ({ rank: s.rank, role: s.role, pieces: s.pieces.map(piece) })),
  }));

  return { ranks, items: byName, failed: !!error };
}

/** Look one material up by name, for the recipe tables. */
export function lookup(items: Map<string, GearPiece>, name: string): GearPiece {
  return items.get(key(name)) ?? { id: null, name, icon: null, effect: null, level: null, slots: null };
}
