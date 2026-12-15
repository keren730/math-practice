// Building a practice: which questions, from which subtopics, how many.
import { QN } from '../config';
import { pick, shuffle } from '../lib/random';
import type { Times } from '../model/times';
import type { Generator, Level, Question } from '../types';
import { gensFor, mockGens, subGens } from './index';
import { factTwin, timesQuestions } from './times';
import { ALLSUBS, TOPICS } from './topics';

interface PracticeInfo {
  title: string;
  /** The full test uses a fixed list (one generator per question); others draw `n` questions from a pool. */
  exact: boolean;
}

/** "times" is the multiplication table; "times:7" is the table of 7. Null for anything else. */
export function timesTable(id: string): { table?: number } | null {
  const m = /^times(?::(\d+))?$/.exec(id);
  if (!m) return null;
  const table = m[1] ? Number(m[1]) : undefined;
  return table === undefined || (table >= 1 && table <= 10) ? { table } : null;
}

/** Title and kind of a practice id: a subtopic id, "t_<topic>" for a mixed topic practice, "mock" for the full test, or a times id. */
export function practiceInfo(id: string): PracticeInfo | null {
  if (id === 'mock') return { title: 'מבדק מלא', exact: true };
  if (id.startsWith('times')) { const t = timesTable(id); return t && { title: t.table ? `לוח הכפל של ${t.table}` : 'טבלת הכפל', exact: false }; }
  const s = ALLSUBS.find(x => x.id === id);
  if (s) return { title: s.title, exact: false };
  const t = TOPICS.find(x => 't_' + x.id === id);
  return t ? { title: t.title + ' – תרגול מעורב', exact: false } : null;
}

/** Draw the questions: every generator is used about equally; repeats of the same question are avoided. */
function buildQuestions(gens: Generator[], n: number, exact: boolean, level: Level): Question[] {
  let order: Generator[] = gens;
  if (!exact) {
    let pool: Generator[] = [];
    while (pool.length < n) pool = pool.concat(shuffle(gens));
    order = pool.slice(0, n);
  }
  const seen = new Set<string>();
  return order.map(f => {
    let q: Question, tries = 0;
    do { q = f(level); tries++; } while (seen.has(q.q + q.svg) && tries < 8);
    seen.add(q.q + q.svg);
    return q;
  });
}

/** A fresh set of questions for a practice id (a new full test each time). */
export function questionsFor(id: string, level: Level, times: Times = {}): Question[] {
  const info = practiceInfo(id);
  if (!info) return [];
  if (id.startsWith('times')) return timesQuestions(timesTable(id)!.table, times, new Date());
  const gens = info.exact ? mockGens() : gensFor(id);
  return buildQuestions(gens, info.exact ? gens.length : QN, info.exact, level);
}

/** A "your turn" question: the same kind (same generator) with new numbers. Null if its subtopic is unknown. */
export function twinOf(q: Question, level: Level): Question | null {
  if (q.type === 'num' && q.fact) return factTwin(q.fact);                 // a neighbouring fact of the same table
  const sub = ALLSUBS.find(x => x.id === q.sub);
  if (!sub) return null;
  const gens = subGens(sub);
  const g = q.gen !== undefined && gens[q.gen] ? gens[q.gen] : pick(gens);   // an older saved run has no generator tag
  let t: Question, tries = 0;
  do { t = g(level); tries++; } while (t.q + t.svg === q.q + q.svg && tries < 8);
  return { ...t, twin: true };
}
