// One command for the game-file half of a patch (owner, 25 Dec 2026: "as
// automatic as it can be"). The steps and who does what: docs/UPDATE-RUNBOOK.md.
//
//   npm run patch -- --client   open the game's updater, wait for the patch, close
//                               it, then run GrfDiffTool (about 25 minutes when
//                               the client changed). Never starts the game.
//   npm run patch -- --diff     only the GrfDiffTool half of --client.
//   npm run patch -- --wait     read the announcement channel every 5 minutes and end
//                               at the first new official post (or after 9 hours).
//                               --since=<message id> starts from that post.
//   npm run patch               report what is new. Reads only: the data files it
//                               has to rebuild for the comparison are put back.
//   npm run patch -- --apply    back the tables up, then write items, names, maps,
//                               monster counts and costume pictures. Stops at the
//                               first step that fails.
//   npm run patch -- --check    before the preview: what is still missing.
//   npm run patch -- --baseline remember this client as "already handled".
//
// Writing prose, reading the notices and judging sources stay by hand.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CLIENT_GRF, WEEKLY, currentClientFile } from './grf-snapshots.mjs';
import { added, maintenance, overdue, planSpawns } from './patch-plan.mjs';

const GAME = 'D:/RagnarokZero';
const SYSTEM = `${GAME}/System`;
const SHORTCUT = 'C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\\Gravity\\RagnarokZero\\RagnarokZero.lnk';
const DIFF_TOOL = 'D:/Data grf roz/GrfDiffTool/GrfDiffTool.exe';
const STATE = 'D:/Data grf roz/patch-state'; // outside the public repo
const BASELINE = `${STATE}/baseline.json`;
const KEPT = 'D:/Data grf roz/client-kept/files/data'; // also in grf_snapshots.py
const NAVI = 'luafiles514/lua files/navigation';

const flags = new Set(process.argv.slice(2));
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));

/** Runs a step and returns its output; a failure stops everything, naming the step. */
function step(name, cmd, args) {
  console.log(`\n--- ${name}`);
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 256e6, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  const text = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
  if (r.status !== 0) {
    console.error(text.split('\n').slice(-25).join('\n'));
    console.error(`\nSTOPPED at "${name}" (exit ${r.status ?? r.error?.message}). Later steps did not run.`);
    process.exit(1);
  }
  console.log(text.split('\n').slice(-3).join('\n'));
  return text;
}
const py = (name, script, ...args) => step(name, 'py', ['-3', `scripts/${script}`, ...args]);
const node = (name, script, ...args) => step(name, process.execPath, ['--env-file=.env.local', `scripts/${script}`, ...args]);
const ps = (command) => execFileSync('powershell', ['-NoProfile', '-Command', command], { encoding: 'utf8' }).trim();

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  return {
    async all(table) {
      const out = [];
      for (;;) {
        const res = await fetch(`${url}/rest/v1/${table}?select=*&order=id&limit=1000&offset=${out.length}`, { headers });
        if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
        const page = await res.json();
        out.push(...page);
        if (page.length < 1000) return out;
      }
    },
    async setAmount(r) {
      const was = r.amount == null ? 'is.null' : `eq.${r.amount}`;
      const res = await fetch(`${url}/rest/v1/monster_spawns?id=eq.${r.id}&amount=${was}`, {
        method: 'PATCH', headers: { ...headers, Prefer: 'return=representation' }, body: JSON.stringify({ amount: r.to }),
      });
      const body = await res.json();
      if (!res.ok || body.length !== 1) throw new Error(`spawn row ${r.id}: ${res.status} ${JSON.stringify(body)}`);
    },
  };
}

function scan() {
  const out = path.join(os.tmpdir(), 'roz-patch-scan.json');
  // currentClientFile() reuses one temp folder, so the first file is copied
  // away before the second is read.
  const npc = path.join(os.tmpdir(), 'roz-navi_npc.lub');
  fs.copyFileSync(currentClientFile(`${NAVI}/navi_npc.lub`), npc);
  py('NPCs, quests and monster counts in the client', 'patch_scan.py', npc, currentClientFile(`${NAVI}/navi_mob.lub`), SYSTEM, out);
  return readJson(out);
}

// --- --client -------------------------------------------------------------

