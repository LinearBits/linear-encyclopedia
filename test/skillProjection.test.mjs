import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeSkill, searchSkill, toolSkill } from '../scripts/skillProjection.mjs';

test('skill exports preserve raw browser values and keep the search projection compact', () => {
  const skill = {
    id: ' a ', aliases: [' ', 'Node '], usageExamples: [{ code: 'private to full catalog' }],
    scaleProfile: { opsComplexity: 'medium', maturity: 'stable' },
    incidentPlaybooks: [{ rootCause: 'host' }],
  };
  const full = normalizeSkill(skill, 5);
  assert.equal(full.sortOrder, 5);
  assert.equal(full.kind, 'skill');
  assert.deepEqual(full.aliases, ['Node']);
  const tool = toolSkill(skill);
  assert.equal(tool.kind, undefined);
  assert.equal(tool.id, skill.id);
  assert.deepEqual(tool.incidentPlaybooks, skill.incidentPlaybooks);
  assert.equal('usageExamples' in tool, false);
  const search = searchSkill(skill);
  assert.deepEqual(Object.keys(search), ['id', 'name', 'kind', 'aliases', 'summary', 'scaleProfile']);
  assert.deepEqual(search.scaleProfile, { opsComplexity: 'medium' });
});
