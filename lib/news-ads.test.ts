import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import siteUpdates from '../data/site-updates.json';

// Every new patch or event page carries a banner slot (owner, 3 Dec 2026: the
// 3 Dec page went live without one). Pages older than the bonus slot's first
// patch page are left as they were.
const DIR = path.join(process.cwd(), 'app', 'news');
const pages = fs
  .readdirSync(DIR)
  .filter((d) => (/^patch-/.test(d) && d >= 'patch-2026-11-26') || (/^events-/.test(d) && d >= 'events-2026-11'));

describe('news pages carry an ad slot', () => {
  it.each(pages)('%s', (d) => {
    expect(fs.readFileSync(path.join(DIR, d, 'page.tsx'), 'utf8')).toMatch(/<AdSlot slot="/);
  });
});

// The homepage "ใหม่ในเว็บ" box is hand-written; the 3 Dec page went live
// without a row in it (owner, 3 Dec 2026).
describe('news pages have a row in data/site-updates.json', () => {
  const hrefs = (siteUpdates.items as { href: string }[]).map((u) => u.href.split('#')[0]);
  it.each(pages.filter((d) => d.startsWith('patch-')))('%s', (d) => {
    expect(hrefs).toContain(`/news/${d}`);
  });
});
