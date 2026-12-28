// app/news/patch-2026-12-10/page.tsx
//
// The 10 Dec 2026 update, written the same day from the two Discord notices
// (maintenance, 8 Dec; reminder with the update highlights, 9 Dec). The
// owner asked for the page to go up ahead of the full patch notes and be
// filled in as more arrives (10 Dec 2026), so most sections say plainly what
// is still to come.
//
// Filled in the same afternoon from the Update Notice (roz.mygnjoy.com
// /en/news/update/222): Link Santa in Al De Baran, the Card Exchange
// Vending Machine in Comodo, Advent codes on the official site valid to
// 31 Dec. Servers came back at 12:30, not the planned 14:00 (Discord "completed"
// notice, added 13 Dec). From the 10 Dec client: the monsters and counts per map
// (navi_mob.lub; the high 16 bits of the packed field are the count, which
// matches our DB on 1,274 rows elsewhere) and the three exchange boxes'
// rules (lapineddukddakbox_data.lub, item descriptions). UTC is converted
// to Thai (+7).
//
// Astrology costumes added 28 Dec from special offer 220, after the sale ended.
import '../patch-2026-10-01/page.css';
import '../events-2026-10/page.css';
import '../patch-2026-10-29/page.css';
import '../patch-2026-12-24/page.css';
import './page.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import NaviCopy from '@/components/NaviCopy';
import { CostumeCell } from '@/components/CostumeFit';
import { ADVENT_LAST_DAY_END, ADVENT_START } from '@/lib/advent-codes';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

const PATH = '/news/patch-2026-12-10';
const PUBLISHED = '2026-12-10T12:00:00+07:00';
const MODIFIED = '2026-12-28T13:00:00+07:00';

// Card Exchange and the last Advent day both close out on 24 Dec; the hero
// badge and the Advent tag follow the clock.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'แพทช์ 10 ธ.ค. 2569 Ragnarok Zero — เปิด Lutie เมืองหิมะ, Toy Factory, อีเวนต์แลกการ์ด, Advent Calendar 16–24 ธ.ค.',
  description:
    'Ragnarok Zero Global อัปเดต 10 ธันวาคม 2569 (ปิดปรับปรุงเริ่ม 08:00 น. เวลาไทย): เปิดเมือง Lutie, Lutie Field และดันเจี้ยน Toy Factory พร้อมมอนในแต่ละแมพ · Card Exchange Event · 9 Days Advent Calendar 16–24 ธ.ค. · A Hard Choice และ Bug Extermination จบ',
};

const MON = (id: number) => `/images/monsters/${id}.gif`;
const ICON = (id: number) => `/images/items/${id}.png`;

