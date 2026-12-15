import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TECH_SKILLS } from '../dist/index.js';
import { TECH_CATEGORIES as MOBILE_CATEGORIES, TECH_SKILLS as MOBILE_SKILLS } from '../dist/mobile.js';

const VALID_MOBILE_KINDS = new Set(['language', 'framework', 'database', 'tool', 'concept', 'cloud']);

test('mobile offline catalog mirrors every authored entry cleanly with intact relations', () => {
  assert.equal(MOBILE_CATEGORIES[0].id, 'all');
  const categoryIds = new Set(MOBILE_CATEGORIES.map((c) => c.id));
  for (const required of ['language', 'frontend', 'backend', 'database', 'devops', 'ai-ml', 'concept']) {
    assert.ok(categoryIds.has(required), `missing core mobile category ${required}`);
  }

  assert.equal(MOBILE_SKILLS.length, TECH_SKILLS.length);
  const mobileIds = new Set(MOBILE_SKILLS.map((s) => s.id));
  const counts = new Map([...categoryIds].filter((id) => id !== 'all').map((id) => [id, 0]));

  for (const skill of MOBILE_SKILLS) {
    assert.ok(categoryIds.has(skill.categoryId) && skill.categoryId !== 'all', `${skill.id} invalid mobile category ${skill.categoryId}`);
    assert.ok(VALID_MOBILE_KINDS.has(skill.kind), `${skill.id} invalid mobile kind ${skill.kind}`);
    assert.ok(skill.relatedIds.length >= 3, `${skill.id} mobile relatedIds < 3`);
    for (const relId of skill.relatedIds) {
      assert.ok(mobileIds.has(relId) && relId !== skill.id, `${skill.id} broken mobile relatedId ${relId}`);
    }
    assert.ok((skill.productionChecklist?.length ?? 0) >= 3, `${skill.id} missing mobile productionChecklist`);
    assert.ok((skill.usageExamples?.length ?? 0) >= 2, `${skill.id} missing mobile usageExamples`);
    counts.set(skill.categoryId, (counts.get(skill.categoryId) ?? 0) + 1);
  }

  for (const [cid, count] of counts.entries()) {
    assert.ok(count > 0, `mobile category ${cid} has zero skills`);
  }

  const byId = new Map(MOBILE_SKILLS.map((s) => [s.id, s]));
  assert.equal(byId.get('typescript')?.categoryId, 'language');
  assert.equal(byId.get('react')?.categoryId, 'frontend');
  assert.equal(byId.get('nodejs')?.categoryId, 'backend');
  assert.equal(byId.get('postgresql')?.categoryId, 'database');
  assert.equal(byId.get('kafka')?.categoryId, 'data');
  assert.equal(byId.get('aws')?.categoryId, 'cloud');
  assert.equal(byId.get('kubernetes')?.categoryId, 'devops');
  assert.equal(byId.get('auth-oauth')?.categoryId, 'security');
  assert.equal(byId.get('pytorch')?.categoryId, 'ai-ml');
  assert.equal(byId.get('jest')?.categoryId, 'testing');
  assert.equal(byId.get('system-design')?.categoryId, 'concept');

  const compiled = JSON.parse(readFileSync(new URL('../dist/mobile.json', import.meta.url), 'utf8'));
  assert.equal(compiled.categories.length, MOBILE_CATEGORIES.length);
  assert.equal(compiled.skills.length, MOBILE_SKILLS.length);
});
