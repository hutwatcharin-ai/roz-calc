import '../page.css';
import DropperGrid, { type Dropper } from '@/components/DropperGrid';
import ItemFormerNameLine from '@/components/ItemFormerNameLine';
import AbsentFromGameNote from '@/components/AbsentFromGameNote';
import { isAbsentFromGame } from '@/lib/game-absent';
import { toZeroId } from '@/lib/classic-twins';
import { isCVariant } from '@/lib/c-variant';
import ItemCrafting from '@/components/ItemCrafting';
import FarmSpots from '@/components/FarmSpots';
import ItemShops from '@/components/ItemShops';
import ItemQuests from '@/components/ItemQuests';
import { questsForItem } from '@/lib/quests-for-item';
import { itemSummary } from '@/lib/item-summary';
import ItemLinks from '@/components/ItemLinks';
import { boxesHolding, familyHeadOf, familyOf } from '@/lib/item-links';
import ItemGuideRefs from '@/components/ItemGuideRefs';
import InSetBox from '@/components/InSetBox';
import ThaiAliasLine from '@/components/ThaiAliasLine';
import { thaiAliasNames } from '@/lib/thai-aliases';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, entityJsonLd } from '@/lib/jsonld';
import Link from 'next/link';
import RecordVisit from '@/components/RecordVisit';
import WishButton from '@/components/WishButton';
import ItemIcon from '@/components/ItemIcon';
import ItemHoloCard from '@/components/ItemHoloCard';
import { itemArt } from '@/lib/item-art';
// app/database/items/[id]/page.tsx
import { supabaseRead } from '@/lib/supabase';
import AdSlot from '@/components/AdSlot';
import FeedbackButton from '@/components/FeedbackButton';
import DescriptionLanguageToggle from '@/components/DescriptionLanguageToggle';
import { composeThaiDescription } from '@/lib/item-description-th';
import { clientThaiDescription } from '@/lib/client-thai-descriptions';
import { gameThaiDescription } from '@/lib/game-items';
import { fetchAllRows } from '@/lib/fetch-all-rows';
import { isCardCategory, isEquipmentCategory, itemHref } from '@/lib/item-href';
import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';

// ISR (SEO audit Critical-adjacent, perf #1): game reference data changes only
// when we import — cache the rendered page and let the CDN serve it. A deploy
// or the 24h window busts it.
export const revalidate = 86400;

// Empty on purpose: no paths are prebuilt (build stays fast), but the mere
// presence of generateStaticParams switches the route from per-request SSR to
// on-demand ISR -- first hit renders, later hits come from the page cache.
export async function generateStaticParams() {
  return [];
}



