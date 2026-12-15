import { bundleSearchScript } from './pages/browserScript.mjs';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TECH_SKILL_CATEGORIES, TECH_SKILLS, synthesizeFlashcards } from '../dist/index.js';
import { TECH_CATEGORIES as MOBILE_CATEGORIES, TECH_SKILLS as MOBILE_SKILLS } from '../dist/mobile.js';
import { TECH_COMPARISONS } from '../dist/comparisons.js';
import { REFERENCE_STACKS } from '../dist/stacks.js';
import { CAREER_ROADMAPS } from '../dist/roadmaps.js';
import { LESSON_LINKS } from '../dist/course-links.js';
import { catalogAssets } from './pages/catalogAssets.mjs';
import { formatAnkiDeck } from './anki.mjs';
import { loadLessonDirectory } from './course-lessons.mjs';
import { ALLOWED_PROTOCOLS, cards, controls, escape, inline, page, slug } from './pages/layout.mjs';
import { buildInboundMap, entryBody } from './pages/entryPage.mjs';
import { writeToolPages } from './pages/toolPages.mjs';
import { writeSiteNotices } from './site-notices.mjs';

const output = new URL('../preview/', import.meta.url);
writeSiteNotices(fileURLToPath(output));
const appOrigin = new URL(process.env.LINEAR_ENCYCLOPEDIA_APP_ORIGIN || 'https://linearbits.com');
if (!ALLOWED_PROTOCOLS.includes(appOrigin.protocol)) throw new Error('Use an HTTP origin for Learn links.');

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const FLASHCARDS = synthesizeFlashcards(TECH_SKILLS);
const lessonIdsByEntry = new Map(LESSON_LINKS.map((link) => [link.entryId, link.lessonIds]));
const lessonDirectory = await loadLessonDirectory();
const inboundMap = buildInboundMap(TECH_SKILLS);
const fullEntryOptions = {
  appOrigin,
  inboundMap,
  lessonIdsByEntry,
  lessonDirectory,
  categoryPrefix: '../categories/',
  homeHref: '../index.html',
  isFullEntry: true,
};

function write(filePath, content) {
  const destination = new URL(filePath, output);
  mkdirSync(new URL('.', destination), { recursive: true });
  writeFileSync(destination, content);
}

for (const [file, text] of catalogAssets(version, FLASHCARDS)) write(file, text);
write('linearbits-encyclopedia-anki.tsv', formatAnkiDeck(FLASHCARDS));

const categoryMap = new Map(TECH_SKILL_CATEGORIES.map((category) => [category.id, category]));
const skillMap = new Map(TECH_SKILLS.map((skill) => [skill.id, skill]));
const skillsByCategory = new Map(TECH_SKILL_CATEGORIES.map((category) => [category.id, []]));
for (const skill of TECH_SKILLS) {
  for (const categoryId of new Set(skill.categoryIds)) skillsByCategory.get(categoryId)?.push(skill);
}
const totalExamples = TECH_SKILLS.reduce((acc, s) => acc + (s.usageExamples?.length ?? 0), 0);
const totalGlossaryTerms = TECH_SKILLS.reduce((acc, s) => acc + (s.cheatSheet?.length ?? 0), 0);

const categoryNav = TECH_SKILL_CATEGORIES.map((category) => {
  const count = skillsByCategory.get(category.id).length;
  return `<a href="categories/${slug(category.id)}.html">${escape(category.title)} <span class="cat-count">${count}</span></a>`;
}).join('');

const toolsHubHtml = `<div class="tools-hub" aria-label="Interactive engineering tools">
  <a class="tool-card" href="compare.html"><strong>Side-by-Side Comparator</strong><span>${TECH_COMPARISONS.length} curated matchups + any 2–3 skills</span></a>
  <a class="tool-card" href="graph.html"><strong>Ecosystem Knowledge Graph</strong><span>Interactive ${TECH_SKILLS.length}-node dependency explorer</span></a>
  <a class="tool-card" href="stacks.html"><strong>Reference Architecture Stacks</strong><span>${REFERENCE_STACKS.length} battle-tested production blueprints</span></a>
  <a class="tool-card" href="roadmaps.html"><strong>Role Career Roadmaps</strong><span>${CAREER_ROADMAPS.length} staged engineering mastery paths</span></a>
  <a class="tool-card" href="adr.html"><strong>ADR Markdown Generator</strong><span>Draft grounded Architecture Decision Records</span></a>
  <a class="tool-card" href="audit.html"><strong>Launch Readiness Auditor</strong><span>Unified pre-launch checklist + runbooks</span></a>
  <a class="tool-card" href="interview.html"><strong>Senior Interview Simulator</strong><span>Timed scenario drills + self-grading</span></a>
  <a class="tool-card" href="flashcards.html"><strong>Spaced-Repetition Deck</strong><span>${FLASHCARDS.length} recall cards + Anki export</span></a>
  <a class="tool-card" href="glossary.html"><strong>Master A–Z Lexicon</strong><span>${totalGlossaryTerms}+ systems terms &amp; aliases</span></a>
  <a class="tool-card" href="snippets.html"><strong>Runnable Snippet Explorer</strong><span>${totalExamples} multi-language code patterns</span></a>
</div>`;

const indexJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'DefinedTermSet',
  name: 'LinearBits Tech Encyclopedia',
  description: `Production systems engineering encyclopedia covering ${TECH_SKILLS.length} languages, databases, cloud platforms, AI infrastructure, and architecture concepts.`,
  url: String(new URL('/learn/tech', appOrigin)),
};

write('index.html', page('Overview',
  `<h1>Tech Encyclopedia</h1>
<p class="lead">Production-grade systems engineering field manual covering decision boundaries, scale envelopes, incident playbooks, idiomatic code, and senior architecture interview drills.</p>
<div class="stats-strip">
  <div class="stat-card"><strong>${TECH_SKILLS.length}</strong><span>Engineering skills</span></div>
  <div class="stat-card"><strong>${TECH_SKILL_CATEGORIES.length}</strong><span>Domain categories</span></div>
  <div class="stat-card"><strong>${totalExamples}</strong><span>Runnable examples</span></div>
  <div class="stat-card"><strong>${FLASHCARDS.length}</strong><span>SRS flashcards</span></div>
  <div class="stat-card"><strong>${TECH_COMPARISONS.length}</strong><span>Head-to-head matchups</span></div>
  <div class="stat-card"><strong>${REFERENCE_STACKS.length}</strong><span>Reference stacks</span></div>
</div>
${toolsHubHtml}
<div class="categories">${categoryNav}</div>
<p><a href="offline/index.html">Browse mobile offline snapshot (${MOBILE_SKILLS.length} skills)</a></p>
${controls(TECH_SKILLS, true)}
${cards(TECH_SKILLS, 'entries/')}`, '', { jsonLd: indexJsonLd }, appOrigin));

for (const category of TECH_SKILL_CATEGORIES) {
  const skills = skillsByCategory.get(category.id);
  write(`categories/${slug(category.id)}.html`, page(category.title,
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">All entries</a> <span aria-hidden="true">/</span> <span>${escape(category.title)}</span></nav>
<h1>${escape(category.title)}</h1>
<p class="lead">${inline(category.summary)}</p>
${controls(skills, true)}
${cards(skills, '../entries/')}`, '../', {}, appOrigin));
}

TECH_SKILLS.forEach((skill, idx) => {
  const termJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: skill.name,
    termCode: skill.id,
    description: skill.summary,
    alternateName: skill.aliases ?? [],
    url: String(new URL(`/learn/tech/${slug(skill.id)}`, appOrigin)),
    inDefinedTermSet: String(new URL('/learn/tech', appOrigin)),
  };
  write(`entries/${slug(skill.id)}.html`, page(skill.name,
    `${entryBody(skill, {
      ...fullEntryOptions,
      byId: skillMap,
      categories: categoryMap,
      previous: TECH_SKILLS[idx - 1],
      next: TECH_SKILLS[idx + 1],
    })}
<p class="cta-row"><a href="${escape(new URL(`/learn/tech/${slug(skill.id)}`, appOrigin))}">Open ${escape(skill.name)} in Learn</a></p>`, '../', { jsonLd: termJsonLd }, appOrigin));
});

const mobileSkillMap = new Map(MOBILE_SKILLS.map((skill) => [skill.id, skill]));
const mobileCategoryMap = new Map(MOBILE_CATEGORIES.map((category) => [category.id, category]));
write('offline/index.html', page('Mobile offline catalog',
  `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Full catalog</a> <span aria-hidden="true">/</span> <span>Mobile offline catalog</span></nav>
<h1>Mobile offline catalog</h1>
<p class="lead">Complete ${MOBILE_SKILLS.length}-entry offline reference bundle shipped directly in LinearBits Mobile.</p>
${controls(MOBILE_SKILLS, false)}
${cards(MOBILE_SKILLS, '')}`, '../', {}, appOrigin));

MOBILE_SKILLS.forEach((skill, idx) => {
  const mobileEntry = {
    ...skill,
    categoryIds: [skill.categoryId],
    related: skill.relatedIds.filter((id) => mobileSkillMap.has(id)).map((id) => ({ toId: id, kind: 'related' })),
  };
  write(`offline/${slug(skill.id)}.html`, page(skill.name,
    entryBody(mobileEntry, {
      byId: mobileSkillMap,
      categories: mobileCategoryMap,
      homeHref: 'index.html',
      previous: MOBILE_SKILLS[idx - 1],
      next: MOBILE_SKILLS[idx + 1],
    }), '../', {}, appOrigin));
});

writeToolPages({
  write,
  appOrigin,
  skills: TECH_SKILLS,
  categories: TECH_SKILL_CATEGORIES,
  skillMap,
  comparisons: TECH_COMPARISONS,
  stacks: REFERENCE_STACKS,
  roadmaps: CAREER_ROADMAPS,
  flashcards: FLASHCARDS,
});

cpSync(new URL('assets/style.css', import.meta.url), new URL('style.css', output));
write('search.js', bundleSearchScript());
console.log(`Preview: ${fileURLToPath(new URL('index.html', output))}`);
