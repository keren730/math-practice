// The saved state of the app as a pure reducer: progress, best scores and level.
// No storage, no timers, no randomness in here, so every change is easy to test.
import { awardBadges } from '../model/badges';
import { recordFact } from '../model/times';
import { addLog, emptyProgress, loadBest, loadLevel, loadProgress, recordAnswer } from '../storage';
import type { Best, Level, Progress } from '../types';

export interface AppState { progress: Progress; best: Best; level: Level }

// Badges are also awarded on start, so progress saved before badges existed earns them.
export const initialState = (): AppState => ({ progress: awardBadges(loadProgress()), best: loadBest(), level: loadLevel() });

export type Action =
  | { type: 'setName'; name: string }
  | { type: 'setLevel'; level: Level }
  | { type: 'answer'; sub: string | undefined; ok: boolean; now: Date }
  | { type: 'fact'; a: number; b: number; ok: boolean; now: Date }
  | { type: 'finish'; id: string; title: string; score: number; n: number; now: number }
  | { type: 'reset' }
  | { type: 'joinClass'; cls: string; mid: string; nick: string }
  | { type: 'leaveClass' };

export function reducer(state: AppState, action: Action): AppState {
  const { progress, best, level } = state;
  switch (action.type) {
    case 'setName':
      return { ...state, progress: { ...progress, name: action.name } };
    case 'setLevel':
      return { ...state, level: action.level, progress: { ...progress, lv: action.level } };
    case 'answer':
      return { ...state, progress: awardBadges(recordAnswer(progress, action.sub, action.ok, level, action.now), action.now) };
    case 'fact':                                      // one answer to a multiplication fact (first try = ok)
      return { ...state, progress: { ...progress, times: recordFact(progress.times, action.a, action.b, action.ok, action.now) } };
    case 'finish': {                                  // keep the best score (per level) and log the practice
      const pct = Math.round(action.score / action.n * 100), key = action.id + (level === 2 ? '_h' : '');
      return {
        ...state,
        best: action.id && !(best[key] >= pct) ? { ...best, [key]: pct } : best,
        progress: awardBadges(addLog(progress, { t: action.now, id: action.id, title: action.title, lv: level, s: action.score, n: action.n }), new Date(action.now)),
      };
    }
    case 'reset':                                     // forget progress, scores and badges, keep name, level and class
      return { ...state, best: {}, progress: { ...emptyProgress(), name: progress.name, lv: progress.lv, cls: progress.cls, mid: progress.mid } };
    case 'joinClass':
      return { ...state, progress: { ...progress, cls: action.cls, mid: action.mid, name: action.nick } };
    case 'leaveClass':
      return { ...state, progress: { ...progress, cls: '' } };
  }
}
