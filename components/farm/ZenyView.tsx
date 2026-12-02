'use client';

// หาเงิน: where a bot collects zeny overnight and survives. Same gate and
// cards as the AFK mode; the figure is zeny from drops sold to an NPC, after
// the level drop factor, counting only drops a night would actually see, less
// what the potions cost.

import Link from 'next/link';
import { useMemo, useState } from 'react';
import Caveat from '@/components/Caveat';
import ItemIcon from '@/components/ItemIcon';
import RankedMaps from './RankedMaps';
import BlockedMaps from './BlockedMaps';
import { DEFAULT_FILTERS } from './AfkView';
import { MapFilters, OvernightSummary, RateCaveat, SurvivalCaveat, type OvernightFilters } from './OvernightParts';
import { blockerText, nightLabel, botFigures, botSetupHref, botTags, mapCardTags, mobsFigure, small, survivalFigures, whole } from './card-helpers';
import type { ViewProps } from './LevelView';
import { rankMaps, type RankedMap } from '@/lib/farm-engine/rank';
import { topEarners } from '@/lib/farm-engine/plan';
import { canGate, canRate } from '@/lib/farm-engine/basics';
import { canSurvive } from '@/lib/farm-engine/survival';
import { NIGHT_HOURS, STEADY_DROPS_PER_NIGHT } from '@/lib/farm-engine/types';

const EARNERS_OPEN = 12;
const EARNERS_SHOWN = 60;

