import type { SkillEnrichmentPatch } from './types.js';
import { EXPANDED_PART2_ENRICHMENTS_PART1 } from './expandedPart2A.js';
import { EXPANDED_PART2_ENRICHMENTS_PART2 } from './expandedPart2B.js';
import { EXPANDED_PART2_ENRICHMENTS_PART3 } from './expandedPart2C.js';

export const EXPANDED_PART2_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  ...EXPANDED_PART2_ENRICHMENTS_PART1,
  ...EXPANDED_PART2_ENRICHMENTS_PART2,
  ...EXPANDED_PART2_ENRICHMENTS_PART3,
};
