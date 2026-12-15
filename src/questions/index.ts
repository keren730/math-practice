// All question generators, and helpers that turn topics into question sets.
import { shuffle, pick } from '../lib/random';
import { QM } from '../config';
import type { Generator, Subtopic } from '../types';
import { TOPICS, ALLSUBS } from './topics';
import { qDigitValue, qAddUnits, qWriteNumber, qCompareBig, qLine, qMiddle, qSeqNext, qSeqMiss, qSeqStep, qExpanded, qPlaceOp, qNeighbor, qNumGrid, qLineSeg } from './decimal';
import { qAdd, qSub, qUnknown, qMul, qDiv, qOrder, qWord } from './arithmetic';
import { qFracShape, qFracTerms, qFracOfQty, qFracKind, qWholeFrac, qToMixed, qToImproper, qImproperWhole, qCmpSame, qCmpOne, qCmpMixed, qOrder3 } from './fractions';
import { qRectAreaPer, qSquare, qMissingSide, qCmpAreas, qGrid, qGarden, qShapeProp, qDiagonals, qAngle, qSides, qDiagName, qLShape, qPerimExpr, qSameArea, qTriAngle, qTriSides } from './geometry';

export const GENS: Record<string, Generator> = { qDigitValue, qAddUnits, qWriteNumber, qCompareBig, qLine, qMiddle, qSeqNext, qSeqMiss, qSeqStep, qExpanded, qPlaceOp, qNeighbor, qNumGrid, qLineSeg, qAdd, qSub, qUnknown, qMul, qDiv, qOrder, qWord, qFracShape, qFracTerms, qFracOfQty, qFracKind, qWholeFrac, qToMixed, qToImproper, qImproperWhole, qCmpSame, qCmpOne, qCmpMixed, qOrder3, qRectAreaPer, qSquare, qMissingSide, qCmpAreas, qGrid, qGarden, qShapeProp, qDiagonals, qAngle, qSides, qDiagName, qLShape, qPerimExpr, qSameArea, qTriAngle, qTriSides };

// Wrap a subtopic's generators so each question remembers which subtopic and generator it came from.
export const subGens = (s: Subtopic): Generator[] => s.gens.map((f, i) => (lv): ReturnType<Generator> => { const q = f(lv); q.sub = s.id; q.gen = i; return q; });

// The generators behind a practice id: a subtopic id, or "t_<topic id>" for a mixed topic practice.
export function gensFor(id: string): Generator[] {
  const s = ALLSUBS.find(x => x.id === id);
  if (s) return subGens(s);
  const t = TOPICS.find(x => 't_' + x.id === id);
  return t ? t.subs.flatMap(subGens) : [];
}

// The full test: QM questions split evenly across subtopics, the remainder spread at random.
export function mockGens(): Generator[] {
  const base = Math.floor(QM / ALLSUBS.length), extra = new Set(shuffle(ALLSUBS.map((_, i) => i)).slice(0, QM - base * ALLSUBS.length));
  return shuffle(ALLSUBS.flatMap((s, i) => Array.from({ length: base + (extra.has(i) ? 1 : 0) }, () => pick(subGens(s)))));
}
