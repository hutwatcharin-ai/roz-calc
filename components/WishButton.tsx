'use client';

// The ☆ ตามหา button under an item's name (owner, 13 Dec 2026). `drops` is
// only for the count: it says how many starred things no monster gives, which
// decides whether crafted items get broken into materials next.

import './pixel-fx.css';
import { useState } from 'react';
import Link from 'next/link';
import { track } from '@/lib/analytics';
import { pressWish, useWishlist } from '@/lib/use-wishlist';
import { WISH_LIMIT, type WishKind } from '@/lib/wishlist';

export default function WishButton({ kind, id, name, icon, drops }: { kind: WishKind; id: number; name: string; icon: string | null; drops: boolean }) {
  const list = useWishlist();
  const [problem, setProblem] = useState<string | null>(null);
  const [pop, setPop] = useState(0);
  const on = list?.some((w) => w.id === id) ?? false;

  function press() {
    const result = pressWish({ kind, id, name, icon, at: Date.now() });
    setPop((n) => (result === 'added' ? n + 1 : 0));
    if (result === 'added') track(drops ? 'wish_add' : 'wish_add_nodrop', { item_id: id, item_kind: kind });
    if (result === 'removed') track('wish_remove', { item_id: id, item_kind: kind });
    setProblem(
      result === 'full'
        ? `รายการเต็มแล้ว (${WISH_LIMIT} ชิ้น) เอาบางชิ้นออกก่อน`
        : result === 'blocked'
          ? 'เบราว์เซอร์นี้ไม่ให้เว็บบันทึกข้อมูล เลยจำรายการไม่ได้'
          : null,
    );
  }

  return (
    <div className="wish">
      <button type="button" className={on ? 'wish__btn is-on' : 'wish__btn'} aria-pressed={on} onClick={press}>
        <span className="wish__star" aria-hidden="true">{on ? '★' : '☆'}{pop > 0 && <i key={pop} className="pfx pfx--star" />}</span>
        {on ? 'ตามหาอยู่' : 'ตามหาชิ้นนี้'}
      </button>
      {list && list.length > 0 && (
        <Link className="wish__go" href="/tools/wishlist">ดูว่าไปแมพไหนดี ({list.length}) ▶</Link>
      )}
      <span className="wish__problem" role="status">{problem}</span>
    </div>
  );
}
