import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  SKILL_COURSE_BRIDGES,
  TECH_SKILL_CATEGORIES,
  TECH_SKILLS,
  synthesizeFlashcards,
} from '../dist/index.js';
import { TECH_COMPARISONS, getComparisonById, getComparisonsForSkill } from '../dist/comparisons.js';
import { REFERENCE_STACKS, getStackById, getStacksForSkill } from '../dist/stacks.js';
import { CAREER_ROADMAPS, getRoadmapById, getRoadmapsForSkill } from '../dist/roadmaps.js';

const rootDir = fileURLToPath(new URL('..', import.meta.url));
const previewUrl = new URL('../preview/', import.meta.url);
const cliPath = fileURLToPath(new URL('../scripts/cli.mjs', import.meta.url));

const NEW_FRONTIER_IDS = [
  'valkey', 'memcached', 'cockroachdb', 'ebpf', 'wasm',
  'envoy', 'nats', 'drizzle-orm', 'pydantic', 'vllm',
  'ray', 'passkeys-webauthn', 'flink', 'bun', 'zig',
  'open-policy-agent', 'k6', 'expo', 'parquet', 'crdts',
];

test('decision and readiness commands reject a mistyped skill instead of presenting partial results', () => {
  for (const args of [
    ['compare', 'postgresql', 'valkey', 'unknown-db'],
    ['adr', 'postgresql', 'valkey,unknown-db'],
    ['audit', 'postgresql,unknown-db'],
  ]) {
    const result = spawnSync(process.execPath, [cliPath, ...args], { cwd: rootDir, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /Unknown skill IDs: unknown-db/);
  }
});

test('catalog expands to 160 entries with scale profiles, incident playbooks, and course bridges', () => {
  assert.equal(TECH_SKILL_CATEGORIES.length, 15);
  assert.equal(TECH_SKILLS.length, 160);

  const ids = new Set(TECH_SKILLS.map((s) => s.id));
  for (const id of NEW_FRONTIER_IDS) {
    assert.ok(ids.has(id), `expected frontier skill ${id}`);
  }

  for (const skill of TECH_SKILLS) {
    assert.ok(skill.scaleProfile, `${skill.id} missing scaleProfile`);
    assert.ok(
      ['sub-ms', 'low-ms', 'tens-ms', 'batch-seconds', 'compile-time'].includes(skill.scaleProfile.latencyTier),
      `${skill.id} invalid latencyTier`,
    );
    assert.ok(
      ['low', 'moderate', 'high'].includes(skill.scaleProfile.opsComplexity),
      `${skill.id} invalid opsComplexity`,
    );
    assert.ok(
      ['gentle', 'moderate', 'steep'].includes(skill.scaleProfile.learningCurve),
      `${skill.id} invalid learningCurve`,
    );
    assert.ok(
      ['foundational', 'mainstream', 'emerging'].includes(skill.scaleProfile.maturity),
      `${skill.id} invalid maturity`,
    );
    assert.ok(skill.scaleProfile.bestForWorkload.length >= 15, `${skill.id} bestForWorkload too short`);

    assert.ok((skill.incidentPlaybooks?.length ?? 0) >= 2, `${skill.id} needs >=2 incidentPlaybooks`);
    for (const pb of skill.incidentPlaybooks) {
      assert.ok(pb.symptom.length >= 15, `${skill.id} playbook symptom too short`);
      assert.ok(pb.rootCause.length >= 15, `${skill.id} playbook rootCause too short`);
      assert.ok(pb.mitigation.length >= 15, `${skill.id} playbook mitigation too short`);
    }
  }

  for (const coreBridgeId of ['go', 'python', 'java', 'postgresql', 'system-design', 'caching', 'big-o']) {
    const bridges = SKILL_COURSE_BRIDGES[coreBridgeId];
    assert.ok(bridges && bridges.length >= 1, `missing course bridge for ${coreBridgeId}`);
    for (const b of bridges) {
      assert.match(b.path, /^\/learn\/map\/[a-z0-9-]+$/);
    }
  }

  const catalogJson = JSON.parse(readFileSync(new URL('../dist/catalog.json', import.meta.url), 'utf8'));
  assert.equal(catalogJson.skills.length, 160);
  assert.ok(catalogJson.skills.every((s) => s.scaleProfile && s.incidentPlaybooks.length >= 2));
});

test('comparisons, reference stacks, career roadmaps, and flashcards satisfy schema and referential invariants', () => {
  const validIds = new Set(TECH_SKILLS.map((s) => s.id));

  assert.ok(TECH_COMPARISONS.length >= 15, `expected >=15 comparisons, got ${TECH_COMPARISONS.length}`);
  for (const comp of TECH_COMPARISONS) {
    assert.equal(getComparisonById(comp.id)?.title, comp.title);
    assert.ok(comp.skillIds.length >= 2);
    for (const sid of comp.skillIds) assert.ok(validIds.has(sid), `comparison ${comp.id} invalid skill ${sid}`);
    assert.ok(comp.dimensions.length >= 2);
    assert.ok(comp.winnersByConstraint.length >= 2);
    assert.ok(comp.migrationTriggers.length >= 1);
  }
  assert.ok(getComparisonsForSkill('postgresql').length >= 2);

  assert.ok(REFERENCE_STACKS.length >= 8, `expected >=8 stacks, got ${REFERENCE_STACKS.length}`);
  for (const stack of REFERENCE_STACKS) {
    assert.equal(getStackById(stack.id)?.title, stack.title);
    assert.ok(stack.layers.length >= 3);
    assert.ok(stack.skillIds.length >= 6);
    for (const sid of stack.skillIds) assert.ok(validIds.has(sid), `stack ${stack.id} invalid skill ${sid}`);
    assert.ok(stack.keyTradeoffs.length >= 1);
    assert.ok(stack.failureDrills.length >= 2);
  }
  assert.ok(getStacksForSkill('opentelemetry').length >= 3);

  assert.equal(CAREER_ROADMAPS.length, 6);
  for (const rm of CAREER_ROADMAPS) {
    assert.equal(getRoadmapById(rm.id)?.title, rm.title);
    assert.equal(rm.stages.length, 4);
    for (const sid of rm.skillIds) assert.ok(validIds.has(sid), `roadmap ${rm.id} invalid skill ${sid}`);
  }
  assert.ok(getRoadmapsForSkill('kubernetes').length >= 2);

  const flashcardsFile = JSON.parse(readFileSync(new URL('../dist/flashcards.json', import.meta.url), 'utf8'));
  const synthesized = synthesizeFlashcards(TECH_SKILLS);
  assert.equal(flashcardsFile.total, synthesized.length);
  assert.ok(flashcardsFile.cards.length >= 500);
  const cardIds = new Set(flashcardsFile.cards.map((c) => c.id));
  assert.equal(cardIds.size, flashcardsFile.cards.length);
});

test('all 10 new interactive preview pages, catalog-data bundle, JSON-LD, themes, and print styles are intact', () => {
  const newPages = [
    'compare.html',
    'graph.html',
    'stacks.html',
    'roadmaps.html',
    'adr.html',
    'audit.html',
    'interview.html',
    'flashcards.html',
    'glossary.html',
    'snippets.html',
  ];

  for (const rel of newPages) {
    const pageUrl = new URL(rel, previewUrl);
    assert.ok(existsSync(pageUrl), `missing preview page ${rel}`);
    const html = readFileSync(pageUrl, 'utf8');
    assert.match(html, /catalog-data\.js/);
    assert.match(html, /tools\.js/);
    assert.match(html, /id="theme-select"/);
    assert.match(html, /name="color-scheme" content="light dark"/);
    assert.match(html, /getItem\('lb_enc_v1_theme'\)[\s\S]*<link rel="stylesheet"/);
    assert.match(html, /id="cmdk-trigger"/);
    for (const [, target] of html.matchAll(/\b(?:href|src)="([^":]+)"/g)) {
      assert.doesNotMatch(target, /\?/, `${rel} must not use query string in static target ${target}`);
      assert.ok(existsSync(new URL(target, pageUrl)), `${rel} points to missing ${target}`);
    }
  }

  const sampleEntry = readFileSync(new URL('entries/valkey.html', previewUrl), 'utf8');
  assert.match(sampleEntry, /application\/ld\+json/);
  assert.match(sampleEntry, /"@type":"DefinedTerm"/);
  assert.match(sampleEntry, /<h2>Incident playbooks<\/h2>/);
  assert.match(sampleEntry, /<h2>Scale &amp; operational envelope<\/h2>/);
  assert.match(sampleEntry, /data-entry-notes="valkey"/);

  const css = readFileSync(new URL('style.css', previewUrl), 'utf8');
  assert.match(css, /@media print/);
  assert.match(css, /data-theme='blueprint'/);

  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.version, '1.3.1');
  for (const expKey of ['.', './marks', './comparisons', './stacks', './roadmaps', './course-links', './catalog.json', './mobile.json', './flashcards.json']) {
    assert.ok(pkg.exports[expKey], `missing package.json export ${expKey}`);
  }
});

