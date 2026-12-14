import { useEffect, useState } from 'react';
import { getDriver } from '../cloud';
import type { BoardMember } from '../types';

export type BoardStatus = 'wait' | 'ok' | 'err';

// The live class board: listens while the component is mounted and stops when it goes away.
export function useBoard(cls: string): { list: BoardMember[]; status: BoardStatus } {
  const [state, setState] = useState<{ list: BoardMember[]; status: BoardStatus }>({ list: [], status: 'wait' });
  useEffect(() => {
    let stop: (() => void) | undefined, cancelled = false;
    void (async () => {
      const d = await getDriver();
      if (cancelled) return;
      if (!d) { setState(s => ({ ...s, status: 'err' })); return; }
      try {
        stop = d.subscribe(cls, list => setState({ list, status: 'ok' }), () => setState(s => ({ ...s, status: 'err' })));
      } catch { setState(s => ({ ...s, status: 'err' })); }
    })();
    return () => { cancelled = true; if (stop) { try { stop(); } catch { /* ignore */ } } };
  }, [cls]);
  return state;
}
