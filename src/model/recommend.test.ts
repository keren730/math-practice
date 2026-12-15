import { expect, test } from 'vitest';
import { DAILY_GOAL, dailyGoal, recommend } from './recommend';
import { dkey } from './stats';
import { ALLSUBS } from '../questions/topics';

const bits = (right: number, wrong: number) => '1'.repeat(right) + '0'.repeat(wrong);

test('a weak subtopic is recommended first, the weakest of them', () => {
  const a = { place: { c: 0, t: 0, r: bits(6, 4) }, muldiv: { c: 0, t: 0, r: bits(3, 7) } };   // 60% and 30%
  expect(recommend({ a })).toMatchObject({ reason: 'weak', sub: { id: 'muldiv' } });
});

test('with nothing weak, a brand new subtopic comes first, then the least practised', () => {
  expect(recommend({ a: {} }).reason).toBe('new');
  const all = Object.fromEntries(ALLSUBS.map(s => [s.id, { c: 0, t: 0, r: bits(9, 1) }]));
  all[ALLSUBS[3].id] = { c: 0, t: 0, r: bits(6, 0) };                          // practised least, but fine
  const r = recommend({ a: all });
  expect(r.reason).toBe('again');
});

test('the daily goal counts today only and stops at the goal', () => {
  const now = new Date(2026, 11, 14, 10);
  expect(dailyGoal({ days: {} }, now)).toEqual({ done: 0, goal: DAILY_GOAL, reached: false });
  expect(dailyGoal({ days: { [dkey(now)]: 5, '2026-12-13': 99 } }, now)).toMatchObject({ done: 5, reached: false });
  expect(dailyGoal({ days: { [dkey(now)]: 30 } }, now)).toMatchObject({ done: DAILY_GOAL, reached: true });
});
