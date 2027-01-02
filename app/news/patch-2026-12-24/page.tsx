// app/news/patch-2026-12-24/page.tsx
//
// The 24 Dec 2026 update. First written on 23 Dec from the Discord reminder,
// which had names only; rewritten on 24 Dec from the notices on
// roz.mygnjoy.com: Update Notice 238 (ten pictures), events 234 (Year End
// Rush), 235 (Christmas Special: Make A Tree, Let It Snow), 236 (A Song of
// Ice and Wind), 240 (Reset Cat), offer 237 (Wonder costumes), and the Discord
// "maintenance has begun" post for the hours.
//
// The Thai versions (/th/news/...) were read the same day; item and NPC names
// follow them, since they match the game's own. Where notices disagree the
// page says so: which towns Not a Cat visits, the level 3 weapon ticket, and
// Reset Cat (its event page says skills only; the summary and the event's own
// banner say stats and skills).
// From the patched client (snapshot 24 Dec 2026), marked <FromFile /> where a
// reader sees it: NPC pictures, item ids, the hunt before the choice and the
// 20 Footskins (quests 1300046, 1300051), reward box contents (106110-106114),
// the potion/gemstone pack sizes. UTC is converted to Thai (+7).
// Wonder Scroll prices, sale end and contents: owner's in-game screenshots, 24
// Dec 2026. The game shows no odds.
import '../patch-2026-10-01/page.css';
import '../events-2026-10/page.css';
import '../patch-2026-10-29/page.css';
import '../patch-2026-12-10/page.css';
import './page.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import NaviCopy from '@/components/NaviCopy';
import { CostumeCell } from '@/components/CostumeFit';
import { costumeFit } from '@/lib/costume-fit';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

const PATH = '/news/patch-2026-12-24';
const PUBLISHED = '2026-12-23T20:00:00+07:00';
const MODIFIED = '2026-12-24T16:00:00+07:00';
const NPC_IMG = '/images/events/2026-12-24';

// The event tags follow the clock.
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'แพทช์ 24 ธ.ค. 2569 Ragnarok Zero — Let It Snow, Make A Tree, Year End Rush, MVP Hatii กับ Stormy Knight',
  description:
    'Ragnarok Zero Global อัปเดต 24 ธันวาคม 2569: วิธีเล่น Let It Snow (25 ธ.ค. วันเดียว) และ Make A Tree · Year End Rush ปลดล็อกคอสตูม 4 ชิ้น · A Song of Ice and Wind ที่ Lutie · Reset Cat ที่ Payon · MVP ใหม่ Hatii, Stormy Knight · Memorial Dungeon Undersea 2F เลเวล 80 พร้อมพิกัด /navi',
};

// Starts and ends, Thai time. "Before maintenance on 7 Jan" has no hour in
// the notice; 08:00 is this season's usual start.
const TREE_ENDS = '2026-12-26T07:00:00+07:00';
const SNOW_STARTS = '2026-12-25T07:00:00+07:00';
const SNOW_ENDS = '2026-12-26T07:00:00+07:00';
// Extended on 31 Dec (notice 243): Overdrive 1 Jan 07:00 – 4 Jan 06:59 Thai.
const RUSH_ENDS = '2027-01-04T07:00:00+07:00';
const OVERDRIVE_START = '2027-01-01T07:00:00+07:00';
const CODES_END = '2027-01-01T07:00:00+07:00';
const CAT_ENDS = '2026-12-29T07:00:00+07:00';
const SONG_ENDS = '2027-01-07T08:00:00+07:00';

type Mat = { name: string; id?: number; ext?: 'png' | 'gif'; qty?: string };

