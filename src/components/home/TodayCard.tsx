import { useApp } from '../../state/AppContext';
import { REASON_LABEL, useToday } from './useToday';

// The first thing on Home: how I am doing today, and one big button for what to practise.
export function TodayCard() {
  const { go } = useApp();
  const t = useToday();
  const pct = Math.round(t.goal.done / t.goal.goal * 100);
  return (
    <section className="today" aria-label="היום שלי">
      <div className="tstats">
        <div><span className="ti" aria-hidden="true">🔥</span><b>{t.streak}</b><small>{t.streak > 0 ? 'ימים ברצף' : 'התחילו רצף!'}</small></div>
        <div><span className="ti" aria-hidden="true">⭐</span><b>{t.points}</b><small>נקודות השבוע</small></div>
        <div><span className="ti" aria-hidden="true">🏅</span><b className="tiername">{t.tier.name}</b><small>הדרגה שלי</small></div>
      </div>
      <div className="goal">
        <div className="goaltxt">{t.goal.reached ? 'יעד היום הושלם! 🎉' : `היום: ${t.goal.done} מתוך ${t.goal.goal} שאלות`}</div>
        <div className="goalbar" role="progressbar" aria-valuemin={0} aria-valuemax={t.goal.goal} aria-valuenow={t.goal.done}><i style={{ width: pct + '%' }} /></div>
      </div>
      <button className="todaybtn" onClick={() => go({ s: 'quiz', id: t.next.sub.id }, 'push')}>
        <small>{REASON_LABEL[t.next.reason]}</small>
        <b>{t.next.sub.title}</b>
        <span className="gob" aria-hidden="true">←</span>
      </button>
    </section>
  );
}
