'use client';

// The one box that searches everything, in the header.
//
// It existed before, opened with Ctrl+K, and was taken out at the start of
// September along with the shortcut. Back on 7 Sep 2026 at the user's
// request, without any shortcut: a button you can see, and Escape to close
// the dialog once it is open (that is what a dialog does, not a way in).
//
// It searches the same way every other box on the site now does
// (lib/smart-search): one condition per word so order stops mattering, and
// the merged rows ranked so an exact name beats something that merely
// contains the word.

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { highlightParts } from '@/lib/suggest';
import { monsterLabel } from '@/lib/monster-known-as';
import { mergeSearchResults, SEARCH_TYPE_LABELS, type SearchResult } from '@/lib/search';
import { matchScore } from '@/lib/smart-search';
import { SOURCE_LABEL } from '@/lib/gear-variant-labels';

// The arcade tag per kind (owner, 1 Oct 2026: the header search in the same
// "SELECT ..." look as the list boxes). English caps like a cabinet's menu;
// the Thai word stays in the row's accessible name through SEARCH_TYPE_LABELS.
const ARCADE_TAG: Record<string, string> = {
  monster: 'MONSTER',
  item: 'ITEM',
  card: 'CARD',
  equipment: 'GEAR',
  costume: 'COSTUME',
  skill: 'SKILL',
  map: 'MAP',
};

