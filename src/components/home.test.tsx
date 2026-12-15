// The Home screen: today's panel (streak, points, goal, recommended practice) and the badges.
import { expect, test } from 'vitest';
import { screen, within } from '@testing-library/react';
import { dkey } from '../model/stats';
import { renderApp } from '../test/render';

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const day = (back: number) => { const d = new Date(); d.setDate(d.getDate() - back); return dkey(d); };

function seed(extra: object = {}) {
  localStorage.setItem('mivdak-d4-v1-stats', JSON.stringify({
    name: 'דנה', log: [], pts: { [day(0)]: 7 }, days: { [day(0)]: 5, [day(1)]: 8, [day(2)]: 4 },
    a: { muldiv: { c: 3, t: 10, r: '0001000100' } },          // 20%: weak
    ...extra,
  }));
}
async function openHome(user: ReturnType<typeof renderApp>['user']) {
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
}

test('Home shows the streak, points, rank and the goal for today', async () => {
  seed();
  const { user } = renderApp();
  await openHome(user);
  const today = within(q('.today')!);
  expect(today.getByText('3')).toBeTruthy();                       // a 3-day streak
  expect(today.getByText('ימים ברצף')).toBeTruthy();
  expect(today.getByText('7')).toBeTruthy();                       // weekly points
  expect(today.getByText('ניצוץ')).toBeTruthy();                   // rank at 7 points
  expect(today.getByText('היום: 5 מתוך 12 שאלות')).toBeTruthy();
});

test('the big button starts the weakest subtopic', async () => {
  seed();
  const { user } = renderApp();
  await openHome(user);
  expect(within(q('.todaybtn')!).getByText('כדאי לחזק')).toBeTruthy();
  await user.click(q('.todaybtn')!);
  expect(q('.top .cnt')).toHaveTextContent('1 מתוך 12');
  expect(q('.qhead')).toHaveTextContent('כפל, חילוק וסדר פעולות');
});

test('a brand new kid is pointed to a new subtopic and has no badges yet', async () => {
  localStorage.setItem('mivdak-d4-v1-stats', JSON.stringify({ name: 'נועה', a: {} }));
  const { user } = renderApp();
  await openHome(user);
  expect(within(q('.todaybtn')!).getByText('נושא חדש')).toBeTruthy();
  expect(within(q('.today')!).getByText('התחילו רצף!')).toBeTruthy();
  expect(q('.badges h3')).toHaveTextContent('0 מתוך 7');
});

test('earned badges are shown in colour and the rest say how to get them', async () => {
  seed();                                                           // a 3-day streak earns "three days" on load
  const { user } = renderApp();
  await openHome(user);
  expect(q('.badges h3')).toHaveTextContent('1 מתוך 7');
  const earned = [...document.querySelectorAll('.badge.on')];
  expect(earned).toHaveLength(1);
  expect(earned[0]).toHaveTextContent('שלושה ימים');
  expect(screen.getByText('לתרגל 7 ימים ברצף')).toBeTruthy();       // a locked badge shows what to do
  expect(JSON.parse(localStorage.getItem('mivdak-d4-v1-stats')!).badges).toEqual(['streak3']);   // and it is kept
});

test('the resume banner counts real questions only, not "your turn" twins', async () => {
  seed();
  const mk = (t: string, twin = false) => ({ type: 'num', q: t, answer: 1, explain: 'e', unit: '', svg: '', sub: 'muldiv', ...(twin ? { twin: true } : {}) });
  const qs = [mk('a'), mk('b'), mk('t', true), mk('c'), ...Array.from({ length: 9 }, (_, i) => mk('r' + i))];   // 12 real + 1 twin
  localStorage.setItem('mivdak-d4-v1-run', JSON.stringify({ title: 'כפל', id: 'muldiv', exact: false, qs, i: 2, ans: false, score: 1, wrong: [], ts: Date.now() }));
  const { user } = renderApp();
  await openHome(user);
  expect(q('.resume')).toHaveTextContent('שאלה 2 מתוך 12');      // on the twin: still question 2 of 12
});
