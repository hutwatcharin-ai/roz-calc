// Every news page under /news, in one list (2 Oct 2026). The homepage
// NOW PLAYING block and the /news index both read it, so a new patch or event
// is one row here instead of a chip edited into the homepage by hand -- the
// owner could not find the news chips at the bottom of the homepage, and a
// player arriving fresh had no way in at all.
//
// An event leaves NOW PLAYING by itself when `ends` passes; the newest patch
// stays there until a newer one is added.

export type NewsKind = 'event' | 'patch' | 'notice' | 'timeline';

export interface NewsItem {
  href: string;
  kind: NewsKind;
  /** Card heading. */
  title: string;
  blurb: string;
  /** ISO time it started (events) or shipped (patches). */
  date: string;
  /** Thai date shown on the card, as the page itself writes it. */
  dateTh: string;
  /** ISO time an event ends -- the maintenance that closes it. */
  ends?: string;
  endsTh?: string;
  /** Big glyph on a side card (the level cap for a patch). */
  badge?: string;
  /** Sprites from the game shown on the lead card. */
  cast?: string[];
}

export const NEWS: NewsItem[] = [
  {
    href: '/news/patch-2026-12-24',
    kind: 'patch',
    title: 'แพทช์ 24 ธ.ค. · อีเวนต์คริสต์มาส · MVP ใหม่ Hatii, Stormy Knight',
    blurb: 'Year End Rush ปลดล็อกคอสตูม 4 ชิ้น · Reset Cat ที่ Payon · Undersea 2F Lv 80 · แก้แล็ก WoE',
    // Dated when the page went up (the day before), so it leads NOW PLAYING
    // ahead of the maintenance it announces.
    date: '2026-12-23T20:00:00+07:00',
    dateTh: '24 ธ.ค.',
    badge: 'MVP',
    cast: ['/images/monsters/1251.gif', '/images/monsters/1252.gif'],
  },
  {
    href: '/news/patch-2026-12-24#snow',
    kind: 'event',
    title: 'Let It Snow · Make A Tree',
    blurb: 'ตามผู้ช่วยซานต้า 5 เมือง ได้ถุงสุ่ม 5 ถุง (25 ธ.ค. วันเดียว) · แต่งต้นคริสต์มาส ลุ้น Costume Angeling Knitted Cap',
    date: '2026-12-24T08:00:00+07:00',
    dateTh: '24 ธ.ค.',
    // Both end with 25 Dec UTC (event notice 235).
    ends: '2026-12-26T07:00:00+07:00',
    endsTh: '26 ธ.ค.',
    badge: 'XMAS',
  },
  {
    href: '/news/patch-2026-12-24#song',
    kind: 'event',
    title: 'A Song of Ice and Wind',
    blurb: 'Joanna ที่ Lutie ให้เลือกล่า Stormy Knight หรือ Hatii แลกคอสตูม · เควสรายวันได้บัฟ 4 ชั่วโมง',
    date: '2026-12-24T08:00:00+07:00',
    dateTh: '24 ธ.ค.',
    // Ends at the 7 Jan 2027 maintenance (event notice 236); the hour is not
    // announced, 08:00 is this season's usual start.
    ends: '2027-01-07T08:00:00+07:00',
    endsTh: '7 ม.ค.',
    cast: ['/images/monsters/1251.gif', '/images/monsters/1252.gif'],
  },
  {
    href: '/news/patch-2026-12-24#rush',
    kind: 'event',
    title: 'Year End Rush',
    blurb: 'ทุกเซิร์ฟช่วยกันล่ามอน ตีบวก ใช้ KP ครบเป้า ปลดล็อกคอสตูม 4 ชิ้น เช่น Archangel Wing',
    date: '2026-12-24T08:00:00+07:00',
    dateTh: '24 ธ.ค.',
    // Extended on 31 Dec (notice 243) to 3 Jan 23:59 UTC.
    ends: '2027-01-04T07:00:00+07:00',
    endsTh: '4 ม.ค.',
    badge: '10',
  },
  {
    href: '/news/notice-2026-12-21',
    kind: 'notice',
    title: 'ประกาศ 21 ธ.ค. · ทีมงานกำลังดูเรื่องอะไร',
    blurb: 'แล็กตอน WoE · Elemental Converter · PvP · คอสตูมอีเวนต์ซ้ำ ยังไม่มีวันแก้',
    date: '2026-12-21T18:00:00+07:00',
    dateTh: '21 ธ.ค.',
  },
  {
    href: '/news/patch-2026-12-10',
    kind: 'patch',
    title: 'แพทช์ 10 ธ.ค. · Lutie เมืองหิมะ',
    blurb: 'เปิด Lutie, Lutie Field, Toy Factory · ตู้แลกการ์ดที่ Comodo · โค้ด Advent วันละอัน 16–24 ธ.ค. · A Hard Choice, Bug Extermination จบ',
    date: '2026-12-10T08:00:00+07:00',
    dateTh: '10 ธ.ค.',
    badge: '10/12',
    cast: ['/images/monsters/1265.gif', '/images/monsters/1249.gif', '/images/monsters/1243.gif'],
  },
  {
    href: '/news/patch-2026-12-03',
    kind: 'patch',
    title: 'แพทช์ 3 ธ.ค. · คริสต์มาส',
    blurb: 'White Festa ที่ Aldebaran · Snowy Gifts รับของทุกวัน · Find the Santa · คอสตูมคริสต์มาส KP Shop · KP Shop ลด 10% รอบ 2 จบ',
    date: '2026-12-03T08:00:00+07:00',
    dateTh: '3 ธ.ค.',
    badge: '3/12',
    // Lead card art (owner, 3 Dec 2026: the newest patch should be the big
    // card); the lead is the first live row that has a cast.
    cast: ['/images/events/2026-12-03/ribello.png', '/images/events/2026-12-03/santa.png'],
  },
  {
    href: '/news/patch-2026-12-03#white-festa',
    kind: 'event',
    title: 'White Festa',
    blurb: 'เควสเทศกาลหิมะที่ Aldebaran ได้ Winter Snowflake ถึง 7 ม.ค. · Find the Santa จบแล้ว',
    // Live from the 3 Dec maintenance (start time used; the reopen hour is
    // not announced yet).
    date: '2026-12-03T08:00:00+07:00',
    dateTh: '3 ธ.ค.',
    // White Festa runs to the 7 Jan 2027 maintenance (event notice 213); the
    // hour is not announced, 08:00 is this season's usual start.
    ends: '2027-01-07T08:00:00+07:00',
    endsTh: '7 ม.ค.',
    cast: ['/images/events/2026-12-03/sparkle.png', '/images/events/2026-12-03/ribello.png', '/images/events/2026-12-03/santa.png'],
  },
  {
    href: '/news/patch-2026-11-26',
    kind: 'patch',
    title: 'แพทช์ 26 พ.ย. · MVP Raid Maya, Phreeoni',
    blurb: 'อีเวนต์ A Hard Choice เลือกข้างแลกคอสตูม · Bug Extermination ได้ Jasper Crest · KP Shop ลด 10% รอบ 2 · คอสตูม Cosmic',
    // Dated when the page went up (the day before), so it leads NOW PLAYING
    // ahead of the maintenance it announces.
    date: '2026-11-25T15:00:00+07:00',
    dateTh: '26 พ.ย.',
    badge: 'MVP',
    cast: ['/images/monsters/1147.gif', '/images/monsters/1159.gif'],
  },
  {
    href: '/news/patch-2026-11-26#hard-choice',
    kind: 'event',
    title: 'A Hard Choice · Bug Extermination',
    blurb: 'เลือกช่วย Guard Ars หรือ Old Woman Enko แลกคอสตูม · เควส Guillon ได้ Jasper Crest · เควสรายวันที่ Ant Hell',
    date: '2026-11-26T08:00:00+07:00',
    dateTh: '26 พ.ย.',
    // Ends at the 10 Dec maintenance (event notices 198 and 200). The hour is
    // not announced; 08:00 is this season's usual start.
    ends: '2026-12-10T08:00:00+07:00',
    endsTh: '10 ธ.ค.',
    // The event NPCs, rendered from the 26 Nov client.
    cast: ['/images/events/2026-11-26/guard-ars.png', '/images/events/2026-11-26/enko.png', '/images/events/2026-11-26/guillon.png'],
  },
  {
    href: '/news/patch-2026-11-12',
    kind: 'patch',
    title: 'แพทช์ 12 พ.ย. · เลเวลตัน 80',
    blurb: 'ปิดปรับปรุง 08:00–11:45 น. · Ant Hell Memorial · ดันใหม่ Karu, Izlude ใต้น้ำ 4–5 · Reset Cat รีเซ็ตฟรี',
    // Dated when the page went up (the day before), so it leads NOW PLAYING
    // ahead of the maintenance it announces.
    date: '2026-11-11T16:00:00+07:00',
    dateTh: '12 พ.ย.',
    badge: '80',
    // Ant Hell's Maya, then Hode and Orc Warrior from the hunting event.
    cast: ['/images/monsters/1147.gif', '/images/monsters/1127.gif', '/images/monsters/1023.gif'],
  },
  {
    href: '/news/patch-2026-11-05',
    kind: 'patch',
    title: 'ปิดปรับปรุง 5 พ.ย.',
    blurb: 'เริ่ม 08:00 น. · ส่วนลด Kafra Shop 10% รอบแรกจบ · คอสตูมเอนแชนต์รายการใหม่ 124 ชิ้น',
    // Dated when the page went up (the day before), so it leads NOW PLAYING
    // ahead of the maintenance it announces.
    date: '2026-11-04T15:00:00+07:00',
    dateTh: '5 พ.ย.',
    badge: '5/11',
  },
  {
    href: '/news/events-2026-11',
    kind: 'event',
    title: 'Gatchaman · Black Friday EXP x2',
    blurb: 'เควสคอลแลบที่ Morocc แลกการ์ด · EXP x2 ดรอป +20% ทุกเสาร์อาทิตย์ · คอสตูมผี Ghostly',
    date: '2026-10-29T08:00:00+07:00',
    dateTh: '29 ต.ค.',
    // Gatchaman ends at the 26 Nov maintenance (Black Friday at the 23 Nov
    // one). The hour is not announced; 08:00 is this season's usual start.
    ends: '2026-11-26T08:00:00+07:00',
    endsTh: '26 พ.ย.',
    badge: 'x2',
  },
  {
    href: '/news/patch-2026-10-29',
    kind: 'patch',
    title: 'เปิด Clock Tower · Gatchaman · Black Friday',
    blurb: 'ดันใหม่ พิกัด NPC เควสรายวัน Lv 70 อุปกรณ์ใหม่ 12 ชิ้นพร้อมผล WoE EU เลื่อนเวลา',
    date: '2026-10-29T08:00:00+07:00',
    dateTh: '29 ต.ค.',
    badge: 'CT',
    // One face per headline topic (owner, 29 Oct 2026): Clock for Clock
    // Tower, Ken for Gatchaman, Ghostring for Black Friday's ghost costumes.
    cast: ['/images/monsters/1269.gif', '/images/events/2026-11/ken.png', '/images/monsters/1120.gif'],
  },
  {
    href: '/news/guild-hall-of-fame-s1',
    kind: 'event',
    title: 'Guild Hall of Fame ซีซั่น 1',
    blurb: 'เควส Liechtenauer เลือกโล่ เก็บคะแนน Guild’s Honor รางวัลอันดับและรายเดือน',
    date: '2026-10-15T12:00:00+07:00',
    dateTh: '15 ต.ค.',
    // Ends at the 7 Jan 2027 maintenance; 08:00 is this season's usual start.
    ends: '2027-01-07T08:00:00+07:00',
    endsTh: '7 ม.ค.',
    badge: 'S1',
  },
  {
    href: '/news/patch-2026-10-15#marc',
    kind: 'event',
    title: 'GM Event: The Deep Deep Sea',
    blurb: 'ทุกวัน 19:00-19:30 น. ที่ Western Cave Karu ล่า Marc, Megalodon, Obeaune',
    date: '2026-10-15T12:00:00+07:00',
    dateTh: '15 ต.ค.',
    // Cut short: the 22 Oct maintenance ends it (Discord notice, 21 Oct).
    ends: '2026-10-22T08:00:00+07:00',
    endsTh: '22 ต.ค.',
    cast: ['/images/monsters/1045.gif', '/images/monsters/1064.gif', '/images/monsters/1044.gif'],
  },
  {
    href: '/news/events-2026-10',
    kind: 'event',
    title: 'กิจกรรม ต.ค. · Baphomet Cult · Amon Ra · Kumamon',
    blurb: 'วิธีทำเควสครบ พิกัด /navi ของที่ต้องเตรียม มอนที่ดรอป รางวัลคอสตูม และบัฟรายวัน',
    date: '2026-10-01T16:00:00+07:00',
    dateTh: '1 ต.ค.',
    ends: '2026-10-29T10:00:00+07:00',
    endsTh: '29 ต.ค.',
    cast: [
      '/images/events/2026-10/raymond.png',
      '/images/events/2026-10/amon-ra.png',
      '/images/events/2026-10/kumamon.png',
    ],
  },
  {
    href: '/news/patch-2026-10-15',
    kind: 'patch',
    title: 'MVP Raid Amon Ra, Baphomet · การ์ด Marc',
    blurb: 'Raid ใหม่ 2 ตัว อีเวนต์ GM ล่า Marc Guild Hall of Fame คอสตูมฮาโลวีน',
    date: '2026-10-15T08:00:00+07:00',
    dateTh: '15 ต.ค.',
    badge: 'MVP',
  },
  {
    href: '/news/patch-2026-10-01',
    kind: 'patch',
    title: 'เลเวล 70, Labyrinth Forest, Sphinx, Mjolnir',
    blurb: 'ของใหม่ มอนใหม่ ดันใหม่ 3 ที่',
    date: '2026-10-01T16:00:00+07:00',
    dateTh: '1 ต.ค.',
    badge: '70',
  },
  {
    href: '/news/battle-pass-summer-2026',
    kind: 'event',
    title: 'Battle Pass ฤดูร้อน',
    blurb: 'รางวัลทุก Tier และวิธีไต่',
    date: '2026-09-10T18:00:00+07:00',
    dateTh: '10 ก.ย.',
    // lib/battle-pass-summer.ts: ends at the 24 Dec maintenance. The hour is
    // not announced; 10:00 is the usual maintenance start, used for the
    // day count only.
    ends: '2026-12-24T10:00:00+07:00',
    endsTh: '24 ธ.ค.',
    badge: 'BP',
  },
  {
    href: '/news/patch-2026-09-17',
    kind: 'patch',
    title: 'MVP ใหม่ 4 ตัว, Pyramid, Geffen Dungeon, WoE',
    blurb: 'แพทช์ 17 ก.ย.',
    date: '2026-09-17T16:00:00+07:00',
    dateTh: '17 ก.ย.',
  },
  {
    href: '/news/patch-2026-09-03',
    kind: 'patch',
    title: 'เลเวล 60, อาชีพ 2, ดันเจี้ยนใหม่',
    blurb: 'แพทช์ 3 ก.ย.',
    date: '2026-09-03T16:00:00+07:00',
    dateTh: '3 ก.ย.',
    badge: '60',
  },
];

