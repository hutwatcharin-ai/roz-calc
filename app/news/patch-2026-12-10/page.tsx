// app/news/patch-2026-12-10/page.tsx
//
// The 10 Dec 2026 update, written the same day from the two Discord notices
// (maintenance, 8 Dec; reminder with the update highlights, 9 Dec). The
// owner asked for the page to go up ahead of the full patch notes and be
// filled in as more arrives (10 Dec 2026), so most sections say plainly what
// is still to come.
//
// What the reminder gives: Lutie, Lutie Field and Toy Factory open; a Card
// Exchange Event; a 9 Days Advent Calendar 16-24 Dec (UTC); A Hard Choice and
// Bug Extermination end with this maintenance. The monsters listed per map
// are the site's existing spawn rows (rozerodb), not yet checked against the
// 10 Dec client -- labelled so on the page. UTC is converted to Thai (+7).
import '../patch-2026-10-01/page.css';
import '../events-2026-10/page.css';
import '../patch-2026-10-29/page.css';
import './page.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import NaviCopy from '@/components/NaviCopy';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

const PATH = '/news/patch-2026-12-10';
const PUBLISHED = '2026-12-10T12:00:00+07:00';
const MODIFIED = '2026-12-10T12:00:00+07:00';

export const metadata: Metadata = {
  title: 'แพทช์ 10 ธ.ค. 2569 Ragnarok Zero — เปิด Lutie เมืองหิมะ, Toy Factory, อีเวนต์แลกการ์ด, Advent Calendar 16–24 ธ.ค.',
  description:
    'Ragnarok Zero Global อัปเดต 10 ธันวาคม 2569 (ปิดปรับปรุงเริ่ม 08:00 น. เวลาไทย): เปิดเมือง Lutie, Lutie Field และดันเจี้ยน Toy Factory พร้อมมอนในแต่ละแมพ · Card Exchange Event · 9 Days Advent Calendar 16–24 ธ.ค. · A Hard Choice และ Bug Extermination จบ',
};

const MON = (id: number) => `/images/monsters/${id}.gif`;

// Spawn rows already in the site's database (monster_spawns, from rozerodb)
// for the classic copy of each map; the Zero copies (xma_*) carry the same.
const AREAS: { id: string; name: string; code: string; what: string; mobs: { id: number; name: string; lv: number; n: number | null }[] }[] = [
  {
    id: 'lutie-field',
    name: 'Lutie Field',
    code: 'xmas_fild01',
    what: 'ทุ่งหิมะรอบเมือง',
    mobs: [
      { id: 1242, name: 'Marin', lv: 40, n: 65 },
      { id: 1243, name: 'Sasquatch', lv: 88, n: 9 },
      { id: 25239, name: 'Furious Sasquatch', lv: 88, n: null },
      { id: 1515, name: 'Hatii Bebe', lv: 94, n: 1 },
    ],
  },
  {
    id: 'toy-1',
    name: 'Toy Factory 1F · Warehouse',
    code: 'xmas_dun01',
    what: 'โกดังของเล่น ชั้น 1',
    mobs: [
      { id: 1265, name: 'Cookie', lv: 70, n: 49 },
      { id: 1246, name: 'Christmas Cookie', lv: 74, n: 49 },
      { id: 2865, name: 'Cookie Ringleader', lv: 70, n: 2 },
      { id: 1242, name: 'Marin', lv: 40, n: 24 },
      { id: 1031, name: 'Poporing', lv: 33, n: 24 },
    ],
  },
  {
    id: 'toy-2',
    name: 'Toy Factory 2F · Sorting Room',
    code: 'xmas_dun02',
    what: 'ห้องคัดแยกของเล่น ชั้น 2',
    mobs: [
      { id: 1249, name: 'Mystcase', lv: 78, n: 70 },
      { id: 2737, name: 'Furious Mystcase', lv: 78, n: 2 },
      { id: 1248, name: 'Cruiser', lv: 82, n: 49 },
      { id: 1246, name: 'Christmas Cookie', lv: 74, n: 28 },
      { id: 1265, name: 'Cookie', lv: 70, n: 28 },
    ],
  },
];

function Pending({ children }: { children: React.ReactNode }) {
  return <p className="p1210-wait"><span className="p1210-wait__tag">รอข้อมูล</span> {children}</p>;
}

