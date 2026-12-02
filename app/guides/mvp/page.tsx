// app/guides/mvp/page.tsx
//
// MVP raids and the Hidden Realm PvP maps, one page (owner, 30 Sep 2026: the
// two are thin apart and both are "where do I go to fight bosses and
// players"). Ordered by what a player does: how to get in, which MVPs are
// out, what drops, then the PvP maps.
//
// Sources, strongest first:
//   - Global play: the daily quest at Eden Group, the red portal, the yellow
//     PvP portal and who gets a box -- clips from Global, in docs/GAME_MODEL.md
//     (MVP Raid). Written as fact.
//   - Our data: which MVPs exist (monsters.is_mvp), where they live (the b_*
//     habitat maps in monster_spawns) and whether that map is out yet
//     (data/map-availability.json). Box and fragment names are our items rows.
//   - midgardhub's MVP and PvP-map guides, which say they are adapted from
//     Taiwan patch notes and that Global may differ. Anything taken only from
//     there sits under a line saying so. Numbers rewritten, not quoted.
//
// No respawn times: no source has Global numbers (checked 30 Sep 2026), and
// the owner cut the "not known yet" section rather than show it.

import './page.css';
import { ELEMENT_COLOUR, ELEMENT_COLOUR_UNKNOWN } from '@/lib/element-colour';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import Caveat from '@/components/Caveat';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { supabaseRead } from '@/lib/supabase';
import availability from '@/data/map-availability.json';
import NaviCopy from '@/components/NaviCopy';
import { hiddenWorldMaps } from '@/lib/stream-npcs';
import { warpMapName } from '@/lib/map-warps';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'ล่า MVP Ragnarok Zero — เข้า MVP Raid ยังไง ได้อะไร + แมพ PVP Hidden Realm',
  description:
    'วิธีเข้า MVP Raid ใน Ragnarok Zero Global รับเควสที่ Eden Group เข้าประตูแดง ใครตีโดนก็ได้กล่อง · รายชื่อ MVP ที่เปิดแล้ว · กล่อง Subjugation, Energy Fragment, Blacksmith Blessing · แมพ PVP Hidden Realm ใช้กุญแจจาก Cash Shop EXP และดรอป +10%',
};

const CLOSED = (availability as { maps: Record<string, { when: string }> }).maps;

// Hidden World maps and where the Mysterious Guide stands on each, from the
// Global client (lib/stream-npcs, 2 Dec 2026). This was 58 maps from
// midgardhub's translation of a Taiwan notice; the client has 122, and its
// spots agree with Taiwan's on 57 of those 58.
const PVP_MAPS: { group: string; maps: { code: string; x: number; y: number }[] }[] = (() => {
  const all = hiddenWorldMaps();
  const fields = all.filter((m) => /fild/.test(m.code));
  const dungeons = all.filter((m) => !/fild/.test(m.code));
  return [
    { group: 'ดันเจี้ยน', maps: dungeons },
    { group: 'ทุ่ง', maps: fields },
  ];
})();

type Mvp = { id: number; name: string; level: number; image: string | null; element: string | null; open: boolean };

async function loadMvps(): Promise<Mvp[]> {
  const { data } = await supabaseRead()
    .from('monsters')
    .select('id, name_en, level, image_url, element, monster_spawns(map_code)')
    .eq('is_mvp', true)
    .order('level');
  return ((data ?? []) as unknown as { id: number; name_en: string; level: number; image_url: string | null; element: string | null; monster_spawns: { map_code: string }[] }[])
    .filter((m) => m.monster_spawns.length > 0) // no habitat map at all: not in the game yet
    .map((m) => ({
      id: m.id,
      name: m.name_en,
      level: m.level,
      image: m.image_url,
      element: m.element,
      open: m.monster_spawns.some((s) => !CLOSED[s.map_code]),
    }));
}

// An arcade boss card: a hazard-stripe "WARNING" band, the sprite in its
// element's colour, and the level as a boss readout (owner, 1 Oct 2026:
// neon arcade across the site). A boss whose map is not open yet is drawn
// dimmed and says so in words, not only by colour.
function MvpCard({ m }: { m: Mvp }) {
  return (
    <li>
      <Link
        href={`/database/monsters/${m.id}`}
        className={'bosscard' + (m.open ? '' : ' bosscard--locked')}
        style={{ ['--el' as string]: (m.element && ELEMENT_COLOUR[m.element]) || ELEMENT_COLOUR_UNKNOWN }}
      >
        <span className="bosscard__warn" aria-hidden="true"><b>{m.open ? 'WARNING · BOSS' : 'LOCKED'}</b></span>
        <span className="bosscard__art">
          <img src={m.image ?? `/images/monsters/${m.id}.gif`} alt="" loading="lazy" />
        </span>
        <span className="bosscard__name">{m.name}</span>
        <span className="bosscard__lv">MVP · LV {m.level}</span>
        {!m.open && <span className="tag tag--unknown">ยังไม่เปิด</span>}
      </Link>
    </li>
  );
}

