// app/news/notice-2026-12-21/page.tsx
//
// The 21 Dec 2026 community notice (official Facebook page): what the team
// says it is looking into. No dates and no in-game change yet, and written
// that way.
import '../patch-2026-10-01/page.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

export const revalidate = 86400;

const PATH = '/news/notice-2026-12-21';
const PUBLISHED = '2026-12-21T18:00:00+07:00';
const OFFICIAL = 'https://www.facebook.com/share/p/18XyGrForV/';
const FORM = 'https://forms.gle/R9tDrkPvZbVSkHsg8';

export const metadata: Metadata = {
  title: 'ประกาศ 21 ธ.ค. Ragnarok Zero Global — แล็ก WoE, Elemental Converter, คอสตูมซ้ำ',
  description:
    'ทีมงาน Ragnarok Zero Global แจ้งเรื่องที่กำลังดูอยู่ (21 ธ.ค. 2569): อาการแล็กตอน WoE, ปัญหา Elemental Converter, กิจกรรม PvP และคอสตูมอีเวนต์ซ้ำ ยังไม่มีวันแก้',
};

const TOPICS = [
  { name: 'WoE แล็ก', body: 'ตอนกิลด์ตีกันคนเยอะ มีแล็ก เฟรมตก และกดแล้วตอบสนองช้า', status: 'กำลังปรับปรุง จะใส่เร็ว ๆ นี้' },
  { name: 'Elemental Converter', body: 'ปัญหาของ Elemental Converter ตามที่ผู้เล่นแจ้ง (ประกาศไม่ได้บอกอาการ)', status: 'กำลังแก้ คาดว่าเสร็จเร็วมาก' },
  { name: 'PvP และเนื้อหาเลเวลสูง', body: 'ผู้เล่นขอกิจกรรมแข่งขันหรือเล่นเป็นกลุ่มนอกเหนือจาก WoE', status: 'รับไว้พิจารณาในแผนเนื้อหาอนาคต' },
  { name: 'คอสตูมอีเวนต์ซ้ำ', body: 'คอสตูมซ้ำกินช่องกระเป๋าและคลัง', status: 'กำลังหาวิธีให้จัดการง่ายขึ้น' },
];

export default function NoticePage() {
  return (
    <main className="shell" style={{ paddingBlock: 32, maxWidth: 1000 }}>
      <JsonLd data={breadcrumbJsonLd([{ name: 'หน้าแรก', path: '/' }, { name: 'ข่าว', path: '/news' }, { name: 'ประกาศ 21 ธ.ค.', path: PATH }])} />
      <JsonLd data={articleJsonLd({ path: PATH, headline: String(metadata.title), description: String(metadata.description), datePublished: PUBLISHED, dateModified: PUBLISHED })} />
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/">หน้าแรก</Link>
        <span className="crumbs__sep" aria-hidden="true">›</span>
        <Link href="/news">ข่าว</Link>
        <span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">ประกาศ 21 ธ.ค.</span>
      </nav>

      <header className="phero">
        <p className="phero__date">ประกาศจากทีมงาน · 21 ธ.ค. 2569</p>
        <h1 className="phero__title">ทีมงานกำลังดูเรื่องอะไรอยู่</h1>
        <p className="phero__lead">
          สรุปเสียงผู้เล่นที่ทีมงานรับไปแล้ว · <strong>ยังไม่มีกำหนดวันแก้ และยังไม่มีอะไรเปลี่ยนในเกม</strong>
        </p>
      </header>

      <div style={{ overflowX: 'auto', marginTop: 24 }}>
        <table className="stat-table">
          <thead><tr><th scope="col">เรื่อง</th><th scope="col">ปัญหา</th><th scope="col">ทีมงานบอกว่า</th></tr></thead>
          <tbody>
            {TOPICS.map((t) => (
              <tr key={t.name}><th scope="row">{t.name}</th><td>{t.body}</td><td>{t.status}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ marginTop: 16 }}>บางเรื่องต้องใช้เวลาพัฒนาและทดสอบ ทีมงานจะอัปเดตอีกครั้งเมื่อมีข้อมูล</p>
      <p>
        แจ้งความเห็นต่อ: <a href={FORM} target="_blank" rel="noopener noreferrer">แบบฟอร์มของทีมงาน</a>
        {' · '}
        <a href={OFFICIAL} target="_blank" rel="noopener noreferrer">ประกาศต้นฉบับ (อังกฤษ)</a>
      </p>

      <AdSlot slot="bonus" />
    </main>
  );
}
