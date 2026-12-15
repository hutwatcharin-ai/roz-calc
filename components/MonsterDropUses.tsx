// "ของที่ดรอปเอาไปทำอะไรได้" on a monster page.
//
// The drop table answers "what falls"; the next question a player has is
// whether a drop is worth keeping. The item page already knows two answers
// -- recipes that eat the item (lib/crafting) and quests whose text names it
// by id (lib/quests-for-item) -- so this gathers them for every drop in one
// place, instead of making the reader open each item to find out.
//
// Renders nothing when no drop has a known use.

import Link from 'next/link';
import ItemIcon from '@/components/ItemIcon';
import { itemHref } from '@/lib/item-href';
import { recipesUsing } from '@/lib/crafting';
import { questsForItem } from '@/lib/quests-for-item';

export interface DropForUses {
  id: number;
  name: string;
  icon: string | null;
  category: string | null;
}

/** Products shown per drop before the rest fold into "อีก N อย่าง". */
const SHOWN = 5;

export default async function MonsterDropUses({ drops }: { drops: DropForUses[] }) {
  const rows = (
    await Promise.all(
      drops.map(async (drop) => {
        const products = new Map<number, { id: number; name: string; icon: string | null; category: string | null }>();
        for (const r of recipesUsing(drop.id)) {
          if (r.product.id === drop.id || products.has(r.product.id)) continue;
          products.set(r.product.id, {
            id: r.product.id,
            name: r.product.name,
            icon: r.product.icon ?? null,
            category: r.product.category ?? null,
          });
        }
        const quests = await questsForItem(drop.id);
        return { drop, products: [...products.values()], quests };
      }),
    )
  ).filter((row) => row.products.length > 0 || row.quests.length > 0);

  if (rows.length === 0) return null;

  return (
    <div className="card">
      <h2 className="section-title" id="sec-drop-uses">ของที่ดรอปเอาไปทำอะไรได้</h2>
      <ul className="dropuses">
        {rows.map(({ drop, products, quests }) => (
          <li key={drop.id} className="dropuses__row">
            <Link href={itemHref(drop.id, drop.category)} className="dropuses__item">
              <ItemIcon iconUrl={drop.icon} category={drop.category} size={24} />
              <span>{drop.name}</span>
            </Link>
            <div className="dropuses__uses">
              {products.length > 0 && (
                <div className="dropuses__line">
                  <span className="dropuses__label">ใช้ทำ</span>
                  {products.slice(0, SHOWN).map((p) => (
                    <Link key={p.id} href={itemHref(p.id, p.category)} className="dropuses__chip">
                      <ItemIcon iconUrl={p.icon} category={p.category} size={18} />
                      {p.name}
                    </Link>
                  ))}
                  {products.length > SHOWN && (
                    <Link href={itemHref(drop.id, drop.category)} className="dropuses__more">
                      อีก {products.length - SHOWN} อย่าง →
                    </Link>
                  )}
                </div>
              )}
              {quests.length > 0 && (
                <div className="dropuses__line">
                  <span className="dropuses__label">เควส</span>
                  {quests.slice(0, 3).map((q) => (
                    <Link key={q.id} href={`/database/quests/${q.town_key}#q${q.id}`} className="dropuses__chip dropuses__chip--quest">
                      {q.name_th ?? q.name}
                    </Link>
                  ))}
                  {quests.length > 3 && (
                    <Link href={itemHref(drop.id, drop.category)} className="dropuses__more">
                      อีก {quests.length - 3} เควส →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
