// Saving and loading progress in this browser (localStorage). Keys and shapes are unchanged from the
// original app, so progress saved before the move to React is still there.
import { KEY } from './config';
import { dkey } from './model/stats';
import type { Best, Level, LogEntry, Progress, Run } from './types';

const SK = KEY + '-stats', RK = KEY + '-run', LK = KEY + '-lv';

export const emptyProgress = (): Progress => ({ a: {}, log: [], days: {}, pts: {}, badges: [], times: {}, cls: '', mid: '' });

const read = <T>(key: string): T | null => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') as T | null; } catch { return null; }
};
const write = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage blocked or full */ } };

export function loadProgress(): Progress {
  const x = read<Partial<Progress>>(SK);
  if (!x || !x.a) return emptyProgress();
  return { a: x.a, log: x.log || [], days: x.days || {}, pts: x.pts || {}, badges: x.badges || [], times: x.times || {}, name: x.name, lv: x.lv, cls: x.cls || '', mid: x.mid || '' };
}
export const saveProgress = (p: Progress) => write(SK, p);

export const loadBest = (): Best => read<Best>(KEY) || {};
export const saveBest = (b: Best) => write(KEY, b);

export const loadLevel = (): Level => { try { return Number(localStorage.getItem(LK)) === 2 ? 2 : 1; } catch { return 1; } };
export const saveLevel = (l: Level) => { try { localStorage.setItem(LK, String(l)); } catch { /* ignore */ } };

export const saveRun = (r: Run) => write(RK, r);
export const clearRun = () => { try { localStorage.removeItem(RK); } catch { /* ignore */ } };
export function loadRun(): Run | null {
  const r = read<Run>(RK);
  return r && r.qs && r.qs.length && r.i < r.qs.length ? r : null;
}

// Delete everything saved about progress, but the caller keeps name, level and class.
export function clearSaved() {
  try { localStorage.removeItem(SK); localStorage.removeItem(KEY); localStorage.removeItem(RK); } catch { /* ignore */ }
}

// ---- pure updates: each returns a new Progress ----

// One answered question, counted once per question by its subtopic (the last 20 results are kept).
// A correct answer is worth a point, two on the challenge level; only the last 3 weeks of points are kept.
export function recordAnswer(p: Progress, sub: string | undefined, ok: boolean, level: Level, now = new Date()): Progress {
  if (!sub) return p;
  const prev = p.a[sub] || { c: 0, t: 0, r: '' };
  const a = { c: prev.c + (ok ? 1 : 0), t: prev.t + 1, r: (prev.r + (ok ? '1' : '0')).slice(-20) };
  const k = dkey(now);
  const days = { ...p.days, [k]: (p.days[k] || 0) + 1 };
  let pts = p.pts;
  if (ok) {
    const keep = new Set<string>();
    for (let i = 0; i < 21; i++) { const d = new Date(now); d.setDate(d.getDate() - i); keep.add(dkey(d)); }
    pts = Object.fromEntries(Object.entries({ ...p.pts, [k]: (p.pts[k] || 0) + (level === 2 ? 2 : 1) }).filter(([x]) => keep.has(x)));
  }
  return { ...p, a: { ...p.a, [sub]: a }, days, pts };
}

export const addLog = (p: Progress, e: LogEntry): Progress => ({ ...p, log: [...p.log, e].slice(-60) });
