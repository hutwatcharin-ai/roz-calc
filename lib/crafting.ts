// Reading side of data/crafting-recipes.json.
//
// The file is built by scripts/build-crafting-recipes.mjs from two sources
// that are checked against each other; this module only groups and labels,
// it never decides what is true. See the file's own _meta for provenance.

import file from '@/data/crafting-recipes.json';
import { toZeroId } from '@/lib/classic-twins';
import { isAbsentFromGame } from '@/lib/game-absent';
import { DYE_RECIPES, HAT_QUEST_RECIPES, NORDFELD_RECIPES, SOLUTION_RECIPES } from '@/lib/npc-recipes';

export type CraftKind = 'forge' | 'arrow' | 'brew' | 'cook' | 'ore' | 'quest' | 'other';
export type Confidence = 'both' | 'rathena-only' | 'prontera-only';

export interface CraftMaterial {
  id: number;
  name: string;
  /** Sprite path under /public, or null when the item has no mirrored icon. */
  icon?: string | null;
  /** Our own category, for ItemIcon's lettered stand-in and for itemHref. */
  category?: string | null;
  /** 0 means the item must be in the bag but is not used up. */
  amount: number;
  held?: boolean;
}

export interface Recipe {
  id: string;
  kind: CraftKind;
  product: CraftMaterial;
  materials: CraftMaterial[];
  itemLevel: number | null;
  skillId: number | null;
  skillLevel: number | null;
  confidence: Confidence;
  otherRegion?: boolean;
  sources: string[];
  /** Zeny an NPC charges on top of the materials (lib/npc-recipes). */
  zeny?: number;
  /** The guide section this recipe belongs to, when its kind has none. */
  guide?: { title: string; href: string };
  /** What the reader needs, when it is not the kind's usual requirement. */
  needs?: string;
}

/**
 * rAthena production tables include recipes for skills this game does not
 * have. Three of them, found on 10 Sep 2026 when a reader asked where Trunk
 * is crafted and the answer was "Rotten Bandage x10 + Single Cell x10":
 *
 *   2494 GN_CHANGEMATERIAL  Genetic, a third job     56 recipes
 *   2039 AB_ANCILLA         Arch Bishop, a third job  1 recipe
 *
 * RO Zero Global opened second jobs on 3 Sep 2026 and has no third job at
 * all. Our own skills table shows it: "Change Material" and "Ancilla" are
 * there as empty shells -- no class, no type, no description -- while a real
 * skill like Prepare Potion carries classes: ["Alchemist"]. 418 of its 851
 * rows are shells like that.
 *
 * These recipes are dropped rather than labelled: a recipe nobody can perform
 * is not a recipe, and leaving it on an item page sends a reader hunting for
 * materials to make something the game will not let them make.
 *
 * 407 ASC_CDP (Create Deadly Poison, Poison Bottle) was on this list too, as
 * an Assassin Cross skill. In Zero it is not: prontera.info lists it as
 * "Assassin Max Lv 1" and our skills table gives it classes ["Assassin",
 * "Assassin Cross"]. It came back on 11 Sep 2026 when the owner asked for the
 * Assassin's recipe on the potion guide and it was found hidden here.
 */
const SKILLS_NOT_IN_THIS_GAME = new Set([2494, 2039]);

export const CREATE_DEADLY_POISON = 407;
export const CREATE_ELEMENTAL_CONVERTER = 1007;

/**
 * Recipes whose requirement is a specific skill rather than the kind's usual
 * one. Poison Bottle files under "other" in the source, which has no stated
 * requirement, so its item page said nothing about who can make it.
 */
export const SKILL_NEEDS: Record<number, { title: string; needs: string; guide: string }> = {
  [CREATE_DEADLY_POISON]: {
    title: 'ขวดพิษ Assassin',
    needs: 'ต้องเป็น Assassin ที่เรียน Create Deadly Poison (ต้องมี Envenom Lv 10, Detoxify Lv 1 และ Enchant Poison Lv 5 ก่อน)',
    guide: '/guides/potion-crafting#assassin',
  },
  [CREATE_ELEMENTAL_CONVERTER]: {
    title: 'ใบธาตุ Sage',
    needs: 'ต้องเป็น Sage และทำเควสต์ Create Elemental Converter กับ Mishuna ที่ Academy เมือง Izlude ก่อน (เปลี่ยนอาชีพแล้วสกิลยังเป็นสีเทา)',
    guide: '/guides/elemental-converter',
  },
};

export function recipesOfSkill(skillId: number): Recipe[] {
  return RECIPES.filter((r) => r.skillId === skillId);
}

