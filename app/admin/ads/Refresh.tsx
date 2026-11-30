'use client';

// Re-reads the page every few seconds so new clicks show up on their own,
// and says when it last did.

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Refresh({ seconds, at }: { seconds: number; at: string }) {
  const router = useRouter();
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setLeft(seconds);
    const t = setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          router.refresh();
          return seconds;
        }
        return n - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [router, seconds, at]);
  return (
    <p className="aa__refresh">
      อัปเดตล่าสุด {at} · รีเฟรชเองในอีก {left} วินาที
    </p>
  );
}
