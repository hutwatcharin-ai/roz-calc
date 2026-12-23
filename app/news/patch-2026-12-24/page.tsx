// app/news/patch-2026-12-24/page.tsx
//
// The 24 Dec 2026 update, written the day before from the official Discord
// reminder (22-23 Dec 2026, via the owner's news server) and the maintenance
// notice (roz.mygnjoy.com/en/news/notice/232). The notice lists only names and
// says details come separately, so every section says plainly what is still
// unknown. Fill the "รอข้อมูล" lines in when the Update Notice is out.
// UTC is converted to Thai (+7): 01:00 UTC = 08:00.
import '../patch-2026-10-01/page.css';
import '../events-2026-10/page.css';
import '../patch-2026-10-29/page.css';
import '../patch-2026-12-10/page.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

const PATH = '/news/patch-2026-12-24';
const PUBLISHED = '2026-12-23T20:00:00+07:00';
const MODIFIED = '2026-12-23T20:00:00+07:00';

export const metadata: Metadata = {
  title: 'แพทช์ 24 ธ.ค. 2569 Ragnarok Zero — MVP ใหม่ Hatii กับ Stormy Knight, Christmas Special, Izlude Undersea Dungeon 2F',
  description:
    'Ragnarok Zero Global อัปเดต 24 ธันวาคม 2569 (ปิดปรับปรุงเริ่ม 08:00 น. เวลาไทย): MVP ใหม่ Hatii และ Stormy Knight · อีเวนต์ Christmas Special, Year End Rush, Song of Ice and Wind, Reset Cat Returns · Memorial Dungeon Izlude Undersea Dungeon 2F · อุปกรณ์ Memorial Lv 80 · ฟีเจอร์กล่องยากับอัญมณี · แก้แล็ก WoE',
};

function Pending({ children }: { children: React.ReactNode }) {
  return <p className="p1210-wait"><span className="p1210-wait__tag">รอข้อมูล</span> {children}</p>;
}

const EVENTS = ['Ragnarok Zero Global Christmas Special 2026', 'Year End Rush', 'Song of Ice and Wind', 'Reset Cat Returns'];

