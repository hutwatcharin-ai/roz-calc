import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fit from '@/data/costume-fit.json';

const DIR = join(process.cwd(), 'public', 'images', 'costume-fit');
const sheets = Object.keys(fit.sheets);

describe('costume-fit', () => {
  // On 3 and 10 Dec 2026 a rebuild dropped 20 costumes from the map while their
  // pictures stayed in public/: the client sprites were no longer extracted.
  it('uses every picture in public/images/costume-fit', () => {
    const known = new Set(sheets);
    const orphans = readdirSync(DIR).filter((f) => !known.has(f.replace(/(-head)?(-still)?\.webp$/, '')));
    expect(orphans).toEqual([]);
  });

  it('has a picture for every sheet', () => {
    expect(sheets.filter((k) => !existsSync(join(DIR, `${k}.webp`)))).toEqual([]);
  });
});
