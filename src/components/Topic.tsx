import { TOPICS } from '../questions/topics';
import { useApp } from '../state/AppContext';
import { BottomNav } from './BottomNav';

export function TopicScreen({ id }: { id: string }) {
  const { best, level, go, back } = useApp();
  const t = TOPICS.find(x => x.id === id) || TOPICS[0];
  return (
    <div className="screen" style={{ '--tc': t.color, '--tcl': t.color + '38' } as React.CSSProperties}>
      <header className="appbar">
        <button className="iconbtn" aria-label="חזרה" onClick={back}>→</button>
        <h2><span className="mk">{t.title}</span></h2>
      </header>
      <div className="sbody">
        <div className="subs">
          {t.subs.map(s => {
            const b = best[s.id + (level === 2 ? '_h' : '')];
            return (
              <button key={s.id} className="subbtn" onClick={() => go({ s: 'quiz', id: s.id }, 'push')}>
                <span className="st"><b>{s.title}</b><small>{s.pages}</small></span>
                {b != null && <span className="best" title="השיא שלכם">{b}</span>}
              </button>
            );
          })}
        </div>
        <button className="btn big wide" onClick={() => go({ s: 'quiz', id: 't_' + t.id }, 'push')}>תרגול מעורב בנושא</button>
      </div>
      <BottomNav current="menu" />
    </div>
  );
}
