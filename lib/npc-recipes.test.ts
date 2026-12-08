import { describe, expect, it } from 'vitest';
import { ALL_RECIPES, recipesMaking, recipesUsing } from './crafting';
import headgear from '@/data/headgear-quests.json';

const products = (rows: { product: { name: string } }[]) => rows.map((r) => r.product.name);

describe('the herb -> solution -> dye -> hat chain on item pages', () => {
  it('Red Herb says it becomes Scarlet Dyestuffs', () => {
    expect(products(recipesUsing(507))).toContain('Scarlet Dyestuffs');
  });
  it('Scarlet Dyestuffs says what it is made from, at what fee, and which hats take it', () => {
    const made = recipesMaking(975);
    expect(made).toHaveLength(1);
    expect(made[0].materials.map((m) => [m.name, m.amount])).toEqual([['Red Herb', 30], ['Counteragent', 1], ['Empty Bottle', 1]]);
    expect(made[0].zeny).toBe(3000);
    expect(products(recipesUsing(975))).toEqual(expect.arrayContaining(['Rainbow Eggshell', 'Tulip Hairpin']));
  });
  it('Counteragent is made only at the NPC: Change Material does not exist in Zero', () => {
    const made = recipesMaking(973);
    expect(made.map((r) => r.id)).toEqual(['n973']);
    expect(products(recipesUsing(973))).toContain('Black Dyestuffs');
  });
});

describe('hat quests', () => {
  it('every hat in the hat guide can be looked up from its materials', () => {
    for (const h of (headgear as { hats: { id: number; mats: { id: number }[] }[] }).hats) {
      expect(recipesMaking(h.id).filter((r) => r.kind === 'quest').length, `hat ${h.id}`).toBeGreaterThan(0);
    }
    expect(products(recipesUsing(914))).toContain('Beanie'); // Fluff
  });
  it('a hat the generated file already had is not listed twice', () => {
    const quests = ALL_RECIPES.filter((r) => r.kind === 'quest');
    const ids = quests.map((r) => r.product.id);
    const twice = ids.filter((id, i) => ids.indexOf(id) !== i && quests.filter((r) => r.product.id === id).every((r) => r.id.startsWith('h')));
    expect(twice).toEqual([]);
    expect(recipesMaking(5039).filter((r) => r.kind === 'quest')).toHaveLength(1); // Rainbow Eggshell
  });
});

describe('Nordfeld', () => {
  it('the helm and its scroll point back from the yellow token', () => {
    expect(products(recipesUsing(1002998))).toEqual(expect.arrayContaining(['Nordfeld Platinum Helm', 'Nordfeld Helm Scroll']));
    expect(recipesMaking(401510)[0].materials[0].amount).toBe(300);
  });
});
