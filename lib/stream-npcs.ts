// The two NPCs every field and dungeon in RO Zero has and no database lists
// (owner, 2 Dec 2026): the Channel Transfer Device that moves you between
// channels A-D, and the Mysterious Guide that takes you into the Hidden World
// (the PvP channels Y and Z, which need the Cash Shop key).
//
// From the Global client itself (data/stream-npcs.json says which file), not
// from a site: prontera.info, rozerodb, ragnarokzero.net, rozeroplanner and
// divine-pride have neither NPC (checked 2 Dec 2026). The Taiwan notice that
// lists the Guide's spots agrees with the client on 57 of its 58 maps; where
// it does not (moc_pryd02), the client is the one used here.
//
// 122 base maps carry both. A channel copy (_a.._d) carries the device at the
// same spot as its base map, a Hidden World copy (_y, _z) the guide.
//
// To rebuild: read the newest weekly navi_npc.lub with scripts/lub.py and keep
// the rows whose name token is R4mV or gFmxAQ.

import file from '@/data/stream-npcs.json';

export interface StreamNpcs {
  channel: [number, number] | null;
  hidden: [number, number] | null;
}

const MAPS = (file as unknown as { maps: Record<string, { channel?: [number, number]; hidden?: [number, number] }> }).maps;

export const CHANNEL_NPC = 'Channel Transfer Device';
export const HIDDEN_NPC = 'Mysterious Guide';

/** Where the two NPCs stand on a map, or null when it has neither. */
export function streamNpcsAt(code: string): StreamNpcs | null {
  const row = MAPS[code];
  if (!row) return null;
  return { channel: row.channel ?? null, hidden: row.hidden ?? null };
}

/** The maps with a Hidden World, base codes only, with the Guide's spot. */
export function hiddenWorldMaps(): { code: string; x: number; y: number }[] {
  return Object.entries(MAPS)
    .filter(([code, row]) => row.hidden && !/_[a-dyz]$/.test(code))
    .map(([code, row]) => ({ code, x: row.hidden![0], y: row.hidden![1] }));
}
