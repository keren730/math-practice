import { test } from 'vitest';
import assert from 'node:assert/strict';
import { dkey, subStat, streak } from './stats';

const bits = (n1: number, n0: number) => '1'.repeat(n1) + '0'.repeat(n0);

test('subStat: status thresholds use the last-20 window', () => {
  const st = { a: { x: { c: 0, t: 0, r: bits(2, 0) }, s: { c: 0, t: 0, r: bits(18, 2) }, o: { c: 0, t: 0, r: bits(15, 5) }, w: { c: 0, t: 0, r: bits(10, 10) }, f: { c: 0, t: 0, r: bits(9, 1) } }, log: [], days: {} };
  assert.equal(subStat('missing', st).status, 'new');
  assert.equal(subStat('x', st).status, 'new');     // < 5 answers
  assert.equal(subStat('s', st).status, 'strong');  // 90%
  assert.equal(subStat('o', st).status, 'ok');      // 75%
  assert.equal(subStat('w', st).status, 'weak');    // 50%
  assert.equal(subStat('f', st).status, 'strong');  // 90% with exactly 10 answers
});

test('streak counts consecutive days ending today or yesterday', () => {
  const day = (back: number) => { const d = new Date(); d.setDate(d.getDate() - back); return dkey(d); };
  assert.equal(streak({ days: {} }), 0);
  assert.equal(streak({ days: { [day(0)]: 3, [day(1)]: 2, [day(2)]: 5 } }), 3);
  assert.equal(streak({ days: { [day(1)]: 2, [day(2)]: 5 } }), 2);       // not practiced yet today
  assert.equal(streak({ days: { [day(0)]: 1, [day(2)]: 5 } }), 1);       // gap breaks the streak
});
