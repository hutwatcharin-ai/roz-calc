'use client';
// Holds the look and lays out the stage beside the picker, with the backdrop
// switch under the stage (remembered in this browser).
import { useEffect, useState } from 'react';
import { DEFAULT_LOOK, slotsOf, wear, type Look } from '@/lib/dress-up/look';
import DressPicker from './DressPicker';
import DressStage from './DressStage';
import { useToolUse } from '@/lib/use-tool-use';

const SCENES = [
  { id: 'neon', th: 'นีออน' },
  { id: 'grass', th: 'ทุ่งหญ้า' },
  { id: 'prontera', th: 'พรอนเทร่า' },
  { id: 'studio', th: 'สตูดิโอ' },
] as const;
const SCENE_KEY = 'dress-up:scene';

export default function DressRoom({ names, aliases, costume, classNames, initial = DEFAULT_LOOK }: {
  names: Record<string, string>;
  aliases: Record<string, string[]>;
  costume: number[];
  classNames: Record<string, string>;
  initial?: Look;
}) {
  const [look, setLook] = useState<Look>(initial);
  const [scene, setScene] = useState<string>('neon');
  // Armed once ?wear has been applied, so arriving from a costume page's
  // button is not counted as a change the reader made.
  const [ready, setReady] = useState(false);
  useToolUse('dress-up', { ...look, scene }, ready);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SCENE_KEY);
      if (saved && SCENES.some((x) => x.id === saved)) setScene(saved);
    } catch { /* storage blocked: keep the default */ }
    // ?wear=<item id>, from the button on a costume page: start wearing it, a
    // garment seen from behind. Read here, not on the server, so the page stays static.
    const id = Number(new URLSearchParams(window.location.search).get('wear'));
    const slots = Number.isInteger(id) ? slotsOf(id) : [];
    if (slots.length) setLook((l) => ({ ...wear(l, id), dir: slots.includes('garment') ? 4 : l.dir }));
    setReady(true);
  }, []);
  const pickScene = (id: string) => {
    setScene(id);
    try { localStorage.setItem(SCENE_KEY, id); } catch { /* not remembered */ }
  };
  return (
    <div className="dress">
      <div className="dress__stagewrap">
        <p className="cfit__label">▶ DRESS ROOM</p>
        <DressStage look={look} scene={scene} onTurn={(dir) => setLook((l) => ({ ...l, dir }))} />
        <p className="dress__hint">↔ ลากที่ตัวละครเพื่อหมุน · หมุนล้อเมาส์หรือถ่างสองนิ้วเพื่อซูม</p>
        <div className="dress__scenes" role="group" aria-label="ฉากหลัง">
          <span className="dress__scenelabel">ฉาก</span>
          {SCENES.map((x) => (
            <button key={x.id} type="button" className="dress__chip" aria-pressed={scene === x.id} onClick={() => pickScene(x.id)}>
              {x.th}
            </button>
          ))}
        </div>
      </div>
      <DressPicker look={look} onChange={setLook} names={names} aliases={aliases} costume={costume} classNames={classNames} />
    </div>
  );
}
