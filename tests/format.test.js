import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, cleanName } from '../js/lib/format.js';

test('esc neutralises HTML in a typed name', () => {
  assert.equal(esc('<img src=x onerror=alert(1)>"&\''), '&lt;img src=x onerror=alert(1)&gt;&quot;&amp;&#39;');
});

test('cleanName trims, collapses spaces and limits length', () => {
  assert.equal(cleanName('  נועה   כהן '), 'נועה כהן');
  assert.equal(cleanName('x'.repeat(40)).length, 16);
  assert.equal(cleanName('   '), '');
  assert.equal(cleanName(null), '');
});
