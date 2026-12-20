import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { ensurePluginSdkBuilt, prepareLinearBits, resolveLinearBitsRoot } from '../scripts/prepare-linear-bits.mjs';

const [source] = JSON.parse(readFileSync(new URL('../scripts/source-revisions.json', import.meta.url)));

function fixture(t) {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), 'linear-encyclopedia-test-')));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = join(parent, 'encyclopedia');
  mkdirSync(root);
  return root;
}

function put(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

function hostFixture(root, host = join(root, 'host checkout')) {
  for (const file of source.required) put(join(host, file), file.endsWith('.json') ? '{}' : '');
  return host;
}

test('leaves an incomplete source checkout in place without fetching', (t) => {
  const root = fixture(t);
  const local = join(root, source.path, 'notes.md');
  put(local, 'work in progress');
  assert.throws(() => resolveLinearBitsRoot(root, { PATH: root }), /Incomplete LinearBits checkout/);
  assert.equal(readFileSync(local, 'utf8'), 'work in progress');
});

test('refuses to replace an existing package directory with a link', (t) => {
  const root = fixture(t);
  const host = hostFixture(root);
  const file = join(root, 'node_modules/@linear-anim/runtime/local.ts');
  put(file, 'local edits');
  assert.throws(() => prepareLinearBits(root, { LINEAR_BITS_ROOT: host }), /existing package/);
  assert.equal(readFileSync(file, 'utf8'), 'local edits');
});

test('never writes stub-typed output into a developer checkout', (t) => {
  const root = fixture(t);
  const host = hostFixture(root);
  assert.throws(() => prepareLinearBits(root, { LINEAR_BITS_ROOT: host }), /missing or stale .*build:workspaces/);
  assert.equal(existsSync(join(host, 'packages/sdk/dist')), false);
});

test('asks a developer checkout to rebuild output older than its sources', (t) => {
  const root = fixture(t);
  const host = hostFixture(root);
  const outputs = [
    'anim-runtime/dist/core/types.js', 'anim-runtime/dist/core/types.d.ts',
    'sdk/dist/plugin/index.js', 'sdk/dist/plugin/index.d.ts',
  ].map((name) => join(host, 'packages', name));
  const future = new Date(Date.now() + 60_000);
  for (const file of outputs) {
    put(file, '');
    utimesSync(file, future, future);
  }
  assert.equal(prepareLinearBits(root, { LINEAR_BITS_ROOT: host }), host);
  const later = new Date(Date.now() + 120_000);
  utimesSync(join(host, 'packages/sdk/src/plugin/index.ts'), later, later);
  assert.throws(() => prepareLinearBits(root, { LINEAR_BITS_ROOT: host }), /stale \(@linearbits\/sdk\)/);
});

for (const fail of [false, true]) {
  test(`keeps developer tsconfigs and removes isolated compiler inputs on ${fail ? 'failure' : 'success'}`, (t) => {
    const root = fixture(t);
    const host = hostFixture(root, join(root, source.path));
    const originals = [
      'anim-runtime/tsconfig.runtime-stubs.d.ts', 'anim-runtime/tsconfig.runtime-types.json',
      'sdk/tsconfig.plugin-stubs.d.ts', 'sdk/tsconfig.plugin-build.json',
    ].map((name) => join(host, 'packages', name));
    for (const file of originals) put(file, 'developer settings');
    put(join(root, 'node_modules/typescript/bin/tsc'), `
      const fs = require('node:fs');
      const path = require('node:path');
      const file = process.argv[3];
      const project = path.dirname(file);
      const config = JSON.parse(fs.readFileSync(file));
      const stub = fs.readFileSync(path.resolve(project, config.include[0]), 'utf8');
      fs.writeFileSync('compiler-record.json', JSON.stringify({ project, config, stub }));
      if (${fail} && path.basename(process.cwd()) === 'sdk') process.exitCode = 1;
    `);
    const prepare = () => ensurePluginSdkBuilt(host, root);
    if (fail) assert.throws(prepare, /Command failed/);
    else prepare();
    for (const file of originals) assert.equal(readFileSync(file, 'utf8'), 'developer settings');
    for (const [name, input] of [['anim-runtime', 'src/core/types.ts'], ['sdk', 'src/plugin/**/*.ts']]) {
      const dir = join(host, 'packages', name);
      const { project, config, stub } = JSON.parse(readFileSync(join(dir, 'compiler-record.json')));
      assert.ok(!project.startsWith(host));
      assert.ok(!existsSync(project));
      assert.match(stub, /declare module 'react'/);
      assert.equal(config.include[1], join(dir, input));
      assert.equal(config.compilerOptions.rootDir, join(dir, 'src'));
      assert.equal(config.compilerOptions.outDir, join(dir, 'dist'));
      if (input.includes('plugin')) {
        assert.equal(config.compilerOptions.strict, true);
        assert.equal(config.compilerOptions.exactOptionalPropertyTypes, true);
        assert.equal(config.compilerOptions.noUncheckedIndexedAccess, true);
        assert.deepEqual(config.compilerOptions.paths['@linear-anim/runtime/core/types'], [
          join(dir, '../anim-runtime/dist/core/types.d.ts'),
        ]);
        assert.match(stub, /declare module '@linear-anim\/runtime\/board'/);
      } else {
        assert.match(stub, /ComponentType/);
      }
    }
  });
}

test('rejects a corrupted SDK bundle before importing its objects', (t) => {
  const root = fixture(t);
  const bundle = join(root, 'corrupt.bundle');
  put(bundle, 'not the pinned bundle');
  assert.throws(() => resolveLinearBitsRoot(root, { LINEARBITS_SOURCE_BUNDLE: bundle }), /checksum/);
  assert.equal(existsSync(join(root, source.path)), false);
});
