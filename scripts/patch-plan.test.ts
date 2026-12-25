import { describe, expect, it } from 'vitest';
import { added, isClockTower, maintenance, overdue, planSpawns } from './patch-plan.mjs';

const row = (id: number, map_code: string, monster_id: number, amount: number | null) => ({ id, map_code, monster_id, amount });

describe('planSpawns', () => {
  it('fills empty rows, lists changed ones, and leaves equal ones alone', () => {
    const p = planSpawns({ 'a|1': 5, 'a|2': 7, 'a|3': 9 }, [row(1, 'a', 1, null), row(2, 'a', 2, 6), row(3, 'a', 3, 9)]);
    expect(p.fill.map((r) => [r.id, r.to])).toEqual([[1, 5]]);
    expect(p.change.map((r) => [r.id, r.amount, r.to])).toEqual([[2, 6, 7]]);
  });
  it('never touches Clock Tower or its channel maps', () => {
    const p = planSpawns({ 'c_tower1|1': 1, 'tow_d01_a|1': 1, 'alde_dun02|1': 1 }, [
      row(1, 'c_tower1', 1, null), row(2, 'tow_d01_a', 1, 30), row(3, 'alde_dun02', 1, 9),
    ]);
    expect(p).toEqual({ fill: [], change: [], unknown: [], missing: [] });
    expect(isClockTower('prt_fild01')).toBe(false);
  });
  it('never blanks a count the client lacks, and reports spawns we do not have', () => {
    const p = planSpawns({ 'new|4': 3 }, [row(1, 'a', 1, 12), row(2, 'a', 2, null)]);
    expect(p.change).toEqual([]);
    expect(p.unknown.map((r) => r.id)).toEqual([2]);
    expect(p.missing).toEqual(['new|4']);
  });
});

describe('added', () => {
  it('is null without a baseline, so "nothing to compare" is not read as "nothing new"', () => {
    expect(added(['a'], undefined)).toBeNull();
    expect(added(['a', 'b'], ['a'])).toEqual(['b']);
  });
});

it('overdue reads only the expiry section', () => {
  const md = '# x\n\n## วันหมดอายุ (ก่อน)\n\n| วันที่ | งาน |\n|---|---|\n| 2026-12-04 | A |\n| 2026-12-28 | B |\n\n## อื่น\n\n| 2026-01-01 | C |\n';
  expect(overdue(md, '2026-12-25')).toEqual([{ date: '2026-12-04', text: 'A' }]);
});

describe('maintenance', () => {
  const posts = [
    { title: '[Notice] Ragnarok Zero: Global Scheduled Maintenance – 24 December 2026', at: '2026-12-22T05:01:00Z' },
    { title: '[Notice] Scheduled Maintenance Reminder – December 24, 2026', at: '2026-12-23T06:01:00Z' },
    { title: '[Notice] Ragnarok Zero: Global Scheduled Maintenance Completed – December 24, 2026', at: '2026-12-24T05:44:00Z' },
  ];
  it('knows a patch is coming, then that the server is back', () => {
    expect(maintenance(posts, Date.parse('2026-12-23T13:00:00Z'))?.completed).toBe(false);
    expect(maintenance(posts, Date.parse('2026-12-24T06:00:00Z'))?.completed).toBe(true);
  });
  it('is quiet in a week without one', () => {
    expect(maintenance(posts, Date.parse('2026-12-30T13:00:00Z'))).toBeNull();
  });
});
