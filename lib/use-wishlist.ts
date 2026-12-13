'use client';

import { useEffect, useState } from 'react';
import { readWishes, toggleWish, WISH_EVENT, WISH_STORAGE_KEY, type Wish, type WishResult } from '@/lib/wishlist';

/** The starred list; null until the browser has been read. */
export function useWishlist(): Wish[] | null {
  const [list, setList] = useState<Wish[] | null>(null);
  useEffect(() => {
    const read = () => {
      try {
        setList(readWishes(window.localStorage));
      } catch {
        setList([]);
      }
    };
    const other = (e: StorageEvent) => {
      if (e.key === WISH_STORAGE_KEY || e.key === null) read();
    };
    read();
    window.addEventListener(WISH_EVENT, read);
    window.addEventListener('storage', other);
    return () => {
      window.removeEventListener(WISH_EVENT, read);
      window.removeEventListener('storage', other);
    };
  }, []);
  return list;
}

/** Toggles in this browser and tells every star and box on the page. */
export function pressWish(wish: Wish): WishResult {
  let result: WishResult;
  try {
    result = toggleWish(window.localStorage, wish);
  } catch {
    result = 'blocked';
  }
  window.dispatchEvent(new Event(WISH_EVENT));
  return result;
}
