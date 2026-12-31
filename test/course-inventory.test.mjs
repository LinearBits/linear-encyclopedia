import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { loadLessonDirectory, loadSiblingCourses } from '../scripts/course-lessons.mjs';

test('pack and standalone inventories retain review order and IDs without publishing lesson bodies', async t => {
  const root = mkdtempSync(join(tmpdir(), 'course-inventory-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function pack(name, exports, files = {}) {
    const dir = join(root, name.startsWith('linear-course-') ? '' : 'linear-courses/courses', name);
    mkdirSync(dir, { recursive: true });
    for (const [file, data] of Object.entries({
      'package.json': { exports: { './review': './review.json', ...exports } },
      'review.json': { packId: name, lessons: [{ id: 'b', body: 'private' }, { id: 'a' }] },
      ...files,
    })) writeFileSync(join(dir, file), typeof data === 'string' ? data : JSON.stringify(data));
  }
  pack('.hidden', {});
  pack('_draft', {});
  pack('json', { './navigation': './nav.json', './lessons': './lessons.json' }, {
    'nav.json': { track: { title: 'Track' } },
    'lessons.json': { entries: [{ id: 'a', title: 'A', body: 'private' }, { id: 'extra' }] },
  });
  pack('ts', { './curriculum': { import: './curriculum.mjs' } }, {
    'curriculum.mjs': "export default {courses:[{title:'Built',topics:[{lessons:[{id:'b',title:'B'}]}]}]};",
  });
  pack('unbuilt', { './curriculum': './missing.js' });
  pack('linear-course-single', {});
  pack('linear-course-empty', { './review': './missing.json' });
  const lessons = (b = null, a = null) => [{ id: 'b', title: b }, { id: 'a', title: a }];
  assert.deepEqual(await loadSiblingCourses(root), [
    { dir: 'linear-courses/courses/json', packId: 'json', course: 'Track', lessons: lessons(null, 'A') },
    { dir: 'linear-courses/courses/ts', packId: 'ts', course: 'Built', lessons: lessons('B') },
    { dir: 'linear-courses/courses/unbuilt', packId: 'unbuilt', course: null, lessons: lessons() },
    { dir: 'linear-course-empty', packId: null, course: null, lessons: null },
    { dir: 'linear-course-single', packId: 'linear-course-single', course: null, lessons: lessons() },
  ]);
  const directory = await loadLessonDirectory(root);
  assert.deepEqual(directory.get('a'), { title: 'A', course: 'Track' });
  assert.deepEqual(directory.get('b'), { title: 'B', course: 'Built' });
});
