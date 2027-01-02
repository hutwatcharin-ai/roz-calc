// app/guides/codes/page.tsx
//
// The redeem codes, in one Thai page. They exist scattered across launch
// announcements and one English fan guide; nobody has put them in front of a
// Thai player with instructions and an honest note that most launch codes
// expire. Facts only -- the code strings and where they land -- written here
// rather than lifted, and the source is credited below.
import './page.css';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import Caveat from '@/components/Caveat';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import NaviCopy from '@/components/NaviCopy';
import { ADVENT_CODES_END, ADVENT_DAYS, ADVENT_START, adventState } from '@/lib/advent-codes';

// The Advent days open by the clock, so the page is rebuilt hourly.
export const revalidate = 3600;

export const metadata = {
  title: 'โค้ดรับของ Ragnarok Zero (Coupon Code)',
  description:
    'โค้ดคูปอง Ragnarok Zero Global ครบ 27 โค้ด แยกชัดว่าอันไหนยังใช้ได้ (ROZGTH THAIROZG ROZGHYPE) อันไหนปิดไปแล้ว โค้ด Advent Calendar 16–24 ธ.ค. พร้อมวิธีกรอก — ของเข้าเมลในเกม (RODEX) ไม่ใช่กระเป๋า',
};

// Verbatim strings, because a code with a letter changed is not a code.
//
// Three sources, and they agree where they overlap. The launch batch came
// from an English fan guide dated 31 Aug; the four Thai codes came from Thai
// players on 4 Sep; and on 8 Sep a French Zero guide (roz-global.info) was
// found to carry the same 22 codes with a start date, an end date and a
// status for each. It lists exactly the same four as newest, which is two
// independent sources arriving at the same answer.
//
// That third source is what lets this page stop saying "most of these are
// probably dead" and say which ones. It is still one source for the dates,
// so the page says so and says when it was read.
const EXPIRED_ON = '3 ก.ย. 2026';
const EXPIRED_LATER_ON = '5 ก.ย. 2026';

/** Reported still working, newest first. */
const LIVE_CODES = ['ROZGTH', 'ROZGHYPE', 'THAIROZG', 'ROZGISHERE'];

/** Reported closed on 3 Sep 2026. Kept on the page: a reader who finds one
 *  of these elsewhere should be able to see here that it is spent, rather
 *  than wonder whether we simply missed it. */
const EXPIRED_CODES = [
  'RETURNTOZERO',
  'ROZGERMANY',
  'WELCOME',
  'PORING777',
  'ROZERO2026',
  'DAILYGIFT',
  'OPENZERO',
  'GETREADY',
  'STARTNOW',
  'STARTINGANEW',
  'GRANDLAUNCH',
  'ADVENTUREZERO',
  'ZEROTOINFINITY',
];

/** Ended 5 Sep 2026: the French guide moved these from live to expired, and
 *  its own end dates are all in the past. Re-read 29 Sep 2026. */
const EXPIRED_LATER_CODES = ['THAIEVENT', 'ZEROSTART', 'MIDGARD2026', 'ROZGCREATOR', 'ROZGLAUNCH'];

/** Kumamon Photo-Op community milestones, all five unlocked (official
 *  Discord, 29 Oct 2026). Redeem before 1 Dec 2026 6:59 AM as announced --
 *  the hour reads as Thai time (23:59 UTC 30 Nov), the same 7-hour shift the
 *  maintenance notices use. What each code gives was not announced. */
const KUMAMON_CODES = ['KUMAMON20', 'KUMAMON30', 'KUMAMON40', 'KUMAMON50', 'KUMAMON60'];
const KUMAMON_UNTIL = '1 ธ.ค. 2569 06:59 น.';
/** Kumamon codes passed their end time on 1 Dec 2026; kept as spent. */

