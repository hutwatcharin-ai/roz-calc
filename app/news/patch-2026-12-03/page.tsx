// app/news/patch-2026-12-03/page.tsx
//
// The 3 Dec 2026 patch on one page (owner, 3 Dec: "why not keep it all on
// one page"), laid out like the October and November event pages: White
// Festa (to 7 Jan), Snowy Gifts Login (Ribello, 3-24 Dec), Find the Santa
// (four weekends, 5-27 Dec), the Kafra Shop Christmas costumes (3-10 Dec)
// and the maintenance itself.
//
// Sources, in order of trust:
//   - the official notices on roz.mygnjoy.com (event 210 Snowy Gifts Login
//     Event, event 211 Find the Santa!, both 3 Dec): dates, NPC places, the
//     gift bag's reward pool, the token exchange, the weekly
//     reward boxes;
//   - the client patched on 3 Dec (System and the GRF snapshot
//     weekly/2026-12-03): item ids and icons; Ribello's and Santa's pictures
//     are rendered from its sprites (scripts/build-event-2026-12-03-images.py).
//   - the Discord maintenance notice (1 Dec), the reminder (notice 209,
//     2 Dec), White Festa (event 213) and the Christmas Costume Collection
//     (specialoffer 212), all 3 Dec.
// UTC times are converted to Thai time (+7).
import '../patch-2026-10-01/page.css';
import '../patch-2026-10-29/page.css';
import '../events-2026-10/page.css';
import '../patch-2026-11-12/page.css';
import './page.css';
import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import { CostumeCell } from '@/components/CostumeFit';
import NaviCopy from '@/components/NaviCopy';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

export const revalidate = 86400;

const PATH = '/news/patch-2026-12-03';
const PUBLISHED = '2026-12-03T09:00:00+07:00';
const MODIFIED = '2026-12-08T10:00:00+07:00';
// Snowy Gifts was announced to 24 Dec 23:59 UTC, then closed by the 24 Dec
// maintenance (Update Notice 238); Find the Santa's last day is 27 Dec UTC;
// White Festa runs to the 7 Jan 2027 maintenance (event notice 213; the
// hour is not announced, 08:00 is this season's usual start).
const LOGIN_ENDS = '2026-12-24T08:00:00+07:00';
const SANTA_ENDS = '2026-12-28T07:00:00+07:00';
const FESTA_ENDS = '2027-01-07T08:00:00+07:00';
const IMG = '/images/events/2026-12-03';

// Item icons are PNG for items imported from the client, GIF for older ones.
const ICON_DIR = path.join(process.cwd(), 'public', 'images', 'items');
// The bound Let It Snow (401156) has no icon file; the plain one's is the same hat.
const ICON_OF: Record<number, number> = { 401156: 31390 };
const ico = (raw: number) => {
  const id = ICON_OF[raw] ?? raw;
  return fs.existsSync(path.join(ICON_DIR, `${id}.png`)) ? `/images/items/${id}.png` : `/images/items/${id}.gif`;
};

const hasIco = (id: number) => ['png', 'gif'].some((e) => fs.existsSync(path.join(ICON_DIR, `${id}.${e}`)));

const Tag = () => <span className="unverified">จากไฟล์เกม</span>;

export const metadata: Metadata = {
  title: 'แพทช์ 3 ธ.ค. 2569 Ragnarok Zero — คริสต์มาส White Festa, Snowy Gifts, Find the Santa, คอสตูม KP Shop',
  description:
    'แพทช์ 3 ธันวาคม 2569 Ragnarok Zero Global: White Festa ที่ Aldebaran เควสหลัก รายวัน แลกการ์ดตัวอักษร ได้ Winter Snowflake และ Costume Let It Snow · Snowy Gifts รับถุงของขวัญจาก Ribello วันละครั้ง แลก Costume Snowman Hat · Find the Santa ทุกเสาร์อาทิตย์ · คอสตูมคริสต์มาส KP Shop 3–10 ธ.ค. · เวลาปิดปรับปรุง',
};

type Mat = { id?: number; name: string; qty: number };
const item = (m: Mat) => (
  <li key={m.name}>
    {m.id ? (
      <Link href={`/database/items/${m.id}`} className="evmat">
        <img src={ico(m.id)} alt="" width={24} height={24} loading="lazy" />
        <span>{m.name}</span>
        <b>×{m.qty}</b>
      </Link>
    ) : (
      <span className="evmat"><span>{m.name}</span><b>×{m.qty}</b></span>
    )}
  </li>
);

