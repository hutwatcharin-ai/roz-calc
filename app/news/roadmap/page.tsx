// ไทม์ไลน์อัปเดต RO Zero Global — what has landed, and what is only planned.
//
// Written 24 Sep 2026. The site had patch summaries for single days and no
// page that answers "อัปเดตอะไรมาแล้วบ้าง / เดือนหน้ามีอะไร", which is the
// shape of the question people search. The competitor has such a page; we did
// not.
//
// The page keeps the two halves apart on purpose:
//   - What landed: our own patch pages, each linked. We wrote them from the
//     official maintenance notices, so they are the strong half.
//   - What is planned: Gravity's year-one roadmap as UnGeek reported it on
//     14 Aug 2026 (data/roadmap.json carries the source URL and the date it
//     was read). It names months, never dates. The source does not say whether
//     the plan may change, so the page does not claim it is fixed either.
//
// Do not move an item from the plan list into the landed list on the strength
// of the roadmap alone. It moves when one of our own patch pages shows it.

import './page.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, articleJsonLd } from '@/lib/jsonld';
import roadmap from '@/data/roadmap.json';

export const revalidate = 86400;

const PATH = '/news/roadmap';
// This page's own last real edit, not the landed-patches' dates or the
// roadmap source's "read" date -- those are cited inline in the body, this
// is dateModified for the page as a whole. Bump the day this file's content
// next changes (new LANDED entry, new DONE_MONTHS, etc).
const PUBLISHED = '2026-12-24';

export const metadata: Metadata = {
  title: 'ไทม์ไลน์อัปเดต Ragnarok Zero Global — มาแล้วอะไร กำลังจะมาอะไร',
  description:
    'RO Zero Global อัปเดตอะไรมาแล้วบ้างและตามแผนเดือนไหนมีอะไร — อาชีพขั้น 2 และ WoE เข้าแล้วเดือนกันยายน 2569 Clock Tower เข้าแล้ว 29 ต.ค. · แผนปีแรกถึงกรกฎาคม 2570 มี Glast Heim, Lutie, Niflheim, ระบบแต่งงาน, Ayothaya และอาชีพ Ninja',
};

type Plan = { month: string; label: string; items: string[] };
const PLAN = roadmap.plan as Plan[];

