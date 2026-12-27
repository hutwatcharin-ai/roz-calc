// app/database/cards/[id]/page.tsx
//
// Cards had a list of their own since August but no detail page: clicking one
// landed on the generic item template, which leads with prices and slots and
// buries the one line a card is read for. Split out 3 Sep 2026, the same day as
// gear and costumes; lib/item-href.ts holds the rule all four routes key off.
import { cardEffectTh, clientTextFix } from '@/lib/client-text-fixes';
import '../page.css';
import ItemFormerNameLine from '@/components/ItemFormerNameLine';
import AbsentFromGameNote from '@/components/AbsentFromGameNote';
import { isAbsentFromGame } from '@/lib/game-absent';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, entityJsonLd } from '@/lib/jsonld';
import RecordVisit from '@/components/RecordVisit';
import WishButton from '@/components/WishButton';
import AdSlot from '@/components/AdSlot';
import FeedbackButton from '@/components/FeedbackButton';
import DescriptionLanguageToggle from '@/components/DescriptionLanguageToggle';
import { composeThaiDescription } from '@/lib/item-description-th';
import { gameThaiDescription } from '@/lib/game-items';
import { getGearItem, loadGearExtras } from '@/lib/gear-detail';
import { isCardCategory, itemHref } from '@/lib/item-href';
import { thaiAliasNames } from '@/lib/thai-aliases';
import { cardSlot, equipmentHrefForSlot, parseCardSlot } from '@/lib/card-slot';
import { isCVariant } from '@/lib/c-variant';
import { cardRelease, releaseText } from '@/lib/card-availability';
import { CardDroppers, CardHero } from './hero';
import ItemGuideRefs from '@/components/ItemGuideRefs';
import FarmSpots from '@/components/FarmSpots';
import CardFarm from '@/components/CardFarm';
import { cardArtUrl } from '@/lib/card-art';
import { monsterLabel } from '@/lib/monster-known-as';
import InSetBox from '@/components/InSetBox';
import ItemEffectsCard from '@/components/ItemEffectsCard';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

export const revalidate = 86400;

export async function generateStaticParams() {
  return [];
}

// Type, Equipped on and Weight are structure, not effect -- the same split the
// card list makes, so a card's effect reads the same in both places.
const BOILERPLATE = /^(Type|Equipped on|Weight)\s*:/;

function effectLines(description: string | null): string[] {
  if (!description) return [];
  return description
    .split('\n')
    .map((l) => l.replace(/\^[0-9a-fA-F]{6}/g, '').trim())
    .filter((l) => l !== '' && !BOILERPLATE.test(l));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const { data: item, error } = await getGearItem(Number(params.id));

  if (error) {
    console.error('card detail query failed (metadata)', error);
    return {};
  }

  if (!item) return { title: 'ไม่พบการ์ดใบนี้' };

  const slot = parseCardSlot(item.description);
  const effect = cardEffectTh(item.id, item.description_th) ?? effectLines(item.description).join(' ');

  // Cards get nicknamed after what they do, not what they are called:
  // "การ์ดเทเล" is the Creamy Card, which grants Teleport.
  const thai = thaiAliasNames('items', item.id);
  const thaiPart = thai.length > 0 ? ` (${thai.join(' / ')})` : '';

  return {
    // Not in the live client: the page stays, search engines are asked to skip it.
    ...(isAbsentFromGame(item.id) ? { robots: { index: false, follow: true } } : {}),
    title: `${item.name_en}${thaiPart} — เอฟเฟกต์และมอนที่ดรอป`,
    description: `${item.name_en}${thai.length > 0 ? ` หรือที่เรียกกันว่า ${thai.join(' / ')}` : ''}${slot ? ` ใส่ช่อง ${slot}` : ''}${effect ? ` — ${effect}` : ''} ดูมอนสเตอร์ที่ดรอปและอัตราดรอปใน RO Zero Thai`,
  };
}

/** Creamy Card: Teleport Lv.1 (client text), what all-day bots teleport with. */
const CREAMY_CARD = 4040;

