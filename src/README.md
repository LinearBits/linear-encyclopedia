# Encyclopedia Source Modules

Typed reference entries, comparisons, roadmaps, flashcards, interview guides, and plugin export
backing the LinearBits Encyclopedia pack. See [docs/README.md](../docs/README.md) and
[AGENTS.md](../AGENTS.md) for package boundaries and verification (`make check`).

## Layout

- `index.ts` & `plugin.ts` — Public barrel and Learn plugin descriptor.
- `types.ts`, `categories.ts`, `course-links.ts`, `courses.ts`, `marks.ts` — Shared schemas,
  taxonomy, course cross-links, and metadata marks.
- Domain catalogs — `aiml.ts`, `cloud.ts`, `concepts.ts`, `data.ts`, `databases.ts`, `devops.ts`,
  `mobile.ts`, `operational.ts`, `stacks.ts`, `comparisons.ts`, `roadmaps.ts`, `flashcards.ts`.
- Subdirectory modules — `additions/`, `enrichment/`, `expanded/`, `frameworks/`, `frontier/`,
  `interview/`, and `languages/` (each paired with a root aggregator `.ts` file).
