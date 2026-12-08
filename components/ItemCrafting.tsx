// "ทำเองได้จาก" and "เอาไปทำอะไรได้" on an item page.
//
// The recipe data already links both ways (lib/crafting); this puts it where
// someone actually stands when the question comes up. Looking at Iron, the
// useful facts are that Iron Ore becomes it and that most forging recipes
// eat it -- neither of which the item page could say before.
//
// Renders nothing when no recipe touches the item, which is most of them.

import Link from 'next/link';
import RecipeTable from '@/components/RecipeTable';
import { FORGED_NOTE, KIND_NEEDS, KIND_TITLES, SKILL_NEEDS, recipesMaking, recipesUsing, type CraftKind } from '@/lib/crafting';

const GUIDE_OF: Partial<Record<CraftKind, string>> = {
  forge: '/guides/forging',
  arrow: '/guides/arrow-crafting',
  brew: '/guides/potion-crafting',
  cook: '/guides/cooking',
  ore: '/guides/ore-refining',
};

export default function ItemCrafting({ itemId }: { itemId: number }) {
  const making = recipesMaking(itemId);
  const using = recipesUsing(itemId);
  // Capped at 12 for Iron and its 40-odd forging rows, but cutting 1 of 13
  // hid a dye from Red Herb (8 Dec 2026): a short overflow is shown whole.
  const shown = using.length <= 16 ? using.length : 12;
  if (making.length === 0 && using.length === 0) return null;

  // The guides these recipes live on, so the reader can see the whole set.
  const guides = [
    ...[...new Set([...making, ...using].map((r) => r.kind))]
      .map((kind) => ({ title: KIND_TITLES[kind], href: GUIDE_OF[kind] }))
      .filter((g): g is { title: string; href: string } => Boolean(g.href)),
    // A skill-specific recipe (Poison Bottle) links to its own section.
    ...[...new Set([...making, ...using].map((r) => r.skillId))]
      .filter((id): id is number => id !== null && SKILL_NEEDS[id] !== undefined)
      .map((id) => ({ title: SKILL_NEEDS[id].title, href: SKILL_NEEDS[id].guide })),
    // An NPC exchange (dyes, hat quests) names its own guide.
    ...[...making, ...using].flatMap((r) => (r.guide ? [r.guide] : [])),
  ].filter((g, i, all) => all.findIndex((x) => x.href === g.href) === i);

  // What the reader needs, per recipe: the skill's own requirement when it
  // has one, else the kind's.
  const needs = [
    ...new Map(
      making.map((r) => {
        const skill = r.skillId !== null ? SKILL_NEEDS[r.skillId] : undefined;
        if (r.needs) return [r.guide?.title ?? KIND_TITLES[r.kind as CraftKind], r.needs];
        return skill ? [skill.title, skill.needs] : [KIND_TITLES[r.kind as CraftKind], KIND_NEEDS[r.kind as CraftKind]];
      }),
    ),
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <>
      {making.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          {/* A forged weapon is another item (no slots, four random rows), so
              the heading says "another version" rather than "make this". */}
          <h2 className="section-title">{making.every((r) => r.kind === 'forge') ? 'ตีเองได้ (ได้อีกแบบ)' : 'ทำเองได้จาก'}</h2>
          {making.some((r) => r.kind === 'forge') && (
            <p className="muted" style={{ marginTop: 0, marginBottom: 10, fontSize: 13 }}>
              <strong>ได้อีกแบบ:</strong> {FORGED_NOTE}
            </p>
          )}
          {/* The materials alone do not tell a reader where the crafting
              happens, which is what someone asked about Autumn Red Tea. */}
          {needs.map(([title, text]) => (
            <p key={title} className="muted" style={{ marginTop: 0, marginBottom: 10, fontSize: 13 }}>
              <strong>{title}:</strong> {text}
            </p>
          ))}
          <RecipeTable rows={making} />
        </div>
      )}

      {using.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h2 className="section-title">เอาไปทำอะไรได้ ({using.length})</h2>
          {/* Capped: Iron feeds 40-odd forging recipes, and a wall of them
              buries everything under it. The guide holds the full list. */}
          <RecipeTable rows={using.slice(0, shown)} />
          {using.length > shown && (
            <p className="muted" style={{ marginTop: 8 }}>
              แสดง {shown} จาก {using.length} สูตร · ดูครบที่ไกด์ด้านล่าง
            </p>
          )}
        </div>
      )}

      {guides.length > 0 && (
        <p className="muted" style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          ไกด์ที่เกี่ยวข้อง:
          {guides.map((g) => (
            <Link key={g.href} className="chiplink" href={g.href}>
              {g.title}
            </Link>
          ))}
        </p>
      )}
    </>
  );
}