export default async function CardDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const { data: item, error } = await getGearItem(id);

  if (error) {
    console.error('card detail query failed', error);
    // Thrown, not rendered: these pages are ISR (revalidate 86400), and a
    // rendered "error, try again" is a successful render that gets cached for
    // a day. Seen 7 Sep 2026 on a transient Supabase timeout. A throw goes to
    // app/error.tsx and is never cached.
    throw new Error(`card detail query failed: ${error.message}`);
  }

  if (!item) {
    notFound();
  }

  // Anything that is not a card has its canonical home elsewhere. Redirect
  // rather than render, so one row is never served (and indexed) at two URLs.
  if (!isCardCategory(item.category)) {
    permanentRedirect(itemHref(id, item.category));
  }

  const { droppedBy, droppedByError, dict } = await loadGearExtras(id);
  const slot = parseCardSlot(item.description);
  const english = effectLines(item.description);
  // description_th is a curated one-line translation (all 313 cards have one);
  // the generic line dictionary is the fallback for a row that ever lacks it.
  const effectTh = cardEffectTh(item.id, item.description_th);
  const thai = effectTh
    ? [effectTh]
    : composeThaiDescription(item.description ?? '', dict)
        .map((l) => l.thai ?? l.source)
        .filter((l) => l !== '' && !BOILERPLATE.test(l));
  const release = cardRelease(item.name_en, item.id);
  const rows = (droppedBy ?? []).filter((d: any) => d.monsters && !isCVariant(d.monsters.name_en));
  const source = rows[0] ?? null;
  // Only droppers whose rate is known can be rolled.
  const farmMobs = rows
    .filter((d: any) => d.rate > 0)
    .map((d: any) => ({ id: d.monsters.id, name: monsterLabel(d.monsters.id, d.monsters.name_en), image: d.monsters.image_url ?? null, rate: d.rate }));

  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/database/cards">การ์ด</Link>
        <span className="crumbs__sep" aria-hidden="true">›</span>
        {slot ? (
          <>
            {/* The list filters on the folded value ('headgear'), not on the
                client's own wording ('Headgear'), so linking the raw string
                quietly matched nothing and showed all 315 cards. */}
            <Link href={`/database/cards?slot=${encodeURIComponent(cardSlot(item.description) ?? '')}`}>{slot}</Link>
            {cardSlot(item.description) && (
              <>
                {' · '}
                <Link href={equipmentHrefForSlot(cardSlot(item.description)!)}>ดูอุปกรณ์ที่ใส่ช่องนี้</Link>
              </>
            )}
            <span className="crumbs__sep" aria-hidden="true">›</span>
          </>
        ) : null}
        <span className="crumbs__here">{item.name_en}</span>
      </nav>
      <RecordVisit kind="card" id={item.id} name={item.name_en} />
      <AbsentFromGameNote id={item.id} />
      <ItemFormerNameLine id={item.id} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'การ์ด', path: '/database/cards' },
          { name: item.name_en, path: `/database/cards/${item.id}` },
        ])}
      />
      <JsonLd
        data={entityJsonLd({
          path: `/database/cards/${item.id}`,
          name: item.name_en,
          description: cardEffectTh(item.id, item.description_th) ?? item.description,
          properties: [
            { name: 'Category', value: 'Card' },
            ...(slot ? [{ name: 'EquippedOn', value: slot }] : []),
            ...(item.sell_price ? [{ name: 'SellPrice', value: item.sell_price, unitText: 'Zeny' }] : []),
          ],
        })}
      />

      <CardHero
        id={item.id}
        name={item.name_en}
        slot={slot}
        effect={thai[0] ?? english[0] ?? null}
        buyPrice={item.buy_price}
        sellPrice={item.sell_price}
        release={release}
        wish={isAbsentFromGame(item.id) ? null : <WishButton kind="card" id={item.id} name={item.name_en} icon={item.icon_url} drops={rows.length > 0} />}
      />
      <InSetBox itemId={item.id} />
      {item.id === CREAMY_CARD && (
        // Owner, 19 Oct 2026: nearly every all-day bot wears this card.
        <div className="card card--pink" style={{ marginTop: 20 }}>
          <h2 className="section-title">ใช้กับบอทในเกม</h2>
          <p style={{ margin: 0 }}>
            คนเปิดบอททั้งวันเกือบทั้งหมดใส่การ์ดใบนี้ ให้บอท &ldquo;ใช้ Teleport หากไม่มีการต่อสู้ภายใน ... วินาที&rdquo; และวาร์ปหนีตอนโดนตีแรง ด้วยสกิลแทนการเผา Fly Wing
            ในกระเป๋า เสีย SP แทน · ดูว่าแมพไหนวาร์ปบ่อยแค่ไหน SP พอไหม ที่ <Link href="/tools/bot-setup">จัดเซ็ตบอท</Link>
          </p>
        </div>
      )}
      <ItemGuideRefs itemId={item.id} />
      <ItemEffectsCard id={item.id} onlyIfMore />

      {english.length > 0 && (
        <div className="card card--cyan" style={{ marginTop: 20 }}>
          <h2 className="section-title">ข้อความเต็มจากในเกม</h2>
          <DescriptionLanguageToggle thaiLines={gameThaiDescription(item.id) ?? (thai.length > 0 ? thai : english)} englishLines={english} />
          {clientTextFix(item.id) && <p className="ceiling-note" style={{ marginTop: 10 }}>{clientTextFix(item.id)!.note}</p>}
        </div>
      )}

      <FarmSpots what="การ์ดใบนี้" droppers={rows.map((d: any) => ({ monster_id: d.monsters.id, name: d.monsters.name_en, level: d.monsters.level ?? null, rate: d.rate ?? null }))} />

      <CardDroppers
        error={Boolean(droppedByError)}
        rows={rows.map((d: any) => ({
          id: d.monsters.id,
          name: d.monsters.name_en,
          level: d.monsters.level ?? null,
          image: d.monsters.image_url ?? null,
          rate: d.rate ?? null,
        }))}
      />

      {farmMobs.length > 0 && !isAbsentFromGame(item.id) && (
        <CardFarm cardId={item.id} cardName={item.name_en} art={cardArtUrl(item.id)} mobs={farmMobs} />
      )}

      {/* The detail slot, as on monster and gear pages: /advertise sells it on
          card and item pages too, and these two never had it (Gametopup.center
          asked where its banner was, 27 Nov 2026). No Google unit when unsold,
          so the AdSense layout these pages were reviewed with is unchanged. */}
      <AdSlot slot="detail" adsense={false} />
      <div style={{ marginTop: 20 }}>
        <FeedbackButton pageType="card" entityId={String(item.id)} />
      </div>
    </main>
  );
}
