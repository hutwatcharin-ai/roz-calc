// /skip and /unskip from the Telegram bot (lib/telegram-bot.ts), run by
// .github/workflows/inbox-skip.yml: marks Discord inbox posts as needing
// nothing (or puts them back), pushes state.json to the discord-inbox branch,
// then tells the owner on Telegram. The bot's server only starts this
// workflow; it holds no token that can push (owner, 10 Dec 2026).
//
//   node scripts/inbox-skip.mjs <skip|unskip> "<numbers or old>"
//
// INBOX is the discord-inbox checkout. The hourly discord-news job writes the
// same branch, so a push that loses the race starts over from the branch as
// it now is -- numbers never move, so the same numbers still mean the same posts.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { applySkip } from '../lib/inbox-state.mjs';

const [action, target = ''] = process.argv.slice(2);
if (action !== 'skip' && action !== 'unskip') throw new Error('usage: inbox-skip.mjs <skip|unskip> "<numbers or old>"');
const INBOX = process.env.INBOX || 'inbox';
const CHAT = process.env.TELEGRAM_CHAT_ID || '6242848323';
const git = (...args) => execFileSync('git', args, { cwd: INBOX, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function telegram(text) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return console.log(text);
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  const body = await res.json();
  if (!body.ok) throw new Error(`Telegram: ${body.description}`);
}

const file = path.join(INBOX, 'state.json');
let changed;
try {
  for (let attempt = 1; ; attempt++) {
    git('fetch', '--quiet', 'origin', 'discord-inbox');
    git('reset', '--quiet', '--hard', 'origin/discord-inbox');
    const state = JSON.parse(fs.readFileSync(file, 'utf8'));
    changed = applySkip(state, action, target, new Date().toISOString()).map((p) => ({ ...p, no: `#${state.posts.indexOf(p) + 1}` }));
    const numbers = changed.map((p) => p.no).join(' ');
    fs.writeFileSync(file, JSON.stringify(state, null, 2) + '\n');
    git('add', 'state.json');
    git('commit', '--quiet', '-m', `${action === 'skip' ? 'Skip' : 'Unskip'} ${numbers}`);
    try {
      git('push', '--quiet', 'origin', 'HEAD:discord-inbox');
      break;
    } catch (e) {
      if (attempt >= 4) throw e;
      console.log(`push lost a race (attempt ${attempt}), starting over`);
    }
  }
} catch (e) {
  await telegram(`⚠️ /${action} ${esc(target)} ไม่สำเร็จ: ${esc(e instanceof Error ? e.message : e).slice(0, 300)}`);
  throw e;
}

await telegram(
  [
    `${action === 'skip' ? '⏭ <b>ข้ามแล้ว</b>' : '↩️ <b>เอากลับมาแล้ว</b>'} ${changed.length} อัน`,
    ...changed.map((p) => `• ${p.no} ${esc(p.title)}`),
    action === 'skip' ? 'เอากลับมาได้ด้วย /unskip เลข' : '',
  ]
    .filter(Boolean)
    .join('\n'),
);
