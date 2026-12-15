import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TECH_SKILL_CATEGORIES, TECH_SKILLS } from '../dist/index.js';

const EXPECTED_CORE_IDS = [
  'typescript', 'python', 'go', 'rust', 'java', 'c',
  'react', 'nextjs', 'postgresql', 'redis', 'kafka', 'kubernetes', 'docker',
  'http-networking', 'tls-pki', 'web-security', 'secrets-management', 'openapi',
  'load-balancing', 'rate-limiting', 'consensus-raft', 'cdc', 'temporal',
  'iceberg', 'neo4j', 'tanstack-query', 'web-performance',
  'system-design', 'concurrency', 'caching', 'observability', 'microservices', 'big-o',
];

test('catalog meets scale, schema, richness, and connectivity invariants across all entries', () => {
  assert.equal(TECH_SKILL_CATEGORIES.length, 15);
  assert.ok(TECH_SKILLS.length >= 140, `Expected >=140 skills, got ${TECH_SKILLS.length}`);

  const ids = new Set(TECH_SKILLS.map((s) => s.id));
  assert.equal(ids.size, TECH_SKILLS.length, 'skill ids must be unique');
  for (const requiredId of EXPECTED_CORE_IDS) {
    assert.ok(ids.has(requiredId), `missing required skill ${requiredId}`);
  }

  const categoryIds = new Set(TECH_SKILL_CATEGORIES.map((c) => c.id));
  const lexiconKeys = new Set();
  const inbound = new Map(TECH_SKILLS.map((s) => [s.id, 0]));

  for (const skill of TECH_SKILLS) {
    assert.ok(skill.name.trim().length > 0, skill.id);
    assert.ok(skill.lexiconName?.trim().length > 0, `${skill.id} missing lexiconName`);
    const lexKey = skill.lexiconName.trim().toLowerCase();
    assert.ok(!lexiconKeys.has(lexKey), `duplicate lexiconName "${skill.lexiconName}" on ${skill.id}`);
    lexiconKeys.add(lexKey);

    assert.ok(skill.summary.trim().length >= 20, `${skill.id} summary too short`);
    assert.ok((skill.description?.trim().length ?? 0) >= 40, `${skill.id} description too short`);
    assert.ok(skill.categoryIds.length >= 1, `${skill.id} must have a category`);
    for (const cid of skill.categoryIds) {
      assert.ok(categoryIds.has(cid), `${skill.id} unknown category ${cid}`);
    }

    assert.ok((skill.aliases?.length ?? 0) >= 1, `${skill.id} needs >=1 alias`);
    assert.ok((skill.whenToUse?.length ?? 0) >= 2, `${skill.id} needs >=2 whenToUse`);
    assert.ok((skill.whenNot?.length ?? 0) >= 2, `${skill.id} needs >=2 whenNot`);
    assert.ok((skill.pitfalls?.length ?? 0) >= 3, `${skill.id} needs >=3 pitfalls`);
    assert.ok((skill.reviewPoints?.length ?? 0) >= 3, `${skill.id} needs >=3 reviewPoints`);
    assert.ok((skill.interviewAngles?.length ?? 0) >= 3, `${skill.id} needs >=3 interviewAngles`);
    assert.ok((skill.cheatSheet?.length ?? 0) >= 4, `${skill.id} needs >=4 cheatSheet`);
    assert.ok((skill.productionChecklist?.length ?? 0) >= 3, `${skill.id} needs >=3 productionChecklist`);
    assert.ok((skill.usageExamples?.length ?? 0) >= 2, `${skill.id} needs >=2 usageExamples`);

    for (const ex of skill.usageExamples) {
      assert.ok(ex.title.trim().length > 0, `${skill.id} example missing title`);
      assert.ok(ex.lang?.trim().length > 0 && ex.lang === ex.lang.toLowerCase(), `${skill.id} invalid example lang ${ex.lang}`);
      assert.ok(ex.code?.trim().length > 0, `${skill.id} example "${ex.title}" missing code`);
      assert.ok(ex.note?.trim().length > 0, `${skill.id} example "${ex.title}" missing note`);
    }

    assert.match(skill.docsUrl ?? '', /^https:\/\/\S+$/, `${skill.id} invalid docsUrl ${skill.docsUrl}`);
    assert.ok((skill.related?.length ?? 0) >= 3, `${skill.id} needs >=3 related links`);

    const seenTargets = new Set();
    for (const rel of skill.related) {
      assert.ok(ids.has(rel.toId) && rel.toId !== skill.id, `${skill.id} bad related ${rel.toId}`);
      assert.ok(!seenTargets.has(rel.toId), `${skill.id} duplicate related ${rel.toId}`);
      seenTargets.add(rel.toId);
      inbound.set(rel.toId, (inbound.get(rel.toId) ?? 0) + 1);
    }
  }

  for (const [id, count] of inbound.entries()) {
    assert.ok(count >= 1, `orphan skill "${id}" has 0 inbound relations`);
  }

  const compiled = JSON.parse(readFileSync(new URL('../dist/catalog.json', import.meta.url), 'utf8'));
  assert.equal(compiled.categories.length, TECH_SKILL_CATEGORIES.length);
  assert.equal(compiled.skills.length, TECH_SKILLS.length);
  assert.ok(compiled.skills.every((s) => Array.isArray(s.productionChecklist) && s.productionChecklist.length >= 3));
});
