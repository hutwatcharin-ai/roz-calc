'use client';

// The monster page's way into the tools, and the count of who takes it.
//
// A click event, because the page_view referrer cannot answer it: gtag keeps
// the referrer of the first page for the whole visit, so someone who landed
// from Google and then pressed the button is filed under google.com
// (found 13 Dec 2026).

import Link from 'next/link';
import { track } from '@/lib/analytics';
import type { MonsterToolLink } from '@/lib/monster-tool-links';

export default function MonsterToolLinks({ links }: { links: MonsterToolLink[] }) {
  return (
    <nav className="monsterTools" aria-label="เอาไปใช้ต่อ">
      {links.map((l) => (
        <Link
          key={l.href}
          className="monsterTools__go"
          href={l.href}
          onClick={() => track('monster_tool_click', { link_url: l.href })}
        >
          {l.label} →
        </Link>
      ))}
    </nav>
  );
}
