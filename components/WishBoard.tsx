'use client';

// /tools/wishlist: the starred items, and where to go for them.

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ItemIcon from '@/components/ItemIcon';
import { track } from '@/lib/analytics';
import { pressWish, useWishlist } from '@/lib/use-wishlist';
import { isReturnVisit, wishHref, type Wish } from '@/lib/wishlist';
import type { WishAnswer, WishItem, WishSpot } from '@/lib/wish-answer';

const num = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: v < 1 ? 2 : 1 });

const WHY: Record<NonNullable<WishItem['why']>, string> = {
  'no-drop': 'เราไม่มีข้อมูลมอนที่ดรอปชิ้นนี้',
  closed: 'มอนที่ดรอปอยู่บนแมพที่ยังไม่เปิด',
  'no-spawn': 'มีมอนดรอป แต่เราไม่มีข้อมูลจุดเกิด',
};

function Monster({ spot }: { spot: WishSpot }) {
  return (
    <span className="wb__mon">
      {spot.monster.image && <img src={spot.monster.image} alt="" loading="lazy" />}
      <span>
        ตี <Link href={`/database/monsters/${spot.monster.id}`}>{spot.monster.name}</Link>
        {spot.monster.mvp && <b className="wb__mvp">MVP</b>}
        <small className="muted">
          {spot.monster.level !== null && `Lv ${spot.monster.level} · `}
          {spot.amount !== null ? `มี ${num(spot.amount)} ตัวบนแมพ` : 'ไม่รู้จำนวนบนแมพ'}
        </small>
      </span>
    </span>
  );
}

function Remove({ wish }: { wish: Wish }) {
  return (
    <button
      type="button"
      className="wb__x"
      aria-label={`เอา ${wish.name} ออกจากรายการ`}
      onClick={() => {
        if (pressWish(wish) === 'removed') track('wish_remove', { item_id: wish.id, item_kind: wish.kind });
      }}
    >
      ✕
    </button>
  );
}

