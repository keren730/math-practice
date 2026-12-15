import { expect, test } from 'vitest';
import { emptyProgress } from '../../storage';
import { num } from '../../questions/make';
import type { AppState } from '../../state/appState';
import { dkey } from '../../model/stats';
import { summarize } from './summary';
import type { Session } from './session';

const now = new Date(2026, 11, 14, 10).getTime();
const state = (over: Partial<AppState> = {}): AppState => ({ progress: emptyProgress(), best: {}, level: 1, ...over });
const session = (score: number, over: Partial<Session> = {}): Session => ({
  title: 'שטח', id: 'area', exact: false, qs: Array.from({ length: 12 }, () => num('q', 1, 'e')), i: 11, score, wrong: [], ...over,
});

test('stars follow the score, and points follow the level', () => {
  expect(summarize(state(), session(12), now)).toMatchObject({ stars: 3, points: 12 });
  expect(summarize(state({ level: 2 }), session(9), now)).toMatchObject({ stars: 2, points: 18 });
  expect(summarize(state(), session(7), now).stars).toBe(1);
  expect(summarize(state(), session(2), now)).toMatchObject({ stars: 0, points: 2 });
});

test('a new best only counts when it beats an earlier score', () => {
  expect(summarize(state({ best: { area: 50 } }), session(12), now).newBest).toBe(true);
  expect(summarize(state({ best: { area: 100 } }), session(12), now).newBest).toBe(false);
  expect(summarize(state(), session(12), now).newBest).toBe(false);          // the first score is not "a new best"
  expect(summarize(state({ level: 2, best: { area: 50, area_h: 90 } }), session(12), now).newBest).toBe(true);   // own record per level
});

test('badges earned by this practice are listed, old ones are not', () => {
  const sm = summarize(state(), session(12), now);
  expect(sm.newBadges.map(b => b.id)).toEqual(expect.arrayContaining(['first', 'perfect']));
  const had = state({ progress: { ...emptyProgress(), badges: ['first'] } });
  expect(summarize(had, session(12), now).newBadges.map(b => b.id)).not.toContain('first');
});

test('the streak includes today, and practising mistakes again earns nothing', () => {
  const d = new Date(now); const yesterday = (() => { d.setDate(d.getDate() - 1); return dkey(d); })();
  const p = { ...emptyProgress(), days: { [dkey(new Date(now))]: 12, [yesterday]: 5 } };
  expect(summarize(state({ progress: p }), session(12), now).streak).toBe(2);
  expect(summarize(state(), session(5, { retry: true }), now)).toMatchObject({ points: 0, newBest: false, newBadges: [] });
});