function Marked({ text, query }: { text: string; query: string }) {
  const [before, hit, after] = highlightParts(text, query);
  return (
    <>
      {before}
      {hit && <mark>{hit}</mark>}
      {after}
    </>
  );
}

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  // True when at least one of the seven underlying queries failed. A partial
  // list must never present itself as complete -- a player typing "prontera"
  // during a maps outage still sees monster/item hits, but the box has to
  // say a category could not be searched instead of implying maps simply has
  // no match.
  const [hasError, setHasError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(-1);
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setHasError(false);
      return;
    }
    inputRef.current?.focus();
    // Escape closes the dialog. This is the dialog's own behaviour, not a
    // shortcut for reaching it: nothing here opens the box.
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => setActive(-1), [results]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setHasError(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      // The lookups run on the server (app/api/search) since 12 Oct 2026, so
      // the browser holds no database key and ships no supabase-js at all.
      let groups: Record<string, any[]> = {};
      let failed = 0;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        ({ groups, failed } = await res.json());
      } catch (err) {
        console.error('global search: request failed', err);
        failed = 7;
      }
      setHasError(failed > 0);

      const merged = mergeSearchResults({
        monsters: groups.monsters ?? [],
        items: groups.items ?? [],
        cards: groups.cards ?? [],
        equipment: groups.equipment ?? [],
        costumes: groups.costumes ?? [],
        skills: groups.skills ?? [],
        maps: groups.maps ?? [],
      });
      // Best name first across all seven groups, so "orc" opens on Orc and
      // not on whichever category happened to be listed first. Ties go to
      // the shorter name: "card poring" should offer Poring Card before Gem
      // Poring Card.
      merged.sort(
        (a, b) =>
          matchScore(b.name, query) - matchScore(a.name, query) ||
          a.name.length - b.name.length ||
          a.name.localeCompare(b.name),
      );
      // One row per name per kind. Equipment genuinely has same-named rows
      // (Arc Wand [1] and [2] are two ids), and a map's channel copies all
      // carry the display name -- "orc" was returning Orc Village three
      // times and Orc Hammer twice. The best-ranked one stands for them.
      const seen = new Set<string>();
      setResults(
        merged.filter((r) => {
          // Monsters by the label players use, so Baphomet Jr. is not folded
          // into the MVP that shares its client name.
          const shown = r.type === 'monster' ? monsterLabel(Number(r.id), r.name) : r.name;
          // Copies of one name with different slots are different rows: a
          // player hunting the [2] must see it (owner, 16 Dec 2026).
          const key = `${r.type}:${shown.toLowerCase()}${r.variant ? `[${r.variant.slots}]` : ''}`;
          // And one row per page: a (Bound) costume folds into its free
          // twin's page (lib/costume-twins), so "Feather Beret" and "Feather
          // Beret (Bound)" were two rows opening the same page.
          if (seen.has(key) || seen.has(r.href)) return false;
          seen.add(key);
          seen.add(r.href);
          return true;
        }),
      );
      setLoading(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <button type="button" className="searchbtn" onClick={() => setOpen(true)}>
        <span aria-hidden="true">🔍</span> <span className="searchbtn__label">ค้นหาทุกอย่าง</span>
      </button>

      {open && (
        <div className="searchmodal" onClick={() => setOpen(false)}>
          <div
            className="card searchmodal__box"
            role="dialog"
            aria-modal="true"
            aria-label="ค้นหาทุกอย่างในฐานข้อมูล"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              ref={inputRef}
              className="searchmodal__input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && results.length) {
                  e.preventDefault();
                  setActive((i) => Math.min(i + 1, results.length - 1));
                } else if (e.key === 'ArrowUp' && results.length) {
                  e.preventDefault();
                  setActive((i) => Math.max(i - 1, 0));
                } else if (e.key === 'Enter') {
                  const pick = results[active >= 0 ? active : 0];
                  if (pick) {
                    e.preventDefault();
                    setOpen(false);
                    router.push(pick.href);
                  }
                }
              }}
              placeholder="พิมพ์ชื่อมอน ไอเทม การ์ด สกิล หรือแมพ..."
              aria-label="ค้นหาทุกอย่าง"
            />
            <p className="searchmodal__hd" aria-hidden="true">SELECT ANYTHING</p>

            <div className="searchmodal__list">
              {loading && <p className="searchmodal__note searchmodal__note--loading">LOADING<span aria-hidden="true">...</span> กำลังค้นหา</p>}
              {/* A failed category must not read as "nothing there" -- results
                  from the categories that succeeded are still shown below,
                  but the list is flagged as incomplete rather than complete. */}
              {!loading && hasError && (
                <p className="searchmodal__note searchmodal__note--warn">
                  ค้นบางหมวดไม่สำเร็จ ผลลัพธ์ด้านล่างอาจไม่ครบ
                </p>
              )}
              {!loading && query.trim() && results.length === 0 && (
                <p className="searchmodal__note">
                  {hasError ? 'ค้นหาไม่สำเร็จ ลองใหม่อีกครั้ง' : 'ไม่พบผลลัพธ์ · ลองพิมพ์สั้นลงเหลือ 3-4 ตัวอักษร'}
                </p>
              )}
              {!loading && !query.trim() && (
                <p className="searchmodal__note">ค้นได้ทุกหมวดพร้อมกัน มอนสเตอร์ ไอเทม การ์ด อุปกรณ์ คอสตูม สกิล แมพ</p>
              )}
              {results.map((r, i) => (
                <Link
                  key={`${r.type}-${r.id}`}
                  href={r.href}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setActive(i)}
                  className={'searchmodal__row' + (i === active ? ' is-on' : '')}
                  data-kind={r.type}
                  aria-label={`${r.type === 'monster' ? monsterLabel(Number(r.id), r.name) : r.name}${r.variant ? ` [${r.variant.slots}]` : ''}${r.variant?.source ? ` ${SOURCE_LABEL[r.variant.source]}` : ''} (${SEARCH_TYPE_LABELS[r.type]})`}
                >
                  <span className="searchmodal__cur" aria-hidden="true">▶</span>
                  <span className={'searchmodal__pic' + (r.type === 'monster' ? ' searchmodal__pic--sprite' : '')}>
                    {r.iconUrl && <img src={r.iconUrl} alt="" loading="lazy" />}
                  </span>
                  <span className="searchmodal__name">
                    <Marked text={r.type === 'monster' ? monsterLabel(Number(r.id), r.name) : r.name} query={query} />
                    {r.variant && <span className="searchmodal__slots"> [{r.variant.slots}]</span>}
                    {r.variant?.source && <span className="searchmodal__src">{SOURCE_LABEL[r.variant.source]}</span>}
                  </span>
                  <span className="searchmodal__badge" aria-hidden="true">{ARCADE_TAG[r.type] ?? SEARCH_TYPE_LABELS[r.type]}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
