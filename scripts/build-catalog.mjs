import { writeFileSync } from 'node:fs';
import { TECH_SKILLS, TECH_SKILL_CATEGORIES, synthesizeFlashcards } from '../dist/index.js';
import { TECH_SKILL_MARKS } from '../dist/marks.js';
import { TECH_SKILLS as MOBILE_SKILLS, TECH_CATEGORIES as MOBILE_CATEGORIES } from '../dist/mobile.js';
import { TECH_COMPARISONS } from '../dist/comparisons.js';
import { REFERENCE_STACKS } from '../dist/stacks.js';
import { CAREER_ROADMAPS } from '../dist/roadmaps.js';
import { LESSON_LINKS } from '../dist/course-links.js';

import { GUIDE_ENTRY_IDS, guideQuestionId, loadTechGuide } from '../dist/guides/index.js';

import { guideProblems, summarizeGuide } from './guides.mjs';
import { clean, normalizeSkill } from './skillProjection.mjs';

function normalizeCategory(cat, index) {
  return {
    id: clean(cat.id),
    title: clean(cat.title),
    summary: clean(cat.summary),
    icon: clean(cat.icon),
    sortOrder: index,
  };
}

function build() {
  const catalog = {
    categories: TECH_SKILL_CATEGORIES.map(normalizeCategory),
    skills: TECH_SKILLS.map(normalizeSkill),
    lessonLinks: LESSON_LINKS.map((link) => ({
      entryId: clean(link.entryId),
      lessonIds: link.lessonIds.map(clean),
    })),
  };
  return JSON.stringify(catalog, null, 2) + '\n';
}