const clientStamp = () => {
  const s = fs.statSync(CLIENT_GRF);
  return `${fs.readFileSync(`${GAME}/patch.inf`).readUInt32LE(0)}/${s.size}/${s.mtimeMs}`;
};
const free = () => {
  try {
    return ps(`try { $f=New-Object IO.FileStream('${CLIENT_GRF}','Open','Read','Read'); $f.Close(); 'free' } catch { 'busy' }`) === 'free';
  } catch { return false; }
};
const updaters = () => ps("@(Get-Process | Where-Object { $_.Name -eq 'ROZ Global' }).Id -join ','").split(',').filter(Boolean);

/** Bytes the updater has read, written and sent so far. */
const updaterIo = () => Number(ps("$n=0; Get-CimInstance Win32_Process -Filter \"name='ROZ Global.exe'\" | ForEach-Object { $n += $_.ReadTransferCount + $_.WriteTransferCount + $_.OtherTransferCount }; $n"));

/**
 * The updater runs as administrator, so closing it needs that right too (owner
 * allowed it 25 Dec 2026, for the updater window this script opened and nothing
 * else). Only a process that is still named ROZ Global is touched: never the
 * game itself (Ragexe).
 */
async function closeUpdater(ids) {
  for (const force of ['', "'/F',"]) {
    for (const id of ids.filter((i) => /^\d+$/.test(i) && updaters().includes(i))) {
      ps(`Start-Process taskkill.exe -ArgumentList ${force}'/PID','${id}' -Verb RunAs -WindowStyle Hidden -Wait`);
    }
    for (let i = 0; i < 4 && updaters().length; i++) await sleep(3);
    if (!updaters().length) break;
  }
  console.log(updaters().length ? 'NOTE: the updater window is still open; close it by hand before the next run' : 'updater closed');
}

async function client() {
  if (ps("@(Get-Process | Where-Object { $_.Name -eq 'Ragexe' }).Count") !== '0') {
    // Someone is playing: after a maintenance that means they patched already.
    // Never close their game; the diff only reads the archive.
    console.log('the game is running: updater skipped, reading the client as it is');
    return diff();
  }
  const before = clientStamp();
  // It checks for a patch only when it opens, so one left open proves nothing.
  if (updaters().length) throw new Error('an updater window is already open: close it, then run this again');
  ps(`Start-Process '${SHORTCUT}'`);
  await sleep(5);
  const mine = updaters(); // only these get closed below
  if (!mine.length) throw new Error('the updater did not open');
  console.log(`updater opened; patch ${before.split('/')[0]}`);

  // It patches by itself. Done = three minutes with nothing written to the client
  // and under 200 KB moved by the updater. A download moves far more; idle, it
  // still reads a few hundred bytes a minute.
  const deadline = Date.now() + 60 * 60e3;
  let last = before;
  let io = updaterIo();
  let quiet = Date.now();
  while (Date.now() - quiet < 180e3) {
    if (Date.now() > deadline) throw new Error('the updater was still writing after an hour');
    await sleep(10);
    const now = clientStamp();
    const nowIo = updaterIo();
    if (now !== last || nowIo - io > 200e3 || !free()) { last = now; io = nowIo; quiet = Date.now(); }
  }
  console.log(last === before ? 'no change to the client' : `client updated: patch ${before.split('/')[0]} -> ${last.split('/')[0]}`);

  await closeUpdater(mine);

  return diff();
}

/**
 * GrfDiffTool deletes the previous snapshot's files once a new one is written.
 * After a small hotfix that would leave the Python scripts on the 22 Sep client
 * for every table the hotfix did not touch, so the files move on to KEPT, which
 * weekly_roots() searches last. Copied before every run, so KEPT stays newest.
 */
function keepPayload(snapshot) {
  let files = 0;
  for (const part of ['added', 'changed']) {
    const from = `${snapshot}/${part}/data`;
    if (!fs.existsSync(from)) continue;
    fs.cpSync(from, KEPT, { recursive: true, force: true });
    for (const e of fs.readdirSync(from, { recursive: true, withFileTypes: true })) {
      if (!e.isFile()) continue;
      const src = path.join(e.parentPath ?? e.path, e.name);
      if (fs.statSync(path.join(KEPT, path.relative(from, src))).size !== fs.statSync(src).size) throw new Error(`not copied whole: ${src}`);
      files++;
    }
  }
  console.log(`kept ${files} files of ${path.basename(snapshot)} in ${KEPT}`);
}

