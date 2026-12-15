import type { TechSkillEnrichment } from './enrichment/types.js';
import { EXPANDED_ENRICHMENT_PART1 } from './enrichment/expandedBasePart1.js';
import { EXPANDED_ENRICHMENT_PART2 } from './enrichment/expandedBasePart2.js';

export const EXPANDED_ENRICHMENT: Readonly<Record<string, TechSkillEnrichment>> = {
  ...EXPANDED_ENRICHMENT_PART1,
  ...EXPANDED_ENRICHMENT_PART2,
};