function Mats({ items }: { items: Mat[] }) {
  return (
    <ul className="evmats">
      {items.map((m) => {
        const body = (
          <>
            {m.ext && <img src={`/images/items/${m.id}.${m.ext}`} alt="" width={24} height={24} loading="lazy" />}
            <span>{m.name}</span>
            {m.qty && <b>{m.qty}</b>}
          </>
        );
        return (
          <li key={m.name}>
            {m.id ? <Link href={`/database/items/${m.id}`} className="evmat">{body}</Link> : <span className="evmat">{body}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function FromFile() {
  return <span className="x24-file">จากไฟล์เกม ยังไม่ได้เช็กในเกม</span>;
}

/** The quest window's own text (OngoingQuestInfoList; Thai, English and Korean
 *  agree), which is what a player sees after taking the quest. */
function FromQuest() {
  return <span className="x24-file">ตามข้อความเควสในเกม</span>;
}

// fit: draw this id's try-on picture, for a costume with no item page yet.
type Costume = { name: string; id?: number; fit?: number; icon?: string; ext?: 'png' | 'gif'; tag?: string; slot?: string };

/** Costumes on a Novice, from the pre-drawn sheets; the name links to the item. */
function Costumes({ items }: { items: Costume[] }) {
  return (
    <ul className="x24-cos">
      {items.map((c) => {
        const fit = c.id ?? c.fit;
        const body = (
          <>
            {c.tag && <span className="x24-cos__tag">{c.tag}</span>}
            <span className="x24-cos__stage">
              {fit && costumeFit(fit)
                ? <CostumeCell id={fit} scale={2} box={150} />
                : <span className="x24-cos__none">ยังไม่มีภาพตอนใส่</span>}
            </span>
            <span className="x24-cos__name">
              {c.icon && <img src={c.icon} alt="" width={24} height={24} loading="lazy" />}
              {c.ext && <img src={`/images/items/${c.id}.${c.ext}`} alt="" width={24} height={24} loading="lazy" />}
              {c.name.replace('Costume ', '')}
            </span>
            {c.slot && <small>{c.slot}</small>}
          </>
        );
        return (
          <li key={c.name}>
            {c.id ? <Link href={`/database/items/${c.id}`} className="x24-cos__card">{body}</Link> : <span className="x24-cos__card">{body}</span>}
          </li>
        );
      })}
    </ul>
  );
}

const HEAL = { name: '[Event] Small Healing Potion', id: 107337, ext: 'png' } as const;
const MANA = { name: '[Event] Small Mana Potion', id: 107336, ext: 'gif' } as const;
const ELIXIR = { name: '[Event] Growth Elixir', id: 105671, ext: 'gif' } as const;
const MEAL = { name: '[Event] Premium Course Meal', id: 23725, ext: 'gif' } as const;

const TREES = [
  { city: 'Prontera', navi: '/navi prontera 156/195' },
  { city: 'Alberta', navi: '/navi alberta 114/140' },
  { city: 'Geffen', navi: '/navi geffen 119/56' },
  { city: 'Izlude', navi: '/navi izlude 126/160' },
];

const TREE_GIFTS: { goal: string; name: string; id: number; items: Mat[] }[] = [
  { goal: '10,000 ชิ้น', name: '[Event] Christmas Eve Gift', id: 108914, items: [{ ...HEAL, qty: '×20' }, { ...MANA, qty: '×10' }, { ...ELIXIR, qty: '×5' }] },
  { goal: '20,000 ชิ้น', name: '[Event] Christmas Gift', id: 108915, items: [{ ...HEAL, qty: '×20' }, { ...MANA, qty: '×10' }, { ...MEAL, qty: '×10' }, { ...ELIXIR, qty: '×5' }] },
  { goal: '30,000 ชิ้น', name: '[Event] White Christmas Gift', id: 108916, items: [{ name: 'Costume Angeling Knitted Cap', id: 20436, ext: 'png', qty: '×1' }, { ...HEAL, qty: '×30' }, { ...MANA, qty: '×20' }, { ...MEAL, qty: '×20' }, { ...ELIXIR, qty: '×5' }] },
];

const HELPERS = [
  { name: 'Santa Poring', img: 'santa-poring', city: 'Prontera', navi: '/navi prontera 166/210' },
  { name: 'Santa Lunatic', img: 'santa-lunatic', city: 'Alberta', navi: '/navi alberta 114/140' },
  { name: 'Orc Santa', img: 'orc-santa', city: 'Geffen', navi: '/navi geffen 119/39' },
  { name: 'Christmas Jakk', img: 'christmas-jakk', city: 'Izlude', navi: '/navi izlude 126/160' },
  { name: 'Christmas Goblin', img: 'christmas-goblin', city: 'Aldebaran', navi: '/navi aldebaran 75/189' },
];

const POUCH: Mat[] = [
  { ...MEAL, qty: '×5' },
  { name: '[Event] Unlimited Drink', id: 23727, ext: 'gif', qty: '×5' },
  { name: '[Event] Challenger Drink', id: 23726, ext: 'gif', qty: '×5' },
  { name: "[Event] Ale's Blessing", id: 23729, ext: 'gif', qty: '×5' },
  { name: "[Event] Mimir's Well", id: 23732, ext: 'gif', qty: '×5' },
  { name: '[Event] Bubble Gum', id: 12497, ext: 'gif', qty: '×5' },
  { name: '[Event] Agi Up Potion', id: 107720, ext: 'png', qty: '×5' },
  { name: '[Event] Life Insurance', id: 23657, ext: 'gif', qty: '×5' },
  { name: '[Event] 10 Dishes Lv.10 Box', id: 108681, ext: 'png', qty: '×1' },
  { ...ELIXIR, qty: '×2' },
];

const RUSH_COSTUMES: Costume[] = [
  { tag: 'ครบ 1 เป้า', name: 'Costume Flapping Angeling', fit: 31090, icon: '/images/events/2026-12-24/flapping-angeling.png' },
  { tag: 'ครบ 3 เป้า', name: 'Costume Elven Ears', id: 19551, ext: 'gif' },
  { tag: 'ครบ 5 เป้า', name: 'Costume Protect Cloth', id: 31625, ext: 'gif' },
  { tag: 'ครบ 10 เป้า', name: 'Costume Archangel Wing', id: 20765, ext: 'gif' },
];

const RUSH_GOALS: { group: string; rows: [string, string][] }[] = [
  {
    group: 'ล่ามอนและ MVP',
    rows: [
      ['ฆ่ามอน 50,000,000 ตัว', 'Death Penalty −50%'],
      ['ฆ่ามอน 100,000,000 ตัว', 'EXP x2 และดรอป +50%'],
      ['ฆ่า MVP 500 ตัว', 'Death Penalty −50%'],
      ['ฆ่า MVP 1,000 ตัว', 'EXP x2 และดรอป +50%'],
    ],
  },
  {
    group: 'ตีบวก',
    rows: [
      ['ตีบวกชุดเกราะ 50,000 ชิ้น', 'Armor +6 Refinement Guarantee Ticket'],
      ['ตีบวกชุดเกราะ 100,000 ชิ้น', 'Zeny BSP Event 2 สัปดาห์'],
      ['ตีบวกอาวุธเลเวล 3 10,000 ชิ้น', 'Weapon +6 Refinement Guarantee Ticket *'],
      ['ตีบวกอาวุธเลเวล 3 20,000 ชิ้น', 'Zeny BSP Event 2 สัปดาห์'],
    ],
  },
  {
    group: 'ใช้ KP',
    rows: [
      ['ใช้รวม 50,000,000 KP', '[Event] Account Drop Rate Buff 7 วัน'],
      ['ใช้รวม 100,000,000 KP', '[Event] Account EXP Buff 7 วัน'],
    ],
  },
];

const MVPS = [
  { id: 1251, name: 'Stormy Knight', where: 'Toy Factory 2F', navi: '/navi xmas_dun02 145/133', tip: 'ลม 4 · ตีด้วยธาตุดิน 200%', std: 106111, dlx: 106114, frag: 1002570, doll: 1002572 },
  { id: 1252, name: 'Hatii', where: 'Lutie Field', navi: '/navi xmas_fild01 43/82', tip: 'น้ำ 4 · ตีด้วยธาตุลม 200%', std: 106110, dlx: 106112, frag: 1002569, doll: 1002571 },
];

const PATHS = [
  {
    foe: 'Stormy Knight',
    img: 1251,
    costume: { name: 'Costume Aura of Tornado', id: 31803, ext: 'gif' } as Costume,
    quest: 'A Playful Errand',
    npc: 'Winda the Messenger',
    npcImg: 'winda',
    navi: '/navi xmas 131/153',
    task: 'ฆ่า Christmas Cookie 30 ตัว แล้วส่ง Winda',
    bring: { name: 'Well-Baked Cookie', id: 538, ext: 'gif', qty: '×10' } as Mat,
    fromQuest: false,
    buff: 'Power of the Storm Knight',
    guard: 'ลดดาเมจธาตุลม 20%',
  },
  {
    foe: 'Hatii',
    img: 1252,
    costume: { name: 'Costume Luwmin Ice', id: 31432, ext: 'png' } as Costume,
    quest: 'Beasts in the Snow',
    npc: 'Wanda the Messenger',
    npcImg: 'wanda',
    navi: '/navi xmas 125/138',
    task: 'ฆ่า Sasquatch 30 ตัว แล้วส่ง Wanda',
    bring: { name: "Bear's Footskin", id: 948, ext: 'gif', qty: '×20' } as Mat,
    fromQuest: true,
    buff: "Hatii's Power",
    guard: 'ลดดาเมจธาตุน้ำ 20%',
  },
];

const WONDER: Costume[] = [
  { name: 'Costume Snowy Friend', id: 410806, ext: 'png', slot: 'หมวกกลาง', tag: 'Premium' },
  { name: 'Costume Candy Cane Sword', id: 481047, ext: 'png', slot: 'ผ้าคลุม', tag: 'Premium' },
  { name: 'Costume Soldier Hat (Blue)', id: 401709, ext: 'png', slot: 'หมวกบน', tag: 'Premium' },
  { name: 'Costume Golden Winding Key', id: 401710, ext: 'png', slot: 'หมวกบน', tag: 'Special' },
  { name: 'Costume Charm of Mystic Frozen', id: 420103, ext: 'gif', slot: 'หมวกล่าง', tag: 'Special' },
];

// The scroll boxes in the Kafra Shop, as the shop shows them.
const SCROLL_BOXES: { name: string; id: number; kp: string; note: string }[] = [
  { name: 'Wonder Scroll Box', id: 201309, kp: '350', note: 'ได้ 1 ใบ · ขายถึง 7 ม.ค.' },
  { name: '10 Wonder Scroll Box', id: 201310, kp: '3,500', note: 'ได้ 10 ใบ · ขายถึง 7 ม.ค.' },
  { name: 'Christmas Scroll Box', id: 201298, kp: '350', note: 'ได้ 1 ใบ · ขายถึง 31 ธ.ค.' },
  { name: '10 Christmas Scroll Box', id: 201299, kp: '3,500', note: 'ได้ 10 ใบ · ขายถึง 31 ธ.ค.' },
];

// What else a Wonder Scroll can give, from its in-game contents list.
const WONDER_REST: Mat[] = [
  { name: 'Mileage Ticket', id: 25901, ext: 'png' },
  { name: '100 Giant Fly Wing Box', id: 107754, ext: 'png' },
  { name: 'Special Buff Select Box', id: 108083, ext: 'png' },
  { name: 'Token of Siegfried', id: 25310, ext: 'gif' },
  { name: 'Life Insurance', id: 23613, ext: 'gif' },
  { name: 'Small Healing Potion', id: 22817, ext: 'gif', qty: '×3' },
  { name: 'Small Mana Potion', id: 100005, ext: 'gif', qty: '×2' },
];

// One of these per box. Standard / Deluxe, the same list for both MVPs.
const BOX_ROWS: { name: string; id?: number; ext?: 'png' | 'gif'; std: string; dlx: string }[] = [
  { name: 'Blacksmith Blessing', id: 6635, ext: 'gif', std: '1', dlx: '2' },
  { name: 'Blacksmith Blessing Powder', id: 1002357, ext: 'gif', std: '2 หรือ 3', dlx: '2 หรือ 3' },
  { name: 'Blessing of Yggdrasil', id: 23481, ext: 'gif', std: '1, 2 หรือ 3', dlx: '2 หรือ 3' },
  { name: 'Energy Fragment ของ MVP ตัวนั้น', std: '1, 2 หรือ 3', dlx: '2 หรือ 3' },
  { name: 'ตุ๊กตา Battle Doll ของ MVP ตัวนั้น', std: '1', dlx: '1' },
  { name: 'Subjugation Reward Box (Standard)', std: '2', dlx: '3' },
];

const POTION_BOXES: Mat[] = [
  { name: '20 Red Potion Box', id: 108772, ext: 'png' },
  { name: '20 Orange Potion Box', id: 108773, ext: 'png' },
  { name: '20 Yellow Potion Box', id: 108774, ext: 'png' },
  { name: '20 White Potion Box', id: 108775, ext: 'png' },
  { name: '20 Blue Potion Box', id: 108776, ext: 'png' },
];
const GEM_POUCHES: Mat[] = [
  { name: 'Blue Gemstone Pouch', id: 100192, ext: 'png' },
  { name: 'Yellow Gemstone Pouch', id: 100193, ext: 'png' },
  { name: 'Red Gemstone Pouch', id: 100194, ext: 'png' },
];

function Over({ end, now }: { end: string; now: number }) {
  return now >= Date.parse(end) ? <><span className="tag tag--unknown">จบแล้ว</span>{' '}</> : null;
}

export default function Patch20261224() {
  const now = Date.now();
  const allOver = now >= Date.parse(SONG_ENDS);
  return (
    <main className="shell evpage" style={{ paddingBlock: 28 }}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'ข่าว', path: '/news' },
          { name: 'แพทช์ 24 ธ.ค.', path: PATH },
        ])}
      />
      <JsonLd
        data={articleJsonLd({ path: PATH, headline: String(metadata.title), description: String(metadata.description), datePublished: PUBLISHED, dateModified: MODIFIED })}
      />
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/">หน้าแรก</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <Link href="/news">ข่าว</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">แพทช์ 24 ธ.ค.</span>
      </nav>

      <header className="evhero">
        <p className="evhero__kicker">🎄 PATCH 24 ธ.ค. 2569 · CHRISTMAS 🎄</p>
        <h1 className="pagehead__title">อีเวนต์คริสต์มาส 5 อย่าง · MVP ใหม่ 2 ตัว · Undersea 2F</h1>
        <p className="evhero__date">
          {allOver ? <span className="tag tag--unknown">จบแล้ว</span> : <span className="evhero__live">แพทช์ล่าสุด</span>} พฤหัส 24 ธ.ค. · ปิดปรับปรุง 08:00–14:00 น. (ตามกำหนด)
        </p>
        <ul className="evtiles">
          <li><a href="#snow"><span className="p1210-glyph">🎅</span><span>Let It Snow</span><small>{now >= Date.parse(SNOW_ENDS) ? 'จบแล้ว · 25 ธ.ค. วันเดียว' : '25 ธ.ค. วันเดียว · ถุงสุ่ม 5 ถุง'}</small></a></li>
          <li><a href="#tree"><span className="p1210-glyph">🎄</span><span>Make A Tree</span><small>{now >= Date.parse(TREE_ENDS) ? 'จบแล้ว · ถึงเช้า 26 ธ.ค.' : 'ถึงเช้า 26 ธ.ค. · Angeling Knitted Cap'}</small></a></li>
          <li><a href="#cat"><img src="/images/events/2026-11-12/reset-cat.webp" alt="" width={48} /><span>Reset Cat</span><small>{now >= Date.parse(CAT_ENDS) ? 'จบแล้ว · ถึง 28 ธ.ค.' : 'รีเซ็ตฟรีที่ Payon · ถึง 28 ธ.ค.'}</small></a></li>
          <li><a href="#rush"><span className="p1210-glyph">🏁</span><span>Year End Rush</span><small>{now >= Date.parse(RUSH_ENDS) ? 'จบแล้ว · ถึงเช้า 4 ม.ค.' : 'คอสตูม 4 ชิ้น · ต่อเวลาถึงเช้า 4 ม.ค.'}</small></a></li>
          <li><a href="#song"><img src="/images/monsters/1251.gif" alt="" width={48} /><span>A Song of Ice and Wind</span><small>Lutie · ถึง 7 ม.ค.</small></a></li>
          <li><a href="#mvp"><img src="/images/monsters/1252.gif" alt="" width={56} /><span>MVP ใหม่ 2 ตัว</span><small>Hatii · Stormy Knight</small></a></li>
          <li><a href="#content"><span className="p1210-glyph">🗝</span><span>Undersea 2F · กล่องยา</span><small>Memorial Dungeon Lv 80</small></a></li>
          <li><a href="#maint"><span className="p1210-glyph">⏱</span><span>ปิดปรับปรุง · แก้บั๊ก</span><small>แล็ก WoE · อีเวนต์ที่จบ</small></a></li>
        </ul>
        <ul className="x24-when">
          {now < Date.parse(SNOW_ENDS) && <li><b>ก่อนเช้า 26 ธ.ค.</b><span><a href="#snow">Let It Snow</a> มีวันเดียว (25 ธ.ค.) · <a href="#tree">Make A Tree</a> แขวนของตกแต่งให้หมดกระเป๋า</span></li>}
          {now < Date.parse(CAT_ENDS) && <li><b>ภายใน 28 ธ.ค.</b><span><a href="#cat">Reset Cat</a> รีเซ็ตฟรีที่ Payon</span></li>}
          {now < Date.parse(CODES_END) && <li><b>ก่อนเช้า 1 ม.ค.</b><span><Link href="/guides/codes#advent">โค้ด Advent 9 โค้ด</Link> ใช้ได้วันสุดท้าย</span></li>}
          {now < Date.parse(RUSH_ENDS) && <li><b>ก่อนเช้า 4 ม.ค.</b><span><a href="#rush">Year End Rush</a> ต่อเวลา · ช่วง Overdrive ยอดที่ทำนับเป็น 2 เท่า</span></li>}
          {!allOver && <li><b>ก่อน 7 ม.ค.</b><span><a href="#song">A Song of Ice and Wind</a> ล่า MVP 1 ตัว ได้คอสตูม แล้วรับบัฟทุกวัน</span></li>}
        </ul>
        <p className="muted evhero__src">
          สรุปจาก <a href="https://roz.mygnjoy.com/th/news/update/238" target="_blank" rel="noopener">Update Notice 24 ธ.ค.</a> และประกาศอีเวนต์บนเว็บทางการ · รูป ของในกล่อง และจุดที่ติดป้ายมาจากไฟล์เกมแพทช์นี้ · เวลาในหน้านี้เป็นเวลาไทย
        </p>
      </header>

      {/* ---------------- Let It Snow ---------------- */}
      <section id="snow" className="evsec evsec--pink">
        <p className="evsec__tag">EVENT · 25 ธ.ค. วันเดียว</p>
        <h2 className="evsec__title">Let It Snow · ตามหาผู้ช่วยซานต้า 5 เมือง</h2>
        <p className="evsec__lead">
          <Over end={SNOW_ENDS} now={now} />
          {now < Date.parse(SNOW_STARTS) ? 'เริ่ม ' : null}<b>ศุกร์ 25 ธ.ค. 07:00 น. – เสาร์ 26 ธ.ค. 06:59 น.</b> · คุยกับผู้ช่วยทั้ง 5 ตัวตามลำดับ
          ได้ <b>[Event] Santa&rsquo;s Secret Pouch</b> ตัวละ 1 ถุง รวม 5 ถุง
        </p>
        <ol className="x24-route">
          {HELPERS.map((h, i) => (
            <li key={h.name}>
              <span className="x24-route__n" aria-hidden="true">{i + 1}</span>
              <span className="x24-route__art"><img src={`${NPC_IMG}/${h.img}.png`} alt="" loading="lazy" /></span>
              <strong>{h.name}</strong>
              <small>{h.city}</small>
              <NaviCopy cmd={h.navi} />
            </li>
          ))}
        </ol>
        <p className="evreward">
          <span className="evreward__tag">ระวัง</span> ทุกจุดให้เลือก<b>ตัวเลือกแรก</b> · เลือกตัวเลือกที่สองจะโดนส่งกลับ Prontera
        </p>
        <h3 className="evh">ของที่สุ่มได้จาก <Link href="/database/items/108819">Santa&rsquo;s Secret Pouch</Link></h3>
        <Mats items={POUCH} />
        <p className="evnote">ถุงเทรด ทิ้ง ขาย NPC เก็บคลัง หรือใส่รถเข็นไม่ได้ · ประกาศไม่บอกอัตราสุ่ม</p>
      </section>

      <AdSlot slot="bonus" />

      {/* ---------------- Make A Tree ---------------- */}
      <section id="tree" className="evsec evsec--yellow">
        <p className="evsec__tag">EVENT · ถึงเช้า 26 ธ.ค.</p>
        <h2 className="evsec__title">Make A Tree · แต่งต้นคริสต์มาส</h2>
        <p className="evsec__lead">
          <Over end={TREE_ENDS} now={now} />
          <b>24 ธ.ค. หลังเปิดเซิร์ฟ – เสาร์ 26 ธ.ค. 06:59 น.</b> · Odin, Loki และ Skadi นับยอดรวมกัน
        </p>
        <ol className="evsteps">
          <li>หา <b>Not a Cat</b> ในเมือง ย้ายที่ทุก 5 นาที · คุยแล้วได้ <Link href="/database/items/1003405">[Event] Christmas Decoration</Link> 1 ชิ้น รับซ้ำได้ทุก 5 นาที</li>
          <li>เอาไปแขวนที่ต้นคริสต์มาส เลือกแขวน 1 ชิ้น ใส่จำนวนเอง หรือแขวนทั้งหมด · แขวนได้ทุก 5 นาที</li>
        </ol>
        <h3 className="evh">ต้นคริสต์มาส 4 เมือง</h3>
        <ul className="p1210-xchg">
          {TREES.map((t) => (
            <li key={t.city} className="card"><strong>{t.city}</strong><NaviCopy cmd={t.navi} /></li>
          ))}
        </ul>
        <h3 className="evh">ของรางวัลเมื่อยอดรวมถึง</h3>
        {TREE_GIFTS.map((g) => (
          <div key={g.name} className="evreward">
            <span className="evreward__tag">{g.goal}</span> <Link href={`/database/items/${g.id}`}><b>{g.name}</b></Link>
            <Mats items={g.items} />
          </div>
        ))}
        <p className="evnote">
          ของตกแต่งที่ยังอยู่ในกระเป๋าไม่นับ แขวนให้หมดก่อนจบ · Costume Angeling Knitted Cap เป็นหมวกบน ใส่ได้ทุกอาชีพตั้งแต่เลเวล 1 ·
          ของตกแต่งและกล่องของขวัญเทรดหรือเก็บคลังไม่ได้ ·
          ที่อยู่ของ Not a Cat ประกาศเขียนไม่ตรงกัน: หน้าอีเวนต์บอก Prontera กับ Alberta หน้าสรุปบอก Prontera, Alberta, Geffen หรือ Izlude
        </p>
      </section>


      {/* ---------------- Reset Cat ---------------- */}
      <section id="cat" className="evsec evsec--cyan">
        <p className="evsec__tag">EVENT · ถึง 28 ธ.ค.</p>
        <h2 className="evsec__title">Reset Cat กลับมา: รีเซ็ตฟรี</h2>
        <p className="evsec__lead">
          <Over end={CAT_ENDS} now={now} />
          <b>24–28 ธ.ค. 2569</b> (วันตามเวลา UTC · ประกาศไม่บอกชั่วโมงที่จบ)
        </p>
        <div className="evnpcs">
          <figure className="evnpc">
            <span className="evnpc__art"><img src="/images/events/2026-11-12/reset-cat.webp" alt="Reset Cat" width={64} height={64} loading="lazy" /></span>
            <figcaption>
              <strong>Reset Cat · Payon</strong>
              <NaviCopy cmd="/navi payon 165/49" />
            </figcaption>
          </figure>
        </div>
        <p className="evnote">
          รีเซ็ตฟรีทั้งสเตตัสและสกิลตามหน้าสรุปแพทช์ แต่เนื้อหาในหน้าอีเวนต์พูดถึงแค่สกิล ดูตัวเลือกที่ NPC ก่อนกด ·
          วางแผนก่อนรีเซ็ตที่ <Link href="/tools/build">ตัวจัดบิลด์</Link> กับ <Link href="/tools/skill-planner">วางแผนสกิล</Link>
        </p>
      </section>

      {/* ---------------- Year End Rush ---------------- */}
      <section id="rush" className="evsec evsec--pink">
        <p className="evsec__tag">EVENT · ต่อเวลาถึงเช้า 4 ม.ค.</p>
        <h2 className="evsec__title">Year End Rush · ทุกเซิร์ฟช่วยกันปลดล็อกคอสตูม</h2>
        <p className="evsec__lead">
          <Over end={RUSH_ENDS} now={now} />
          <b>24 ธ.ค. – จันทร์ 4 ม.ค. 2570 06:59 น.</b> (ต่อเวลาจากเดิม 1 ม.ค.) · ไม่จำกัดเลเวล ไม่ต้องรับเควส แค่ล่ามอน ล่า MVP ตีบวก หรือใช้ KP ก็นับเข้ายอดรวมของ Odin, Loki และ Skadi
        </p>
        <div className="card" style={{ marginBottom: 10 }}>
          <h4 className="pxh" style={{ marginTop: 0 }}>Overdrive · ยอดนับเป็น 2 เท่า</h4>
          <p>
            ทีมงานประกาศเมื่อ 31 ธ.ค. ว่าเป้า 1, 3 และ 5 ข้อปลดล็อกครบแล้ว เหลือรางวัลสุดท้ายที่ต้องทำให้ครบ 10 เป้า
            จึงต่อเวลาและคูณยอดสองเท่าช่วง <b>{now >= Date.parse(OVERDRIVE_START) ? '1 ม.ค. 07:00 น. – 4 ม.ค. 06:59 น.' : 'ตั้งแต่ 1 ม.ค. 07:00 น. ถึง 4 ม.ค. 06:59 น.'}</b>
          </p>
          <ul>
            <li>ล่ามอน นับ ×2</li>
            <li>ล่า MVP นับ ×2</li>
            <li>ตีบวกเกราะ นับ ×2</li>
            <li>ตีบวกอาวุธเลเวล 3 นับ ×2</li>
            <li>ใช้ KP นับ ×2</li>
          </ul>
        </div>
        <h3 className="evh">คอสตูมที่ปลดล็อกตามจำนวนเป้าที่ทำได้</h3>
        <Costumes items={RUSH_COSTUMES} />
        <h3 className="evh">เป้าทั้ง 10 ข้อ และรางวัลของแต่ละข้อ</h3>
        {RUSH_GOALS.map((g) => (
          <div key={g.group} className="card" style={{ marginBottom: 10 }}>
            <h4 className="pxh" style={{ marginTop: 0 }}>{g.group}</h4>
            <table className="stat-table">
              <tbody>
                {g.rows.map(([goal, get]) => <tr key={goal}><td>{goal}</td><td className="num">{get}</td></tr>)}
              </tbody>
            </table>
          </div>
        ))}
        <p className="evnote">
          * ประกาศอังกฤษเขียนตั๋วอาวุธ ส่วนประกาศไทยเขียน Armor +6 ทั้งสองข้อ · บัฟจากเป้าล่ามอนและ MVP ใช้ในสุดสัปดาห์ของเดือนมกราคม 2 รอบ · ผลสรุปประกาศหลังอีเวนต์จบ ไอเทมแจกรอบอัปเดต 7 ม.ค. 2570 ·
          MVP ที่นับมี 13 ตัว: Orc Hero, Golden Thief Bug, Moonlight Flower, Orc Lord, Doppelganger, Osiris, Dracula, Baphomet, Amon Ra, Maya, Phreeoni, Stormy Knight, Hatii
        </p>
      </section>

      {/* ---------------- Song of Ice and Wind ---------------- */}
      <section id="song" className="evsec evsec--cyan">
        <p className="evsec__tag">EVENT · ถึง 7 ม.ค.</p>
        <h2 className="evsec__title">A Song of Ice and Wind · Lutie</h2>
        <p className="evsec__lead">
          <Over end={SONG_ENDS} now={now} />
          <b>24 ธ.ค. – ก่อนปิดปรับปรุง 7 ม.ค. 2570</b> · เลือกล่า MVP 1 ใน 2 ตัว ตัวที่เลือกกำหนดทั้งคอสตูมและเควสบัฟรายวัน
        </p>
        <div className="evnpcs">
          <figure className="evnpc">
            <span className="evnpc__art"><img src={`${NPC_IMG}/joanna.png`} alt="Joanna the Snow Herald" loading="lazy" /></span>
            <figcaption>
              <strong>Joanna the Snow Herald · Lutie</strong>
              <NaviCopy cmd="/navi xmas 121/149" />
            </figcaption>
          </figure>
        </div>
        <ol className="evsteps" style={{ marginTop: 12 }}>
          <li>คุยกับ <b>Joanna</b> รับคำขอ</li>
          <li>ล่า <Link href="/database/monsters/1246">Christmas Cookie</Link> 15 ตัว และ <Link href="/database/monsters/1243">Sasquatch</Link> 15 ตัว <FromQuest /></li>
          <li>เลือก MVP ที่จะล่า 1 ตัว แล้วล่าให้สำเร็จ ได้ Elemental Converter 2 ชิ้น กับคอสตูมของสายนั้น</li>
          <li>หาผู้ส่งสารที่โผล่มาใน Lutie ตามสายที่เลือก ทำเควสรายวันรับบัฟ 4 ชั่วโมง · รีเซ็ต 11:00 น. ทุกวัน</li>
        </ol>
        <h3 className="evh">เลือกสายไหนดี</h3>
        <div className="ct-two">
          {PATHS.map((p) => (
            <div key={p.foe} className="card x24-path">
              <div className="x24-path__top">
                <img src={`/images/monsters/${p.img}.gif`} alt="" loading="lazy" />
                <strong>สาย {p.foe}</strong>
              </div>
              <Costumes items={[p.costume]} />
              <figure className="evnpc">
                <span className="evnpc__art"><img src={`${NPC_IMG}/${p.npcImg}.png`} alt="" loading="lazy" /></span>
                <figcaption>
                  <strong>{p.npc}</strong>
                  <NaviCopy cmd={p.navi} />
                </figcaption>
              </figure>
              <div>
                <p><b>เควสรายวัน {p.quest}</b></p>
                <p>{p.task}</p>
                <Mats items={[p.bring]} />
                {p.fromQuest && <FromQuest />}
              </div>
              <div className="evbuff" style={{ marginTop: 'auto' }}>
                <p className="evbuff__hd"><span>BUFF 4 ชม.</span>{p.buff}</p>
                <ul>
                  <li>{p.guard}</li>
                  <li>Casting Time −5%</li>
                  <li>HIT +15 · ATK +15 · MATK +15</li>
                </ul>
              </div>
            </div>
          ))}
        </div>
        <p className="evnote">
          ประกาศอังกฤษเรียกคอสตูมสองชิ้นนี้ว่า Master of Wind กับ Floating Ice · Christmas Cookie และ Sasquatch อยู่ที่ไหน ดูใน <Link href="/news/patch-2026-12-10#lutie">แพทช์ 10 ธ.ค.</Link> ·
          ไป Lutie คุยกับ Link Santa ที่ Al De Baran <NaviCopy cmd="/navi aldebaran 168/168" />
        </p>
      </section>

      {/* ---------------- MVP ---------------- */}
      <section id="mvp" className="evsec evsec--pink">
        <p className="evsec__tag">NEW MVP</p>
        <h2 className="evsec__title">MVP ใหม่ · Stormy Knight และ Hatii</h2>
        <p className="evsec__lead">พิกัดด้านล่างคือประตูเข้าตามประกาศ</p>
        <ul className="p1210-xchg">
          {MVPS.map((m) => (
            <li key={m.id} className="card">
              <Link href={`/database/monsters/${m.id}`} className="p1210-xchg__head">
                <img src={`/images/monsters/${m.id}.gif`} alt="" style={{ maxHeight: 90, width: 'auto', imageRendering: 'pixelated' }} loading="lazy" />
                <strong>{m.name}</strong>
              </Link>
              <span>{m.where}</span>
              <NaviCopy cmd={m.navi} />
              <span className="muted">{m.tip}</span>
              <span>
                กล่อง <Link href={`/database/items/${m.std}`}>Standard</Link> · <Link href={`/database/items/${m.dlx}`}>Deluxe</Link>
                {' '}· <Link href={`/database/items/${m.frag}`}>Energy Fragment</Link> · <Link href={`/database/items/${m.doll}`}>Battle Doll</Link>
              </span>
            </li>
          ))}
        </ul>
        <h3 className="evh">ในกล่อง Subjugation Reward Box</h3>
        <p className="evsmall">เปิด 1 กล่องสุ่มได้ 1 อย่างจากตารางนี้ · 2 ตัวได้รายการเดียวกัน ต่างแค่ Fragment กับตุ๊กตา <FromFile /></p>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="x24-box">
            <thead><tr><th>ของ</th><th>Standard</th><th>Deluxe</th></tr></thead>
            <tbody>
              {BOX_ROWS.map((b) => (
                <tr key={b.name}>
                  <td>
                    {b.id && <img src={`/images/items/${b.id}.${b.ext}`} alt="" width={24} height={24} loading="lazy" />}
                    {b.id ? <Link href={`/database/items/${b.id}`}>{b.name}</Link> : b.name}
                  </td>
                  <td>{b.std}</td>
                  <td>{b.dlx}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="evnote">
          Energy Fragment ส่งให้ Yakt <NaviCopy cmd="/navi moc_para01 22/35" /> · ตุ๊กตาเอาไปให้ Wolhwa <NaviCopy cmd="/navi moc_para01 18/35" /> ได้กล่องของขวัญ (คำอธิบายไอเทมในเกม) ·
          ไม่ทราบอัตราสุ่ม · วิธีเข้า Raid ดูใน <Link href="/guides/mvp">ไกด์ MVP Raid</Link> · เว็บเคยเรียก 2 ตัวนี้ว่า Knight Of Windstorm กับ Garm
        </p>
      </section>

      {/* ---------------- Content ---------------- */}
      <section id="content" className="evsec evsec--yellow">
        <p className="evsec__tag">NEW CONTENT</p>
        <h2 className="evsec__title">Memorial Dungeon Undersea 2F และกล่องเก็บยา</h2>
        <h3 className="evh">Undersea Dungeon 2F · เลเวล 80</h3>
        <p className="evsmall">
          ทางเข้าเดียวกับ Ant Hell <NaviCopy cmd="/navi prt_fild06 39/196" /> คุยกับ Dimensional Transporter แล้วเลือก <b>[80] Enter Izlude 2F</b> ·
          มาพร้อมอุปกรณ์ Memorial เลเวล 80 · <Link href="/guides/memorial-dungeons#md-izlude-2f">วิธีเล่นและบอส</Link> · <Link href="/guides/memorial-gear">ชุดและค่าอัป</Link>
        </p>
        <h3 className="evh">แพ็กโพชั่นและ Gemstone ลงกล่อง</h3>
        <p className="evsmall">รวมของลงกล่องให้กระเป๋าไม่รก ทำได้ที่ NPC เหล่านี้</p>
        <ul className="p1210-xchg">
          <li className="card">
            <img src={`${NPC_IMG}/alchemist.png`} alt="" style={{ height: 96, width: 'auto', alignSelf: 'flex-start', imageRendering: 'pixelated' }} loading="lazy" />
            <strong>Alchemist</strong>
            <NaviCopy cmd="/navi prt_in 129/67" />
            <NaviCopy cmd="/navi geffen_in 63/172" />
            <NaviCopy cmd="/navi cmd_in01 72/182" />
            <span>แพ็กโพชั่น กล่องละ 20 ขวด</span>
            <Mats items={POTION_BOXES} />
          </li>
          <li className="card">
            <strong>Wrapping Attendant</strong>
            <span>ร้านไอเทมในเมืองใหญ่ทุกเมือง · แพ็ก Gemstone ถุงละ 500 เม็ด</span>
            <Mats items={GEM_POUCHES} />
          </li>
        </ul>
        <p className="evnote">จำนวนต่อกล่องมาจากคำอธิบายไอเทม <FromFile /> · ไม่ทราบค่าแพ็ก</p>
        <h3 id="wonder" className="evh">Kafra Shop · Wonder Costume Collection</h3>
        <p className="evsmall">
          24 ธ.ค. – 7 ม.ค. 2570 (UTC) · เซิร์ฟ SEA (Odin, Loki) เป็น <b>Wonder Scroll แบบสุ่ม</b> ไม่การันตีว่าจะได้คอสตูม ·
          เซิร์ฟ EU (Skadi) เป็นกล่องที่เลือกคอสตูมได้ 1 ชิ้น
        </p>
        <div className="evshop">
          {SCROLL_BOXES.map((b) => (
            <div key={b.id}>
              <Link href={`/database/items/${b.id}`}><img src={`/images/items/${b.id}.png`} alt="" width={24} height={24} loading="lazy" /> <b>{b.name}</b></Link> · {b.kp} KP
              <p>{b.note}</p>
            </div>
          ))}
        </div>
        <p className="evsmall">
          ราคาจากร้านในเกม · ซื้อกล่อง 10 ใบราคาต่อใบเท่าเดิม · <Link href="/news/patch-2026-12-03#xmas-costumes">Christmas Scroll มีคอสตูมอะไรบ้าง</Link>
        </p>
        <Costumes items={WONDER} />
        <p className="evsmall">ป้ายบนรูปคือกล่องที่เลือกได้ใน EU · <Link href="/database/items/108942">Wonder Scroll</Link> 1 ใบสุ่มได้คอสตูมข้างบน หรือของพวกนี้</p>
        <Mats items={WONDER_REST} />
        <p className="evnote">เกมไม่บอกอัตราสุ่มของแต่ละชิ้น</p>
      </section>

      {/* ---------------- Maintenance ---------------- */}
      <section id="maint" className="evsec evsec--cyan">
        <p className="evsec__tag">MAINTENANCE</p>
        <h2 className="evsec__title">ปิดปรับปรุง 24 ธ.ค. (เวลาไทย)</h2>
        <div className="card card--yellow">
          <table className="stat-table ct-times">
            <tbody>
              <tr><td>วันที่</td><td className="num">พฤหัส 24 ธ.ค. 2569</td></tr>
              <tr><td>เริ่มปิด</td><td className="num">08:00 น. (01:00 UTC)</td></tr>
              <tr><td>กำหนดเปิด</td><td className="num">14:00 น. (07:00 UTC) · ปิด 6 ชม.</td></tr>
            </tbody>
          </table>
        </div>

        <h3 className="evh">แก้บั๊กและระบบ</h3>
        <ul className="evsteps" style={{ listStyle: 'disc' }}>
          <li>แก้ปัญหาประสิทธิภาพ (แล็ก) ช่วง War of Emperium</li>
          <li>แก้ Elemental Converter ถูกหักไม่ถูกต้องตอนออโต้ล่า (Auto-Hunt)</li>
        </ul>
        <p className="muted" style={{ fontSize: 13.5 }}>
          สองข้อนี้ตรงกับเรื่องที่ทีมงานบอกว่ากำลังดูใน <Link href="/news/notice-2026-12-21">ประกาศ 21 ธ.ค.</Link>
        </p>

        <h3 className="evh">อีเวนต์ที่จบแล้ว</h3>
        <Link href="/news/patch-2026-12-10#card-exchange" className="pevents">
          <span className="pevents__tag">จบแล้ว</span>
          <span className="pevents__body"><strong>Card Exchange Event</strong><small>จบก่อนปิดปรับปรุง 24 ธ.ค.</small></span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        <Link href="/news/patch-2026-12-03#snowy" className="pevents">
          <span className="pevents__tag">จบแล้ว</span>
          <span className="pevents__body"><strong>Snowy Gifts Login Event</strong><small>จบก่อนปิดปรับปรุง 24 ธ.ค.</small></span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        <Link href="/news/patch-2026-12-03#santa" className="pevents">
          <span className="pevents__tag">จบแล้ว</span>
          <span className="pevents__body"><strong>Find the Santa</strong><small>รอบสุดท้าย 26–27 ธ.ค. จบ 28 ธ.ค. 07:00 น.</small></span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>

        {now >= Date.parse(CODES_END) && (
          <Link href="/guides/codes#advent" className="pevents">
            <span className="pevents__tag">จบแล้ว</span>
            <span className="pevents__body"><strong>โค้ด Advent 9 วัน</strong><small>หมดเขต 1 ม.ค. 07:00 น. · ดูรายการโค้ดเก่าไว้เช็กของที่ได้</small></span>
            <span className="pevents__go" aria-hidden="true">▶</span>
          </Link>
        )}

        <h3 className="evh">ที่ยังเล่นได้ต่อ</h3>
        <Link href="/news/patch-2026-12-03#white-festa" className="pevents">
          <span className="pevents__tag">ถึง 7 ม.ค.</span>
          <span className="pevents__body"><strong>White Festa 2026</strong><small>เควสหิมะที่ Aldebaran · Base Lv 50 ขึ้นไป</small></span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        {now < Date.parse(RUSH_ENDS) && (
          <Link href="#rush" className="pevents">
            <span className="pevents__tag">ถึงเช้า 4 ม.ค.</span>
            <span className="pevents__body"><strong>Year End Rush · Overdrive</strong><small>ต่อเวลา ยอดที่ทำนับ 2 เท่า · รางวัลสุดท้ายต้องครบ 10 เป้า</small></span>
            <span className="pevents__go" aria-hidden="true">▶</span>
          </Link>
        )}
        {now < Date.parse(CODES_END) && (
          <Link href="/guides/codes#advent" className="pevents">
            <span className="pevents__tag">ถึงเช้า 1 ม.ค.</span>
            <span className="pevents__body"><strong>โค้ด Advent ครบ 9 วันแล้ว</strong><small>วันสุดท้าย HAPPYROZGXMAS ได้ Unlimited Drink 10 Box · กดก๊อปได้ทุกโค้ด</small></span>
            <span className="pevents__go" aria-hidden="true">▶</span>
          </Link>
        )}
      </section>

      <p className="source-note" style={{ marginTop: 20 }}>
        <strong>ที่มา:</strong> ประกาศทางการบน roz.mygnjoy.com 23–24 ธ.ค. 2569:{' '}
        <a href="https://roz.mygnjoy.com/th/news/update/238" target="_blank" rel="noopener">December 24 Update</a> ·{' '}
        <a href="https://roz.mygnjoy.com/th/news/event/235" target="_blank" rel="noopener">Christmas Special 2026</a> ·{' '}
        <a href="https://roz.mygnjoy.com/th/news/event/234" target="_blank" rel="noopener">Year End Rush</a> ·{' '}
        <a href="https://roz.mygnjoy.com/th/news/event/236" target="_blank" rel="noopener">A Song of Ice and Wind</a> ·{' '}
        <a href="https://roz.mygnjoy.com/th/news/event/240" target="_blank" rel="noopener">Reset Cat</a> ·{' '}
        <a href="https://roz.mygnjoy.com/th/news/specialoffer/237" target="_blank" rel="noopener">Wonder Costume Collection</a> ·
        เวลาปิดปรับปรุงจากประกาศ Discord ทางการ · รูป NPC คอสตูม และของในกล่องจากไฟล์เกมแพทช์ 24 ธ.ค. · หน้านี้เป็นสรุปแปล ไม่ใช่ประกาศทางการ
      </p>
    </main>
  );
}
