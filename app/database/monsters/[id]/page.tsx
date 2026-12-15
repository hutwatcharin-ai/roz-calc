// app/database/monsters/[id]/page.tsx
import MyHitFlee from '@/components/MyHitFlee';
import { C_VARIANT_SQL_OP, C_VARIANT_SQL_NOT_LIKE } from '@/lib/c-variant';
import { STAT_BAND, statSegments } from '@/lib/stat-rank';
import '../page.css';
import { BossStage, MonsterCard } from '@/components/MonsterCard';
import { ELEMENT_COLOUR, ELEMENT_COLOUR_UNKNOWN } from '@/lib/element-colour';
import { ELEMENT_TH, RACE_TH } from '@/lib/monster-th';
import SpawnCards from '@/components/SpawnCards';
import { knownAs, monsterLabel } from '@/lib/monster-known-as';
import { mobThresholds } from '@/lib/monster-thresholds';
import AdSlot from '@/components/AdSlot';
import ThaiAliasLine from '@/components/ThaiAliasLine';
import { thaiAliasNames } from '@/lib/thai-aliases';
import FormerNameLine from '@/components/FormerNameLine';
import { championOf } from '@/lib/c-variant';
import { normalOf } from '@/lib/aegis-names';
import SameNameLine from '@/components/SameNameLine';
import { riskySkills, SKILL_RISK_LABELS } from '@/lib/afk-safety';
import MonsterDropsTable, { type MonsterDropRow } from '@/components/MonsterDropsTable';
import { supabaseRead } from '@/lib/supabase';
import { stat, unknownIfZero } from '@/lib/unknown-stat';
import FeedbackButton from '@/components/FeedbackButton';
import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import AggroBadge from '@/components/AggroBadge';
import { BEHAVIOUR_LABELS, modesMeta, monsterModes } from '@/lib/monster-modes';
import AddToPlanButton from '@/components/AddToPlanButton';
import afkReference from '@/data/afk-reference.json';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, entityJsonLd } from '@/lib/jsonld';
import MonsterElementPanel from '@/components/MonsterElementPanel';
import MonsterSizePanel from '@/components/MonsterSizePanel';
import MonsterBestWeaponPanel from '@/components/MonsterBestWeaponPanel';
import RecordVisit from '@/components/RecordVisit';
import { getMapCanonical } from '@/lib/map-canonical';
import { foldSpawns, type SpawnRow } from '@/lib/spawn-chips';
import { monsterToolLinks } from '@/lib/monster-tool-links';
import MonsterToolLinks from '@/components/MonsterToolLinks';
import MonsterDropUses from '@/components/MonsterDropUses';
import { isAbsentFromGame } from '@/lib/game-absent';
import { TwCostumesCard } from '@/components/TwDropReports';
import { twReportsByMonster } from '@/lib/costume-drops-tw';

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
const getMonster = cache(async (id: number) => {
  // A non-numeric URL segment (/database/monsters/abc) makes id NaN. Postgres
  // rejects NaN against an integer column as a genuine query error, which the
  // check above correctly turns into a 500 -- right for a real backend
  // failure, wrong for a malformed path that was never going to match a row.
  // Short-circuit to the same shape a clean "not found" query already
  // returns, so it 404s through the existing !monster check instead.
  if (Number.isNaN(id)) return { data: null, error: null } as const;
  return await supabaseRead().from('monsters').select('*').eq('id', id).maybeSingle();
});

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const { data: monster, error } = await getMonster(Number(params.id));

  // A failed query must not read as "this monster does not exist" -- only a
  // clean query returning no row may claim that. On error we know nothing
  // about the row, so we make no title/description claim either way rather
  // than tell a crawler a live page is dead.
  if (error) {
    console.error('monster detail query failed (metadata)', error);
    return {};
  }

  if (!monster) return { title: 'ไม่พบมอนสเตอร์นี้' };

  // Every value here comes from the row. Nothing is filled in when the column is
  // null -- an invented element or HP would be a factual claim we cannot make.
  const parts = [`เลเวล ${monster.level}`];
  if (monster.element) parts.push(`ธาตุ ${monster.element}`);
  if (monster.race) parts.push(`เผ่า ${monster.race}`);
  // Truthy, not "!== null": 0 is this database's unknown-HP sentinel (see the
  // same convention in kills-per-hour.ts), not a monster with 0 HP, so a
  // missing value must skip this line rather than print "HP 0". A future
  // column where 0 is a real value must not copy this pattern -- use
  // `!== null` there instead.
  if (monster.hp) parts.push(`HP ${monster.hp.toLocaleString('en-US')}`);

  // The Thai name goes in the title when players have been searching for it.
  // Search Console showed us at position 8 to 66 for คาราเมล, วอมเทล, หมาฟ้า
  // and the rest, with no click, because the word was nowhere on the page
  // (lib/thai-aliases). Nothing invented: only names people typed.
  const thai = thaiAliasNames('monsters', monster.id);
  const thaiPart = thai.length > 0 ? ` (${thai.join(' / ')})` : '';

  return {
    title: `${knownAs(monster.id) ? `${knownAs(monster.id)} (${monster.name_en})` : monster.name_en}${thaiPart} (Lv.${monster.level}) — ดรอป จุดเกิด ค่าสถานะ`,
    description: `${monster.name_en}${thai.length > 0 ? ` หรือที่เรียกกันว่า ${thai.join(' / ')}` : ''} ${parts.join(' ')} — ดูของที่ดรอป อัตราดรอป แมพที่เจอ และค่าสถานะครบใน RO Zero Thai`,
  };
}


