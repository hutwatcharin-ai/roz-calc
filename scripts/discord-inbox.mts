// The local end of the Discord inbox (scripts/discord-news.mjs). The inbox
// lives on the discord-inbox branch, checked out at ../roz-inbox:
//
//   npx tsx --env-file=.env.local scripts/discord-inbox.mts list
//       posts not yet turned into site changes, oldest first, with their files:
//       "new" ones (since the last round) to work on, and ones "left from an
//       earlier round" that this round leaves alone unless the owner names them
//   npx tsx --env-file=.env.local scripts/discord-inbox.mts done [<id or #no> ...]
//       mark posts handled once the news page or data fix is live, and close
//       the round (lastRun) -- run it at the end of every "ทำข่าว", even with
//       no posts to mark, or this round's leftovers come back as new
//   npx tsx --env-file=.env.local scripts/discord-inbox.mts skip|unskip <#no ...|old>
//       what the owner's /skip does, for when the owner says it in chat; only
//       ever on the owner's word, never Claude's own call (lib/inbox-state.mjs)
//   npx tsx --env-file=.env.local scripts/discord-inbox.mts names
//       rewrite names.json, the monsters, maps and items the hourly job looks
//       for in each post (run after a patch adds monsters or maps)
//
// Every command pulls first and pushes after, because the hourly job writes
// to the same branch.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { supabaseRead } from '../lib/supabase';
import { fetchAllRows } from '../lib/fetch-all-rows';
import { getMapCanonical } from '../lib/map-canonical';
import { itemHref } from '../lib/item-href';
import { applySkip, openPosts, type InboxState } from '../lib/inbox-state.mjs';

const REPO = process.cwd();
const DIR = path.resolve(REPO, '..', 'roz-inbox');
const git = (...args: string[]) => execFileSync('git', args, { cwd: DIR, encoding: 'utf8' }).trim();

function checkout() {
  if (!fs.existsSync(DIR)) {
    execFileSync('git', ['fetch', 'origin', 'discord-inbox'], { cwd: REPO });
    execFileSync('git', ['worktree', 'add', DIR, 'discord-inbox'], { cwd: REPO });
  }
  git('pull', '--rebase', '--quiet');
}

function save(message: string) {
  git('add', '-A');
  if (!git('status', '--porcelain')) return;
  git('commit', '--quiet', '-m', message);
  git('push', '--quiet');
}

const statePath = () => path.join(DIR, 'state.json');
const readState = () => JSON.parse(fs.readFileSync(statePath(), 'utf8')) as InboxState;
const writeState = (state: InboxState) => fs.writeFileSync(statePath(), JSON.stringify(state, null, 2) + '\n');

const [cmd, ...args] = process.argv.slice(2);
checkout();

if (cmd === 'list') {
  const state = readState();
  const { fresh, old } = openPosts(state);
  const show = (p: (typeof fresh)[number]) => {
    console.log(`#${p.no} ${p.urgent ? 'URGENT ' : ''}${p.kind === 'player' ? '[player] ' : ''}${p.id}  ${p.title}`);
    console.log(`    ${path.join(DIR, p.file ?? '')}`);
  };
  console.log(`last round closed: ${state.lastRun ?? 'never'}`);
  console.log(fresh.length ? `NEW (${fresh.length}) -- work on these:` : 'NEW: nothing');
  fresh.forEach(show);
  if (old.length) {
    console.log(`\nLEFT FROM AN EARLIER ROUND (${old.length}) -- do not touch unless the owner names one:`);
    old.forEach(show);
  }
} else if (cmd === 'done') {
  const state = readState();
  const posts = state.posts ?? [];
  const marked = args.map((a) => {
    const no = /^#?(\d{1,4})$/.exec(a);
    const p = no ? posts[Number(no[1]) - 1] : posts.find((x) => x.id === a);
    if (!p) throw new Error(`no such post: ${a}`);
    return p;
  });
  for (const p of marked) p.done = true;
  state.lastRun = new Date().toISOString();
  writeState(state);
  save(marked.length ? `Done: ${marked.map((p) => p.title).join('; ')}`.slice(0, 200) : 'Round closed, nothing marked');
  const { fresh, old } = openPosts(state);
  console.log(`marked ${marked.length}, round closed; ${fresh.length + old.length} still open (all now "left from an earlier round")`);
} else if (cmd === 'skip' || cmd === 'unskip') {
  const state = readState();
  const changed = applySkip(state, cmd, args.join(' '), new Date().toISOString());
  writeState(state);
  save(`${cmd === 'skip' ? 'Skip' : 'Unskip'}: ${changed.map((p) => p.title).join('; ')}`.slice(0, 200));
  console.log(`${cmd}ped ${changed.length}`);
} else if (cmd === 'names') {
  const db = supabaseRead();
  const monsters = await fetchAllRows<{ id: number; name_en: string | null; hp: number | null }>((from, to) =>
    db.from('monsters').select('id, name_en, hp').order('id').range(from, to),
  );
  const maps = await fetchAllRows<{ map_code: string; map_display_name: string | null }>((from, to) =>
    db.from('map_stats').select('map_code, map_display_name').order('map_code').range(from, to),
  );
  const items = await fetchAllRows<{ id: number; name_en: string | null; category: string | null }>((from, to) =>
    db.from('items').select('id, name_en, category').order('id').range(from, to),
  );
  if (monsters.error || maps.error || items.error) throw monsters.error ?? maps.error ?? items.error;
  const canonical = await getMapCanonical();

  // One entry per name: the first id wins for monsters and items (the
  // classic id, which is the page the site links), the canonical code for maps.
  const names = new Map<string, { name: string; href: string; kind: string }>();
  const add = (name: string | null, href: string, kind: string) => {
    if (name && !names.has(name.toLowerCase())) names.set(name.toLowerCase(), { name, href, kind });
  };
  // Monsters with 0 HP are event placeholders (Ztw Ricecake), not monsters.
  for (const m of monsters.data ?? []) if (m.hp) add(m.name_en, `/database/monsters/${m.id}`, 'monster');
  for (const m of maps.data ?? []) add(m.map_display_name, `/database/maps/${canonical.byCode[m.map_code] ?? m.map_code}`, 'map');
  for (const i of items.data ?? []) add(i.name_en, itemHref(i.id, i.category), 'item');

  const out = { built: new Date().toISOString().slice(0, 10), names: [...names.values()] };
  fs.writeFileSync(path.join(DIR, 'names.json'), JSON.stringify(out) + '\n');
  save(`Names for matching (${out.names.length})`);
  console.log(`${out.names.length} names written`);
} else {
  console.log('usage: discord-inbox.mts list | done [<id or #no>...] | skip|unskip <#no...|old> | names');
}
