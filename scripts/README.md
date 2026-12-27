# Scripts

The build, the preview site, the command line and the checks. All of them are Node.js modules without npm dependencies. [Development](../docs/DEVELOPMENT.md#commands) lists the npm commands, and [Architecture](../docs/ARCHITECTURE.md) explains the build.

## Build

| File | Purpose | Run with |
| --- | --- | --- |
| `build-catalog.mjs` | Validates every entry and writes `catalog.json`, `skill-extras.json`, `interview-questions.json`, `resume-signals.json`, `flashcards.json` and `mobile.json` to `dist/`. | `npm run build` |
| `build-pages.mjs` | Writes the static site to `preview/`. | `npm run pages:build` |
| `pages/` | Templates for the catalog, category, entry and tool pages. | |
| `tools/` | Browser code of the interactive tools, bundled into `preview/tools.js`. | |
| `assets/` | The site's search script and stylesheet. | |
| `skillProjection.mjs` | The normalized shape of an entry in the catalog, search index and tools. | |
| `course-lessons.mjs` | Reads lesson IDs and titles from `../linear-courses`. | |
| `site-notices.mjs` | Copies the license notices into the site and adds the source link. | |

## Command line

| File | Purpose |
| --- | --- |
| `cli.mjs` | Parses arguments and selects a command. |
| `cli/commands.mjs`, `cli/renderers.mjs` | The commands and their Markdown output. |
| `search.mjs` | Ranking, shared with the site's search. |
| `readiness.mjs` | Launch checklists, shared with the site's launch auditor. |
| `anki.mjs` | The Anki export format. |

The [command reference](../docs/DEVELOPMENT.md#command-line) lists every argument.

## Checks

| File | Purpose |
| --- | --- |
| `check-arch.mjs` | Fails when `src/` imports from outside itself, when imports form a cycle, when a documentation link is broken or when a logic file is too long. Run it with `npm run arch`. |
| `fileSizeRatchet.mjs` | The 600-line limit for logic files and the list of exceptions, which may only shrink. |

## SDK source

| File | Purpose |
| --- | --- |
| `prepare-linear-bits.mjs` | Links `@linearbits/sdk` from `LINEAR_BITS_ROOT`, a `../linear-bits` checkout, the local cache or a verified download, in that order. |
| `pin-linear-bits.mjs` | Moves `source-revisions.json` to a committed revision of a local `linear-bits` checkout. |
| `lib/linear-bits-source.mjs` | Reads `source-revisions.json`, checks host checkout drift and verifies cached Git objects. |
| `postinstall.mjs` | Runs the preparation after `npm ci`. It does nothing when `LINEARBITS_SKIP_PREPARE_SOURCES=1` is set or `dist/` already exists. |
| `source-revisions.json` | The pinned commit, package tree IDs, bundle address and checksum. |
| `vendor/` | Helpers copied from linear-bits and linear-courses. Edit them there, not here. |

[Source preparation](../docs/ARCHITECTURE.md#source-preparation) describes how the pin is verified.
