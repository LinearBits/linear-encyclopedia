import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function cli(...args) {
  return spawnSync(process.execPath, ['scripts/cli.mjs', ...args], { encoding: 'utf8' });
}

test('search honors equals syntax and combines terms across fields', () => {
  const result = cli('search', 'redis', '--limit=1');
  assert.equal(result.stdout.split('\n').filter((line) => line.startsWith('  -')).length, 1);
  assert.match(cli('search', 'Redis   sessions').stdout, /- redis /);
  assert.equal(JSON.parse(cli('--json', 'stats').stdout).skills, 160);
});

test('refuse ambiguous exports and audits before writing or reporting success', () => {
  for (const args of [
    ['audit', '--stack'], ['audit', 'go', '--stack', 'production-rag-llm-inference'],
    ['markdown'], ['markdown', '--all', 'go'], ['anki', '--out'],
    ['adr', 'redis', '--context', '  '], ['entry', 'go', 'java'],
    ['adr', 'no-such-entry'], ['no-such-command', '--json'], ['anki', '--out', tmpdir()],
    ['compare', '   ', '   '], ['compare', 'redis', '   '],
    ['stats', '--jsn'], ['stats', '--json', '--json'],
    ...['0', '-1', '1.5', 'NaN'].map((v) => ['search', 'go', '--limit=' + v]),
  ]) {
    const result = cli(...args);
    assert.equal(result.status, 1, args.join(' '));
    assert.doesNotMatch(result.stdout, /Audit passed|Exported/);
    assert.doesNotMatch(result.stderr, /\n\s+at /, args.join(' '));
  }
  assert.match(cli('no-such-command', '--json').stderr, /Unknown command "no-such-command"/);
  assert.match(cli('adr', 'no-such-entry').stderr, /Unknown skill IDs: no-such-entry/);
});

test('help is available from the command line and succeeds', () => {
  for (const args of [['--help'], ['-h'], ['help'], ['stats', '--help']]) {
    const result = cli(...args);
    assert.equal(result.status, 0, args.join(' '));
    for (const command of ['stats', 'search', 'entry', 'compare', 'adr', 'stacks', 'roadmaps', 'anki', 'markdown', 'audit']) {
      assert.match(result.stdout, new RegExp(`^  ${command}\\b`, 'm'));
    }
  }
});

test('an unknown ID points at the right one, and a cut-off search says so', () => {
  assert.match(cli('entry', 'postgres').stderr, /Did you mean postgresql/);
  assert.match(cli('compare', 'postgres', 'mysql').stderr, /Unknown skill IDs: postgres\. Did you mean postgresql/);
  for (const command of ['stacks', 'roadmaps', 'compare']) {
    const result = cli(command, 'no-such-id');
    assert.equal(result.status, 1, command);
    assert.match(result.stderr, /Available: [a-z0-9-]+, /, command);
  }
  assert.match(cli('search', 'a', '--limit', '2').stdout, /Showing 2 of \d+\. Add --limit \d+/);
  assert.match(cli('search', 'zzzzqq').stdout, /Try fewer or shorter words/);
  const list = cli('compare');
  assert.equal(list.status, 0);
  assert.match(list.stdout, /Curated comparisons \(\d+\)/);
});

test('new output directories and mixed-case stack names work', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'encyclopedia-output-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const args of [['anki'], ['adr', 'redis'], ['markdown', 'go']]) {
    const target = join(dir, args[0], 'output');
    assert.equal(cli(...args, '--out', target).status, 0);
    assert.ok(readFileSync(target).length);
  }
  assert.match(cli('audit', '--stack=Production-RAG-LLM-Inference').stdout, /Readiness Audit/);
});

test('CLI readiness checklists always start unchecked', () => {
  const result = cli('audit', 'postgresql,valkey');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /- \[ \] /);
  assert.doesNotMatch(result.stdout, /- \[x\] /i);
  assert.match(result.stdout, /Runbook/);
});