// Find the Santa, notice event 211: Saturday and Sunday 00:00-23:59 UTC.
const WEEKS: { n: number; days: string; thai: string; box: Mat[] }[] = [
  {
    n: 1, days: '5–6 ธ.ค.', thai: 'เสาร์ 5 ธ.ค. 07:00 – จันทร์ 7 ธ.ค. 06:59',
    box: [
      { id: 608, name: 'Yggdrasil Seed', qty: 10 },
      { id: 100080, name: 'Mixed Dish Lv.10', qty: 10 },
      { id: 23657, name: '[Event] Life Insurance', qty: 5 },
      { id: 105671, name: '[Event] Growth Elixir', qty: 5 },
    ],
  },
  {
    n: 2, days: '12–13 ธ.ค.', thai: 'เสาร์ 12 ธ.ค. 07:00 – จันทร์ 14 ธ.ค. 06:59',
    box: [
      { id: 23725, name: '[Event] Premium Course Meal', qty: 10 },
      { id: 23726, name: '[Event] Challenge Drink', qty: 10 },
      { id: 6316, name: '[Event] Token of Siegfried', qty: 5 },
      { id: 12497, name: '[Event] Bubble Gum', qty: 5 },
    ],
  },
  {
    n: 3, days: '19–20 ธ.ค.', thai: 'เสาร์ 19 ธ.ค. 07:00 – จันทร์ 21 ธ.ค. 06:59',
    box: [
      { id: 108446, name: '[Event] Unlimited Giant Fly Wing 1-Day Box', qty: 1 },
      { id: 23727, name: '[Event] Unlimited Drink', qty: 10 },
      { id: 107337, name: '[Event] Small Healing Potion', qty: 5 },
      { id: 107336, name: '[Event] Small Mana Potion', qty: 5 },
    ],
  },
  {
    n: 4, days: '26–27 ธ.ค.', thai: 'เสาร์ 26 ธ.ค. 07:00 – จันทร์ 28 ธ.ค. 06:59',
    box: [
      { id: 7228, name: 'Gold Bullion', qty: 1 },
      { id: 1003137, name: '[Event] HD Oridecon', qty: 1 },
      { id: 1003138, name: '[Event] HD Elunium', qty: 1 },
      { id: 12497, name: '[Event] Bubble Gum', qty: 5 },
      { id: 105671, name: '[Event] Growth Elixir', qty: 5 },
    ],
  },
];

// The gift bag's random pool, notice event 210. The notice's "Weight" is the
// item's carry weight, not a drop chance; no chances are announced.
// Two names differ from the client's item table; matched by the item text
// (same effect): Honey Herbal Tea = Herbal Honey Tea 12048,
// Lutie Lady's Pancake = Lutie's Cookie 12045 ("a sweet pancake ... the lady
// from Lutie").
const POOL: { id?: number; name: string; fx: string }[] = [
  { id: 539, name: 'Piece of Cake', fx: 'ฟื้น HP' },
  { id: 12048, name: 'Honey Herbal Tea', fx: 'INT +3' },
  { id: 12059, name: 'Lutie Cold Noodle', fx: 'AGI +4' },
  { id: 12062, name: 'Chocolate Mousse Cake', fx: 'DEX +2' },
  { id: 12045, name: "Lutie Lady's Pancake", fx: 'STR +5' },
  { id: 530, name: 'Candy Cane', fx: 'ฟื้น HP ~105' },
  { id: 662, name: 'Authoritative Badge', fx: 'วิ่งเร็วขึ้นช่วงสั้น' },
  { id: 529, name: 'Candy', fx: 'ฟื้น HP ~45' },
  { id: 23657, name: '[Event] Life Insurance', fx: 'ตายไม่เสีย EXP 30 นาที (ครั้งเดียว)' },
  { id: 23725, name: '[Event] Premium Course Meal', fx: 'All Stats +5 ATK/MATK +20 30 นาที' },
];

// KP Shop, special offer 212. `worn` is a still from the dress room: Winter Night
// Bells is an effect, so the costume sheets have no picture of it. Ancient Resonance
// is 31721 in iteminfo_enUS; the Thai client file calls it Resonate Taego.
const XMAS_COSTUMES: { id: number; name: string; slot: string; isNew: boolean; note?: string; worn?: string }[] = [
  { id: 31132, name: 'Christmas Wreath', slot: 'หมวกบน', isNew: true },
  { id: 20592, name: "Santa's Sack", slot: 'ผ้าคลุม', isNew: true, note: "ในไฟล์เกมชื่อ Santa's Pocket" },
  { id: 19697, name: 'Rudolph Santa Hat', slot: 'หมวกบน', isNew: true },
  { id: 410295, name: 'Winter Night Bells', slot: 'หมวกกลาง', isNew: true, worn: '/images/costume-worn/410295.webp' },
  { id: 31721, name: 'Ancient Resonance', slot: 'หมวกบน', isNew: false, note: 'ในไฟล์เกมภาษาไทยชื่อ Resonate Taego' },
  { id: 410198, name: 'Deviruchi Party', slot: 'หมวกกลาง', isNew: false },
  { id: 420222, name: 'Consecrate Fides Aureola', slot: 'หมวกล่าง', isNew: false },
  { id: 20344, name: 'Happy Balloon', slot: 'หมวกล่าง', isNew: false },
];

