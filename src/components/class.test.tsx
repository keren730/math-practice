// The class board end to end, with an in-memory fake instead of Firestore.
import { beforeEach, expect, test, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { setCloudDriver } from '../cloud';
import { fakeCloud } from '../test/fakeCloud';
import { renderApp } from '../test/render';

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const qa = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const code = 'ד2נבו';

let cloud: ReturnType<typeof fakeCloud>;
beforeEach(() => { cloud = fakeCloud(); setCloudDriver(cloud.driver); vi.spyOn(window, 'confirm').mockReturnValue(true); });

test('an invite link joins a class, others appear live, and leaving removes the entry', async () => {
  const { user } = renderApp(`/?class=${encodeURIComponent(code)}`);

  // the welcome screen shows the invitation; starting joins the class
  expect(q('.invitecard .code')).toHaveTextContent(code);
  await user.type(q('#nm')!, 'קרן');
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await waitFor(() => expect(q('#board')).toBeTruthy());
  expect(location.search).toBe('');                  // the invite is no longer in the address
  expect(cloud.members(code)).toHaveLength(1);
  const mine = cloud.members(code)[0];
  expect(Object.keys(mine).filter(k => k !== 'id').sort()).toEqual(['a', 'k', 'n', 's', 't', 'u', 'w']);   // only a nickname and numbers
  expect(await screen.findByText(/לבד בכיתה/)).toBeTruthy();

  // a classmate joins from another device: the board updates by itself
  await cloud.driver.put(code, 'b'.repeat(24), { n: 'איתי', w: 7, a: 80, s: 2, t: 10, k: '2000-01-02', u: 1 });
  await waitFor(() => expect(qa('.pcol .nick').length + qa('.brow .nm').length).toBe(2));
  expect(qa('.pcol .nick').some(n => n.textContent === 'קרן')).toBe(true);

  // leaving removes only my entry, and the refusals work
  await user.click(screen.getByRole('button', { name: 'עזיבת הכיתה' }));
  await waitFor(() => expect(q('#cc')).toBeTruthy());
  expect(cloud.members(code)).toHaveLength(1);
  await user.type(q('#cc')!, code);
  await user.click(screen.getByRole('button', { name: 'יצירת כיתה חדשה' }));
  expect(await screen.findByText(/כבר קיימת כיתה/)).toBeTruthy();
  await user.clear(q('#cc')!);
  await user.type(q('#cc')!, 'אב');
  await user.click(screen.getByRole('button', { name: 'יצירת כיתה חדשה' }));
  expect(await screen.findByText(/הקוד הוא 4 עד 20 אותיות וספרות$/)).toBeTruthy();

  // joining with a code typed with spaces works
  await user.clear(q('#cc')!);
  await user.type(q('#cc')!, ' ד 2 נבו ');
  await user.click(screen.getByRole('button', { name: 'הצטרפות' }));
  await waitFor(() => expect(q('#board')).toBeTruthy());
  expect(cloud.members(code)).toHaveLength(2);
});

test('joining needs a nickname and an existing class', async () => {
  const { user } = renderApp();
  await user.type(q('#nm')!, 'דנה');
  await user.click(screen.getByRole('button', { name: 'יאללה, מתחילים!' }));
  await user.click(screen.getByRole('button', { name: 'הכיתה' }));
  await user.clear(q('#cn')!);
  await user.type(q('#cc')!, code);
  await user.click(screen.getByRole('button', { name: 'הצטרפות' }));
  expect(await screen.findByText('איך נקרא לכם בלוח? כתבו כינוי')).toBeTruthy();
  await user.type(q('#cn')!, 'דנה');
  await user.click(screen.getByRole('button', { name: 'הצטרפות' }));
  expect(await screen.findByText('לא מצאנו כיתה עם הקוד הזה')).toBeTruthy();
});
