import { describe, expect, it } from 'vitest';
import { BANNER_ROWS, eventBanner } from './event-banner';

const at = (s: string) => eventBanner(Date.parse(s));

describe('eventBanner', () => {
  it('drops Let It Snow the moment it ends', () => {
    expect(at('2026-12-26T06:59:00+07:00')?.text).toContain('Let It Snow');
    expect(at('2026-12-26T07:00:00+07:00')?.text).not.toContain('Let It Snow');
  });
  it('drops each later event as it ends, then goes away', () => {
    expect(at('2026-12-28T07:00:00+07:00')?.text).not.toContain('Santa');
    expect(at('2026-12-29T07:00:00+07:00')?.text).not.toContain('Reset Cat');
    expect(at('2027-01-03T12:00:00+07:00')?.text).toContain('Year End Rush');
    expect(at('2027-01-04T07:00:00+07:00')?.text).not.toContain('Year End Rush');
    expect(at('2027-01-07T08:00:00+07:00')).toBeNull();
  });
  it('has its rows in time order', () => {
    const ends = BANNER_ROWS.map((r) => Date.parse(r.until));
    expect(ends).toEqual([...ends].sort((a, b) => a - b));
  });
});
