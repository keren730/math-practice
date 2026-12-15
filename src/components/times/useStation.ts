// The logic of one table's station: the trick, the multiples, and counting along with notes.
import { useEffect, useRef, useState } from 'react';
import { playNote } from '../../lib/sound';
import { tableProgress } from '../../model/times';
import { TRICKS } from '../../questions/times';
import { useApp } from '../../state/AppContext';

const STEP_MS = 450;                                   // time between counted rows

export function useStation(n: number) {
  const { progress } = useApp();
  const [lit, setLit] = useState(0);                   // how many multiples have been counted so far (the last one is "now")
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => stop, []);

  /** Count n, 2n, 3n ... lighting each number (and its cell in the table), one note higher every step. */
  const countAlong = () => {
    stop();
    setLit(0);
    for (let i = 1; i <= 10; i++) timers.current.push(setTimeout(() => { setLit(i); playNote(i - 1); }, STEP_MS * i));
  };

  return {
    lit, countAlong, trick: TRICKS[n],
    mine: tableProgress(progress.times, n).painted,
    multiples: Array.from({ length: 10 }, (_, i) => n * (i + 1)),
  };
}
