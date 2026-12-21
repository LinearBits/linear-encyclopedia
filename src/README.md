# Source modules

The content of the encyclopedia as typed TypeScript data. [`index.ts`](index.ts) joins these modules into `TECH_SKILLS`; [Architecture](../docs/ARCHITECTURE.md#from-source-to-entry) explains the steps, and [Author an entry](../docs/AUTHORING.md) shows how to edit them.

Code here imports only from `src/`, and `npm run arch` rejects a relative import that leaves the directory. The one package import is `@linearbits/sdk/plugin` in `plugin.ts`.

## Entries

| Module | Content |
| --- | --- |
| `languages.ts`, `frameworks.ts`, `databases.ts`, `data.ts`, `cloud.ts`, `devops.ts`, `aiml.ts`, `concepts.ts` | The core entries by domain. |
| `expanded.ts`, `additions.ts`, `frontier.ts` | Later entries across all domains. |
| `categories.ts` | The 15 categories. |
| `types.ts` | The type of every record. See the [entry schema](../docs/AUTHORING.md#entry-schema). |

A module with a directory of the same name, such as `languages/`, only joins the parts in that directory. Edit the parts.

## Layers

| Module | Adds to each entry |
| --- | --- |
| `enrichment/`, `expandedEnrichment.ts` | Checklists, and extra examples, pitfalls, review points, terms and relations. |
| `operational.ts` | Scale profiles and incident playbooks. |
| `interview/` | One production interview scenario. |
| `interviewQuestions/` | Structured interview questions: curated sets, and `derive.ts` for the other entries. |
| `resumeSignals/` | What the skill looks like on a resume, with overrides in `overrides.ts`. |

## Related collections

| Module | Content |
| --- | --- |
| `guides/` | One study guide per file, registered in `guides/index.ts`. |
| `comparisons.ts`, `stacks.ts`, `roadmaps.ts` | Comparisons, reference stacks and career roadmaps. |
| `course-links.ts` | Links from entries to single lessons. |
| `courses.ts` | Links from entries to whole course maps. |
| `marks.ts` | The vector mark and color of each entry. |
| `flashcards.ts` | Generates the flashcards from the entries. |
| `mobile.ts` | The compact offline snapshot. |
| `plugin.ts` | The manifest that LinearBits registers. |
