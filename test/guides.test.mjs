import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TECH_SKILLS } from '../dist/index.js';
import { GUIDE_ENTRY_IDS, guideQuestionId, loadTechGuide } from '../dist/guides/index.js';
import { rich } from '../scripts/pages/guidePage.mjs';

const summaries = JSON.parse(readFileSync(new URL('../dist/guides.json', import.meta.url), 'utf8'));
const preview = new URL('../preview/', import.meta.url);
const read = (path) => readFileSync(new URL(path, preview), 'utf8');

test('every guide belongs to an entry and matches its summary', async () => {
  const entryIds = new Set(TECH_SKILLS.map((skill) => skill.id));
  assert.deepEqual(Object.keys(summaries).sort(), [...GUIDE_ENTRY_IDS].sort());
  for (const id of GUIDE_ENTRY_IDS) {
    assert.ok(entryIds.has(id), id);
    const guide = await loadTechGuide(id);
    assert.equal(guide.entryId, id);
    assert.deepEqual(summaries[id].concepts, guide.concepts.map((concept) => ({
      id: concept.id,
      title: concept.title,
      level: concept.level,
      checkIds: concept.checks.map((check) => check.id),
    })));
  }
  assert.equal(await loadTechGuide('not-an-entry'), null);
  assert.equal(await loadTechGuide('toString'), null);
});

test('guide questions never share an ID with each other or with entry questions', async () => {
  const seen = new Set(TECH_SKILLS.flatMap((skill) => skill.interviewQuestions.map((question) => question.id)));
  for (const id of GUIDE_ENTRY_IDS) {
    for (const concept of (await loadTechGuide(id)).concepts) {
      for (const check of concept.checks) {
        const questionId = guideQuestionId(id, check.id);
        assert.ok(!seen.has(questionId), questionId);
        seen.add(questionId);
      }
    }
  }
});

test('each guide has a page with every concept, question and working link', async () => {
  const index = read('guides/index.html');
  for (const id of GUIDE_ENTRY_IDS) {
    const guide = await loadTechGuide(id);
    const html = read(`guides/${id}.html`);
    for (const concept of guide.concepts) {
      assert.ok(html.includes(`<section id="${concept.id}"`), `${id}: ${concept.id}`);
      assert.ok(html.includes(`href="#${concept.id}"`), `${id}: ${concept.id}`);
    }
    const questions = guide.concepts.reduce((sum, concept) => sum + concept.checks.length, 0);
    assert.equal([...html.matchAll(/<details><summary>/g)].length, questions, id);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, value]) => value);
    assert.equal(new Set(ids).size, ids.length, `${id} repeats an element ID`);
    for (const [, target] of html.matchAll(/\b(?:href|src)="([^":#]+)"/g)) {
      assert.ok(existsSync(new URL(target, new URL(`guides/${id}.html`, preview))), `${id}: ${target}`);
    }
    assert.ok(index.includes(`href="${id}.html"`), id);
    assert.ok(read(`entries/${id}.html`).includes(`href="../guides/${id}.html"`), id);
  }
  const plain = TECH_SKILLS.find((skill) => !GUIDE_ENTRY_IDS.includes(skill.id));
  assert.ok(!read(`entries/${plain.id}.html`).includes('../guides/'));
  assert.ok(read('sitemap.xml').includes('/guides/react.html'));
  assert.ok(read('llms.txt').includes('/guides/react.html'));
});

test('guide text keeps code and bold and escapes everything else', () => {
  assert.equal(
    rich('Use **`<b>` tags** & `a **b**`'),
    'Use <strong><code>&lt;b&gt;</code> tags</strong> &amp; <code>a **b**</code>',
  );
});