// Shared by generateMetadata and the page body so a request does one query for
// the row instead of two -- the two callers used to select different column
// lists, which meant Next's fetch memoisation couldn't collapse them. Returns
// the raw { data, error } so each caller keeps its own error handling; this
// helper must not swallow the error itself.
const getItem = cache(async (id: number) => {
  // A non-numeric URL segment (/database/items/abc) makes id NaN. Postgres
  // rejects NaN against an integer column as a genuine query error, which the
  // callers below correctly turn into a 500 -- right for a real backend
  // failure, wrong for a malformed path that was never going to match a row.
  // Short-circuit to the same shape a clean "not found" query already
  // returns, so it 404s through the existing !item check instead.
  if (Number.isNaN(id)) return { data: null, error: null } as const;
  return await supabaseRead().from('items').select('*').eq('id', id).maybeSingle();
});

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const { data: item, error } = await getItem(Number(params.id));

  // A failed query must not read as "this item does not exist" -- only a
  // clean query returning no row may claim that. On error we know nothing
  // about the row, so we make no title/description claim either way rather
  // than tell a crawler a live page is dead.
  if (error) {
    console.error('item detail query failed (metadata)', error);
    return {};
  }

  if (!item) return { title: 'ไม่พบไอเทมนี้' };

  const parts: string[] = [];
  if (item.category) parts.push(item.category);
  if (item.atk !== null) parts.push(`ATK ${item.atk}`);
  if (item.required_level !== null) parts.push(`ใช้ได้ที่เลเวล ${item.required_level}`);

  // An item you buy and an item you farm are different questions, and the
  // title has to answer the one being asked. "milk ro ซื้อที่ไหน" put us at
  // position 3.7 with no click for 6 impressions, under a title that said
  // "which monster drops it" (Search Console, 90 days to 7 Sep 2026).
  const thai = thaiAliasNames('items', item.id);
  const thaiPart = thai.length > 0 ? ` (${thai.join(' / ')})` : '';
  const slotPart = item.slots > 0 ? ` [${item.slots}]` : '';
  const buyable = typeof item.buy_price === 'number' && item.buy_price > 0;
  const angle = buyable
    ? `ราคาซื้อ ${item.buy_price.toLocaleString('en-US')}z · ดรอปจากมอนตัวไหน`
    : 'ดรอปจากมอนตัวไหน';

  return {
    // Not in the live client: the page stays, search engines are asked to skip it.
    ...(isAbsentFromGame(item.id) ? { robots: { index: false, follow: true } } : {}),
    title: familyOf(item.id)
      ? `${familyOf(item.id)!.name} ทุกระดับ (${familyOf(item.id)!.members.length}) — ผลแต่ละระดับ`
      : `${item.name_en}${slotPart}${thaiPart} — ${angle}`,
    description: `${item.name_en}${thai.length > 0 ? ` หรือที่เรียกกันว่า ${thai.join(' / ')}` : ''}${parts.length ? ` ${parts.join(' ')}` : ''}${buyable ? ` ซื้อจาก NPC ${item.buy_price.toLocaleString('en-US')}z` : ''} — ดูว่าดรอปจากมอนสเตอร์ตัวไหน อัตราดรอปเท่าไร และราคาขายใน RO Zero Thai`,
  };
}