// Card Exchange Event Guide (roz.mygnjoy.com/en/news/event/223, 10 Dec 2026).
// Item ids are the client's; the Guide calls the third option "MVP Card Exchange".
const EXCHANGE = [
  { id: 106477, name: 'Normal Card Exchange', put: 'การ์ดมอนต่างกัน 5 ใบ', get: 'ของรางวัลสุ่ม 1 ชิ้น', coin: 'ใช้ Card Coin แทนการ์ดได้ 1 ใบ' },
  { id: 106478, name: 'Duplicate Card Exchange', put: 'การ์ดใบเดียวกัน 5 ใบ', get: 'ของรางวัลสุ่ม 1 ชิ้น', coin: 'ใช้ Card Coin 5 เหรียญแทนได้' },
  { id: 106501, name: 'MVP Card Exchange', put: 'การ์ด MVP 1 ใบ (ดูรายชื่อข้างล่าง)', get: 'Card Coin 100 เหรียญ', coin: '' },
];
// The eleven cards the Boss box takes, in the client's order.
const BOSS_CARDS: [number, string][] = [
  [4143, 'Orc Hero'], [27153, 'Golden Thief Bug'], [27207, 'Moonlight Flower'], [4135, 'Orc Lord'],
  [27206, 'Doppelganger'], [27208, 'Osiris'], [27268, 'Dracula'], [4147, 'Baphomet'],
  [4236, 'Amon Ra'], [27154, 'Maya'], [27267, 'Phreeoni'],
];
// Random rewards besides the 11 MVP cards (same Guide). Costumes are Bound.
const REWARD_ITEMS: { id: number | null; name: string; note?: string }[] = [
  { id: 480934, name: 'Costume Diabolic Friends (Bound)' },
  { id: 481040, name: 'Costume Mechanical Fairy Wing (Bound)' },
  { id: 410411, name: 'Costume Little Deviling (Bound)', note: 'ประกาศเรียก Kid Deviling · ในไฟล์เกมชื่อ Little Deviling (꼬마데빌링 แปลว่า Deviling ตัวเล็ก) ตำแหน่ง Middle เดินตามตัวละคร' },
  { id: 421082, name: 'Costume Elephangel (Bound)' },
  { id: 421083, name: 'Costume Dark Knight Cloak (Bound)' },
  { id: 421084, name: 'Costume Warm Cat Muffler (Bound)' },
  { id: 12246, name: 'Mystical Card Album', note: 'สุ่มการ์ด 1 ใบจากพูลการ์ดบอสที่ไม่ใช่ MVP เช่น Ghostring, Angeling และการ์ด Nordfeld, Clock Tower บางใบ' },
  { id: 616, name: 'Old Card Album', note: 'สุ่มการ์ด 1 ใบจากพูลการ์ดมอนปกติ รวมการ์ด Nordfeld, Clock Tower บางใบ' },
];

// Kafra Shop, special offer 220 (10-24 Dec, UTC). `box` is the EU box the costume
// could be picked from. Starry Sky Pen is 480603 in iteminfo_enUS; the Thai
// client file calls it Starrysky Fountainpen.
const ASTROLOGY: { id: number; ext: 'png' | 'gif'; name: string; slot: string; box: 'Premium' | 'Special' }[] = [
  { id: 480603, ext: 'png', name: 'Starry Sky Pen', slot: 'ผ้าคลุม · ในไฟล์เกมชื่อ Starrysky Fountainpen', box: 'Premium' },
  { id: 410160, ext: 'gif', name: 'Magic Celestial Globe', slot: 'หมวกกลาง', box: 'Premium' },
  { id: 19538, ext: 'gif', name: 'Full Moon', slot: 'หมวกบน', box: 'Premium' },
  { id: 400157, ext: 'png', name: "Astrologer's Tricorne", slot: 'หมวกบน', box: 'Special' },
  { id: 19289, ext: 'gif', name: 'Moon Eyepatch', slot: 'หมวกกลาง', box: 'Special' },
];
// What else an Astrology Scroll could give (same notice).
const ASTROLOGY_REST: { id: number; ext: 'png' | 'gif'; name: string; qty?: string }[] = [
  { id: 107754, ext: 'png', name: '100 Giant Fly Wing Box' },
  { id: 108083, ext: 'png', name: 'Special Buff Select Box' },
  { id: 100005, ext: 'gif', name: 'Small Mana Potion', qty: '×2' },
  { id: 25310, ext: 'gif', name: 'Token of Siegfried' },
  { id: 22817, ext: 'gif', name: 'Small Healing Potion', qty: '×3' },
  { id: 23613, ext: 'gif', name: 'Life Insurance' },
];