// rAthena's forge rows name classic ids; they point at the Zero copy with the
// fewest slots (lib/classic-twins). What a forge actually makes is another
// item again -- same name, no slots, four random option rows (owner, 5 Oct
// 2026) -- with no page here; FORGED_NOTE says so wherever a recipe shows.
const zero = (m: CraftMaterial): CraftMaterial => {
  const id = toZeroId(m.id);
  return id === m.id ? m : { ...m, id, icon: `/images/items/${id}.gif` };
};
// Recipes the live game makes differently from both sources. Applied here,
// on read, so a rebuild of data/crafting-recipes.json cannot undo them.
//
// Elemental Converter (owner, 9 Oct 2026, from DOUGH's Zero clip
// https://www.youtube.com/watch?v=7BC1BCsxteE at 7:28-8:06): one Empty Scroll
// and ONE elemental stone of that element, 100% success. rAthena's and
// prontera's "Empty Scroll + 3 Scorpion Tail" style rows are the classic
// recipe; the four drops it names are what the skill's quest asks for.
const mat = (id: number, name: string, amount = 1): CraftMaterial => ({ id, name, icon: `/images/items/${id}.gif`, category: 'Other', amount });
const EMPTY_SCROLL = mat(7433, 'Empty Scroll');
const ZERO_RECIPE_FIXES: Record<number, CraftMaterial[]> = {
  12114: [EMPTY_SCROLL, mat(990, 'Red Blood')],
  12115: [EMPTY_SCROLL, mat(991, 'Crystal Blue')],
  12116: [EMPTY_SCROLL, mat(993, 'Green Live')],
  12117: [EMPTY_SCROLL, mat(992, 'Wind of Verdure')],
};

// Cooking in Zero takes ONE of each ingredient (owner checked in game, 16 Oct
// 2026; the Korean Zero guide says the same patch, dcinside ragzero 48973).
// Both sources list classic amounts (x10, x20 ...). Held cookbooks stay 0.
const oneEach = (m: CraftMaterial): CraftMaterial => (m.amount > 0 ? { ...m, amount: 1 } : m);

const OF_SKILLS_HERE = (file as unknown as { recipes: Recipe[] }).recipes.filter(
  (recipe) => recipe.skillId === null || !SKILLS_NOT_IN_THIS_GAME.has(recipe.skillId),
);
const RECIPES = OF_SKILLS_HERE
  .map((recipe) => {
    const fix = ZERO_RECIPE_FIXES[recipe.product.id];
    if (fix && recipe.kind === 'other') return { ...recipe, product: zero(recipe.product), materials: fix };
    const materials = recipe.materials.map(zero);
    return { ...recipe, product: zero(recipe.product), materials: recipe.kind === 'cook' ? materials.map(oneEach) : materials };
  })
  // A recipe whose product or any material the live client lacks cannot be
  // made here: Arrow Crafting's classic sources (Fin Helm, Red Bijou, Fang of
  // Hatii) are not in Zero (lib/game-absent).
  .filter((recipe) => !isAbsentFromGame(recipe.product.id) && !recipe.materials.some((m) => isAbsentFromGame(m.id)));

/** How many the skill filter above removes, for a page that wants to say so. */
export const RECIPES_HIDDEN_UNAVAILABLE =
  (file as unknown as { recipes: Recipe[] }).recipes.length - OF_SKILLS_HERE.length;

/** How many the not-in-game filter removes on top of that. */
export const RECIPES_HIDDEN_ABSENT = OF_SKILLS_HERE.length - RECIPES.length;

// NPC exchanges neither source carries (lib/npc-recipes). Added after the
// counts above, which describe the generated file. A hat quest the file
// already has keeps its own row; only the missing ones are added.
const MADE_BY_QUEST = new Set(RECIPES.filter((r) => r.kind === 'quest').map((r) => r.product.id));
const NPC_ADDED = [
  ...SOLUTION_RECIPES,
  ...DYE_RECIPES,
  ...HAT_QUEST_RECIPES.filter((r) => !MADE_BY_QUEST.has(r.product.id)),
  ...NORDFELD_RECIPES,
];
RECIPES.push(...NPC_ADDED);

/** How many NPC exchanges lib/npc-recipes adds on top of the file. */
export const RECIPES_ADDED_NPC = NPC_ADDED.length;

/** Under every forge recipe: what comes out is not the item on the page. */
export const FORGED_NOTE =
  'ของที่ตีได้ชื่อเดียวกัน แต่เป็นอีกแบบ: ไม่มีช่องการ์ด และสุ่มออปชั่นเพิ่ม 4 แถว · เว็บยังไม่มีหน้าของแบบตีเอง';

export const KIND_TITLES: Record<CraftKind, string> = {
  forge: 'ตีอาวุธ',
  arrow: 'ทำลูกศร',
  brew: 'ปรุงยา',
  cook: 'ทำอาหาร',
  ore: 'หลอมแร่และหินธาตุ',
  quest: 'เอาของไปแลก',
  other: 'อื่นๆ',
};