export default async function ItemDetailPage({ params }: { params: { id: string } }) {
  const db = supabaseRead();
  const id = Number(params.id);

  // maybeSingle (not single): a missing id must come back as data:null with no
  // error, so a genuine 404 stays distinguishable from a real query failure.
  const { data: item, error } = await getItem(id);

  // Before the dictionary reads, not after: an item query that failed renders
  // this message no matter what the dictionaries say, so paying for two full
  // table reads first is work thrown away on every failure.
  //
  // A failed query must not read as "this item does not exist".
  if (error) {
    console.error('item detail query failed', error);
    // Thrown, not rendered: these pages are ISR (revalidate 86400), and a
    // rendered "error, try again" is a successful render that gets cached for
    // a day. Seen 7 Sep 2026 on a transient Supabase timeout. A throw goes to
    // app/error.tsx and is never cached.
    throw new Error(`item detail query failed: ${error.message}`);
  }

  // Alongside the error branch above, and for the same reason: a request for an
  // id that does not exist renders a 404 whatever the dictionaries hold, so
  // reading two full tables first is work thrown away on every bad id --
  // including every crawler probing for one.
  //
  // A clean query that found no row is a genuine 404. The error branch above
  // must never become one: a query we simply failed to run says nothing about
  // whether the item exists.
  if (!item) {
    notFound();
  }

  // Gear, costumes and cards moved to their own routes on 3 Sep 2026 (see the
  // header comment on app/database/equipment/[id]/page.tsx). Old links,
  // bookmarks and anything already crawled land here and are sent on
  // permanently, so a row has one canonical URL rather than two pages holding
  // it. What is left here is consumables and materials.
  // A classic leftover goes straight to its Zero copy (lib/classic-twins), not
  // through /database/equipment/<old id> first.
  if (isEquipmentCategory(item.category) || isCardCategory(item.category)) {
    permanentRedirect(itemHref(toZeroId(id), item.category));
  }
  // One level of a ladder ("STR +3") lives on the ladder's page (lib/item-links).
  const head = familyHeadOf(id);
  if (head !== null) permanentRedirect(`/database/items/${head}#i${id}`);
  const family = familyOf(id);

  // A failed query must not read as "nothing drops this" (data: null looks
  // identical to a real empty result without its own error slot).
  const { data: droppedBy, error: droppedByError } = await db
    .from('monster_drops')
    .select('rate, monsters(id, name_en, image_url, level)')
    .eq('item_id', id)
    .order('rate', { ascending: false });
  if (droppedByError) console.error('item dropped-by query failed', droppedByError);

  // Paginated, not a bare .select(): PostgREST caps at 1,000 rows and reports
  // no error when it truncates. item_description_lines holds roughly 1,339
  // distinct prose lines after batch 2, so about 339 items' worth of effects
  // would silently render in English with linesError null and nothing logged.
  const [{ data: lineRows, error: linesError }, { data: termRows, error: termsError }] =
    await Promise.all([
      fetchAllRows<{ source_line: string; thai_line: string }>((from, to) =>
        db
          .from('item_description_lines')
          .select('source_line, thai_line')
          .order('source_line')
          .range(from, to),
      ),
      fetchAllRows<{ source_term: string; thai_term: string | null }>((from, to) =>
        db
          .from('item_description_terms')
          .select('source_term, thai_term')
          .order('source_term')
          .range(from, to),
      ),
    ]);

  // A dictionary that failed to load is not an empty dictionary. Falling back to
  // English for every line is the right behaviour either way, but the two cases
  // must stay distinguishable in the logs.
  if (linesError) console.error('item description lines query failed', linesError);
  if (termsError) console.error('item description terms query failed', termsError);

  const dict = {
    lines: new Map((lineRows ?? []).map((r) => [r.source_line, r.thai_line])),
    terms: new Map((termRows ?? []).map((r) => [r.source_term, r.thai_term])),
  };

  const summary = itemSummary({
    id: item.id,
    sellPrice: item.sell_price,
    drops: (droppedBy ?? [])
      .filter((d: any) => d.monsters && !isCVariant(d.monsters.name_en))
      .map((d: any) => ({ name: d.monsters.name_en, level: d.monsters.level ?? null, rate: d.rate })),
    questCount: (await questsForItem(item.id)).length,
    boxCount: boxesHolding(item.id).length,
  });

  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/database/items">ไอเทม</Link>
        <span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">{item.name_en}</span>
      </nav>
      <RecordVisit kind="item" id={item.id} name={item.slots > 0 ? `${item.name_en} [${item.slots}]` : item.name_en} />
      <AbsentFromGameNote id={item.id} />
      <ItemFormerNameLine id={item.id} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'ไอเทม', path: '/database/items' },
          { name: item.name_en, path: `/database/items/${item.id}` },
        ])}
      />
      <JsonLd
        data={entityJsonLd({
          path: `/database/items/${item.id}`,
          name: item.slots > 0 ? `${item.name_en} [${item.slots}]` : item.name_en,
          description: item.description_th ?? item.description,
          properties: [
            ...(item.category ? [{ name: 'Category', value: item.category }] : []),
            ...(item.buy_price ? [{ name: 'BuyPrice', value: item.buy_price, unitText: 'Zeny' }] : []),
            ...(item.sell_price ? [{ name: 'SellPrice', value: item.sell_price, unitText: 'Zeny' }] : []),
            ...(item.slots > 0 ? [{ name: 'Slots', value: item.slots }] : []),
          ],
        })}
      />

      {/* The hero: a big sprite next to the name, and the stats as labelled
          tiles rather than a prose line -- a reader scans ATK/price the way
          they scan a stat window in game, not as a sentence (competitor-gap
          note in memory, plan item 3). Tiles render only for stats the item
          actually has: a potion page shows prices, not a wall of dashes. */}
      {/* Item window (owner, 3 Nov 2026): the picture card first, the name and
          stat strip tight beside it. */}
      <div className={itemArt(item.id) && !family ? 'gearhead' : undefined}>
        {/* The collection picture as a plain card: everyday items do not get
            the holo the gear pages have (owner, 3 Nov 2026). */}
        {!family && itemArt(item.id) && (
          <ItemHoloCard src={itemArt(item.id)!} name={item.name_en} kind="item" type={item.category} slots={item.slots ?? 0} level={null} plain icon={<ItemIcon iconUrl={item.icon_url} category={item.category} size={24} />} />
        )}
      <div className="gearhead__info">
      <div className="archero">
        {/* flex: none -- in a flex row beside a long description the 64px icon
            was squeezed to about 30px on a phone (UX review, 11 Sep 2026). */}
        <span className="itemframe" data-kind="item">
          <ItemIcon iconUrl={item.icon_url} category={item.category} size={64} />
        </span>
        <div>
          <p className="arckicker">ITEM · {item.category ?? 'Other'} · ID {item.id}</p>
          <h1 className="pagehead__title arcname">
            {family ? `${family.name} ทุกระดับ` : item.name_en}
            {item.slots > 0 && (
              <span className="slotbadge" title={`ใส่การ์ดได้ ${item.slots} ช่อง`}>
                [{item.slots}]
                <span aria-hidden="true">{Array.from({ length: item.slots }, (_, i) => <i key={i} />)}</span>
              </span>
            )}
          </h1>
          <ThaiAliasLine kind="items" id={item.id} />
          {/* Not on a ladder page: one star could not say which level. */}
          {!family && !isAbsentFromGame(item.id) && (
            <WishButton kind="item" id={item.id} name={item.slots > 0 ? `${item.name_en} [${item.slots}]` : item.name_en} icon={item.icon_url} drops={Boolean(droppedBy?.length)} />
          )}
          {/* One fluent sentence a crawler or reader can lift whole (GEO
              audit), built from this item's own facts (lib/item-summary). */}
          {summary.length > 0 && (
            <p className="muted" style={{ marginTop: 6 }}>
              {item.name_en} {summary.join(' · ')}
            </p>
          )}
        </div>
      </div>

      <div className="statgrid statgrid--window" style={{ marginTop: 20 }}>
        {item.slots !== null && item.slots !== undefined && (
          <div className="statgrid__cell">
            <span className="reward-label">Slot</span>
            <span className="reward-value mono">{item.slots > 0 ? `[${item.slots}]` : 'ไม่มี'}</span>
          </div>
        )}
        {item.atk !== null && (
          <div className="statgrid__cell">
            <span className="reward-label">ATK</span>
            <span className="reward-value mono">{item.atk}</span>
          </div>
        )}
        {item.weapon_level !== null && (
          <div className="statgrid__cell">
            <span className="reward-label">Weapon Lv</span>
            <span className="reward-value mono">{item.weapon_level}</span>
          </div>
        )}
        {/* A 0 here is the table's blank, not a fact (owner, 16 Oct 2026). */}
        {item.required_level ? (
          <div className="statgrid__cell">
            <span className="reward-label">ใช้ได้ที่เลเวล</span>
            <span className="reward-value mono">{item.required_level}</span>
          </div>
        ) : null}
        {item.buy_price ? (
          <div className="statgrid__cell">
            <span className="reward-label">ราคาซื้อ</span>
            <span className="reward-value mono">{item.buy_price.toLocaleString('en-US')}</span>
          </div>
        ) : null}
        {item.sell_price ? (
          <div className="statgrid__cell">
            <span className="reward-label">ราคาขาย</span>
            <span className="reward-value mono">{item.sell_price.toLocaleString('en-US')}</span>
          </div>
        ) : null}
        {item.weapon_level !== null && item.weapon_level >= 1 && (
          <Link href="/tools/refine" className="statgrid__cell statgrid__cell--link">
            <span className="reward-label">ตีบวกตัวนี้</span>
            <span className="reward-value">คิดต้นทุน →</span>
          </Link>
        )}
      </div>
      </div>
      </div>
      {item.equippable_classes.length > 0 && (
        <p className="muted" style={{ marginTop: 10 }}>สวมใส่ได้: {item.equippable_classes.join(', ')}</p>
      )}
      <InSetBox itemId={item.id} />
      <ItemGuideRefs itemId={item.id} />

      {item.description && (() => {
        // The dictionary first: it is built against this game's own text. Only
        // when it can translate nothing does the client file get a turn, and
        // the page then says where that Thai came from.
        // Where the Thai came from stays in the data file's _meta and in
        // scripts/build-item-descriptions-th.mjs; the reader gets the sentence,
        // not the provenance (site owner, 10 Sep 2026).
        // The game's own Thai text wins outright when the live client has it
        // (owner's pick, 22 Sep 2026): it is what the player reads in game.
        const fromGame = gameThaiDescription(item.id);
        const composed = composeThaiDescription(item.description, dict);
        const fromDictionary = composed.some((l) => l.thai !== null);
        const fromClient = fromGame ?? (fromDictionary ? null : clientThaiDescription(item.id));
        return (
          <div className="card" style={{ marginTop: 20 }}>
            <h2 className="section-title">คำอธิบาย</h2>
            <DescriptionLanguageToggle
              thaiLines={fromClient ?? composed.map((l) => l.thai ?? l.source)}
              englishLines={item.description.split('\n').map((l: string) => l.replace(/\^[0-9a-fA-F]{6}/g, '').trim()).filter((l: string) => l !== '')}
            />
          </div>
        );
      })()}
      {/* Before the drop list: a craftable item is usually made, not farmed,
          and the recipe is the shorter answer. */}
      <ItemShops itemId={item.id} />

      {/* The other half of a link that ran one way: quest text names its
          items by id, so a quest page could point here and this page could
          not point back. */}
      <ItemQuests itemId={item.id} />

      <ItemCrafting itemId={item.id} />

      <ItemLinks itemId={item.id} />

      <FarmSpots droppers={(droppedBy ?? []).filter((d: any) => d.monsters).map((d: any) => ({ monster_id: d.monsters.id, name: d.monsters.name_en, level: d.monsters.level ?? null, rate: d.rate }))} />

      {/* No box at all when nothing drops it: "no data" on most pages read as
          filler (owner, 16 Oct 2026). */}
      {(droppedByError || (droppedBy ?? []).length > 0) && (
      <div className="card" style={{ marginTop: 20 }}>
        <h2 style={{ fontFamily: 'var(--font-chakra), sans-serif', marginBottom: 10 }}>มอนสเตอร์ที่ดรอปของนี้</h2>
        {droppedByError ? (
          <p style={{ color: 'var(--faint)' }}>โหลดข้อมูลมอนสเตอร์ที่ดรอปไม่สำเร็จ ลองใหม่อีกครั้ง</p>
        ) : (
          // Cards with the sprite at its own shape and the rate as the big
          // number (owner, 30 Sep 2026), the same read as the star-gear
          // droppers; the old rows drew every sprite in a 20px square.
          <DropperGrid droppers={(droppedBy ?? []) as unknown as Dropper[]} />
        )}
      </div>
      )}
      {/* The detail slot, as on monster and gear pages: /advertise sells it on
          card and item pages too, and these two never had it (Gametopup.center
          asked where its banner was, 27 Nov 2026). No Google unit when unsold,
          so the AdSense layout these pages were reviewed with is unchanged. */}
      <AdSlot slot="detail" adsense={false} />
      <div style={{ marginTop: 20 }}>
        <FeedbackButton pageType="item" entityId={String(item.id)} />
      </div>
    </main>
  );
}
