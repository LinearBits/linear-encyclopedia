import type { TechSkillDef } from './types.js';
import { FRONTIER_SKILLS_PART1 } from './frontier/part1.js';
import { FRONTIER_SKILLS_PART2 } from './frontier/part2.js';

export const FRONTIER_SKILLS: readonly TechSkillDef[] = [
  ...FRONTIER_SKILLS_PART1,
  ...FRONTIER_SKILLS_PART2,
];
