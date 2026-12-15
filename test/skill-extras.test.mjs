import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TECH_SKILLS } from '../dist/index.js';

test('reader extras match the complete catalog without loading article bodies', () => {
  const extras = JSON.parse(readFileSync(new URL('../dist/skill-extras.json', import.meta.url), 'utf8'));
  assert.equal(Object.keys(extras).length, TECH_SKILLS.length);
  for (const { id, scaleProfile, incidentPlaybooks, courseLinks } of TECH_SKILLS) {
    assert.deepEqual(extras[id], JSON.parse(JSON.stringify({ scaleProfile, incidentPlaybooks, courseLinks })), id);
  }
});
