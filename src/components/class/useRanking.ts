// The class ranking for the board: the live members plus this kid's own numbers, worked out locally
// so points show up before the cloud answers.
import { useEffect, useMemo, useRef, useState } from 'react';
import { memberDoc, rankBoard, tierOf, weekKeyOf } from '../../model/classboard';
import { useApp } from '../../state/AppContext';
import { useBoard } from './useBoard';

export function useRanking(cls: string) {
  const { progress } = useApp();
  const { list: remote, status } = useBoard(cls);
  const mid = progress.mid;

  const ranking = useMemo(() => {
    const now = new Date();
    const list = rankBoard([...remote.filter(m => m.id !== mid), { id: mid, ...memberDoc(progress, now) }], weekKeyOf(now));
    const me = list.findIndex(m => m.id === mid), points = list[me].w;
    let message: string;
    if (list.length === 1) message = 'אתם לבד בכיתה בינתיים. שלחו את קישור ההזמנה לחברים כדי להתחיל להתחרות!';
    else if (me === 0) message = list[1].w === points ? `שווים בנקודות עם ${list[1].n}! עוד תשובה נכונה והכתר שלכם` : 'אתם במקום הראשון! שימרו על הכתר';
    else {
      const up = list[me - 1], gap = up.w - points;
      message = gap > 0 ? `עוד ${gap + 1} נקודות כדי לעקוף את ${up.n}` : `שווים בנקודות עם ${up.n}! עוד תשובה נכונה ועוקפים`;
    }
    return { list, mid, points, message, tier: tierOf(points) };
  }, [remote, progress, mid]);

  // The podium animates when it first appears, and stays still when later updates arrive.
  const signature = JSON.stringify(ranking.list.map(m => [m.id, m.n, m.w, m.a, m.s]));
  const paints = useRef(0);
  const [still, setStill] = useState(false);
  useEffect(() => { paints.current++; if (paints.current > 1) setStill(true); }, [signature]);

  return { ...ranking, status, empty: !remote.length, still };
}