function diff() {
  const latest = readJson(`${WEEKLY}/latest.json`).manifest;
  const summary = path.join(path.dirname(latest), 'summary.json');
  if (fs.statSync(CLIENT_GRF).mtimeMs <= Date.parse(readJson(summary).generatedAt)) {
    console.log(`GrfDiffTool: snapshot ${path.basename(path.dirname(latest))} already covers this client`);
    return;
  }
  // A second run would delete the first one's working folder.
  if (ps('@(Get-Process GrfDiffTool -ErrorAction SilentlyContinue).Count') !== '0') throw new Error('GrfDiffTool is already running: wait for it to finish');
  keepPayload(path.dirname(latest));
  step('GrfDiffTool (about 25 minutes)', DIFF_TOOL, ['--run', '--grf', CLIENT_GRF.replaceAll('/', '\\'), '--output', WEEKLY.replaceAll('/', '\\')]);
  // The tool is a window program: trust the files it leaves, not its exit code.
  // When only bytes moved and no entry changed it writes no snapshot at all.
  const after = readJson(`${WEEKLY}/latest.json`).manifest;
  console.log(after === latest ? 'GrfDiffTool wrote no new snapshot: no entry changed, or it failed. Check before going on.' : `new snapshot: ${path.dirname(after)}`);
  if (after === latest) process.exitCode = 2;
}

// --- report ----------------------------------------------------------------

async function report() {
  const LOCAL = ['data/game-items.json', 'data/map-availability.json'];
  const kept = new Map(LOCAL.map((f) => [f, fs.readFileSync(f)]));
  // step() leaves through process.exit, which skips finally blocks.
  const restore = () => { for (const [f, b] of kept) fs.writeFileSync(f, b); };
  process.once('exit', restore);

  const oldItems = readJson(LOCAL[0]).items;
  const oldMaps = readJson(LOCAL[1]).maps;
  py('Item table', 'build-game-items.py', SYSTEM);
  const imports = py('Items we lack', 'import-new-client-items.py');
  const renames = node('Items the game renamed', 'rename-items-to-game.mjs');
  node('Open maps', 'build-map-availability.mjs');
  const newItems = readJson(LOCAL[0]).items;
  const newMaps = readJson(LOCAL[1]).maps;
  const seen = scan();
  const base = fs.existsSync(BASELINE) ? readJson(BASELINE) : null;
  const spawns = planSpawns(seen.spawns, await db().all('monster_spawns'));

  const itemRows = imports.split('\n').filter((l) => /^\s*\d+ .*icon=/.test(l));
  const fit = readJson('data/costume-fit.json').items;
  const noPicture = Object.entries(newItems).filter(([id, i]) => i.costume && i.name && !fit[id]);
  const wasMissing = new Set(base?.noPicture ?? []);
  const npcs = added(seen.npcs, base?.npcs);
  const quests = added(Object.keys(seen.quests), base && Object.keys(base.quests));
  const opened = Object.keys(oldMaps).filter((m) => !newMaps[m]);
  const textChanged = Object.keys(newItems).filter((id) => oldItems[id] && JSON.stringify(oldItems[id].desc) !== JSON.stringify(newItems[id].desc));
  const map = (r) => `${r.map_code} #${r.monster_id}: ${r.amount ?? 'ว่าง'} -> ${r.to}`;

  const section = (title, list) => [`## ${title}: ${list ? list.length : 'ไม่มีชุดก่อนให้เทียบ'}`, '', ...(list ?? []).map((x) => `- ${x}`), ''];
  const md = [
    `# สรุปไฟล์เกม ${today}`, '',
    `ไฟล์เกมชุด ${path.basename(path.dirname(readJson(`${WEEKLY}/latest.json`).manifest))} · เทียบกับชุดที่ทำแล้ว ${base?.date ?? 'ยังไม่มี'}`, '',
    ...section('ไอเทมใหม่ที่เว็บยังไม่มี', itemRows.map((l) => l.trim())),
    ...section('ไอเทมใหม่ที่ไม่มีไอคอน', itemRows.filter((l) => l.includes('icon=-')).map((l) => l.trim())),
    `## ชื่อไอเทมที่เปลี่ยน: ${renames.match(/^(\d+) of/m)?.[1] ?? '?'}`, '',
    ...renames.split('\n').filter((l) => l.startsWith('  #')).map((l) => `- ${l.trim()}`), '',
    ...section('คำอธิบายไอเทมที่เปลี่ยน', textChanged.map((id) => `${id} ${newItems[id].name}`)),
    ...section('คอสตูมที่ยังไม่มีรูปลองใส่ (ใหม่รอบนี้)', noPicture.filter(([id]) => !wasMissing.has(id)).map(([id, i]) => `${id} ${i.name}`)),
    ...section('แมพที่เปิดเพิ่ม', opened),
    ...section('NPC ใหม่หรือย้ายจุด (แมพ|รูป|x|y)', npcs),
    ...section('เควสใหม่', quests && quests.map((q) => `${q} ${seen.quests[q]}`)),
    ...section('จำนวนมอนที่จะเติม', spawns.fill.map(map)),
    ...section('จำนวนมอนที่เปลี่ยน', spawns.change.map(map)),
    ...section('มอนในไฟล์เกมที่เว็บยังไม่มีในแมพนั้น (แมพ|มอน)', added(spawns.missing, base?.missing)),
    `## จำนวนมอนที่ยังไม่รู้: ${spawns.unknown.length}`, '',
  ].join('\n');
  fs.mkdirSync(STATE, { recursive: true });
  const file = `${STATE}/report-${today}.md`;
  fs.writeFileSync(file, md);
  restore();
  console.log(`\n=== ${md.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3)).join('\n=== ')}`);
  console.log(`\nfull list: ${file}\nnothing was changed`);
}

