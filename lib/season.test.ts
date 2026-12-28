import { describe, expect, it } from 'vitest';
import { countdownLabel, isXmasSeason, newYearSeason } from './season';

describe('isXmasSeason', () => {
  it('is on from 1 Dec 00:00 Thai time', () => {
    expect(isXmasSeason(Date.parse('2026-11-30T23:59:00+07:00'))).toBe(false);
    expect(isXmasSeason(Date.parse('2026-12-01T00:00:00+07:00'))).toBe(true);
  });
  it('is off after 27 Dec Thai time', () => {
    expect(isXmasSeason(Date.parse('2026-12-27T23:59:00+07:00'))).toBe(true);
    expect(isXmasSeason(Date.parse('2026-12-28T00:00:00+07:00'))).toBe(false);
  });
  it('comes back the next year', () => {
    expect(isXmasSeason(Date.parse('2027-12-10T12:00:00+07:00'))).toBe(true);
  });
});

describe('newYearSeason', () => {
  const at = (s: string) => newYearSeason(Date.parse(s));
  it('runs 28 Dec to 3 Jan, Thai time, right after Christmas', () => {
    expect(at('2026-12-27T23:59:00+07:00')).toBeNull();
    expect(at('2026-12-28T00:00:00+07:00')?.year).toBe(2027);
    expect(at('2027-01-03T23:59:00+07:00')?.year).toBe(2027);
    expect(at('2027-01-04T00:00:00+07:00')).toBeNull();
  });
  it('counts to Thai midnight on 1 January', () => {
    const t = at('2026-12-31T12:00:00+07:00')!.target;
    expect(t).toBe(Date.parse('2027-01-01T00:00:00+07:00'));
    expect(at('2027-01-02T12:00:00+07:00')!.target).toBe(t);
    expect(countdownLabel(t, Date.parse('2026-12-28T14:00:00+07:00'))).toBe('อีก\u00a03\u00a0วัน 10\u00a0ชม.');
    expect(countdownLabel(t, Date.parse('2026-12-31T23:30:00+07:00'))).toBe('อีก 30 นาที');
    expect(countdownLabel(t, t)).toBe('สวัสดีปีใหม่');
  });
});
