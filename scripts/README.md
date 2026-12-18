# Scripts Index (`linear-encyclopedia/scripts/`)

| Path | Purpose |
| --- | --- |
| `check-arch.mjs` | `src/` boundary isolation, cycle detection, doc link verification, and logic file-size ratchet (`npm run arch`) |
| `fileSizeRatchet.mjs` | Shrink-only ceiling table for non-catalog logic/script files (>600 LOC) |
| `prepare-linear-bits.mjs` | Stages pinned sibling sources from `../linear-bits` (`npm run prepare:sources`) |
| `build-catalog.mjs` | Emits `dist/catalog.json`, `skill-extras.json`, `mobile.json`, and `flashcards.json` (`npm run build`) |
| `build-pages.mjs` | Builds the static encyclopedia preview site under `preview/` (`npm run pages:build`) |
| `cli.mjs` & `cli/` | Interactive/CLI lookup, search, and readiness tools (`npm run cli`) |
| `skillProjection.mjs`, `search.mjs`, `readiness.mjs`, `course-lessons.mjs`, `anki.mjs`, `site-notices.mjs` | Shared projection, ranking, readiness audit, course link, Anki export, and notice helpers |
| `pages/`, `tools/`, `assets/`, `vendor/` | Static page renderers, interactive browser tools, stylesheet/JS assets, and vendored portable helpers |
