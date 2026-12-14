// The class board end to end, with an in-memory fake instead of Firestore.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApp, wait } from './helpers/load-app.mjs';

function fakeCloud() {
  const store = new Map();                            // "classes/<code>/members/<id>" -> document data
  const subs = new Set();
  const list = p => [...store].filter(([k]) => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/'))
    .map(([k, v]) => ({ id: k.slice(p.length + 1), data: () => v }));
  const snap = p => { const docs = list(p); return { docs, empty: !docs.length }; };
  const notify = () => subs.forEach(f => f());
  return {
    store,
    driver: {
      db: {}, doc: (d, ...p) => p.join('/'), collection: (d, ...p) => p.join('/'), query: c => c, limit: () => 0,
      setDoc: async (r, data) => { store.set(r, data); notify(); },
      getDoc: async r => ({ exists: () => store.has(r), data: () => store.get(r) }),
      getDocs: async c => snap(c),
      deleteDoc: async r => { store.delete(r); notify(); },
      onSnapshot: (c, cb) => { const f = () => cb(snap(c)); subs.add(f); f(); return () => subs.delete(f); },
    },
  };
}

test('an invite link joins a class, others appear live, and leaving removes the entry', async () => {
  const code = 'ד2נבו';
  const { window, $, $$, click } = await loadApp({ url: `http://localhost/math-practice/?class=${encodeURIComponent(code)}` });
  const { setCloudDriver } = await import('../js/cloud.js');
  const cloud = fakeCloud();
  setCloudDriver(cloud.driver);

  // the welcome screen shows the invitation; starting joins the class
  assert.equal($('.invitecard .code').textContent, code);
  $('#nm').value = 'קרן';
  click($('.go'));
  await wait(60);
  assert.ok($('#board'), 'lands on the class board');
  assert.equal(window.location.search, '', 'the invite is no longer in the address');
  const members = () => [...cloud.store.keys()].filter(k => k.startsWith(`classes/${code}/members/`));
  assert.equal(members().length, 1);
  assert.deepEqual(Object.keys(cloud.store.get(members()[0])).sort(), ['a', 'k', 'n', 's', 't', 'u', 'w'], 'only a nickname and numbers are shared');
  assert.match($('.mystat .msg').textContent, /לבד בכיתה/);

  // a classmate joins from another device: the board updates by itself
  cloud.driver.setDoc(`classes/${code}/members/${'b'.repeat(24)}`, { n: 'איתי', w: 7, a: 80, s: 2, t: 10, k: '2000-01-02', u: 1 });
  await wait(30);
  assert.equal($$('.pcol .nick').length + $$('.brow .nm').length, 2);
  assert.ok($$('.pcol .nick').some(n => n.textContent === 'קרן'));

  // leaving removes only my entry, and the refusals work
  click($('[data-act="leaveclass"]'));
  await wait(60);
  assert.equal(members().length, 1, 'leaving removes only my entry');
  assert.ok($('#cc'), 'back to the join form');
  $('#cc').value = code;
  click($('[data-act="createclass"]'));
  await wait(40);
  assert.match($('#cerr').textContent, /כבר קיימת כיתה/);
  $('#cc').value = 'אב';
  click($('[data-act="createclass"]'));
  await wait(20);
  assert.match($('#cerr').textContent, /4 עד 20/);

  // joining with a code typed with spaces works
  $('#cc').value = ' ד 2 נבו ';
  click($('[data-act="joinclass"]'));
  await wait(60);
  assert.ok($('#board'));
  assert.equal(members().length, 2);
});
