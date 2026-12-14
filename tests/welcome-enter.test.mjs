// Pressing Enter in the name box starts the app, like the button does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp, wait } from './helpers/load-app.mjs';

test('Enter on the welcome screen behaves like the start button', async () => {
  const { window, $, click } = await loadApp();
  const press = key => $('#nm').dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  press('Enter');                                   // empty name: refused, stays on the welcome screen
  await wait(30);
  assert.ok($('.welcome') && $('#nm').classList.contains('shake'));

  $('#nm').value = 'נועה';
  press('a');                                       // other keys do nothing
  assert.ok($('.welcome'));
  press('Enter');
  await wait(30);
  assert.match($('.hi').textContent, /שלום נועה!/);
  click($('[data-act="tab:menu"]'));
});
