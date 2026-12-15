// The multiplication-table trail: the entry card on Home, the picture that appears, the ten tables.
import { beforeEach, expect, test, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { renderApp, stats } from '../test/render';

vi.mock('../lib/sound', async orig => ({ ...(await orig<typeof import('../lib/sound')>()), playSound: vi.fn(), playNote: vi.fn() }));
import { playNote } from '../lib/sound';
beforeEach(() => vi.mocked(playNote).mockClear());

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const qa = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];

function seed(times: object) {
  localStorage.setItem('mivdak-d4-v1-stats', JSON.stringify({ name: 'דנה', a: {}, times }));
}
async function openTrail(user: ReturnType<typeof renderApp>['user']) {
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await user.click(q('.timesbtn')!);
}

test('a new kid sees an untouched picture and no painted facts', async () => {
  seed({});
  const { user } = renderApp();
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  expect(q('.timesbtn')).toHaveTextContent('0 מתוך 55 עובדות כבר שלי');
  await user.click(q('.timesbtn')!);
  expect(q('.tcount')).toHaveTextContent('0 מתוך 55');
  expect(qa('.tgrid i')).toHaveLength(100);
  expect(qa('.tgrid i.on')).toHaveLength(0);
  expect(qa('.stations li')).toHaveLength(10);
});

test('a mastered fact paints its square and the mirror square, and shows in both tables', async () => {
  seed({ '4x7': { b: 3, d: 0 }, '5x5': { b: 4, d: 0 }, '3x6': { b: 2, d: 0 } });   // 3 x 6 is not mastered yet
  const { user } = renderApp();
  await openTrail(user);
  expect(q('.tcount')).toHaveTextContent('2 מתוך 55');
  const cells = qa('.tgrid i');
  expect(cells.filter(c => c.classList.contains('on'))).toHaveLength(3);        // 4x7, 7x4 and 5x5 (on the diagonal)
  expect(cells[3 * 10 + 6]).toHaveClass('on');                                  // row 4, column 7
  expect(cells[6 * 10 + 3]).toHaveClass('on');                                  // row 7, column 4
  expect(cells[4 * 10 + 4]).toHaveClass('on');                                  // 5 x 5
  expect(cells[2 * 10 + 5]).not.toHaveClass('on');                              // 3 x 6 is still hidden
  const st = qa('.stations li');
  expect(within(st[3]).getByText('1 מתוך 10')).toBeTruthy();                    // the table of 4
  expect(within(st[6]).getByText('1 מתוך 10')).toBeTruthy();                    // the table of 7
  expect(within(st[2]).getByText('0 מתוך 10')).toBeTruthy();                    // the table of 3
  expect(qa('.stations li')[6].querySelectorAll('.sdots i.on')).toHaveLength(1);
});

test('the picture is described for screen readers and the squares show no numbers', async () => {
  seed({ '2x2': { b: 3, d: 0 } });
  const { user } = renderApp();
  await openTrail(user);
  expect(screen.getByRole('img', { name: 'התמונה שלי: 1 מתוך 55 עובדות כפל' })).toBeTruthy();
  expect(q('.tgrid')!.textContent).toBe('');                                    // no cheat sheet
});

test('the back button returns to Home', async () => {
  seed({});
  const { user } = renderApp();
  await openTrail(user);
  await user.click(screen.getByRole('button', { name: 'חזרה' }));
  await screen.findByText('שלום דנה!');
});

async function openStation(user: ReturnType<typeof renderApp>['user'], n: number) {
  await openTrail(user);
  await user.click(screen.getByRole('button', { name: new RegExp(`לוח הכפל של ${n},`) }));
}

test('the trail has a big "practise now" button and every table opens its station', async () => {
  seed({});
  const { user } = renderApp();
  await openTrail(user);
  expect(screen.getByRole('button', { name: 'לתרגל עכשיו' })).toBeTruthy();
  expect(qa('.stations .station')).toHaveLength(10);
  await user.click(qa('.stations .station')[6]);                                 // the table of 7
  expect(q('.appbar h2')).toHaveTextContent('לוח הכפל של 7');
  expect(screen.getByRole('button', { name: 'יאללה, משחקים!' })).toBeTruthy();
  expect(q('.trule')).toHaveTextContent('כפול 7');                               // its trick
  await user.click(screen.getByRole('button', { name: 'חזרה' }));
  await waitFor(() => expect(q('.stations')).toBeTruthy());                      // back on the trail
});

test('a station has three cards: the trick, the whole 10 x 10 table, and counting along', async () => {
  seed({});
  const { user } = renderApp();
  await openStation(user, 3);
  expect(qa('.tcard h3').map(h => h.textContent)).toEqual(['💡 הטריק', '📋 לוח הכפל', '🎵 ספרו איתי']);
  expect(qa('.multiples li').map(l => l.textContent)).toEqual(['3', '6', '9', '12', '15', '18', '21', '24', '27', '30']);
});

