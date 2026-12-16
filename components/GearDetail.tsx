// The body of a wearable's detail page, shared by /database/equipment/[id] and
// /database/costumes/[id]. The two routes differ only in which section they sit
// under -- same row, same tiles, same drop list -- so the markup lives here and
// each route passes its own section rather than keeping a second copy in sync.

import DropperGrid, { type Dropper } from '@/components/DropperGrid';
import { TwDroppersCard } from '@/components/TwDropReports';
import { twReportsFor } from '@/lib/costume-drops-tw';
import FarmSpots from '@/components/FarmSpots';
import CostumeFit, { inDressRoom } from '@/components/CostumeFit';
import { costumeArt, costumeFit } from '@/lib/costume-fit';
import ItemFormerNameLine from '@/components/ItemFormerNameLine';
import ThaiAliasLine from '@/components/ThaiAliasLine';
import AdSlot from '@/components/AdSlot';
import AbsentFromGameNote from '@/components/AbsentFromGameNote';
import Link from 'next/link';
import { itemHref } from '@/lib/item-href';
import { isDropCopy } from '@/lib/classic-twins';
import ItemCrafting from '@/components/ItemCrafting';
import ItemLinks from '@/components/ItemLinks';
import { isCVariant } from '@/lib/c-variant';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, entityJsonLd } from '@/lib/jsonld';
import RecordVisit from '@/components/RecordVisit';
import WishButton from '@/components/WishButton';
import { isAbsentFromGame } from '@/lib/game-absent';
import ItemIcon from '@/components/ItemIcon';
import ItemHoloCard from '@/components/ItemHoloCard';
import { itemArt } from '@/lib/item-art';
import FeedbackButton from '@/components/FeedbackButton';
import DescriptionLanguageToggle from '@/components/DescriptionLanguageToggle';
import ItemShops from '@/components/ItemShops';
import ItemQuests from '@/components/ItemQuests';
import RandomOptionsCard from '@/components/RandomOptionsCard';
import { composeThaiDescription } from '@/lib/item-description-th';
import { gameThaiDescription } from '@/lib/game-items';
import { optionMaxHref, randomOptionsFor } from '@/lib/random-options';
import { cardSlotForGearType } from '@/lib/card-slot';
import ItemGuideRefs from '@/components/ItemGuideRefs';
import InSetBox from '@/components/InSetBox';
import ItemEffectsCard from '@/components/ItemEffectsCard';
import { itemEffects, refineBonusAt } from '@/lib/item-effects';
import { ELEMENT_TH } from '@/lib/monster-th';
import { starTwinOf } from '@/lib/star-twins';
import { isEnchantableCostume } from '@/lib/costume-enchant';
import type { GearExtras } from '@/lib/gear-detail';
import { gearVariant, SOURCE_LABEL } from '@/lib/gear-variants';

export const CATEGORY_LABELS: Record<string, string> = {
  Weapon: 'อาวุธ',
  Armor: 'เกราะ/สวมใส่',
  'Costume Equipment': 'คอสตูม',
};

export interface GearSection {
  /** Route prefix this page lives under, e.g. /database/equipment */
  basePath: string;
  /** What the breadcrumb and the "kind" wording call this section */
  label: string;
  /** RecordVisit kind, so the "เพิ่งดู" strip links back to the right route */
  recentKind: 'equipment' | 'costume';
  feedbackPageType: string;
  /** False where the page is mostly the game's own text and picture, so
   *  AdSense must not fill the slot (costumes). A sold banner still shows. */
  adsense: boolean;
  /**
   * Breadcrumb link back to this row's own kind in the list. The two lists
   * take different params -- the gear list ignores `type` unless `category`
   * comes with it -- so each route builds its own rather than this guessing.
   */
  subtypeHref: (item: { category: string | null; weapon_type: string | null }) => string;
}

