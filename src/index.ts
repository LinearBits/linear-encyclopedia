export type {
  TechSkillKind,
  TechSkillRelationKind,
  LatencyTier,
  OpsComplexityTier,
  LearningCurveTier,
  MaturityTier,
  TechSkillScaleProfile,
  TechSkillIncidentPlaybook,
  TechSkillCourseBridge,
  TechSkillCategoryDef,
  TechSkillUsageExample,
  TechSkillReviewPoint,
  TechSkillPitfall,
  TechSkillInterviewAngle,
  TechSkillCheatSheetEntry,
  TechSkillRelation,
  TechSkillDef,
} from './types.js';

export { TECH_SKILL_CATEGORIES } from './categories.js';
export { SKILL_COURSE_BRIDGES } from './courses.js';
export { synthesizeFlashcards } from './flashcards.js';
export type { FlashcardType, TechFlashcard } from './flashcards.js';

import type { TechSkillDef } from './types.js';
import { LANGUAGES } from './languages.js';
import { FRAMEWORKS } from './frameworks.js';
import { DATABASES } from './databases.js';
import { DATA_SKILLS } from './data.js';
import { CLOUD_SKILLS } from './cloud.js';
import { DEVOPS_SKILLS } from './devops.js';
import { AIML_SKILLS } from './aiml.js';
import { CONCEPTS } from './concepts.js';
import { EXPANDED_SKILLS } from './expanded.js';
import { ADDITION_SKILLS } from './additions.js';
import { FRONTIER_SKILLS } from './frontier.js';
import { applySkillEnrichment } from './enrichment/index.js';
import { enrichInterviewSkill } from './interview/index.js';
import { enrichOperationalSkill } from './operational.js';

/** Flat catalog assembled from category modules (authoring source of truth). */
export const TECH_SKILLS: readonly TechSkillDef[] = [
  ...LANGUAGES,
  ...FRAMEWORKS,
  ...DATABASES,
  ...DATA_SKILLS,
  ...CLOUD_SKILLS,
  ...DEVOPS_SKILLS,
  ...AIML_SKILLS,
  ...CONCEPTS,
  ...EXPANDED_SKILLS,
  ...ADDITION_SKILLS,
  ...FRONTIER_SKILLS,
]
  .map(applySkillEnrichment)
  .map(enrichInterviewSkill)
  .map(enrichOperationalSkill);