export default function CodesPage() {
  const now = Date.now();
  const adventOver = now >= ADVENT_CODES_END;
  const adventOut = adventOver ? 0 : ADVENT_DAYS.filter((d) => d.code).length;
  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'หน้าแรก', path: '/' },
          { name: 'ไกด์', path: '/guides' },
          { name: 'โค้ดรับของ', path: '/guides/codes' },
        ])}
      />
      <PageHeader
        title="โค้ดรับของ Ragnarok Zero"
        lead={<>โค้ดชุดเปิดเซิร์ฟ <strong>ปิดไปแล้ว {EXPIRED_CODES.length + EXPIRED_LATER_CODES.length} โค้ด</strong> ({EXPIRED_CODES.length} โค้ดเมื่อ {EXPIRED_ON} อีก {EXPIRED_LATER_CODES.length} โค้ดเมื่อ {EXPIRED_LATER_ON}) เหลือที่มีรายงานว่ายังใช้ได้ {LIVE_CODES.length} โค้ด · โค้ด Kumamon {KUMAMON_CODES.length} โค้ดหมดเขตแล้ว {KUMAMON_UNTIL}</>}
      />

      <div className="gtiles" style={{ marginBottom: 16 }}>
        <div className="gtile">
          <span className="gtile__k">ยังใช้ได้</span>
          <span className="gtile__v">{LIVE_CODES.length + adventOut}</span>
          <span className="gtile__s">{adventOut ? `ชุด 3 ก.ย. ${LIVE_CODES.length} · Advent ${adventOut}` : 'ชุด 3 ก.ย.'}</span>
        </div>
        <div className="gtile">
          <span className="gtile__k">ปิดแล้ว</span>
          <span className="gtile__v" style={{ color: 'var(--faint)' }}>{EXPIRED_CODES.length + EXPIRED_LATER_CODES.length + KUMAMON_CODES.length + (adventOver ? ADVENT_DAYS.filter((d) => d.code).length : 0)}</span>
          <span className="gtile__s">เก็บไว้ให้เช็ก</span>
        </div>
        <div className="gtile">
          <span className="gtile__k">ของเข้าที่</span>
          <span className="gtile__v">RODEX</span>
          <span className="gtile__s">เมลในเกม ไม่ใช่กระเป๋า</span>
        </div>
      </div>

      <div className="card card--cyan" id="advent" style={{ marginTop: 14 }}>
        <h2 className="section-title">
          {adventOver ? 'โค้ด Advent Calendar หมดเขตแล้ว' : now < ADVENT_START ? 'โค้ด Advent Calendar เริ่ม 16 ธ.ค.' : 'โค้ด Advent Calendar'}
        </h2>
        <p style={{ marginTop: 0 }}>
          แจกวันละ 1 โค้ด 16–24 ธ.ค. 2569 ออกตั้งแต่ <strong>07:00 น.</strong> ของแต่ละวัน · ทุกโค้ดใช้ได้ถึง <strong>1 ม.ค. 2570 ก่อน 07:00 น.</strong>
        </p>
        <ul className="advent">
          {ADVENT_DAYS.map((d) => {
            const state = adventState(d, now);
            return (
              <li key={d.day} className={`advent__day advent__day--${state}`}>
                <span className="advent__date">{d.day} ธ.ค.</span>
                {state === 'out' && d.code ? (
                  <>
                    <NaviCopy cmd={d.code} />
                    {d.reward && <span className="advent__reward">ได้ {d.reward}</span>}
                  </>
                ) : (
                  <span className="advent__wait">
                    {state === 'waiting' ? 'ยังไม่ถึงวัน' : state === 'unlisted' ? 'ดูที่เว็บทางการ' : d.code ?? 'หมดเขต'}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>
          โค้ดออกที่ <a href="https://roz.mygnjoy.com/en" target="_blank" rel="noopener">เว็บทางการ</a> เราจะเอามาลงที่นี่ให้กดก๊อป ·
          ของในกล่องดูจากประวัติกรอกโค้ดในบัญชีจริง (ประกาศไม่ได้บอกไว้) · ที่มา{' '}
          <a href="https://roz.mygnjoy.com/en/news/update/222" target="_blank" rel="noopener">Update Notice 10 ธ.ค.</a>
        </p>
      </div>

      <div className="card card--cyan" style={{ marginTop: 14 }}>
        <h2 className="section-title">ยังใช้ได้ ลองชุดนี้ก่อน</h2>
        <div className="codegrid codegrid--live" style={{ marginTop: 10 }}>
          {LIVE_CODES.map((code) => (
            <NaviCopy key={code} cmd={code} />
          ))}
        </div>
        <ol className="gsteps" style={{ marginTop: 14 }}>
          <li>กดที่โค้ดเพื่อก๊อป (ถ้าพิมพ์เอง ใช้ตัวพิมพ์ใหญ่ทั้งหมด)</li>
          <li>กรอกในหน้าคูปองของบัญชี GNJOY ของคุณ</li>
          <li>เข้าเกม เปิด<strong>เมล (RODEX)</strong> แล้วกดรับของ</li>
        </ol>
      </div>

      <div className="card" id="kumamon" style={{ marginTop: 14 }}>
        <h2 className="section-title">โค้ด Kumamon หมดเขต {KUMAMON_UNTIL}</h2>
        <div className="codegrid" style={{ marginTop: 10 }}>
          {KUMAMON_CODES.map((code) => (
            <code key={code} className="codegrid__item mono codegrid__item--dead">{code}</code>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>
          รางวัลจากกิจกรรมถ่ายรูปกับ Kumamon (15–29 ต.ค.) ผู้เล่นทำครบทุกเป้า ทีมงานเลยปล่อยครบ {KUMAMON_CODES.length} โค้ด ·
          ประกาศใน Discord ทางการ 29 ต.ค. · ไม่ได้บอกว่าแต่ละโค้ดได้อะไร
        </p>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2 className="section-title">ปิดไปแล้วเมื่อ {EXPIRED_LATER_ON}</h2>
        <div className="codegrid" style={{ marginTop: 10 }}>
          {EXPIRED_LATER_CODES.map((code) => (
            <code key={code} className="codegrid__item mono codegrid__item--dead">{code}</code>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>
          {EXPIRED_LATER_CODES.length} โค้ด · ชุดนี้เคยอยู่ในกลุ่มที่ใช้ได้ ไกด์ฝรั่งเศสลงวันจบเป็น 5 ก.ย.
        </p>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2 className="section-title">ปิดไปแล้วเมื่อ {EXPIRED_ON}</h2>
        <div className="codegrid" style={{ marginTop: 10 }}>
          {EXPIRED_CODES.map((code) => (
            <code key={code} className="codegrid__item mono codegrid__item--dead">{code}</code>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>
          {EXPIRED_CODES.length} โค้ด · เก็บไว้ให้ดูเฉย ๆ ถ้าไปเจอโค้ดพวกนี้ที่อื่นจะได้รู้ว่าหมดแล้ว ไม่ใช่เราตกหล่น
        </p>
      </div>

      <Caveat label="เชื่อได้แค่ไหน">
        ตัวโค้ดมาจากสามทาง และตรงกันตรงที่ทับซ้อน: ไกด์ภาษาอังกฤษของผู้เล่น (Ragnarok Zero Guide โดย Lymd ฉบับ 1.2 · 31 ส.ค. 2026),
        ผู้เล่นไทยส่งมาให้ 4 ก.ย. 2026 และไกด์ภาษาฝรั่งเศส roz-global.info ที่อ่านเมื่อ 8 ก.ย. และอ่านซ้ำ 29 ก.ย. 2026 ·
        <strong>ส่วนวันหมดอายุมาจากแหล่งเดียว</strong> คือไกด์ฝรั่งเศส ซึ่งลงวันเริ่มและวันจบไว้ทุกโค้ด เว็บนี้ไม่ได้กรอกทดสอบเอง
        ถ้าโค้ดในชุดบนใช้ไม่ได้แล้วหรือชุดล่างยังใช้ได้อยู่ บอกมาได้ · ของที่ได้ต่อโค้ดไม่มีใครประกาศไว้ครบ เราจึงไม่ระบุ
      </Caveat>

      <p className="muted" style={{ marginTop: 16 }}>
        ดูต่อ: <Link href="/guides/farm-guide">จุดฟาร์มแนะนำ</Link> ·{' '}
        <Link href="/tools/leveling-spots">ฟาร์มที่ไหนดี</Link>
      </p>
    </main>
  );
}
