// The app's state in one place: saved progress, best scores, level, a pending class invite, the current
// screen (kept in the browser history so the phone's back button works) and the class membership.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CLOUD_ON } from '../config';
import { getDriver } from '../cloud';
import { inviteFrom, memberDoc } from '../model/classboard';
import { newCode } from '../lib/random';
import {
  addLog, clearSaved, emptyProgress, loadBest, loadLevel, loadProgress, recordAnswer,
  saveBest, saveLevel, saveProgress,
} from '../storage';
import type { Best, Level, LogEntry, Progress } from '../types';

export type Route =
  | { s: 'welcome' | 'menu' | 'progress' | 'me' | 'class' }
  | { s: 'topic'; id: string }
  | { s: 'quiz'; id: string; resume?: boolean };
export type Screen = Route['s'];
type HistoryMode = 'push' | 'replace';

export interface AppApi {
  progress: Progress;
  best: Best;
  level: Level;
  invite: string;
  route: Route;
  /** Show a screen; with a mode it also adds to / replaces the browser history. */
  go(route: Route, mode?: HistoryMode): void;
  /** The phone's back button; falls back to the home screen if there is nothing to go back to. */
  back(): void;
  /** Re-label the current history entry (used by a practice that finishes). */
  markHistory(s: 'quiz' | 'result'): void;
  setName(name: string): void;
  setLevel(level: Level): void;
  /** One answered question: stats, day count and weekly points. */
  answer(sub: string | undefined, ok: boolean): void;
  /** A finished practice: log it and keep the best score. */
  finishPractice(e: { id: string; title: string; score: number; n: number }, saveRecord: boolean): void;
  resetProgress(): void;
  dropInvite(): void;
  /** Join (or create) a class; the previous class entry, if any, is removed. */
  enterClass(code: string, nick: string): Promise<void>;
  leaveClass(): Promise<void>;
}

const Ctx = createContext<AppApi | null>(null);
export function useApp(): AppApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}

const urlFor = (invite: string) => location.pathname + (invite ? '?class=' + encodeURIComponent(invite) : '');
function writeHistory(mode: HistoryMode, state: unknown, invite: string) {
  try { history[mode === 'push' ? 'pushState' : 'replaceState'](state, '', urlFor(invite)); } catch { /* ignore */ }
}

export function AppProvider({ children }: { children: ReactNode }) {
  // The refs hold the latest values (so back-to-back updates never read stale state);
  // the state mirrors them to re-render.
  const [progress, setProgress] = useState(loadProgress);
  const progressRef = useRef(progress);
  const [best, setBest] = useState(loadBest);
  const bestRef = useRef(best);
  const [level, setLevelState] = useState<Level>(loadLevel);
  const levelRef = useRef(level);
  const [invite, setInviteState] = useState(() => inviteFrom(location.search));
  const inviteRef = useRef(invite);
  const [route, setRoute] = useState<Route>({ s: 'welcome' });
  const routeRef = useRef(route);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    const next = fn(progressRef.current);
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const setInvite = useCallback((v: string) => { inviteRef.current = v; setInviteState(v); }, []);

  // ---- the class board entry of this kid ----
  const pushNow = useCallback(async () => {
    const p = progressRef.current;
    if (!p.cls || !p.mid || !CLOUD_ON()) return;
    const d = await getDriver();
    if (!d) return;
    try { await d.put(p.cls, p.mid, memberDoc(p)); } catch { /* the next change tries again */ }
  }, []);
  useEffect(() => {                                   // after any change: refresh the entry, debounced
    if (!progress.cls || !progress.mid) return;
    const t = setTimeout(() => { void pushNow(); }, 3000);
    return () => clearTimeout(t);
  }, [progress, pushNow]);
  useEffect(() => {                                   // on start, and when the page is hidden
    void pushNow();
    const onHide = () => { if (document.hidden) void pushNow(); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [pushNow]);

  // ---- routing, kept in the browser history ----
  const show = useCallback((r: Route) => { routeRef.current = r; setRoute(r); }, []);
  const go = useCallback((r: Route, mode?: HistoryMode) => {
    if (mode) writeHistory(mode, r, inviteRef.current);
    show(r);
  }, [show]);
  useEffect(() => {
    writeHistory('replace', { s: 'welcome' }, inviteRef.current);
    const onPop = (e: PopStateEvent) => {
      const st = (e.state || { s: 'welcome' }) as Route | { s: 'result' };
      show(st.s === 'quiz' || st.s === 'result' ? { s: 'menu' } : st);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [show]);
  const back = useCallback(() => {
    const before = routeRef.current;
    try { history.back(); } catch { /* ignore */ }
    setTimeout(() => { if (routeRef.current === before) show({ s: 'menu' }); }, 150);
  }, [show]);
  const markHistory = useCallback((s: 'quiz' | 'result') => writeHistory('replace', { s }, inviteRef.current), []);

  // ---- progress ----
  const setName = useCallback((name: string) => update(p => ({ ...p, name })), [update]);
  const setLevel = useCallback((l: Level) => {
    levelRef.current = l; setLevelState(l); saveLevel(l);
    update(p => ({ ...p, lv: l }));
  }, [update]);
  const answer = useCallback((sub: string | undefined, ok: boolean) => {
    update(p => recordAnswer(p, sub, ok, levelRef.current));
  }, [update]);
  const finishPractice = useCallback((e: { id: string; title: string; score: number; n: number }, saveRecord: boolean) => {
    if (!saveRecord) return;
    const pct = Math.round(e.score / e.n * 100), key = e.id + (levelRef.current === 2 ? '_h' : '');
    if (e.id && !(bestRef.current[key] >= pct)) {
      bestRef.current = { ...bestRef.current, [key]: pct };
      setBest(bestRef.current);
      saveBest(bestRef.current);
    }
    const entry: LogEntry = { t: Date.now(), id: e.id, title: e.title, lv: levelRef.current, s: e.score, n: e.n };
    update(p => addLog(p, entry));
  }, [update]);
  const resetProgress = useCallback(() => {
    const p = progressRef.current;
    clearSaved();
    bestRef.current = {};
    setBest({});
    update(() => ({ ...emptyProgress(), name: p.name, lv: p.lv, cls: p.cls, mid: p.mid }));
  }, [update]);

  // ---- class ----
  const enterClass = useCallback(async (code: string, nick: string) => {
    const p = progressRef.current;
    if (p.cls && p.mid && p.cls !== code) {          // moving to another class: remove the old entry
      const d = await getDriver();
      if (d) { try { await d.remove(p.cls, p.mid); } catch { /* ignore */ } }
    }
    update(q => ({ ...q, cls: code, mid: q.mid || newCode(), name: nick }));
    void pushNow();
    go({ s: 'class' }, 'replace');
  }, [update, pushNow, go]);
  const leaveClass = useCallback(async () => {
    const { cls, mid } = progressRef.current;
    update(p => ({ ...p, cls: '' }));
    const d = await getDriver();
    if (d && cls && mid) { try { await d.remove(cls, mid); } catch { /* ignore */ } }
  }, [update]);
  const dropInvite = useCallback(() => { setInvite(''); writeHistory('replace', history.state, ''); }, [setInvite]);

  const api = useMemo<AppApi>(() => ({
    progress, best, level, invite, route, go, back, markHistory, setName, setLevel, answer, finishPractice,
    resetProgress, dropInvite, enterClass, leaveClass,
  }), [progress, best, level, invite, route, go, back, markHistory, setName, setLevel, answer, finishPractice, resetProgress, dropInvite, enterClass, leaveClass]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
