import type { TechSkillDef } from '../types.js';
import { LANGUAGE_INTERVIEW_DRILLS } from './languages.js';
import { FRAMEWORK_INTERVIEW_DRILLS } from './frameworks.js';
import { DATA_INTERVIEW_DRILLS } from './data.js';
import { PLATFORM_INTERVIEW_DRILLS } from './platform.js';
import { CONCEPT_INTERVIEW_DRILLS } from './concepts.js';
import { TOOL_INTERVIEW_DRILLS } from './tools.js';
import { ADDITION_INTERVIEW_DRILLS } from './additions.js';
import { FRONTIER_INTERVIEW_DRILLS } from './frontier.js';

export const INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  ...LANGUAGE_INTERVIEW_DRILLS,
  ...FRAMEWORK_INTERVIEW_DRILLS,
  ...DATA_INTERVIEW_DRILLS,
  ...PLATFORM_INTERVIEW_DRILLS,
  ...CONCEPT_INTERVIEW_DRILLS,
  ...TOOL_INTERVIEW_DRILLS,
  ...ADDITION_INTERVIEW_DRILLS,
  ...FRONTIER_INTERVIEW_DRILLS,
};

export function enrichInterviewSkill(skill: TechSkillDef): TechSkillDef {
  const drill = INTERVIEW_DRILLS[skill.id];
  if (!drill) return skill;
  return {
    ...skill,
    interviewAngles: [
      { prompt: drill[0], notes: drill[1] },
      ...(skill.interviewAngles ?? []).filter((angle) => angle.prompt !== drill[0]),
      {
        prompt: `Where have you used ${skill.name}, and what decision can you defend from that experience?`,
        notes: `Use a real project or clearly label a practice exercise. Describe the constraint, your own contribution, why ${skill.name} fit, one alternative you considered, and the result you actually observed. Tie your explanation to this review point: “${skill.reviewPoints?.[0]?.point ?? 'a core concept'}”. Do not invent metrics or claim team work as your own. Follow-up: what would you change if you repeated the project?`,
      },
    ],
  };
}
