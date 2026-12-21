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
  'auth-oauth': () => import('./auth-oauth.js'),
  caching: () => import('./caching.js'),
  concurrency: () => import('./concurrency.js'),
  css: () => import('./css.js'),
  'distributed-systems': () => import('./distributed-systems.js'),
  docker: () => import('./docker.js'),
  go: () => import('./go.js'),
  'http-networking': () => import('./http-networking.js'),
  java: () => import('./java.js'),
  javascript: () => import('./javascript.js'),
  kafka: () => import('./kafka.js'),
  kubernetes: () => import('./kubernetes.js'),
  llms: () => import('./llms.js'),
  nextjs: () => import('./nextjs.js'),
  nodejs: () => import('./nodejs.js'),
  postgresql: () => import('./postgresql.js'),
  python: () => import('./python.js'),
  react: () => import('./react.js'),
  redis: () => import('./redis.js'),
  rest: () => import('./rest.js'),
  sql: () => import('./sql.js'),
  'system-design': () => import('./system-design.js'),
  typescript: () => import('./typescript.js'),
  'web-performance': () => import('./web-performance.js'),
  'web-security': () => import('./web-security.js'),
};

export const GUIDE_ENTRY_IDS: readonly string[] = Object.keys(GUIDE_MODULES);

export async function loadTechGuide(entryId: string): Promise<TechGuide | null> {
  const load = Object.hasOwn(GUIDE_MODULES, entryId) ? GUIDE_MODULES[entryId] : undefined;
  return load ? (await load()).guide : null;
}