// White Festa, event notice 213.
const PROMOTERS: [string, string][] = [
  ['Prontera', 'prontera 164/173'],
  ['Payon', 'payon 192/99'],
  ['Alberta', 'alberta 125/73'],
  ['Geffen', 'geffen 129/57'],
  ['Morroc', 'morocc 168/87'],
  ['Eden Group', 'moc_para01 40/20'],
];
const FESTA_NPCS = [
  { img: 'winter', name: 'Winter', role: 'ผู้ดูแลเทศกาล · เควสหลัก 1', at: '174/164', w: 44 },
  { img: 'sparkle', name: 'Sparkle', role: 'เควสหลัก 2 · รายวัน 1', at: '159/127', w: 60 },
  { img: 'marin', name: 'Marin', role: 'Wondrous Snowflake Mage · รายวัน 2', at: '172/162', w: 66 },
  { img: 'cotty', name: 'Cotty', role: 'รายวัน 3', at: '124/238', w: 44 },
  { img: 'twinkle', name: 'Twinkle', role: 'รายวัน 4 · การ์ดตัวอักษร', at: '217/212', w: 40 },
  { img: 'card-machine', name: 'Card Exchange Machine', role: 'แลกการ์ดครบชุด', at: '169/178', w: 52 },
];
const DAILY = [
  { n: 1, title: 'Attention Needed', img: 'sparkle', w: 40, at: '159/127', what: 'ส่ง Sweet Potato ×3 และล่า Your Gift Box ×5 ตัว แล้วคุย Sparkle' },
  { n: 2, title: 'Make a Snowflake Bouquet', img: 'marin', w: 44, at: '172/162', what: 'ส่ง Magical Snowflake (ดรอปจาก Snow Pupil) กับ Carrot ×1 ให้ Marin · ประกาศเขียน ×5 แต่ไฟล์เกมเขียน ×10 เตรียมไป ×10', buff: true },
  { n: 3, title: 'Staying Warm This Winter', img: 'cotty', w: 32, at: '124/238', what: 'เก็บ Warm Cotton ×10 ให้ Cotty' },
  { n: 4, title: 'White Festa Card Exchange', img: 'twinkle', w: 30, at: '217/212', what: 'Twinkle ให้ 1 คำ: SNOW (4 ใบ) · WHITE (5) · FESTIVAL (8) · DECEMBER (8 ใช้ E 3 ใบ) หาการ์ดครบแล้วมาส่ง' },
];
const FESTA_POOL: { id: number; name: string; fx: string; costume?: boolean }[] = [
  { id: 31887, name: '[Costume] Pure Love Muffler', fx: 'คอสตูมหัวล่าง', costume: true },
  { id: 23549, name: 'Snow Cookie', fx: 'ฟื้น HP 5% · HIT +30 10 นาที' },
  { id: 23550, name: 'Winter Cookie', fx: 'ฟื้น HP 5% · ATK +4% 10 นาที' },
  { id: 23551, name: 'Festi Cookie', fx: 'ฟื้น HP 5% · ดีเลย์หลังตี −10% 10 นาที' },
  { id: 23552, name: 'Flora Cookie', fx: 'ฟื้น HP 5% · MATK +3% 10 นาที' },
  { id: 23548, name: 'Ice Candy', fx: 'ฟื้น HP 5% SP 5% · มีโอกาสแข็งตัวเอง' },
  { id: 107725, name: '[Event] Blue Potion 10 Box', fx: 'Blue Potion 10 ขวด' },
  { id: 23506, name: '20 White Potion (Bound) Box', fx: 'White Potion 20 ขวด' },
];

