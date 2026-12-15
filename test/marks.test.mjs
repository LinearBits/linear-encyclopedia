import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TECH_SKILLS } from '../dist/index.js';
import { TECH_SKILL_MARKS } from '../dist/marks.js';

test('every published topic has a unique, safe, bespoke vector SVG mark without text fallbacks', () => {
  const skillIds = new Set(TECH_SKILLS.map((s) => s.id));
  const markIds = Object.keys(TECH_SKILL_MARKS);

  assert.equal(markIds.length, TECH_SKILLS.length);
  for (const id of skillIds) {
    const mark = TECH_SKILL_MARKS[id];
    assert.ok(mark, `missing mark for ${id}`);
    assert.match(mark.color, /^#[0-9A-Fa-f]{6}$/, `${id} invalid hex color ${mark.color}`);
    assert.ok(mark.paths.trim().length > 10, `${id} mark SVG path too empty`);
    assert.doesNotMatch(mark.paths, /<text\b|<script\b|<style\b|<foreignObject\b|\bon[a-z]+=|javascript:/i, `${id} mark contains forbidden markup`);
  }
  for (const id of markIds) {
    assert.ok(skillIds.has(id), `orphan mark ${id} not in catalog`);
  }

  assert.notEqual(TECH_SKILL_MARKS.aws.color, TECH_SKILL_MARKS.gcp.color);
  assert.notEqual(TECH_SKILL_MARKS.gcp.color, TECH_SKILL_MARKS.azure.color);
  assert.notEqual(TECH_SKILL_MARKS.typescript.color, TECH_SKILL_MARKS.javascript.color);
  assert.notEqual(TECH_SKILL_MARKS.python.color, TECH_SKILL_MARKS.go.color);
});
