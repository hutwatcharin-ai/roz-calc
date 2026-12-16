// The words for lib/gear-variants' sources, apart from it so the search box
// (a client component) can show them without bundling the NPC shop data.

export type VariantSource = 'shop' | 'drop';

export const SOURCE_LABEL: Record<VariantSource, string> = {
  shop: 'ซื้อร้าน',
  drop: 'ดรอป',
};
