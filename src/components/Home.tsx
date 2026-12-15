import { useState } from 'react';
import { QM } from '../config';
import { TOPICS } from '../questions/topics';
import { subStat } from '../model/stats';
import { clearRun, loadRun } from '../storage';
import { position } from './practice/session';
import { useApp } from '../state/AppContext';
import type { Progress, Topic } from '../types';
import { BottomNav } from './BottomNav';
import { Medal } from './Icons';
import { BadgeShelf } from './home/BadgeShelf';
import { TodayCard } from './home/TodayCard';
import { totalPainted, FACTS } from '../model/times';

// Average accuracy over the practised subtopics of a topic (0 when none were practised).
function topicAccuracy(t: Topic, progress: Pick<Progress, 'a'>): number {
  const r = t.subs.map(s => subStat(s.id, progress)).filter(x => x.status !== 'new');
  return r.length ? Math.round(r.reduce((a, x) => a + x.acc, 0) / r.length) : 0;
}

// Offers to continue a practice that was left unfinished.
function ResumeBanner() {
  const { go } = useApp();
  const [run, setRun] = useState(loadRun);
  if (!run) return null;
  const resumeAt = run.ans && run.i < run.qs.length - 1 ? run.i + 1 : run.i;      // the same rule as resumeSession
  const { index, n } = position({ qs: run.qs, i: resumeAt });                       // twins are not counted
  return (
    <div className="resume">
      <div><b>יש תרגול שלא סיימתם</b><div>{run.title} · שאלה {index + 1} מתוך {n}</div></div>
      <div className="ra">
        <button className="btn" onClick={() => go({ s: 'quiz', id: run.id, resume: true }, 'push')}>להמשיך</button>
        <button className="link" onClick={() => { clearRun(); setRun(null); }}>ביטול התרגול</button>
      </div>
    </div>
  );
}

export function Home() {
  const { progress, go } = useApp();
  return (
    <div className="screen">
      <header className="appbar"><div className="who"><div className="hi">שלום {progress.name || 'חבר'}!</div></div></header>
      <div className="sbody">
        <TodayCard />
        <ResumeBanner />
        <button className="timesbtn" onClick={() => go({ s: 'times' }, 'push')}>
          <span className="tt"><b>טבלת הכפל</b><small>{totalPainted(progress.times)} מתוך {FACTS.length} עובדות כבר שלי</small></span>
          <span className="gob" aria-hidden="true">←</span>
        </button>
        <div className="tiles">
          {TOPICS.map((t, i) => (
            <button key={t.id} className="tile" onClick={() => go({ s: 'topic', id: t.id }, 'push')}
              style={{ '--tc': t.color, '--tcl': t.color + '38' } as React.CSSProperties}>
              <span className="tn">{i + 1}</span>
              <b>{t.title}</b>
              <small>{t.subs.length} {t.subs.length === 1 ? 'נושא' : 'תתי-נושאים'}</small>
              <span className="tbar"><i style={{ width: topicAccuracy(t, progress) + '%' }} /></span>
            </button>
          ))}
        </div>
        <button className="mockbtn" onClick={() => go({ s: 'quiz', id: 'mock' }, 'push')}>
          <span className="medal"><Medal /></span>
          <span className="mt"><b>מבדק מלא</b><small>{QM} שאלות מכל הנושאים, כמו במבדק האמיתי</small></span>
          <span className="gob" aria-hidden="true">←</span>
        </button>
        <BadgeShelf />
      </div>
      <BottomNav current="menu" />
    </div>
  );
}
