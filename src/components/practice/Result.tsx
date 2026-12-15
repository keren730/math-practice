import { Html } from '../Html';
import type { Session } from './session';

interface Props { s: Session; name?: string; onRetryMistakes(): void; onAgain(): void; onHome(): void }

const stars = (p: number) => (p >= 90 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0);
const message = (p: number) => p >= 90 ? 'מדהים! אתם מוכנים למבדק'
  : p >= 70 ? 'עבודה טובה! עוד קצת תרגול והכול יושב'
  : p >= 50 ? 'התחלה טובה. כדאי לחזור על ההסברים ולנסות שוב'
  : 'לא נורא, כל תרגול מקדם. נסו שוב אחרי שתקראו את ההסברים';

export function Result({ s, name, onRetryMistakes, onAgain, onHome }: Props) {
  const n = s.qs.length, p = Math.round(s.score / n * 100), st = stars(p);
  return (
    <div className="screen s-result">
      <div className="sbody">
        <div className="card result">
          <h1>{name ? name + ', ' : ''}סיימתם!</h1>
          <div className="stars" aria-label={`${st} כוכבים מתוך 3`}>{'★'.repeat(st)}<span>{'★'.repeat(3 - st)}</span></div>
          <div className="grade"><b>{s.score}</b><small>מתוך {n}</small></div>
          <p>{message(p)}</p>
          <div className="actions">
            {s.wrong.length > 0 && <button className="btn big" onClick={onRetryMistakes}>לתרגל שוב את הטעויות ({s.wrong.length})</button>}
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
