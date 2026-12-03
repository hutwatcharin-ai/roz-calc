import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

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
