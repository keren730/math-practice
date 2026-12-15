// Multiplication-table questions: a fact asked directly (7 × 4 = ?) or with a missing number (7 × ? = 28),
// the tricks that help remember each table, and a round of questions picked from the facts she still needs.
import { QN } from '../config';
import { eq } from '../lib/markup';
import { factKey, pickFacts, type Fact, type Times } from '../model/times';
import type { Question } from '../types';
import { num } from './make';

/** One trick per table: the rule, and an example worked out. Trusted HTML. */
export const TRICKS: Record<number, { rule: string; example: string; extra?: string }> = {
  1: { rule: 'כל מספר כפול 1 נשאר אותו מספר.', example: eq('1 × 7 = 7') },
  2: { rule: 'כפול 2 זה הכפלה: המספר ועוד אותו מספר.', example: eq('2 × 7 = 7 + 7 = 14') },
  3: { rule: 'כפול 3: כפול 2 ועוד עוד פעם אחת.', example: eq('3 × 6 = 6 + 6 + 6 = 18') },
  4: { rule: 'כפול 4: מכפילים פעמיים.', example: `${eq('4 × 7')} : ${eq('7 + 7 = 14')} , ${eq('14 + 14 = 28')}` },
  5: { rule: 'כפול 5 הוא חצי מכפול 10. התוצאה נגמרת ב-0 או ב-5.', example: `${eq('5 × 8')} : חצי מ-${eq('80')} הוא ${eq('40')}` },
  6: { rule: 'כפול 6: כפול 5 ועוד פעם אחת.', example: `${eq('6 × 7')} : ${eq('5 × 7 = 35')} , ועוד ${eq('7')} הוא ${eq('42')}` },
  7: { rule: 'כפול 7: כפול 5 ועוד כפול 2.', example: `${eq('7 × 6')} : ${eq('5 × 6 = 30')} , ${eq('2 × 6 = 12')} , ${eq('30 + 12 = 42')}`, extra: `וזוכרים את הרצף ${eq('5 , 6 , 7 , 8')} : ${eq('56 = 7 × 8')}` },
  8: { rule: 'כפול 8: מכפילים שלוש פעמים.', example: `${eq('8 × 3')} : ${eq('3 → 6 → 12 → 24')}` },
  9: { rule: 'כפול 9: כפול 10 פחות פעם אחת. ספרות התוצאה מסתכמות ב-9.', example: `${eq('9 × 7')} : ${eq('70 − 7 = 63')} , ${eq('6 + 3 = 9')}` },
  10: { rule: 'כפול 10: מוסיפים אפס בסוף.', example: eq('10 × 7 = 70') },
};

const jumps = (step: number, count: number) => Array.from({ length: count }, (_, i) => step * (i + 1));

/** What the kid sees as explanation and hints: the trick, counting by jumps, and last the answer. */
function explainFact(x: number, y: number): string {
  const p = x * y;
  return [
    TRICKS[Math.max(x, y)].rule,
    y > 1 ? `ספרו בקפיצות של ${x}: ${eq(jumps(x, y - 1).join(' , ') + ' ...')}` : '',
    `${eq(`${x} × ${y} = ${p}`)} , וגם ${eq(`${y} × ${x} = ${p}`)}`,
  ].filter(Boolean).join('<br>');
}

const tag = (q: Question, f: Fact): Question => ({ ...q, sub: 'times', fact: [f[0], f[1]] } as Question);

/** 7 × 4 = ? */
export function qDirect([x, y]: Fact): Question {
  return tag(num(`חשבו: ${eq(`${x} × ${y} = ?`)}`, x * y, explainFact(x, y)), [x, y]);
}

/** 7 × ? = 28, or ? × 4 = 28: the link between multiplication and division. */
export function qMissing([x, y]: Fact, rand: () => number = Math.random): Question {
  const p = x * y, hideSecond = rand() < 0.5, known = hideSecond ? x : y, answer = hideSecond ? y : x;
  const text = hideSecond ? `${x} × ? = ${p}` : `? × ${y} = ${p}`;
  const explain = [
    'חילוק הוא ההפך מכפל: כמה פעמים נכנס המספר הידוע?',
    `ספרו בקפיצות של ${known}: ${eq(jumps(known, Math.max(1, answer - 1)).join(' , ') + ' ...')}`,
    eq(`${p} ÷ ${known} = ${answer}`),
  ].join('<br>');
  return tag(num(`מצאו את המספר החסר: ${eq(text)}`, answer, explain), [x, y]);
}

/** A round: the facts she needs most, mostly asked directly, some with a missing number once seen. */
export function timesQuestions(table: number | undefined, times: Times, now: Date, rand: () => number = Math.random): Question[] {
  return pickFacts(times, now, table ? 10 : QN, rand, table)
    .map(f => ((times[factKey(...f)]?.b ?? 0) >= 1 && rand() < 0.35 ? qMissing(f, rand) : qDirect(f)));
}

/** The "your turn" question after a shown solution: a neighbouring fact of the same table. */
export function factTwin([x, y]: Fact): Question {
  return { ...qDirect([x, y < 10 ? y + 1 : y - 1]), twin: true };
}
