import type { TechSkillDef } from './types.js';
import { ADDITION_SKILLS_PART1 } from './additions/part1.js';
import { ADDITION_SKILLS_PART2 } from './additions/part2.js';

export const ADDITION_SKILLS: readonly TechSkillDef[] = [
  ...ADDITION_SKILLS_PART1,
  ...ADDITION_SKILLS_PART2,
];