const SIZE_TH: Record<string, string> = { Small: 'เล็ก', Medium: 'กลาง', Large: 'ใหญ่' };

export default async function MonsterDetailPage({ params }: { params: { id: string } }) {
  const db = supabaseRead();
  const id = Number(params.id);

  // maybeSingle (not single): a missing id must come back as data:null with no
  // error, so a genuine 404 stays distinguishable from a real query failure.
  const { data: monster, error } = await getMonster(id);

  // Checked here, immediately, not after the queries below: the sameName
  // query further down reads monster.name_en, and an id that simply doesn't
  // exist (/database/monsters/1003, or any deleted/renumbered id) used to
  // reach that line with monster === null and crash with a 500 instead of a
  // 404 -- caught in the 24 Sep SEO audit, curl-verified against production.
  // A failed query must not read as "this monster does not exist".
  if (error) {
    console.error('monster detail query failed', error);
    // Thrown, not rendered: these pages are ISR (revalidate 86400), and a
    // rendered "error, try again" is a successful render that gets cached for
    // a day. Seen 7 Sep 2026 on a transient Supabase timeout. A throw goes to
    // app/error.tsx and is never cached.
    throw new Error(`monster detail query failed: ${error.message}`);
  }
  // A clean query that found no row is a genuine 404 -- unlike the error
  // branch above, which must keep rendering its neutral message and never
  // become a 404 for a query we simply failed to run.
  if (!monster) {
    notFound();
  }

  // Peers for the stat bars: ordinary monsters within STAT_BAND levels. A
  // failed read only drops the bars, never the numbers.
  const { data: peerRows } = await db
    .from('monsters')
    .select('id, level, hp, atk_max, matk_max, def, mdef')
    .eq('is_mvp', false)
    .not('name_en', C_VARIANT_SQL_OP, C_VARIANT_SQL_NOT_LIKE)
    .gte('level', monster.level - STAT_BAND)
    .lte('level', monster.level + STAT_BAND)
    .range(0, 999);
  const peers = (peerRows ?? []) as { id: number; level: number; hp: number | null; atk_max: number | null; matk_max: number | null; def: number | null; mdef: number | null }[];
  const seg = (key: 'hp' | 'atk_max' | 'matk_max' | 'def' | 'mdef') =>
    statSegments(monster[key] as number | null, monster.level, peers.map((p) => ({ id: p.id, level: p.level, value: p[key] })), monster.id);
  const bar = (n: number | null) =>
    n == null ? null : <span className="statbar" style={{ ['--seg' as string]: n }} aria-hidden="true" />;

  // Drops are the reason most players open this page, and a failed query
  // here must not read as "this monster drops nothing" -- the same failure
  // class the spawns/skills/farming queries below were already fixed for.
  const { data: allDrops, error: dropsError } = await db
    .from('monster_drops')
    .select('rate, items(id, name_en, sell_price, icon_url, slots, category, description, description_th)')
    .eq('monster_id', id)
    .order('rate', { ascending: false });
  if (dropsError) console.error('monster drops query failed', dropsError);
  // The drop data still carries classic rows (Masamune, Hatii Claw) and items
  // a later patch may add; what the live client lacks cannot drop, so it is
  // left out here as it is from every list (lib/game-absent).
  const drops = (allDrops ?? []).filter((d: any) => !d.items || !isAbsentFromGame(d.items.id));

  // Each of these three has its own error slot: a failed spawn/skill/farming
  // query must not read as "this monster has none of that" (which is what
  // `data: null` alone would look like). getMonster's error already gets this
  // treatment above; these three were missing it.
  const { data: spawns, error: spawnsError } = await db
    .from('monster_spawns')
    .select('map_code, map_display_name, amount')
    .eq('monster_id', id)
    .order('map_code');
  if (spawnsError) console.error('monster spawns query failed', spawnsError);
  // 28 rows become 11 chips: channel copies fold into the map that owns the
  // page, and a name shared by several maps gets its code's number.
  const canonical = await getMapCanonical();
  const spawnChips = foldSpawns((spawns ?? []) as SpawnRow[], canonical.byCode);

  // Six display names in this table belong to more than one monster, and the
  // game is the one shipping them that way. Ask whether this is one of them so
  // the page can point at the other rather than leaving two identical search
  // results unexplained.
  const { data: sameName, error: sameNameError } = await db
    .from('monsters')
    .select('id, level')
    .eq('name_en', monster.name_en)
    .neq('id', id)
    .order('level');
  if (sameNameError) console.error('same-name monster query failed', sameNameError);

  // A champion (Swift Poring) next to its normal monster (Poring): how much
  // more HP and EXP it carries is the reason to hunt one.
  const champ = championOf(monster.name_en);
  const normalId = champ ? normalOf(monster.id) : null;
  const { data: normal } = normalId
    ? await db.from('monsters').select('id, name_en, hp, base_exp').eq('id', normalId).maybeSingle()
    : { data: null };
  const times = (a: number | null | undefined, b: number | null | undefined) =>
    a && b && a > 0 && b > 0 ? `×${(Math.round((a / b) * 10) / 10).toLocaleString('en-US')}` : null;

  const { data: monsterSkills, error: skillsError } = await db
    .from('monster_skills')
    .select('skill_name, skill_lv, rate, cast_time, delay, target, state')
    .eq('monster_id', id)
    .order('entry_index');
  if (skillsError) console.error('monster skills query failed', skillsError);

  const { data: farming, error: farmingError } = await db
    .from('monster_farming_stats')
    .select('avg_zeny_per_kill')
    .eq('monster_id', id)
    .maybeSingle();
  if (farmingError) console.error('monster farming stats query failed', farmingError);

  const zeny = farming?.avg_zeny_per_kill;

  // A dash rather than a number wherever the value is unknown; hp and the two
  // EXP columns read a 0 as unknown too. Both readings live in
  // lib/unknown-stat now, because the monster list had its own copy of the
  // first one and wrote "HP 0" for the monsters this page called "—".
  const num = stat;
  const sentinel = unknownIfZero;

  // Exhaustive over every distinct value seen in monster_skills.state (attack,
  // chase, idle, angry, walk, loot, follow, dead) -- ordinary descriptive
  // words, unlike skill_name's internal constants, so these get translated.
  // A value the feed adds later renders verbatim rather than vanishing as
  // '—', which would misreport it as unknown.
  const SKILL_STATE_LABELS: Record<string, string> = {
    attack: 'โจมตี',
    chase: 'ไล่ตาม',
    idle: 'ว่าง',
    angry: 'โกรธ',
    walk: 'เดิน',
    loot: 'เก็บของ',
    follow: 'ตาม',
    dead: 'ตาย',
  };
  const stateLabel = (state: string | null) =>
    state === null ? '—' : (SKILL_STATE_LABELS[state] ?? state);

  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      {/* Half the visits to a detail page come from outside -- search, a shared
          link -- where the browser back button leads off the site. The crumb is
          the way up. */}
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/database/monsters">มอนสเตอร์</Link>
        <span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">{monster.name_en}</span>
      </nav>
      <RecordVisit kind="monster" id={monster.id} name={monster.name_en} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'มอนสเตอร์', path: '/database/monsters' },
          { name: monster.name_en, path: `/database/monsters/${monster.id}` },
        ])}
      />
      <JsonLd
        data={entityJsonLd({
          path: `/database/monsters/${monster.id}`,
          name: monster.name_en,
          description: `มอนสเตอร์ Ragnarok Zero Global เลเวล ${monster.level}`,
          properties: [
            { name: 'Level', value: monster.level },
            ...(monster.race ? [{ name: 'Race', value: monster.race }] : []),
            ...(monster.element ? [{ name: 'Element', value: `${monster.element}${monster.element_level ?? ''}` }] : []),
            ...(monster.size ? [{ name: 'Size', value: monster.size }] : []),
            ...(monster.hp ? [{ name: 'HP', value: monster.hp }] : []),
            ...(monster.base_exp ? [{ name: 'Base EXP', value: monster.base_exp }] : []),
          ],
        })}
      />

      {/* Owner's picks (1 Oct 2026, public/draft/monster-arcade): a boss
          (MVP or mini-boss) gets the "boss intro" stage, an ordinary monster
          a collectible card framed in its element's colour. Either way the
          name sits beside it in chrome with the facts as arcade chips. */}
      {(() => {
        const modes = monsterModes(monster.id);
        const boss = !!monster.is_mvp || !!(modes?.known && modes.mini);
        const aggressive = (monster.is_aggressive ?? modes?.behaviour?.aggressive) === true;
        return (
      <div className={boss ? 'monhead monhead--boss' : 'monhead monhead--card'} style={{ ['--el' as string]: (monster.element && ELEMENT_COLOUR[monster.element]) || ELEMENT_COLOUR_UNKNOWN }}>
        {boss ? (
          <BossStage
            src={monster.image_url}
            element={monster.element}
            elementLevel={monster.element_level}
            aggressive={aggressive}
            label={monster.is_mvp ? 'MVP' : 'MINI BOSS'}
          />
        ) : (
          <MonsterCard
            name={knownAs(monster.id) ?? monster.name_en}
            level={monster.level}
            src={monster.image_url}
            element={monster.element}
            elementLevel={monster.element_level}
            typeLine={[monster.race, monster.size].filter(Boolean).join(' · ')}
            hp={monster.hp}
            atk={monster.atk_max}
            def={monster.def}
            aggressive={aggressive}
          />
        )}
        <div className="monhead__info">
          <p className="monhead__kicker">{monster.is_mvp ? 'MVP' : boss ? 'MINI BOSS' : 'MONSTER'} · LV {monster.level}</p>
          <h1 className="pagehead__title monhead__name">
            {monster.name_en}
            {knownAs(monster.id) && <span className="pagehead__known"> {knownAs(monster.id)}</span>}
          </h1>
          <ThaiAliasLine kind="monsters" id={monster.id} />
          <FormerNameLine id={monster.id} />
          <SameNameLine id={monster.id} name={monster.name_en} others={sameName ?? []} />
          {champ && (
            <p className="aliasline champline">
              มอนแชมเปียน <b>{champ.tier.prefix}</b> ({champ.tier.th})
              {normal ? <> ของ <Link href={`/database/monsters/${normal.id}`}>{normal.name_en}</Link></> : null}
              {' '}· เกิดปนกับตัวปกติในแมพเดียวกัน ทีละ 1–2 ตัว
              {normal && times(monster.hp, normal.hp) && <> · HP {times(monster.hp, normal.hp)}</>}
              {normal && times(monster.base_exp, normal.base_exp) && <> · Base EXP {times(monster.base_exp, normal.base_exp)}</>}
            </p>
          )}
          <p className="monhead__chips">
            {monster.element && (
              <span className="monchip monchip--el">◆ {monster.element} {monster.element_level ?? ''}{ELEMENT_TH[monster.element] ? ` · ${ELEMENT_TH[monster.element]}` : ''}</span>
            )}
            {monster.race && <span className="monchip monchip--race">{monster.race}{RACE_TH[monster.race] ? ` · ${RACE_TH[monster.race]}` : ''}</span>}
            {monster.size && <span className="monchip monchip--size">{monster.size}{SIZE_TH[monster.size] ? ` · ${SIZE_TH[monster.size]}` : ''}</span>}
          </p>
          {boss && (
            <div className="bosshp" aria-label={`HP ${monster.hp ?? 'ไม่ทราบ'}`}>
              <i aria-hidden="true" />
              <b>HP</b>
              <span>{monster.hp && monster.hp > 0 ? monster.hp.toLocaleString('en-US') : '—'}</span>
            </div>
          )}
        {/* The badge sits in the header, not buried below: it is the reason a
            player opened this page and no competing site shows it. */}
        <div className="monhead__tags">
          {/* Mini-boss and "rooted" come from the same export as the aggro
              flag but had no column; lib/monster-modes carries them. A row
              the export says nothing about gets ONE "no data" badge covering
              aggro too (same source, same gap), rather than two, and rather
              than nothing, which would read as "an ordinary monster". */}
          {(() => {
            const modes = monsterModes(monster.id);
            // rozerodb says nothing about this row. rAthena's aggro flag
            // stands in when there is one (it agreed with rozerodb on every
            // row both had); otherwise say so rather than show nothing.
            if (modes && !modes.known && !modes.behaviour) {
              return <span className="tag tag--quiet" title="ไม่มีแหล่งไหนของเรามีข้อมูลนิสัยของตัวนี้ รวมถึงว่าโจมตีก่อนหรือไม่">นิสัย: ไม่มีข้อมูล</span>;
            }
            const aggro = monster.is_aggressive ?? modes?.behaviour?.aggressive ?? null;
            return (
              <>
                <AggroBadge monster={{ is_aggressive: aggro, atk_max: monster.atk_max }} />
                {monster.is_mvp && <span className="tag tag--behaviour tag--mvp">MVP</span>}
                {champ && <span className="tag tag--behaviour tag--champ">แชมเปียน</span>}
                {modes?.known && modes.mini && <span className="tag tag--behaviour tag--mini">มินิบอส</span>}
                {modes?.known && !modes.canMove && <span className="tag tag--behaviour tag--rooted" title="ยืนอยู่กับที่ ไม่เดินตาม">ขยับไม่ได้</span>}
              </>
            );
          })()}
          {/* The four flags players ask about by their slang names. rAthena
              data, not measured in Zero -- the source line under the
              summary says so; a monster with no rAthena row shows nothing
              here rather than "none of these". */}
          {(() => {
            const b = monsterModes(monster.id)?.behaviour;
            if (!b) return null;
            return (Object.keys(BEHAVIOUR_LABELS) as (keyof typeof BEHAVIOUR_LABELS)[])
              .filter((key) => b[key])
              .map((key) => (
                <span key={key} className={`tag tag--behaviour tag--${key}`} title={BEHAVIOUR_LABELS[key].title}>
                  {BEHAVIOUR_LABELS[key].label}
                </span>
              ));
          })()}
          {monster.loots_items && <span className="tag" title="เก็บของที่ตกบนพื้น">เก็บของตก</span>}
          <AddToPlanButton monsterId={monster.id} />
        </div>
        {/* What the reader can do with this monster in the tools (owner, 8 Dec
            2026). In the header since 13 Dec: under the EXP card it sat 910px
            down on a desktop, below the first screen. */}
        <MonsterToolLinks links={monsterToolLinks(monster, (spawns ?? []) as SpawnRow[], canonical.byCode)} />
        </div>
      </div>
        );
      })()}

      {/* Fluent one-liner for crawlers and quick readers (GEO audit): the
          headline facts as a sentence, not table fragments. */}
      <p className="muted herosummary" style={{ marginTop: 10 }}>
        {monsterLabel(monster.id, monster.name_en)} มอนสเตอร์เลเวล {monster.level}
        {monster.race ? ` เผ่า ${monster.race}` : ''}
        {monster.element ? ` ธาตุ ${monster.element}${monster.element_level ?? ''}` : ''}
        {monster.size ? ` ขนาด ${monster.size}` : ''}
        {(() => {
          const modes = monsterModes(monster.id);
          const traits = [
            (monster.is_aggressive ?? modes?.behaviour?.aggressive) === true
              ? 'เข้าโจมตีก่อน'
              : (monster.is_aggressive ?? modes?.behaviour?.aggressive) === false
                ? 'ไม่โจมตีก่อน'
                : null,
            modes?.known && modes.mini ? 'มินิบอส' : null,
            monster.is_mvp ? 'MVP' : null,
            modes?.known && !modes.canMove ? 'ยืนอยู่กับที่' : null,
            monster.loots_items ? 'เก็บของตก' : null,
            ...(modes?.behaviour
              ? (Object.keys(BEHAVIOUR_LABELS) as (keyof typeof BEHAVIOUR_LABELS)[]).filter((k) => modes.behaviour![k]).map((k) => BEHAVIOUR_LABELS[k].label)
              : []),
          ].filter(Boolean);
          return traits.length ? ` นิสัย: ${traits.join(' ')}` : '';
        })()}
        {(() => {
          const top = (drops ?? []).find((d: any) => d.items?.name_en && d.rate != null);
          return top ? ` ดรอปเด่น: ${(top.items as any).name_en} ${top.rate}%` : '';
        })()}
      </p>

      <div className="card card--yellow" style={{ marginTop: 20 }}>
        <div className="reward-row">
          <div><span className="reward-label">Base EXP</span><span className="reward-value mono">{sentinel(monster.base_exp)}</span></div>
          <div><span className="reward-label">Job EXP</span><span className="reward-value mono">{sentinel(monster.job_exp)}</span></div>
          <div>
            <span className="reward-label">Zeny/ตัว</span>
            <span
              className="reward-value mono"
              title="คิดจาก ราคาขายของที่ดรอป × อัตราดรอป ไม่ใช่เงินที่มอนดรอปออกมาตรงๆ"
            >
              {farmingError
                ? 'โหลดไม่สำเร็จ'
                : zeny === null || zeny === undefined
                  ? '—'
                  : Number(zeny).toLocaleString('en-US')}
            </span>
          </div>
        </div>
      </div>

      {/* Nine sections and 5,600px of page. A reader arrives wanting one of
          them, so the page says which are there and jumps. */}
      <nav className="jumpbar" aria-label="ข้ามไปที่หัวข้อ">
        <a href="#sec-answer">ตีด้วยอะไรดี</a>
        <a href="#sec-drops">ของที่ดรอป</a>
        <a href="#sec-spawns">จุดเกิด</a>
        <a href="#sec-stats">ค่าสถานะ</a>
        <a href="#sec-skills">สกิล</a>
      </nav>

      <div className="detail-cols">
        <div className="panel">
          {/* Answers before reference. The summary used to sit third, at 2,271px
              on a phone, underneath the two thirty-row tables it summarises --
              so a reader decided from half the picture and never saw the line
              that existed to stop exactly that (UX audit F3). */}
          <div id="sec-answer">
          <MonsterBestWeaponPanel
            element={monster.element}
            elementLevel={monster.element_level}
            size={monster.size}
          />
          </div>
          {/* No input boxes on a database page (4 Sep 2026): a player who came
              to read stats gets stats. The one who wants their own numbers
              follows this to the build simulator, which opens on this monster
              (owner's wording, 8 Oct 2026). */}
          <p style={{ marginTop: 20 }}>
            <Link className="chiplink" href={`/tools/build?monster=${monster.id}`}>
              ดูบิลด์คุณตีตัวนี้ →
            </Link>
          </p>

          {/* The two reference tables are thirty rows the summary above already
              read for the reader. Open on request rather than scrolled past. */}
          <details className="disclose" id="sec-tables">
            <summary>
              ตารางเต็ม: ธาตุและขนาด
              <span className="disclose__count">10 ธาตุ · 20 ชนิดอาวุธ</span>
            </summary>
            <div className="disclose__body">
              <MonsterElementPanel element={monster.element} elementLevel={monster.element_level} />
              <MonsterSizePanel size={monster.size} />
            </div>
          </details>

          {/* One card for every number (7 Sep 2026, user: stats are primary,
              skills secondary). Three stacked two-column tables ran half a
              screen; a grid says the same in a third of the height. */}
          <div className="card">
            <h2 className="section-title" id="sec-stats">ค่าสถานะ</h2>
            <div className="statgrid statgrid--five">
              <div className="statgrid__cell statgrid__cell--hp"><span className="reward-label">HP</span><span className="reward-value mono">{sentinel(monster.hp)}</span>{bar(seg('hp'))}</div>
              <div className="statgrid__cell"><span className="reward-label">ATK</span><span className="reward-value mono">{num(monster.atk_min)}–{num(monster.atk_max)}</span>{bar(seg('atk_max'))}</div>
              <div className="statgrid__cell"><span className="reward-label">MATK</span><span className="reward-value mono">{num(monster.matk_min)}–{num(monster.matk_max)}</span>{bar(seg('matk_max'))}</div>
              <div className="statgrid__cell"><span className="reward-label">DEF</span><span className="reward-value mono">{num(monster.def)}</span>{bar(seg('def'))}</div>
              <div className="statgrid__cell"><span className="reward-label">MDEF</span><span className="reward-value mono">{num(monster.mdef)}</span>{bar(seg('mdef'))}</div>
            </div>
            <p className="statbar__note">แถบ = เทียบกับมอนธรรมดาเลเวล {Math.max(1, monster.level - STAT_BAND)}–{monster.level + STAT_BAND} เต็ม 10 ช่องคือสูงกว่าทุกตัว</p>
            {(() => {
              // How it fights back (19 Oct 2026, for the bot setup): rAthena's
              // attack delay, classic RO's value -- Zero's is not published.
              const ref = (afkReference.mob as unknown as Record<string, [number, number | null, number | null, number | null, 1?]>)[monster.id];
              if (!ref) return null;
              if (ref[0] === 0) {
                return (
                  <p className="statbar__note">
                    <strong>ไม่ตีคน</strong>
                    {ref[4] === 1 ? ' · โดนตีทีละ 1 ไม่ว่าดาเมจเท่าไร' : ''} · ทิ้งบอทติ๊กได้ไม่ต้องกลัวโดนตี
                  </p>
                );
              }
              return (
                <p className="statbar__note">
                  ตีทุกราว <strong>{(ref[0] / 1000).toFixed(1)} วิ</strong>
                  {ref[1] !== null && monster.is_aggressive ? ` · เห็นเราจากระยะ ${ref[1]} ช่องแล้วเดินเข้ามาตี` : ''} · ค่าจาก rAthena (RO คลาสสิก) ยังไม่ได้วัดใน Zero ·
                  ดูว่าตีเราทีละเท่าไรที่ <Link href="/database/monsters/compare">เปรียบเทียบมอน</Link>
                </p>
              );
            })()}
            {/* The two numbers a player builds toward (owner, 1 Oct 2026:
                make them stand out): lit target panels. */}
            <div className="statgrid statgrid--two statgrid--target" style={{ marginTop: 10 }}>
              {(() => {
                // hit_100/flee_95 are midgardhub's player-facing thresholds --
                // they already ARE the targets to show. The old code treated
                // them as raw mob stats and added +20/+75 on top (wrong by
                // exactly that much for a day, 1 Sep).
                const { hit100, flee95 } = mobThresholds(monster);
                return (
                  <>
                    {hit100 !== null && (
                      <div className="statgrid__cell target target--hit" title="HIT ที่ต้องมีเพื่อตีมอนตัวนี้โดน 100%">
                        <span className="target__tag">TARGET · HIT</span>
                        <span className="reward-label">ตีโดน 100% ต้องมี HIT</span>
                        <span className="reward-value mono">{hit100}</span>
                      </div>
                    )}
                    {flee95 !== null && (
                      <div className="statgrid__cell target target--flee" title="FLEE ที่ต้องมีเพื่อหลบมอนตัวนี้ 95%">
                        <span className="target__tag">TARGET · FLEE</span>
                        <span className="reward-label">หลบ 95% ต้องมี FLEE</span>
                        <span className="reward-value mono">{flee95}</span>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
            <MyHitFlee monsterId={monster.id} hit100={mobThresholds(monster).hit100} flee95={mobThresholds(monster).flee95} />
            <div className="statgrid statgrid--dense" style={{ marginTop: 10 }}>
              {([['STR', monster.str], ['AGI', monster.agi], ['VIT', monster.vit], ['INT', monster.int_], ['DEX', monster.dex], ['LUK', monster.luk]] as const).map(([label, value]) => (
                <div key={label} className="statgrid__cell">
                  <span className="reward-label">{label}</span>
                  <span className="reward-value mono">{num(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="card">
            <h2 className="section-title" id="sec-drops">ของที่ดรอป</h2>
            <MonsterDropsTable drops={(drops ?? []) as unknown as MonsterDropRow[]} failed={Boolean(dropsError)} />
            <TwCostumesCard reports={twReportsByMonster(monster.id)} />
          </div>

          {/* Right under the drop table: "is this worth keeping" is the
              question the table raises and cannot answer. */}
          <MonsterDropUses
            drops={(drops ?? [])
              .filter((d: any) => d.items?.id && d.items.category !== 'Card')
              .map((d: any) => ({ id: d.items.id, name: d.items.name_en ?? '—', icon: d.items.icon_url, category: d.items.category }))}
          />

          <div className="card">
            <h2 className="section-title" id="sec-spawns">จุดเกิด</h2>
            {spawnsError ? (
              <p style={{ color: 'var(--faint)' }}>โหลดข้อมูลจุดเกิดไม่สำเร็จ ลองใหม่อีกครั้ง</p>
            ) : (spawns ?? []).length === 0 ? (
              <p style={{ color: 'var(--faint)' }}>ไม่มีข้อมูลจุดเกิด</p>
            ) : (
              <SpawnCards chips={spawnChips} />
            )}
          </div>

          {/* Skills are the secondary read (user, 7 Sep). Folded unless one
              of them is the kind that changes where you stand -- summons,
              locks, self-destruct, transform (lib/afk-safety) -- in which
              case the card opens and says which. */}
          {(() => {
            const risks = riskySkills((monsterSkills ?? []).map((s: any) => String(s.skill_name)));
            const count = (monsterSkills ?? []).length;
            return (
          <details className="disclose" id="sec-skills" open={risks.length > 0 || Boolean(skillsError)}>
            <summary>
              สกิลที่มอนใช้
              <span className="disclose__count">
                {skillsError
                  ? 'โหลดไม่สำเร็จ'
                  : count === 0
                    ? 'ไม่มีข้อมูล'
                    : risks.length > 0
                      ? `${count} สกิล · ${risks.map((r) => SKILL_RISK_LABELS[r.risk]).filter((v, i, arr) => arr.indexOf(v) === i).join(', ')}`
                      : `${count} สกิล · ไม่มีอะไรน่าห่วง`}
              </span>
            </summary>
            <div className="disclose__body">
            {skillsError ? (
              <p style={{ color: 'var(--faint)' }}>โหลดข้อมูลสกิลไม่สำเร็จ ลองใหม่อีกครั้ง</p>
            ) : (monsterSkills ?? []).length === 0 ? (
              <p style={{ color: 'var(--faint)' }}>ไม่มีข้อมูลสกิล</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr><th>สกิล</th><th className="num">Lv</th><th className="num">โอกาส</th><th>ตอน</th></tr>
                </thead>
                <tbody>
                  {(monsterSkills ?? []).map((s: any, i: number) => (
                    <tr key={i}>
                      {/* skill_name is the game's internal constant. The feed
                          gives no display name here, and inventing one would
                          be inventing a game value. */}
                      <td data-label="" className="mono">{s.skill_name}</td>
                      <td data-label="Lv" className="num">{num(s.skill_lv)}</td>
                      <td data-label="โอกาส" className="num">{s.rate === null ? '—' : `${s.rate}%`}</td>
                      <td data-label="ตอน">{stateLabel(s.state)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            </div>
          </details>
            );
          })()}
        </div>
      </div>

      {(() => {
        // Moved to the foot of the page (UX pass 28 Sep 2026): players read
        // the badges, not the provenance, and it used to show under every
        // monster with an rAthena row even when no rAthena flag was shown.
        const b = monsterModes(monster.id)?.behaviour;
        if (!b) return null;
        const flagged = (Object.keys(BEHAVIOUR_LABELS) as (keyof typeof BEHAVIOUR_LABELS)[]).some((k) => b[k]);
        const aggroFromRathena = monster.is_aggressive === null;
        if (!flagged && !aggroFromRathena) return null;
        return (
          <p className="muted" style={{ marginTop: 20, fontSize: 12.5, maxWidth: '70ch' }}>
            เชื่อได้แค่ไหน: {flagged ? 'ป้ายรุม / ไวต่อเวท / มองมุด / ตีทีละ 1' : ''}{flagged && aggroFromRathena ? ' และ' : ''}{aggroFromRathena ? 'โจมตีก่อน/ไม่โจมตีก่อนของตัวนี้' : ''} มาจากตาราง AI ของ rAthena (kRO) ยังไม่ได้วัดในเซิร์ฟ Zero ·
            บนข้อมูลที่ทั้งสองแหล่งมี (โจมตีก่อน) rAthena ตรงกับ rozerodb {modesMeta.rathena.agree} จาก {modesMeta.rathena.agree + modesMeta.rathena.disagree} ตัว
          </p>
        );
      })()}

      <AdSlot slot="detail" />

      <div style={{ marginTop: 20 }}>
        <FeedbackButton pageType="monster" entityId={String(monster.id)} />
      </div>
    </main>
  );
}