// --- --apply ----------------------------------------------------------------

async function apply() {
  const d = db();
  const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', '_').replace(':', '');
  const dir = `${STATE}/backup-${stamp}`;
  fs.mkdirSync(dir, { recursive: true });
  for (const t of ['items', 'monster_spawns']) {
    const rows = await d.all(t);
    if (!rows.length) throw new Error(`${t} read back empty: nothing was changed`);
    fs.writeFileSync(`${dir}/${t}.json`, JSON.stringify(rows), { flag: 'wx' });
    console.log(`backup: ${dir}/${t}.json (${rows.length} rows)`);
  }
  py('Item table', 'build-game-items.py', SYSTEM);
  py('Add new items', 'import-new-client-items.py', '--apply');
  node('Rename items', 'rename-items-to-game.mjs', '--apply');
  node('Items not in the game', 'build-game-absent.mjs');
  node('Open maps', 'build-map-availability.mjs');
  node('Star gear droppers', 'build-star-droppers.mjs');

  const seen = scan();
  const plan = planSpawns(seen.spawns, await d.all('monster_spawns'));
  for (const r of [...plan.fill, ...plan.change]) await d.setAmount(r);
  const left = planSpawns(seen.spawns, await d.all('monster_spawns'));
  if (left.fill.length + left.change.length) throw new Error('monster counts did not all save');
  console.log(`monster counts: ${plan.fill.length} filled, ${plan.change.length} changed`);

  node('Keep costume sprites', 'keep-client-sprites.mjs');
  py('Try-on pictures', 'build-costume-fit.py', '--new');
  step('Dressing room build', 'cmd', ['/c', 'npm run dress-up:build']);
  step('Dressing room upload', 'cmd', ['/c', 'npm run dress-up:upload']);
  console.log('\nDone. Next: pages and pictures by hand, then --check, then the preview.');
}

// --- --check -----------------------------------------------------------------

