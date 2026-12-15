import { useCallback, useEffect, useRef, useState } from 'react';

// Copy text to the clipboard; `copied` is true for two seconds afterwards.
export function useCopy(text: string): [boolean, () => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async () => {
    try { await navigator.clipboard.writeText(text); }
    catch {                                              // older browsers / non-secure pages
      const a = document.createElement('textarea');
      a.value = text; document.body.appendChild(a); a.select();
      try { document.execCommand('copy'); } catch { /* nothing more to try */ }
      a.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }, [text]);
  return [copied, copy];
}
