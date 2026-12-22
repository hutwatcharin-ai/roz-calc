import { describe, expect, it } from 'vitest';
import { ADVENT_DAYS, adventState } from './advent-codes';

const at = (iso: string) => Date.parse(iso);

describe('advent codes', () => {
  it('has nine days, 16 to 24', () => {
    expect(ADVENT_DAYS.map((d) => d.day)).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24]);
  });
  it('opens each day at 07:00 Thai time', () => {
    const d = { day: 16, code: null, reward: null };
    expect(adventState(d, at('2026-12-16T06:59:00+07:00'))).toBe('waiting');
    expect(adventState(d, at('2026-12-16T07:00:00+07:00'))).toBe('unlisted');
  });
  it('expires every code at 07:00 on 1 Jan, Thai time', () => {
    const d = { day: 20, code: 'X', reward: null };
    expect(adventState(d, at('2027-01-01T06:59:00+07:00'))).toBe('out');
    expect(adventState(d, at('2027-01-01T07:00:00+07:00'))).toBe('expired');
  });
});