export default async function MvpGuidePage() {
  const mvps = await loadMvps();
  const open = mvps.filter((m) => m.open);
  const later = mvps.filter((m) => !m.open);
  const pvpCount = PVP_MAPS.reduce((n, g) => n + g.maps.length, 0);

  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'ไกด์', path: '/guides' },
          { name: 'ล่า MVP + แมพ PVP', path: '/guides/mvp' },
        ])}
      />
      <PageHeader title="ล่า MVP + แมพ PVP" />
      <p className="muted" style={{ marginTop: -6, marginBottom: 16, maxWidth: '70ch' }}>
        MVP ในเซิร์ฟนี้ไม่ได้เดินอยู่ในแมพปกติ ต้องเข้า<strong>แมพของ MVP</strong>ผ่านประตูแดง ·
        ตีโดนนิดเดียวก็ได้ของ ไม่ต้องแย่งลาสต์ฮิต · ข้ามไป <a href="#pvp">แมพ PVP Hidden Realm</a>
      </p>

      <section className="card card--cyan">
        <h2 className="section-title">เข้า MVP Raid ยังไง</h2>
        <ol style={{ margin: 0, paddingInlineStart: 22 }}>
          <li style={{ marginBottom: 6 }}>
            <strong>รับเควสรายวันที่ Eden Group</strong> (ทางเข้าอยู่ข้างคาฟ่าทุกเมือง) คุยกับ NPC ที่มีเมฆ daily quest
            ปกติเปิดให้ล่าพร้อมกัน 2 ตัว หมุนเปลี่ยนไป
          </li>
          <li style={{ marginBottom: 6 }}>
            <strong>ไปแมพที่ MVP ตัวนั้นเคยเกิด</strong> จะมี<strong>ประตูแดง</strong>พาเข้าแมพของ MVP ·
            ในนั้นมีประตูขาวไว้กลับ และ<strong>ประตูเหลือง</strong>พาไปแมพเดียวกันแบบเปิด PvP (ใช้ Fly Wing กับ Teleport ไม่ได้ แต่ใช้ Giant Fly Wing ได้)
          </li>
          <li style={{ marginBottom: 6 }}>
            <strong>ช่วยกันตี</strong> MVP แรง เล่นคนเดียวไม่ค่อยไหว · ทำดาเมจนิดเดียว หรืออยู่ปาร์ตี้เดียวกับคนที่ตี ก็นับว่าเควสผ่าน
          </li>
          <li>
            <strong>ตายแล้วเก็บของ</strong> MVP ดรอปกล่องรางวัล เก็บได้ถ้าทำดาเมจถึง และมีเศษพลังงานกระจายทั้งแมพ ใครอยู่ก็เก็บได้ ·
            กลับไปส่งเควสที่ Eden Group
          </li>
        </ol>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 className="section-title">MVP ที่มีตอนนี้ ({open.length} ตัว)</h2>
        <p className="muted" style={{ marginTop: 4 }}>กดดูค่าสถานะ ธาตุ และของดรอปของแต่ละตัว</p>
        <ul className="bossgrid">
          {open.map((m) => <MvpCard key={m.id} m={m} />)}
        </ul>
        {later.length > 0 && (
          <>
            <h3 className="section-title" style={{ fontSize: 15, marginTop: 18 }}>
              ยังไม่เปิด ({later.length} ตัว) <span className="tag tag--unknown">ยังไม่เปิด</span>
            </h3>
            <p className="muted" style={{ marginTop: 4 }}>แมพของตัวเหล่านี้ยังไม่เปิดบน Global</p>
            <ul className="bossgrid">
              {later.map((m) => <MvpCard key={m.id} m={m} />)}
            </ul>
          </>
        )}
      </section>

      <section className="card" style={{ marginTop: 24 }}>
        <h2 className="section-title">ได้อะไร</h2>
        <ul style={{ margin: 0, paddingInlineStart: 22 }}>
          <li style={{ marginBottom: 6 }}>
            <strong>Subjugation Reward Box ของ MVP ตัวนั้น</strong> เช่น{' '}
            <Link href="/database/items/105468">[Golden Thief Bug] Subjugation Reward Box (Normal)</Link> ·
            มีสองแบบ Normal กับ Advanced · ข้างในมี <Link href="/database/items/6635">Blacksmith Blessing</Link>
            ซึ่งกันของแตกตอนตีบวก เป็นของที่คนมาล่า MVP กันมากที่สุด
          </li>
          <li style={{ marginBottom: 6 }}>
            <strong>Energy Fragment ของ MVP ตัวนั้น</strong> เช่น{' '}
            <Link href="/database/items/1002385">[Golden Thief Bug] Energy Fragment</Link> ตกระหว่างสู้ ใครอยู่ในแมพก็เก็บได้ ·
            เอาไปส่ง <strong>Raid Manager Yakt</strong> ใน Eden Group ตามไกด์ผู้เล่น{' '}
            <a href="https://sites.google.com/view/rozeroguide" target="_blank" rel="noopener noreferrer">ROZero Guide ของ Lymd</a>
          </li>
          <li>แมพแบบ PvP (ประตูเหลือง) ดรอปกล่องต่างจากแมพปกติ</li>
        </ul>
        <p className="muted" style={{ marginTop: 12, marginBottom: 6, fontSize: 13 }}>
          ส่วนนี้มาจากแพตช์ไต้หวัน Global อาจต่าง:
        </p>
        <ul className="muted" style={{ margin: 0, paddingInlineStart: 22, fontSize: 13 }}>
          <li>กล่องแบบ Advanced ได้ Blacksmith Blessing ง่ายกว่าแบบ Normal</li>
          <li>Energy Fragment เอาไปแลกเป็น Blacksmith Blessing ได้</li>
          <li>แมพแบบ PvP มีเศษ Essence ของ MVP ตกมากกว่าแมพปกติราว 3 เท่า</li>
          <li>
            ตุ๊กตาต่อสู้ เช่น <Link href="/database/items/1002358">Battle Golden Thief Bug Doll</Link> เอาไปให้ Combat Doll Judge ใน Eden Group
            รับรางวัลได้วันละครั้งต่อตัวละคร โดยตุ๊กตาไม่หาย
          </li>
        </ul>
      </section>

      {/* From the 1 Oct 2026 client: itemmoveinfov5 lists these six boxes
          under "1015 MVP", and their own descriptions name the NPC. No
          notice yet, so they carry the not-open tag and no date. */}
      <section className="card card--yellow" id="dolls" style={{ marginTop: 24, scrollMarginTop: 90 }}>
        <h2 className="section-title">
          รางวัลตุ๊กตา Baphomet กับ Amon Ra <span className="tag tag--unknown">ยังไม่เปิด</span>
        </h2>
        <p style={{ marginTop: 6 }}>
          ไคลเอนต์แพทช์ 1 ต.ค. เพิ่มกล่องรางวัลตุ๊กตาของ MVP สองตัวนี้ไว้แล้ว ตัวละ 3 ระดับ · คำอธิบายในเกมบอกว่าเป็นของขวัญจาก
          <strong> Wolhwa</strong> สำหรับคนที่นำตุ๊กตาไปให้ และนำไปให้ทุกวันจะได้อีก
        </p>
        <ul style={{ margin: '6px 0 0', paddingInlineStart: 22 }}>
          <li>
            <Link href="/database/items/108227">[Baphomet] Doll Reward (Low Grade)</Link> ·{' '}
            <Link href="/database/items/108228">(Mid Grade)</Link> · <Link href="/database/items/108229">(High Grade)</Link>
          </li>
          <li>
            <Link href="/database/items/108230">[Amon Ra] Doll Reward (Low Grade)</Link> ·{' '}
            <Link href="/database/items/108231">(Mid Grade)</Link> · <Link href="/database/items/108232">(High Grade)</Link>
          </li>
        </ul>
        <p className="muted" style={{ marginTop: 8, fontSize: 13 }}>
          Wolhwa: <code>/navi moc_para01 18/35</code> (ระดับต่ำ–กลาง) และ <code>/navi prontera 260/268</code> (ระดับสูง) ตามที่ระบุในคำอธิบายกล่อง ·
          ยังไม่มีประกาศว่าเปิดเมื่อไรและได้อะไรข้างใน
        </p>
      </section>

      <section id="pvp" style={{ marginTop: 28, scrollMarginTop: 90 }}>
        <h2 className="section-title">แมพ PVP Hidden Realm</h2>
        <p style={{ marginTop: 6, maxWidth: '70ch' }}>
          แมพเวอร์ชันเปิด PvP ของแมพปกติ {pvpCount} แมพ ต้องมี<strong>กุญแจ Key to the Hidden World</strong> ติดตัว แล้วคุยกับ{' '}
          <strong>Mysterious Guide</strong> (NPC ใส่หน้ากากยิ้ม ค้นชื่อใน Navigator ได้)
        </p>
        <ul style={{ margin: '8px 0 0', paddingInlineStart: 22 }}>
          <li>
            <strong>กุญแจได้จาก Cash Shop</strong>{' '}
            <Link href="/database/items/200888">Hidden World Key Gift Box</Link> 4,000 KP · ในกล่องเป็นกุญแจใช้ได้ 30 วัน ผูกกับตัวละคร
          </li>
          <li>กดใช้กุญแจได้บัฟ <strong>EXP +10% และดรอป +10%</strong> อยู่ได้ 12 ชั่วโมง แต่ใช้ได้เฉพาะตอนอยู่ในแมพนี้ ออกจากแมพแล้วหาย</li>
          <li>มอนเยอะขึ้นและเกิดเร็วขึ้น 1.5 เท่าของแมพปกติ</li>
          <li><strong>ทุกคนที่ไม่ใช่ปาร์ตี้ กิลด์ หรือพันธมิตรเป็นศัตรู</strong></li>
          <li>
            คุยกับ NPC แล้วเลือก <strong>Channel Y หรือ Z</strong> (Channel A–D คือแมพปกติ ไม่มี PvP) · เข้าไปแล้ว<strong>ใช้ Teleport หรือ Fly Wing ไม่ได้</strong> ต่างจากแมพปกติ · ออกด้วยการกลับไปหน้าเลือกตัวละคร ตามไกด์ผู้เล่น{' '}
            <a href="https://sites.google.com/view/rozeroguide" target="_blank" rel="noopener noreferrer">ROZero Guide ของ Lymd</a>
          </li>
          <li>รีเซ็ตทุกวัน ทุกคนถูกส่งกลับแมพปกติ · หลุดหรือออกเกมแล้วเข้าใหม่จะกลับมาจุดเซฟ</li>
        </ul>
        <p style={{ marginTop: 10, marginBottom: 0, fontSize: 14 }} className="muted">
          จุดยืนของ Mysterious Guide ในแต่ละแมพ กดเพื่อคัดลอก /navi · บนหน้าแมพมีเครื่องหมายสีแดงบอกตำแหน่งด้วย
        </p>
        {PVP_MAPS.map((g) => (
          <div key={g.group} style={{ marginTop: 12 }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 15 }}>
              {g.group} <span className="muted">{g.maps.length} แมพ</span>
            </h3>
            <ul className="pvpmaps">
              {g.maps.map((m) => (
                <li key={m.code}>
                  <Link href={`/database/maps/${m.code}`}>{warpMapName(m.code)}</Link>
                  <NaviCopy cmd={`/navi ${m.code} ${m.x}/${m.y}`} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <Caveat label="เชื่อได้แค่ไหน">
        ขั้นตอนเข้า MVP Raid ประตูแดง ประตูเหลือง และใครได้กล่อง มาจากคลิปผู้เล่นเซิร์ฟ Global ·
        รายชื่อ MVP และชื่อกล่องมาจากข้อมูลเกมในฐานข้อมูลเรา · กุญแจและบัฟมาจากคำอธิบายไอเทมใน Cash Shop · รายชื่อแมพ Hidden World และจุดยืนของ NPC มาจากไฟล์ของตัวเกม Global (ตรงกับประกาศไต้หวัน 57 จาก 58 แมพ) · ส่วนที่เขียนว่ามาจากไต้หวัน
        มาจากไกด์ของ midgardhub ที่แปลจากแพตช์ไต้หวันเอง (อ่าน 30 ก.ย. 2026) · ถ้าในเกมไม่ตรงบอกได้
      </Caveat>

      <p className="muted" style={{ marginTop: 16 }}>
        ดูต่อ: <Link href="/tools/refine">ตีบวก</Link> · <Link href="/guides/woe">สงครามกิลด์ (WoE)</Link> ·{' '}
        <Link href="/database/monsters?mvp=1">มอน MVP ทั้งหมด</Link>
      </p>
    </main>
  );
}