export default function WishBoard() {
  const list = useWishlist();
  const [answer, setAnswer] = useState<WishAnswer | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const counted = useRef(false);
  // Sorted, so starring order does not change the request (or its cache).
  const ids = list ? list.map((w) => w.id).sort((a, b) => a - b).join(',') : null;

  useEffect(() => {
    if (!list?.length || counted.current) return;
    counted.current = true;
    track('wish_open', { items: list.length });
    if (isReturnVisit(list, new Date())) track('wish_return', { items: list.length });
  }, [list]);

  useEffect(() => {
    if (!ids) return;
    const stop = new AbortController();
    setFailed(false);
    fetch(`/api/wishlist?ids=${ids}`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((a: WishAnswer) => setAnswer(a))
      .catch(() => {
        if (!stop.signal.aborted) setFailed(true);
      });
    return () => stop.abort();
  }, [ids, tries]);

  if (!list) return <p className="muted wb__wait" role="status">กำลังเปิดรายการ…</p>;
  if (!list.length) {
    return (
      <section className="wb__empty">
        <p className="wb__emptyStar" aria-hidden="true">☆</p>
        <h2>ยังไม่มีของในรายการ</h2>
        <p>เปิดหน้าของที่อยากได้ แล้วกด <strong>☆ ตามหาชิ้นนี้</strong> ใต้ชื่อ กดหลายชิ้นได้ แล้วกลับมาดูว่าแมพไหนได้ของหลายชิ้นพร้อมกัน</p>
        <p className="wb__emptyGo">
          <Link className="btn" href="/database/cards">เลือกการ์ด</Link>
          <Link className="btn btn--quiet" href="/database/equipment">เลือกอุปกรณ์</Link>
          <Link className="btn btn--quiet" href="/database/items">เลือกวัตถุดิบ</Link>
        </p>
      </section>
    );
  }

  const info = new Map((answer?.items ?? []).map((i) => [i.id, i]));
  const wished = new Set(list.map((w) => w.id));
  const nameOf = (id: number) => info.get(id)?.name ?? list.find((w) => w.id === id)?.name ?? String(id);
  // A star taken off hides at once; the maps follow when the new answer lands.
  const maps = (answer?.maps ?? [])
    .map((m) => ({ ...m, hits: m.hits.filter((h) => wished.has(h.itemId)) }))
    .filter((m) => m.hits.length > 1);
  const farmable = list.filter((w) => info.get(w.id)?.best);
  const other = list.filter((w) => info.has(w.id) && !info.get(w.id)!.best);
  const waiting = list.filter((w) => !info.has(w.id));

  return (
    <div className="wb">
      {failed && (
        <p className="ceiling-note" role="alert">
          โหลดข้อมูลแมพไม่สำเร็จ รายการของคุณยังอยู่ครบ{' '}
          <button type="button" className="btn btn--quiet" onClick={() => setTries((n) => n + 1)}>ลองใหม่</button>
        </p>
      )}

      {farmable.length > 1 && (
        <section aria-labelledby="wb-maps">
          <h2 className="section-title" id="wb-maps">แมพที่ได้หลายชิ้นพร้อมกัน</h2>
          {maps.length === 0 ? (
            <p className="muted">ของในรายการไม่มีชิ้นไหนดรอปบนแมพเดียวกัน ดูแมพของแต่ละชิ้นด้านล่าง</p>
          ) : (
            <ol className="wb__maps">
              {maps.map((m, i) => (
                <li key={m.code} className={i === 0 ? 'wb__map is-best' : 'wb__map'}>
                  <div className="wb__maphead">
                    <Link href={`/database/maps/${m.code}`}><strong>{m.name}</strong> <small className="wb__code mono">{m.code}</small></Link>
                    <span className="wb__count mono">ได้ {m.hits.length} ชิ้น</span>
                  </div>
                  <ul>
                    {m.hits.map((h) => (
                      <li key={h.itemId} className="wb__hit">
                        <span className="wb__item">
                          <ItemIcon iconUrl={info.get(h.itemId)?.icon ?? null} category={info.get(h.itemId)?.category ?? null} size={24} />
                          {nameOf(h.itemId)}
                        </span>
                        <Monster spot={h} />
                        <b className="wb__rate mono">{h.rate !== null ? `${h.rate}%` : '?'}</b>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {(farmable.length > 0 || waiting.length > 0) && (
        <section aria-labelledby="wb-each">
          <h2 className="section-title" id="wb-each">แมพที่ดีที่สุดของแต่ละชิ้น</h2>
          <ul className="wb__each">
            {[...farmable, ...waiting].map((w) => {
              const i = info.get(w.id);
              const b = i?.best;
              return (
                <li key={w.id} className="wb__row">
                  <Link className="wb__item" href={i?.href ?? wishHref(w)}>
                    <ItemIcon iconUrl={i?.icon ?? w.icon} category={i?.category ?? null} size={32} />
                    <strong>{i?.name ?? w.name}</strong>
                  </Link>
                  {b ? (
                    <>
                      <span className="wb__where">
                        <Link href={`/database/maps/${b.map.code}`}>{b.map.name} <small className="wb__code mono">{b.map.code}</small></Link>
                        {b.gate && <small className="wb__gate">{b.gate}</small>}
                      </span>
                      <Monster spot={b} />
                      <b className="wb__rate mono">{b.rate !== null ? `${b.rate}%` : '?'}</b>
                    </>
                  ) : (
                    <span className="muted wb__where">{failed ? 'ยังโหลดแมพไม่ได้' : answer ? 'ไม่พบชิ้นนี้ในฐานข้อมูล' : 'กำลังหาแมพ…'}</span>
                  )}
                  <Remove wish={w} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {other.length > 0 && (
        <section aria-labelledby="wb-other">
          <h2 className="section-title" id="wb-other">ได้จากทางอื่น</h2>
          <ul className="wb__each">
            {other.map((w) => {
              const i = info.get(w.id)!;
              return (
                <li key={w.id} className="wb__row wb__row--other">
                  <Link className="wb__item" href={i.href}>
                    <ItemIcon iconUrl={i.icon} category={i.category} size={32} />
                    <strong>{i.name}</strong>
                  </Link>
                  <span className="wb__where">
                    <span className="muted">
                      {i.why && WHY[i.why]}
                      {i.droppers.length > 0 && ` (${i.droppers.join(', ')})`}
                    </span>
                    {i.twin && (
                      <span>มีอีกแบบชื่อเดียวกันที่มอนดรอป: <Link href={i.twin.href}>{i.twin.name}</Link></span>
                    )}
                    <Link href={i.href}>ดูวิธีได้ ▶</Link>
                  </span>
                  <Remove wish={w} />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
