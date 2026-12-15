// Badges: small rewards for effort. They are earned once and kept (the earned ids live in the progress),
// so a streak badge stays even after the streak breaks. Pure: the clock is passed in.
import { ALLSUBS } from '../questions/topics';
import type { Progress } from '../types';
import { streak, subStat } from './stats';

export interface Badge { id: string; emoji: string; title: string; hint: string; earned(p: Progress, now: Date): boolean }

const answered = (p: Progress) => Object.values(p.a).reduce((n, x) => n + x.t, 0);

export const BADGES: Badge[] = [
  { id: 'first', emoji: '⭐', title: 'התחלה', hint: 'לסיים תרגול ראשון', earned: p => p.log.length > 0 || answered(p) >= 12 },
  { id: 'streak3', emoji: '🔥', title: 'שלושה ימים', hint: 'לתרגל 3 ימים ברצף', earned: (p, now) => streak(p, now) >= 3 },
  { id: 'streak7', emoji: '🚀', title: 'שבוע שלם', hint: 'לתרגל 7 ימים ברצף', earned: (p, now) => streak(p, now) >= 7 },
  { id: 'q100', emoji: '💯', title: 'מאה תשובות', hint: 'לענות על 100 שאלות', earned: p => answered(p) >= 100 },
  { id: 'perfect', emoji: '🎯', title: 'בול!', hint: 'לסיים תרגול בלי אף טעות', earned: p => p.log.some(l => l.n >= 10 && l.s === l.n) },
  { id: 'strong', emoji: '💪', title: 'נושא חזק', hint: 'להגיע ל-85% בנושא אחד', earned: p => ALLSUBS.some(s => subStat(s.id, p).status === 'strong') },
  { id: 'mock', emoji: '🏆', title: 'מבדק מלא', hint: 'לסיים מבדק מלא', earned: p => p.log.some(l => l.id === 'mock') },
];

/** Adds every badge that is earned now. Never removes one. Returns the same object if nothing is new. */
export function awardBadges(p: Progress, now = new Date()): Progress {
  const fresh = BADGES.filter(b => !p.badges.includes(b.id) && b.earned(p, now)).map(b => b.id);
  return fresh.length ? { ...p, badges: [...p.badges, ...fresh] } : p;
}