// Monsters and counts from the 10 Dec client's navi_mob.lub for the classic
// copy of each map; the Zero copies (xma_*) carry the same.
const AREAS: { id: string; name: string; code: string; what: string; mobs: { id: number; name: string; lv: number; n: number | null }[] }[] = [
  {
    id: 'lutie-field',
    name: 'Lutie Field',
    code: 'xmas_fild01',
    what: 'ทุ่งหิมะรอบเมือง',
    mobs: [
      { id: 1243, name: 'Sasquatch', lv: 88, n: 78 },
      { id: 1242, name: 'Marin', lv: 40, n: 36 },
      { id: 1515, name: 'Hatii Bebe', lv: 94, n: 10 },
      { id: 25239, name: 'Furious Sasquatch', lv: 88, n: 3 },
    ],
  },
  {
    id: 'toy-1',
    name: 'Toy Factory 1F · Warehouse',
    code: 'xmas_dun01',
    what: 'โกดังของเล่น ชั้น 1',
    mobs: [
      { id: 1265, name: 'Cookie', lv: 70, n: 72 },
      { id: 1246, name: 'Christmas Cookie', lv: 74, n: 72 },
      { id: 1242, name: 'Marin', lv: 40, n: 24 },
      { id: 1031, name: 'Poporing', lv: 33, n: 24 },
      { id: 1113, name: 'Drops', lv: 2, n: 12 },
      { id: 1002, name: 'Poring', lv: 1, n: 12 },
      { id: 2865, name: 'Cookie Ringleader', lv: 70, n: 3 },
    ],
  },
  {
    id: 'toy-2',
    name: 'Toy Factory 2F · Sorting Room',
    code: 'xmas_dun02',
    what: 'ห้องคัดแยกของเล่น ชั้น 2',
    mobs: [
      { id: 1249, name: 'Mystcase', lv: 78, n: 90 },
      { id: 1248, name: 'Cruiser', lv: 82, n: 69 },
      { id: 1246, name: 'Christmas Cookie', lv: 74, n: 28 },
      { id: 1265, name: 'Cookie', lv: 70, n: 28 },
      { id: 2737, name: 'Furious Mystcase', lv: 78, n: 3 },
    ],
  },
];

function Pending({ children }: { children: React.ReactNode }) {
  return <p className="p1210-wait"><span className="p1210-wait__tag">รอข้อมูล</span> {children}</p>;
}

