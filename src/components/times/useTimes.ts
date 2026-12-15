// What the multiplication-table screen shows: the painted squares and each table's progress.
import { useMemo } from 'react';
import { FACTS, paintedGrid, tableProgress, totalPainted } from '../../model/times';
import { useApp } from '../../state/AppContext';

export function useTimes() {
  const { progress } = useApp();
  return useMemo(() => {
    const t = progress.times;
    return {
      painted: totalPainted(t),
      total: FACTS.length,
      grid: paintedGrid(t),
      tables: Array.from({ length: 10 }, (_, i) => ({ n: i + 1, ...tableProgress(t, i + 1) })),
    };
  }, [progress.times]);
}
