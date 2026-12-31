import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCourseInventoryV1, readPackInventoryV1 } from './vendor/course-inventory.mjs';

export const COURSE_PACK_IDS = ['algorithms', 'data-structures', 'design', 'go', 'java', 'math', 'python'];

const workspace = fileURLToPath(new URL('../../', import.meta.url));

export async function loadSiblingCourses(root = workspace) {
  if (!existsSync(root)) return [];
  const packs = await readCourseInventoryV1(join(root, 'linear-courses'));
  const courses = packs.map(pack => ({ ...pack, dir: `linear-courses/${pack.dir}` }));
  for (const dir of readdirSync(root).filter(name => name.startsWith('linear-course-')).sort()) {
    const path = join(root, dir);
    if (existsSync(join(path, 'package.json'))) {
      courses.push({ dir, ...await readPackInventoryV1(path) });
    }
  }
  return courses;
}

/** Maps lesson id to `{ title, course }` across the sibling checkouts that are present. */
export async function loadLessonDirectory(root = workspace) {
  const directory = new Map();
  for (const { course, lessons } of await loadSiblingCourses(root)) {
    for (const lesson of lessons ?? []) {
      const current = directory.get(lesson.id);
      if (!current || (!current.title && lesson.title)) {
        directory.set(lesson.id, { title: lesson.title, course });
      }
    }
  }
  return directory;
}

/** Throws when an entry links a lesson the directory cannot name: the page would show a raw id. */
export function assertLessonsResolved(links, directory) {
  const missing = [...new Set(links.flatMap((link) => link.lessonIds))].filter((id) => !directory.get(id)?.title);
  if (!missing.length) return;
  throw new Error(
    `${missing.length} linked lesson(s) have no title, e.g. ${missing.slice(0, 3).join(', ')}. ` +
      'Run npm ci and npm run build in ../linear-courses, or set LINEARBITS_ALLOW_MISSING_LESSONS=1 for a local preview without titles.',
  );
}

export function lessonUrl(lessonId, origin) {
  return new URL(`/learn/studio?item=${encodeURIComponent(lessonId)}`, origin).href;
}
