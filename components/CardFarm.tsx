'use client';

// "Farm until it drops" on a card's page (owner, 27 Dec 2026): roll the card's
// real drop rate until it lands, and say how lucky that run was. The count is
// decided at the press; the run on screen is only the wait.

import './pixel-fx.css';
import { useEffect, useRef, useState } from 'react';
import { reportToolUse } from '@/lib/analytics';
import { killsUntilDrop, luckLine, pctNeedingMore } from '@/lib/card-farm';

export interface FarmMob {
  id: number;
  name: string;
  image: string | null;
  /** Percent, always above 0: a card whose rate is unknown gets no machine. */
  rate: number;
}

const num = (v: number) => v.toLocaleString('en-US');

export default function CardFarm({ cardId, cardName, art, mobs }: { cardId: number; cardName: string; art: string; mobs: FarmMob[] }) {
  const [pick, setPick] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'run' | 'won'>('idle');
  const [kills, setKills] = useState(0);
  const [slashes, setSlashes] = useState<{ k: number; x: number; y: number; flip: boolean }[]>([]);
  const counter = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const mob = mobs[pick];

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function stop(next: 'idle' | 'won') {
    cancelAnimationFrame(frame.current);
    setSlashes([]);
    setPhase(next);
  }
  function choose(i: number) {
    stop('idle');
    setPick(i);
  }
  function start() {
    const n = killsUntilDrop(mob.rate);
    reportToolUse('card_farm', { card: cardId });
    setKills(n);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return stop('won');
    setPhase('run');
    // A longer hunt runs a little longer, never past about three seconds.
    const ms = Math.min(3200, 900 + Math.log10(n) * 560);
    let t0 = 0;
    let last = 0;
    let k = 0;
    const step = (t: number) => {
      t0 ||= t;
      const u = Math.min(1, (t - t0) / ms);
      if (counter.current) counter.current.textContent = num(Math.floor(n * u * u * (3 - 2 * u)));
      if (u >= 1) return stop('won');
      if (t - last > 150) {
        last = t;
        k += 1;
        const cut = { k, x: Math.random() * 44 - 22, y: 58 + Math.random() * 14, flip: Math.random() < 0.5 };
        setSlashes((s) => [...s.slice(-1), cut]);
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }

  return (
    <section className="card card--pink cardfarm" aria-labelledby="cardfarm-h">
      <h2 id="cardfarm-h" className="section-title">ลองฟาร์มจนการ์ดตก</h2>
      <p className="muted" style={{ margin: 0 }}>
        {mob.name} ดรอปการ์ดใบนี้ {mob.rate}% · เฉลี่ย 1 ใบต่อ {num(Math.round(100 / mob.rate))} ตัว · กดดูว่าดวงคุณต้องฆ่ากี่ตัว
      </p>
      {mobs.length > 1 && (
        <div className="cardfarm__mobs">
          {mobs.map((m, i) => (
            <button key={m.id} type="button" className="cardfarm__mob" aria-pressed={i === pick} onClick={() => choose(i)}>
              {m.image && <img src={m.image} alt="" loading="lazy" />}
              {m.name} {m.rate}%
            </button>
          ))}
        </div>
      )}
      <div className={`cardfarm__crt is-${phase}`}>
        <div className="cardfarm__floor" aria-hidden="true"><i /></div>
        {phase !== 'won' && (
          <>
            <p className="cardfarm__hud" aria-hidden="true"><b key={phase} ref={counter}>0</b>ตัวที่ฆ่าไป</p>
            {mob.image && <img className="cardfarm__foe" src={mob.image} alt="" loading="lazy" />}
            {slashes.map((s) => (
              <span key={s.k} className={`pfx pfx--slash${s.k % 2 ? ' pfx--pink' : ''}`} style={{ left: `calc(50% + ${s.x}px)`, top: `${s.y}%`, scale: s.flip ? '-1 1' : undefined }} aria-hidden="true" />
            ))}
          </>
        )}
        {phase === 'won' && (
          <>
            <span className="cardfarm__beam" aria-hidden="true" />
            <img className="cardfarm__card" src={art} alt={cardName} width={150} height={200} />
          </>
        )}
        <div role="status">
          {phase === 'won' && (
            <p className="cardfarm__result">
              ตกตัวที่ {num(kills)}!
              <small>{luckLine(pctNeedingMore(mob.rate, kills))}</small>
            </p>
          )}
        </div>
      </div>
      <button type="button" className="btn" style={{ minHeight: 44 }} onClick={phase === 'run' ? () => stop('won') : start}>
        {phase === 'run' ? 'ข้ามไปดูผล' : phase === 'won' ? 'ฟาร์มอีกใบ' : 'เริ่มฟาร์ม'}
      </button>
    </section>
  );
}
