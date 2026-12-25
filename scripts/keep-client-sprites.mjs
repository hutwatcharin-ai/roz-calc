// Keeps a lasting copy of the headgear and garment sprites that no extracted
// folder holds any more.
//
// GrfDiffTool deletes the files of every snapshot but the newest, so a costume
// added two patches ago was in no folder: the next build could not find its
// sprite and dropped a picture the site already had (20 costumes, lost on
// 3 and 10 Dec 2026, found 23 Dec 2026). This compares the newest snapshot's
// file list (manifest.jsonl: the whole client) with the folders the Python
// scripts read, and reads what is missing out of the installed data.grf into
// D:/Data grf roz/client-kept/files/data, which weekly_roots() searches last.
// Run it after GrfDiffTool, before the costume builds (npm run dress-up:build
// does so itself).
//
//   node scripts/keep-client-sprites.mjs [--dry-run]
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENT_GRF, WEEKLY, weeklyRoots } from './grf-snapshots.mjs';

const KEPT = 'D:/Data grf roz/client-kept/files/data';
const FALLBACK = ['D:/Data grf roz/grf-2026-10-15-sprites/files/data', 'D:/Data grf roz/data_grf_extracted/files/data'];
const FOLDERS = ['sprite/악세사리', 'sprite/로브'];
const dryRun = process.argv.includes('--dry-run');

/** Lower-case paths under data/ of every wearable sprite in a folder. */
function wearables(root) {
  const out = new Set();
  for (const f of FOLDERS) {
    if (!fs.existsSync(`${root}/${f}`)) continue;
    for (const e of fs.readdirSync(`${root}/${f}`, { recursive: true })) out.add(`${f}/${String(e).replaceAll('\\', '/')}`.toLowerCase());
  }
  return out;
}

const latest = fs.readdirSync(WEEKLY).filter((d) => /^\d{4}-\d{2}-\d{2}(_\d{4})?$/.test(d) && fs.existsSync(`${WEEKLY}/${d}/manifest.jsonl`)).sort().at(-1);
if (!latest) throw new Error(`no snapshot with a manifest.jsonl under ${WEEKLY}`);
const have = new Set([...weeklyRoots(), ...FALLBACK].flatMap((r) => [...wearables(r)]));
const kept = wearables(KEPT);
const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

const want = new Map(); // path in the archive -> sha256
for (const line of fs.readFileSync(`${WEEKLY}/${latest}/manifest.jsonl`, 'utf8').replace(/^\uFEFF/, '').split('\n')) {
  if (!line.trim()) continue;
  const { path: p, sha256 } = JSON.parse(line);
  const rel = p.slice('data/'.length);
  if (!FOLDERS.some((f) => rel.startsWith(`${f}/`)) || have.has(rel.toLowerCase())) continue;
  if (kept.has(rel.toLowerCase()) && sha(`${KEPT}/${rel}`) === sha256) continue;
  want.set(p, sha256);
}
console.log(`snapshot ${latest}: ${want.size} wearable sprite files in no extracted folder`);

if (want.size && !dryRun) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'roz-kept-'));
  const tool = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'grf-extract.mjs');
  // One pattern per folder: a garment has hundreds of files, and the full list
  // of names would not fit on a Windows command line.
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const dirs = new Set([...want.keys()].map((p) => (p.includes('/로브/') ? p.split('/').slice(0, 4).join('/') + '/' : p)));
  execFileSync(process.execPath, [tool, CLIENT_GRF, tmp, '--match', `^(${[...dirs].map(escape).join('|')})`], { stdio: ['ignore', 'inherit', 'inherit'] });
  let bad = 0;
  for (const [p, sha256] of want) {
    const from = path.join(tmp, 'files', p);
    // The snapshot may be older than the installed game; only take what matches it.
    if (!fs.existsSync(from) || sha(from) !== sha256) { bad++; console.log('NOT KEPT (missing or differs from the snapshot):', p); continue; }
    const to = `${KEPT}/${p.slice('data/'.length)}`;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`kept ${want.size - bad} files in ${KEPT}`);
  if (bad) process.exitCode = 1;
}
