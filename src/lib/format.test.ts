import { test } from 'vitest';
import assert from 'node:assert/strict';
import { cleanName } from './format';

test('cleanName trims, collapses spaces and limits length', () => {
  assert.equal(cleanName('  נועה   כהן '), 'נועה כהן');
  assert.equal(cleanName('x'.repeat(40)).length, 16);
  assert.equal(cleanName('   '), '');
  assert.equal(cleanName(null), '');
});
