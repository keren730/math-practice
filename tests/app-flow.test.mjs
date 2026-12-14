// End-to-end UI test: drives the real app the way a kid would.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp, wait } from './helpers/load-app.mjs';

const stats = w => JSON.parse(w.localStorage.getItem('mivdak-d4-v1-stats') || '{"a":{}}');
const answeredTotal = w => Object.values(stats(w).a).reduce((n, x) => n + x.t, 0);

test('a kid can start, practise a full set, and resume', async () => {
  const { window, $, $$, click } = await loadApp();

  // ---- welcome screen: a name is required ----
  assert.ok($('.welcome'), 'welcome screen shows first');
  $('#nm').value = '';
  click($('.go'));
  await wait(50);
  assert.ok($('.welcome') && $('#nm').classList.contains('shake'), 'empty name is refused');

  // ---- name + challenge level -> home ----
  $('#nm').value = '  דנה  ';
  click($('[data-act="lv:2"]'));
  assert.equal($('.lvc.on b').textContent, 'אתגר');
  click($('.go'));
  await wait(50);
  assert.match($('.hi').textContent, /שלום דנה!/);
  assert.equal($$('.tile').length, 4, 'four topic tiles');
  assert.ok($('.mockbtn'), 'full test button');
  assert.deepEqual($$('.nav button').map(b => b.textContent.trim()), ['תרגול', 'התקדמות', 'הכיתה', 'אני']);
  assert.equal(stats(window).name, 'דנה');
  assert.equal(window.localStorage.getItem('mivdak-d4-v1-lv'), '2');

  // ---- tabs ----
  click($('[data-act="tab:progress"]'));
  assert.equal($$('.prow').length, 11, 'one progress row per subtopic');
  click($('[data-act="tab:me"]'));
  assert.equal($('#nm2').value, 'דנה');
  click($('[data-act="tab:class"]'));
  assert.ok($('#cc') && $('[data-act="createclass"]'), 'class tab offers to join or create a class');
  click($('[data-act="tab:menu"]'));

  // ---- a full practice: topic -> subtopic -> 12 questions ----
  click($('[data-act="topic:ar"]'));
  assert.ok($('.subs'), 'topic page lists subtopics');
  click($('[data-act="sub:muldiv"]'));
  assert.equal($('.top .cnt').textContent, '1 מתוך 12');
  assert.equal($$('.prog i').length, 12);

  for (let q = 1; q <= 12; q++) {
    assert.equal($('.top .cnt').textContent, `${q} מתוך 12`);
    if ($$('.opt').length) {                       // multiple choice: tap options until one is right
      for (const b of $$('.opt')) { if ($('#nx')) break; click(b); }
    } else {                                       // number: two wrong tries, then ask for the solution
      $('#in').value = '-1'; click($('#chk'));
      assert.ok(!$('#nx'), 'a wrong number does not finish the question');
      $('#in').value = '-2'; click($('#chk'));
      assert.ok($('#showsol'), 'help appears after two misses');
      click($('#showsol'));
    }
    assert.ok($('#nx'), `question ${q} can be completed`);
    click($('#nx'));
    await wait(10);
  }

  // ---- results ----
  assert.ok($('.grade'), 'results screen');
  assert.match($('.result h1').textContent, /דנה, סיימתם!/);
  assert.match($('.grade').textContent, /מתוך 12/);
  assert.equal(answeredTotal(window), 12, 'every question is counted exactly once');
  assert.equal(stats(window).log.length, 1);
  assert.equal(stats(window).log[0].n, 12);
  assert.equal(window.localStorage.getItem('mivdak-d4-v1-run'), null, 'finished practice is not resumable');

  // ---- leave a practice half way, then resume it ----
  click($('#hm'));
  click($('[data-act="topic:geo"]'));
  click($('[data-act="sub:area"]'));
  for (let q = 0; q < 2; q++) {
    for (const b of $$('.opt')) { if ($('#nx')) break; click(b); }
    if (!$('#nx')) { $('#in').value = '-1'; click($('#chk')); $('#in').value = '-2'; click($('#chk')); click($('#showsol')); }
    click($('#nx'));
  }
  assert.equal($('.top .cnt').textContent, '3 מתוך 12');
  click($('#exit'));
  await wait(400);                                   // closing a quiz goes back to the topic page
  assert.ok($('.subs'), 'back from the quiz lands on the topic page');
  click($('[data-act="tab:menu"]'));
  assert.ok($('.resume'), 'unfinished practice is offered on the home screen');
  assert.match($('.resume').textContent, /שאלה 3 מתוך 12/);
  click($('[data-act="resume"]'));
  assert.equal($('.top .cnt').textContent, '3 מתוך 12');
});
