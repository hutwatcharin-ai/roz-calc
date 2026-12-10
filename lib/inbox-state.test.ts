import { describe, expect, it } from 'vitest';
import { applySkip, openPosts, pickPosts, type InboxState } from './inbox-state.mjs';

const state = (): InboxState => ({
  lastRun: '2026-12-05T10:00:00.000Z',
  posts: [
    { id: 'a', title: 'first, bare date', kind: 'official', urgent: false, at: '2026-11-01', done: false },
    { id: 'b', title: 'done', kind: 'official', urgent: false, at: '2026-11-02T00:00:00.000Z', done: true },
    { id: 'c', title: 'old open', kind: 'official', urgent: true, at: '2026-12-04T00:00:00.000Z', done: false },
    { id: 'd', title: 'skipped', kind: 'player', urgent: false, at: '2026-12-06T00:00:00.000Z', done: false, skipped: '2026-12-07T00:00:00.000Z' },
    { id: 'e', title: 'fresh', kind: 'official', urgent: false, at: '2026-12-06T00:00:00.000Z', done: false },
  ],
});

describe('openPosts', () => {
  it('numbers posts by place, leaves out done and skipped, splits at lastRun', () => {
    const { fresh, old } = openPosts(state());
    expect(old.map((p) => [p.no, p.id])).toEqual([[1, 'a'], [3, 'c']]);
    expect(fresh.map((p) => [p.no, p.id])).toEqual([[5, 'e']]);
  });

  it('without lastRun every open post is fresh', () => {
    const s = { ...state(), lastRun: undefined };
    expect(openPosts(s).old).toEqual([]);
    expect(openPosts(s).fresh.map((p) => p.no)).toEqual([1, 3, 5]);
  });
});

describe('pickPosts / applySkip', () => {
  it('skips by number, # allowed, duplicates once', () => {
    const s = state();
    const changed = applySkip(s, 'skip', '#3, 5 5', '2026-12-10T00:00:00.000Z');
    expect(changed.map((p) => p.id)).toEqual(['c', 'e']);
    expect(s.posts![2].skipped).toBe('2026-12-10T00:00:00.000Z');
    expect(openPosts(s).fresh).toEqual([]);
  });

  it('"old" skips exactly the posts left from before the last round', () => {
    expect(pickPosts(state(), 'skip', 'old')).toEqual([0, 2]);
    expect(() => pickPosts({ posts: [] }, 'skip', 'old')).toThrow('ไม่มีข่าวค้างจากรอบก่อน');
  });

  it('refuses numbers that are not posts or cannot change that way', () => {
    expect(() => pickPosts(state(), 'skip', '9')).toThrow('ไม่มีข่าว #9');
    expect(() => pickPosts(state(), 'skip', 'x')).toThrow('ไม่มีข่าว #x');
    expect(() => pickPosts(state(), 'skip', '2')).toThrow('#2 ทำไปแล้ว');
    expect(() => pickPosts(state(), 'skip', '4')).toThrow('#4 ข้ามไปแล้ว');
    expect(() => pickPosts(state(), 'unskip', '3')).toThrow('#3 ไม่ได้ถูกข้าม');
    expect(() => pickPosts(state(), 'skip', '')).toThrow('ใส่เลขข่าว');
  });

  it('unskip puts a post back', () => {
    const s = state();
    applySkip(s, 'unskip', '4', 'x');
    expect(s.posts![3].skipped).toBeUndefined();
    expect(openPosts(s).fresh.map((p) => p.no)).toEqual([4, 5]);
  });
});
