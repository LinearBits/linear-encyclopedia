import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export function discoverCoursePackages(rootDir) {
  const coursesDir = join(rootDir, 'courses');
  if (!existsSync(coursesDir)) return [];

  const entries = readdirSync(coursesDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !entry.name.startsWith('.') &&
        !entry.name.startsWith('_'),
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'en'));

  return entries
    .map((slug) => {
      const dir = join(coursesDir, slug);
      const pkgPath = join(dir, 'package.json');
      if (!existsSync(pkgPath)) return null;
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
      return { slug, dir, relDir: `courses/${slug}`, pkg };
    })
    .filter(Boolean);
}

function readJson(url) {
  return JSON.parse(readFileSync(url, 'utf8'));
}

function exportPath(pkg, key) {
  const target = pkg.exports?.[key];
  return typeof target === 'string' ? target : target?.import ?? target?.default;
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

export async function readPackInventoryV1(dir, pkg = readJson(join(dir, 'package.json'))) {
  const root = pathToFileURL(dir + sep);
  const reviewPath = exportPath(pkg, './review');
  if (!reviewPath || !existsSync(new URL(reviewPath, root))) {
    return { packId: null, course: null, lessons: null };
  }
  const review = readJson(new URL(reviewPath, root));
  let course = null;
  const titleById = new Map();
  try {
    const titles = await readTitles(pkg, root);
    for (const lesson of titles.lessons) titleById.set(lesson.id, lesson.title);
    course = titles.course || null;
  } catch {
    // A checkout without compiled curriculum can still expose its review IDs.
  }
  return {
    packId: review.packId,
    course,
    lessons: review.lessons.map(({ id }) => ({ id, title: titleById.get(id) ?? null })),
  };
}

export async function readCourseInventoryV1(rootDir) {
  return Promise.all(discoverCoursePackages(rootDir).map(async ({ dir, relDir, pkg }) => ({
    dir: relDir,
    ...await readPackInventoryV1(dir, pkg),
  })));
}
