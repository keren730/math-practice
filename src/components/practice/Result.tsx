import { Html } from '../Html';
import { Confetti } from './Confetti';
import { regularCount, type Session } from './session';
import type { Summary } from './summary';

interface Props { s: Session; summary: Summary | null; name?: string; onRetryMistakes(): void; onAgain(): void; onHome(): void }

const message = (stars: number) => stars === 3 ? 'מדהים! אתם מוכנים למבדק'
  : stars === 2 ? 'עבודה טובה! עוד קצת תרגול והכול יושב'
  : stars === 1 ? 'התחלה טובה. כדאי לחזור על ההסברים ולנסות שוב'
  : 'לא נורא, כל תרגול מקדם. נסו שוב אחרי שתקראו את ההסברים';

export function Result({ s, summary, name, onRetryMistakes, onAgain, onHome }: Props) {
  const n = regularCount(s), st = summary ? summary.stars : 0;
  return (
    <div className="screen s-result">
      {st === 3 && <Confetti />}
      <div className="sbody">
        <div className="card result">
          <h1>{name ? name + ', ' : ''}סיימתם!</h1>
          <div className="stars" aria-label={`${st} כוכבים מתוך 3`}>{'★'.repeat(st)}<span>{'★'.repeat(3 - st)}</span></div>
          <div className="grade"><b>{s.score}</b><small>מתוך {n}</small></div>
          <p>{message(st)}</p>

          {summary && (summary.points > 0 || summary.streak > 1 || summary.newBest) && (
            <ul className="wins">
              {summary.points > 0 && <li><span aria-hidden="true">⭐</span> {summary.points} נקודות</li>}
              {summary.streak > 1 && <li><span aria-hidden="true">🔥</span> {summary.streak} ימים ברצף</li>}
              {summary.newBest && <li><span aria-hidden="true">🏆</span> שיא חדש!</li>}
            </ul>
          )}
          {summary && summary.newBadges.map(b => (
            <div className="newbadge" key={b.id} role="status">
              <span className="be" aria-hidden="true">{b.emoji}</span>
              <span><small>תג חדש!</small><b>{b.title}</b></span>
            </div>
          ))}

          <div className="actions">
            <button className="btn big" onClick={onAgain}>סבב חדש</button>
            {s.wrong.length > 0 && <button className="btn big alt" onClick={onRetryMistakes}>לתרגל שוב את הטעויות ({s.wrong.length})</button>}
            <button className="btn big alt" onClick={onHome}>{s.id.startsWith('times') ? 'לתמונה שלי' : 'לתפריט'}</button>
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