test('CLI supports stats, search, entry, compare, adr, stacks, roadmaps, anki, markdown, and audit', () => {
  const runCli = (args) =>
    execFileSync(process.execPath, [cliPath, ...args], { cwd: rootDir, encoding: 'utf8' });

  const statsJson = JSON.parse(runCli(['stats', '--json']));
  assert.equal(statsJson.skills, 160);
  assert.equal(statsJson.categories, 15);
  assert.ok(statsJson.flashcards >= 500);

  const searchOut = runCli(['search', 'pagedattention']);
  assert.match(searchOut, /vllm/);

  const entryOut = runCli(['entry', 'ebpf']);
  assert.match(entryOut, /# eBPF/);
  assert.match(entryOut, /## Incident Playbooks/);
  assert.doesNotMatch(entryOut, /## Learn it in a course/);

  const linkedEntryOut = runCli(['entry', 'go']);
  assert.match(linkedEntryOut, /## Learn it in a course/);
  assert.match(linkedEntryOut, /\/learn\/studio\?item=go-tiny-waitgroup-fan-in/);

  const cmpOut = runCli(['compare', 'redis', 'valkey', 'memcached']);
  assert.match(cmpOut, /Winner by Constraint/);

  const stacksOut = runCli(['stacks']);
  assert.match(stacksOut, /production-rag-llm-inference/);

  const roadmapOut = runCli(['roadmaps', 'backend-distributed-systems']);
  assert.match(roadmapOut, /Capstone:/);

  const stackAuditOut = runCli(['audit', 'postgresql,valkey']);
  assert.match(stackAuditOut, /Pre-Launch Readiness Audit/);

  const fullAuditOut = runCli(['audit']);
  assert.match(fullAuditOut, /Audit passed: 100% green/);

  const tmp = mkdtempSync(join(tmpdir(), 'lb-enc-cli-'));
  try {
    const adrFile = join(tmp, 'adr.md');
    runCli(['adr', 'cockroachdb', 'postgresql,dynamodb', '--out', adrFile]);
    assert.match(readFileSync(adrFile, 'utf8'), /# ADR: Adopt CockroachDB/);

    const ankiFile = join(tmp, 'deck.tsv');
    runCli(['anki', '--out', ankiFile]);
    const tsvLines = readFileSync(ankiFile, 'utf8').trim().split('\n');
    assert.ok(tsvLines.length >= 500);

    const mdFile = join(tmp, 'zig.md');
    runCli(['markdown', 'zig', '--out', mdFile]);
    assert.match(readFileSync(mdFile, 'utf8'), /# Zig/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
