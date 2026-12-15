import type { Question } from '../../types';
import { Html } from '../Html';
import { SoundToggle } from '../SoundToggle';
import { missMessage } from './feedback';
import type { How } from './usePractice';
import { useQuestion } from './useQuestion';

interface Props {
  q: Question; index: number; n: number; title: string; score: number;
  last: boolean;                      // no question after this one
  nextIsTwin: boolean;                // a "your turn" question follows this one
  onExit(): void;
  onMiss(first: boolean): void;
  onDone(how: How): void;
  onNext(): void;
}

export function QuestionCard({ q, index, n, title, score, last, nextIsTwin, onExit, onMiss, onDone, onNext }: Props) {
  const [c, { input, feedback, nextBtn }] = useQuestion(q, onMiss, onDone);
  return (
    <div className="screen s-quiz">
      <div className="top">
        <button className="iconbtn" aria-label="יציאה מהתרגול" onClick={onExit}>✕</button>
        <div className="prog" aria-hidden="true">
          {Array.from({ length: n }, (_, k) => <i key={k} className={k < index ? 'on' : k === index ? 'cur' : ''} />)}
        </div>
        <span className="cnt">{q.twin ? 'עכשיו אתם!' : `${index + 1} מתוך ${n}`}</span>
        <span key={score} className="score" aria-label={`${score} תשובות נכונות`}>★ {score}</span>
        <SoundToggle />
      </div>
      <div className="sbody">
        <div className="card">
          {c.how === 'first' && c.points > 0 && <span className="plus" aria-hidden="true">+{c.points}</span>}
          {q.twin
            ? <div className="qhead twin"><span className="qn" aria-hidden="true">🎯</span><span>עכשיו אתם! אותו סוג תרגיל, מספרים חדשים</span></div>
            : <div className="qhead"><span className="qn">{index + 1}</span><span>{title}</span></div>}
          {q.svg && <Html className="figwrap" html={q.svg} />}
          <Html className="qtext" html={q.q} />
          <div id="ans">
            {q.type === 'num' ? (
              <div className="numrow">
                <input ref={input} type="text" inputMode="numeric" autoComplete="off" aria-label="התשובה שלכם" placeholder="התשובה"
                  className={(c.flash ? 'wrong shake' : '') + (c.done && c.how !== 'solution' ? ' right' : '')}
                  value={c.value} disabled={c.done} onChange={e => c.setValue(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); c.check(); } }} />
                <span className="unit">{q.unit}</span>
                <button className="btn" disabled={c.done} onClick={c.check}>בדיקה</button>
              </div>
            ) : (
              <div className="opts">
                {q.options.map((o, i) => (
                  <button key={i} className={'opt' + (c.tried.includes(i) ? ' wrong tried' : '') + (c.done && o.ok ? ' right' : '')}
                    disabled={c.done || c.tried.includes(i)} onClick={() => c.choose(i)} dangerouslySetInnerHTML={{ __html: o.h }} />
                ))}
              </div>
            )}
          </div>
          <div id="fb" ref={feedback}>
            {c.done ? (
              <div className={'fb ' + (c.how === 'solution' ? 'try' : 'ok')}>
                <h3>
                  {c.how === 'first' && <><span className="mark">✓</span>{q.twin ? 'הצלחתם לבד! 💪' : c.praise}</>}
                  {c.how === 'retry' && <><span className="mark">✓</span>{q.twin ? 'הצלחתם לבד! 💪 התשובה:' : 'הצלחתם! התשובה:'} <Html as="mark" html={c.correct} /></>}
                  {c.how === 'solution' && <><span className="mark" aria-hidden="true">💡</span>הפתרון: <Html as="mark" html={c.correct} /></>}
                </h3>
                <Html className="why" html={q.explain} />
                {c.how === 'solution' && nextIsTwin && <p className="yourturn">עכשיו תנסו אחד דומה, בעצמכם! 🎯</p>}
              </div>
            ) : c.tries > 0 && (
              <div className="fb try">
                <h3><span className="mark" aria-hidden="true">↻</span>{missMessage(c.tries)}</h3>
                {c.hint && <div className="hintline"><span aria-hidden="true">💡</span> <b>רמז:</b> <Html as="span" html={c.hint} /></div>}
                {(c.canHint || c.canSolve) && (
                  <div className="helprow">
                    {c.canHint && <button className="btn alt hintbtn" onClick={c.askHint}>💡 {c.hints === 0 ? 'רמז' : 'עוד רמז'}</button>}
                    {c.canSolve && <button className="link" onClick={c.showSolution}>בואו נראה איך פותרים</button>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="qbar" id="qbar">
        {c.done && <button ref={nextBtn} className="btn big wide" onClick={onNext}>{last ? 'לסיום' : nextIsTwin && c.how === 'solution' ? 'עכשיו אתם! ←' : 'השאלה הבאה ←'}</button>}
      </div>
    </div>
  );
}