// Said in the words a reader can act on, not in the words a database uses.
export const CONFIDENCE_LABELS: Record<Confidence, string> = {
  both: 'ตรงกัน 2 แหล่ง',
  'rathena-only': 'ยังไม่ยืนยันกับ Zero',
  'prontera-only': 'ยังไม่ยืนยันกับ Zero',
};

export const CONFIDENCE_WHY: Record<Confidence, string> = {
  both: 'ทั้งตารางฝั่งเซิร์ฟเวอร์ของ rAthena และฐานข้อมูล Zero ระบุตรงกันว่าใช้วัตถุดิบชุดนี้',
  'rathena-only': 'มีในตารางฝั่งเซิร์ฟเวอร์ของ rAthena (RO คลาสสิก) แต่ยังไม่มีฐานข้อมูล Zero ไหนยืนยัน',
  'prontera-only': 'มีเฉพาะในฐานข้อมูล Zero แหล่งเดียว ยังไม่มีตารางฝั่งเซิร์ฟเวอร์ยืนยัน',
};

/**
 * What a reader needs before a recipe of this kind is any use to them.
 *
 * The item page used to print materials and link to the guide, and a reader
 * who landed on Autumn Red Tea (10 Sep 2026) still had to ask where cooking
 * happens. Each line is the requirement its own guide already states, kept
 * here so the item page and the guide cannot drift apart.
 */
export const KIND_NEEDS: Record<CraftKind, string | null> = {
  forge: 'ต้องเป็น Blacksmith ที่มีสกิลตีของชนิดนั้น (เช่น Smith Sword) พร้อมค้อนกับทั่ง',
  arrow: 'ต้องเป็น Archer แล้วใช้สกิล Making Arrow',
  brew: 'ต้องเป็น Alchemist ที่เรียน Potion Research Lv.5 แล้วใช้ Prepare Potion พร้อม Medicine Bowl 1 ชิ้นต่อครั้ง',
  cook: 'ต้องมีชุดทำอาหารกับตำราระดับที่ตรงกับสูตรติดตัว ตำราไม่ถูกใช้หมด ใช้ซ้ำได้เรื่อยๆ',
  ore: 'ต้องเป็น Blacksmith ที่มีสกิลหลอมแร่ (Iron Tempering / Steel Tempering)',
  quest: 'แลกกับ NPC ไม่ใช่สกิลคราฟต์',
  other: null,
};

export function recipesOfKind(kind: CraftKind): Recipe[] {
  return RECIPES.filter((r) => r.kind === kind);
}

/**
 * Confirmed first, then alphabetical -- by the column the reader is looking
 * things up in. On the arrow guide that is the MATERIAL: every one of the
 * 212 rows produces something called "Arrow", so sorting by product leaves
 * the reader scanning an identical column for the thing they actually have
 * in their bag.
 */
export function sortRecipes(rows: Recipe[], by: 'product' | 'material' = 'product'): Recipe[] {
  const rank = (c: Confidence) => (c === 'both' ? 0 : 1);
  const label = (r: Recipe) =>
    by === 'material' ? (r.materials.find((m) => !m.held) ?? r.materials[0]).name : r.product.name;
  return [...rows].sort(
    (a, b) => rank(a.confidence) - rank(b.confidence) || label(a).localeCompare(label(b)),
  );
}

export function splitByConfidence(
  rows: Recipe[],
  by: 'product' | 'material' = 'product',
): { confirmed: Recipe[]; unconfirmed: Recipe[] } {
  return {
    confirmed: sortRecipes(rows.filter((r) => r.confidence === 'both'), by),
    unconfirmed: sortRecipes(rows.filter((r) => r.confidence !== 'both'), by),
  };
}

/** Every recipe that uses this item, for an item page's "ใช้ทำอะไรได้". */
export function recipesUsing(itemId: number): Recipe[] {
  return sortRecipes(RECIPES.filter((r) => r.materials.some((m) => m.id === itemId)));
}

/** Every way to make this item, for an item page's "ทำเองได้จาก". */
export function recipesMaking(itemId: number): Recipe[] {
  return sortRecipes(RECIPES.filter((r) => r.product.id === itemId));
}

export function craftCounts(): Record<CraftKind, { total: number; confirmed: number }> {
  const out = {} as Record<CraftKind, { total: number; confirmed: number }>;
  for (const r of RECIPES) {
    const slot = out[r.kind] ?? { total: 0, confirmed: 0 };
    slot.total += 1;
    if (r.confidence === 'both') slot.confirmed += 1;
    out[r.kind] = slot;
  }
  return out;
}

export const ALL_RECIPES = RECIPES;
