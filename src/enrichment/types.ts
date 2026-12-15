import type {
  TechSkillCheatSheetEntry,
  TechSkillInterviewAngle,
  TechSkillPitfall,
  TechSkillRelation,
  TechSkillReviewPoint,
  TechSkillUsageExample,
} from '../types.js';

export interface SkillEnrichmentPatch {
  readonly lexiconName?: string;
  readonly categoryIdsExtra?: readonly string[];
  readonly aliasesExtra?: readonly string[];
  readonly whenToUseExtra?: readonly string[];
  readonly whenNotExtra?: readonly string[];
  readonly pitfallsExtra?: readonly TechSkillPitfall[];
  readonly reviewPointsExtra?: readonly TechSkillReviewPoint[];
  readonly cheatSheetExtra?: readonly TechSkillCheatSheetEntry[];
  readonly usageExamplesExtra?: readonly TechSkillUsageExample[];
  readonly interviewAnglesExtra?: readonly TechSkillInterviewAngle[];
  readonly productionChecklist: readonly string[];
  readonly docsUrl?: string;
  readonly relatedExtra?: readonly TechSkillRelation[];
  readonly icon?: string;
}

export interface TechSkillEnrichment {
  readonly whenToUseExtra?: string;
  readonly pitfallExtra?: TechSkillPitfall;
  readonly interviewAngleExtra?: TechSkillInterviewAngle;
  readonly reviewPoints: readonly TechSkillReviewPoint[];
  readonly usageExample?: TechSkillUsageExample;
}