function validate() {
  const ids = new Set();
  const lexiconKeys = new Set();
  const categoryIds = new Set(TECH_SKILL_CATEGORIES.map((c) => c.id));
  const inboundCounts = new Map(TECH_SKILLS.map((s) => [s.id, 0]));

  for (const skill of TECH_SKILLS) {
    if (!skill.id || !skill.name || !skill.summary || !skill.description) {
      throw new Error(`tech skill "${skill.id || skill.name}" is missing core metadata`);
    }
    if (!skill.lexiconName?.trim()) {
      throw new Error(`tech skill "${skill.id}" is missing lexiconName`);
    }
    const lexKey = skill.lexiconName.trim().toLowerCase();
    if (lexiconKeys.has(lexKey)) {
      throw new Error(`duplicate lexiconName "${skill.lexiconName}" on "${skill.id}"`);
    }
    lexiconKeys.add(lexKey);

    if (ids.has(skill.id)) throw new Error(`duplicate tech skill id: ${skill.id}`);
    ids.add(skill.id);

    if (!skill.categoryIds.length) {
      throw new Error(`tech skill "${skill.id}" has no category`);
    }
    for (const cid of skill.categoryIds) {
      if (!categoryIds.has(cid)) {
        throw new Error(`tech skill "${skill.id}" references unknown category "${cid}"`);
      }
    }
    if (!(skill.aliases?.length >= 1)) {
      throw new Error(`tech skill "${skill.id}" requires at least 1 alias`);
    }
    if (!(skill.whenToUse?.length >= 2)) {
      throw new Error(`tech skill "${skill.id}" requires at least 2 whenToUse items`);
    }
    if (!(skill.whenNot?.length >= 2)) {
      throw new Error(`tech skill "${skill.id}" requires at least 2 whenNot items`);
    }
    if (!(skill.pitfalls?.length >= 3)) {
      throw new Error(`tech skill "${skill.id}" requires at least 3 pitfalls`);
    }
    if (!(skill.reviewPoints?.length >= 3)) {
      throw new Error(`tech skill "${skill.id}" requires at least 3 reviewPoints`);
    }
    if (!(skill.interviewAngles?.length >= 3)) {
      throw new Error(`tech skill "${skill.id}" requires at least 3 interviewAngles`);
    }
    if (!(skill.interviewQuestions?.length >= 3)) {
      throw new Error(`tech skill "${skill.id}" requires at least 3 interviewQuestions`);
    }
    const qIds = new Set();
    for (const q of skill.interviewQuestions) {
      if (!q.id?.trim() || !q.question?.trim() || !q.conciseAnswer?.trim() || !q.deepAnswer?.trim()) {
        throw new Error(`tech skill "${skill.id}" interview question "${q.id}" is incomplete`);
      }
      if (qIds.has(q.id)) {
        throw new Error(`tech skill "${skill.id}" duplicates interview question id "${q.id}"`);
      }
      qIds.add(q.id);
    }
    if (
      !skill.resumeSignals?.canonicalCategory?.trim() ||
      !(skill.resumeSignals.expertiseLevels?.length >= 3) ||
      !(skill.resumeSignals.strongBulletPatterns?.length >= 2) ||
      !(skill.resumeSignals.weakBulletFlags?.length >= 2)
    ) {
      throw new Error(`tech skill "${skill.id}" is missing valid resumeSignals`);
    }
    if (!(skill.cheatSheet?.length >= 4)) {
      throw new Error(`tech skill "${skill.id}" requires at least 4 cheatSheet items`);
    }
    if (!(skill.usageExamples?.length >= 2)) {
      throw new Error(`tech skill "${skill.id}" requires at least 2 usageExamples`);
    }
    for (const ex of skill.usageExamples) {
      if (!ex.title?.trim() || !ex.code?.trim() || !ex.lang?.trim() || !ex.note?.trim()) {
        throw new Error(`tech skill "${skill.id}" usage example "${ex.title}" must have title, lang, code, and note`);
      }
      if (ex.lang !== ex.lang.toLowerCase()) {
        throw new Error(`tech skill "${skill.id}" usage example "${ex.title}" lang must be lowercase`);
      }
    }
    if (!(skill.productionChecklist?.length >= 3)) {
      throw new Error(`tech skill "${skill.id}" requires at least 3 productionChecklist items`);
    }
    if (!skill.scaleProfile || !['low', 'moderate', 'high'].includes(skill.scaleProfile.opsComplexity)) {
      throw new Error(`tech skill "${skill.id}" is missing valid scaleProfile`);
    }
    if (!(skill.incidentPlaybooks?.length >= 2)) {
      throw new Error(`tech skill "${skill.id}" requires at least 2 incidentPlaybooks`);
    }
    for (const cl of skill.courseLinks ?? []) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cl.courseSlug) || cl.path !== `/learn/map/${cl.courseSlug}`) {
        throw new Error(`tech skill "${skill.id}" has invalid courseLink path "${cl.path}"`);
      }
    }
    if (!skill.docsUrl || !/^https:\/\/\S+$/.test(skill.docsUrl)) {
      throw new Error(`tech skill "${skill.id}" has invalid docsUrl "${skill.docsUrl}"`);
    }
    const mark = TECH_SKILL_MARKS[skill.id];
    if (!mark || /<text|<script|<style|on[a-z]+=/i.test(mark.paths)) {
      throw new Error(`tech skill "${skill.id}" is missing a valid bespoke SVG mark`);
    }
  }

  for (const skill of TECH_SKILLS) {
    if (!(skill.related?.length >= 3)) {
      throw new Error(`tech skill "${skill.id}" requires at least 3 related entries`);
    }
    const seenTargets = new Set();
    for (const rel of skill.related ?? []) {
      if (!ids.has(rel.toId) || rel.toId === skill.id) {
        throw new Error(`tech skill "${skill.id}" relates to invalid id "${rel.toId}"`);
      }
      if (seenTargets.has(rel.toId)) {
        throw new Error(`tech skill "${skill.id}" duplicates relation to "${rel.toId}"`);
      }
      seenTargets.add(rel.toId);
      inboundCounts.set(rel.toId, (inboundCounts.get(rel.toId) ?? 0) + 1);
    }
  }

  for (const [id, count] of inboundCounts.entries()) {
    if (count === 0) {
      throw new Error(`orphan tech skill "${id}" has zero inbound related references`);
    }
  }

  const mobileIds = new Set(MOBILE_SKILLS.map((s) => s.id));
  for (const mSkill of MOBILE_SKILLS) {
    for (const relId of mSkill.relatedIds) {
      if (!mobileIds.has(relId)) {
        throw new Error(`mobile skill "${mSkill.id}" references missing relatedId "${relId}"`);
      }
    }
  }

  for (const comp of TECH_COMPARISONS) {
    for (const sid of comp.skillIds) {
      if (!ids.has(sid)) throw new Error(`comparison "${comp.id}" references unknown skill "${sid}"`);
    }
    for (const w of comp.winnersByConstraint) {
      if (!comp.skillIds.includes(w.winnerId)) {
        throw new Error(`comparison "${comp.id}" winner "${w.winnerId}" not in comparison skillIds`);
      }
    }
  }

  for (const stack of REFERENCE_STACKS) {
    for (const sid of stack.skillIds) {
      if (!ids.has(sid)) throw new Error(`stack "${stack.id}" references unknown skill "${sid}"`);
    }
  }

  for (const roadmap of CAREER_ROADMAPS) {
    for (const sid of roadmap.skillIds) {
      if (!ids.has(sid)) throw new Error(`roadmap "${roadmap.id}" references unknown skill "${sid}"`);
    }
  }

  const linkedEntries = new Set();
  for (const link of LESSON_LINKS) {
    if (!ids.has(link.entryId)) throw new Error(`lesson link references unknown entry "${link.entryId}"`);
    if (linkedEntries.has(link.entryId)) throw new Error(`duplicate lesson link entry "${link.entryId}"`);
    linkedEntries.add(link.entryId);
    if (!link.lessonIds.length) throw new Error(`lesson link "${link.entryId}" lists no lessons`);
    const lessonIds = new Set();
    for (const lessonId of link.lessonIds) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lessonId)) {
        throw new Error(`lesson link "${link.entryId}" has invalid lesson id "${lessonId}"`);
      }
      if (lessonIds.has(lessonId)) throw new Error(`lesson link "${link.entryId}" repeats "${lessonId}"`);
      lessonIds.add(lessonId);
    }
  }
}

