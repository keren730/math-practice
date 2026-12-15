import { expect, test } from 'vitest';
import { hintLadder } from '../components/practice/feedback';
import { FACTS, factKey, tableFacts, type Fact, type Times } from '../model/times';
import { practiceInfo, questionsFor, timesTable, twinOf } from './session';
import { TRICKS, factTwin, qDirect, qMissing, timesQuestions } from './times';

const answerOf = (q: ReturnType<typeof qDirect>) => (q.type === 'num' ? q.answer : NaN);
const seq = (...xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };

test('a direct question asks the fact and remembers which fact it is', () => {
  const q = qDirect([7, 4]);
  expect(q).toMatchObject({ type: 'num', answer: 28, sub: 'times', fact: [7, 4] });
  expect(q.q).toContain('7 × 4 = ?');
});

test('a missing-number question hides either factor and the answer is that factor', () => {
  const second = qMissing([7, 4], () => 0.1), first = qMissing([7, 4], () => 0.9);
  expect(second.q).toContain('7 × ? = 28');
  expect(answerOf(second)).toBe(4);
  expect(first.q).toContain('? × 4 = 28');
  expect(answerOf(first)).toBe(7);
  expect(second).toMatchObject({ sub: 'times', fact: [7, 4] });
});

test('every fact, in both orders and both kinds, has a correct answer and hints that never give it away', () => {
  const leaks = (hint: string, ans: number) => ((hint.replace(/<[^>]+>/g, ' ').match(/\d+/g) ?? []) as string[]).includes(String(ans));
  for (const [a, b] of FACTS) for (const f of [[a, b], [b, a]] as Fact[]) {
    const direct = qDirect(f);
    expect(answerOf(direct)).toBe(f[0] * f[1]);
    for (const r of [0.1, 0.9]) {
      const missing = qMissing(f, () => r);
      expect(answerOf(missing)).toBe(r < 0.5 ? f[1] : f[0]);               // the hidden factor
    }
    for (const q of [direct, qMissing(f, () => 0.1), qMissing(f, () => 0.9)]) {
      const ladder = hintLadder(q);
      expect(ladder.length).toBeGreaterThanOrEqual(2);
      for (const h of ladder) expect(leaks(h, answerOf(q)), `${f.join('x')}: ${h}`).toBe(false);
    }
  }
});

test('a round holds only facts of the chosen table, never more than 10, and a new kid gets direct questions', () => {
  const qs = timesQuestions(7, {}, new Date(2026, 11, 14), Math.random);
  expect(qs).toHaveLength(10);
  for (const q of qs) { expect(q.fact).toBeTruthy(); expect(q.fact!.includes(7)).toBe(true); expect(q.q).toContain('= ?'); }
  expect(new Set(qs.map(q => factKey(...q.fact!))).size).toBe(10);
  expect(timesQuestions(undefined, {}, new Date(2026, 11, 14), Math.random)).toHaveLength(12);
});

test('facts she has already met can come back as a missing number', () => {
  const seen: Times = Object.fromEntries(tableFacts(6).map(f => [factKey(...f), { b: 1, d: 0 }]));
  const qs = timesQuestions(6, seen, new Date(2026, 11, 14), seq(0.2, 0.1, 0.6, 0.05, 0.9, 0.3));
  expect(qs.some(q => q.q.includes('? ×') || q.q.includes('× ?'))).toBe(true);
});

test('every table has a trick with a rule and an example', () => {
  for (let n = 1; n <= 10; n++) { expect(TRICKS[n].rule.length).toBeGreaterThan(5); expect(TRICKS[n].example).toContain('eq'); }
});

test('the twin of a fact question is a neighbouring fact of the same table, marked as a twin', () => {
  const t = factTwin([6, 7]);
  expect(t).toMatchObject({ twin: true, fact: [6, 8] });
  expect(factTwin([6, 10])).toMatchObject({ fact: [6, 9] });             // at the end it steps back
  expect(twinOf(qDirect([3, 4]), 1)).toMatchObject({ twin: true, fact: [3, 5] });
});

test('practice ids: "times" and "times:7" are the multiplication table, other times ids are not', () => {
  expect(timesTable('times')).toEqual({ table: undefined });
  expect(timesTable('times:7')).toEqual({ table: 7 });
  expect(timesTable('times:11')).toBeNull();
  expect(timesTable('times:0')).toBeNull();
  expect(timesTable('timesx')).toBeNull();
  expect(practiceInfo('times:7')).toEqual({ title: 'לוח הכפל של 7', exact: false });
  expect(practiceInfo('times')).toEqual({ title: 'טבלת הכפל', exact: false });
  expect(practiceInfo('times:99')).toBeNull();
  expect(questionsFor('times:4', 1, {})).toHaveLength(10);
  expect(questionsFor('times:99', 1, {})).toEqual([]);
});
