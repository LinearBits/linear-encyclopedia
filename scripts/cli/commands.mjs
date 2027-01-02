import { rankSkills, searchQuery } from '../search.mjs';
import { buildReadinessAudit } from '../readiness.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  SKILL_COURSE_BRIDGES,
  TECH_SKILLS,
  TECH_SKILL_CATEGORIES,
  synthesizeFlashcards,
} from '../../dist/index.js';
import { TECH_SKILL_MARKS } from '../../dist/marks.js';
import { INTERVIEW_DRILLS } from '../../dist/interview/index.js';
import { TECH_SKILLS as MOBILE_SKILLS } from '../../dist/mobile.js';
import { TECH_COMPARISONS } from '../../dist/comparisons.js';
import { REFERENCE_STACKS } from '../../dist/stacks.js';
import { CAREER_ROADMAPS } from '../../dist/roadmaps.js';
import { LESSON_LINKS } from '../../dist/course-links.js';
import { alignedMobileCatalog, assetMatches, catalogAssets } from '../pages/catalogAssets.mjs';
import { formatAnkiDeck } from '../anki.mjs';
import { loadLessonDirectory } from '../course-lessons.mjs';
import { renderAdrMarkdown, renderSkillMarkdown } from './renderers.mjs';

const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
function resolveAppOrigin(raw) {
  const candidate = (raw || 'https://linearbits.com').trim();
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`Invalid LINEAR_ENCYCLOPEDIA_APP_ORIGIN: ${candidate}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`LINEAR_ENCYCLOPEDIA_APP_ORIGIN must use http or https: ${candidate}`);
  }
  return parsed.origin;
}
const appOrigin = resolveAppOrigin(process.env.LINEAR_ENCYCLOPEDIA_APP_ORIGIN);
const lessonIdsByEntry = new Map(LESSON_LINKS.map((link) => [link.entryId, link.lessonIds]));
const skillById = new Map(TECH_SKILLS.map((s) => [s.id, s]));
const catById = new Map(TECH_SKILL_CATEGORIES.map((c) => [c.id, c]));
const flashcards = synthesizeFlashcards(TECH_SKILLS);
const renderCtx = { catById, lessonIdsByEntry, appOrigin };

function writeExport(path, content) {
  try {
    mkdirSync(dirname(resolve(path)), { recursive: true });
    writeFileSync(resolve(path), content);
  } catch (error) {
    console.error(`Could not write ${resolve(path)}: ${error.message}`);
    process.exit(1);
  }
}

/** Entries whose name, alias or ID is close to an unknown ID, such as "postgres" or "k8s". */
function suggestIds(unknown) {
  const close = unknown.flatMap((id) => rankSkills(TECH_SKILLS, searchQuery(id.replaceAll('-', ' ')))
    .slice(0, 3).map(({ s }) => s.id));
  return close.length
    ? ` Did you mean ${[...new Set(close)].join(', ')}?`
    : ' Run "npm run cli -- search <query>" to find IDs.';
}

function failUnknown(what, id, known) {
  console.error(`Unknown ${what} "${id}". Available: ${known.map((item) => item.id).join(', ')}`);
  process.exit(1);
}

function requireSkills(ids) {
  const unique = [...new Set(ids)];
  const unknown = unique.filter((id) => !skillById.has(id));
  if (unknown.length > 0) {
    console.error(`Unknown skill IDs: ${unknown.join(', ')}.${suggestIds(unknown)}`);
    process.exit(1);
  }
  return unique.map((id) => skillById.get(id));
}

function localDate(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

export function cmdStats(flags) {
  const opsCounts = { low: 0, moderate: 0, high: 0 };
  const kindCounts = {};
  let examples = 0;
  let terms = 0;
  for (const s of TECH_SKILLS) {
    const ops = s.scaleProfile?.opsComplexity || 'low';
    opsCounts[ops] = (opsCounts[ops] || 0) + 1;
    kindCounts[s.kind] = (kindCounts[s.kind] || 0) + 1;
    examples += s.usageExamples?.length ?? 0;
    terms += s.cheatSheet?.length ?? 0;
  }
  const summary = {
    version,
    skills: TECH_SKILLS.length,
    categories: TECH_SKILL_CATEGORIES.length,
    mobileSkills: MOBILE_SKILLS.length,
    usageExamples: examples,
    cheatSheetTerms: terms,
    flashcards: flashcards.length,
    comparisons: TECH_COMPARISONS.length,
    stacks: REFERENCE_STACKS.length,
    roadmaps: CAREER_ROADMAPS.length,
    courseBridgedSkills: Object.keys(SKILL_COURSE_BRIDGES).length,
    lessonLinkedSkills: LESSON_LINKS.length,
    linkedLessons: new Set(LESSON_LINKS.flatMap((link) => link.lessonIds)).size,
    opsComplexity: opsCounts,
    kinds: kindCounts,
  };
  if (flags.json) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }
  console.log(`LinearBits Tech Encyclopedia v${summary.version}`);
  console.log(`  Skills:          ${summary.skills} across ${summary.categories} categories (${summary.mobileSkills} offline mobile)`);
  console.log(`  Code examples:   ${summary.usageExamples} runnable snippets`);
  console.log(`  Glossary terms:  ${summary.cheatSheetTerms} cheat-sheet definitions`);
  console.log(`  SRS flashcards:  ${summary.flashcards} recall cards`);
  console.log(`  Comparisons:     ${summary.comparisons} curated matchups`);
  console.log(`  Ref stacks:      ${summary.stacks} production architecture stacks`);
  console.log(`  Roadmaps:        ${summary.roadmaps} role-based career tracks`);
  console.log(`  Course bridges:  ${summary.courseBridgedSkills} skills linked to /learn/map/*`);
  console.log(`  Lesson links:    ${summary.lessonLinkedSkills} skills linked to ${summary.linkedLessons} course lessons`);
  console.log(`  Ops envelope:    low=${opsCounts.low}, moderate=${opsCounts.moderate}, high=${opsCounts.high}`);
}

export function cmdSearch(args, flags) {
  const query = searchQuery(args.join(' '));
  const q = query.text;
  if (!q) {
    console.error('Usage: npm run cli -- search <query>');
    process.exit(1);
  }
  const parsedLimit = flags.limit === undefined ? 12 : Number(flags.limit);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 ? parsedLimit : 12;
  const scored = rankSkills(TECH_SKILLS, query);
  console.log(`Found ${scored.length} matching entries for "${q}":`);
  for (const { s } of scored.slice(0, limit)) {
    console.log(`  - ${s.id.padEnd(20)} [${s.kind} · ${s.scaleProfile?.opsComplexity} ops] ${s.name}: ${s.summary}`);
  }
  if (scored.length > limit) console.log(`Showing ${limit} of ${scored.length}. Add --limit ${scored.length} to see all of them.`);
  if (!scored.length) console.log('Try fewer or shorter words.');
}

export async function cmdEntry(args) {
  const id = (args[0] || '').trim().toLowerCase();
  if (!id) {
    console.error('Usage: npm run cli -- entry <skillId>');
    process.exit(1);
  }
  const s = skillById.get(id);
  if (!s) {
    console.error(`Unknown skill "${id}".${suggestIds([id])}`);
    process.exit(1);
  }
  console.log(renderSkillMarkdown(s, { ...renderCtx, lessonDirectory: await loadLessonDirectory() }));
}

export function cmdCompare(args) {
  if (args.some((a) => !a.trim())) {
    console.error('Usage: npm run cli -- compare <skillA> <skillB> [skillC]');
    process.exit(1);
  }
  let ids = args.map((a) => a.trim().toLowerCase());
  if (!ids.length) {
    console.log(`Curated comparisons (${TECH_COMPARISONS.length}). Give one of these IDs, or any two entry IDs:`);
    for (const c of TECH_COMPARISONS) console.log(`  - ${c.id}: ${c.title}`);
    return;
  }
  if (ids.length === 1) {
    const preset = TECH_COMPARISONS.find((c) => c.id === ids[0]);
    if (preset) ids = [...preset.skillIds];
    else if (!skillById.has(ids[0])) failUnknown('comparison', ids[0], TECH_COMPARISONS);
  }
  const skills = requireSkills(ids);
  if (skills.length < 2) {
    console.error('Usage: npm run cli -- compare <skillA> <skillB> [skillC]');
    process.exit(1);
  }
  console.log(`# Comparison: ${skills.map((s) => s.name).join(' vs ')}\n`);
  const matchup = TECH_COMPARISONS.find(
    (c) => c.skillIds.length === skills.length && c.skillIds.every((id) => skills.some((s) => s.id === id)),
  );
  if (matchup) {
    console.log(`> ${matchup.summary}\n`);
    for (const dim of matchup.dimensions) {
      console.log(`## ${dim.dimension}`);
      for (const s of skills) console.log(`- **${s.name}**: ${dim.breakdown[s.id] || '—'}`);
      console.log('');
    }
    console.log(`## Winner by Constraint`);
    for (const w of matchup.winnersByConstraint) {
      console.log(`- **${skillById.get(w.winnerId)?.name || w.winnerId}** (${w.constraint}): ${w.rationale}`);
    }
    console.log('');
  }
  console.log(`## Scale & Operational Profiles`);
  for (const s of skills) {
    console.log(
      `- **${s.name}**: latency=\`${s.scaleProfile?.latencyTier}\`, ops=\`${s.scaleProfile?.opsComplexity}\`, curve=\`${s.scaleProfile?.learningCurve}\` — ${s.scaleProfile?.bestForWorkload}`,
    );
  }
  console.log('\n## Primary Decision Boundaries');
  for (const s of skills) {
    console.log(`- **${s.name}**`);
    console.log(`  - Use when: ${(s.whenToUse || [])[0]}`);
    console.log(`  - Avoid when: ${(s.whenNot || [])[0]}`);
  }
}

export function cmdAdr(args, flags) {
  const chosenId = (args[0] || '').trim().toLowerCase();
  if (!chosenId) {
    console.error('Usage: npm run cli -- adr <chosenSkillId> [alt1,alt2] [--title "..."] [--context "..."] [--out file.md]');
    process.exit(1);
  }
  const [chosen] = requireSkills([chosenId]);
  const rawAlts = args[1]
    ? args[1].split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
    : (chosen.related || []).filter((r) => r.kind === 'alternative').map((r) => r.toId);
  const alts = requireSkills(rawAlts).filter(({ id }) => id !== chosen.id);
  const title = flags.title || `Adopt ${chosen.name} for Production Architecture`;
  const context =
    flags.context ||
    `We require a production-proven ${chosen.kind} aligned with our latency (${chosen.scaleProfile?.latencyTier}) and operational envelope (${chosen.scaleProfile?.opsComplexity}).`;

  const md = renderAdrMarkdown({ chosen, alts, title, context, date: localDate() });
  if (typeof flags.out === 'string') {
    writeExport(flags.out, md);
    console.log(`Wrote ADR to ${resolve(flags.out)}`);
  } else {
    console.log(md);
  }
}

export function cmdStacks(args) {
  const id = (args[0] || '').trim().toLowerCase();
  if (!id) {
    console.log(`Reference Production Architecture Stacks (${REFERENCE_STACKS.length}):`);
    for (const st of REFERENCE_STACKS) {
      console.log(`  - ${st.id}: ${st.title} [${st.skillIds.length} skills] — ${st.targetSlo}`);
    }
    return;
  }
  const st = REFERENCE_STACKS.find((x) => x.id === id);
  if (!st) {
    failUnknown('stack', id, REFERENCE_STACKS);
  }
  console.log(`# ${st.title}\n${st.tagline}\nSLO: ${st.targetSlo}\n`);
  for (const layer of st.layers) {
    console.log(`## ${layer.layer} (${layer.skillIds.join(', ')})`);
    console.log(`${layer.responsibility}\n${layer.notes}\n`);
  }
}

export function cmdRoadmaps(args) {
  const id = (args[0] || '').trim().toLowerCase();
  if (!id) {
    console.log(`Engineering Career Roadmaps (${CAREER_ROADMAPS.length}):`);
    for (const rm of CAREER_ROADMAPS) {
      console.log(`  - ${rm.id}: ${rm.title} (${rm.estimatedMonths}, ${rm.skillIds.length} skills)`);
    }
    return;
  }
  const rm = CAREER_ROADMAPS.find((x) => x.id === id);
  if (!rm) {
    failUnknown('roadmap', id, CAREER_ROADMAPS);
  }
  console.log(`# ${rm.title}\n${rm.roleSummary}\n`);
  for (const stage of rm.stages) {
    console.log(`## ${stage.title}`);
    console.log(`Skills: ${stage.skillIds.join(', ')}`);
    console.log(`Milestone: ${stage.milestoneCheck}\n`);
  }
  console.log(`Capstone: ${rm.capstoneScenario}`);
}

export function cmdAnki(flags) {
  const tsv = formatAnkiDeck(flashcards);
  if (typeof flags.out === 'string') {
    writeExport(flags.out, tsv);
    console.log(`Exported ${flashcards.length} Anki TSV cards to ${resolve(flags.out)}`);
  } else {
    process.stdout.write(tsv);
  }
}

export async function cmdMarkdown(args, flags) {
  const lessonDirectory = await loadLessonDirectory();
  if (flags.all) {
    const outDir = resolve(typeof flags.out === 'string' ? flags.out : 'dist/markdown');
    for (const s of TECH_SKILLS) {
      writeExport(resolve(outDir, `${s.id}.md`), renderSkillMarkdown(s, { ...renderCtx, lessonDirectory }));
    }
    console.log(`Exported ${TECH_SKILLS.length} Markdown manuals to ${outDir}`);
    return;
  }
  const id = (args[0] || '').trim().toLowerCase();
  if (!id) {
    console.error('Usage: npm run cli -- markdown <skillId> | --all [--out path]');
    process.exit(1);
  }
  const s = skillById.get(id);
  if (!s) {
    console.error(`Unknown skill "${id}".${suggestIds([id])}`);
    process.exit(1);
  }
  const md = renderSkillMarkdown(s, { ...renderCtx, lessonDirectory });
  if (typeof flags.out === 'string') {
    writeExport(flags.out, md);
    console.log(`Exported ${s.name} Markdown to ${resolve(flags.out)}`);
  } else {
    console.log(md);
  }
}

async function runFullCatalogAudit() {
  const failures = [];
  const check = (cond, label) => {
    if (cond) console.log(`✔ ${label}`);
    else {
      console.error(`✘ ${label}`);
      failures.push(label);
    }
  };

  check(TECH_SKILL_CATEGORIES.length === 15, `15 canonical domain categories (${TECH_SKILL_CATEGORIES.length})`);
  check(TECH_SKILLS.length === 160, `160 authored encyclopedia entries (${TECH_SKILLS.length})`);
  check(Object.keys(TECH_SKILL_MARKS).length === TECH_SKILLS.length, `160 bespoke vector SVG marks`);
  check(Object.keys(INTERVIEW_DRILLS).length === TECH_SKILLS.length, `160 scenario-driven interview drills`);
  check(alignedMobileCatalog(TECH_SKILLS, MOBILE_SKILLS), `160 aligned mobile offline entries`);
  check(
    TECH_SKILLS.every((s) => s.scaleProfile && (s.incidentPlaybooks?.length ?? 0) >= 2),
    `All 160 entries carry scaleProfile & >=2 incidentPlaybooks`,
  );
  check(
    Object.entries(SKILL_COURSE_BRIDGES).every(
      ([id, bridges]) => skillById.has(id) && bridges.every((b) => b.path === `/learn/map/${b.courseSlug}`),
    ),
    `Course bridges point at /learn/map/<courseId> pages (${Object.keys(SKILL_COURSE_BRIDGES).length} skills)`,
  );
  const directory = await loadLessonDirectory();
  const missing = LESSON_LINKS.flatMap((link) => link.lessonIds.filter((id) => !directory.has(id)));
  check(missing.length === 0, missing.length ? `Unknown course lessons: ${missing.join(', ')}` : 'All linked lessons resolve');
  check(lessonIdsByEntry.size === LESSON_LINKS.length, 'Lesson links have distinct entry IDs');
  check(
    LESSON_LINKS.length > 0 && LESSON_LINKS.every((link) => skillById.has(link.entryId) && link.lessonIds.length > 0),
    `Lesson links point at known entries (${LESSON_LINKS.length} skills)`,
  );
  check(TECH_COMPARISONS.length >= 15, `${TECH_COMPARISONS.length} curated head-to-head comparisons`);
  check(REFERENCE_STACKS.length >= 8, `${REFERENCE_STACKS.length} reference production architecture stacks`);
  check(CAREER_ROADMAPS.length >= 6, `${CAREER_ROADMAPS.length} role-based career roadmaps`);
  check(flashcards.length >= 500, `${flashcards.length} synthesized spaced-repetition flashcards`);

  const guideIds = Object.keys(JSON.parse(readFileSync(new URL('../../dist/guides.json', import.meta.url), 'utf8')));
  const previewDir = new URL('../../preview/', import.meta.url);
  const requiredTools = [
    'index.html', 'compare.html', 'graph.html', 'stacks.html', 'roadmaps.html',
    'adr.html', 'audit.html', 'interview.html', 'flashcards.html', 'glossary.html',
    'snippets.html', 'catalog-data.js', 'style.css', 'search.js', 'tools.js',
  ];
  const allPreviewExist = requiredTools.every((f) => existsSync(new URL(f, previewDir)));
  check(allPreviewExist, allPreviewExist ? 'Standalone preview tools and assets are present' : 'Missing standalone preview tools or assets. Run npm run pages:build.');

  if (allPreviewExist) {
    for (const [name, expected] of catalogAssets(version, flashcards)) {
      check(assetMatches(new URL(name, previewDir), expected), `${name} matches the current catalog`);
    }
    const deck = new URL('linearbits-encyclopedia-anki.tsv', previewDir);
    check(assetMatches(deck, formatAnkiDeck(flashcards)),
      'Preview Anki deck matches the current flashcards');
    let brokenLinks = 0;
    const missingPages = [];
    const htmlPages = [
      ...requiredTools.filter((f) => f.endsWith('.html')),
      'offline/index.html',
      ...MOBILE_SKILLS.map((s) => `offline/${s.id}.html`),
      ...TECH_SKILL_CATEGORIES.map((c) => `categories/${c.id}.html`),
      ...TECH_SKILLS.map((s) => `entries/${s.id}.html`),
      'guides/index.html',
      ...guideIds.map((id) => `guides/${id}.html`),
    ];
    for (const rel of htmlPages) {
      const pageUrl = new URL(rel, previewDir);
      if (!existsSync(pageUrl)) {
        missingPages.push(rel);
        continue;
      }
      const html = readFileSync(pageUrl, 'utf8');
      if (!html.trim()) missingPages.push(rel);
      for (const [, , target] of html.matchAll(/\b(?:href|src)\s*=\s*(["'])([^"':]+)\1/g)) {
        if (existsSync(new URL(target, pageUrl))) continue;
        brokenLinks += 1;
        console.error(`  ${rel} points to missing ${target}`);
      }
    }
    check(missingPages.length === 0, missingPages.length ? `Missing preview HTML: ${missingPages.join(', ')}` : 'All preview HTML pages are present');
    check(brokenLinks === 0, `Zero broken local href/src references across preview HTML (${brokenLinks} broken)`);
  }

  if (failures.length > 0) process.exit(1);
  console.log(`\nAudit passed: 100% green across ${TECH_SKILLS.length} entries, generated assets and course links.`);
}

export function cmdAudit(args, flags) {
  if (args.length > 0 || typeof flags.stack === 'string') {
    let ids = [];
    if (typeof flags.stack === 'string') {
      const st = REFERENCE_STACKS.find((s) => s.id === flags.stack.trim().toLowerCase());
      if (!st) failUnknown('stack', flags.stack, REFERENCE_STACKS);
      ids = [...st.skillIds];
    } else {
      ids = args.join(',').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    }
    const skills = requireSkills(ids);
    if (!skills.length) {
      console.error('No valid skill IDs provided for stack audit.');
      process.exit(1);
    }
    const { sections } = buildReadinessAudit(skills);
    console.log(`# Pre-Launch Readiness Audit (${sections.map((s) => s.name).join(', ')})\n`);
    for (const s of sections) {
      console.log(`## ${s.name} [opsComplexity: ${s.complexity}]`);
      for (const { item } of s.checks) console.log(`- [ ] ${item}`);
      for (const pb of s.runbooks) {
        console.log(`  - Runbook (${pb.symptom}): ${pb.mitigation}`);
      }
      console.log('');
    }
    return;
  }
  return runFullCatalogAudit();
}
