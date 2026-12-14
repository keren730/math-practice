import { ALLSUBS } from '../questions/topics';
import { streak, subStat, type Status } from '../model/stats';
import { useApp } from '../state/AppContext';
import { BottomNav } from './BottomNav';

const STATUS: Record<Status, string> = { strong: 'חזק', ok: 'בדרך', weak: 'כדאי לתרגל', new: 'עוד לא תרגלתם' };

export function ProgressScreen() {
  const { progress: st, go } = useApp();
  const rows = ALLSUBS.map(s => ({ s, ...subStat(s.id, st) }));
  const total = rows.reduce((a, r) => a + r.t, 0), corr = rows.reduce((a, r) => a + r.c, 0);
  const acc = total ? Math.round(corr / total * 100) : 0;
  const strong = rows.filter(r => r.status === 'strong');
  const weak = rows.filter(r => r.status === 'weak').sort((a, b) => a.acc - b.acc);
  const fresh = rows.filter(r => r.status === 'new');
  const names = (l: typeof rows) => l.slice(0, 3).map(r => r.s.title).join(', ');

  let feedback: string;
  if (total < 10) feedback = 'התחלה טובה! אחרי עוד קצת תרגול תופיע כאן תמונה ברורה של מה חזק ומה כדאי לחזק.';
  else {
    feedback = `ענו נכון על ${acc}% מתוך ${total} שאלות. `;
    if (strong.length) feedback += `נושאים חזקים: ${names(strong)}. `;
    if (weak.length) feedback += `כדאי לחזור על: ${names(weak)}.`;
    else if (fresh.length) feedback += `עוד לא תרגלו: ${names(fresh)}.`;
    else feedback += 'אין כרגע נושא חלש. כל הכבוד!';
  }
  const practise = (id: string) => go({ s: 'quiz', id }, 'push');

  return (
    <div className="screen">
      <header className="appbar"><h2><span className="mk">ההתקדמות שלי</span></h2></header>
      <div className="sbody">
        <div className="stats">
          <div><b>{total}</b><small>שאלות שנענו</small></div>
          <div><b>{total ? acc + '%' : '—'}</b><small>תשובות נכונות</small></div>
          <div><b>{strong.length}/{rows.length}</b><small>נושאים חזקים</small></div>
          <div><b>{streak(st)}</b><small>ימים ברצף</small></div>
        </div>
        <p className="fbtext">{feedback}</p>
        {weak.length > 0 && <button className="btn" onClick={() => practise(weak[0].s.id)}>לתרגל: {weak[0].s.title}</button>}
        <div className="prows">
          {rows.map(r => (
            <button key={r.s.id} className={'prow ' + r.status} onClick={() => practise(r.s.id)}>
              <span className="pn">{r.s.title}</span>
              <span className="pbar"><i style={{ width: (r.status === 'new' ? 0 : r.acc) + '%' }} /></span>
              <span className="pp">{r.status === 'new' ? '—' : r.acc + '%'}</span>
              <span className="ps">{r.status === 'new' && r.n ? 'עוד קצת תרגול' : STATUS[r.status]}</span>
            </button>
          ))}
        </div>
        {st.log.length > 0 && (
          <>
            <h3>תרגולים אחרונים</h3>
            <div className="plog">
              {st.log.slice(-6).reverse().map(l => {
                const d = new Date(l.t);
                return (
                  <div key={l.t}>
                    <span>{d.getDate()}.{d.getMonth() + 1}</span>
                    <span>{l.id === 'mock' ? 'מבדק מלא' : l.title}{l.lv === 2 ? ' (אתגר)' : ''}</span>
                    <b>{l.s}/{l.n}</b>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      <BottomNav current="progress" />
    </div>
  );
}
