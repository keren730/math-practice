// What the Home screen says about today: streak, points, goal, the recommended practice and the badges.
import { useMemo } from 'react';
import { BADGES } from '../../model/badges';
import { tierOf, weekPts } from '../../model/classboard';
import { dailyGoal, recommend, type Reason } from '../../model/recommend';
import { streak } from '../../model/stats';
import { useApp } from '../../state/AppContext';

export const REASON_LABEL: Record<Reason, string> = { weak: 'כדאי לחזק', new: 'נושא חדש', again: 'עוד סיבוב' };

export function useToday() {
  const { progress } = useApp();
  return useMemo(() => {
    const now = new Date(), points = weekPts(progress, now);
    return {
      streak: streak(progress, now),
      points,
      tier: tierOf(points),
      goal: dailyGoal(progress, now),
      next: recommend(progress),
      badges: BADGES.map(b => ({ id: b.id, emoji: b.emoji, title: b.title, hint: b.hint, earned: progress.badges.includes(b.id) })),
    };
  }, [progress]);
}
