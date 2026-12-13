'use client';

// The homepage's "ของที่ตามหา" box. Drawn only for a browser that has a list:
// a first-time visitor should not meet an empty box asking to be filled.

import Link from 'next/link';
import ItemIcon from '@/components/ItemIcon';
import { useWishlist } from '@/lib/use-wishlist';
import { wishHref } from '@/lib/wishlist';

const SHOWN = 6;

export default function HomeWish() {
  const list = useWishlist();
  if (!list?.length) return null;
  return (
    <section className="homewish" aria-labelledby="homewish-h">
      <h2 id="homewish-h" className="homewish__h"><span aria-hidden="true">★</span> ของที่คุณตามหา</h2>
      <ul className="homewish__list">
        {list.slice(0, SHOWN).map((w) => (
          <li key={w.id}>
            <Link href={wishHref(w)}>
              <ItemIcon iconUrl={w.icon} category={null} size={24} />
              {w.name}
            </Link>
          </li>
        ))}
        {list.length > SHOWN && <li className="muted">และอีก {list.length - SHOWN} ชิ้น</li>}
      </ul>
      <Link className="homewish__go" href="/tools/wishlist">ไปแมพไหนดี ▶</Link>
    </section>
  );
}
