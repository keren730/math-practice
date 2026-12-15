import { expect, test } from 'vitest';
import { awardBadges } from './badges';
import { dkey } from './stats';
import { emptyProgress } from '../storage';
import type { Progress } from '../types';

const now = new Date(2026, 11, 14, 10);
const day = (back: number) => { const d = new Date(now); d.setDate(d.getDate() - back); return dkey(d); };

test('a new kid has no badges; the first practice earns the first one', () => {
  expect(awardBadges(emptyProgress(), now).badges).toEqual([]);
  const p = { ...emptyProgress(), log: [{ t: 1, id: 'area', title: 'x', lv: 1 as const, s: 8, n: 12 }] };
  expect(awardBadges(p, now).badges).toEqual(['first']);
});

test('streak badges are earned at 3 and 7 days and kept after the streak breaks', () => {
  let p = { ...emptyProgress(), days: { [day(0)]: 5, [day(1)]: 5, [day(2)]: 5 } };
  p = awardBadges(p, now);
  expect(p.badges).toContain('streak3');
  expect(p.badges).not.toContain('streak7');
  const later = new Date(2026, 11, 30);                               // the streak is long gone
  expect(awardBadges(p, later).badges).toContain('streak3');
});

test('perfect practice, 100 answers and the full test', () => {
  let p: Progress = { ...emptyProgress(), a: { place: { c: 60, t: 100, r: '1' } }, log: [{ t: 1, id: 'mock', title: 'x', lv: 1 as const, s: 12, n: 12 }] };
  p = awardBadges(p, now);
  expect(p.badges).toEqual(expect.arrayContaining(['q100', 'perfect', 'mock']));
});

test('nothing new returns the same object', () => {
  const p = awardBadges({ ...emptyProgress(), days: { [day(0)]: 1, [day(1)]: 1, [day(2)]: 1 } }, now);
  expect(awardBadges(p, now)).toBe(p);
});
