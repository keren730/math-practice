// Words for a miss: an encouraging line that changes with every try, and a ladder of hints the kid can ask for.
// Pure. A hint never gives the answer away: the ladder uses the first steps of the explanation only when they are safe.
import type { Question } from '../../types';

const MISS = ['לא בדיוק. נסו שוב!', 'עוד ניסיון, אתם יכולים!', 'טעויות הן חלק מהלמידה. נסו שוב!'];
export const NUDGE = ['קראו את השאלה שוב לאט, מילה אחרי מילה.', 'נסו לפתור על דף ואז לבדוק.', 'אפשר להתחיל משלב קטן אחד.'];

/** The message after the n-th miss (1 for the first). */
export const missMessage = (tries: number) => MISS[(tries - 1) % MISS.length];

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const numbers = (s: string) => (s.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,/g, ''));

/** True if this text states the right answer. */
function givesAway(step: string, q: Question): boolean {
  const t = text(step);
  if (q.type === 'num') return numbers(t).includes(String(q.answer));
  const right = text(q.options.find(o => o.ok)!.h);
  if (!right) return true;                                   // a figure: cannot compare, so play safe
  const tn = numbers(t), rn = numbers(right);
  const onlyNumbers = right.replace(/[\d,.\s]/g, '') === '';
  return onlyNumbers ? rn.every(n => tn.includes(n)) : t.includes(right);
}

/**
 * The hints for a question, from a small nudge to more of the working, as trusted HTML (so equations keep their
 * left-to-right markup). Never the answer. When the explanation cannot be used safely the ladder is three nudges.
 */
export function hintLadder(q: Question): string[] {
  const steps = q.explain.split(/<br\s*\/?>/);
  const safe = (n: number) => { const h = steps.slice(0, n).join('<br>'); return text(h) && !givesAway(h, q) ? h : null; };
  const one = safe(1);
  if (!one) return [...NUDGE];
  const two = steps.length >= 2 ? safe(2) : null;
  return two ? [NUDGE[0], one, two] : [NUDGE[0], one];
}
