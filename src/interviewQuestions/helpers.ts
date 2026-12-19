import type {
  InterviewQuestionDifficulty,
  InterviewQuestionKind,
  TechSkillInterviewQuestion,
} from '../types.js';

export type CuratedQuestionSeed = readonly [
  slug: string,
  kind: InterviewQuestionKind,
  difficulty: InterviewQuestionDifficulty,
  question: string,
  whyAsked: string,
  keyPoints: readonly string[],
  conciseAnswer: string,
  deepAnswer: string,
  redFlags: readonly string[],
  followUps: readonly string[],
  roles?: readonly string[],
];

export function buildCuratedQuestions(
  skillId: string,
  seeds: readonly CuratedQuestionSeed[],
): readonly TechSkillInterviewQuestion[] {
  return seeds.map(
    ([
      slug,
      kind,
      difficulty,
      question,
      whyAsked,
      keyPoints,
      conciseAnswer,
      deepAnswer,
      redFlags,
      followUps,
      roles,
    ]) => ({
      id: `${skillId}-${slug}`,
      kind,
      difficulty,
      question,
      whyAsked,
      keyPoints,
      conciseAnswer,
      deepAnswer,
      redFlags,
      followUps,
      ...(roles?.length ? { roles } : {}),
      source: 'curated' as const,
    }),
  );
}