// Our own patch pages: the half of this page that is not somebody's plan.
const LANDED = [
  {
    href: '/news/patch-2026-12-24',
    when: '24 ธ.ค. 2569',
    title: 'MVP Hatii, Stormy Knight และ Memorial Dungeon Undersea 2F',
    body: 'MVP ใหม่ 2 ตัวที่ Lutie Field และ Toy Factory · ดัน Lv 80 พร้อมอุปกรณ์ Memorial Lv 80 · แพ็กยาและ Gemstone ลงกล่อง · อีเวนต์คริสต์มาส, Year End Rush, Reset Cat',
  },
  {
    href: '/news/patch-2026-12-10',
    when: '10 ธ.ค. 2569',
    title: 'Lutie เมืองหิมะ, Lutie Field, Toy Factory',
    body: 'เมืองและดันใหม่ มาก่อนแผนเดิมที่วางไว้ ม.ค. 2570 · Card Exchange Event ที่ Comodo · โค้ด Advent 9 วัน',
  },
  {
    href: '/news/patch-2026-12-03',
    when: '3 ธ.ค. 2569',
    title: 'อีเวนต์คริสต์มาส: Snowy Gifts, Find the Santa, White Festa',
    body: 'Snowy Gifts Login แลก Snowman Hat · Find the Santa ทุกเสาร์อาทิตย์ · White Festa 2026 ที่ Aldebaran · คอสตูมคริสต์มาสใน KP Shop',
  },
  {
    href: '/news/patch-2026-11-26',
    when: '26 พ.ย. 2569',
    title: 'MVP Raid Maya, Phreeoni',
    body: 'MVP Raid ใหม่ Maya ที่ Ant Hell และ Phreeoni ที่ทะเลทราย Sograt · อีเวนต์ A Hard Choice ที่ Comodo และ Bug Extermination ที่ Ant Hell · KP Shop ลด 10% รอบ 2 · คอสตูม Cosmic',
  },
  {
    href: '/news/patch-2026-11-12',
    when: '12 พ.ย. 2569',
    title: 'เลเวลตัน 80, Ant Hell Memorial, Karu, Izlude ใต้น้ำ 4–5',
    body: 'Base Level สูงสุด 80 (Job ยัง 70) · เควสรายวัน Lv 80 · Memorial Dungeon Ant Hell และอุปกรณ์ Memorial Lv 70 · ดันใหม่ Western Cave Karu และ Izlude Undersea Cave ชั้น 4–5 · อีเวนต์ล่า Hode/Orc Warrior, แลก Blacksmith Blessing, Reset Cat',
  },
  {
    href: '/news/patch-2026-10-29',
    when: '29 ต.ค. 2569',
    title: 'Clock Tower, Gatchaman, Black Friday',
    body: 'เปิดหอนาฬิกา Al De Baran ชั้นบนและใต้ดิน · เควสรายวัน Lv 70 และเควสอีเวนต์ Curse of the Clock Tower · อุปกรณ์ใหม่และช่างหมวก · คอลแลบ Gatchaman · Black Friday EXP x2',
  },
  {
    href: '/news/patch-2026-10-01',
    when: '1 ต.ค. 2569',
    title: 'เลเวล 70, Labyrinth Forest, Sphinx, Mjolnir',
    body: 'Base/Job Level สูงสุด 70 · ดันใหม่ Labyrinth Forest, Sphinx, Mjolnir Abandoned Mine · เควสรายวันเลเวล 60–70 · อีเวนต์ Amon Ra และ Baphomet Cult · เริ่ม Kumamon จบ Baby Shark · Clock Tower ที่แผนบอกว่าเดือนนี้ ไม่อยู่ในประกาศ',
  },
  {
    href: '/news/patch-2026-09-17',
    when: '17 ก.ย. 2569',
    title: 'MVP ใหม่ 4 ตัว, Pyramid, Geffen Dungeon, WoE',
    body: 'Orc Lord, Dracula, Doppelganger, Osiris ลงเป็น MVP Raid · เปิด Pyramid และ Geffen Dungeon พร้อมเควสรายวัน · ปรับระบบสงครามกิลด์ · เซิร์ฟ Odin สร้างตัวได้ · ช่องตัวละครฟรี 5 เป็น 6',
  },
  {
    href: '/news/patch-2026-09-03',
    when: '3 ก.ย. 2569',
    title: 'เพดานเลเวล 60, อาชีพขั้น 2, Episode 1-2',
    body: 'ขยาย cap เป็น 60/60 · เปิดอาชีพขั้น 2 · Episode 1-2 · Orc Underground Caverns, Comodo Luanda และดันเจี้ยนความทรงจำอีก 2 แห่ง',
  },
  {
    href: '/news/battle-pass-summer-2026',
    when: 'อีเวนต์ฤดูร้อน 2569',
    title: 'Battle Pass ฤดูร้อน',
    body: 'สาย Free 50 Tier และสาย Paid 70 Tier · คอสตูมฤดูร้อน 7 ชิ้นที่แลกด้วย Battle Coin',
  },
];

// The months the roadmap lists that our own patch pages already show live.
const DONE_MONTHS = new Set(['2026-08', '2026-09', '2026-10', '2026-11']);

