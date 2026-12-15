// Words for a miss: an encouraging line that changes with every try, and a hint after the second miss.
// Pure. The hint is the first step of the explanation, but only when that step does not give the answer away.
import type { Question } from '../../types';

const MISS = ['לא בדיוק. נסו שוב!', 'עוד ניסיון, אתם יכולים!', 'טעויות הן חלק מהלמידה. נסו שוב!'];
const NUDGE = ['קראו את השאלה שוב לאט, מילה אחרי מילה.', 'נסו לפתור על דף ואז לבדוק.', 'אפשר להתחיל משלב קטן אחד.'];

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

/** A short hint for the question as trusted HTML (so equations keep their left-to-right markup), never its answer.
 *  `tries` picks a different generic nudge each time. */
export function hintFor(q: Question, tries: number): string {
  const first = q.explain.split(/<br\s*\/?>/)[0];
  if (text(first) && !givesAway(first, q)) return first;
  return NUDGE[(tries - 2 + NUDGE.length) % NUDGE.length];
}
