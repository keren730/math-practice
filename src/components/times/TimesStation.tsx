import { useApp } from '../../state/AppContext';
import { BottomNav } from '../BottomNav';
import { Html } from '../Html';
import { MultiplicationTable } from './MultiplicationTable';
import { useStation } from './useStation';

// One table: the big "play" button first, then the trick, the whole table and counting along.
export function TimesStation({ n }: { n: number }) {
  const { go, back } = useApp();
  const s = useStation(n);
  return (
    <div className="screen">
      <header className="appbar">
        <button className="iconbtn" aria-label="חזרה" onClick={back}>→</button>
        <h2><span className="mk">לוח הכפל של {n}</span></h2>
      </header>
      <div className="sbody">
        <button className="btn big wide" onClick={() => go({ s: 'quiz', id: 'times:' + n }, 'push')}>יאללה, משחקים!</button>
        <p className="tcount"><b>{s.mine}</b> מתוך 10 עובדות כבר שלי</p>

        <section className="card tcard">
          <h3>💡 הטריק</h3>
          <Html className="trule" html={s.trick.rule} />
          <Html className="texample" html={s.trick.example} />
          {s.trick.extra && <Html className="texample" html={s.trick.extra} />}
        </section>

        <section className="card tcard">
          <h3>📋 לוח הכפל</h3>
          <MultiplicationTable n={n} lit={s.lit} />
        </section>

        <section className="card tcard">
          <h3>🎵 ספרו איתי</h3>
          <button className="btn alt" onClick={s.countAlong}>▶ ספרו בקפיצות של {n}</button>
          <ol className="multiples" aria-label={`הכפולות של ${n}`}>
            {s.multiples.map((m, i) => <li key={m} className={i < s.lit ? (i === s.lit - 1 ? 'on now' : 'on') : ''}>{m}</li>)}
          </ol>
        </section>
      </div>
      <BottomNav current="menu" />
    </div>
  );
}
