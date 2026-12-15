// Screens are a `Route` value kept in the browser history, so the phone's back button works.
// A class invite from the address (?class=CODE) is remembered until it is accepted.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { inviteFrom } from '../model/classboard';

export type Route =
  | { s: 'welcome' | 'menu' | 'progress' | 'me' | 'class' }
  | { s: 'times'; table?: number }
  | { s: 'topic'; id: string }
  | { s: 'quiz'; id: string; resume?: boolean };
type HistoryMode = 'push' | 'replace';

// The address keeps a pending invite, so a reload does not lose it.
const urlFor = (invite: string) => location.pathname + (invite ? '?class=' + encodeURIComponent(invite) : '');
function writeHistory(mode: HistoryMode, state: unknown, invite: string) {
  try { history[mode === 'push' ? 'pushState' : 'replaceState'](state, '', urlFor(invite)); } catch { /* ignore */ }
}

export function useRouter() {
  const [route, setRoute] = useState<Route>({ s: 'welcome' });
  const [invite, setInvite] = useState(() => inviteFrom(location.search));
  const inviteNow = useRef(invite);                // what the address should carry right now, even before the next render

  /** Show a screen; with a mode it also adds to / replaces the browser history. */
  const go = useCallback((r: Route, mode?: HistoryMode) => {
    if (mode) writeHistory(mode, r, inviteNow.current);
    setRoute(r);
  }, []);

  /** Re-label the current history entry (a practice that finishes becomes "result"). */
  const markHistory = useCallback((s: 'quiz' | 'result') => writeHistory('replace', { s }, inviteNow.current), []);

  const dropInvite = useCallback(() => { inviteNow.current = ''; setInvite(''); writeHistory('replace', history.state, ''); }, []);

  // The phone's back button, from a stored entry (a practice is never restored: it goes home).
  useEffect(() => {
    writeHistory('replace', { s: 'welcome' }, inviteNow.current);
    const onPop = (e: PopStateEvent) => {
      const st = (e.state || { s: 'welcome' }) as Route | { s: 'result' };
      setRoute(st.s === 'quiz' || st.s === 'result' ? { s: 'menu' } : st);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Our own back button: go back in history, or home if that did not change the screen.
  const latest = useRef(route);
  useEffect(() => { latest.current = route; });
  const back = useCallback(() => {
    const before = latest.current;
    try { history.back(); } catch { /* ignore */ }
    setTimeout(() => { if (latest.current === before) setRoute({ s: 'menu' }); }, 150);
  }, []);

  return useMemo(() => ({ route, invite, go, back, markHistory, dropInvite }), [route, invite, go, back, markHistory, dropInvite]);
}
