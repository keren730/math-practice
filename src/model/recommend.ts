// What to practise next, and today's goal. Pure: no storage, the clock is passed in.
import { QN } from '../config';
import { ALLSUBS } from '../questions/topics';
import type { Progress, Subtopic } from '../types';
import { dkey, subStat } from './stats';

export const DAILY_GOAL = QN;   // answers per day: one practice

export type Reason = 'weak' | 'new' | 'again';
export interface Recommendation { sub: Subtopic; reason: Reason }

/** The weakest subtopic if there is one; otherwise the least practised (a brand new one first). */
export function recommend(st: Pick<Progress, 'a'>): Recommendation {
  const rows = ALLSUBS.map(sub => ({ sub, ...subStat(sub.id, st) }));
  const weak = rows.filter(r => r.status === 'weak').sort((a, b) => a.acc - b.acc)[0];
  if (weak) return { sub: weak.sub, reason: 'weak' };
  const least = rows.reduce((a, b) => (b.n < a.n ? b : a));
  return { sub: least.sub, reason: least.n === 0 ? 'new' : 'again' };
}

/** Answers given today, capped at the goal, and whether the goal is reached. */
export function dailyGoal(st: Pick<Progress, 'days'>, now = new Date()) {
  const done = st.days[dkey(now)] || 0;
  return { done: Math.min(done, DAILY_GOAL), goal: DAILY_GOAL, reached: done >= DAILY_GOAL };
}
