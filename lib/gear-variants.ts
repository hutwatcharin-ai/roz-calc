// Which copy of a same-named piece of gear this is, in two words.
//
// Owner, 16 Dec 2026: searching "two" offered one Two-Handed Axe with no slot
// count, opened the [1], and the [2] he was hunting was a small link on that
// page. Zero ships most gear as two copies under one name (lib/classic-twins):
// the fewer-slot copy a shop sells and the max-slot copy only monsters drop.
// So a row that shares its name with another copy says which one it is: its
// slots, and where it comes from when the site knows.
//
// "shop" only when an NPC shop in data/npc-shops actually sells this id;
// "drop" only when lib/classic-twins says no shop sells it. Anything else
// (a forged copy, a quest reward) gets no source word rather than a guess.

import { isDropCopy } from './classic-twins';
import { shopsFor } from './npc-shops';

import type { VariantSource } from './gear-variant-labels';
export { SOURCE_LABEL, type VariantSource } from './gear-variant-labels';

export interface GearVariant {
  slots: number;
  source: VariantSource | null;
}

/** Null when nothing else in the game shares the name: no label needed. */
export function gearVariant(
  item: { id: number; slots: number | null; category: string | null },
  sameName: readonly { id: number; slots: number | null }[],
): GearVariant | null {
  if (sameName.length === 0) return null;
  const source: VariantSource | null =
    shopsFor(item.id).length > 0 ? 'shop' : isDropCopy(item, sameName) ? 'drop' : null;
  return { slots: item.slots ?? 0, source };
}
