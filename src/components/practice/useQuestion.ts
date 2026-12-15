// One question: the typed or chosen answer, retries, feedback, focus. The card only renders this.
import { useEffect, useMemo, useRef, useState } from 'react';
import { fmt } from '../../lib/format';
import { pick } from '../../lib/random';
import { playSound } from '../../lib/sound';
import { useApp } from '../../state/AppContext';
import type { Question } from '../../types';
import { hintLadder } from './feedback';
import type { How } from './usePractice';

const PRAISE = ['כל הכבוד!', 'נכון מאוד!', 'מעולה!', 'יפה מאוד!'];
export const SOLUTION_AFTER = 3;                   // misses before "let's see how to solve it" is offered

export function useQuestion(q: Question, onMiss: (first: boolean) => void, onDone: (how: How) => void) {
  const { level } = useApp();
  const [value, setValue] = useState('');
  const [flash, setFlash] = useState(false);          // a wrong typed answer: red + shake for a moment
  const [tried, setTried] = useState<number[]>([]);   // wrong options already pressed
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(0);             // how many hints were asked for
  const ladder = useMemo(() => hintLadder(q), [q]);
  const [how, setHow] = useState<How | null>(null);
  const [praise] = useState(() => pick(PRAISE));
  const missed = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const done = how !== null;
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (done) nextBtn.current?.focus({ preventScroll: true }); }, [done]);   // Enter goes to the next question
  useEffect(() => { if (tries > 0 || done) feedback.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [tries, done]);

  const solved = (h: How) => {
    if (h !== 'solution') playSound('correct');
    setHow(h);
    onDone(h);
  };
  const miss = () => {                                // wrong: try again until it is right
    playSound('wrong');
    setTries(t => t + 1);
    onMiss(!missed.current);
    missed.current = true;
    if (q.type === 'num') {
      setFlash(true);
      timer.current = setTimeout(() => { setFlash(false); setValue(''); input.current?.focus({ preventScroll: true }); }, 650);
    }
  };

  // The right answer as HTML, shown in the feedback.
  const correct = q.type === 'num' ? `<span class="eq">${fmt(q.answer)}</span> ${q.unit}` : q.options.find(o => o.ok)!.h;

  const api = {
    value, setValue, flash, tried, tries, how, done, praise, correct, hints,
    points: q.twin ? 0 : level === 2 ? 2 : 1,         // what a first-try answer is worth (same as the class board); a twin is praise only
    hint: hints > 0 ? ladder[hints - 1] : null,       // the latest hint asked for (trusted HTML)
    canHint: tries > 0 && hints < ladder.length,
    canSolve: tries >= SOLUTION_AFTER && !q.twin,     // a twin never offers the solution
    askHint() { setHints(h => Math.min(h + 1, ladder.length)); },
    check() {
      if (done || q.type !== 'num') return;
      const raw = value.replace(/[,\s]/g, '');
      if (raw === '' || isNaN(Number(raw))) { input.current?.focus(); return; }
      if (Number(raw) === q.answer) solved(missed.current ? 'retry' : 'first'); else miss();
    },
    choose(i: number) {
      if (done || q.type !== 'mc') return;
      if (q.options[i].ok) solved(missed.current ? 'retry' : 'first');
      else { setTried(t => [...t, i]); miss(); }
    },
    showSolution() { solved('solution'); },
  };
  return [api, { input, nextBtn, feedback }] as const;
}
