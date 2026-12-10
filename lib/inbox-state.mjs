// Rules for the Discord inbox (discord-inbox branch, state.json), shared by
// the Telegram bot (lib/telegram-bot.ts), the 14:00 report
// (scripts/telegram-report.mjs), the local "ทำข่าว" tool
// (scripts/discord-inbox.mts) and the /skip workflow (scripts/inbox-skip.mjs).
// Plain JavaScript so the Actions workflows run it with bare node.
//
// A post is open until it is done (turned into site changes) or skipped (the
// owner decided it needs nothing, owner 10 Dec 2026). Only the owner skips;
// Claude never does. state.lastRun is when the last "ทำข่าว" round finished:
// open posts from before it are "old" -- seen last round and left -- and a new
// round leaves them alone unless the owner names them.
//
// A post's number is its place in state.posts, counted from 1. Posts are only
// ever appended, so a number never moves to another post, and "/skip 3" still
// means the post the owner saw as #3 even if new ones came in since.

/**
 * @typedef {{ id: string; title: string; kind: 'official' | 'player'; urgent: boolean; at: string; done: boolean;
 *   notice?: boolean; skipped?: string; file?: string }} Post
 * @typedef {{ posts?: Post[]; lastRun?: string | null }} InboxState
 */

/** @param {Post} p */
export const isOpen = (p) => !p.done && !p.skipped;

/** @param {string} at ISO time, or a bare YYYY-MM-DD (the first posts), read as Thailand noon. */
const timeOf = (at) => Date.parse(at.length === 10 ? `${at}T12:00:00+07:00` : at);

/**
 * Open posts, numbered, split into ones that came after the last round and ones
 * left from before it.
 * @param {InboxState} state
 * @returns {{ fresh: (Post & { no: number })[]; old: (Post & { no: number })[] }}
 */
export function openPosts(state) {
  const cut = state.lastRun ? Date.parse(state.lastRun) : -Infinity;
  const open = (state.posts ?? []).map((p, i) => ({ ...p, no: i + 1 })).filter(isOpen);
  return { fresh: open.filter((p) => !(timeOf(p.at) < cut)), old: open.filter((p) => timeOf(p.at) < cut) };
}

/**
 * The one line the bot and the 14:00 report give the posts left from earlier
 * rounds, so they stop filling the screen.
 * @param {{ at: string }[]} old
 * @param {number} now
 */
export function oldLine(old, now) {
  const days = Math.floor((now - Math.min(...old.map((p) => timeOf(p.at)))) / 86400e3);
  return `🗂 ค้างจากรอบก่อน ${old.length} อัน (เก่าสุด ${days} วัน) · ดู /inbox old`;
}

/**
 * Which posts "/skip 3 5", "/skip old" or "/unskip 3" mean. Throws, naming
 * the problem in Thai, when a number is not a post or cannot change that way.
 * @param {InboxState} state
 * @param {'skip' | 'unskip'} action
 * @param {string} target numbers separated by spaces or commas, or "old" (skip only)
 * @returns {number[]} indexes into state.posts
 */
export function pickPosts(state, action, target) {
  const posts = state.posts ?? [];
  const words = target.split(/[\s,]+/).filter(Boolean);
  if (!words.length) throw new Error(action === 'skip' ? 'ใส่เลขข่าว เช่น /skip 3 หรือ /skip old' : 'ใส่เลขข่าว เช่น /unskip 3');
  if (action === 'skip' && words.length === 1 && words[0].toLowerCase() === 'old') {
    const old = openPosts(state).old.map((p) => p.no - 1);
    if (!old.length) throw new Error('ไม่มีข่าวค้างจากรอบก่อน');
    return old;
  }
  const out = [];
  for (const w of words) {
    const n = Number(w.replace(/^#/, ''));
    if (!Number.isInteger(n) || n < 1 || n > posts.length) throw new Error(`ไม่มีข่าว #${w}`);
    const p = posts[n - 1];
    if (action === 'skip' && !isOpen(p)) throw new Error(`#${n} ${p.done ? 'ทำไปแล้ว' : 'ข้ามไปแล้ว'}`);
    if (action === 'unskip' && !p.skipped) throw new Error(`#${n} ไม่ได้ถูกข้าม`);
    if (!out.includes(n - 1)) out.push(n - 1);
  }
  return out;
}

/**
 * Skips or unskips the posts in place.
 * @param {InboxState} state
 * @param {'skip' | 'unskip'} action
 * @param {string} target
 * @param {string} now ISO time
 * @returns {Post[]} the posts changed
 */
export function applySkip(state, action, target, now) {
  const posts = state.posts ?? [];
  const picked = pickPosts(state, action, target).map((i) => posts[i]);
  for (const p of picked) {
    if (action === 'skip') p.skipped = now;
    else delete p.skipped;
  }
  return picked;
}
