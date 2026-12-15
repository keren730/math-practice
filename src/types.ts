// Shared types. Question text, explanations and figures are trusted HTML produced by the generators
// (never user input); anything a kid types is rendered as plain React text.

export type Level = 1 | 2;   // 1 = like the workbook, 2 = challenge

export interface NumQuestion {
  type: 'num';
  q: string;
  answer: number;
  explain: string;
  unit: string;
  svg: string;
  sub?: string;              // which subtopic produced it (set by subGens)
  gen?: number;              // which of the subtopic's generators produced it (set by subGens)
  twin?: boolean;            // a "your turn" question after a shown solution: praise only, never counted
  fact?: [number, number];   // a multiplication-table question: which fact it practises (model/times.ts)
}

interface McOption { h: string; ok: boolean }

export interface McQuestion {
  type: 'mc';
  q: string;
  options: McOption[];
  explain: string;
  svg: string;
  sub?: string;
  gen?: number;
  twin?: boolean;
  fact?: [number, number];
}

export type Question = NumQuestion | McQuestion;
export type Generator = (lv: Level) => Question;

export interface Subtopic { id: string; title: string; pages: string; gens: Generator[] }
export interface Topic { id: string; title: string; color: string; subs: Subtopic[] }

// ---- saved progress ----
interface SubAnswers { c: number; t: number; r: string }   // correct, total, last 20 results ("1"/"0")
export interface LogEntry { t: number; id: string; title: string; lv: Level; s: number; n: number }
export interface Progress {
  a: Record<string, SubAnswers>;     // answers per subtopic
  log: LogEntry[];                   // finished practices
  days: Record<string, number>;      // answers per day
  pts: Record<string, number>;       // points per day (class board)
  name?: string;
  lv?: Level;
  badges: string[];                  // ids of earned badges (never removed)
  times: Record<string, { b: number; d: number }>;   // multiplication facts: box 0-4 and the day it is due (model/times.ts)
  cls: string;                       // class code, '' when not in a class
  mid: string;                       // this kid's member id in the class
}

// ---- class board ----
export interface MemberDoc { n: string; w: number; a: number; s: number; t: number; k: string; u: number }
export interface BoardMember extends MemberDoc { id: string }

// ---- practice in progress ----
export type Best = Record<string, number>;   // best score per subtopic; level 2 keys end with "_h"

// An unfinished practice, saved so it can be resumed. `ans` = the current question was already answered.
export interface Run {
  title: string;
  id: string;
  exact: boolean;            // true for the full test: the questions are fixed, "again" builds a new test
  retry?: boolean;           // re-practising mistakes: not counted in stats
  qs: Question[];
  i: number;
  score: number;
  wrong: Question[];
  ans: boolean;
  ts: number;
}
