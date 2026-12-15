// End-to-end UI test: drives the real app the way a kid would.
import { expect, test, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { renderApp, stats } from '../test/render';

// Real questions, but a "your turn" twin always asks 2 + 2, so the test knows its answer.
vi.mock('../questions/session', async orig => {
  const real = await orig<typeof import('../questions/session')>();
  const { num } = await import('../questions/make');
  return { ...real, twinOf: () => ({ ...num('2 + 2 = ?', 4, 'ארבע'), sub: 'muldiv', twin: true }) };
});

const answeredTotal = () => Object.values(stats().a as Record<string, { t: number }>).reduce((n, x) => n + x.t, 0);
const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const qa = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const nextBtn = () => screen.queryByRole('button', { name: /השאלה הבאה|לסיום|עכשיו אתם/ });

test('a kid can start, practise a full set, and resume', async () => {
  const { user, container } = renderApp();
  const input = () => q('.numrow input') as HTMLInputElement;
  const solveTwin = async () => {                    // after a shown solution comes a "your turn" question
    if (!q('.qhead.twin')) return;
    expect(q('.top .cnt')).toHaveTextContent('עכשיו אתם!');
    await user.type(input(), '4');
    await user.click(screen.getByRole('button', { name: 'בדיקה' }));
    expect(q('.fb')).toHaveTextContent('הצלחתם לבד');
    await user.click(nextBtn()!);
  };

  // ---- welcome screen: a name is required ----
  expect(q('.welcome')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await waitFor(() => expect(q('#nm')).toHaveClass('shake'));
  expect(q('.welcome')).toBeTruthy();

  // ---- name + challenge level -> home ----
  await user.type(q('#nm')!, '  דנה  ');
  await user.click(screen.getByRole('button', { name: /אתגר/ }));
  expect(q('.lvc.on b')).toHaveTextContent('אתגר');
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  expect(q('.hi')).toHaveTextContent('שלום דנה!');
  expect(qa('.tile')).toHaveLength(4);
  expect(q('.mockbtn')).toBeTruthy();
  expect(qa('.nav button').map(b => b.textContent!.trim())).toEqual(['תרגול', 'התקדמות', 'הכיתה', 'אני']);
  expect(stats().name).toBe('דנה');
  expect(localStorage.getItem('mivdak-d4-v1-lv')).toBe('2');

  // ---- tabs ----
  await user.click(screen.getByRole('button', { name: 'התקדמות' }));
  expect(qa('.prow')).toHaveLength(11);
  await user.click(screen.getByRole('button', { name: 'אני' }));
  expect(q('#nm2')).toHaveValue('דנה');
  await user.click(screen.getByRole('button', { name: 'הכיתה' }));
  expect(q('#cc')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'יצירת כיתה חדשה' })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'תרגול' }));

  // ---- a full practice: topic -> subtopic -> 12 questions ----
  await user.click(screen.getByText('פעולות חשבון').closest('button')!);
  expect(q('.subs')).toBeTruthy();
  await user.click(screen.getByText('כפל, חילוק וסדר פעולות').closest('button')!);
  expect(q('.top .cnt')).toHaveTextContent('1 מתוך 12');
  expect(qa('.prog i')).toHaveLength(12);

  for (let n = 1; n <= 12; n++) {
    expect(q('.top .cnt')).toHaveTextContent(`${n} מתוך 12`);
    if (qa('.opt').length) {                         // multiple choice: tap options until one is right
      for (const b of qa('.opt')) { if (nextBtn()) break; await user.click(b); }
    } else {                                         // number: three wrong tries, then ask to see how to solve it
      for (const v of ['-1', '-2', '-3']) {
        await user.type(input(), v);
        await user.click(screen.getByRole('button', { name: 'בדיקה' }));
        expect(nextBtn()).toBeNull();                // a wrong number does not finish the question
        await waitFor(() => expect(input()).toHaveValue(''));
      }
      await user.click(await screen.findByRole('button', { name: 'בואו נראה איך פותרים' }));
    }
    expect(nextBtn()).toBeTruthy();
    await user.click(nextBtn()!);
    await solveTwin();
  }

  // ---- results ----
  expect(q('.grade')).toBeTruthy();
  expect(q('.result h1')).toHaveTextContent('דנה, סיימתם!');
  expect(q('.grade')).toHaveTextContent('מתוך 12');
  expect(answeredTotal()).toBe(12);                  // every question is counted exactly once
  expect(stats().log).toHaveLength(1);
  expect(stats().log[0].n).toBe(12);
  expect(localStorage.getItem('mivdak-d4-v1-run')).toBeNull();

  // ---- leave a practice half way, then resume it ----
  await user.click(screen.getByRole('button', { name: 'לתפריט' }));
  await user.click(screen.getByText('גיאומטריה').closest('button')!);
  await user.click(screen.getByText('שטח והיקף').closest('button')!);
  for (let n = 0; n < 2; n++) {
    for (const b of qa('.opt')) { if (nextBtn()) break; await user.click(b); }
    if (!nextBtn()) {
      for (const v of ['-1', '-2', '-3']) {
        await user.type(input(), v);
        await user.click(screen.getByRole('button', { name: 'בדיקה' }));
        await waitFor(() => expect(input()).toHaveValue(''));
      }
      await user.click(screen.getByRole('button', { name: 'בואו נראה איך פותרים' }));
    }
    await user.click(nextBtn()!);
    await solveTwin();
  }
  expect(q('.top .cnt')).toHaveTextContent('3 מתוך 12');
  await user.click(screen.getByRole('button', { name: 'יציאה מהתרגול' }));
  await waitFor(() => expect(q('.subs')).toBeTruthy());     // closing a quiz goes back to the topic page
  await user.click(screen.getByRole('button', { name: 'תרגול' }));
  expect(q('.resume')).toHaveTextContent('שאלה 3 מתוך 12');
  await user.click(screen.getByRole('button', { name: 'להמשיך' }));
  expect(q('.top .cnt')).toHaveTextContent('3 מתוך 12');
  expect(container).toBeTruthy();
}, 90_000);   // typed answers wait out the 650 ms red flash twice, so a full set takes a while

test('Enter in the name box starts the app, like the button does', async () => {
  const { user } = renderApp();
  await user.type(q('#nm')!, '{Enter}');             // empty name: refused
  await waitFor(() => expect(q('#nm')).toHaveClass('shake'));
  expect(q('.welcome')).toBeTruthy();
  await user.type(q('#nm')!, 'נועה{Enter}');
  expect(q('.hi')).toHaveTextContent('שלום נועה!');
});

test('the name and level can be changed, and progress can be reset', async () => {
  const { user } = renderApp();
  await user.type(q('#nm')!, 'דנה');
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await user.click(screen.getByRole('button', { name: 'אני' }));
  await user.clear(q('#nm2')!);
  await user.type(q('#nm2')!, 'מיה');
  await user.click(screen.getByRole('button', { name: /שמירה/ }));
  expect(screen.getByRole('button', { name: /נשמר/ })).toBeTruthy();
  expect(stats().name).toBe('מיה');
  await user.click(within(q('.seg')!).getByRole('button', { name: 'אתגר' }));
  expect(stats().lv).toBe(2);

  vi.spyOn(window, 'confirm').mockReturnValue(true);
  localStorage.setItem('mivdak-d4-v1', '{"x":90}');
  await user.click(screen.getByRole('button', { name: 'איפוס ההתקדמות' }));
  expect(JSON.parse(localStorage.getItem('mivdak-d4-v1') || '{}')).toEqual({});   // best scores are gone
  expect(stats().name).toBe('מיה');                  // the name and level are kept
});
