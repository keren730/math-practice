import { expect, test } from 'vitest';
import { num } from '../../questions/make';
import { MAX_TWINS, canTwin, position, regularCount } from './session';

const r = () => num('q', 1, 'e');
const t = () => ({ ...num('q', 1, 'e'), twin: true });

test('twins are not counted, and share the position of the question before them', () => {
  const qs = [r(), t(), r(), r(), t()];
  expect(regularCount({ qs })).toBe(3);
  expect(position({ qs, i: 0 })).toEqual({ index: 0, n: 3 });
  expect(position({ qs, i: 1 })).toEqual({ index: 0, n: 3 });    // the twin of question 1
  expect(position({ qs, i: 2 })).toEqual({ index: 1, n: 3 });
  expect(position({ qs, i: 4 })).toEqual({ index: 2, n: 3 });
});

test('a twin may follow a shown solution only in a normal practice, up to the cap', () => {
  const base = { qs: [r(), r()], exact: false };
  expect(canTwin(base)).toBe(true);
  expect(canTwin({ ...base, exact: true })).toBe(false);          // the full test is not changed
  expect(canTwin({ ...base, retry: true })).toBe(false);          // re-practising mistakes is not either
  expect(canTwin({ ...base, qs: [r(), ...Array.from({ length: MAX_TWINS }, t)] })).toBe(false);
});
