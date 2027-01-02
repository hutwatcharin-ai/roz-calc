import { describe, expect, it } from 'vitest';
import { thaiDate, twMonsterLabel, twReports, twReportsByMonster, twReportsFor } from './costume-drops-tw';

describe('costume-drops-tw', () => {
  it('has the 10 reported pieces, each with at least one monster', () => {
    expect(twReports()).toHaveLength(10);
    for (const r of twReports()) expect(r.monsters.length).toBeGreaterThan(0);
  });

  it('finds a report by the Bound id and ignores missing ids', () => {
    expect(twReportsFor([null, 400850]).map((r) => r.item_id)).toEqual([400850]);
    expect(twReportsFor([undefined, 1])).toEqual([]);
  });

  it('finds reports by monster', () => {
    expect(twReportsByMonster(1114).map((r) => r.name_zh)).toEqual(['糞便帽']);
    expect(twReportsByMonster(999999)).toEqual([]);
  });

  it('labels a monster Global does not have with its Chinese name', () => {
    expect(twMonsterLabel({ id: null, name: null, name_zh: '黑狐' })).toBe('黑狐');
  });

  it('matches monsters by their TW card name, not by translation', () => {
    expect(twReportsFor([400872])[0].monsters[0].id).toBe(1146); // 黑狐 = Matyr
    expect(twReportsFor([400824])[0].monsters[0].id).toBe(1066); // 螃蟹 = Vadon, not Crab
    expect(twReportsFor([400832])[0].monsters[0].id).toBe(1114); // 獵蠅 = Dustiness, not Hunter Fly
  });

  it('writes Thai Buddhist-era dates', () => {
    expect(thaiDate('2025-10-04')).toBe('4 ต.ค. 2568');
  });
});
