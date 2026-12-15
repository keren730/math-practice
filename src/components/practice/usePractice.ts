// The flow of a practice: which question we are on, scoring, saving the unfinished run, finishing.
import { useCallback, useEffect, useRef, useState } from 'react';
import { playSound } from '../../lib/sound';
import { twinOf } from '../../questions/session';
import { clearRun, saveRun } from '../../storage';
import { useApp } from '../../state/AppContext';
import { canTwin, freshSession, regularCount, resumeSession, type Phase, type Session } from './session';
import { summarize, type Summary } from './summary';

export type How = 'first' | 'retry' | 'solution';   // right at once / right after a miss / solution shown

const keep = (s: Session, ans: boolean) => saveRun({ ...s, ans, ts: Date.now() });   // so it can be resumed after leaving

export function usePractice(id: string, resume?: boolean) {
  const { progress, best, level, answer, answerFact, finishPractice, markHistory, go } = useApp();
  const now = useRef({ progress, best, level });       // the latest state, for finish() without changing its identity
  useEffect(() => { now.current = { progress, best, level }; });

  const [start] = useState(() => (resume ? resumeSession() : null) ?? (() => { const s = freshSession(id, level, progress.times); return s && { session: s, phase: 'ask' as Phase }; })());
  const [session, setSession] = useState<Session | null>(start && start.session);
  const [phase, setPhase] = useState<Phase>(start ? start.phase : 'ask');
  const [round, setRound] = useState(0);             // changes with every new set of questions, so a question card starts fresh
  const [summary, setSummary] = useState<Summary | null>(null);
  const finished = useRef(false);

  // Finishing keeps the best score and the log (not for a retry of mistakes) and forgets the unfinished run.
  const finish = useCallback((s: Session) => {
    if (finished.current) return;
    finished.current = true;
    const sm = summarize(now.current, s, Date.now());      // before the state changes
    setSummary(sm);
    if (sm.stars >= 2) playSound('win');
    if (!s.retry) finishPractice({ id: s.id, title: s.title, score: s.score, n: regularCount(s) });
    clearRun();
    markHistory('result');
    setPhase('result');
  }, [finishPractice, markHistory]);

  useEffect(() => {
    if (!start) go({ s: 'menu' }, 'replace');                                   // unknown id or nothing to resume
    else if (start.phase === 'result') finish(start.session);                   // resumed after the last answer
    else keep(start.session, false);
  }, [start, go, finish]);

  const begin = (next: Session) => {
    finished.current = false;
    markHistory('quiz');
    setSession(next);
    setRound(r => r + 1);
    setPhase('ask');
    keep(next, false);
  };

  return {
    session, phase, round, summary,
    /** A wrong answer. It counts once per question, and only in a normal practice. */
    onMiss(first: boolean) {
      if (!session || !first) return;
      const q = session.qs[session.i];
      if (q.twin) return;                                                       // a "your turn" question is never counted
      setSession({ ...session, wrong: [...session.wrong, q] });
      if (!session.retry) { answer(q.sub, false); if (q.fact) answerFact(q.fact[0], q.fact[1], false); }
    },
    /** A question ended. A point only for success on the first try. After a shown solution comes a twin: praise only. */
    onDone(how: How) {
      if (!session) return;
      const cur = session.qs[session.i];
      let next = session;
      if (cur.twin) { keep(next, true); return; }
      if (how === 'solution' && canTwin(session)) {
        const t = twinOf(cur, level);
        if (t) { next = { ...session, qs: [...session.qs.slice(0, session.i + 1), t, ...session.qs.slice(session.i + 1)] }; setSession(next); }
      }
      if (how === 'first') {
        next = { ...next, score: next.score + 1 };
        setSession(next);
        if (!session.retry) { answer(cur.sub, true); if (cur.fact) answerFact(cur.fact[0], cur.fact[1], true); }
      }
      keep(next, true);
    },
    next() {
      if (!session) return;
      if (session.i < session.qs.length - 1) { const nx = { ...session, i: session.i + 1 }; setSession(nx); keep(nx, false); }
      else finish(session);
    },
    retryMistakes() { if (session) begin({ ...session, qs: session.wrong, i: 0, score: 0, wrong: [], retry: true }); },
    again() { if (session) { const s = freshSession(session.id, level, progress.times); if (s) begin(s); } },
    home() { go({ s: session?.id.startsWith('times') ? 'times' : 'menu' }, 'replace'); },
  };
}
