// Pure progress logic: per-subtopic status and day streaks. No DOM, no storage.
import type { Progress } from '../types';

export type Status = 'new' | 'strong' | 'ok' | 'weak';
type Days = Pick<Progress, 'days'>;

// Day key in local time, e.g. "2026-11-25".
export const dkey = (d: Date): string => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();

// Status of one subtopic from the last 20 answers ("1" = right, "0" = wrong):
// new (< 5 answers), strong (>= 85% with >= 10), ok (>= 70%), weak.
export function subStat(id: string, st: Pick<Progress, 'a'>) {
  const a = st.a[id], r = (a && a.r) || '', n = r.length;
  const acc = n ? Math.round(r.split('').filter(x => x === '1').length / n * 100) : 0;
  const status: Status = n < 5 ? 'new' : acc >= 85 && n >= 10 ? 'strong' : acc >= 70 ? 'ok' : 'weak';
  return { n, acc, t: a ? a.t : 0, c: a ? a.c : 0, status };
}

// Consecutive practice days, ending today (or yesterday if there was no practice yet today).
export function streak(st: Days, now = new Date()): number {
  const d = new Date(now);
  if (!st.days[dkey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (st.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
