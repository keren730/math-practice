// What a finished practice earned: points, streak, a new best, new badges. Pure: it asks the reducer what the
// state would be after finishing and compares with the state before.
import { BADGES } from '../../model/badges';
import { streak } from '../../model/stats';
import { reducer, type AppState } from '../../state/appState';
import { regularCount, type Session } from './session';

export interface Summary {
  stars: 0 | 1 | 2 | 3;
  points: number;                               // points won in this practice (0 when re-practising mistakes)
  streak: number;
  newBest: boolean;                             // beat an earlier score on the same subtopic and level
  newBadges: { id: string; emoji: string; title: string }[];
}

export const starsFor = (pct: number): Summary['stars'] => (pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0);

export function summarize(before: AppState, s: Session, now: number): Summary {
  const n = regularCount(s), pct = Math.round(s.score / n * 100);
  const after = s.retry ? before : reducer(before, { type: 'finish', id: s.id, title: s.title, score: s.score, n, now });
  const key = s.id + (before.level === 2 ? '_h' : ''), prev = before.best[key];
  return {
    stars: starsFor(pct),
    points: s.retry ? 0 : s.score * (before.level === 2 ? 2 : 1),
    streak: streak(after.progress, new Date(now)),
    newBest: !s.retry && prev !== undefined && pct > prev,
    newBadges: BADGES.filter(b => after.progress.badges.includes(b.id) && !before.progress.badges.includes(b.id))
      .map(({ id, emoji, title }) => ({ id, emoji, title })),
  };
}
