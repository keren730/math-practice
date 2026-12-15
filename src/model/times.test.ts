import { expect, test } from 'vitest';
import { FACTS, PAINTED_FROM, dayNum, factKey, isPainted, paintedGrid, pickFacts, recordFact, tableFacts, tableProgress, totalPainted, type Times } from './times';

const day = (n: number) => new Date(2026, 11, 14 + n, 10);
const seq = (...xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };   // a predictable "random"

test('there are 55 facts, 4 x 7 and 7 x 4 are one, and a table has 10 facts', () => {
  expect(FACTS).toHaveLength(55);
  expect(factKey(7, 4)).toBe('4x7');
  expect(factKey(4, 7)).toBe('4x7');
  for (let n = 1; n <= 10; n++) expect(tableFacts(n)).toHaveLength(10);
  expect(new Set(FACTS.map(f => f.join('x'))).size).toBe(55);
});

test('a success moves a fact up one box, a miss moves it back', () => {
  let t: Times = {};
  t = recordFact(t, 6, 8, true, day(0));  expect(t['6x8'].b).toBe(1);
  t = recordFact(t, 8, 6, true, day(0));  expect(t['6x8'].b).toBe(2);       // order does not matter
  t = recordFact(t, 6, 8, true, day(0));  expect(t['6x8'].b).toBe(3);
  t = recordFact(t, 6, 8, false, day(0)); expect(t['6x8'].b).toBe(1);       // from a high box a miss goes back to 1
  t = recordFact(t, 6, 8, false, day(0)); expect(t['6x8'].b).toBe(0);
  for (let i = 0; i < 9; i++) t = recordFact(t, 6, 8, true, day(0));
  expect(t['6x8'].b).toBe(4);                                               // the top box is 4
});

test('the higher the box, the later the fact is due', () => {
  const due = (box: number) => { let t: Times = {}; for (let i = 0; i < box; i++) t = recordFact(t, 3, 4, true, day(0)); return t['3x4'].d - dayNum(day(0)); };
  expect([1, 2, 3, 4].map(due)).toEqual([0, 1, 3, 7]);
});

test('a fact is painted from box 3, and a painted fact fills two cells of the grid', () => {
  let t: Times = {};
  for (let i = 0; i < PAINTED_FROM - 1; i++) t = recordFact(t, 4, 7, true, day(0));
  expect(isPainted(t, 4, 7)).toBe(false);
  t = recordFact(t, 4, 7, true, day(0));
  expect(isPainted(t, 7, 4)).toBe(true);
  const g = paintedGrid(t);
  expect(g[3][6]).toBe(true);                                               // 4 x 7
  expect(g[6][3]).toBe(true);                                               // 7 x 4
  expect(g.flat().filter(Boolean)).toHaveLength(2);
  expect(totalPainted(t)).toBe(1);
  expect(tableProgress(t, 4)).toEqual({ painted: 1, total: 10 });
  expect(tableProgress(t, 7)).toEqual({ painted: 1, total: 10 });
  expect(tableProgress(t, 5)).toEqual({ painted: 0, total: 10 });
  const sq = recordFact(recordFact(recordFact({}, 5, 5, true, day(0)), 5, 5, true, day(0)), 5, 5, true, day(0));
  expect(paintedGrid(sq).flat().filter(Boolean)).toHaveLength(1);           // 5 x 5 is on the diagonal: one cell
});

test('a round starts with what is still being learned, with at most two new facts and a couple she owns', () => {
  const t: Times = {};
  for (const [a, b, ups] of [[3, 3, 3], [3, 4, 3], [3, 5, 3], [3, 6, 1], [3, 7, 0], [3, 8, 1]] as const) {
    let x: Times = {}; for (let i = 0; i < ups; i++) x = recordFact(x, a, b, true, day(0));
    t[factKey(a, b)] = x[factKey(a, b)] ?? { b: 0, d: dayNum(day(0)) };
  }
  const round = pickFacts(t, day(1), 6, seq(0.1, 0.9, 0.5, 0.3, 0.7), 3);
  expect(round).toHaveLength(6);
  const keys = round.map(f => factKey(...f));
  expect(new Set(keys).size).toBe(6);                                       // no repeats
  const fresh = keys.filter(k => !t[k]);
  expect(fresh.length).toBeLessThanOrEqual(2 + 0);                          // at most two new ones (the rest are being learned)
  expect(keys).toEqual(expect.arrayContaining(['3x6', '3x7', '3x8']));      // the ones still being learned are in
  expect(keys.filter(k => t[k] && t[k].b >= PAINTED_FROM).length).toBeGreaterThanOrEqual(1);   // and some she owns
  for (const [a, b] of round) { expect(a === 3 || b === 3).toBe(true); }    // within the table
});

test('a brand new kid gets new facts, never more than the round asks for', () => {
  const r = pickFacts({}, day(0), 12, seq(0.2, 0.6, 0.4, 0.8), undefined);
  expect(r).toHaveLength(12);
  expect(new Set(r.map(f => factKey(...f))).size).toBe(12);
  expect(pickFacts({}, day(0), 12, Math.random, 5)).toHaveLength(10);       // a table only has 10 facts
});

test('both orders of a fact can appear', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) for (const [a, b] of pickFacts({}, day(0), 3, Math.random, 7)) if (a !== b) seen.add(a + 'x' + b);
  expect(seen.has('4x7') && seen.has('7x4')).toBe(true);
});
