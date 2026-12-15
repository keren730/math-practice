// The state of a practice in progress, and how one starts (fresh, or resumed from a saved run).
import { practiceInfo, questionsFor } from '../../questions/session';
import { loadRun } from '../../storage';
import type { Level, Run } from '../../types';

export type Session = Omit<Run, 'ans' | 'ts'>;
export type Phase = 'ask' | 'result';

/** A fresh practice for an id, or null if the id is unknown. */
export function freshSession(id: string, level: Level): Session | null {
  const info = practiceInfo(id);
  return info ? { title: info.title, id, exact: info.exact, qs: questionsFor(id, level), i: 0, score: 0, wrong: [] } : null;
}

/** Where to continue: after an answered question, the next one (or the results if it was the last). */
export function resumeSession(): { session: Session; phase: Phase } | null {
  const run = loadRun();
  if (!run) return null;
  const last = run.i >= run.qs.length - 1;
  const session: Session = { title: run.title, id: run.id, exact: run.exact, retry: run.retry, qs: run.qs, i: run.ans && !last ? run.i + 1 : run.i, score: run.score, wrong: run.wrong };
  return { session, phase: run.ans && last ? 'result' : 'ask' };
}
