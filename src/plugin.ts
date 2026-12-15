import { definePlugin } from '@linearbits/sdk/plugin';

/**
 * Canonical `@linearbits/sdk/plugin` manifest for the Tech Encyclopedia pack.
 * Content exports (`TECH_SKILLS`, `./marks`, `./comparisons`, `./stacks`,
 * `./roadmaps`, `./course-links`, `./catalog.json`, `./mobile.json`) remain
 * intact at their existing subpaths.
 */
export const plugin = definePlugin({
  id: 'encyclopedia',
  apiVersion: 1,
  version: '1.3.1',
  kind: 'encyclopedia',
  displayName: 'Tech Encyclopedia',
  description:
    '160 entries on languages, frameworks, databases, cloud, security, AI/ML and architecture.',
  requires: ['learn'],
});

export default plugin;
