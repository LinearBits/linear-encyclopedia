// Shared types for the Tech Skills Knowledge Base.

export type TechSkillKind =
  | 'language'
  | 'framework'
  | 'library'
  | 'tool'
  | 'platform'
  | 'cloud'
  | 'database'
  | 'concept'
  | 'skill';

export type TechSkillRelationKind =
  | 'depends_on'
  | 'related'
  | 'alternative'
  | 'prerequisite'
  | 'pairs_with';

export type LatencyTier =
  | 'sub-ms'
  | 'low-ms'
  | 'tens-ms'
  | 'batch-seconds'
  | 'compile-time';

export type OpsComplexityTier = 'low' | 'moderate' | 'high';

export type LearningCurveTier = 'gentle' | 'moderate' | 'steep';

export type MaturityTier = 'foundational' | 'mainstream' | 'emerging';

export interface TechSkillScaleProfile {
  readonly latencyTier: LatencyTier;
  readonly opsComplexity: OpsComplexityTier;
  readonly learningCurve: LearningCurveTier;
  readonly maturity: MaturityTier;
  readonly bestForWorkload: string;
}

export interface TechSkillIncidentPlaybook {
  readonly symptom: string;
  readonly rootCause: string;
  readonly mitigation: string;
}

export interface TechSkillCourseBridge {
  readonly courseSlug: string;
  readonly title: string;
  readonly path: string;
  readonly focus: string;
}

export interface TechSkillUsageExample {
  readonly title: string;
  readonly lang?: string;
  readonly code?: string;
  readonly note?: string;
}

export interface TechSkillReviewPoint {
  readonly point: string;
  readonly detail?: string;
}

export interface TechSkillPitfall {
  readonly title: string;
  readonly detail?: string;
}

export interface TechSkillInterviewAngle {
  readonly prompt: string;
  readonly notes?: string;
}

export interface TechSkillCheatSheetEntry {
  readonly term: string;
  readonly meaning: string;
}

export interface TechSkillRelation {
  readonly toId: string;
  readonly kind: TechSkillRelationKind;
}

export interface TechSkillCategoryDef {
  readonly id: string;
  readonly title: string;
  readonly summary?: string;
  readonly icon?: string;
}

export interface TechSkillDef {
  readonly id: string;
  readonly name: string;
  readonly lexiconName?: string;
  readonly kind: TechSkillKind;
  readonly categoryIds: readonly string[];
  readonly aliases?: readonly string[];
  readonly summary: string;
  readonly description?: string;
  readonly whenToUse?: readonly string[];
  readonly whenNot?: readonly string[];
  readonly pitfalls?: readonly TechSkillPitfall[];
  readonly interviewAngles?: readonly TechSkillInterviewAngle[];
  readonly cheatSheet?: readonly TechSkillCheatSheetEntry[];
  readonly docsUrl?: string;
  readonly usageExamples?: readonly TechSkillUsageExample[];
  readonly reviewPoints?: readonly TechSkillReviewPoint[];
  readonly productionChecklist?: readonly string[];
  readonly scaleProfile?: TechSkillScaleProfile;
  readonly incidentPlaybooks?: readonly TechSkillIncidentPlaybook[];
  readonly courseLinks?: readonly TechSkillCourseBridge[];
  readonly related?: readonly TechSkillRelation[];
  readonly icon?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}
