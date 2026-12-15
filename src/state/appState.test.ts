import { expect, test } from 'vitest';
import { reducer, type AppState } from './appState';
import { emptyProgress } from '../storage';

const base = (): AppState => ({ progress: emptyProgress(), best: {}, level: 1 });
const now = new Date(2026, 11, 14, 10);

test('answers are recorded per subtopic and give points by level', () => {
  let s = reducer(base(), { type: 'answer', sub: 'place', ok: true, now });
  s = reducer(s, { type: 'answer', sub: 'place', ok: false, now });
  expect(s.progress.a.place).toEqual({ c: 1, t: 2, r: '10' });
  expect(Object.values(s.progress.pts)).toEqual([1]);                         // a point only for the right one
  s = reducer(reducer(s, { type: 'setLevel', level: 2 }), { type: 'answer', sub: 'place', ok: true, now });
  expect(Object.values(s.progress.pts)).toEqual([3]);                         // challenge level: 2 points
  expect(s.progress.lv).toBe(2);
});

test('finishing keeps the best score per level and logs the practice', () => {
  const fin = (s: AppState, score: number) => reducer(s, { type: 'finish', id: 'area', title: 'שטח', score, n: 12, now: 1 });
  let s = fin(fin(base(), 6), 3);                                             // 50%, then a worse 25%
  expect(s.best).toEqual({ area: 50 });
  expect(s.progress.log).toHaveLength(2);
  s = fin(reducer(s, { type: 'setLevel', level: 2 }), 12);
  expect(s.best).toEqual({ area: 50, area_h: 100 });                          // the challenge level has its own record
});

test('reset keeps the name, level and class but forgets progress and scores', () => {
  let s = reducer(base(), { type: 'setName', name: 'דנה' });
  s = reducer(s, { type: 'joinClass', cls: 'abcd2345', mid: 'm'.repeat(24), nick: 'דנה' });
  s = reducer(reducer(s, { type: 'answer', sub: 'place', ok: true, now }), { type: 'finish', id: 'area', title: 'x', score: 1, n: 1, now: 1 });
  s = reducer(s, { type: 'reset' });
  expect(s.best).toEqual({});
  expect(s.progress).toMatchObject({ a: {}, log: [], days: {}, pts: {}, name: 'דנה', cls: 'abcd2345' });
});

test('joining sets the nickname; leaving keeps the member id for next time', () => {
  let s = reducer(base(), { type: 'joinClass', cls: 'abcd2345', mid: 'x'.repeat(24), nick: 'נועה' });
  expect(s.progress).toMatchObject({ cls: 'abcd2345', name: 'נועה' });
  s = reducer(s, { type: 'leaveClass' });
  expect(s.progress).toMatchObject({ cls: '', mid: 'x'.repeat(24) });
});

test('badges are earned as a side effect of answering and finishing, and reset clears them', () => {
  let s = reducer(base(), { type: 'finish', id: 'area', title: 'שטח', score: 12, n: 12, now: now.getTime() });
  expect(s.progress.badges).toEqual(expect.arrayContaining(['first', 'perfect']));
  s = reducer(s, { type: 'reset' });
  expect(s.progress.badges).toEqual([]);
});
