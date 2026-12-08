// Things made by handing materials to an NPC, which neither recipe source
// behind data/crafting-recipes.json carries (owner, 8 Dec 2026: link the
// solutions, the dyes and what else feeds what).
//
// Before this, each lived only on its own guide page, so the chain broke at
// the item pages: Red Herb did not say it becomes Scarlet Dyestuffs, the dye
// did not say what it is made from, and 14 of the 39 hat quests named
// materials whose pages never mentioned the hat. lib/crafting merges these in
// on read, so a rebuild of the generated file cannot drop them, and the
// guides read the same rows instead of keeping a second copy.

import headgear from '@/data/headgear-quests.json';
import type { CraftMaterial, Recipe } from './crafting';

export const ALCHEMY_LAB_GUIDE = { title: 'น้ำยาและสีย้อม', href: '/guides/potion-crafting#alchemy-lab' };
// Who makes what, as the guide's steps 2 and 3 say it.
const SOLUTION_NEEDS =
  'ทำกับ Morgenstein ที่ geffen_in 141/140 อาชีพไหนก็ทำได้ ต้องปลดก่อนครั้งเดียว (ดูขั้นตอนในไกด์) · มีค่าทำ';
const DYE_NEEDS =
  'ทำกับ JavaDullihan ที่ morocc_in 146/99 อาชีพไหนก็ทำได้ ไม่ต้องปลดก่อน · สีส่วนใหญ่ต้องใช้น้ำยา Counteragent หรือ Mixture · มีค่าทำ';

const item = (id: number, name: string, amount = 1, category = 'Other', icon = `/images/items/${id}.gif`): CraftMaterial => ({
  id,
  name,
  icon,
  category,
  amount,
});

function npcRecipe(
  id: string,
  product: CraftMaterial,
  materials: CraftMaterial[],
  extra: Pick<Recipe, 'zeny' | 'guide' | 'needs' | 'sources'>,
): Recipe {
  return {
    id,
    kind: 'quest',
    product,
    materials,
    itemLevel: null,
    skillId: null,
    skillLevel: null,
    // One source each, so not 'both' (the rule lib/crafting.test.ts holds:
    // 'both' means two sources agree). No page splits NPC exchanges by
    // confidence, so the label is not shown anywhere.
    confidence: 'prontera-only',
    ...extra,
  };
}

// The Alchemy Lab (owner, 30 Sep 2026). Steps and amounts from rozerodb's
// Alchemy Lab guide, which says its numbers follow the classic RateMyServer
// quest pages and its NPC screenshots are from Global.
const ALCOHOL = item(970, 'Alcohol');
const BOTTLE = item(713, 'Empty Bottle');
const COUNTER = item(973, 'Counteragent');
const MIXTURE = item(974, 'Mixture');
const RED = (n: number) => item(507, 'Red Herb', n);
const YELLOW = (n: number) => item(508, 'Yellow Herb', n);
const WHITE = (n: number) => item(509, 'White Herb', n);
const BLUE = (n: number) => item(510, 'Blue Herb', n);
const GREEN = (n: number) => item(511, 'Green Herb', n);

const lab = (needs: string) => (product: CraftMaterial, zeny: number, materials: CraftMaterial[]) =>
  npcRecipe(`n${product.id}`, product, materials, {
    zeny,
    guide: ALCHEMY_LAB_GUIDE,
    needs,
    sources: ['rozerodb'],
  });

const solution = lab(SOLUTION_NEEDS);
const dye = lab(DYE_NEEDS);

export const SOLUTION_RECIPES: Recipe[] = [
  solution(COUNTER, 3000, [ALCOHOL, item(971, 'Detrimindexta'), BOTTLE]),
  solution(MIXTURE, 4000, [ALCOHOL, item(972, 'Karvodailnirol'), BOTTLE]),
];

export const DYE_RECIPES: Recipe[] = [
  dye(item(975, 'Scarlet Dyestuffs'), 3000, [RED(30), COUNTER, BOTTLE]),
  dye(item(976, 'Lemon Dyestuffs'), 3000, [YELLOW(30), COUNTER, BOTTLE]),
  dye(item(978, 'Cobaltblue Dyestuffs'), 3500, [BLUE(20), COUNTER, BOTTLE]),
  dye(item(982, 'White Dyestuffs'), 3000, [WHITE(30), COUNTER, BOTTLE]),
  dye(item(979, 'Darkgreen Dyestuffs'), 5000, [BLUE(5), GREEN(20), YELLOW(20), COUNTER, MIXTURE, BOTTLE]),
  dye(item(980, 'Orange Dyestuffs'), 5000, [RED(20), YELLOW(20), COUNTER, MIXTURE, BOTTLE]),
  dye(item(981, 'Violet Dyestuffs'), 5000, [BLUE(10), RED(30), COUNTER, MIXTURE, BOTTLE]),
  dye(item(983, 'Black Dyestuffs'), 7000, [RED(30), YELLOW(30), GREEN(30), BLUE(5), COUNTER, MIXTURE, BOTTLE]),
];

// The hat quests of /guides/clock-tower-hats, from data/headgear-quests.json
// (the game's own quest log). Every one of the 39 is listed; lib/crafting
// keeps whichever recipe it already has for a hat and adds only the rest.
interface HatQuest {
  id: number;
  name: string;
  icon: string;
  category: string;
  npc: string;
  town: string;
  zeny: number;
  mats: { id: number; name: string; n: number; icon: string; category: string }[];
}
export const HAT_QUEST_RECIPES: Recipe[] = (headgear as unknown as { hats: HatQuest[] }).hats.map((h) =>
  npcRecipe(
    `h${h.id}`,
    item(h.id, h.name, 1, h.category, h.icon),
    h.mats.map((m) => item(m.id, m.name, m.n, m.category, m.icon)),
    {
      zeny: h.zeny || undefined,
      guide: { title: 'เควสหมวก', href: '/guides/clock-tower-hats' },
      needs: `แลกกับ ${h.npc} ที่ ${h.town}`,
      sources: ['client'],
    },
  ),
);

// Nordfeld's Quartermaster <Headgear Exchange> (/guides/nordfeld-helm): the
// helm for 300 yellow tokens, a reroll scroll for 10, and the Onyx helm for
// the three things read off the owner's screenshot of 2 Nov 2026.
const NORDFELD = { title: 'หมวก Nordfeld', href: '/guides/nordfeld-helm' };
const NORDFELD_NEEDS = 'แลกกับ Quartermaster <Headgear Exchange> สุดทางในปราสาท Nordfeld';
const png = (id: number, name: string, amount = 1, category = 'Other') =>
  item(id, name, amount, category, `/images/items/${id}.png`);
const nordfeld = (product: CraftMaterial, materials: CraftMaterial[]) =>
  npcRecipe(`f${product.id}`, product, materials, { guide: NORDFELD, needs: NORDFELD_NEEDS, sources: ['owner'] });

export const NORDFELD_RECIPES: Recipe[] = [
  nordfeld(png(401510, 'Nordfeld Platinum Helm', 1, 'Armor'), [png(1002998, 'Advanced Boulder Dwarf Token', 300)]),
  nordfeld(png(107871, 'Nordfeld Helm Scroll'), [png(1002998, 'Advanced Boulder Dwarf Token', 10)]),
  nordfeld(png(401509, 'Nordfeld Onyx Helm', 1, 'Armor'), [
    png(1002995, 'Gleaming Pebble', 100),
    png(1002996, 'Nordium Fragment', 100),
    png(1002997, 'Boulder Dwarf Token', 100),
  ]),
];
