import { searchSkill, toolSkill } from '../skillProjection.mjs';
import { readFileSync, statSync } from 'node:fs';
import { TECH_SKILL_CATEGORIES, TECH_SKILLS } from '../../dist/index.js';
import { TECH_COMPARISONS } from '../../dist/comparisons.js';
import { REFERENCE_STACKS } from '../../dist/stacks.js';
import { CAREER_ROADMAPS } from '../../dist/roadmaps.js';

export function catalogAssets(version, flashcards) {
  const guides = Object.keys(JSON.parse(readFileSync(new URL('../../dist/guides.json', import.meta.url), 'utf8')));
  const clientBundle = {
    version,
    categories: TECH_SKILL_CATEGORIES,
    skills: TECH_SKILLS.map(toolSkill),
    comparisons: TECH_COMPARISONS,
    stacks: REFERENCE_STACKS,
    roadmaps: CAREER_ROADMAPS,
    flashcards,
    guides,
  };
  const searchIndex = {
    skills: TECH_SKILLS.map(searchSkill),
    comparisons: TECH_COMPARISONS.map(({ id, title, domain }) => ({ id, title, domain })),
    stacks: REFERENCE_STACKS.map(({ id, title, tagline }) => ({ id, title, tagline })),
    roadmaps: CAREER_ROADMAPS.map(({ id, title, roleSummary }) => ({ id, title, roleSummary })),
    categories: TECH_SKILL_CATEGORIES.map(({ id, title }) => ({ id, title })),
    guides,
  };
  const script = (value) => `window.__LINEAR_ENCYCLOPEDIA__ = ${JSON.stringify(value)};\n`;
  return new Map([
    ['catalog-data.js', script(clientBundle)],
    ['search-index.js', script(searchIndex)],
  ]);
}

export function assetMatches(file, expected) {
  return Boolean(statSync(file, { throwIfNoEntry: false })?.isFile()) &&
    readFileSync(file, 'utf8') === expected;
}

export function alignedMobileCatalog(source, mobile) {
  const byId = new Map(source.map((entry) => [entry.id, entry]));
  if (byId.size !== source.length || mobile.length !== source.length) return false;
  const fields = ['name', 'lexiconName', 'summary', 'aliases', 'docsUrl', 'description', 'whenToUse', 'whenNot',
    'pitfalls', 'cheatSheet', 'usageExamples', 'interviewAngles', 'productionChecklist'];
  for (const entry of mobile) {
    const skill = byId.get(entry.id);
    if (!skill || !fields.every((key) => JSON.stringify(skill[key]) === JSON.stringify(entry[key]))) return false;
    byId.delete(entry.id);
  }
  return !byId.size;
}
