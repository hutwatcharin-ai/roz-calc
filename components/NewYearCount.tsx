'use client';
// The clock on the homepage's New Year stage. Counts in the browser because
// the page itself is cached for hours; one tick a minute, days and hours only.
import { useEffect, useState } from 'react';
import { countdownLabel } from '@/lib/season';

export default function NewYearCount({ target }: { target: number }) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tick = () => setLabel(countdownLabel(target, Date.now()));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [target]);
  return <small>{label || 'ปีใหม่'}</small>;
}
