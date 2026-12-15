// The rules of a practice: retry until correct, one point for a first-try success, a miss counts once.
import { beforeEach, expect, test, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderApp, stats } from '../test/render';
import { num, mc } from '../questions/make';

vi.mock('../questions/session', async orig => {
  const real = await orig<typeof import('../questions/session')>();
  return { ...real, questionsFor: vi.fn(), twinOf: vi.fn() };
});
import { questionsFor, twinOf } from '../questions/session';

vi.mock('../lib/sound', async orig => ({ ...(await orig<typeof import('../lib/sound')>()), playSound: vi.fn() }));
import { playSound } from '../lib/sound';

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const qa = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const nextBtn = () => screen.queryByRole('button', { name: /השאלה הבאה|לסיום|עכשיו אתם/ });

beforeEach(() => {
  vi.mocked(playSound).mockClear();
  const a = { ...num('3 + 4 = ?', 7, 'שבע'), sub: 'place' };
  const b = { ...mc('איזה גדול?', '9', ['1', '2', '3'], 'תשעה', { fixed: true }), sub: 'place' };
  vi.mocked(questionsFor).mockReturnValue([a, b]);
  vi.mocked(twinOf).mockReturnValue({ ...num('2 + 2 = ?', 4, 'ארבע'), sub: 'place', twin: true });   // a known "your turn" question
});

async function start(user: ReturnType<typeof renderApp>['user']) {
  await user.type(q('#nm')!, 'דנה');
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await user.click(qa('.tile')[0]);
  await user.click(qa('.subbtn')[0]);
}
const typeAnswer = async (user: ReturnType<typeof renderApp>['user'], v: string) => {
  await user.type(q('.numrow input')!, v);
  await user.click(screen.getByRole('button', { name: 'בדיקה' }));
};
type User = ReturnType<typeof renderApp>['user'];
/** Three wrong numbers in a row, waiting out the red flash each time. */
const missThrice = async (user: User) => {
  for (const v of ['1', '2', '3']) { await typeAnswer(user, v); await waitFor(() => expect(q('.numrow input')).toHaveValue('')); }
};
const showSolution = async (user: User) => user.click(await screen.findByRole('button', { name: 'בואו נראה איך פותרים' }));
/** The twin of a shown solution: 2 + 2, solved at once. */
const solveTwin = async (user: User) => { await typeAnswer(user, '4'); await user.click(await screen.findByRole('button', { name: /השאלה הבאה|לסיום/ })); };

test('a wrong answer can be retried until right; only the first try scores', async () => {
  const { user } = renderApp();
  await start(user);

  await typeAnswer(user, '5');                       // wrong
  expect(await screen.findByText('לא בדיוק. נסו שוב!')).toBeTruthy();
  expect(nextBtn()).toBeNull();
  expect(screen.queryByRole('button', { name: 'בואו נראה איך פותרים' })).toBeNull();   // the solution only after three misses
  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  await typeAnswer(user, '7');                       // right, on the second try
  expect(await screen.findByText(/הצלחתם!/)).toBeTruthy();
  expect(stats().a.place).toMatchObject({ t: 1, c: 0, r: '0' });   // counted once, as a miss
  await user.click(nextBtn()!);

  await user.click(screen.getByRole('button', { name: '9' }));      // multiple choice, right at once
  expect(stats().a.place).toMatchObject({ t: 2, c: 1, r: '01' });
  await user.click(nextBtn()!);                      // "לסיום"

  expect(q('.grade')).toHaveTextContent('1');
  expect(q('.grade')).toHaveTextContent('מתוך 2');
  expect(screen.getByRole('button', { name: /לתרגל שוב את הטעויות \(1\)/ })).toBeTruthy();
  expect(stats().log).toHaveLength(1);
  expect(stats().log[0]).toMatchObject({ s: 1, n: 2 });
});

test('practising the mistakes again is not counted in the stats', async () => {
  const { user } = renderApp();
  await start(user);
  await typeAnswer(user, '5');
  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  await typeAnswer(user, '7');
  await user.click(nextBtn()!);
  await user.click(screen.getByRole('button', { name: '9' }));
  await user.click(nextBtn()!);

  await user.click(screen.getByRole('button', { name: /לתרגל שוב את הטעויות/ }));
  expect(q('.top .cnt')).toHaveTextContent('1 מתוך 1');
  await typeAnswer(user, '7');
  await user.click(nextBtn()!);
  expect(q('.grade')).toHaveTextContent('מתוך 1');
  expect(stats().a.place.t).toBe(2);                 // unchanged
  expect(stats().log).toHaveLength(1);               // the retry is not logged
});

