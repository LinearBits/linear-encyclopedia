import type { InterviewQuestionDifficulty } from '../types.js';

/** A recall question answered by the concept it sits in. */
export interface TechGuideCheck {
  /** Permanent slug. Learners' review schedules refer to it. */
  readonly id: string;
  readonly question: string;
  /** What a strong candidate says out loud, in one to four sentences. */
  readonly answer: string;
  /** The separate things the answer has to mention. */
  readonly points: readonly string[];
}

export interface TechGuideExample {
  readonly title: string;
  readonly lang: string;
  readonly code: string;
  /** What to notice in the code. */
  readonly note: string;
}

export interface TechGuideTable {
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

export interface TechGuideConcept {
  readonly id: string;
  readonly title: string;
  readonly level: InterviewQuestionDifficulty;
  /** The concept in one sentence. */
  readonly gist: string;
  /** Paragraphs. Inline `code` and **bold** only. */
  readonly body: readonly string[];
  readonly example?: TechGuideExample;
  readonly table?: TechGuideTable;
  /** The mistake people make here, and what goes wrong. */
  readonly trap: string;
  readonly checks: readonly TechGuideCheck[];
}

/** Something experience teaches that the documentation does not say outright. */
export interface TechGuideInsight {
  readonly title: string;
  readonly detail: string;
}

/** A study guide for one entry: its text, and the questions that text prepares you for. */
export interface TechGuide {
  readonly entryId: string;
  /** Month the facts were last checked, as YYYY-MM. */
  readonly reviewed: string;
  /** Versions or scope the guide covers. */
  readonly scope: string;
  /** The mental model everything else hangs on. */
  readonly model: string;
  readonly concepts: readonly TechGuideConcept[];
  readonly insights: readonly TechGuideInsight[];
}

/** What a page needs to list a guide without loading its text. */
export interface TechGuideSummary {
  readonly reviewed: string;
  readonly scope: string;
  readonly minutes: number;
  readonly concepts: readonly {
    readonly id: string;
    readonly title: string;
    readonly level: InterviewQuestionDifficulty;
    readonly checkIds: readonly string[];
  }[];
}

/** The catalog-wide ID of a guide question. */
export function guideQuestionId(entryId: string, checkId: string): string {
  return `${entryId}-guide-${checkId}`;
}
