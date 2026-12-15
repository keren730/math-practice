// The state of a practice in progress, and how one starts (fresh, or resumed from a saved run).
import { practiceInfo, questionsFor } from '../../questions/session';
import type { Times } from '../../model/times';
import { loadRun } from '../../storage';
import type { Level, Run } from '../../types';

export type Session = Omit<Run, 'ans' | 'ts'>;
export type Phase = 'ask' | 'result';

/** A fresh practice for an id, or null if the id is unknown. */
export function freshSession(id: string, level: Level, times: Times = {}): Session | null {
  const info = practiceInfo(id);
  return info ? { title: info.title, id, exact: info.exact, qs: questionsFor(id, level, times), i: 0, score: 0, wrong: [] } : null;
}

/** Where to continue: after an answered question, the next one (or the results if it was the last). */
export function resumeSession(): { session: Session; phase: Phase } | null {
  const run = loadRun();
  if (!run) return null;
  const last = run.i >= run.qs.length - 1;
  const session: Session = { title: run.title, id: run.id, exact: run.exact, retry: run.retry, qs: run.qs, i: run.ans && !last ? run.i + 1 : run.i, score: run.score, wrong: run.wrong };
  return { session, phase: run.ans && last ? 'result' : 'ask' };
}

export const MAX_TWINS = 3;                       // "your turn" questions in one practice, to keep it about 5 minutes

/** Questions that count: a twin is extra practice after a shown solution. */
export const regularCount = (s: Pick<Session, 'qs'>) => s.qs.filter(q => !q.twin).length;

/** Where the screen is: the number of the regular question (a twin shares its predecessor's), and how many there are. */
export const position = (s: Pick<Session, 'qs' | 'i'>) => ({ index: Math.max(0, s.qs.slice(0, s.i + 1).filter(q => !q.twin).length - 1), n: regularCount(s) });

/** A twin may follow a shown solution in a normal practice (not the full test, not re-practising mistakes). */
export const canTwin = (s: Pick<Session, 'qs' | 'exact' | 'retry'>) => !s.exact && !s.retry && s.qs.filter(q => q.twin).length < MAX_TWINS;
