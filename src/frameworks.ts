import type { TechSkillDef } from './types.js';
import { FRAMEWORKS_PART1 } from './frameworks/part1.js';
import { FRAMEWORKS_PART2 } from './frameworks/part2.js';

export const FRAMEWORKS: readonly TechSkillDef[] = [
  ...FRAMEWORKS_PART1,
  ...FRAMEWORKS_PART2,
];
