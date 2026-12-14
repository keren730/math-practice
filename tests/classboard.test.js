import test from 'node:test';
import assert from 'node:assert/strict';
import { dkey } from '../js/model/stats.js';
import { CLASS_RE, normClass, inviteFrom, inviteUrl, weekStartOf, weekKeyOf, weekPts, memberDoc, rankBoard, tierOf } from '../js/model/classboard.js';

test('week starts on Sunday and weekPts sums only that week', () => {
  const wed = new Date(2026, 10, 25);                     // Wed 25 Nov 2026
  assert.equal(dkey(weekStartOf(wed)), '2026-11-22');     // Sunday
  assert.equal(weekKeyOf(new Date(2026, 10, 22)), '2026-11-22');
  assert.equal(weekKeyOf(new Date(2026, 10, 28)), '2026-11-22'); // Saturday
  assert.equal(weekKeyOf(new Date(2026, 10, 29)), '2026-11-29'); // next Sunday
  const st = { pts: { '2026-11-21': 50, '2026-11-22': 3, '2026-11-25': 4, '2026-11-28': 2, '2026-11-29': 9 } };
  assert.equal(weekPts(st, wed), 9);                      // 3 + 4 + 2, not the neighbours
  assert.equal(weekPts({}, wed), 0);
});

test('memberDoc shares only a nickname and numbers, within the rules limits', () => {
  const now = new Date(2026, 10, 25, 12);
  const st = { name: '  נועה  ', a: { place: { c: 8, t: 10, r: '1111111100' } }, log: [], days: { '2026-11-25': 10 }, pts: { '2026-11-25': 8 }, cls: 'abcd2345', mid: 'secretmemberidsecretmemberid' };
  const d = memberDoc(st, now);
  assert.deepEqual(Object.keys(d).sort(), ['a', 'k', 'n', 's', 't', 'u', 'w']);
  assert.equal(d.n, 'נועה');
  assert.equal(d.w, 8);
  assert.equal(d.a, 80);
  assert.equal(d.t, 10);
  assert.equal(d.k, '2026-11-22');
  assert.ok(!JSON.stringify(d).includes('secretmemberid') && !JSON.stringify(d).includes('abcd2345'));
  assert.equal(memberDoc({ a: {}, days: {} }, now).n, 'חבר');   // never an empty nickname
  assert.ok(memberDoc({ name: 'x'.repeat(50), a: {}, days: {} }, now).n.length <= 16);
});

test('rankBoard sorts by this week only, then accuracy', () => {
  const wk = '2026-11-22';
  const ranked = rankBoard([
    { id: 'a', n: 'דנה', w: 10, a: 90, k: wk },
    { id: 'b', n: 'איתי', w: 10, a: 95, k: wk },
    { id: 'c', n: 'גיא', w: 99, a: 99, k: '2026-11-15' },   // last week's points do not count
    { id: 'd', n: 'מיה', w: 30, a: 70, k: wk },
  ], wk);
  assert.deepEqual(ranked.map(m => m.id), ['d', 'b', 'a', 'c']);
  assert.equal(ranked[3].w, 0);
});

test('tierOf gives playful ranks with progress to the next one', () => {
  assert.equal(tierOf(0).name, 'ניצוץ');
  assert.equal(tierOf(14).name, 'ניצוץ');
  assert.equal(tierOf(15).name, 'להבה');
  assert.equal(tierOf(40).name, 'כוכב');
  assert.equal(tierOf(80).name, 'מטאור');
  assert.equal(tierOf(150).name, 'גלקסיה');
  const t = tierOf(25);                                   // halfway להבה -> כוכב
  assert.equal(t.next, 'כוכב'); assert.equal(t.need, 15); assert.equal(t.pct, 40);
  assert.equal(tierOf(1000).next, null);
});

test('class codes: 4-20 Hebrew letters, Latin letters or digits', () => {
  for (const ok of ['abcd2345', 'ד2נבו', 'כיתה4', 'ab12', 'a'.repeat(20), 'ךםןףץ12']) assert.ok(CLASS_RE.test(ok), ok);
  for (const bad of ['abc', 'a'.repeat(21), 'ab cd', 'ab-cd', 'ab/cd', 'ab.cd', '', 'ABCD', 'דנה!!']) assert.ok(!CLASS_RE.test(bad), JSON.stringify(bad));
});

test('normClass makes typed and pasted codes comparable', () => {
  assert.equal(normClass(' ד 2 נבו '), 'ד2נבו');
  assert.equal(normClass('ABCD-2345'), 'abcd2345');
  assert.equal(normClass('a/b\\c<d>'), 'abcd');
  assert.equal(normClass(null), '');
  assert.ok(CLASS_RE.test(normClass('78ff-S4UJ')));
});

test('invite links carry the class code, including Hebrew codes', () => {
  assert.equal(inviteUrl('https://x.test/app/', 'ד2נבו'), 'https://x.test/app/?class=%D7%932%D7%A0%D7%91%D7%95');
  assert.equal(inviteFrom('?class=%D7%932%D7%A0%D7%91%D7%95'), 'ד2נבו');   // round trip
  assert.equal(inviteFrom('?family=abc&class=ABCD-2345'), 'abcd2345');     // normalised
  assert.equal(inviteFrom('?class=ab'), '');                               // too short -> ignored
  assert.equal(inviteFrom('?class=%3Cscript%3E'), 'script');               // markup characters stripped
  assert.equal(inviteFrom(''), '');
  for (const c of ['ד2נבו', 'abcd2345', 'כיתה4']) assert.equal(inviteFrom(inviteUrl('', c)), c);
});
