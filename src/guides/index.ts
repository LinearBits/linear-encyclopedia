import type { TechGuide } from './types.js';

export { guideQuestionId } from './types.js';
export type {
  TechGuide,
  TechGuideCheck,
  TechGuideConcept,
  TechGuideExample,
  TechGuideInsight,
  TechGuideSummary,
  TechGuideTable,
} from './types.js';

/** One module per guide, so a page downloads only the guide it opens. */
const GUIDE_MODULES: Readonly<Record<string, () => Promise<{ readonly guide: TechGuide }>>> = {
  react: () => import('./react.js'),
};

export const GUIDE_ENTRY_IDS: readonly string[] = Object.keys(GUIDE_MODULES);

export async function loadTechGuide(entryId: string): Promise<TechGuide | null> {
  const load = Object.hasOwn(GUIDE_MODULES, entryId) ? GUIDE_MODULES[entryId] : undefined;
  return load ? (await load()).guide : null;
}
