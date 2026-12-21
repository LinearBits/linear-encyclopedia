/**
 * Validation and summaries for the study guides in `src/guides/`.
 *
 * `node scripts/guides.mjs <entry-id …>` checks guides straight from their source.
 * `npm run build` checks all of them.
 */
import { pathToFileURL } from 'node:url';

const LEVELS = ['core', 'production', 'staff'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WORDS_PER_MINUTE = 200;

const words = (text) => text.split(/\s+/).filter(Boolean).length;

function proseOf(guide) {
  return [
    guide.model,
    ...guide.concepts.flatMap((c) => [
      c.gist,
      ...c.body,
      c.trap,
      c.example?.note ?? '',
      ...(c.table?.rows.flat() ?? []),
    ]),
    ...guide.insights.flatMap((i) => [i.title, i.detail]),
  ];
}

export function guideMinutes(guide) {
  return Math.max(1, Math.round(proseOf(guide).reduce((sum, text) => sum + words(text), 0) / WORDS_PER_MINUTE));
}

export function summarizeGuide(guide) {
  return {
    reviewed: guide.reviewed,
    scope: guide.scope,
    minutes: guideMinutes(guide),
    concepts: guide.concepts.map(({ id, title, level, checks }) => ({
      id,
      title,
      level,
      checkIds: checks.map((check) => check.id),
    })),
  };
}

/** Every problem in one guide, as readable sentences. */
export function guideProblems(guide, { entryIds, takenQuestionIds, questionId }) {
  const problems = [];
  const expect = (ok, message) => {
    if (!ok) problems.push(`guide "${guide.entryId}": ${message}`);
  };
  const inline = (text, where) => {
    expect(typeof text === 'string' && text.trim() === text && text !== '', `${where} is empty or padded`);
    if (typeof text !== 'string') return;
    expect((text.match(/`/g)?.length ?? 0) % 2 === 0, `${where} has an unclosed backtick`);
    const prose = text.replace(/`[^`]*`/g, '');
    expect((prose.match(/\*\*/g)?.length ?? 0) % 2 === 0, `${where} has unclosed bold`);
    expect(!/\]\(|^#|^[-*] |<\/?[a-z]/i.test(prose), `${where} uses markup other than \`code\` and **bold**`);
  };

  expect(entryIds.has(guide.entryId), 'names an unknown entry');
  expect(/^20\d\d-(0[1-9]|1[0-2])$/.test(guide.reviewed), 'reviewed must be YYYY-MM');
  inline(guide.scope, 'scope');
  inline(guide.model, 'model');
  expect(guide.concepts.length >= 8 && guide.concepts.length <= 14, `has ${guide.concepts.length} concepts, not 8 to 14`);
  expect(guide.insights.length === 3, 'needs three insights');
  expect(guide.concepts.filter((c) => c.example).length >= 5, 'needs at least five worked examples');
  for (const level of LEVELS) {
    expect(guide.concepts.some((c) => c.level === level), `has no ${level} concept`);
  }

  const conceptIds = new Set();
  const checkIds = new Set();
  let rank = 0;
  for (const concept of guide.concepts) {
    const at = `concept "${concept.id}"`;
    expect(SLUG.test(concept.id) && !conceptIds.has(concept.id), `${at} needs a unique slug`);
    conceptIds.add(concept.id);
    const level = LEVELS.indexOf(concept.level);
    expect(level >= rank, `${at} (${concept.level}) comes after a harder concept`);
    rank = Math.max(rank, level);
    inline(concept.title, `${at} title`);
    inline(concept.gist, `${at} gist`);
    expect(concept.gist.length <= 220, `${at} gist is over 220 characters`);
    expect(concept.body.length >= 2 && concept.body.length <= 5, `${at} needs two to five paragraphs`);
    concept.body.forEach((text, i) => inline(text, `${at} paragraph ${i + 1}`));
    inline(concept.trap, `${at} trap`);
    if (concept.example) {
      const { title, lang, code, note } = concept.example;
      inline(title, `${at} example title`);
      inline(note, `${at} example note`);
      expect(lang === lang.toLowerCase() && lang !== '', `${at} example needs a lowercase lang`);
      expect(code.trim() !== '' && code === code.trimEnd(), `${at} example code is empty or padded`);
      expect(code.split('\n').length <= 32, `${at} example is over 32 lines`);
      expect(code.split('\n').every((line) => line.length <= 92), `${at} example has a line over 92 characters`);
    }
    if (concept.table) {
      const { columns, rows } = concept.table;
      expect(columns.length >= 2 && rows.length >= 2, `${at} table is too small`);
      expect(rows.every((row) => row.length === columns.length), `${at} table rows do not match its columns`);
      rows.flat().forEach((cell) => inline(cell, `${at} table cell`));
    }
    expect(concept.checks.length >= 1 && concept.checks.length <= 3, `${at} needs one to three checks`);
    for (const check of concept.checks) {
      const on = `check "${check.id}"`;
      expect(SLUG.test(check.id) && !checkIds.has(check.id), `${on} needs a unique slug`);
      checkIds.add(check.id);
      const id = questionId(guide.entryId, check.id);
      expect(!takenQuestionIds.has(id) && id.length <= 180, `${on} collides with another question`);
      takenQuestionIds.add(id);
      inline(check.question, `${on} question`);
      inline(check.answer, `${on} answer`);
      expect(words(check.answer) >= 15 && words(check.answer) <= 90, `${on} answer has ${words(check.answer)} words, not 15 to 90`);
      expect(check.points.length >= 2 && check.points.length <= 5, `${on} needs two to five points`);
      check.points.forEach((point) => inline(point, `${on} point`));
    }
  }
  expect(checkIds.size >= 14, `has ${checkIds.size} checks, not at least 14`);
  return problems;
}

async function main(ids) {
  const { TECH_SKILLS } = await import('../dist/index.js');
  const { guideQuestionId } = await import('../dist/guides/index.js');
  const entryIds = new Set(TECH_SKILLS.map((skill) => skill.id));
  const takenQuestionIds = new Set(TECH_SKILLS.flatMap((s) => s.interviewQuestions.map((q) => q.id)));
  let failed = false;
  for (const id of ids) {
    const { guide } = await import(`../src/guides/${id}.ts`);
    const problems = guideProblems(guide, { entryIds, takenQuestionIds, questionId: guideQuestionId });
    failed ||= problems.length > 0;
    const checks = guide.concepts.reduce((sum, c) => sum + c.checks.length, 0);
    console.log(
      problems.length
        ? problems.join('\n')
        : `✓ ${id}: ${guide.concepts.length} concepts, ${checks} questions, ${guideMinutes(guide)} min read`,
    );
  }
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2));
}
