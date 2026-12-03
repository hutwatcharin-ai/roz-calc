import { describe, expect, it } from 'vitest';
import { isXmasSeason } from './season';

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
