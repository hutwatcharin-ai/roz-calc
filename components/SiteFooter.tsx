// components/SiteFooter.tsx
//
// Brand block, the two section link lists, and the ways to reach the
// maintainer. The link lists are derived from lib/nav-links so a page that
// ships into the nav shows up here the same day -- the earlier hand-written
// "ทางลัด" list was already four pages behind the nav.
//
// The source credits that used to fill two of these columns moved to
// /about#sources (user, 2 Sep): a reader who wants to check where a number
// came from is on a monster page, not scrolling a footer; the footer only
// needs to point at the page that answers it.

import Link from 'next/link';
import { SECTION_LINKS } from '@/lib/nav-links';
import { getLastUpdated } from '@/lib/last-updated';
import { timeAgoTh } from '@/lib/time-ago';
import FooterSection from './FooterSection';

function LinkList({ links }: { links: typeof SECTION_LINKS.database }) {
  return (
    <ul className="sitefooter__list">
      {links
        .filter((link) => link.ready)
        .map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
    </ul>
  );
}

export default async function SiteFooter() {
  const lastUpdated = await getLastUpdated();

  return (
    <footer className="sitefooter">
      <div className="shell sitefooter__in">
        <div className="sitefooter__grid">
          <div className="sitefooter__brand">
            <Link href="/" className="brand__mark sitefooter__mark" aria-label="กลับหน้าแรก">
              RO ZERO<em>THAI</em>
            </Link>
            <p className="sitefooter__tagline">
              ฐานข้อมูลและเครื่องมือ <strong>Ragnarok Zero Global</strong> ภาษาไทย ทำโดยผู้เล่น
            </p>
            {lastUpdated && (
              <p className="sitefooter__fresh">
                <span className="sitefooter__dot" aria-hidden="true" />
                ข้อมูลอัปเดตล่าสุด {timeAgoTh(lastUpdated)}
              </p>
            )}
            <p className="sitefooter__note">
              ไม่ใช่เว็บทางการ และไม่ได้เกี่ยวข้องกับ Gravity หรือผู้ให้บริการเกม
            </p>
          </div>

          <FooterSection title="ฐานข้อมูล">
            <nav aria-label="ฐานข้อมูล"><LinkList links={SECTION_LINKS.database} /></nav>
          </FooterSection>

          <FooterSection title="เครื่องมือ">
            <nav aria-label="เครื่องมือ"><LinkList links={SECTION_LINKS.tools} /></nav>
          </FooterSection>

          {/* Split on purpose (user, 2 Sep): a bug report and an ad inquiry
              are different audiences reading the same footer -- a would-be
              advertiser landing on "แจ้งบั๊กที่ GitHub" reads as a hobby
              project with no business contact, and quietly leaves. */}
          <FooterSection title="เกี่ยวกับ">
            <ul className="sitefooter__list">
              <li><Link href="/news">ข่าวและแพทช์</Link></li>
              <li><Link href="/news/roadmap">ไทม์ไลน์อัปเดต</Link></li>
              <li><Link href="/updates">ใหม่ในเว็บ</Link></li>
              <li>
                <Link href="/about">เกี่ยวกับเว็บนี้</Link>
              </li>
              <li>
                <Link href="/about#sources">ตัวเลขมาจากไหน</Link>
              </li>
              <li>
                <a href="https://github.com/hutwatcharin-ai/roz-calc/issues" target="_blank" rel="noopener noreferrer">
                  แจ้งข้อมูลผิด (GitHub)
                </a>
              </li>
            </ul>
            {/* AdSense requires a reachable privacy policy; the footer is
                where readers look for one. */}
            <Link className="sitefooter__privacy" href="/privacy">นโยบายความเป็นส่วนตัว</Link>
            {/* The media kit, not a bare mailto: a price list answers most of
                what someone writing that email would have asked. Last in the
                column (owner, 24 Oct 2026). */}
            <Link className="sitefooter__adlink" href="/advertise">
              ลงโฆษณา / ติดต่อธุรกิจ →
            </Link>
          </FooterSection>
        </div>

        {/* Cabinet credit line (1 Oct 2026, arcade pass): decoration only. */}
        <p className="sitefooter__coin" aria-hidden="true">
          INSERT COIN <span>·</span> CREDIT 00 <span>·</span> PRESS START
        </p>
        <div className="sitefooter__bottom">
          <span>© {new Date().getFullYear()} RO Zero Thai · rozerothai.com</span>
          <span className="sitefooter__credit">
            ข้อมูลตรวจทานกับ{' '}
            <a href="https://rozerodb.com" target="_blank" rel="noopener noreferrer">rozerodb</a> ·{' '}
            <a href="https://ragnarokzero.net" target="_blank" rel="noopener noreferrer">ragnarokzero.net</a> ·{' '}
            <a href="https://midgardhub.com" target="_blank" rel="noopener noreferrer">midgardhub</a> ·{' '}
            <a href="https://github.com/rathena/rathena" target="_blank" rel="noopener noreferrer">rAthena</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