async function buildGuides() {
  const entryIds = new Set(TECH_SKILLS.map((skill) => skill.id));
  const takenQuestionIds = new Set(
    TECH_SKILLS.flatMap((skill) => skill.interviewQuestions.map((q) => q.id)),
  );
  const summaries = {};
  const problems = [];
  for (const id of GUIDE_ENTRY_IDS) {
    const guide = await loadTechGuide(id);
    if (guide.entryId !== id) problems.push(`guide "${id}" says it is for "${guide.entryId}"`);
    problems.push(...guideProblems(guide, { entryIds, takenQuestionIds, questionId: guideQuestionId }));
    summaries[id] = summarizeGuide(guide);
  }
  if (problems.length) throw new Error(problems.join('\n'));
  return summaries;
}

validate();
const guides = await buildGuides();
const flashcards = synthesizeFlashcards(TECH_SKILLS);
if (flashcards.length < 500) {
  throw new Error(`expected at least 500 flashcards, synthesized ${flashcards.length}`);
}

const skillExtras = Object.fromEntries(
  TECH_SKILLS.map(({ id, scaleProfile, incidentPlaybooks, courseLinks }) => [
    id,
    { scaleProfile, incidentPlaybooks, courseLinks },
  ]),
);
const resumeSignalsById = Object.fromEntries(
  TECH_SKILLS.map(({ id, resumeSignals }) => [id, resumeSignals]),
);
const interviewQuestionsById = Object.fromEntries(
  TECH_SKILLS.map(({ id, interviewQuestions }) => [id, interviewQuestions]),
);
writeFileSync(new URL('../dist/skill-extras.json', import.meta.url), JSON.stringify(skillExtras) + '\n');
writeFileSync(new URL('../dist/resume-signals.json', import.meta.url), JSON.stringify(resumeSignalsById) + '\n');
writeFileSync(new URL('../dist/interview-questions.json', import.meta.url), JSON.stringify(interviewQuestionsById) + '\n');
writeFileSync(new URL('../dist/guides.json', import.meta.url), JSON.stringify(guides) + '\n');
writeFileSync(new URL('../dist/catalog.json', import.meta.url), build());
writeFileSync(
  new URL('../dist/mobile.json', import.meta.url),
  JSON.stringify({ categories: MOBILE_CATEGORIES, skills: MOBILE_SKILLS }, null, 2) + '\n',
);
writeFileSync(
  new URL('../dist/flashcards.json', import.meta.url),
  JSON.stringify({ total: flashcards.length, cards: flashcards }, null, 2) + '\n',
);
