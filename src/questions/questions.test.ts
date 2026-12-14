// Every question generator: well-formed output, and the level caps that keep level 1 within the workbook.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { GENS } from './index';
import { TOPICS } from './topics';
import type { Level, NumQuestion, Question } from '../types';
const N = (q: Question) => q as NumQuestion;

let LV: Level = 1;
const setLv = (n: Level) => { LV = n; };

const RUNS = 500;
const BAD_TEXT = /NaN|undefined|null|\[object|Infinity/;

function checkText(label: string, s: unknown) {
  assert.equal(typeof s, 'string', `${label}: not a string`);
  assert.ok(!BAD_TEXT.test(s as string), `${label}: bad text -> ${s}`);
}

function checkQuestion(name: string, lv: Level, q: Question) {
  const tag = `${name} (level ${lv})`;
  assert.ok(q && (q.type === 'num' || q.type === 'mc'), `${tag}: bad question type`);
  checkText(`${tag} q`, q.q);
  checkText(`${tag} explain`, q.explain);
  checkText(`${tag} svg`, q.svg);
  if (q.type === 'num') {
    const a = q.answer;
    assert.ok(typeof a === 'number' && Number.isInteger(a) && a >= 0,
      `${tag}: answer must be a non-negative integer, got ${a}`);
  } else {
    assert.ok(q.options.length >= 2, `${tag}: fewer than 2 options`);
    assert.equal(q.options.filter(o => o.ok).length, 1, `${tag}: need exactly one correct option`);
    const seen = new Set<string>();
    for (const o of q.options) {
      checkText(`${tag} option`, String(o.h));
      assert.ok(!seen.has(o.h), `${tag}: duplicate option ${o.h}`);
      seen.add(o.h);
    }
  }
}

for (const lv of [1, 2] as Level[]) {
  for (const [name, gen] of Object.entries(GENS)) {
    test(`${name} @ level ${lv}`, () => {
      setLv(lv);
      for (let i = 0; i < RUNS; i++) checkQuestion(name, lv, gen(lv));
    });
  }
}

test('every generator used in TOPICS is registered in GENS', () => {
  const registered = new Set(Object.values(GENS));
  for (const t of TOPICS) for (const s of t.subs) for (const g of s.gens) {
    assert.ok(registered.has(g), `${t.id}/${s.id}: generator ${g.name} missing from GENS`);
  }
});

test('every generator in GENS is used by some sub-topic', () => {
  const used = new Set(TOPICS.flatMap(t => t.subs.flatMap(s => s.gens)));
  for (const [name, g] of Object.entries(GENS)) assert.ok(used.has(g), `${name} is never used`);
});

test('level 1 place-value generators stay within 100,000 (as in the workbook)', () => {
  setLv(1);
  for (const name of ['qAddUnits', 'qWriteNumber', 'qExpanded', 'qPlaceOp', 'qSeqNext', 'qSeqMiss', 'qNeighbor', 'qNumGrid']) {
    for (let i = 0; i < RUNS; i++) {
      const q = N(GENS[name](LV));
      assert.ok(q.answer <= 99999, `${name}: answer ${q.answer} exceeds 99,999 at level 1`);
    }
  }
});

test('level 1 multiplication, division and word problems stay within the workbook (about 200)', () => {
  setLv(1);
  const nums = (s: string) => (s.match(/\d[\d,]*/g) || []).map(x => Number(x.replace(/,/g, '')));
  for (let i = 0; i < 2000; i++) {
    const m = N(GENS.qMul(LV));
    const [a, b] = nums(m.q.replace(/<[^>]+>/g, ' '));                       // "a × b"
    if (b === 10 || b === 100) assert.ok(a <= 20, `round multiple: ${a} × ${b}`);
    else assert.ok(m.answer <= 200, `qMul answer ${m.answer} above 200`);
    const d = GENS.qDiv(LV);
    const [dividend] = nums(d.q.replace(/<[^>]+>/g, ' '));
    assert.ok(dividend <= 200, `qDiv dividend ${dividend} above 200`);
    const w = GENS.qWord(LV);
    const text = w.explain.replace(/<[^>]+>/g, ' ');
    for (const [, , , z] of text.matchAll(/(\d[\d,]*)\s*×\s*(\d[\d,]*)\s*=\s*(\d[\d,]*)/g)) {
      assert.ok(Number(z.replace(/,/g, '')) <= 200, `word problem multiplies to ${z}: ${text}`);
    }
  }
});

test('level 1 fractions use only halves, thirds, quarters and sixths (the workbook works with thirds and sixths)', () => {
  setLv(1);
  const fracGens = ['qFracShape', 'qFracTerms', 'qFracOfQty', 'qFracKind', 'qWholeFrac', 'qToMixed', 'qToImproper', 'qImproperWhole', 'qCmpSame', 'qCmpOne', 'qCmpMixed', 'qOrder3'];
  const text = (q: Question) => [q.q, q.explain, ...(q.type === 'mc' ? q.options.filter(o => o.ok).map(o => o.h) : [])].join(' '); // wrong options (common mistakes) may look different
  for (const name of fracGens) {
    for (let i = 0; i < 400; i++) {
      const q = GENS[name](LV);
      for (const [, d] of text(q).matchAll(/class="d">(\d+)</g)) assert.ok([2, 3, 4, 6].includes(Number(d)), `${name}: denominator ${d} is outside 2/3/4/6`);
      for (const [, w] of text(q).matchAll(/class="mx"><b>(\d+)</g)) assert.ok(Number(w) <= 3 + 1, `${name}: whole part ${w} too large`);
    }
  }
  // "how many in one whole" never asks about fifths, eighths or tenths
  for (let i = 0; i < 300; i++) assert.ok([2, 3, 4, 6].includes(N(GENS.qWholeFrac(LV)).answer));
  setLv(2);                                              // the challenge level keeps the wider range
  const seen = new Set<number>();
  for (let i = 0; i < 800; i++) for (const [, d] of text(GENS.qFracShape(LV)).matchAll(/class="d">(\d+)</g)) seen.add(Number(d));
  assert.ok([...seen].some(d => d > 6), 'level 2 should still use denominators above 6');
});
