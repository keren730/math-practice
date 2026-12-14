// index.html carries content hashes of every JS/CSS file (cache busting). Fails if you forgot `npm run stamp`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('index.html stamps are up to date', () => {
  const r = spawnSync(process.execPath, ['tools/stamp.js', '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