test('the solution can be shown after three misses and the answer is not scored', async () => {
  const { user } = renderApp();
  await start(user);
  for (const v of ['1', '2']) { await typeAnswer(user, v); await waitFor(() => expect(q('.numrow input')).toHaveValue('')); }
  expect(screen.queryByRole('button', { name: 'בואו נראה איך פותרים' })).toBeNull();      // two misses are not enough
  await typeAnswer(user, '3');
  await user.click(await screen.findByRole('button', { name: 'בואו נראה איך פותרים' }));
  expect(screen.getByText(/הפתרון:/)).toBeTruthy();
  expect(stats().a.place).toMatchObject({ t: 1, c: 0 });   // one miss, counted once
});

test('success is rewarded at once: ding, +1 and the running score; a retry earns no points', async () => {
  const { user } = renderApp();
  await start(user);
  expect(q('.score')).toHaveTextContent('★ 0');

  await typeAnswer(user, '5');                       // wrong: a soft boop, no shaming
  expect(playSound).toHaveBeenLastCalledWith('wrong');
  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  await typeAnswer(user, '7');                       // right, but on the second try
  expect(playSound).toHaveBeenLastCalledWith('correct');
  expect(q('.plus')).toBeNull();                     // no points for a retry
  expect(q('.score')).toHaveTextContent('★ 0');
  await user.click(nextBtn()!);

  await user.click(screen.getByRole('button', { name: '9' }));      // right at once
  expect(playSound).toHaveBeenLastCalledWith('correct');
  expect(q('.plus')).toHaveTextContent('+1');
  expect(q('.score')).toHaveTextContent('★ 1');
});

test('showing the solution plays no success sound', async () => {
  const { user } = renderApp();
  await start(user);
  await missThrice(user);
  vi.mocked(playSound).mockClear();
  await showSolution(user);
  expect(playSound).not.toHaveBeenCalled();
});

test('sounds can be muted from the practice bar and from the Me screen, and it is remembered', async () => {
  const { user } = renderApp();
  await start(user);
  await user.click(screen.getByRole('button', { name: 'להשתיק צלילים' }));
  expect(screen.getByRole('button', { name: 'להפעיל צלילים' })).toBeTruthy();
  expect(localStorage.getItem('mivdak-d4-v1-mute')).toBe('1');
  await user.click(screen.getByRole('button', { name: 'יציאה מהתרגול' }));
  await waitFor(() => expect(q('.subs')).toBeTruthy());
  await user.click(screen.getByRole('button', { name: 'אני' }));
  expect(screen.getByRole('button', { name: 'כבויים' })).toHaveClass('on');
  await user.click(screen.getByRole('button', { name: 'פועלים' }));
  expect(localStorage.getItem('mivdak-d4-v1-mute')).toBe('0');
});

test('a perfect practice is celebrated: confetti, fanfare, points, a new badge, and "one more round" first', async () => {
  const { user } = renderApp();
  await start(user);
  await typeAnswer(user, '7');
  await user.click(nextBtn()!);
  await user.click(screen.getByRole('button', { name: '9' }));
  await user.click(nextBtn()!);

  expect(document.querySelectorAll('.stars')[0]).toHaveTextContent('★★★');
  expect(q('.confetti')).toBeTruthy();
  expect(playSound).toHaveBeenLastCalledWith('win');
  expect(q('.wins')).toHaveTextContent('2 נקודות');
  expect(q('.newbadge')).toHaveTextContent('תג חדש!');
  expect(q('.newbadge')).toHaveTextContent('התחלה');
  const buttons = qa('.actions button').map(b => b.textContent);
  expect(buttons[0]).toBe('סבב חדש');                                       // the main button keeps the kid playing
});

test('a weak result is gentle: no confetti, no fanfare', async () => {
  const { user } = renderApp();
  await start(user);
  await missThrice(user);
  await showSolution(user);
  await user.click(nextBtn()!);
  await solveTwin(user);                                                    // "your turn"
  for (const n of ['1', '2', '3']) await user.click(screen.getByRole('button', { name: n }));   // all wrong
  await showSolution(user);
  await user.click(nextBtn()!);
  await solveTwin(user);
  expect(q('.confetti')).toBeNull();
  expect(playSound).not.toHaveBeenCalledWith('win');
  expect(q('.result')).toHaveTextContent('לא נורא');
  expect(q('.grade')).toHaveTextContent('מתוך 2');                          // the twins are not counted
});

