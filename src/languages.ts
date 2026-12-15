import type { TechSkillDef } from './types.js';
import { LANGUAGES_PART1 } from './languages/part1.js';
import { LANGUAGES_PART2 } from './languages/part2.js';

export const LANGUAGES: readonly TechSkillDef[] = [
  ...LANGUAGES_PART1,
  ...LANGUAGES_PART2,
];