export const TIMELINE: NewsItem = {
  href: '/news/roadmap',
  kind: 'timeline',
  title: 'ไทม์ไลน์อัปเดต',
  blurb: 'มาแล้วอะไร เดือนหน้ามีอะไร',
  date: '',
  dateTh: '',
};

const DAY = 86400000;

/** Whole days left, counting a part day as one; null once it has ended. */
export function daysLeft(item: NewsItem, now: number): number | null {
  if (!item.ends) return null;
  const left = Date.parse(item.ends) - now;
  return left > 0 ? Math.ceil(left / DAY) : null;
}

export function isLive(item: NewsItem, now: number): boolean {
  return item.kind === 'event' && daysLeft(item, now) !== null && Date.parse(item.date) <= now;
}

/** NOW PLAYING: running events (soonest to end first), then the newest
 *  patch. Everything else is the archive, newest first. */
export function splitNews(now: number): { live: NewsItem[]; archive: NewsItem[] } {
  const events = NEWS.filter((n) => isLive(n, now)).sort((a, b) => Date.parse(a.ends!) - Date.parse(b.ends!));
  const patches = NEWS.filter((n) => n.kind === 'patch' && Date.parse(n.date) <= now).sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date),
  );
  // A patch from the last week leads: on patch day it is the news (owner,
  // 29 Oct 2026, asked for the Clock Tower patch on top instead of last).
  const fresh = patches[0] && now - Date.parse(patches[0].date) < 7 * DAY;
  const live = fresh ? [patches[0], ...events] : [...events, ...patches.slice(0, 1)];
  const archive = NEWS.filter((n) => !live.includes(n) && Date.parse(n.date) <= now).sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date),
  );
  return { live, archive };
}