export default function GearDetail({
  item,
  extras,
  section,
}: {
  item: any;
  extras: GearExtras;
  section: GearSection;
}) {
  const { droppedBy, droppedByError, dict, sameName, boundTwin } = extras;
  // The max-slot drop copy is not sold (lib/classic-twins): its database buy
  // price is the shop copy's, so the tile says "not sold" instead.
  const dropCopy = isDropCopy(item, sameName);
  const displayName = item.slots > 0 ? `${item.name_en} [${item.slots}]` : item.name_en;
  const categoryLabel = CATEGORY_LABELS[item.category ?? ''] ?? item.category ?? section.label;
  const randomOptions = randomOptionsFor(item.category, item.weapon_type, item.weapon_level);
  const detailPath = `${section.basePath}/${item.id}`;
  const rows = (droppedBy ?? []).filter((d: any) => d.monsters && !isCVariant(d.monsters.name_en));
  const lowest = rows.length
    ? rows.reduce((a: any, b: any) => ((b.monsters.level ?? 999) < (a.monsters.level ?? 999) ? b : a))
    : null;

  // Costumes with a fitting-room picture use layout D (owner, 2 Oct 2026):
  // the droppers move up beside the picture instead of sitting under the
  // description.
  // 29 Oct 2026: ordinary headgear has fitting-room sheets too (owner: "a
  // preview for every hat"), so an equipment page with one uses the layout.
  const fitted =
    (section.recentKind === 'costume' && (costumeFit(item.id) !== null || costumeArt(item.id) !== null || inDressRoom(item.id))) ||
    (section.recentKind === 'equipment' && costumeFit(item.id) !== null);
  // Weight, DEF/MDEF, weapon element and the refine totals from prontera.info
  // (lib/item-effects). A costume is never refined, so it shows no refine tile.
  const effects = itemEffects(item.id);
  const refinable = section.recentKind !== 'costume';
  const refineAt7 = refinable ? refineBonusAt(effects?.rs, 7) : null;
  const refineAt10 = refinable ? refineBonusAt(effects?.rs, 10) : null;
  // The Bound copy lives on this page (lib/costume-twins): one page per look.
  const twinDrops = (boundTwin?.droppedBy ?? []) as unknown as Dropper[];
  const ownDrops = (droppedBy ?? []) as unknown as Dropper[];
  // An empty drop list is not shown (owner, 16 Oct 2026): a box that says
  // "no data" on most pages is what made them read as filler.
  // Taiwan-server player reports (lib/costume-drops-tw), costumes only.
  const twReports = section.recentKind === 'costume' ? twReportsFor([item.id, boundTwin?.id]) : [];
  const dropsCard = droppedByError ? (
    <div className="card" style={{ marginTop: 20 }}>
      <h2 style={{ fontFamily: 'var(--font-chakra), sans-serif', marginBottom: 10 }}>มอนสเตอร์ที่ดรอปของนี้</h2>
      <p style={{ color: 'var(--faint)' }}>โหลดข้อมูลมอนสเตอร์ที่ดรอปไม่สำเร็จ ลองใหม่อีกครั้ง</p>
    </div>
  ) : ownDrops.length > 0 || twinDrops.length > 0 || twReports.length > 0 ? (
    <div className="card" style={{ marginTop: 20 }}>
      <h2 style={{ fontFamily: 'var(--font-chakra), sans-serif', marginBottom: 10 }}>มอนสเตอร์ที่ดรอปของนี้</h2>
      {ownDrops.length > 0 && <DropperGrid droppers={ownDrops} />}
      {twinDrops.length > 0 && (
        <>
          <p className="boundtwin" style={ownDrops.length > 0 ? { marginTop: 14 } : undefined}>
            {ownDrops.length > 0 ? 'แบบผูกบัญชี (Bound) ดรอปจาก:' : 'มอนดรอปแบบผูกบัญชี (Bound) หน้าตาเหมือนกัน แต่ซื้อขายไม่ได้'}
          </p>
          <DropperGrid droppers={twinDrops} />
        </>
      )}
      <TwDroppersCard reports={twReports} hasGlobal={ownDrops.length > 0 || twinDrops.length > 0} />
    </div>
  ) : null;
  const twinCard = boundTwin ? (
    <div className="card" style={{ marginTop: 20 }}>
      <h2 className="section-title">มี 2 แบบ หน้าตาเหมือนกัน</h2>
      <ul className="twinlist">
        <li>
          <strong>แบบปกติ</strong> <span className="mono muted">#{item.id}</span> — ซื้อขายได้
        </li>
        <li>
          <strong>แบบผูกบัญชี (Bound)</strong> <span className="mono muted">#{boundTwin.id}</span> — ซื้อขายไม่ได้
          {twinDrops.length > 0 ? ` · ได้จากมอนดรอป ${twinDrops.length} ชนิด` : ''}
        </li>
      </ul>
      <p className="muted" style={{ marginBottom: 0, fontSize: 13 }}>
        ใส่แล้วหน้าตาบนตัวเหมือนกันทั้งสองแบบ
      </p>
    </div>
  ) : null;

  const heroArt = itemArt(item.id);

  const descriptionCard = item.description && (
      <div className="card" style={{ marginTop: 20 }}>
        <h2 className="section-title">คำอธิบาย</h2>
        <DescriptionLanguageToggle
          thaiLines={gameThaiDescription(item.id) ?? composeThaiDescription(item.description, dict).map((l) => l.thai ?? l.source)}
          englishLines={item.description.split('\n').map((l: string) => l.replace(/\^[0-9a-fA-F]{6}/g, '').trim()).filter((l: string) => l !== '')}
        />
      </div>
    );

  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href={section.basePath}>{section.label}</Link>
        <span className="crumbs__sep" aria-hidden="true">›</span>
        {item.weapon_type ? (
          <>
            <Link href={section.subtypeHref(item)}>{item.weapon_type}</Link>
            <span className="crumbs__sep" aria-hidden="true">›</span>
          </>
        ) : null}
        <span className="crumbs__here">{displayName}</span>
      </nav>
      <RecordVisit kind={section.recentKind} id={item.id} name={displayName} />
      <AbsentFromGameNote id={item.id} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: section.label, path: section.basePath },
          { name: displayName, path: detailPath },
        ])}
      />
      <JsonLd
        data={entityJsonLd({
          path: detailPath,
          name: displayName,
          description: item.description_th ?? item.description,
          properties: [
            ...(item.category ? [{ name: 'Category', value: item.category }] : []),
            ...(item.weapon_type ? [{ name: 'Type', value: item.weapon_type }] : []),
            ...(item.atk !== null ? [{ name: 'ATK', value: item.atk }] : []),
            ...(item.required_level !== null ? [{ name: 'RequiredLevel', value: item.required_level }] : []),
            ...(item.buy_price && !dropCopy ? [{ name: 'BuyPrice', value: item.buy_price, unitText: 'Zeny' }] : []),
            ...(item.sell_price ? [{ name: 'SellPrice', value: item.sell_price, unitText: 'Zeny' }] : []),
            ...(item.slots > 0 ? [{ name: 'Slots', value: item.slots }] : []),
          ],
        })}
      />

      <div className={fitted ? 'costumetop' : 'gdflow'}>
      <div className={fitted ? 'costumetop__main' : 'gdflow'}>
      {/* Hero: sprite, name, and the chips that say what slot this fills --
          the question a player asks before any number on the page matters. */}
      {/* Item window (owner, 3 Nov 2026): the collection card on the left,
          name and stat strip stacked tight beside it, so the eye stays in one
          place instead of sweeping from the name across to a card on the far
          right. Without a picture the block is the old full-width hero. */}
      <div className={heroArt ? 'gearhead' : undefined}>
      {heroArt && (
        <ItemHoloCard
          src={heroArt}
          name={item.name_en}
          kind={section.recentKind === 'costume' ? 'costume' : item.category === 'Weapon' ? 'weapon' : 'armor'}
          type={item.weapon_type}
          slots={item.slots ?? 0}
          level={item.required_level}
          icon={<ItemIcon iconUrl={item.icon_url} category={item.category} size={24} />}
        />
      )}
      <div className="gearhead__info">
      <div className="equiphero">
        {/* Arcade frame (1 Oct 2026), the item counterpart of the monster ring. */}
        <span className="itemframe" data-kind={section.recentKind === 'costume' ? 'costume' : item.category === 'Weapon' ? 'weapon' : 'armor'}>
          <ItemIcon iconUrl={item.icon_url} category={item.category} size={64} />
        </span>
        <div>
          {/* Owner, 5 Oct 2026: the hero said the id four times and the type
              three times ("too much, confusing"). Each fact once now: kind
              and type here, the id in the chips, the sentence below the
              stat tiles, the site's old name at the foot. */}
          <p className="arckicker">
            {section.recentKind === 'costume' ? 'COSTUME' : item.category === 'Weapon' ? 'WEAPON' : 'ARMOR'}
            {item.weapon_type ? ` · ${item.weapon_type.toUpperCase()}` : ''}
          </p>
          <h1 className="pagehead__title arcname">
            {item.name_en}
            {item.slots > 0 && (
              <span className="slotbadge" title={`ใส่การ์ดได้ ${item.slots} ช่อง`}>
                [{item.slots}]
                <span aria-hidden="true">{Array.from({ length: item.slots }, (_, i) => <i key={i} />)}</span>
              </span>
            )}
          </h1>
          {/* The name players type. "รองเท้าแก้ว ro" put this route at
              position 6 for 22 impressions and no click, under a title that
              said only "Crystal Pumps" (Search Console, 90 days to 23 Sep
              2026). data/aliases-th.json holds the query behind each one. */}
          <ThaiAliasLine kind="items" id={item.id} />
          {!isAbsentFromGame(item.id) && (
            <WishButton
              kind={section.recentKind}
              id={item.id}
              name={displayName}
              icon={item.icon_url}
              drops={Boolean(extras.droppedBy?.length || extras.boundTwin?.droppedBy.length)}
            />
          )}
          {/* Every copy of this name as a switch, this one lit (owner, 16 Dec
              2026: the [2] he was hunting was a small link on the [1]'s page). */}
          {sameName.length > 0 && (() => {
            const copies = [{ id: item.id, slots: item.slots, category: item.category }, ...sameName].sort(
              (a, b) => (a.slots ?? 0) - (b.slots ?? 0) || a.id - b.id,
            );
            const sameSlots = (c: { id: number; slots: number | null }) =>
              copies.some((o) => o.id !== c.id && (o.slots ?? 0) === (c.slots ?? 0));
            return (
              <nav className="variantswitch" aria-label="แบบอื่นของชิ้นนี้">
                {copies.map((c) => {
                  const v = gearVariant(c, copies.filter((o) => o.id !== c.id));
                  const here = c.id === item.id;
                  const inner = (
                    <>
                      <span className="variantswitch__slots">[{c.slots ?? 0}]</span>
                      <span className="variantswitch__src">
                        {v?.source ? SOURCE_LABEL[v.source] : sameSlots(c) ? `#${c.id}` : 'แบบอื่น'}
                      </span>
                    </>
                  );
                  return here ? (
                    <span key={c.id} className="variantswitch__btn is-on" aria-current="page">{inner}</span>
                  ) : (
                    <Link key={c.id} href={itemHref(c.id, c.category)} className="variantswitch__btn">{inner}</Link>
                  );
                })}
              </nav>
            );
          })()}
          {(() => {
            const twin = starTwinOf(item.id);
            if (!twin) return null;
            return (
              <p className="startwin">
                <span className="startwin__star" aria-hidden="true">★</span>{' '}
                <span>
                  ชิ้นนี้ปลุกเป็น <Link href={`/guides/star-gear#item-${twin.starId}`}><strong>{twin.starName}</strong></Link> ได้
                  {' '}· ของดรอป 1 ชิ้นแลกโทเคนได้ 1 อัน อย่าเพิ่งขายทิ้ง ·{' '}
                  <Link href={`/guides/star-gear#drops-${twin.starId}`}>ดูว่าได้อะไรและตีตัวไหน</Link>
                </span>
              </p>
            );
          })()}
          {/* Owner, 4 Nov 2026: say on the costume itself when it is on the
              official enchant list, so a player knows not to sell it. */}
          {section.recentKind === 'costume' && isEnchantableCostume(item.id) && (
            <p className="startwin">
              <span className="startwin__star" aria-hidden="true">✦</span>{' '}
              <span>
                ชิ้นนี้<strong>ใส่หินเอนแชนต์ได้</strong> และใช้แลก <Link href="/guides/costume-enchant">กล่องหินเอนแชนต์</Link> ได้
                {' '}(คอสตูม 5 ชิ้น + 10,000z ได้กล่อง 1 ใบ · ต้องเป็นชิ้นที่ยังไม่ผูกตัว) ·{' '}
                <Link href="/guides/costume-enchant#list-names">รายชื่อทางการ</Link>
              </span>
            </p>
          )}
          <p className="equiphero__chips">
            {item.weapon_level !== null && <span className="tag">Weapon Lv {item.weapon_level}</span>}
            {item.equippable_classes.length > 0 && <span className="tag">ใส่ได้: {item.equippable_classes.join(', ')}</span>}
            <span className="tag mono tag--faint">#{item.id}</span>
          </p>
        </div>
      </div>

      <div className="statgrid statgrid--window" style={{ marginTop: 14 }}>
        {item.atk !== null && (
          <div className="statgrid__cell">
            <span className="reward-label">ATK</span>
            <span className="reward-value mono">{item.atk}</span>
          </div>
        )}
        {/* A costume never takes a card; "Slot: none" on 600 costume pages
            said nothing (owner, 16 Oct 2026). */}
        {item.slots !== null && item.slots !== undefined && (section.recentKind !== 'costume' || item.slots > 0) && (
          <div className="statgrid__cell">
            <span className="reward-label">Slot</span>
            <span className="reward-value mono">{item.slots > 0 ? `[${item.slots}]` : 'ไม่มี'}</span>
          </div>
        )}
        {item.weapon_level !== null && (
          <div className="statgrid__cell">
            <span className="reward-label">Weapon Lv</span>
            <span className="reward-value mono">{item.weapon_level}</span>
          </div>
        )}
        {effects?.def !== undefined && (
          <div className="statgrid__cell">
            <span className="reward-label">DEF</span>
            <span className="reward-value mono">{effects.def}</span>
          </div>
        )}
        {effects?.mdef !== undefined && (
          <div className="statgrid__cell">
            <span className="reward-label">MDEF</span>
            <span className="reward-value mono">{effects.mdef}</span>
          </div>
        )}
        {effects?.el && (
          <div className="statgrid__cell">
            <span className="reward-label">ธาตุอาวุธ</span>
            <span className="reward-value">{ELEMENT_TH[effects.el.charAt(0).toUpperCase() + effects.el.slice(1)] ?? effects.el}</span>
          </div>
        )}
        {effects?.w !== undefined && (
          <div className="statgrid__cell">
            <span className="reward-label">น้ำหนัก</span>
            <span className="reward-value mono">{effects.w}</span>
          </div>
        )}
        {refineAt7 && refineAt10 && (
          <div className="statgrid__cell">
            <span className="reward-label">{refineAt10.stat} จากตีบวก +10</span>
            <span className="reward-value mono">+{refineAt10.value}</span>
            <small className="statgrid__note">+7 ได้ {refineAt7.value}</small>
          </div>
        )}
        {item.required_level ? (
          <div className="statgrid__cell">
            <span className="reward-label">ใช้ได้ที่เลเวล</span>
            <span className="reward-value mono">{item.required_level}</span>
          </div>
        ) : null}
        {/* A blank or 0 price is the table's blank, not a price: no tile. */}
        {(dropCopy || item.buy_price) ? (
        <div className="statgrid__cell">
          <span className="reward-label">ราคาซื้อ</span>
          {dropCopy ? (
            <>
              <span className="reward-value">ซื้อไม่ได้</span>
              <small className="statgrid__note">
                {dropCopy.shopCopy ? (
                  <>
                    ต้องหาจากมอน ·{' '}
                    <Link href={itemHref(dropCopy.shopCopy.id, item.category)}>
                      ซื้อแบบ [{dropCopy.shopCopy.slots}] ได้
                    </Link>
                  </>
                ) : (
                  'ต้องหาจากมอน'
                )}
              </small>
            </>
          ) : (
            <span className="reward-value mono">{item.buy_price.toLocaleString('en-US')}</span>
          )}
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

      <InSetBox itemId={item.id} />
      <ItemGuideRefs itemId={item.id} />
      {fitted && twinCard}
      {fitted && dropsCard}
      </div>
      {fitted && <CostumeFit id={item.id} name={item.name_en} />}
      {/* Beside the fitting room, not under it: a costume with no droppers
          left a blank the height of the stage (owner, 3 Dec 2026). After it
          in the source, so phones still show the fitting room first. */}
      {fitted && (
        <div className="costumetop__desc">
          <ItemEffectsCard id={item.id} />
          {descriptionCard}
        </div>
      )}
      </div>

      {!fitted && <ItemEffectsCard id={item.id} />}

      {randomOptions && randomOptions.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <RandomOptionsCard lines={randomOptions} maxHref={optionMaxHref(item.category, item.weapon_type)} />
        </div>
      )}

      {/* The card catalogue and the gear catalogue are read together and had
          no link between them: a shield page said nothing about the 30 cards
          that go in a shield. slots > 0 is the condition -- a piece with no
          socket takes no card, however many exist for its slot. */}
      {item.slots > 0 && cardSlotForGearType(item.weapon_type) && (
        <p className="muted" style={{ marginTop: 16 }}>
          <Link href={`/database/cards?slot=${cardSlotForGearType(item.weapon_type)}`}>
            ดูการ์ดที่ใส่ช่องนี้ได้ →
          </Link>
        </p>
      )}

      {/* 79 of the 167 items with a seller are weapons and armour, and this
          page did not show a single one of them: the shop table was wired into
          the item route only. A player looking up Falchion could see its ATK
          and not that a Weapon Dealer sells it. */}
      <ItemShops itemId={item.id} />

      {/* The other half of a link that ran one way: quest text names its
          items by id, so a quest page could point here and this page could
          not point back. */}
      <ItemQuests itemId={item.id} />

      {!fitted && descriptionCard}

      {/* One liftable sentence carrying the same facts as the tiles (GEO
          audit): a crawler or an answer engine can quote it whole. Below the
          tiles, not in the hero, since the tiles already say it to a reader. */}
      <p className="muted" style={{ marginTop: 12, maxWidth: '65ch', fontSize: 13.5 }}>
        {item.name_en} เป็น{categoryLabel}
        {item.weapon_type ? ` ชนิด ${item.weapon_type}` : ''}
        {item.atk !== null ? ` ATK ${item.atk}` : ''}
        {item.required_level !== null ? ` ใส่ได้ที่เลเวล ${item.required_level}` : ''}
        {rows.length > 0 && lowest?.monsters
          ? ` ดรอปจากมอนสเตอร์ ${rows.length} ชนิด ตัวเลเวลต่ำสุดคือ ${lowest.monsters.name_en} (Lv.${lowest.monsters.level ?? '—'}${lowest.rate != null ? ` อัตรา ${lowest.rate}%` : ''})`
          : ''}
      </p>

      {/* Before the drop list: a craftable item is usually made, not farmed,
          and the recipe is the shorter answer. */}
      <ItemCrafting itemId={item.id} />
      <ItemLinks itemId={item.id} />

      {/* Costumes take no farm box: theirs come from boxes and events. */}
      {section.adsense && <FarmSpots what="ชิ้นนี้" droppers={(droppedBy ?? []).filter((d: any) => d.monsters).map((d: any) => ({ monster_id: d.monsters.id, name: d.monsters.name_en, level: d.monsters.level ?? null, rate: d.rate }))} />}

      {!fitted && twinCard}
      {!fitted && dropsCard}

      <div style={{ marginTop: 20 }}>
        <ItemFormerNameLine id={item.id} />
        <AdSlot slot="detail" adsense={section.adsense} />
        <FeedbackButton pageType={section.feedbackPageType} entityId={String(item.id)} />
      </div>
    </main>
  );
}
