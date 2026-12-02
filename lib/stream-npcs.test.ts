import { describe, expect, it } from 'vitest';
import { hiddenWorldMaps, streamNpcsAt } from './stream-npcs';

describe('streamNpcsAt', () => {
  it('gives both NPCs on a base map, from the client', () => {
    expect(streamNpcsAt('anthell01')).toEqual({ channel: [32, 255], hidden: [43, 255] });
    expect(streamNpcsAt('prt_fild08')).toEqual({ channel: [158, 367], hidden: [175, 369] });
  });
  it('gives the device on a channel copy and the guide on a Hidden World copy', () => {
    expect(streamNpcsAt('an_d01_a')).toEqual({ channel: [32, 255], hidden: null });
    expect(streamNpcsAt('an_d01_z')).toEqual({ channel: null, hidden: [43, 255] });
  });
  it('uses the client, not the Taiwan notice, where they disagree', () => {
    expect(streamNpcsAt('moc_pryd02')?.hidden).toEqual([23, 193]);
  });
  it('has nothing for a town', () => {
    expect(streamNpcsAt('prontera')).toBeNull();
  });
});

describe('hiddenWorldMaps', () => {
  it('lists the 122 base maps once each', () => {
    const maps = hiddenWorldMaps();
    expect(maps).toHaveLength(122);
    expect(new Set(maps.map((m) => m.code)).size).toBe(122);
    expect(maps.some((m) => /_[yz]$/.test(m.code))).toBe(false);
  });
});
