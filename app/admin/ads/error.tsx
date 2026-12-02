'use client';

// /admin/ads is left open on a phone and re-reads itself every 15 s. When the
// preview server restarts under it (a rebuild on the PC), one of those reads
// fails and the route lands here -- and stayed here until the owner reloaded
// by hand (owner, 2 Dec 2026). So this page reloads itself instead: every
// 10 s until the server answers again.

import { useEffect, useState } from 'react';

const WAIT_S = 10;

export default function AdsAdminError() {
  const [left, setLeft] = useState(WAIT_S);
  useEffect(() => {
    const t = setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          window.location.reload();
          return WAIT_S;
        }
        return n - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <main className="shell" style={{ paddingBlock: 32 }}>
      <h1>ยอดกดแบนเนอร์</h1>
      <p>เซิร์ฟเวอร์ preview กำลังเริ่มใหม่ หน้านี้จะโหลดเองในอีก {left} วินาที</p>
    </main>
  );
}
