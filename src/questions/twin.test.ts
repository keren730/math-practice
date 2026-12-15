import { expect, test } from 'vitest';
import { subGens } from './index';
import { twinOf } from './session';
import { ALLSUBS } from './topics';

test('a twin comes from the same subtopic and generator, is marked, and has new numbers', () => {
  for (const level of [1, 2] as const) {
    for (const s of ALLSUBS) {
      const gens = subGens(s);
      gens.forEach((g, gi) => {
        const q = g(level);
        expect(q).toMatchObject({ sub: s.id, gen: gi });                   // every question knows where it came from
        const t = twinOf(q, level)!;
        expect(t).toMatchObject({ sub: s.id, gen: gi, twin: true });      // (a generator may vary num/mc, so the type can differ)
      });
    }
  }
});

test('a twin is not the same question again (when the generator can make another)', () => {
  const s = ALLSUBS.find(x => x.id === 'muldiv')!;
  let same = 0;
  for (let i = 0; i < 50; i++) { const q = subGens(s)[0](1); if (twinOf(q, 1)!.q === q.q) same++; }
  expect(same).toBeLessThan(5);
});

test('an unknown subtopic gives no twin, and an old saved question without a generator tag still gets one', () => {
  const q = subGens(ALLSUBS[0])[0](1);
  expect(twinOf({ ...q, sub: 'nope' }, 1)).toBeNull();
  const old = { ...q, gen: undefined };
  expect(twinOf(old, 1)).toMatchObject({ sub: ALLSUBS[0].id, twin: true });
});
