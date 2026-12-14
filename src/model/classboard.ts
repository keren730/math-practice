// Pure class-board logic: class codes, invite links, weekly points, ranking and ranks.
import { dkey, subStat, streak } from './stats';
import { cleanName } from '../lib/format';
import { ALLSUBS } from '../questions/topics';
import type { BoardMember, MemberDoc, Progress } from '../types';

export const CLASS_RE = /^[a-z0-9א-ת]{4,20}$/;   // Hebrew letters, lowercase Latin letters, digits
export const normClass = (v: unknown): string => String(v || '').toLowerCase().replace(/[^a-z0-9א-ת]/g, '');
export const weekStartOf = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());   // weeks start on Sunday
export const weekKeyOf = (d: Date): string => dkey(weekStartOf(d));
// The class code in an invite link's query string ("?class=CODE"), or '' if missing or invalid.
export const inviteFrom = (q: string): string => { const c = normClass(new URLSearchParams(q).get('class') || ''); return CLASS_RE.test(c) ? c : ''; };
export const inviteUrl = (base: string, cls: string): string => base + '?class=' + encodeURIComponent(cls);

export function weekPts(st: Partial<Pick<Progress, 'pts'>> | null | undefined, now = new Date()): number {
  const w = weekStartOf(now);
  let n = 0;
  for (let i = 0; i < 7; i++) n += ((st && st.pts) || {})[dkey(new Date(w.getFullYear(), w.getMonth(), w.getDate() + i))] || 0;
  return n;
}

// What is shared with the class: a nickname and numbers only.
export function memberDoc(st: Pick<Progress, 'a' | 'days'> & Partial<Progress>, now = new Date()): MemberDoc {
  const rows = ALLSUBS.map(x => subStat(x.id, st));
  const t = rows.reduce((a, r) => a + r.t, 0), c = rows.reduce((a, r) => a + r.c, 0);
  return { n: cleanName(st.name || '') || 'חבר', w: weekPts(st, now), a: t ? Math.round(c / t * 100) : 0, s: streak(st), t, k: weekKeyOf(now), u: now.getTime() };
}

// Members of an earlier week count as 0 points this week; ties break on accuracy, then name.
type Rankable = Pick<BoardMember, 'id' | 'n' | 'w' | 'a' | 'k'>;
export function rankBoard<M extends Rankable>(list: M[], wk: string): M[] {
  return list.map(m => ({ ...m, w: m.k === wk ? m.w : 0 })).sort((x, y) => y.w - x.w || y.a - x.a || String(x.n).localeCompare(String(y.n), 'he'));
}

const TIERS: [string, number][] = [['ניצוץ', 0], ['להבה', 15], ['כוכב', 40], ['מטאור', 80], ['גלקסיה', 150]];
export function tierOf(w: number) {
  let i = 0;
  TIERS.forEach((t, k) => { if (w >= t[1]) i = k; });
  const nx = TIERS[i + 1];
  return { name: TIERS[i][0], idx: i, next: nx ? nx[0] : null, need: nx ? nx[1] - w : 0, pct: nx ? Math.round((w - TIERS[i][1]) / (nx[1] - TIERS[i][1]) * 100) : 100 };
}
