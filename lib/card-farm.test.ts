import { describe, expect, it } from 'vitest';
import { killsUntilDrop, luckLine, pctNeedingMore } from './card-farm';

describe('killsUntilDrop', () => {
  it('is one kill on the luckiest roll and on a sure drop', () => {
    expect(killsUntilDrop(0.01, () => 0)).toBe(1);
    expect(killsUntilDrop(100, () => 0.999)).toBe(1);
  });
  it('averages one over the rate', () => {
    // Evenly spaced draws stand in for randomness, so the mean is stable.
    const N = 20000;
    let sum = 0;
    for (let i = 0; i < N; i++) sum += killsUntilDrop(0.2, () => (i + 0.5) / N);
    expect(sum / N).toBeGreaterThan(495);
    expect(sum / N).toBeLessThan(505);
  });
});

describe('pctNeedingMore', () => {
  it('is about 37% at the average', () => {
    expect(pctNeedingMore(0.01, 10000)).toBeCloseTo(36.8, 1);
  });
  it('reads as luck, middling, or salt', () => {
    expect(luckLine(80)).toContain('ดวงดี');
    expect(luckLine(36)).toContain('ดวงกลางๆ');
    expect(luckLine(5)).toContain('เกลือ');
    expect(luckLine(0.2)).toContain('มีไม่ถึง 1%');
  });
});