export default function Patch20261210() {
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
          <span className="evhero__live">วันนี้</span> พฤหัส 10 ธ.ค. ปิดปรับปรุงเริ่ม 08:00 น.
        </p>
        <ul className="evtiles">
          <li><a href="#lutie"><img src={MON(1265)} alt="" width={40} /><span>Lutie · Toy Factory</span><small>เมือง ทุ่ง ดันเจี้ยนใหม่</small></a></li>
          <li><a href="#card-exchange"><span className="p1210-glyph">🃏</span><span>Card Exchange Event</span><small>รอรายละเอียด</small></a></li>
          <li><a href="#advent"><span className="p1210-glyph">🎁</span><span>9 Days Advent Calendar</span><small>16–24 ธ.ค. (เร็วๆ นี้)</small></a></li>
          <li><a href="#maint"><span className="p1210-glyph">⏱</span><span>ปิดปรับปรุง · อีเวนต์ที่จบ</span><small>A Hard Choice · Bug Extermination</small></a></li>
        </ul>
        <p className="muted evhero__src">
          หน้านี้ทำจากประกาศ Discord ทางการ (8 และ 9 ธ.ค.) ซึ่งบอกแค่หัวข้อ · <b>แพตช์โน้ตตัวเต็มยังไม่ออก</b> ออกเมื่อไรจะเติมรายละเอียดในหน้านี้
        </p>
      </header>

      {/* ---------------- Lutie ---------------- */}
      <section id="lutie" className="evsec evsec--cyan">
        <p className="evsec__tag">NEW AREA</p>
        <h2 className="evsec__title">Lutie · Lutie Field · Toy Factory</h2>
        <p className="evsec__lead">
          เมืองหิมะ Lutie เปิดพร้อมทุ่งรอบเมืองและดันเจี้ยนโรงงานของเล่น 2 ชั้น · Ribello ของ <Link href="/news/patch-2026-12-03#snowy">Snowy Gifts</Link> ที่ Lutie
          {' '}<NaviCopy cmd="/navi xmas 146/134" /> เริ่มตั้งแต่วันนี้
        </p>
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
          รายชื่อมอน เลเวล และจำนวน มาจากฐานข้อมูลเดิมของเว็บ <b>ยังไม่ได้เทียบกับไฟล์เกมรอบ 10 ธ.ค.</b> · การ์ด Cookie, Christmas Cookie, Mystcase, Cruiser และ Hatii Bebe
          ขึ้นเป็นการ์ดที่หาได้แล้วในหน้า <Link href="/database/cards">การ์ด</Link> · ดูทุกแมพบน <Link href="/database/world-map">แผนที่โลก</Link>
        </p>
        <Pending>เควสในเมือง Lutie, NPC ร้านค้า, พิกัดทางเข้า Toy Factory และมอนที่เปลี่ยนในเซิร์ฟ Global รอแพตช์โน้ตและไฟล์เกม</Pending>
      </section>

      <AdSlot slot="bonus" />

      {/* ---------------- Card Exchange ---------------- */}
      <section id="card-exchange" className="evsec evsec--yellow">
        <p className="evsec__tag">EVENT</p>
        <h2 className="evsec__title">Card Exchange Event</h2>
        <p className="evsec__lead">ประกาศแจ้งเตือน 9 ธ.ค. บอกแค่ชื่ออีเวนต์</p>
        <Pending>NPC, วิธีแลก, การ์ดที่แลกได้ และวันจบ รอประกาศอีเวนต์</Pending>
        <p className="muted" style={{ fontSize: 13.5 }}>
          ยังไม่รู้ว่าเกี่ยวกับ Card Exchange Machine ของ <Link href="/news/patch-2026-12-03#white-festa">White Festa</Link> ที่ Aldebaran หรือไม่ · White Festa ยังเล่นได้ถึง 7 ม.ค.
        </p>
      </section>

      {/* ---------------- Advent ---------------- */}
      <section id="advent" className="evsec evsec--pink">
        <p className="evsec__tag">COMING SOON</p>
        <h2 className="evsec__title">9 Days Advent Calendar</h2>
        <p className="evsec__lead">
          <b>16–24 ธ.ค. 2569</b> (วันตามเวลา UTC) · ประกาศจัดไว้ในหัวข้อ &ldquo;เร็วๆ นี้&rdquo; ยังไม่เริ่มในแพทช์นี้
        </p>
        <Pending>ของรางวัลแต่ละวัน วิธีรับ และเวลาเริ่ม–จบแบบเวลาไทย รอประกาศ</Pending>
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
              <tr><td>เปิดเซิร์ฟ</td><td className="num">—</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>
            ประกาศไม่บอกเวลาเปิด · ของใน Kafra Shop บางชิ้นอาจหมดรอบหลังปิดปรับปรุง ดูวันหมดเขตในร้าน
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
            <strong>White Festa · Snowy Gifts · Find the Santa</strong>
            <small>เควสหิมะที่ Aldebaran ถึง 7 ม.ค. · รับถุงของขวัญ Ribello ถึง 25 ธ.ค. · หา Santa เสาร์อาทิตย์ถึง 28 ธ.ค.</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
      </section>

      <p className="source-note" style={{ marginTop: 20 }}>
        <strong>ที่มา:</strong> ประกาศ Discord ทางการ Ragnarok Zero: Global &ldquo;Scheduled Maintenance – December 10, 2026&rdquo; (8 ธ.ค. 2569) และ
        &ldquo;Scheduled Maintenance Reminder – December 10, 2026&rdquo; (9 ธ.ค. 2569) · มอนในแต่ละแมพจากฐานข้อมูลของเว็บ (rozerodb) ยังไม่ได้เทียบกับไฟล์เกม 10 ธ.ค. ·
        หน้านี้เป็นสรุปแปล ไม่ใช่ประกาศทางการ
      </p>
    </main>
  );
}