export default function RoadmapPage() {
  return (
    <main className="shell guildp">
      <JsonLd data={breadcrumbJsonLd([
        { name: 'หน้าแรก', path: '/' },
        { name: 'ไทม์ไลน์อัปเดต', path: PATH },
      ])} />
      <JsonLd data={articleJsonLd({
        path: PATH,
        headline: String(metadata.title),
        description: String(metadata.description),
        datePublished: PUBLISHED,
        dateModified: PUBLISHED,
      })} />
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/">หน้าแรก</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">ไทม์ไลน์อัปเดต</span>
      </nav>

      <PageHeader
        title="ไทม์ไลน์อัปเดต RO Zero Global"
        lead="อัปเดตที่ลงเซิร์ฟแล้ว แยกจากแผนที่ประกาศไว้ว่าจะมา — แผนบอกแค่เดือน ไม่ใช่วัน และเลื่อนได้"
      />

      <section className="card" style={{ marginTop: 14 }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>ลงเซิร์ฟแล้ว</h2>
        <div className="guildp__rows">
          {LANDED.map((row) => (
            <article key={row.href} className="woe__landed">
              <p className="woe__when">{row.when}</p>
              <h3 style={{ margin: '2px 0 4px', fontSize: 15 }}>
                <Link href={row.href}>{row.title}</Link>
              </h3>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.7 }}>{row.body}</p>
            </article>
          ))}
        </div>
        <p className="guildp__src">ที่มา: สรุปประกาศปิดปรับปรุงของทางการ เขียนไว้เป็นหน้าละแพตช์ในเว็บนี้</p>
      </section>

      <AdSlot slot="inline" />

      <section className="card card--yellow" style={{ marginTop: 14 }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>แผนปีแรก อ่านเป็นแผน ไม่ใช่กำหนดการ</h2>
        <ul style={{ margin: '8px 0 0', paddingInlineStart: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <li>แผนนี้ระบุ<strong>เดือน</strong> ไม่เคยระบุวัน</li>
          <li>เป็นแผนฝั่ง Global <strong>ฝั่งไทยอาจไม่ตรงกัน</strong> และแหล่งที่รายงานไม่ได้บอกว่าแผนเปลี่ยนได้หรือไม่</li>
          <li>หน้านี้จะย้ายรายการขึ้นไปอยู่ช่อง &quot;ลงเซิร์ฟแล้ว&quot; ต่อเมื่อมีหน้าแพตช์ของเราเองยืนยัน ไม่ใช่เพราะถึงเดือนแล้ว</li>
        </ul>
      </section>

      <section className="card" style={{ marginTop: 14 }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>ตามแผน เดือนไหนมีอะไร</h2>
        <ol className="roadmap">
          {PLAN.map((row) => (
            <li key={row.month} className={DONE_MONTHS.has(row.month) ? 'roadmap__row roadmap__row--done' : 'roadmap__row'}>
              <span className="roadmap__month">{row.label}</span>
              <span className="roadmap__items">
                {row.items.join(' · ')}
                {DONE_MONTHS.has(row.month) && <strong className="roadmap__done"> ลงแล้ว</strong>}
              </span>
            </li>
          ))}
        </ol>
        <p className="guildp__src">
          ที่มา: รายงานโรดแมปปีแรกของ Gravity โดย{' '}
          <a
            href="https://www.ungeek.ph/2026/08/gravity-reveals-ragnarok-zero-global-year-one-roadmap-ahead-of-its-official-launch/"
            target="_blank"
            rel="noopener noreferrer"
          >
            UnGeek
          </a>{' '}
          (14 ส.ค. 2026) · อ่านเมื่อ {roadmap._meta.read} · ชื่อเดือนและรายการตามที่แหล่งพิมพ์ไว้ ไม่ได้ย้ายหรือรวมรายการเอง
          <br />
          <strong>{roadmap._meta.update.label}</strong> ตามแผนทางการฉบับ 24 ก.ย. (สรุปโดย rozerodb และภาพที่ผู้เล่นแชร์) เดือนอื่นเหมือนเดิม
        </p>
      </section>

      <section className="card" style={{ marginTop: 14 }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>หน้าที่เกี่ยวข้อง</h2>
        <ul style={{ margin: '8px 0 0', paddingInlineStart: 20, lineHeight: 2 }}>
          <li><Link href="/guides/woe">สงครามกิลด์ (WoE)</Link> ลงเซิร์ฟแล้วเดือนกันยายน</li>
          <li><Link href="/guides/job-change">เปลี่ยนอาชีพขั้น 2</Link> เปิดพร้อมแพตช์ 3 ก.ย.</li>
          <li><Link href="/tools/leveling-spots">จุดเก็บเลเวล</Link> และ <Link href="/drop-finder">ค้นของดรอป</Link> อัปเดตตามแมพที่เปิดใหม่ทุกแพตช์</li>
        </ul>
      </section>
    </main>
  );
}
