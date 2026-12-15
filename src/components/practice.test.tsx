// The rules of a practice: retry until correct, one point for a first-try success, a miss counts once.
import { beforeEach, expect, test, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderApp, stats } from '../test/render';
import { num, mc } from '../questions/make';

vi.mock('../questions/session', async orig => {
  const real = await orig<typeof import('../questions/session')>();
  return { ...real, questionsFor: vi.fn() };
});
import { questionsFor } from '../questions/session';

vi.mock('../lib/sound', async orig => ({ ...(await orig<typeof import('../lib/sound')>()), playSound: vi.fn() }));
import { playSound } from '../lib/sound';

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const qa = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const nextBtn = () => screen.queryByRole('button', { name: /השאלה הבאה|לסיום/ });

beforeEach(() => {
  vi.mocked(playSound).mockClear();
  const a = { ...num('3 + 4 = ?', 7, 'שבע'), sub: 'place' };
  const b = { ...mc('איזה גדול?', '9', ['1', '2', '3'], 'תשעה', { fixed: true }), sub: 'place' };
  vi.mocked(questionsFor).mockReturnValue([a, b]);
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

test('a wrong answer can be retried until right; only the first try scores', async () => {
  const { user } = renderApp();
  await start(user);

  await typeAnswer(user, '5');                       // wrong
  expect(await screen.findByText('לא בדיוק. נסו שוב!')).toBeTruthy();
  expect(nextBtn()).toBeNull();
  expect(screen.queryByRole('button', { name: 'הראו לי את הפתרון' })).toBeNull();   // help only after two misses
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

test('the solution can be shown after two misses and the answer is not scored', async () => {
  const { user } = renderApp();
  await start(user);
  for (const v of ['1', '2']) {
    await typeAnswer(user, v);
    await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  }
  await user.click(await screen.findByRole('button', { name: 'הראו לי את הפתרון' }));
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
  for (const v of ['1', '2']) { await typeAnswer(user, v); await waitFor(() => expect(q('.numrow input')).toHaveValue('')); }
  vi.mocked(playSound).mockClear();
  await user.click(await screen.findByRole('button', { name: 'הראו לי את הפתרון' }));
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
  for (const v of ['1', '2']) { await typeAnswer(user, v); await waitFor(() => expect(q('.numrow input')).toHaveValue('')); }
  await user.click(await screen.findByRole('button', { name: 'הראו לי את הפתרון' }));
  await user.click(nextBtn()!);
  await user.click(screen.getByRole('button', { name: '1' }));              // wrong
  await user.click(screen.getByRole('button', { name: '2' }));              // wrong
  await user.click(await screen.findByRole('button', { name: 'הראו לי את הפתרון' }));
  await user.click(nextBtn()!);
  expect(q('.confetti')).toBeNull();
  expect(playSound).not.toHaveBeenCalledWith('win');
  expect(q('.result')).toHaveTextContent('לא נורא');
});

test('misses are gentle: the message changes, a hint comes after the second miss, nothing is red', async () => {
  vi.mocked(questionsFor).mockReturnValue([{ ...num('חשבו: 19 × 7 = ?', 133, 'מפרקים את 19:<br><span class="eq">10 × 7 = 70</span><br>מחברים: <span class="eq">133</span>'), sub: 'place' }]);
  const { user } = renderApp();
  await start(user);

  await typeAnswer(user, '5');
  expect(await screen.findByText('לא בדיוק. נסו שוב!')).toBeTruthy();
  expect(q('.hintline')).toBeNull();                                          // no hint yet
  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));

  await typeAnswer(user, '6');
  expect(await screen.findByText('עוד ניסיון, אתם יכולים!')).toBeTruthy();   // a different line
  expect(q('.hintline')).toHaveTextContent('רמז: מפרקים את 19:');             // the first step, not the answer
  expect(q('.hintline')).not.toHaveTextContent('133');
  expect(q('.fb.try')).toBeTruthy();
  expect(q('.fb.bad')).toBeNull();
  expect(q('.fb .mark')).not.toHaveTextContent('✗');

  await user.click(await screen.findByRole('button', { name: 'הראו לי את הפתרון' }));
  expect(q('.fb.try')).toHaveTextContent('הפתרון:');                           // the solution is also a calm box
  expect(q('.fb.try .mark')).not.toHaveTextContent('✗');
});

test('a hint that would give the answer away is replaced by a nudge', async () => {
  vi.mocked(questionsFor).mockReturnValue([{ ...num('ערך הספרה 3 ב-32,769?', 30000, 'הספרה 3 במקום עשרות האלפים, ערכה <span class="eq">30,000</span>.'), sub: 'place' }]);
  const { user } = renderApp();
  await start(user);
  await typeAnswer(user, '1');
  await waitFor(() => expect(q('.numrow input')).toHaveValue(''));
  await typeAnswer(user, '2');
  await screen.findByRole('button', { name: 'הראו לי את הפתרון' });
  expect(q('.hintline')).toBeTruthy();
  expect(q('.hintline')).not.toHaveTextContent('30,000');
});
