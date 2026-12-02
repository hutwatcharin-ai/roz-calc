'use client';

// A button that re-reads the page, and when it last did. It refreshed on its
// own every 15 s until the owner found it jumping under them mid-read (owner,
// 2 Dec 2026: "เอาเป็นปุ่มให้กดแล้วรีเฟรชดีกว่า").

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export default function Refresh({ at }: { at: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <p className="aa__refresh">
      <button type="button" className="aa__chip is-on" disabled={pending} onClick={() => start(() => router.refresh())}>
        {pending ? 'กำลังโหลด…' : '↻ รีเฟรช'}
      </button>
      <span>อัปเดตล่าสุด {at}</span>
    </p>
  );
}