export default function Patch20261224() {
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
        <h1 className="pagehead__title">MVP ใหม่ 2 ตัว · อีเวนต์คริสต์มาส · Izlude Undersea 2F</h1>
        <p className="evhero__date">
          <span className="evhero__live">แจ้งล่วงหน้า</span> พฤหัส 24 ธ.ค. ปิดปรับปรุงเริ่ม 08:00 น. · เวลาเปิดเซิร์ฟยังไม่ประกาศ
        </p>
        <ul className="evtiles">
          <li><a href="#mvp"><span className="p1210-glyph">👑</span><span>MVP ใหม่ 2 ตัว</span><small>Hatii · Stormy Knight</small></a></li>
          <li><a href="#events"><span className="p1210-glyph">🎅</span><span>อีเวนต์ใหม่ 4 อย่าง</span><small>Christmas Special · Year End Rush</small></a></li>
          <li><a href="#content"><span className="p1210-glyph">🗝</span><span>ดันเจี้ยนและฟีเจอร์ใหม่</span><small>Izlude Undersea 2F · กล่องยา</small></a></li>
          <li><a href="#maint"><span className="p1210-glyph">⏱</span><span>ปิดปรับปรุง · ที่จบ · แก้บั๊ก</span><small>ซื้อของ Kafra Shop ก่อนปิด</small></a></li>
        </ul>
        <p className="muted evhero__src">
          สรุปจากประกาศ Discord ทางการ (เตือนปิดปรับปรุง) และ <a href="https://roz.mygnjoy.com/en/news/notice/232" target="_blank" rel="noopener">ประกาศปิดปรับปรุง 24 ธ.ค.</a> · ประกาศมีแค่ชื่อ ยังไม่มีรายละเอียด
        </p>
      </header>

      {/* ---------------- MVP ---------------- */}
      <section id="mvp" className="evsec evsec--pink">
        <p className="evsec__tag">NEW MVP</p>
        <h2 className="evsec__title">MVP ใหม่ · Hatii และ Stormy Knight</h2>
        <p className="evsec__lead">
          แพทช์นี้เพิ่ม MVP 2 ตัว ชื่อ <b>Hatii</b> และ <b>Stormy Knight</b> · ใน Lutie Field มี Hatii Bebe อยู่แล้วตั้งแต่{' '}
          <Link href="/news/patch-2026-12-10#lutie">แพทช์ 10 ธ.ค.</Link>
        </p>
        <Pending>เกิดที่แมพไหน เวลารีสปอน เลเวล และของที่ดรอป ประกาศไม่ได้บอก · ข้อมูลของมอนสองตัวนี้จะขึ้นในฐานข้อมูลหลังแพทช์ลงจริงและเราอ่านไฟล์เกมได้</Pending>
      </section>

      <AdSlot slot="bonus" />

      {/* ---------------- Events ---------------- */}
      <section id="events" className="evsec evsec--yellow">
        <p className="evsec__tag">NEW EVENTS</p>
        <h2 className="evsec__title">อีเวนต์ใหม่ 4 อย่าง</h2>
        <ul className="p1210-xchg">
          {EVENTS.map((e) => (
            <li key={e} className="card">
              <span className="p1210-xchg__head"><strong>{e}</strong></span>
            </li>
          ))}
        </ul>
        <Pending>วิธีเล่น ของรางวัล และวันจบของทั้ง 4 อีเวนต์ ประกาศยังมีแค่ชื่อ · &ldquo;Reset Cat Returns&rdquo; น่าจะเป็นรอบใหม่ของ Reset Cat ที่เคยรีเซ็ตฟรีใน <Link href="/news/patch-2026-11-12">แพทช์ 12 พ.ย.</Link> (เป็นการเดาจากชื่อ)</Pending>
      </section>

      {/* ---------------- Content ---------------- */}
      <section id="content" className="evsec evsec--cyan">
        <p className="evsec__tag">NEW CONTENT</p>
        <h2 className="evsec__title">ดันเจี้ยนและฟีเจอร์ใหม่</h2>
        <ul className="evsteps" style={{ listStyle: 'disc' }}>
          <li><b>Memorial Dungeon ใหม่ · Izlude Undersea Dungeon 2F</b> · ชั้นก่อนหน้าดูได้ที่ <Link href="/guides/memorial-dungeons">คู่มือ Memorial Dungeon</Link></li>
          <li><b>อุปกรณ์ Memorial Dungeon เลเวล 80</b> · ชุดอุปกรณ์รุ่นถัดจากเลเวล 70 ที่เปิดใน <Link href="/news/patch-2026-11-12">แพทช์ 12 พ.ย.</Link></li>
          <li><b>ฟีเจอร์กล่องยาและกล่องอัญมณี (Potion and Gemstone Box)</b></li>
          <li><b>KP Shop ชุดใหม่ · Wonder Costume Collection</b></li>
        </ul>
        <Pending>พิกัดทางเข้า มอนในดัน รายการอุปกรณ์เลเวล 80 วิธีใช้กล่องยา/อัญมณี และราคาชุดคอสตูม ประกาศไม่ได้บอก</Pending>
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
              <tr><td>เปิดเซิร์ฟ</td><td className="num">ยังไม่ประกาศ</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>
            ทีมงานบอกว่าเวลานี้ยังไม่แน่นอนและอาจเลื่อน · ระหว่างปิดเข้าเกมไม่ได้ · แนะนำให้ออกจากเกมก่อนเวลาเพื่อกันข้อมูลตัวละครหาย ·
            ดูวันหมดเขตของแพ็กเกจและของใน Kafra Shop แล้วซื้อให้เสร็จก่อนปิด เพราะของอาจเปลี่ยนหลังปิดปรับปรุง
          </p>
        </div>

        <h3 className="evh">อีเวนต์ที่จบรอบนี้</h3>
        <Link href="/news/patch-2026-12-10#card-exchange" className="pevents">
          <span className="pevents__tag">จบ 24 ธ.ค.</span>
          <span className="pevents__body">
            <strong>Card Exchange Event</strong>
            <small>แลกการ์ดที่ตู้ใน Comodo ให้เสร็จก่อนปิดปรับปรุง</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        <Link href="/news/patch-2026-12-03#snowy" className="pevents">
          <span className="pevents__tag">จบ 24 ธ.ค.</span>
          <span className="pevents__body">
            <strong>Snowy Gifts Login Event</strong>
            <small>ประกาศนี้ลงว่าจบรอบนี้ · ก่อนหน้านี้เราเขียนว่ารับถุง Ribello ถึง 25 ธ.ค. ให้ยึดประกาศล่าสุด รับให้เสร็จก่อนปิด</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>

        <h3 className="evh">แก้บั๊กและระบบ</h3>
        <ul className="evsteps" style={{ listStyle: 'disc' }}>
          <li>แก้ปัญหาประสิทธิภาพ (แล็ก) ช่วง War of Emperium</li>
          <li>แก้ Elemental Converter ถูกหักไม่ถูกต้องตอนออโต้ล่า (Auto-Hunt)</li>
        </ul>
        <p className="muted" style={{ fontSize: 13.5 }}>
          สองข้อนี้ตรงกับเรื่องที่ทีมงานบอกว่ากำลังดูใน <Link href="/news/notice-2026-12-21">ประกาศ 21 ธ.ค.</Link> · จะแก้หายจริงไหม ต้องรอเล่นหลังแพทช์
        </p>

        <h3 className="evh">ที่ยังเล่นได้ต่อ</h3>
        <Link href="/news/patch-2026-12-03" className="pevents">
          <span className="pevents__tag">ถึง 7 ม.ค.</span>
          <span className="pevents__body">
            <strong>White Festa · Find the Santa</strong>
            <small>เควสหิมะที่ Aldebaran ถึง 7 ม.ค. · หา Santa เสาร์อาทิตย์ถึง 28 ธ.ค.</small>
          </span>
          <span className="pevents__go" aria-hidden="true">▶</span>
        </Link>
        <p className="muted" style={{ fontSize: 13.5 }}>
          โค้ด Advent วันที่ 9 (วันสุดท้าย) ออก 24 ธ.ค. ดูที่ <Link href="/guides/codes#advent">หน้าโค้ด</Link>
        </p>
      </section>

      <p className="source-note" style={{ marginTop: 20 }}>
        <strong>ที่มา:</strong> ประกาศ Discord ทางการ &ldquo;Scheduled Maintenance Reminder – December 24, 2026&rdquo; (22–23 ธ.ค. 2569) ·
        <a href="https://roz.mygnjoy.com/en/news/notice/232" target="_blank" rel="noopener">[Notice] Scheduled Maintenance – December 24, 2026</a> ·
        ทีมงานบอกว่ารายละเอียดของแพทช์จะประกาศแยก หน้านี้จะเติมเมื่อประกาศออก · หน้านี้เป็นสรุปแปล ไม่ใช่ประกาศทางการ
      </p>
    </main>
  );
}
