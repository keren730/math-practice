// The multiplication table as 55 facts (4 x 7 and 7 x 4 are one fact), and which of them are "hers".
// Each fact sits in a box 0-4: a first-try success moves it up, a miss moves it back, and the higher the box
// the later it comes back. From box 3 a fact is "painted". Pure: the clock and the randomness are passed in.
export interface FactRec { b: number; d: number }          // box 0-4, and the day number it is due again
export type Times = Record<string, FactRec>;
export type Fact = readonly [number, number];              // a <= b, both 1..10

export const SIZE = 10;
export const PAINTED_FROM = 3;                              // a fact is "hers" from this box
const GAP_DAYS = [0, 0, 1, 3, 7];                           // days until a fact in each box is due again

export const factKey = (a: number, b: number) => `${Math.min(a, b)}x${Math.max(a, b)}`;

/** All 55 facts, a <= b. */
export const FACTS: Fact[] = Array.from({ length: SIZE }, (_, i) => i + 1).flatMap(a => Array.from({ length: SIZE - a + 1 }, (_, j) => [a, a + j] as const));

/** The facts of one table: every fact that has n as a factor (10 of them). */
export const tableFacts = (n: number): Fact[] => FACTS.filter(([a, b]) => a === n || b === n);

/** Whole days since 1970 in the local time zone, so "tomorrow" means the next calendar day. */
export const dayNum = (d: Date) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

export const isPainted = (t: Times, a: number, b: number) => (t[factKey(a, b)]?.b ?? 0) >= PAINTED_FROM;

/** One answer to a fact (first try = ok). Returns a new record set. */
export function recordFact(t: Times, a: number, b: number, ok: boolean, now: Date): Times {
  const k = factKey(a, b), box = t[k]?.b ?? 0;
  const next = ok ? Math.min(4, box + 1) : box >= 2 ? 1 : 0;
  return { ...t, [k]: { b: next, d: dayNum(now) + GAP_DAYS[next] } };
}

/** How many of a table's 10 facts are painted. */
export const tableProgress = (t: Times, n: number) => ({ painted: tableFacts(n).filter(([a, b]) => isPainted(t, a, b)).length, total: SIZE });

/** How many of all 55 facts are painted. */
export const totalPainted = (t: Times) => FACTS.filter(([a, b]) => isPainted(t, a, b)).length;

/** The 10 x 10 square for the picture: cell [row][col] is the fact (row+1) x (col+1), so every fact paints two cells. */
export const paintedGrid = (t: Times): boolean[][] => Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => isPainted(t, r + 1, c + 1)));

type Bucket = 'fresh' | 'learning' | 'easy';
const bucketOf = (t: Times, f: Fact, today: number): Bucket => {
  const r = t[factKey(...f)];
  if (!r) return 'fresh';
  if (r.b < PAINTED_FROM) return r.d <= today ? 'learning' : 'easy';   // not learned yet, but not due: a rest
  return 'easy';
};

const shuffled = <T,>(xs: T[], rand: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/**
 * The facts for a round of up to `n`: the ones still being learned first (weakest first), then up to two new ones
 * if there is room, and a couple of facts she already owns so a round always has wins. Within a table when `table` is given.
 * Each fact comes as [x, y] in a random order, so 4 x 7 and 7 x 4 both appear.
 */
export function pickFacts(t: Times, now: Date, n: number, rand: () => number, table?: number): Fact[] {
  const today = dayNum(now);
  const pool = table ? tableFacts(table) : FACTS;
  const by: Record<Bucket, Fact[]> = { fresh: [], learning: [], easy: [] };
  for (const f of pool) by[bucketOf(t, f, today)].push(f);
  const fresh = shuffled(by.fresh, rand);
  const learning = shuffled(by.learning, rand).sort((x, y) => (t[factKey(...x)]?.b ?? 0) - (t[factKey(...y)]?.b ?? 0));
  const easy = shuffled(by.easy, rand);

  const easyCount = Math.min(2, easy.length, n);
  const learnCount = Math.min(learning.length, n - easyCount);                 // what she is still learning always comes first
  const newCount = Math.min(2, fresh.length, n - easyCount - learnCount);      // new facts only fill the room that is left
  const chosen: Fact[] = [...learning.slice(0, learnCount), ...fresh.slice(0, newCount), ...easy.slice(0, easyCount)];
  const left = [...fresh.slice(newCount), ...learning.slice(learnCount), ...easy.slice(easyCount)];
  chosen.push(...left.slice(0, Math.max(0, n - chosen.length)));
  return shuffled(chosen, rand).map(([a, b]) => (rand() < 0.5 ? [a, b] : [b, a]) as Fact);
}
