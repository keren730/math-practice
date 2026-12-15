import { useApp } from '../../state/AppContext';
import { BottomNav } from '../BottomNav';
import { TimesPicture } from './TimesPicture';
import { useTimes } from './useTimes';

// The multiplication-table trail: the picture that appears as facts become "mine", and the ten tables.
export function TimesScreen() {
  const { back, go } = useApp();
  const t = useTimes();
  return (
    <div className="screen">
      <header className="appbar">
        <button className="iconbtn" aria-label="חזרה" onClick={back}>→</button>
        <h2><span className="mk">טבלת הכפל</span></h2>
      </header>
      <div className="sbody">
        <TimesPicture grid={t.grid} painted={t.painted} total={t.total} />
        <p className="tcount"><b>{t.painted}</b> מתוך {t.total} עובדות כבר שלי</p>
        <button className="btn big wide" onClick={() => go({ s: 'quiz', id: 'times' }, 'push')}>לתרגל עכשיו</button>
        <h3 className="tsub">או לבחור לוח כפל</h3>
        <ol className="stations">
          {t.tables.map(s => (
            <li key={s.n} className={s.painted === s.total ? 'done' : ''}>
              <button className="station" aria-label={`לוח הכפל של ${s.n}, ${s.painted} מתוך ${s.total}`} onClick={() => go({ s: 'times', table: s.n }, 'push')}>
                <span className="sn">×{s.n}</span>
                <span className="sdots" aria-hidden="true">{Array.from({ length: s.total }, (_, k) => <i key={k} className={k < s.painted ? 'on' : ''} />)}</span>
                <small>{s.painted} מתוך {s.total}</small>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <BottomNav current="menu" />
    </div>
  );
}
