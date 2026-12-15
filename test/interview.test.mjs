import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TECH_SKILLS } from '../dist/index.js';
import { INTERVIEW_DRILLS } from '../dist/interview/index.js';

test('every published topic has an authored interview scenario and answer guidance', () => {
  assert.deepEqual(Object.keys(INTERVIEW_DRILLS).sort(), TECH_SKILLS.map((skill) => skill.id).sort());
  for (const skill of TECH_SKILLS) {
    const [prompt, notes] = INTERVIEW_DRILLS[skill.id];
    assert.deepEqual(skill.interviewAngles[0], { prompt, notes }, skill.id);
    assert.match(notes, /Follow-up:/, skill.id);
    assert.equal(new Set(skill.interviewAngles.map((angle) => angle.prompt)).size, skill.interviewAngles.length, skill.id);
    assert.match(skill.interviewAngles.at(-1).notes, /Do not invent metrics/, skill.id);
  }
});