export default function ZenyView({ data, player, level, bot }: ViewProps) {
  const [filters, setFilters] = useState<OvernightFilters>(DEFAULT_FILTERS);
  // Per hour by default (owner, 2 Dec 2026): the big number on each card is
  // z/h, so the list follows it. The whole run is for a bot left alone.
  const [sortBy, setSortBy] = useState<'hour' | 'night'>('hour');
  const byHour = sortBy === 'hour';
  const { ranked, blocked, hiddenLow } = useMemo(
    () => rankMaps(data, player, 'zeny', { level, ...filters, hideLowMaps: filters.hideLow, bot, byHour }),
    [data, player, level, filters, bot, byHour],
  );
  const earners = useMemo(() => topEarners(data, EARNERS_SHOWN, player.level), [data, player.level]);
  const rate = canRate(player);
  const judged = canSurvive(player) || canGate(player);

  const toCard = (map: RankedMap) => ({
    code: map.code,
    name: map.name,
    image: map.image,
    channels: map.channels,
    headline:
      rate && map.perHour !== null
        ? { label: map.survival?.potionCostPerHour ? 'หักค่ายาแล้ว ได้ราว' : 'ได้ราว', value: `${whole(map.perHour)}z`, unit: '/ชม.' }
        : { label: 'เฉลี่ยตัวละ', value: `${small(map.avgPerKill)}z` },
    stats: [
      ...(map.bot && map.perHour !== null
        ? [{ label: nightLabel(map.bot, true), value: `${whole(map.bot.zeny)}z` }]
        : rate && map.perHour !== null
          ? [{ label: `ทั้งคืน ${NIGHT_HOURS} ชม. ราว`, value: `${whole(map.perHour * NIGHT_HOURS)}z` }]
          : []),
      mobsFigure(map),
      ...(map.bot ? botFigures(map.bot) : survivalFigures(map)),
    ],
    monsters: map.top.map((t) => {
      const m = data.monsters[t.id];
      return { id: t.id, name: m.name, sprite: m.sprite, note: `${small(t.value)}z ×${t.amount}` };
    }),
    tags: [...botTags(map.bot, data), ...mapCardTags(map)],
    action: { href: botSetupHref(map.code, map.bot), label: 'ดูค่าเซ็ตบอทแมพนี้' },
  });

  return (
    <>
      <OvernightSummary
        player={player}
        ranked={ranked.length}
        blocked={blocked.length}
        hiddenLow={hiddenLow}
        data={data}
        byHour={byHour}
        unrated={player.level === null ? 'เรียงตามเงินที่มอนในแมพดรอป · ยังไม่ได้หักดรอปตามเลเวล (กรอกเลเวลด้านบน)' : 'เรียงตามเงินที่มอนในแมพดรอป'}
      />

      <div className="farm-sortby" role="group" aria-label="เรียงแมพตาม">
        <span>เรียงตาม</span>
        <button type="button" className={byHour ? 'is-on' : undefined} aria-pressed={byHour} onClick={() => setSortBy('hour')}>
          ได้ต่อชั่วโมง <small>นั่งเล่นอยู่ เติมยาเองได้</small>
        </button>
        <button type="button" className={byHour ? undefined : 'is-on'} aria-pressed={!byHour} onClick={() => setSortBy('night')}>
          ทิ้งข้ามคืน <small>ได้ทั้งรอบจนบอทหยุด</small>
        </button>
      </div>

      <MapFilters filters={filters} onChange={setFilters} canHideLow={player.level !== null} />

      {ranked.length === 0 ? (
        <div className="card farm-state">
          <p>
            {judged && blocked.length > 0
              ? `ไม่มีแมพไหนที่บอทอยู่รอดทั้งคืน ตัวอย่าง: ${blocked[0].name} — ${blockerText((blocked[0].blockers ?? [])[0])} ลองเลือกยา เพิ่มจำนวนยา หรือเช็คค่าที่กรอก`
              : 'ไม่มีแมพที่ผ่านตัวกรองที่ติ๊กไว้ ลองเอาติ๊กออก'}
          </p>
        </div>
      ) : (
        <RankedMaps maps={ranked} toCard={toCard} idPrefix="farm-zeny" podiumTitle="3 แมพหาเงินที่คุ้มสุด" />
      )}
      {judged && <BlockedMaps blocked={blocked} />}

      <section className="farm-section" aria-labelledby="farm-earners">
        <h2 id="farm-earners" className="section-title">
          ฆ่า 1 ตัว ได้เงินเฉลี่ยเท่าไร
        </h2>
        <p className="farm-section__note">เก็บของที่ดรอปทุกชิ้นไปขายร้าน NPC · ไม่นับ MVP มินิบอส และมอนที่เกิดทีละตัว</p>
        <ul className="farm-mongrid">
          {earners.slice(0, EARNERS_OPEN).map((e) => (
            <EarnerTile key={e.m.id} earner={e} />
          ))}
        </ul>
        {earners.length > EARNERS_OPEN && (
          <details className="farm-more">
            <summary>ดูอีก {earners.length - EARNERS_OPEN} ตัว</summary>
            <ul className="farm-mongrid">
              {earners.slice(EARNERS_OPEN).map((e) => (
                <EarnerTile key={e.m.id} earner={e} />
              ))}
            </ul>
          </details>
        )}
      </section>

      <Caveat label="คิดยังไง และข้อจำกัดของตัวเลข">
        <p>
          ไม่กรอกเลข: เรียงตามมูลค่าของที่ดรอปต่อ HP คูณจำนวนตัว · กรอกเลขแล้ว: z/ชม. = เงินเฉลี่ยต่อตัว ÷ (เวลาฆ่า + เวลาหามอนแบบวาร์ปแล้วเดินหาบนจอ) − ค่ายาต่อชั่วโมง
          โดยบอทตีมอนที่เจอตามสัดส่วนจำนวนตัวในแมพ · นับเฉพาะของที่ทั้งคืน {NIGHT_HOURS} ชม. น่าจะดรอปอย่างน้อย {STEADY_DROPS_PER_NIGHT} ครั้ง ·
          ห่างจากเลเวลคุณเกิน 40 เลเวลดรอปหักครึ่ง ห่าง 20–40 ยังไม่มีใครยืนยัน จึงคิดเต็มพร้อมป้ายเตือน
        </p>
        <SurvivalCaveat player={player} />
        <RateCaveat />
        <p>
          ตัวเลขเป็นอย่างน้อยที่สุด: ไอเทมมีราคาขาย {data.coverage.pricedItems.toLocaleString('en-US')} จาก{' '}
          {data.coverage.totalItems.toLocaleString('en-US')} ชิ้น ดรอปมีอัตรา {data.coverage.ratedDrops.toLocaleString('en-US')} จาก{' '}
          {data.coverage.totalDrops.toLocaleString('en-US')} แถว · ไม่คิดน้ำหนักของ บอทต้องกลับไปขายเองเมื่อกระเป๋าเต็ม
        </p>
      </Caveat>
    </>
  );
}

function EarnerTile({ earner }: { earner: ReturnType<typeof topEarners>[number] }) {
  const { m, value } = earner;
  return (
    <li className="farmmon">
      <Link href={`/database/monsters/${m.id}`}>
        {m.sprite ? (
          <img className="farmmon__sprite" src={m.sprite} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="farmmon__sprite" aria-hidden="true" />
        )}
        <span className="farmmon__body">
          <span className="farmmon__name">
            {m.name}
            {m.level !== null && <span className="farmmon__lv"> Lv {m.level}</span>}
          </span>
          <span className="farmmon__zeny">
            <small>เฉลี่ยตัวละ</small>
            {small(value)}z
          </span>
          {m.best && (
            <span className="farmmon__drop">
              <ItemIcon iconUrl={m.best.icon} category={m.best.category} size={20} />
              <span className="farmmon__dropname">
                {m.best.name} ราว {small(m.best.value)}z
              </span>
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
