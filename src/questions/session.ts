// Building a practice: which questions, from which subtopics, how many.
import { QN } from '../config';
import { shuffle } from '../lib/random';
import type { Generator, Level, Question } from '../types';
import { gensFor, mockGens } from './index';
import { ALLSUBS, TOPICS } from './topics';

export interface PracticeInfo {
  title: string;
  /** The full test uses a fixed list (one generator per question); others draw `n` questions from a pool. */
  exact: boolean;
}

/** Title and kind of a practice id: a subtopic id, "t_<topic>" for a mixed topic practice, or "mock" for the full test. */
export function practiceInfo(id: string): PracticeInfo | null {
  if (id === 'mock') return { title: 'מבדק מלא', exact: true };
  const s = ALLSUBS.find(x => x.id === id);
  if (s) return { title: s.title, exact: false };
  const t = TOPICS.find(x => 't_' + x.id === id);
  return t ? { title: t.title + ' – תרגול מעורב', exact: false } : null;
}

/** Draw the questions: every generator is used about equally; repeats of the same question are avoided. */
export function buildQuestions(gens: Generator[], n: number, exact: boolean, level: Level): Question[] {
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
export function questionsFor(id: string, level: Level): Question[] {
  const info = practiceInfo(id);
  if (!info) return [];
  const gens = info.exact ? mockGens() : gensFor(id);
  return buildQuestions(gens, info.exact ? gens.length : QN, info.exact, level);
}