test('misses are gentle: the message changes, hints are a ladder the kid asks for, nothing is red', async () => {
  vi.mocked(questionsFor).mockReturnValue([{ ...num('חשבו: 19 × 7 = ?', 133, 'מפרקים את 19:<br><span class="eq">10 × 7 = 70</span><br>מחברים: <span class="eq">133</span>'), sub: 'place' }]);
  const { user } = renderApp();
  await start(user);

  await typeAnswer(user, '5');
  expect(await screen.findByText('לא בדיוק. נסו שוב!')).toBeTruthy();
  expect(q('.hintline')).toBeNull();                                          // a hint is asked for, never pushed
  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  await typeAnswer(user, '6');
  expect(await screen.findByText('עוד ניסיון, אתם יכולים!')).toBeTruthy();   // a different line
  expect(q('.hintline')).toBeNull();
  expect(screen.queryByRole('button', { name: 'בואו נראה איך פותרים' })).toBeNull();

  await user.click(screen.getByRole('button', { name: /רמז/ }));            // rung 1: a nudge
  expect(q('.hintline')).toHaveTextContent('קראו את השאלה');
  await user.click(screen.getByRole('button', { name: /עוד רמז/ }));         // rung 2: the first step
  expect(q('.hintline')).toHaveTextContent('מפרקים את 19:');
  await user.click(screen.getByRole('button', { name: /עוד רמז/ }));         // rung 3: two steps, never the answer
  expect(q('.hintline')).toHaveTextContent('10 × 7 = 70');
  expect(q('.hintline')).not.toHaveTextContent('133');
  expect(screen.queryByRole('button', { name: /רמז/ })).toBeNull();           // the ladder ends
  expect(q('.fb.try')).toBeTruthy();
  expect(q('.fb.bad')).toBeNull();
  expect(q('.fb .mark')).not.toHaveTextContent('✗');

  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  await typeAnswer(user, '7');                                                // the third miss unlocks the solution
  await user.click(await screen.findByRole('button', { name: 'בואו נראה איך פותרים' }));
  expect(q('.fb.try')).toHaveTextContent('הפתרון:');                           // the solution is also a calm box
  expect(q('.fb.try .mark')).not.toHaveTextContent('✗');
});

test('a hint that would give the answer away is never shown', async () => {
  vi.mocked(questionsFor).mockReturnValue([{ ...num('ערך הספרה 3 ב-32,769?', 30000, 'הספרה 3 במקום עשרות האלפים, ערכה <span class="eq">30,000</span>.'), sub: 'place' }]);
  const { user } = renderApp();
  await start(user);
  await typeAnswer(user, '1');
  await user.click(await screen.findByRole('button', { name: /רמז/ }));
  for (let i = 0; i < 2; i++) { await user.click(screen.getByRole('button', { name: /עוד רמז/ })); expect(q('.hintline')).not.toHaveTextContent('30,000'); }
});

test('after a shown solution comes a "your turn" twin: praise only, never counted, no solution button', async () => {
  const { user } = renderApp();
  await start(user);
  await missThrice(user);
  await showSolution(user);
  expect(q('.yourturn')).toHaveTextContent('עכשיו תנסו אחד דומה');
  expect(screen.getByRole('button', { name: 'עכשיו אתם! ←' })).toBeTruthy();
  await user.click(nextBtn()!);

  expect(twinOf).toHaveBeenCalledTimes(1);
  expect(q('.top .cnt')).toHaveTextContent('עכשיו אתם!');                    // no "2 מתוך 3": the count stays at 2
  expect(qa('.prog i')).toHaveLength(2);
  expect(q('.qhead.twin')).toBeTruthy();
  for (const v of ['1', '2', '3']) { await typeAnswer(user, v); await waitFor(() => expect(q('.numrow input')).toHaveValue('')); }
  expect(screen.queryByRole('button', { name: /בואו נראה איך פותרים|הראו לי/ })).toBeNull();   // a twin never gives the answer away
  expect(screen.getByRole('button', { name: /רמז|עוד רמז/ })).toBeTruthy();            // but hints are still there

  vi.mocked(playSound).mockClear();
  await typeAnswer(user, '4');
  expect(await screen.findByText(/הצלחתם לבד/)).toBeTruthy();
  expect(playSound).toHaveBeenCalledWith('correct');
  expect(q('.plus')).toBeNull();                                              // no points
  expect(q('.score')).toHaveTextContent('★ 0');
  expect(stats().a.place).toMatchObject({ t: 1, c: 0 });                      // only the original question was recorded
  await user.click(nextBtn()!);                                                // back to the real questions: number 2 of 2
  expect(q('.top .cnt')).toHaveTextContent('2 מתוך 2');
});

test('twins are capped at three per practice', async () => {
  const many = Array.from({ length: 5 }, (_, i) => ({ ...num(`${i + 10} + 1`, i + 11, 'x'), sub: 'place' }));
  vi.mocked(questionsFor).mockReturnValue(many);
  const { user } = renderApp();
  await start(user);
  for (let n = 0; n < 5; n++) {
    await missThrice(user);
    await showSolution(user);
    await user.click(nextBtn()!);
    if (q('.qhead.twin')) await solveTwin(user);
  }
  expect(twinOf).toHaveBeenCalledTimes(3);
  expect(q('.grade')).toHaveTextContent('מתוך 5');
}, 60_000);   // every miss waits out the 650 ms red flash