export default function Patch20261210() {
  const now = Date.now();
  const over = now >= ADVENT_LAST_DAY_END;
  const adventOpen = now >= ADVENT_START;
  return (
    <main className="shell evpage" style={{ paddingBlock: 28 }}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'ข่าว', path: '/news' },
          { name: 'แพทช์ 10 ธ.ค.', path: PATH },
        ])}
      />
      <JsonLd
        data={articleJsonLd({ path: PATH, headline: String(metadata.title), description: String(metadata.description), datePublished: PUBLISHED, dateModified: MODIFIED })}
      />
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/">หน้าแรก</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <Link href="/news">ข่าว</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">แพทช์ 10 ธ.ค. · Lutie</span>
      </nav>

      <header className="evhero">
        <p className="evhero__kicker">❄ PATCH 10 ธ.ค. 2569 · LUTIE ❄</p>
        <h1 className="pagehead__title">Lutie เมืองหิมะ · Toy Factory · อีเวนต์แลกการ์ด</h1>
        <p className="evhero__date">
          {over ? <span className="tag tag--unknown">จบแล้ว</span> : <span className="evhero__live">กำลังจัด</span>} พฤหัส 10 ธ.ค. เปิดเซิร์ฟ 12:30 น. · อีเวนต์ถึง 24 ธ.ค.
        </p>
        <ul className="evtiles">
          <li><a href="#lutie"><img src={MON(1265)} alt="" width={40} /><span>Lutie · Toy Factory</span><small>เมือง ทุ่ง ดันเจี้ยนใหม่</small></a></li>
          <li><a href="#card-exchange"><span className="p1210-glyph">🃏</span><span>Card Exchange Event</span><small>จบแล้ว 24 ธ.ค.</small></a></li>
          <li><a href="#advent"><span className="p1210-glyph">🎁</span><span>9 Days Advent Calendar</span><small>โค้ดวันละอัน 16–24 ธ.ค.</small></a></li>
          <li><a href="#astrology"><img src={ICON(400157)} alt="" width={30} /><span>คอสตูม Astrology</span><small>Kafra Shop · จบแล้ว 24 ธ.ค.</small></a></li>
          <li><a href="#maint"><span className="p1210-glyph">⏱</span><span>ปิดปรับปรุง · อีเวนต์ที่จบ</span><small>A Hard Choice · Bug Extermination</small></a></li>
        </ul>
        <p className="muted evhero__src">
          สรุปจาก <a href="https://roz.mygnjoy.com/en/news/update/222" target="_blank" rel="noopener">Update Notice 10 ธ.ค.</a> และประกาศ Discord ทางการ · จำนวนมอนมาจากไฟล์เกม 10 ธ.ค. · ตู้แลกการ์ดตาม Event Guide
        </p>
      </header>

      {/* ---------------- Lutie ---------------- */}
      <section id="lutie" className="evsec evsec--cyan">
        <p className="evsec__tag">NEW AREA</p>
        <h2 className="evsec__title">Lutie · Lutie Field · Toy Factory</h2>
        <p className="evsec__lead">
          เมืองหิมะ Lutie เปิดพร้อมทุ่งรอบเมืองและดันเจี้ยนโรงงานของเล่น 2 ชั้น · ไปได้โดยคุยกับ <b>Link Santa</b> ที่ Al De Baran{' '}
          <NaviCopy cmd="/navi aldebaran 168/168" /> · Ribello ของ <Link href="/news/patch-2026-12-03#snowy">Snowy Gifts</Link> ที่ Lutie
          {' '}<NaviCopy cmd="/navi xmas 146/134" /> เริ่มตั้งแต่ 10 ธ.ค.
        </p>
        <div className="evnpcs">
          <figure className="evnpc">
            <span className="evnpc__art"><img src="/images/events/2026-12-03/santa.png" alt="Link Santa" width={64} loading="lazy" /></span>
            <figcaption>
              <strong>Link Santa</strong>
              <span className="muted" style={{ fontSize: 13 }}>Al De Baran 168/168 · พาไป Lutie</span>
            </figcaption>
          </figure>
        </div>
        <div className="p1210-areas">
          {AREAS.map((a) => (
            <article key={a.id} id={a.id} className="card p1210-area">
              <h3 className="pxh" style={{ marginTop: 0 }}>
                <Link href={`/database/maps/${a.code}`}>{a.name}</Link>
              </h3>
              <p className="muted" style={{ margin: '0 0 10px', fontSize: 13.5 }}>{a.what} · <code>{a.code}</code></p>
              <ul className="p1210-mobs">
                {a.mobs.map((m) => (
                  <li key={m.id}>
                    <Link href={`/database/monsters/${m.id}`}>
                      <span className="p1210-mobs__art"><img src={MON(m.id)} alt="" loading="lazy" /></span>
                      <span className="p1210-mobs__name">{m.name}</span>
                      <small>Lv {m.lv}{m.n ? ` · ${m.n} ตัว` : ''}</small>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="evnote">
          รายชื่อมอนและจำนวนต่อแมพจากไฟล์เกม 10 ธ.ค. (navi_mob) · การ์ด Cookie, Christmas Cookie, Mystcase, Cruiser และ Hatii Bebe
          ขึ้นเป็นการ์ดที่หาได้แล้วในหน้า <Link href="/database/cards">การ์ด</Link> · ดูทุกแมพบน <Link href="/database/world-map">แผนที่โลก</Link>
        </p>
        <Pending>เควสในเมือง Lutie, NPC ร้านค้า และพิกัดทางเข้า Toy Factory ประกาศไม่ได้บอก</Pending>
      </section>

      <AdSlot slot="bonus" />

      {/* ---------------- Card Exchange ---------------- */}
      <section id="card-exchange" className="evsec evsec--yellow">
        <p className="evsec__tag">EVENT · จบแล้ว</p>
        <h2 className="evsec__title">Card Exchange Event</h2>
        <p className="evsec__lead">
          <span className="tag tag--unknown">จบแล้ว</span>{' '}
          เอาการ์ดที่เหลือไปแลกของสุ่ม เช่น Card Album, คอสตูม และการ์ด MVP · <b>10 ธ.ค. ถึงก่อนปิดปรับปรุง 24 ธ.ค. 2569</b> (ตามประกาศเป็นเวลา UTC)
        </p>
        <div className="evnpcs">
          <figure className="evnpc">
            <span className="evnpc__art"><img src="/images/events/2026-12-10/card-vending.png" alt="Card Exchange Vending Machine" width={52} loading="lazy" /></span>
            <figcaption>
              <strong>Card Exchange Vending Machine</strong>
              <span className="muted" style={{ fontSize: 13 }}>Comodo <NaviCopy cmd="/navi comodo 138/289" /></span>
            </figcaption>
          </figure>
        </div>
        <h3 className="evh">วิธีแลก</h3>
        <ol className="evsteps">
          <li>เอาการ์ดที่เข้าเงื่อนไขไปที่ตู้ใน Comodo</li>
          <li>เลือกแบบแลกให้ตรงกับการ์ดที่จะส่ง</li>
          <li>เลือกการ์ดที่ต้องใช้ แล้วกดยืนยัน</li>
          <li>ได้ของรางวัลสุ่ม 1 ชิ้นจากพูลของอีเวนต์</li>
        </ol>
        <h3 className="evh">ตู้แลก 3 แบบ</h3>
        <ul className="p1210-xchg">
          {EXCHANGE.map((x) => (
            <li key={x.id} className="card">
              <Link href={`/database/items/${x.id}`} className="p1210-xchg__head">
                <img src={ICON(x.id)} alt="" width={28} height={28} />
                <strong>{x.name}</strong>
              </Link>
              <span><small>ใส่</small> {x.put}</span>
              <span><small>ได้</small> {x.get}</span>
              {x.coin ? <span><small>Coin</small> {x.coin}</span> : null}
            </li>
          ))}
        </ul>
        <p className="muted" style={{ fontSize: 13.5 }}>
          การ์ด MVP ที่ตู้ที่ 3 รับ {BOSS_CARDS.length} ใบ:{' '}
          {BOSS_CARDS.map(([id, name], i) => (
            <span key={id}>{i ? ' · ' : ''}<Link href={`/database/items/${id}`}>{name}</Link></span>
          ))}
        </p>
        <div className="evnote">
          <b>เงื่อนไขการ์ด:</b> การ์ด Novice Poring และการ์ดบอสส่งผ่านตู้แบบ Normal หรือ Duplicate ไม่ได้ · การ์ด MVP ที่รับ ไปแลกที่ตู้ MVP แยกต่างหาก ·
          <Link href="/database/items/6379"> Card Coin</Link> เป็นเหรียญของอีเวนต์ แลกเปลี่ยนระหว่างผู้เล่นและเก็บคลังได้
        </div>
        <h3 className="evh">ของรางวัลที่สุ่มได้</h3>
        <ul className="p1210-xchg">
          {BOSS_CARDS.map(([id, name]) => (
            <li key={id} className="card">
              <Link href={`/database/items/${id}`} className="p1210-xchg__head"><strong>{name} Card</strong></Link>
              <span><small>การ์ด</small> MVP</span>
            </li>
          ))}
          {REWARD_ITEMS.map((r) => (
            <li key={r.name} className="card">
              {r.id ? (
                <Link href={`/database/items/${r.id}`} className="p1210-xchg__head">
                  <img src={r.id === 616 || r.id === 410411 ? `/images/items/${r.id}.gif` : ICON(r.id)} alt="" width={28} height={28} />
                  <strong>{r.name}</strong>
                </Link>
              ) : (
                <span className="p1210-xchg__head"><strong>{r.name}</strong></span>
              )}
              {r.note ? <span style={{ fontSize: 13 }}>{r.note}</span> : null}
            </li>
          ))}
        </ul>
        <div className="evnote">
          <b>ข้อควรรู้:</b> การ์ดที่ส่งแล้วหายไป · เลือกของรางวัลเองไม่ได้ · คอสตูมที่ได้เป็นแบบ Bound เก็บคลังได้ แต่เทรด ทิ้ง ใส่รถเข็น หรือขาย NPC ไม่ได้ ·
          ประกาศไม่บอกอัตราการสุ่ม
        </div>
        <p className="muted" style={{ fontSize: 13.5 }}>
          คนละตู้กับ Card Exchange Machine ของ <Link href="/news/patch-2026-12-03#white-festa">White Festa</Link> ที่ Aldebaran ซึ่งยังเล่นได้ถึง 7 ม.ค.
        </p>
      </section>

      {/* ---------------- Advent ---------------- */}
      <section id="advent" className="evsec evsec--pink">
        <p className="evsec__tag">{over ? 'ENDED' : adventOpen ? 'NOW' : 'COMING SOON'}</p>
        <h2 className="evsec__title">9 Days Advent Calendar</h2>
        <p className="evsec__lead">
          เว็บทางการเปิดโค้ดของขวัญวันละ 1 โค้ด <b>16–24 ธ.ค. 2569</b> (วันตามเวลา UTC เริ่ม 07:00 น. เวลาไทย) ·
          ทุกโค้ดใช้ได้ถึง <b>31 ธ.ค. 2569 (UTC)</b> = ก่อน 07:00 น. วันที่ 1 ม.ค. 2570 เวลาไทย
        </p>
        <p className="muted" style={{ fontSize: 13.5 }}>
          โค้ดที่ออกแล้วรวมไว้ใน <Link href="/guides/codes#advent">หน้าโค้ด</Link>
        </p>
      </section>

      {/* ---------------- Astrology costumes ---------------- */}
      <section id="astrology" className="evsec evsec--yellow">
        <p className="evsec__tag">KAFRA SHOP · จบแล้ว</p>
        <h2 className="evsec__title">คอสตูม Astrology</h2>
        <p className="evsec__lead">
          <span className="tag tag--unknown">จบแล้ว</span>{' '}
          คอสตูมธีมดวงดาว 5 ชิ้น ขาย <b>10–24 ธ.ค. 2569</b> (UTC) · เซิร์ฟ SEA เป็น{' '}
          <Link href="/database/items/108822">Astrology Scroll</Link> แบบสุ่ม ไม่การันตีว่าจะได้คอสตูม · เซิร์ฟ EU เป็นกล่องที่เลือกคอสตูมได้ 1 ชิ้น
        </p>
        <ul className="x24-cos">
          {ASTROLOGY.map((c) => (
            <li key={c.id}>
              <Link href={`/database/costumes/${c.id}`} className="x24-cos__card">
                <span className="x24-cos__tag">{c.box}</span>
                <span className="x24-cos__stage"><CostumeCell id={c.id} scale={2} box={150} /></span>
                <span className="x24-cos__name">
                  <img src={`/images/items/${c.id}.${c.ext}`} alt="" width={24} height={24} loading="lazy" />
                  {c.name}
                </span>
                <small>{c.slot}</small>
              </Link>
            </li>
          ))}
        </ul>
        <p className="evsmall">
          ป้ายบนรูปคือกล่องที่เลือกได้ใน EU: <Link href="/database/items/201306">Premium</Link> หรือ <Link href="/database/items/201305">Special Astrology Costume Box</Link> ·
          กล่อง Premium เลือก <Link href="/database/costumes/31721">Ancient Resonance</Link> ได้ด้วย แต่ไม่มีใน Scroll ของ SEA
        </p>
        <h3 className="evh">ของอื่นที่สุ่มได้จาก Astrology Scroll</h3>
        <ul className="evmats">
          {ASTROLOGY_REST.map((m) => (
            <li key={m.id}>
              <Link href={`/database/items/${m.id}`} className="evmat">
                <img src={`/images/items/${m.id}.${m.ext}`} alt="" width={24} height={24} loading="lazy" />
                <span>{m.name}</span>
                {m.qty && <b>{m.qty}</b>}
              </Link>
            </li>
          ))}
        </ul>
        <p className="evnote">ประกาศไม่บอกราคาและอัตราสุ่ม</p>
      </section>

      {/* ---------------- Maintenance ---------------- */}
      <section id="maint" className="evsec evsec--cyan">
        <p className="evsec__tag">MAINTENANCE</p>
        <h2 className="evsec__title">ปิดปรับปรุง 10 ธ.ค. (เวลาไทย)</h2>
        <div className="card card--yellow">
          <table className="stat-table ct-times">
            <tbody>
              <tr><td>วันที่</td><td className="num">พฤหัส 10 ธ.ค. 2569</td></tr>
              <tr><td>เริ่มปิด</td><td className="num">08:00 น. (01:00 UTC)</td></tr>
              <tr><td>เปิดเซิร์ฟ</td><td className="num">12:30 น. (05:30 UTC) · ปิด 4 ชม. 30 นาที</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>
            เปิดก่อนกำหนดเดิม 14:00 น. · เวลาตามประกาศ Discord &ldquo;Maintenance Completed&rdquo; · ของใน Kafra Shop บางชิ้นอาจหมดรอบหลังปิดปรับปรุง ดูวันหมดเขตในร้าน
          </p>
        </div>
        <h3 className="evh">จบรอบนี้</h3>
        <Link href="/news/patch-2026-11-26#hard-choice" className="pevents">
          <span className="pevents__tag">จบแล้ว</span>
          <span className="pevents__body">
            <strong>A Hard Choice · Bug Extermination</strong>
            <small>จบพร้อมปิดปรับปรุงนี้ · Token ของอีเวนต์หายเมื่ออีเวนต์จบ</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        <h3 className="evh">ที่ยังเล่นได้ต่อ</h3>
        <Link href="/news/patch-2026-12-03" className="pevents">
          <span className="pevents__tag">ถึง 7 ม.ค.</span>
          <span className="pevents__body">
            <strong>White Festa</strong>
            <small>เควสหิมะที่ Aldebaran ถึง 7 ม.ค. · Find the Santa จบแล้ว 28 ธ.ค.</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
      </section>

      <p className="source-note" style={{ marginTop: 20 }}>
        <strong>ที่มา:</strong> <a href="https://roz.mygnjoy.com/en/news/update/222" target="_blank" rel="noopener">[Update Notice] A Winter Adventure Awaits! | December 10 Update!</a> (10 ธ.ค. 2569) ·
        <a href="https://roz.mygnjoy.com/en/news/event/223" target="_blank" rel="noopener">[Event Guide] Card Exchange Event</a> (10 ธ.ค. 2569 · พิกัดตู้ใช้ตามฉบับนี้และไฟล์เกม ซึ่งตรงกัน ส่วน Update Notice เขียน /navi comodo 33/212) ·
        <a href="https://roz.mygnjoy.com/en/news/specialoffer/220" target="_blank" rel="noopener">[Promo Notice] Astrology Costume Collection</a> (10 ธ.ค. 2569) ·
        ประกาศ Discord ทางการ เรื่องปิดปรับปรุง 10 ธ.ค. (8, 9 และ 10 ธ.ค. 2569) · จำนวนมอนต่อแมพจากไฟล์เกม 10 ธ.ค. ·
        หน้านี้เป็นสรุปแปล ไม่ใช่ประกาศทางการ
      </p>
    </main>
  );
}
