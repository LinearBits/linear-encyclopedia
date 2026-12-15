import { readFileSync, statSync } from 'node:fs';
import { TECH_SKILL_CATEGORIES, TECH_SKILLS } from '../../dist/index.js';
import { TECH_COMPARISONS } from '../../dist/comparisons.js';
import { REFERENCE_STACKS } from '../../dist/stacks.js';
import { CAREER_ROADMAPS } from '../../dist/roadmaps.js';

export function catalogAssets(version, flashcards) {
  const clientBundle = {
    version,
    categories: TECH_SKILL_CATEGORIES,
    skills: TECH_SKILLS.map((s) => ({
      id: s.id,
      name: s.name,
      lexiconName: s.lexiconName,
      kind: s.kind,
      categoryIds: s.categoryIds,
      aliases: s.aliases,
      summary: s.summary,
      scaleProfile: s.scaleProfile,
      whenToUse: s.whenToUse,
      whenNot: s.whenNot,
      pitfalls: s.pitfalls,
      productionChecklist: s.productionChecklist,
      incidentPlaybooks: s.incidentPlaybooks,
      interviewAngles: s.interviewAngles,
      cheatSheet: s.cheatSheet,
      related: s.related,
      docsUrl: s.docsUrl,
    })),
    comparisons: TECH_COMPARISONS,
    stacks: REFERENCE_STACKS,
    roadmaps: CAREER_ROADMAPS,
    flashcards,
  };
  const searchIndex = {
    skills: TECH_SKILLS.map(({ id, name, kind, aliases, summary, scaleProfile }) => ({
      id, name, kind, aliases, summary, scaleProfile: { opsComplexity: scaleProfile?.opsComplexity },
    })),
    comparisons: TECH_COMPARISONS.map(({ id, title, domain }) => ({ id, title, domain })),
    stacks: REFERENCE_STACKS.map(({ id, title, tagline }) => ({ id, title, tagline })),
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
