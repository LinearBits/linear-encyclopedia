import type { TechSkillDef, TechSkillInterviewQuestion } from '../types.js';
import { CURATED_LANGS_1 } from './curated1.js';
import { CURATED_SET_2 } from './curated2.js';
import { CURATED_SET_3 } from './curated3.js';
import { CURATED_SET_4 } from './curated4.js';
import { CURATED_SET_5 } from './curated5.js';
import { CURATED_SET_6 } from './curated6.js';
import { CURATED_SET_7 } from './curated7.js';
import { CURATED_SET_8 } from './curated8.js';
import { CURATED_SET_9 } from './curated9.js';
import { deriveInterviewQuestions } from './derive.js';

export const CURATED_INTERVIEW_QUESTIONS: Readonly<
  Record<string, readonly TechSkillInterviewQuestion[]>
> = {
  ...CURATED_LANGS_1,
  ...CURATED_SET_2,
  ...CURATED_SET_3,
  ...CURATED_SET_4,
  ...CURATED_SET_5,
  ...CURATED_SET_6,
  ...CURATED_SET_7,
  ...CURATED_SET_8,
  ...CURATED_SET_9,
};

export function enrichInterviewQuestions(skill: TechSkillDef): TechSkillDef {
  if (skill.interviewQuestions?.length) return skill;
  const curated = CURATED_INTERVIEW_QUESTIONS[skill.id];
  return {
    ...skill,
    interviewQuestions: curated ?? deriveInterviewQuestions(skill),
  };
}
