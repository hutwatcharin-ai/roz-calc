import { describe, expect, it } from 'vitest';
import { mapRelease } from './map-availability';

describe('mapRelease', () => {
  it('closes the areas the publisher roadmap has not opened yet', () => {
    // Named by the roadmap but not bannered by rozerodb: without the roadmap
    // rows these sat in the farm rankings as if a player could walk in.
    expect(mapRelease('tur_d01_a')?.area).toBe('Turtle Island');
    // The deeper rooms the client does not navigate to yet stay closed.
    expect(mapRelease('b_tre_d02')?.area).toBe('Sunken Ship');
    // Except where a notice opens one: Maya's MVP Raid (26 Nov 2026 update).
    expect(mapRelease('b_an_d02')).toBeNull();
  });

  it('closes the Zero copies rozerodb files under another name', () => {
    // ama_d is Amatsu's Zero copy.
    expect(mapRelease('ama_d02_a')?.area).toBe('Amatsu');
  });

  it('opens Lutie from the 10 Dec 2026 update notice, roadmap JAN 2027 notwithstanding', () => {
    for (const code of ['xma_d01_a', 'xma_d02_z', 'xma_f01_a', 'xmas_fild01', 'xmas_dun02']) expect(mapRelease(code), code).toBeNull();
    // The event map on the same roadmap line stays closed.
    expect(mapRelease('ztw_e03_a')?.area).toBe('Lutie');
  });

  it('prefers the roadmap month when the two sources disagree', () => {
    // Glast Heim: roadmap DEC 2026, rozerodb JAN 2027.
    expect(mapRelease('gl_knt01')).toMatchObject({ when: 'DEC 2026', sources: ['roadmap', 'rozerodb'] });
  });

  it('opens what the client navigates to, even when a calendar regex caught it (4 Oct 2026)', () => {
    // anthell, iz_dun and treasure are classic dungeons that share a prefix
    // with a scheduled area; the 1 Oct client lists all three in navi_map.lub
    // and the site was calling them closed.
    for (const code of ['anthell01', 'anthell02', 'iz_dun00', 'iz_dun02', 'iz_d00_a', 'treasure01', 'tre_d01_a']) {
      expect(mapRelease(code), code).toBeNull();
    }
    // The 12 Nov 2026 client adds Izlude Undersea 4F and 5F; Karu opens by
    // the notice the same day.
    for (const code of ['iz_dun03', 'iz_dun04', 'beach_dun']) {
      expect(mapRelease(code), code).toBeNull();
    }
  });

  it('opens Pyramid from the 17 Sep 2026 update even though rozerodb still banners it', () => {
    // rozerodb said OCT 2026; the publisher's notice put it in the 17 Sep patch.
    for (const code of ['moc_pryd01', 'moc_pryd06', 'pry_d01_a', 'b_pry_d04']) {
      expect(mapRelease(code), code).toBeNull();
    }
    // The override is scoped: Glast Heim, still on the calendar, stays closed.
    expect(mapRelease('gl_knt01')?.area).toBe('Old Glast Heim');
  });

  it('opens Labyrinth, Sphinx and Mjolnir from the 1 Oct 2026 update', () => {
    for (const code of ['prt_maze01', 'maz_d01_a', 'b_maz_d03', 'in_sphinx1', 'sp_d01_a', 'b_sp_d05', 'mjo_dun01', 'mjo_d01_a']) {
      expect(mapRelease(code), code).toBeNull();
    }
  });

  it('opens Clock Tower from the 29 Oct 2026 client, quest copies included', () => {
    // The 29 Oct navi_map.lub added exactly these areas' 56 codes.
    for (const code of ['c_tower1', 'c_tower4', 'alde_dun01', 'alde_dun04', 'tow_d01_a', 'tow_d04_z']) {
      expect(mapRelease(code), code).toBeNull();
    }
  });

  it('leaves open the maps nothing marks as closed', () => {
    // Umbala (um_) was the other ambiguous edge case flagged the same day --
    // owner confirmed it *is* open, so it must never end up in this list.
    for (const code of ['pay_fild02', 'prt_fild08', 'gef_fild04', 'orc_d01_a', 'nrd_fild01', 'um_fild01', 'cmd_fild02']) {
      expect(mapRelease(code), code).toBeNull();
    }
  });
});
