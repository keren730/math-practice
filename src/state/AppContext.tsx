// The app's state: saved progress (a reducer, persisted to localStorage), the router, and the class
// membership. Components read it all through useApp().
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { getDriver } from '../cloud';
import { newCode } from '../lib/random';
import { clearSaved, saveBest, saveLevel, saveProgress } from '../storage';
import type { Best, Level, Progress } from '../types';
import { initialState, reducer } from './appState';
import { useClassSync } from './useClassSync';
import { useRouter, type Route } from './useRouter';

export type { Route } from './useRouter';

export interface AppApi {
  progress: Progress;
  best: Best;
  level: Level;
  invite: string;
  route: Route;
  go: ReturnType<typeof useRouter>['go'];
  back(): void;
  markHistory(s: 'quiz' | 'result'): void;
  dropInvite(): void;
  setName(name: string): void;
  setLevel(level: Level): void;
  /** One answered question: stats, day count and weekly points. */
  answer(sub: string | undefined, ok: boolean): void;
  /** One answer to a multiplication fact (first try = ok): moves it between boxes. */
  answerFact(a: number, b: number, ok: boolean): void;
  /** A finished practice: log it and keep the best score. */
  finishPractice(e: { id: string; title: string; score: number; n: number }): void;
  resetProgress(): void;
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [{ progress, best, level }, dispatch] = useReducer(reducer, undefined, initialState);
  const router = useRouter();
  const { go } = router;

  useEffect(() => saveProgress(progress), [progress]);
  useEffect(() => saveBest(best), [best]);
  useEffect(() => saveLevel(level), [level]);
  useClassSync(progress);

  const setName = useCallback((name: string) => dispatch({ type: 'setName', name }), []);
  const setLevel = useCallback((l: Level) => dispatch({ type: 'setLevel', level: l }), []);
  const answer = useCallback((sub: string | undefined, ok: boolean) => dispatch({ type: 'answer', sub, ok, now: new Date() }), []);
  const answerFact = useCallback((a: number, b: number, ok: boolean) => dispatch({ type: 'fact', a, b, ok, now: new Date() }), []);
  const finishPractice = useCallback((e: { id: string; title: string; score: number; n: number }) => dispatch({ type: 'finish', ...e, now: Date.now() }), []);
  const resetProgress = useCallback(() => { clearSaved(); dispatch({ type: 'reset' }); }, []);

  const removeFromClass = useCallback(async (cls: string, mid: string) => {
    const d = await getDriver();
    if (d && cls && mid) { try { await d.remove(cls, mid); } catch { /* ignore */ } }
  }, []);
  const enterClass = useCallback(async (code: string, nick: string) => {
    if (progress.cls && progress.cls !== code) await removeFromClass(progress.cls, progress.mid);   // moving: drop the old entry
    dispatch({ type: 'joinClass', cls: code, mid: progress.mid || newCode(), nick });
    go({ s: 'class' }, 'replace');
  }, [progress.cls, progress.mid, removeFromClass, go]);
  const leaveClass = useCallback(async () => {
    dispatch({ type: 'leaveClass' });
    await removeFromClass(progress.cls, progress.mid);
  }, [progress.cls, progress.mid, removeFromClass]);

  const api = useMemo<AppApi>(() => ({
    progress, best, level, ...router, setName, setLevel, answer, answerFact, finishPractice, resetProgress, enterClass, leaveClass,
  }), [progress, best, level, router, setName, setLevel, answer, answerFact, finishPractice, resetProgress, enterClass, leaveClass]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