export default function Events202612() {
  const now = Date.now();
  const loginOver = now > Date.parse(LOGIN_ENDS);
  const santaOver = now > Date.parse(SANTA_ENDS);
  const festaOver = now > Date.parse(FESTA_ENDS);
  return (
    <main className="shell evpage ev12page" style={{ paddingBlock: 28 }}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'ข่าว', path: '/news' },
          { name: 'แพทช์ 3 ธ.ค.', path: PATH },
        ])}
      />
      <JsonLd
        data={articleJsonLd({ path: PATH, headline: String(metadata.title), description: String(metadata.description), datePublished: PUBLISHED, dateModified: MODIFIED })}
      />
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/">หน้าแรก</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <Link href="/news">ข่าว</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">แพทช์ 3 ธ.ค. · คริสต์มาส</span>
      </nav>

      {/* Falling snow over the page (owner, 3 Dec 2026: "make this page
          Christmas-themed"). Decoration only; hidden from screen readers and
          still when the reader asks for reduced motion. */}
      <div className="ev12-snow" aria-hidden="true" />

      <header className="evhero ev12-hero">
        <div className="ev12-lights" aria-hidden="true" />
        <div className="ev12-hero__cast" aria-hidden="true">
          <img src={`${IMG}/ribello.png`} alt="" width={64} />
          <img src={`${IMG}/santa.png`} alt="" width={88} />
        </div>
        <p className="evhero__kicker">❄ PATCH 3 ธ.ค. 2569 · MERRY CHRISTMAS ❄</p>
        <h1 className="pagehead__title ev12-title">White Festa · Snowy Gifts · Find the Santa</h1>
        <p className="evhero__date">
          {loginOver && santaOver && festaOver ? <span className="tag tag--unknown">จบแล้ว</span> : <span className="evhero__live">กำลังจัด</span>} 3 ธ.ค. หลังปิดปรับปรุง – 7 ม.ค. 2570
        </p>
        <ul className="evtiles">
          <li><a href="#snowy"><img src={`${IMG}/ribello.png`} alt="" width={30} /><span>Snowy Gifts</span><small>จบแล้ว 24 ธ.ค.</small></a></li>
          <li><a href="#santa"><img src={`${IMG}/santa.png`} alt="" width={36} /><span>Find the Santa</span><small>{santaOver ? 'จบแล้ว · 4 รอบถึง 28 ธ.ค.' : 'เสาร์+อาทิตย์ 4 รอบ · ถึง 28 ธ.ค.'}</small></a></li>
          <li><a href="#white-festa"><img src={`${IMG}/sparkle.png`} alt="" width={36} /><span>White Festa</span><small>เควสที่ Aldebaran · ถึง 7 ม.ค.</small></a></li>
          <li><a href="#xmas-costumes"><img src={ico(19697)} alt="" width={30} /><span>คอสตูมคริสต์มาส</span><small>KP Shop กลับมาขายถึง 31 ธ.ค.</small></a></li>
          <li><a href="#maint"><span style={{ gridRow: '1 / 3', justifySelf: 'center', fontSize: 28 }}>⏱</span><span>ปิดปรับปรุง</span><small>เริ่ม 08:00 น. · KP ลด 10% รอบ 2 จบ</small></a></li>
        </ul>
        <p className="muted evhero__src">
          วัน รางวัล และราคาแลกจากประกาศทางการ · ขั้นตอนเควสและพิกัดตัวร้ายจากไฟล์เกม ยังไม่ได้ลองในเกม · รหัสไอเทม ไอคอน และรูป NPC จากไฟล์เกม 3 ธ.ค.
        </p>
      </header>

      {/* ---------------- Snowy Gifts ---------------- */}
      <section id="snowy" className="evsec evsec--cyan">
        <p className="evsec__tag">EVENT 01 · LOGIN</p>
        <h2 className="evsec__title">Snowy Gifts Login Event</h2>
        <p className="evsec__lead">
          คุยกับ <b>Ribello</b> วันละครั้ง รับ <b>[Event] Snowy Gift Bag</b> เปิดถุงได้ Token กับของสุ่ม เก็บ Token ไปแลก <b>Costume Snowman Hat</b> ·
          {' '}{loginOver ? <span className="tag tag--unknown">จบแล้ว</span> : null} 3 ธ.ค. หลังปิดปรับปรุง – ก่อนปิดปรับปรุง 24 ธ.ค.
        </p>
        <div className="evnpcs">
          <figure className="evnpc">
            <span className="evnpc__art"><img src={`${IMG}/ribello.png`} alt="Ribello" width={56} loading="lazy" /></span>
            <figcaption>
              <strong>Ribello · Prontera</strong>
              <NaviCopy cmd="/navi prontera 146/86" />
            </figcaption>
          </figure>
          <figure className="evnpc">
            <span className="evnpc__art"><img src={`${IMG}/ribello.png`} alt="Ribello" width={56} loading="lazy" /></span>
            <figcaption>
              <strong>Ribello · Lutie (เริ่ม 10 ธ.ค.)</strong>
              <NaviCopy cmd="/navi xmas 146/134" />
            </figcaption>
          </figure>
        </div>

        <h3 className="evh">วิธีรับ</h3>
        <ol className="evsteps">
          <li>คุย <b>Ribello</b> ที่ Prontera <NaviCopy cmd="/navi prontera 146/86" /> (ตัวที่ Lutie <NaviCopy cmd="/navi xmas 146/134" /> เริ่ม 10 ธ.ค.)</li>
          <li>เลือก <b>&ldquo;I&apos;d like a gift!&rdquo;</b> รับ <Link href="/database/items/108658">[Event] Snowy Gift Bag</Link> ×1 · <b>วันละครั้ง</b> รีเซ็ต 11:00 น. <Tag /></li>
          <li>เปิดถุง ได้ <Link href="/database/items/1003380">[Event] Snowy Gift Token</Link> ×1 แน่นอน กับของสุ่มอีก 1 ชิ้นจากรายการข้างล่าง</li>
          <li>Token ครบแล้ว กลับไปคุย Ribello เลือก <b>&ldquo;I&apos;d like to exchange tokens.&rdquo;</b> เปิดร้านแลก</li>
        </ol>

        <h3 className="evh">แลก Token ที่ Ribello</h3>
        <div className="ev12-shop">
          <Link href="/database/costumes/20231" className="ev12-hat">
            <img src={ico(20231)} alt="" width={32} height={32} loading="lazy" />
            <span><b>Costume Snowman Hat</b><small>คอสตูมหัวบน · Lv 1 · ทุกอาชีพ</small></span>
            <em>15 Token</em>
          </Link>
          <Link href="/database/items/107723">
            <img src={ico(107725)} alt="" width={28} height={28} loading="lazy" />
            <span><b>[Event] Yellow Potion 20ea Box</b><small>Yellow Potion 20 ขวด</small></span>
            <em>2 Token</em>
          </Link>
          <Link href="/database/items/107725">
            <img src={ico(107725)} alt="" width={28} height={28} loading="lazy" />
            <span><b>[Event] Blue Potion 10ea Box</b><small>Blue Potion 10 ขวด</small></span>
            <em>2 Token</em>
          </Link>
        </div>
        <div className="evreward">
          <span className="evreward__tag">TIP</span>{' '}
          ได้ Token วันละ 1 · หมวกใช้ 15 Token ต้องรับถุงอย่างน้อย 15 วันจากช่วง 3–24 ธ.ค. (UTC) · พลาดได้ไม่เกิน 7 วัน
        </div>
        <p className="evnote">
          ลิงก์หมวกไปที่ Costume Snowman Hat #20231 ที่ไอคอนตรงกับรูปในประกาศ (ในเกมมีหมวกชื่อนี้อีกแบบ) <Tag />
        </p>

        <h3 className="evh">ของสุ่มในถุง (นอกจาก Token)</h3>
        <ul className="ev12-pool">
          {POOL.map((p) => (
            <li key={p.name}>
              {p.id ? (
                <Link href={`/database/items/${p.id}`}>
                  <img src={ico(p.id)} alt="" width={24} height={24} loading="lazy" />
                  <span><b>{p.name}</b> <small>{p.fx}</small></span>
                </Link>
              ) : (
                <span className="ev12-plain"><span><b>{p.name}</b> <small>{p.fx}</small></span></span>
              )}
            </li>
          ))}
        </ul>
        <p className="evnote">
          ประกาศไม่บอกโอกาสออกของแต่ละชิ้น · ชื่อในเกมต่างจากประกาศ 2 ชิ้น: Honey Herbal Tea = Herbal Honey Tea · Lutie Lady&apos;s Pancake = Lutie&apos;s Cookie (คำอธิบายและค่าตรงกัน) <Tag />
        </p>
      </section>

      {/* After the first event, not under the header, where it would share the
          first screen with the top slot. */}
      <AdSlot slot="bonus" />

      {/* ---------------- Find the Santa ---------------- */}
      <section id="santa" className="evsec evsec--pink">
        <p className="evsec__tag">EVENT 02 · WEEKEND</p>
        <h2 className="evsec__title">Find the Santa!</h2>
        <p className="evsec__lead">
          Santa ซ่อนตัวอยู่<b>ในเมือง</b>สักแห่งใน Midgard หาให้เจอแล้วคุยด้วย<b>ทั้งวันเสาร์และวันอาทิตย์ของสัปดาห์เดียวกัน</b> รับกล่องรางวัลของสัปดาห์นั้น ·
          {' '}{santaOver ? <span className="tag tag--unknown">จบแล้ว</span> : null} 4 สัปดาห์ 5–27 ธ.ค.
        </p>
        <div className="evnpcs">
          <figure className="evnpc">
            <span className="evnpc__art"><img src={`${IMG}/santa.png`} alt="Santa" width={64} loading="lazy" /></span>
            <figcaption>
              <strong>Santa</strong>
              <span className="muted" style={{ fontSize: 13 }}>อยู่ในเมืองเท่านั้น · ประกาศไม่บอกพิกัด</span>
            </figcaption>
          </figure>
        </div>

        <h3 className="evh">วันที่ต้องหา (เวลาไทย)</h3>
        <ol className="evsteps">
          <li>แต่ละรอบเริ่ม<b>เสาร์ 07:00 น. ถึงจันทร์ 06:59 น.</b> (ประกาศเขียน 00:00–23:59 UTC ของวันเสาร์และอาทิตย์)</li>
          <li>ต้องเจอ Santa <b>ทั้งวันเสาร์และวันอาทิตย์</b> ในรอบเดียวกัน เจอวันเดียว หรือเจอคนละสัปดาห์ ไม่ได้รางวัล</li>
          <li>วันเสาร์ (UTC) = เสาร์ 07:00 ถึงอาทิตย์ 06:59 น. เวลาไทย · วันอาทิตย์ (UTC) = อาทิตย์ 07:00 ถึงจันทร์ 06:59 น. · เจอครบสองช่วงนี้</li>
        </ol>

        <div className="ev12-weeks">
          {WEEKS.map((w) => (
            <div key={w.n} className="ev12-week">
              <p className="ev12-week__hd"><b>WEEK {w.n} · {w.days}</b><span>{w.thai}</span></p>
              <ul className="evmats">{w.box.map(item)}</ul>
            </div>
          ))}
        </div>
        <p className="evnote">
          รูป Santa จากไฟล์เกม (สไปรต์ Santa ของ NPC) <Tag /> · ในเกมอาจแต่งตัวต่างจากรูปนี้
        </p>
      </section>

      {/* ---------------- White Festa ---------------- */}
      <section id="white-festa" className="evsec evsec--yellow">
        <p className="evsec__tag">EVENT 03 · ALDEBARAN</p>
        <h2 className="evsec__title">White Festa 2026</h2>
        <p className="evsec__lead">
          เทศกาลหิมะที่ Aldebaran: ทำเควสหลัก 2 อันครั้งเดียว แล้วทำเควสรายวัน 4 อันเก็บ <b>White Festa Gift Box</b> เปิดสุ่มของ ·
          ได้ <b>Winter Snowflake</b> (ดาเมจใส่มอนทุกคลาส +10% EXP +10%) กับ <b>Costume Let It Snow</b> ·
          {' '}{festaOver ? <span className="tag tag--unknown">จบแล้ว</span> : null} 3 ธ.ค. หลังปิดปรับปรุง – ก่อนปิดปรับปรุง 7 ม.ค. 2570
        </p>

        <h3 className="evh">ไป Aldebaran ฟรี: คุย White Festa Promoter (ตุ๊กตาหิมะ)</h3>
        <div className="ev12-promoters">
          {PROMOTERS.map(([town, navi]) => (
            <span key={navi}><b>{town}</b> <NaviCopy cmd={`/navi ${navi}`} /></span>
          ))}
        </div>

        <div className="evnpcs" style={{ marginTop: 14 }}>
          {FESTA_NPCS.map((n) => (
            <figure key={n.img} className="evnpc">
              <span className="evnpc__art"><img src={`${IMG}/${n.img}.png`} alt={n.name} width={n.w} loading="lazy" /></span>
              <figcaption>
                <strong>{n.name}</strong>
                <span className="muted" style={{ fontSize: 12.5 }}>{n.role}</span>
                <NaviCopy cmd={`/navi aldebaran ${n.at}`} />
              </figcaption>
            </figure>
          ))}
        </div>

        <h3 className="evh">เควสหลัก (ทำครั้งเดียว ตามลำดับ)</h3>
        <h4 className="ev12-q">1 · Make a Snowflake Bouquet <Tag /></h4>
        <ol className="evsteps">
          <li>คุย <b>Winter</b> <NaviCopy cmd="/navi aldebaran 174/164" /> รับเควส</li>
          <li>
            ล่า <b>Snow Pupil</b> เก็บให้ครบ
            <ul className="evmats">{[{ id: 25425, name: 'Magical Snowflake', qty: 10 }].map(item)}</ul>
          </li>
          <li>
            กลับไปส่ง <b>Winter</b> <NaviCopy cmd="/navi aldebaran 174/164" /> จบเควส รับรางวัล
            <ul className="evmats">{[
              { id: 108632, name: 'White Festa Gift Box', qty: 10 },
              { id: 1270114, name: 'Winter Snowflake', qty: 1 },
            ].map(item)}</ul>
            <span className="evsmall">+ เลือกบัฟตุ๊กตาหิมะ 1 แบบ (10 นาที ดูตารางข้างล่าง)</span>
          </li>
        </ol>
        <h4 className="ev12-q">2 · Time, Please Stop <Tag /></h4>
        <ol className="evsteps">
          <li>ไปแถวหอนาฬิกา คุยกับคนที่มางาน <NaviCopy cmd="/navi aldebaran 162/127" /> แล้วคุย <b>Sparkle</b> ที่กำลังร้องไห้ <NaviCopy cmd="/navi aldebaran 159/127" /></li>
          <li>
            หาของมาส่ง Sparkle (การ์ด L O V E อย่างละ 1 ใบ)
            <ul className="evmats">{[
              { id: 516, name: 'Sweet Potato', qty: 3 },
              { id: 519, name: 'Milk', qty: 3 },
              { id: 7465, name: 'White Festa Card L', qty: 1 },
              { id: 7467, name: 'White Festa Card O', qty: 1 },
              { id: 6018, name: 'White Festa Card V', qty: 1 },
              { id: 7462, name: 'White Festa Card E', qty: 1 },
            ].map(item)}</ul>
          </li>
          <li>เอาขนมไปให้<b>ตัวร้าย 1</b> <NaviCopy cmd="/navi aldebaran 242/118" /></li>
          <li><b>ตัวร้าย 2</b> <NaviCopy cmd="/navi aldebaran 36/78" /></li>
          <li><b>ตัวร้าย 3</b> <NaviCopy cmd="/navi aldebaran 139/180" /></li>
          <li>
            กลับหอนาฬิกา หยุดแผนของหัวหน้าตัวร้าย <NaviCopy cmd="/navi aldebaran 159/127" /> จบเควส รับรางวัล
            <ul className="evmats">{[
              { id: 108632, name: 'White Festa Gift Box', qty: 10 },
              { id: 401156, name: 'Costume Let It Snow', qty: 1 },
            ].map(item)}</ul>
          </li>
        </ol>
        <div className="evreward">
          <span className="evreward__tag">เตรียมก่อน</span>{' '}
          Sweet Potato ดรอปจาก <Link href="/database/monsters/1010">Willow</Link> (10%) ·
          Milk จาก <Link href="/database/monsters/1049">Picky</Link> (10%) ·
          Carrot จาก <Link href="/database/monsters/1063">Lunatic</Link> (30%) ·
          การ์ดตัวอักษรจาก Festa Card Envelope (ล่า Your Gift Box) หรือแลกกับผู้เล่นอื่น
        </div>
        <div className="evbuff">
          <p className="evbuff__hd"><span>ITEM</span>Winter Snowflake</p>
          <ul>
            <li>ดาเมจกายภาพและเวทใส่มอนทุกคลาส +10%</li>
            <li>EXP จากมอน +10%</li>
          </ul>
          <p className="evsmall" style={{ marginTop: 6 }}>อุปกรณ์อีเวนต์ ใส่ช่องอาวุธ (ไม่มีภาพบนตัว) · Lv 1 ทุกอาชีพ · หายเมื่ออีเวนต์จบ</p>
        </div>

        <h3 className="evh">เควสรายวัน (รีเซ็ต 11:00 น. เวลาไทย)</h3>
        <div className="ev12-daily">
          {DAILY.map((d) => (
            <div key={d.n} className="ev12-daily__it">
              <img src={`${IMG}/${d.img}.png`} alt="" width={d.w} loading="lazy" />
              <div>
                <b>{d.n}. {d.title}</b>
                <p className="evsmall">{d.what}</p>
                <NaviCopy cmd={`/navi aldebaran ${d.at}`} />
              </div>
              <span className="ev12-daily__get">Gift Box ×5{d.buff ? ' + บัฟ' : ''}</span>
            </div>
          ))}
        </div>
        <p className="evnote">
          รายวันเปิดหลังทำเควสหลัก (ข้อ 1 ปลดหลัง Time, Please Stop · ข้อ 2–4 ปลดหลัง Make a Snowflake Bouquet) ·
          จำนวนของและคำของ Twinkle อ่านจากไฟล์เกม <Tag /> · แมพที่ Snow Pupil กับ Your Gift Box เกิด: — ·
          Warm Cotton ดรอปจาก Sasquatch, Marin, Lunatic, Raggler, Skeleton ·
          การ์ดตัวอักษร: ล่า <b>Your Gift Box</b> ที่โผล่ตามแมพสนาม ได้ <Link href="/database/items/23554">Festa Card Envelope</Link> เปิดได้ White Festa Card สุ่มตัวอักษร · <b>แลกการ์ดกับผู้เล่นอื่นได้</b>
        </p>

        <h3 className="evh">Card Exchange Machine</h3>
        <div className="evreward">
          <span className="evreward__tag">EXCHANGE</span>{' '}
          ตัวอักษรครบชุด แลกที่ <NaviCopy cmd="/navi aldebaran 169/178" /> ได้ <Link href="/database/items/108632">White Festa Gift Box</Link> ×10 · แลกได้เฉพาะช่วงอีเวนต์
        </div>

        <h3 className="evh">บัฟตุ๊กตาหิมะ (เลือก 1 · 10 นาที)</h3>
        <div className="ev12-buffs">
          <div className="ev12-buff ev12-buff--y"><b>เหลือง</b><span>ฟื้น HP 5% · HIT +30</span></div>
          <div className="ev12-buff ev12-buff--r"><b>แดง</b><span>ฟื้น HP 5% · ดีเลย์หลังตี −10%</span></div>
          <div className="ev12-buff ev12-buff--b"><b>ฟ้า</b><span>Max HP +5% · ATK +4%</span></div>
          <div className="ev12-buff ev12-buff--g"><b>เขียว</b><span>Max HP +5% · MATK +3%</span></div>
        </div>

        <h3 className="evh">เปิด White Festa Gift Box ได้ 1 อย่างสุ่ม</h3>
        <ul className="ev12-pool">
          {FESTA_POOL.map((p) => (
            <li key={p.name}>
              <Link href={p.costume ? `/database/costumes/${p.id}` : `/database/items/${p.id}`}>
                {hasIco(p.id) && <img src={ico(p.id)} alt="" width={24} height={24} loading="lazy" />}
                <span><b>{p.name}</b> <small>{p.fx}</small></span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="evnote">
          กล่อง คุกกี้ Ice Candy และ Winter Snowflake หายเมื่ออีเวนต์จบ · ประกาศไม่บอกโอกาสออกของแต่ละชิ้น
        </p>
      </section>

      {/* ---------------- Kafra Shop ---------------- */}
      <section id="xmas-costumes" className="evsec evsec--pink">
        <p className="evsec__tag">KP SHOP · 3–10 ธ.ค. · กลับมาขายถึง 31 ธ.ค.</p>
        <h2 className="evsec__title">คอสตูมคริสต์มาส</h2>
        <div className="card">
          <p style={{ margin: 0, lineHeight: 1.65 }}>
            รอบแรก <b>3 – 10 ธ.ค.</b> (UTC) · รอบสอง <b>24 – 31 ธ.ค.</b> · ใหม่ 4 ชิ้น กับของเก่ากลับมาอีก 4 ชิ้น:
          </p>
          <ul className="ev12-cos">
            {XMAS_COSTUMES.map((c) => {
              const body = (
                <>
                  <span className="ev12-cos__stage">
                    {c.worn ? <img src={c.worn} alt="ตัวอย่างตอนใส่" width={148} height={157} loading="lazy" /> : <CostumeCell id={c.id} scale={2} box={150} />}
                  </span>
                  <span className="ev12-cos__body">
                    {hasIco(c.id) && <img src={ico(c.id)} alt="" width={28} height={28} loading="lazy" />}
                    <span>
                      <b>{c.name}</b>
                      <small>{c.slot} · <em data-new={c.isNew ? '' : undefined}>{c.isNew ? 'ใหม่' : 'กลับมา'}</em></small>
                      {c.note && <small>{c.note}</small>}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={c.name}>
                  <Link href={`/database/costumes/${c.id}`}>{body}</Link>
                </li>
              );
            })}
          </ul>
          <p style={{ marginTop: 10, lineHeight: 1.65 }}>
            <b>เซิร์ฟ SEA</b>: ขายเป็น <Link href="/database/items/108782" className="ev12-inl"><img src={ico(108782)} alt="" width={24} height={24} loading="lazy" /><b>Christmas Scroll</b></Link> สุ่ม ได้คอสตูม 8 ชิ้นนี้ หรือของปลอบใจ (Giant Fly Wing 100ea Box, Special Buff Selection Box,
            Small Mana Potion ×2, Bubble Gum ×2, Token of Siegfried, Small Healing Potion ×3, Life Insurance) ไม่การันตีชิ้นที่อยากได้ ·
            <b> เซิร์ฟ EU</b>: กล่องเลือกเอง <Link href="/database/items/201301" className="ev12-inl"><img src={ico(201301)} alt="" width={24} height={24} loading="lazy" />Premium Christmas Costume Box</Link> (Christmas Wreath, Santa&apos;s Sack, Ancient Resonance, Deviruchi Party)
            กับ <Link href="/database/items/201300" className="ev12-inl"><img src={ico(201300)} alt="" width={24} height={24} loading="lazy" />Special Christmas Costume Box</Link> (Rudolph Santa Hat, Winter Night Bells, Consecrate Fides Aureola, Happy Balloon)
          </p>
          <p className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>
            ใบละ 350 KP · กล่อง 10 ใบ 3,500 KP · เกมไม่บอกอัตราสุ่ม · ประกาศ SEA เขียนหัวรายการว่า &ldquo;Cosmic Scroll Contents&rdquo; แต่เป็นรายการของ Christmas Scroll
          </p>
        </div>
      </section>

      {/* ---------------- Maintenance ---------------- */}
      <section id="maint" className="evsec evsec--cyan">
        <p className="evsec__tag">MAINTENANCE</p>
        <h2 className="evsec__title">ปิดปรับปรุง 3 ธ.ค. (เวลาไทย)</h2>
        <div className="card card--yellow">
          <table className="stat-table ct-times">
            <tbody>
              <tr><td>วันที่</td><td className="num">พฤหัส 3 ธ.ค. 2569</td></tr>
              <tr><td>เริ่มปิด</td><td className="num">08:00 น. (01:00 UTC)</td></tr>
              <tr><td>เปิดเซิร์ฟ</td><td className="num">13:00 น. (06:00 UTC) · ปิด 5 ชั่วโมง</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>
            เวลาเปิดจากประกาศปิดปรับปรุงเสร็จใน Discord ทางการ (3 ธ.ค. 13:05 น.) ·
            ของใน Kafra Shop บางชิ้นอาจหมดรอบหลังปิดปรับปรุง ดูวันหมดเขตในร้าน
          </p>
        </div>
        <h3 className="evh">จบรอบนี้</h3>
        <div className="card">
          <h3 className="pxh" style={{ marginTop: 0 }}>ส่วนลด KP Shop 10% รอบ 2</h3>
          <p style={{ margin: 0, lineHeight: 1.65 }}>
            ส่วนลดทั้งร้านของ Black Friday รอบ 2 (26 พ.ย. – 3 ธ.ค.) จบช่วงปิดปรับปรุงนี้ ·{' '}
            <Link href="/news/patch-2026-11-26#shop">รายละเอียดรอบ 2</Link>
          </p>
        </div>
        <h3 className="evh" id="ongoing">ที่ยังเล่นได้ต่อ</h3>
        <Link href="/news/patch-2026-11-26#hard-choice" className="pevents">
          <span className="pevents__tag">จบ 10 ธ.ค.</span>
          <span className="pevents__body">
            <strong>A Hard Choice · Bug Extermination</strong>
            <small>เลือกข้าง Guard Ars หรือ Old Woman Enko แลกคอสตูม · เควส Guillon ได้ Jasper Crest · คอสตูม Cosmic</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        <p className="muted" style={{ marginTop: 10, fontSize: 13.5 }}>
          MVP Raid Maya และ Phreeoni ที่เปิดเมื่อ 26 พ.ย. ดูได้ที่ <Link href="/news/patch-2026-11-26">แพทช์ 26 พ.ย.</Link>
        </p>
      </section>

      <p className="source-note" style={{ marginTop: 20 }}>
        <strong>ที่มา:</strong> ประกาศทางการบน roz.mygnjoy.com &ldquo;Snowy Gifts Login Event&rdquo; &ldquo;Find the Santa!&rdquo; และ &ldquo;White Festa 2026&rdquo; (3 ธ.ค. 2569) ·
        ประกาศ &ldquo;Christmas Costume Collection&rdquo; (3 ธ.ค. 2569) · ประกาศ Discord ปิดปรับปรุง 3 ธ.ค. (1 ธ.ค. 2569) และประกาศแจ้งเตือน (2 ธ.ค. 2569) · รหัสไอเทม ไอคอน และรูป NPC จากไฟล์เกมที่อัปเดต 3 ธ.ค. · หน้านี้เป็นสรุปแปล ไม่ใช่ประกาศทางการ
      </p>
    </main>
  );
}
