// app/updates/page.tsx
//
// Everything the site has added, newest first, by month (owner, 3 Dec 2026).
// The homepage "ใหม่ในเว็บ" box shows the first rows of the same file, so a
// row added to data/site-updates.json lands in both.
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { thaiDate } from '@/lib/costume-drops-tw';
import siteUpdates from '@/data/site-updates.json';
import './page.css';

export const metadata = {
  title: 'ใหม่ในเว็บ: เว็บนี้เพิ่มอะไรไปแล้วบ้าง',
  description: 'รายการทุกอย่างที่ rozerothai.com เพิ่มและแก้ เรียงจากใหม่ไปเก่า แยกตามเดือน กดไปดูหน้านั้นได้เลย',
};

type Update = { date: string; href: string; title: string; note: string };

const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const monthTh = (ym: string) => `${MONTHS[Number(ym.slice(5)) - 1]} ${Number(ym.slice(0, 4)) + 543}`;

/** Rows under a key, keys newest first; the file's order is kept inside each. */
function groupBy(rows: Update[], key: (u: Update) => string): [string, Update[]][] {
  const out = new Map<string, Update[]>();
  for (const u of rows) out.set(key(u), [...(out.get(key(u)) ?? []), u]);
  return [...out].sort(([a], [b]) => b.localeCompare(a));
}

export default function UpdatesPage() {
  const rows = siteUpdates.items as Update[];
  const months = groupBy(rows, (u) => u.date.slice(0, 7));
  const oldest = rows.map((u) => u.date).sort()[0];
  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <JsonLd data={breadcrumbJsonLd([{ name: 'หน้าแรก', path: '/' }, { name: 'ใหม่ในเว็บ', path: '/updates' }])} />
      <p className="arckicker">UPDATES · ใหม่ในเว็บ</p>
      <PageHeader title="เว็บนี้เพิ่มอะไรไปแล้วบ้าง" lead={`${rows.length} รายการ ตั้งแต่ ${thaiDate(oldest)} กดชื่อเพื่อไปดูหน้านั้น`} />

      <nav className="upd__jump" aria-label="เลือกเดือน">
        {months.map(([ym, list]) => (
          <a key={ym} href={`#m-${ym}`}>{monthTh(ym)} <small>{list.length}</small></a>
        ))}
      </nav>

      {months.map(([ym, list]) => (
        <section key={ym} id={`m-${ym}`} className="upd__month" aria-labelledby={`h-${ym}`}>
          <h2 id={`h-${ym}`}>▶ {monthTh(ym)}</h2>
          {groupBy(list, (u) => u.date).map(([date, day]) => (
            <div key={date} className="upd__day">
              <time dateTime={date}>{thaiDate(date)}</time>
              <ul>
                {day.map((u, i) => (
                  <li key={i}>
                    <Link href={u.href} prefetch={false}>{u.title}</Link>
                    <p>{u.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
