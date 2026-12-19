import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CURATED_INTERVIEW_QUESTIONS, TECH_SKILLS } from '../dist/index.js';

const curatedCount = Object.keys(CURATED_INTERVIEW_QUESTIONS).length;

test('all 160 skills carry structured interviewQuestions and resumeSignals', () => {
  assert.equal(TECH_SKILLS.length, 160);
  assert.ok(curatedCount >= 40, `expected >= 40 curated skills, got ${curatedCount}`);

  const questionsJson = JSON.parse(
    readFileSync(new URL('../dist/interview-questions.json', import.meta.url), 'utf8'),
  );
  const signalsJson = JSON.parse(
    readFileSync(new URL('../dist/resume-signals.json', import.meta.url), 'utf8'),
  );

  const globalIds = new Set();
  for (const skill of TECH_SKILLS) {
    assert.ok(skill.interviewQuestions?.length >= 4, `${skill.id} needs >= 4 interviewQuestions`);
    if (Object.hasOwn(CURATED_INTERVIEW_QUESTIONS, skill.id)) {
      assert.equal(skill.interviewQuestions.length, 6, `${skill.id} curated needs 6 questions`);
      assert.ok(
        skill.interviewQuestions.every((q) => q.source === 'curated'),
        `${skill.id} curated source`,
      );
    }
    for (const q of skill.interviewQuestions) {
      assert.ok(!globalIds.has(q.id), `duplicate global question id ${q.id}`);
      globalIds.add(q.id);
      assert.ok(q.conciseAnswer.length > 20, `${q.id} conciseAnswer too short`);
      assert.ok(q.deepAnswer.length > 40, `${q.id} deepAnswer too short`);
      assert.ok(q.keyPoints.length >= 2, `${q.id} keyPoints too short`);
      assert.ok(q.redFlags.length >= 1, `${q.id} missing redFlags`);
    }

    assert.ok(skill.resumeSignals, `${skill.id} missing resumeSignals`);
    assert.equal(skill.resumeSignals.expertiseLevels.length, 3, `${skill.id} expertise levels`);
    assert.ok(skill.resumeSignals.strongBulletPatterns.length >= 2, `${skill.id} strong bullets`);
    assert.ok(skill.resumeSignals.weakBulletFlags.length >= 2, `${skill.id} weak flags`);
    assert.ok(skill.resumeSignals.atsAliases.length >= 1, `${skill.id} atsAliases`);

    assert.deepEqual(questionsJson[skill.id], JSON.parse(JSON.stringify(skill.interviewQuestions)));
    assert.deepEqual(signalsJson[skill.id], JSON.parse(JSON.stringify(skill.resumeSignals)));
  }
});

test('common shorthand aliases resolve for terraform and github-actions', () => {
  const tf = TECH_SKILLS.find((s) => s.id === 'terraform');
  const gha = TECH_SKILLS.find((s) => s.id === 'github-actions');
  assert.ok(tf?.aliases?.includes('tf'));
  assert.ok(gha?.aliases?.includes('gh actions'));
});