test('the table is the classic 10 x 10 with the chosen number\'s row and column highlighted', async () => {
  seed({});
  const { user } = renderApp();
  await openStation(user, 3);
  const t = q('.mtable')!;
  expect(t).toHaveAccessibleName('לוח הכפל, השורה של 3 מסומנת');
  expect(t.querySelectorAll('tbody tr')).toHaveLength(10);
  expect(t.querySelectorAll('tbody td')).toHaveLength(100);
  expect(t.querySelectorAll('thead th')).toHaveLength(11);                               // 1..10 and the corner
  const row3 = [...t.querySelectorAll('tbody tr')[2].querySelectorAll('td')].map(c => c.textContent);
  expect(row3).toEqual(['3', '6', '9', '12', '15', '18', '21', '24', '27', '30']);        // 3, 6, 9 ...
  expect([...t.querySelectorAll('tbody tr')[2].querySelectorAll('td')].every(c => c.classList.contains('rel'))).toBe(true);
  expect(t.querySelectorAll('td.rel')).toHaveLength(19);                                  // the row and the column, sharing 3 x 3
  expect(t.querySelectorAll('td.self')).toHaveLength(1);
  expect([...t.querySelectorAll('th.sel')].map(h => h.textContent)).toEqual(['3', '3']);  // the column header and the row header
  expect(t.querySelectorAll('td.on, td.now')).toHaveLength(0);                            // nothing is counting yet
});

test('counting along lights the numbers and the same cells of the table, with a rising note each', async () => {
  seed({});
  const { user } = renderApp();
  await openStation(user, 4);
  await user.click(screen.getByRole('button', { name: /ספרו בקפיצות של 4/ }));
  await waitFor(() => expect(qa('.multiples li.on')).toHaveLength(2), { timeout: 3000 });
  expect(qa('.multiples li.now')).toHaveLength(1);                                        // the number being counted now
  expect(qa('.multiples li')[1]).toHaveClass('now');                                      // 8
  const cells = [...q('.mtable')!.querySelectorAll('tbody tr')[3].querySelectorAll('td')];
  expect(cells[0]).toHaveClass('on');                                                     // 4 in the table
  expect(cells[1]).toHaveClass('now');                                                    // 8 in the table
  expect(cells[2]).not.toHaveClass('now');
  expect(vi.mocked(playNote).mock.calls.slice(0, 2)).toEqual([[0], [1]]);
});

test('the station says how many of the table\'s facts are already mine', async () => {
  seed({ '3x4': { b: 3, d: 0 }, '4x4': { b: 4, d: 0 }, '4x9': { b: 1, d: 0 } });
  const { user } = renderApp();
  await openStation(user, 4);
  expect(q('.tcount')).toHaveTextContent('2 מתוך 10');
});

test('playing a table: the questions are about that table and every answer updates her facts and points', async () => {
  seed({});
  const { user } = renderApp();
  await openStation(user, 3);
  await user.click(screen.getByRole('button', { name: 'יאללה, משחקים!' }));
  expect(q('.qhead')).toHaveTextContent('לוח הכפל של 3');
  expect(q('.top .cnt')).toHaveTextContent('1 מתוך 10');

  const [x, y] = q('.qtext')!.textContent!.match(/\d+/g)!.map(Number);        // "חשבו: 3 × 7 = ?"
  expect([x, y]).toContain(3);
  await user.type(q('.numrow input')!, String(x * y));
  await user.click(screen.getByRole('button', { name: 'בדיקה' }));
  expect(await screen.findByText(/כל הכבוד|נכון מאוד|מעולה|יפה מאוד/)).toBeTruthy();
  const key = `${Math.min(x, y)}x${Math.max(x, y)}`;
  expect(stats().times[key]).toMatchObject({ b: 1 });                            // a first-try success: box 1
  expect(stats().a.times.t).toBe(1);                                             // counted as an answer
  expect(Object.values(stats().pts as Record<string, number>).reduce((a, b) => a + b, 0)).toBe(1);   // and a class point

  await user.click(screen.getByRole('button', { name: /השאלה הבאה/ }));
  const [x2, y2] = q('.qtext')!.textContent!.match(/\d+/g)!.map(Number);
  await user.type(q('.numrow input')!, String(x2 * y2 + 1));                    // a miss
  await user.click(screen.getByRole('button', { name: 'בדיקה' }));
  await screen.findByText('לא בדיוק. נסו שוב!');
  expect(stats().times[`${Math.min(x2, y2)}x${Math.max(x2, y2)}`]).toMatchObject({ b: 0 });   // not mastered, but it is on record
});

test('after a round the result leads back to the picture', async () => {
  seed({});
  const qs = [{ type: 'num', q: 'חשבו: 3 × 4 = ?', answer: 12, explain: 'x', unit: '', svg: '', sub: 'times', fact: [3, 4] }];
  localStorage.setItem('mivdak-d4-v1-run', JSON.stringify({ title: 'לוח הכפל של 3', id: 'times:3', exact: false, qs, i: 0, ans: true, score: 1, wrong: [], ts: Date.now() }));
  const { user } = renderApp();
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await user.click(screen.getByRole('button', { name: 'להמשיך' }));
  expect(q('.result')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'לתמונה שלי' }));
  await waitFor(() => expect(q('.tpic')).toBeTruthy());
});
