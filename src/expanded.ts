import type { TechSkillDef } from './types.js';
import { EXPANDED_ENRICHMENT } from './expandedEnrichment.js';
import { EXPANDED_SKILL_BASE_PART1 } from './expanded/part1.js';
import { EXPANDED_SKILL_BASE_PART2 } from './expanded/part2.js';
import { EXPANDED_SKILL_BASE_PART3 } from './expanded/part3.js';

const EXPANDED_SKILL_BASE: readonly TechSkillDef[] = [
  ...EXPANDED_SKILL_BASE_PART1,
  ...EXPANDED_SKILL_BASE_PART2,
  ...EXPANDED_SKILL_BASE_PART3,
];

export const EXPANDED_SKILLS: readonly TechSkillDef[] = EXPANDED_SKILL_BASE.map((skill) => {
  const extra = EXPANDED_ENRICHMENT[skill.id];
  if (!extra) return skill;

  return {
    ...skill,
    whenToUse: [
      ...(skill.whenToUse ?? []),
      ...(extra.whenToUseExtra ? [extra.whenToUseExtra] : []),
    ],
    pitfalls: [...(skill.pitfalls ?? []), ...(extra.pitfallExtra ? [extra.pitfallExtra] : [])],
    interviewAngles: [
      ...(skill.interviewAngles ?? []),
      ...(extra.interviewAngleExtra ? [extra.interviewAngleExtra] : []),
    ],
    reviewPoints: extra.reviewPoints,
    usageExamples: [
      ...(skill.usageExamples ?? []),
      ...(extra.usageExample ? [extra.usageExample] : []),
    ],
  };
});
