// Search covers everything the site lists. A player who types a card name and
// gets nothing stops trusting the box, and two deferred design changes -- the
// search-led nav and the search-led homepage -- are both blocked on this
// covering all six.

import { isInGameSkill } from './zero-jobs';
import { costumeId } from '@/lib/costume-twins';
import familyHeads from '@/data/item-family-heads.json';

// Item levels folded into one page (scripts/build-item-links.mts): a search
// for "Dishes Lv.3" lands on its own row of the family table, not a redirect.
const FAMILY_HEAD = familyHeads as unknown as Record<string, number>;

export type SearchType = 'monster' | 'item' | 'card' | 'equipment' | 'costume' | 'skill' | 'map';

export interface SearchRow {
  id: number;
  name_en: string;
  image_url?: string | null;
  icon_url?: string | null;
  /** Gear sharing its name with another copy (lib/gear-variants). */
  variant?: SearchVariant | null;
}

export interface SearchVariant {
  slots: number;
  source: 'shop' | 'drop' | null;
}

export interface SkillSearchRow {
  slug: string;
  name: string;
  icon_url?: string | null;
  // Which tab a skill's own detail row lives under on the skills page hinges
  // on this. Optional/null/[] all mean "no class tag" -- isInGameSkill treats
  // them the same way, so the href logic below must too.
  classes?: string[] | null;
}

export interface MapSearchRow {
  map_code: string;
  map_display_name: string | null;
}

export interface SearchGroups {
  monsters: SearchRow[];
  items: SearchRow[];
  cards: SearchRow[];
  equipment: SearchRow[];
  costumes: SearchRow[];
  skills: SkillSearchRow[];
  maps: MapSearchRow[];
}

export interface SearchResult {
  // A string, because skills are keyed by slug and maps by code.
  id: string;
  type: SearchType;
  name: string;
  href: string;
  iconUrl: string | null;
  variant?: SearchVariant | null;
}

export const SEARCH_TYPE_LABELS: Record<SearchType, string> = {
  monster: 'มอนสเตอร์',
  item: 'ไอเทม',
  card: 'การ์ด',
  equipment: 'อุปกรณ์',
  costume: 'คอสตูม',
  skill: 'สกิล',
  map: 'แมพ',
};

function fromItemRow(row: SearchRow, type: SearchType): SearchResult {
  return {
    id: String(row.id),
    type,
    name: row.name_en,
    // Gear, costumes and cards each have their own route since 3 Sep 2026;
    // what stays on the item route is consumables and materials. The badge is
    // what tells the player which kind of thing they found.
    href:
      type === 'equipment'
        ? `/database/equipment/${row.id}`
        : type === 'costume'
          ? `/database/costumes/${costumeId(row.id)}`
          : type === 'card'
            ? `/database/cards/${row.id}`
            : FAMILY_HEAD[row.id]
              ? `/database/items/${FAMILY_HEAD[row.id]}#i${row.id}`
              : `/database/items/${row.id}`,
    iconUrl: row.icon_url ?? null,
    variant: row.variant ?? null,
  };
}

export function mergeSearchResults(groups: SearchGroups): SearchResult[] {
  return [
    ...groups.monsters.map((m) => ({
      id: String(m.id),
      type: 'monster' as const,
      name: m.name_en,
      href: `/database/monsters/${m.id}`,
      iconUrl: m.image_url ?? null,
    })),
    ...groups.items.map((i) => fromItemRow(i, 'item')),
    ...groups.cards.map((c) => fromItemRow(c, 'card')),
    ...groups.equipment.map((e) => fromItemRow(e, 'equipment')),
    ...groups.costumes.map((c) => fromItemRow(c, 'costume')),
    ...groups.skills.map((s) => {
      // The skills page defaults to its "ingame" tab and filters to
      // isInGameSkill(classes) before applying q. A skill that fails that
      // check does not exist on the tab the plain href lands on -- the same
      // failure this task exists to fix, one hop later -- so its href must
      // say which tab it actually lives in.
      const inGame = isInGameSkill(s.classes ?? null);
      const qs = `q=${encodeURIComponent(s.name)}${inGame ? '' : '&tab=unreleased'}`;
      return {
        id: s.slug,
        type: 'skill' as const,
        name: s.name,
        href: `/database/skills?${qs}`,
        iconUrl: s.icon_url ?? null,
      };
    }),
    ...groups.maps.map((m) => ({
      id: m.map_code,
      type: 'map' as const,
      // Defensive fallback, not a gap this data actually has: every row
      // carries a display name today (111 of 497 just repeat their own
      // map_code; 245 is the count of distinct names across all 497). The
      // column's type still allows null, so a future row without one falls
      // back to the code rather than rendering blank.
      name: m.map_display_name ?? m.map_code,
      href: `/database/maps/${encodeURIComponent(m.map_code)}`,
      iconUrl: null,
    })),
  ];
}
