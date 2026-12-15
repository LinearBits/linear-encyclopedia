import { existsSync, readdirSync, readFileSync } from 'node:fs';

export const COURSE_PACK_IDS = ['algorithms', 'data-structures', 'design', 'go', 'java', 'math', 'python'];

const workspace = new URL('../../', import.meta.url);

function readJson(url) {
  return JSON.parse(readFileSync(url, 'utf8'));
}

function exportPath(pkg, key) {
  const target = pkg.exports?.[key];
  return typeof target === 'string' ? target : target?.import ?? target?.default;
}

function siblingCourseRoots() {
  if (!existsSync(workspace)) return [];
  const roots = [];
  const monorepoCourses = new URL('linear-courses-oss/courses/', workspace);
  if (existsSync(monorepoCourses)) {
    for (const name of readdirSync(monorepoCourses).sort()) {
      const root = new URL(`${name}/`, monorepoCourses);
      if (existsSync(new URL('package.json', root))) {
        roots.push({ dir: `linear-courses-oss/courses/${name}`, root });
      }
    }
  }
  for (const name of readdirSync(workspace).filter((entry) => entry.startsWith('linear-course-')).sort()) {
    const root = new URL(`${name}/`, workspace);
    if (existsSync(new URL('package.json', root))) {
      roots.push({ dir: name, root });
    }
  }
  return roots;
}

async function readTitles(pkg, root) {
  const lessonsPath = exportPath(pkg, './lessons');
  if (lessonsPath) {
    const navigation = readJson(new URL(exportPath(pkg, './navigation'), root));
    return { course: navigation.track?.title, lessons: readJson(new URL(lessonsPath, root)).entries };
  }
  const { default: curriculum } = await import(new URL(exportPath(pkg, './curriculum'), root).href);
  return {
    course: curriculum.courses.map((course) => course.title).join(', '),
    lessons: curriculum.courses.flatMap((course) => course.topics.flatMap((topic) => topic.lessons ?? [])),
  };
}

/**
 * Reads the lesson inventory (`./review`) and lesson titles of every sibling
 * course workspace under ../linear-courses-oss/courses/* (or standalone ../linear-course-*).
 * A checkout whose inventory is not built yet is returned with `lessons: null`;
 * titles are null when they cannot be loaded.
 */
export async function loadSiblingCourses() {
  const courses = [];
  for (const { dir, root } of siblingCourseRoots()) {
    const pkg = readJson(new URL('package.json', root));
    const reviewPath = exportPath(pkg, './review');
    if (!reviewPath || !existsSync(new URL(reviewPath, root))) {
      courses.push({ dir, packId: null, course: null, lessons: null });
      continue;
    }
    const review = readJson(new URL(reviewPath, root));
    let titles = { course: null, lessons: [] };
    try {
      titles = await readTitles(pkg, root);
    } catch {
      // Titles are optional: an uninstalled checkout still lists its lesson ids.
    }
    const titleById = new Map(titles.lessons.map((lesson) => [lesson.id, lesson.title]));
    courses.push({
      dir,
      packId: review.packId,
      course: titles.course || null,
      lessons: review.lessons.map(({ id }) => ({ id, title: titleById.get(id) ?? null })),
    });
  }
  return courses;
}

/** Maps lesson id to `{ title, course }` across the sibling checkouts that are present. */
export async function loadLessonDirectory() {
  const directory = new Map();
  for (const { course, lessons } of await loadSiblingCourses()) {
    for (const lesson of lessons ?? []) directory.set(lesson.id, { title: lesson.title, course });
  }
  return directory;
}

export function lessonUrl(lessonId, origin) {
  return new URL(`/learn/studio?item=${encodeURIComponent(lessonId)}`, origin).href;
}