async function check() {
  const problems = [];
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
  for (const o of overdue(fs.readFileSync('docs/UPDATE-LEDGER.md', 'utf8'), today)) problems.push(`เลยวันแล้วใน ledger: ${o.date} ${o.text.slice(0, 110)}`);
  for (const p of fs.readdirSync('app/news').filter((p) => /^patch-/.test(p) && p >= 'patch-2026-11-26')) {
    const src = fs.readFileSync(`app/news/${p}/page.tsx`, 'utf8');
    if (!src.includes('<AdSlot slot="')) problems.push(`${p}: ไม่มีแบนเนอร์`);
    if (!fs.existsSync(`app/news/${p}/opengraph-image.png`)) problems.push(`${p}: ไม่มีการ์ดข่าว (scripts/build-news-cards.mts)`);
    if (!fs.readFileSync('data/site-updates.json', 'utf8').includes(`/news/${p}`)) problems.push(`${p}: ไม่มีแถวใน data/site-updates.json`);
    for (const m of src.matchAll(/['"](\/images\/[^'"$`{}]+\.(?:png|webp|gif))['"]/g)) if (!fs.existsSync(`public${m[1]}`)) problems.push(`${p}: ไม่มีไฟล์รูป ${m[1]}`);
  }
  const base = fs.existsSync(BASELINE) ? readJson(BASELINE) : null;
  const fit = readJson('data/costume-fit.json').items;
  const was = new Set(base?.noPicture ?? []);
  for (const [id, i] of Object.entries(readJson('data/game-items.json').items)) {
    if (i.costume && i.name && !fit[id] && !was.has(id)) problems.push(`คอสตูมยังไม่มีรูปลองใส่: ${id} ${i.name}`);
  }
  git('fetch', '-q', 'origin');
  const posts = JSON.parse(git('show', 'origin/discord-inbox:state.json')).posts ?? [];
  posts.forEach((p, i) => { if (!p.done && !p.skipped) problems.push(`Discord ยังไม่ทำ: #${i + 1} ${p.title}`); });
  const m = maintenance(posts, Date.now());
  console.log(m ? `maintenance: ${m.title} (${m.completed ? 'server is back' : 'not finished'})` : 'no maintenance in the last five days');
  if (git('log', '--oneline', 'HEAD..origin/master').trim()) problems.push('มี commit จากที่อื่นที่ยังไม่ได้ดึงลงมา');
  console.log(problems.length ? `\n${problems.length} ข้อที่ต้องดู:\n- ${problems.join('\n- ')}` : '\nไม่เจอของที่ลืม');
}

// --- --wait -------------------------------------------------------------------

// Straight from Discord, read only. The hourly GitHub job that fills the inbox
// really runs every three to seven hours (checked 25 Dec 2026).
async function wait() {
  const CHANNEL = '1562409676228792371'; // #ข่าวทางการ, as in discord-news.mjs
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) throw new Error('DISCORD_BOT_TOKEN is not set');
  const read = async (query) => {
    const res = await fetch(`https://discord.com/api/v10/channels/${CHANNEL}/messages?${query}`, { headers: { Authorization: `Bot ${token}` }, signal: AbortSignal.timeout(30e3) });
    if (!res.ok) throw new Error(`Discord: ${res.status}`);
    return (await res.json()).filter((m) => m.type === 0);
  };
  const title = (m) => {
    const src = m.message_snapshots?.[0]?.message ?? m;
    const line = (src.content ?? '').split('\n').find((l) => l.trim() && !/^\|*@everyone\|*$/.test(l.trim()));
    return (src.embeds?.find((e) => e.title)?.title ?? line ?? '(no title)').slice(0, 200);
  };
  const since = [...flags].find((f) => /^--since=\d+$/.test(f))?.slice(8) ?? (await read('limit=1'))[0]?.id ?? '0';
  console.log(`waiting for a post after ${since}`);
  const end = Date.now() + 9 * 3600e3;
  let failures = 0;
  while (Date.now() < end) {
    try {
      const posts = (await read(`limit=50&after=${since}`)).sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
      failures = 0;
      if (posts.length) {
        for (const m of posts) console.log(`NEW ${m.id} ${m.timestamp} ${title(m)}`);
        const m = maintenance(posts.map((p) => ({ title: title(p), at: p.timestamp })), Date.now());
        console.log(m?.completed ? 'SERVER IS BACK' : 'server: no "Completed" post among these');
        console.log(`next: --since=${posts.at(-1).id}`);
        return;
      }
    } catch (e) {
      // One dropped connection is normal here; an hour of them is not.
      if (++failures >= 12) throw e;
    }
    await sleep(300);
  }
  console.log('nothing new in 9 hours');
}

function baseline() {
  const seen = scan();
  const fit = readJson('data/costume-fit.json').items;
  const noPicture = Object.entries(readJson('data/game-items.json').items).filter(([id, i]) => i.costume && i.name && !fit[id]).map(([id]) => id);
  return db().all('monster_spawns').then((rows) => {
    fs.mkdirSync(STATE, { recursive: true });
    fs.writeFileSync(BASELINE, JSON.stringify({ date: today, ...seen, noPicture, missing: planSpawns(seen.spawns, rows).missing }));
    console.log(`remembered: ${BASELINE}`);
  });
}

const run = flags.has('--client') ? client : flags.has('--diff') ? diff : flags.has('--wait') ? wait : flags.has('--apply') ? apply : flags.has('--check') ? check : flags.has('--baseline') ? baseline : report;
await run();
