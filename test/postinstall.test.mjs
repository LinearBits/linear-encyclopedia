import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);

test('postinstall runs on every platform, without shell syntax', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
  assert.equal(scripts.postinstall, 'node scripts/postinstall.mjs');
});

test('postinstall skips preparation on request', () => {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('scripts/postinstall.mjs', root))], {
    encoding: 'utf8',
    env: { ...process.env, LINEARBITS_SKIP_PREPARE_SOURCES: '1' },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
});
