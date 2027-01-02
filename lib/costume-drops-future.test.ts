import { describe, expect, it } from 'vitest';
import { FUTURE_COSTUMES, futureCostumes } from './costume-drops-future';
import { monthPassed } from './costume-drops';

describe('futureCostumes', () => {
  it('has no duplicate ids and drops a row once the database lists it', () => {
    expect(new Set(FUTURE_COSTUMES.map((c) => c.id)).size).toBe(7);
    expect(futureCostumes(new Set([401463])).some((c) => c.id === 401463)).toBe(false);
  });
});

describe('monthPassed', () => {
  const at = (s: string) => Date.parse(s);
  it('turns over at Thai midnight on the first of the next month', () => {
    expect(monthPassed('DEC 2026', at('2026-12-31T23:59:00+07:00'))).toBe(false);
    expect(monthPassed('DEC 2026', at('2027-01-01T00:00:00+07:00'))).toBe(true);
  });
  it('never calls an unknown month passed', () => {
    expect(monthPassed(null, at('2030-01-01T00:00:00+07:00'))).toBe(false);
    expect(monthPassed('TBD', at('2030-01-01T00:00:00+07:00'))).toBe(false);
  });
});
