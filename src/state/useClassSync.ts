// Keeps this kid's entry on the class board up to date (nickname + weekly numbers only).
import { useCallback, useEffect, useRef } from 'react';
import { CLOUD_ON } from '../config';
import { getDriver } from '../cloud';
import { memberDoc } from '../model/classboard';
import type { Progress } from '../types';

export function useClassSync(progress: Progress) {
  const latest = useRef(progress);
  useEffect(() => { latest.current = progress; });

  const push = useCallback(async () => {
    const p = latest.current;
    if (!p.cls || !p.mid || !CLOUD_ON()) return;
    const d = await getDriver();
    if (!d) return;
    try { await d.put(p.cls, p.mid, memberDoc(p)); } catch { /* the next change tries again */ }
  }, []);

  // Right away on start and when joining a class...
  useEffect(() => { void push(); }, [progress.cls, progress.mid, push]);
  // ...a few seconds after any change (so a practice does not write on every answer)...
  useEffect(() => {
    if (!progress.cls || !progress.mid) return;
    const t = setTimeout(() => { void push(); }, 3000);
    return () => clearTimeout(t);
  }, [progress, push]);
  // ...and when the page is hidden.
  useEffect(() => {
    const onHide = () => { if (document.hidden) void push(); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [push]);
}
