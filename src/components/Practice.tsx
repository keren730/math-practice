// A practice: questions one at a time (retry until correct), then the results.
import { useCallback, useEffect, useRef, useState } from 'react';
import { fmt } from '../lib/format';
import { pick } from '../lib/random';
import { questionsFor, practiceInfo } from '../questions/session';
import { clearRun, loadRun, saveRun } from '../storage';
import { useApp } from '../state/AppContext';
import type { Question, Run } from '../types';
import { Html } from './Html';

type Session = Omit<Run, 'ans' | 'ts'>;
type Phase = 'ask' | 'result';

// How a question ended: right first time, right after a miss, or the kid asked to see the solution.
type How = 'first' | 'retry' | 'solution';

export function Practice({ id, resume }: { id: string; resume?: boolean }) {
  const { level, answer, finishPractice, markHistory, go, back } = useApp();

  const [start] = useState(() => {
    const run = resume ? loadRun() : null;
    if (run) {                                    // continue where the kid left: after an answered question, the next one
      const last = run.i >= run.qs.length - 1;
      const s: Session = { title: run.title, id: run.id, exact: run.exact, retry: run.retry, qs: run.qs, i: run.ans && !last ? run.i + 1 : run.i, score: run.score, wrong: run.wrong };
      return { s, phase: (run.ans && last ? 'result' : 'ask') as Phase };
    }
    const info = practiceInfo(id);
    if (!info) return null;
    return { s: { title: info.title, id, exact: info.exact, qs: questionsFor(id, level), i: 0, score: 0, wrong: [] } as Session, phase: 'ask' as Phase };
  });
  const [s, setS] = useState<Session | null>(start && start.s);
  const [phase, setPhase] = useState<Phase>(start ? start.phase : 'ask');
  const [round, setRound] = useState(0);            // changes for every new set of questions, so the card starts fresh
  const finished = useRef(false);

  useEffect(() => { if (!start) go({ s: 'menu' }, 'replace'); }, [start, go]);

  // Keep the unfinished practice so it can be resumed after leaving.
  const keep = useCallback((x: Session, ans: boolean) => saveRun({ ...x, ans, ts: Date.now() }), []);
  useEffect(() => { if (s && phase === 'ask') keep(s, false); }, [s?.i, s?.qs, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Finishing: keep the best score and the log (not for a retry of mistakes), and forget the unfinished run.
  useEffect(() => {
    if (phase !== 'result' || !s || finished.current) return;
    finished.current = true;
    finishPractice({ id: s.id, title: s.title, score: s.score, n: s.qs.length }, !s.retry);
    clearRun();
    markHistory('result');
  }, [phase, s, finishPractice, markHistory]);

  if (!s) return null;

  const q = s.qs[s.i];
  const begin = (next: Session) => { finished.current = false; markHistory('quiz'); setS(next); setRound(r => r + 1); setPhase('ask'); };

  if (phase === 'result') {
    return (
      <Result s={s}
        onRetryWrong={() => begin({ ...s, qs: s.wrong, i: 0, score: 0, wrong: [], retry: true })}
        onAgain={() => begin({ title: s.title, id: s.id, exact: s.exact, qs: questionsFor(s.id, level), i: 0, score: 0, wrong: [] })}
        onHome={() => go({ s: 'menu' }, 'replace')} />
    );
  }

  return (
    <QuestionCard key={round + ':' + s.i} q={q} index={s.i} n={s.qs.length} title={s.title} onExit={back}
      onMiss={first => {                                  // a miss counts once per question
        if (!first) return;
        setS({ ...s, wrong: [...s.wrong, q] });
        if (!s.retry) answer(q.sub, false);
      }}
      onDone={how => {
        let next = s;
        if (how === 'first') {                            // a point only for success on the first try
          next = { ...s, score: s.score + 1 };
          setS(next);
          if (!s.retry) answer(q.sub, true);
        }
        keep(next, true);
      }}
      onNext={() => { if (s.i < s.qs.length - 1) setS({ ...s, i: s.i + 1 }); else setPhase('result'); }} />
  );
}

// ---- one question ----
interface CardProps {
  q: Question; index: number; n: number; title: string;
  onExit(): void;
  onMiss(first: boolean): void;
  onDone(how: How): void;
  onNext(): void;
}

function QuestionCard({ q, index, n, title, onExit, onMiss, onDone, onNext }: CardProps) {
  const [value, setValue] = useState('');
  const [flash, setFlash] = useState(false);          // a wrong typed answer: red + shake for a moment
  const [tried, setTried] = useState<number[]>([]);   // wrong options already pressed
  const [tries, setTries] = useState(0);
  const [how, setHow] = useState<How | null>(null);
  const missed = useRef(false);
  const [praise] = useState(() => pick(['כל הכבוד!', 'נכון מאוד!', 'מעולה!', 'יפה מאוד!']));
  const input = useRef<HTMLInputElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const fb = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const done = how !== null;
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (done) nextBtn.current?.focus({ preventScroll: true }); }, [done]);
  useEffect(() => { if (tries > 0 || done) fb.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [tries, done]);

  const solved = (h: How) => { setHow(h); onDone(h); };
  const miss = () => {                                // wrong: try again until it is right
    setTries(t => t + 1);
    onMiss(!missed.current);
    missed.current = true;
    if (q.type === 'num') {
      setFlash(true);
      timer.current = setTimeout(() => { setFlash(false); setValue(''); input.current?.focus({ preventScroll: true }); }, 650);
    }
  };
  const check = () => {
    if (done || q.type !== 'num') return;
    const raw = value.replace(/[,\s]/g, '');
    if (raw === '' || isNaN(Number(raw))) { input.current?.focus(); return; }
    if (Number(raw) === q.answer) solved(missed.current ? 'retry' : 'first'); else miss();
  };
  const choose = (i: number) => {
    if (done || q.type !== 'mc') return;
    if (q.options[i].ok) solved(missed.current ? 'retry' : 'first');
    else { setTried(t => [...t, i]); miss(); }
  };

  // The right answer, as shown in the feedback.
  const correct = q.type === 'num' ? `<span class="eq">${fmt(q.answer)}</span> ${q.unit}` : q.options.find(o => o.ok)!.h;
  const last = index === n - 1;

  return (
    <div className="screen s-quiz">
      <div className="top">
        <button className="iconbtn" aria-label="יציאה מהתרגול" onClick={onExit}>✕</button>
        <div className="prog" aria-hidden="true">
          {Array.from({ length: n }, (_, k) => <i key={k} className={k < index ? 'on' : k === index ? 'cur' : ''} />)}
        </div>
        <span className="cnt">{index + 1} מתוך {n}</span>
      </div>
      <div className="sbody">
        <div className="card">
          <div className="qhead"><span className="qn">{index + 1}</span><span>{title}</span></div>
          {q.svg && <Html className="figwrap" html={q.svg} />}
          <Html className="qtext" html={q.q} />
          <div id="ans">
            {q.type === 'num' ? (
              <div className="numrow">
                <input ref={input} type="text" inputMode="numeric" autoComplete="off" aria-label="התשובה שלכם" placeholder="התשובה"
                  className={(flash ? 'wrong shake' : '') + (done && how !== 'solution' ? ' right' : '')}
                  value={value} disabled={done} onChange={e => setValue(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); check(); } }} />
                <span className="unit">{q.unit}</span>
                <button className="btn" disabled={done} onClick={check}>בדיקה</button>
              </div>
            ) : (
              <div className="opts">
                {q.options.map((o, i) => (
                  <button key={i} className={'opt' + (tried.includes(i) ? ' wrong tried' : '') + (done && o.ok ? ' right' : '')}
                    disabled={done || tried.includes(i)} onClick={() => choose(i)} dangerouslySetInnerHTML={{ __html: o.h }} />
                ))}
              </div>
            )}
          </div>
          <div id="fb" ref={fb}>
            {done ? (
              <div className={'fb ' + (how === 'solution' ? 'bad' : 'ok')}>
                <h3>
                  {how === 'first' && <><span className="mark">✓</span>{praise}</>}
                  {how === 'retry' && <><span className="mark">✓</span>הצלחתם! התשובה: <Html as="mark" html={correct} /></>}
                  {how === 'solution' && <><span className="mark">✗</span>הפתרון: <Html as="mark" html={correct} /></>}
                </h3>
                <Html className="why" html={q.explain} />
              </div>
            ) : tries > 0 && (
              <div className="fb bad">
                <h3><span className="mark">✗</span>לא בדיוק. נסו שוב!</h3>
                {tries >= 2 && <div className="why">צריכים עזרה? <button className="link" onClick={() => solved('solution')}>הראו לי את הפתרון</button></div>}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="qbar" id="qbar">
        {done && <button ref={nextBtn} className="btn big wide" onClick={onNext}>{last ? 'לסיום' : 'השאלה הבאה ←'}</button>}
      </div>
    </div>
  );
}

// ---- the end of a practice ----
function Result({ s, onRetryWrong, onAgain, onHome }: { s: Session; onRetryWrong(): void; onAgain(): void; onHome(): void }) {
  const { progress } = useApp();
  const n = s.qs.length, p = Math.round(s.score / n * 100);
  const stars = p >= 90 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0;
  const msg = p >= 90 ? 'מדהים! אתם מוכנים למבדק'
    : p >= 70 ? 'עבודה טובה! עוד קצת תרגול והכול יושב'
    : p >= 50 ? 'התחלה טובה. כדאי לחזור על ההסברים ולנסות שוב'
    : 'לא נורא, כל תרגול מקדם. נסו שוב אחרי שתקראו את ההסברים';
  const name = progress.name;
  return (
    <div className="screen s-result">
      <div className="sbody">
        <div className="card result">
          <h1>{name ? name + ', ' : ''}סיימתם!</h1>
          <div className="stars" aria-label={`${stars} כוכבים מתוך 3`}>{'★'.repeat(stars)}<span>{'★'.repeat(3 - stars)}</span></div>
          <div className="grade"><b>{s.score}</b><small>מתוך {n}</small></div>
          <p>{msg}</p>
          <div className="actions">
            {s.wrong.length > 0 && <button className="btn big" onClick={onRetryWrong}>לתרגל שוב את הטעויות ({s.wrong.length})</button>}
            <button className="btn big alt" onClick={onAgain}>סבב חדש</button>
            <button className="btn big alt" onClick={onHome}>לתפריט</button>
          </div>
          {s.wrong.length > 0 && (
            <div className="wronglist">
              <h2>שאלות שכדאי לחזור עליהן</h2>
              {s.wrong.map((q, i) => (
                <div className="w" key={i}>
                  {q.svg && <Html className="figwrap" style={{ transform: 'scale(.8)', margin: '-10px 0' }} html={q.svg} />}
                  <Html html={q.q} />
                  <Html style={{ color: 'var(--ink2)', marginTop: 4 }} html={q.explain} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
