// Costumes whose only dropper we have no record of yet: the monster stands on
// a Juno-era map and neither it nor the item is in our tables (2 Jan 2027).
// The October import skipped these pairs for that reason, so the drops page
// never mentioned them.
//
// Source: rozerodb monster pages (crawled 31 Aug 2026). ragnarokzero.net still
// lists two of them on 2 Jan 2027 (Explosion, Nightmare Terror), but it syncs
// from rozerodb, so that is not a second opinion. Months come from the
// publisher's roadmap; Juperos is not on it, hence null.
//
// When a patch imports these monsters, delete the row: the DB takes over.

export interface FutureCostume {
  id: number;
  name: string;
  monster: string;
  level: number;
  area: string;
  /** "JUN 2027", or null when no source names a month. */
  when: string | null;
}

export const FUTURE_COSTUMES: readonly FutureCostume[] = [
  { id: 401461, name: 'Costume Sunflower Hairpin', monster: 'Geographer', level: 94, area: 'ทุ่งรอบ Juno', when: 'JUN 2027' },
  { id: 430045, name: 'Costume Grand Peco Hair Ornament', monster: 'Grand Peco', level: 97, area: 'ทุ่งรอบ Juno', when: 'JUN 2027' },
  { id: 401463, name: 'Costume Explosive Flame', monster: 'Explosion', level: 100, area: 'Nogg Road', when: 'JUN 2027' },
  { id: 401464, name: 'Costume Lively Fireworks Cowboy Hat', monster: 'Nightmare Terror', level: 107, area: 'Nogg Road', when: 'JUN 2027' },
  { id: 410678, name: 'Costume Evil Black Curled Horn', monster: 'Goat', level: 112, area: 'ทุ่งรอบ Juno', when: 'JUN 2027' },
  { id: 401462, name: 'Costume Bird Nest', monster: 'Harpy', level: 116, area: 'ทุ่งรอบ Juno', when: 'JUN 2027' },
  { id: 410692, name: 'Costume Green Headset Power Amplifier', monster: 'Apocalips', level: 126, area: 'Juperos', when: null },
];

/** Rows the database does not already list. */
export function futureCostumes(known: ReadonlySet<number>): FutureCostume[] {
  return FUTURE_COSTUMES.filter((c) => !known.has(c.id));
}
