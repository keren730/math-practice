// The two shapes a question can have: a typed number, or multiple choice.
import { shuffle } from '../lib/random.js';

export function num(q, answer, explain, o = {}) { return { type: 'num', q, answer, explain, unit: o.unit || '', svg: o.svg || '' }; }
export function mc(q, correct, distractors, explain, o = {}) {
  const seen = new Set([correct]); const ds = [];
  for (const d of distractors) { if (!seen.has(d)) { seen.add(d); ds.push(d); } }
  let opts = [{ h: correct, ok: true }, ...ds.slice(0, o.fixed ? 9 : 3).map(h => ({ h, ok: false }))];
  if (!o.fixed) opts = shuffle(opts);
  return { type: 'mc', q, options: opts, explain, svg: o.svg || '' };
}
