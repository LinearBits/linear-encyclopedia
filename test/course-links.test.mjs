import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SKILL_COURSE_BRIDGES, TECH_SKILLS } from '../dist/index.js';
import { LESSON_LINKS } from '../dist/course-links.js';
import { COURSE_PACK_IDS, loadSiblingCourses } from '../scripts/course-lessons.mjs';

const preview = new URL('../preview/', import.meta.url);

// Every course map Linear Pad serves at /learn/map/<id>, read from the linear-bits
// checkout (branch development at 5b6f385f6):
// - backend/packs/catalog.json: the pack courses golang-tiny, java-micro-coding,
//   python-micro-coding and ext-math-calculus.
// - web/public/sitemap.xml, generated from the learner catalog by
//   web/scripts/generators/build-seo-assets.mts: those four plus every built-in course of
//   the Data Structures, Algorithms and Design tracks (28 /learn/map/<courseId> pages).
// - web/src/shell/learn/map/LearnMapPage.tsx with web/src/content/taxonomy.data.ts: a
//   browse track with two or more topics also opens at /learn/map/<trackId>, which adds
//   the data-structures and algorithms tracks (the design track shares its course's ID).
const LEARN_COURSE_MAP_IDS = new Set([
  'golang-tiny', 'java-micro-coding', 'python-micro-coding', 'ext-math-calculus',
  'data-structures', 'arrays', 'strings', 'hash-maps', 'linked-lists', 'stacks-queues',
  'trees', 'tries', 'heaps', 'matrices', 'database',
  'algorithms', 'backtracking', 'graphs', 'binary-search', 'dynamic-programming', 'greedy',
  'sliding-window', 'sorting', 'intervals', 'prefix-sum', 'math', 'streams-io',
  'algorithm-patterns', 'pointer-memory-class',
  'design',
]);

test('course bridges point only at course maps Linear Pad serves', () => {
  const entryIds = new Set(TECH_SKILLS.map((skill) => skill.id));
  const catalog = JSON.parse(readFileSync(new URL('../dist/catalog.json', import.meta.url), 'utf8'));
  const sources = [
    ...Object.entries(SKILL_COURSE_BRIDGES).map(([id, bridges]) => [`SKILL_COURSE_BRIDGES.${id}`, bridges]),
    ...TECH_SKILLS.map((skill) => [`TECH_SKILLS ${skill.id}`, skill.courseLinks ?? []]),
    ...catalog.skills.map((skill) => [`catalog.json ${skill.id}`, skill.courseLinks]),
  ];
  for (const id of Object.keys(SKILL_COURSE_BRIDGES)) assert.ok(entryIds.has(id), `bridge for unknown entry ${id}`);
  for (const [where, bridges] of sources) {
    for (const bridge of bridges) {
      assert.ok(LEARN_COURSE_MAP_IDS.has(bridge.courseSlug), `${where} targets unknown course ${bridge.courseSlug}`);
      assert.equal(bridge.path, `/learn/map/${bridge.courseSlug}`, where);
      assert.ok(bridge.title.trim() && bridge.focus.trim(), `${where} needs a title and focus`);
    }
  }
});

test('lesson links name known entries once and list distinct lesson ids', () => {
  const entryIds = new Set(TECH_SKILLS.map((skill) => skill.id));
  const linked = new Set();
  assert.ok(LESSON_LINKS.length > 0);
  for (const link of LESSON_LINKS) {
    assert.deepEqual(Object.keys(link).sort(), ['entryId', 'lessonIds']);
    assert.ok(entryIds.has(link.entryId), `unknown entry ${link.entryId}`);
    assert.ok(!linked.has(link.entryId), `duplicate entry ${link.entryId}`);
    linked.add(link.entryId);
    assert.ok(link.lessonIds.length > 0, `${link.entryId} lists no lessons`);
    assert.equal(new Set(link.lessonIds).size, link.lessonIds.length, `${link.entryId} repeats a lesson`);
    for (const lessonId of link.lessonIds) {
      assert.match(lessonId, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${link.entryId} has invalid lesson id ${lessonId}`);
    }
  }

  const catalog = JSON.parse(readFileSync(new URL('../dist/catalog.json', import.meta.url), 'utf8'));
  assert.deepEqual(catalog.lessonLinks, LESSON_LINKS);
});

test('every linked lesson exists in the sibling course checkouts', async () => {
  const courses = (await loadSiblingCourses()).filter(
    (course) => COURSE_PACK_IDS.includes(course.packId) && course.lessons?.length,
  );
  const loaded = new Set(courses.map((course) => course.packId));
  const missing = COURSE_PACK_IDS.filter((packId) => !loaded.has(packId));
  assert.equal(
    missing.length, 0,
    `Missing or empty course inventories: ${missing.join(', ')}. Run npm ci and npm run build in ../linear-courses-oss.`,
  );
  const known = new Set(courses.flatMap((course) => course.lessons.map((lesson) => lesson.id)));
  for (const link of LESSON_LINKS) {
    for (const lessonId of link.lessonIds) {
      assert.ok(known.has(lessonId), `${link.entryId} links ${lessonId}, which no course publishes`);
    }
  }
});

test('preview entry pages list their course lessons', () => {
  for (const link of LESSON_LINKS) {
    const html = readFileSync(new URL(`entries/${link.entryId}.html`, preview), 'utf8');
    assert.match(html, /<h2>Learn it in a course<\/h2>/, link.entryId);
    assert.match(html, /href="#course-lessons"/, link.entryId);
    for (const lessonId of link.lessonIds) {
      assert.ok(html.includes(`/learn/studio?item=${lessonId}"`), `${link.entryId} page misses ${lessonId}`);
    }
  }
  const linked = new Set(LESSON_LINKS.map((link) => link.entryId));
  const unlinked = TECH_SKILLS.find((skill) => !linked.has(skill.id));
  const html = readFileSync(new URL(`entries/${unlinked.id}.html`, preview), 'utf8');
  assert.doesNotMatch(html, /Learn it in a course/);
});
