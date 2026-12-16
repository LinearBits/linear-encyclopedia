# ![Tech Encyclopedia](docs/showcase/cover.svg)

**When would you choose PostgreSQL over SQLite?** Select PostgreSQL on the graph, follow its connections and compare the storage models, operational costs and trade-offs.

[**Explore the knowledge graph**](https://encyclopedia.linearbits.com/graph.html#postgresql) · [Features](#features) · [First contribution](#first-contribution) · [Run locally](#run-it-locally)

<a href="https://encyclopedia.linearbits.com/graph.html#postgresql">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/narrow.png">
    <img src="docs/showcase/network.png" alt="Knowledge graph centered on PostgreSQL, with outgoing connections to SQL, Node.js, Redis and other entries" width="100%">
  </picture>
</a>

## Features

- <img src="docs/showcase/search.svg" width="22" height="22" alt=""> **Look up a concept.** Search [160 entries](https://encyclopedia.linearbits.com/) across 15 categories, with examples and links to lessons.
- <img src="docs/showcase/map.svg" width="22" height="22" alt=""> **Follow a dependency.** Inspect what a technology needs, what works with it and what could replace it.
- <img src="docs/showcase/layers.svg" width="22" height="22" alt=""> **Plan a system.** Compare stacks, draft an architecture decision and prepare a launch checklist.
- <img src="docs/showcase/card.svg" width="22" height="22" alt=""> **Practice an explanation.** Try a timed interview, review flashcards or export a deck to Anki.

<a href="docs/showcase/workflow.svg">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/steps.svg">
    <img src="docs/showcase/workflow.svg" alt="Choose a tool → Compare options → Record a decision" width="100%">
  </picture>
</a>

<details>
<summary><strong>Reference, decisions and operations</strong></summary>

- Read decision guides, scaling limits, common mistakes, review questions, production checklists and incident playbooks.
- Use the comparison tool for two or three entries or open a curated matchup. Explore reference stacks, career roadmaps and dependency relationships.
- Draft an architecture decision record with rejected alternatives. Combine selected technologies into a launch audit with recovery steps.
- Search the glossary or filter the snippet collection by language. Connect entries to relevant [course lessons](#learn-it-in-a-course).

</details>

<details>
<summary><strong>Practice, personalization and developer tools</strong></summary>

- Run a timed scenario, reveal the rubric and grade your answer. Use spaced repetition or export to Anki.
- Keep bookmarks, notes and study progress in the browser. Switch between light, dark and blueprint views or print an entry.
- Use the [CLI](#encyclopedia-cli) to search, compare, audit and export Markdown. Import the [package exports](#package-exports) in a project or build the static preview.

</details>

<details>
<summary><strong>See a database comparison</strong></summary>

[Compare PostgreSQL, MySQL and SQLite](https://encyclopedia.linearbits.com/compare.html#postgresql-vs-mysql-vs-sqlite) side by side.

![Compare PostgreSQL, MySQL and SQLite side by side.](docs/showcase/compare.png)

</details>

## First contribution

Read the [PostgreSQL entry](https://encyclopedia.linearbits.com/entries/postgresql.html) next to [the database source](src/databases.ts). If an example is unclear, [report the entry and expected result](https://github.com/LinearBits/linear-encyclopedia/issues/new?template=content-error.yml). After [local setup](#run-it-locally), inspect your edit and run the tests.

```sh
npm run --silent cli -- entry postgresql
npm test
```

[Contributing](CONTRIBUTING.md) · [Open an issue](https://github.com/LinearBits/linear-encyclopedia/issues/new/choose) · [Discussions](https://github.com/LinearBits/linear-encyclopedia/discussions) · [Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [License map](LICENSE-MAP.md)

<details>
<summary><strong>Setup help</strong></summary>

Missing lesson IDs during the audit usually mean the [course packs](https://github.com/LinearBits/linear-courses) need to be built beside this checkout. See [the CLI guide](#encyclopedia-cli).

</details>

[Catalog](https://encyclopedia.linearbits.com/) · [PostgreSQL on a phone](docs/screenshots/postgresql-mobile.png) · [Source releases](https://github.com/LinearBits/linear-encyclopedia/releases) · [CLI](#encyclopedia-cli) · [Authoring](#authoring)

## Why this encyclopedia

Technology choices rarely fail on the feature list. They fail on the boundary nobody wrote down: the workload a database was never built for, the pool nobody sized, the cache that stampedes after a deploy. Every entry here starts from that decision and carries it through to the checks you run before launch and the playbook you open when it breaks.

- **Decide with boundaries.** Each entry says when to use the technology and when to avoid it, and rates its latency tier, operational complexity, learning curve and maturity.
- **Operate it.** Each entry has a production-readiness checklist and incident playbooks written as symptom, root cause and immediate mitigation.
- **Practice it.** Runnable examples, pitfalls, review points, interview prompts and a flashcard deck turn the reference into study material.
- **Learn it hands-on.** Entries that a LinearBits course teaches link straight to those lessons.

## What it covers

| Category | Entries | What it covers |
| --- | --- | --- |
| **Languages** | 23 | Systems, application, query and scripting languages. |
| **Frontend** | 31 | Browser UI frameworks, state libraries, build tooling and web performance. |
| **Backend** | 54 | Server runtimes, web frameworks, ORMs, durable workflows and service patterns. |
| **APIs** | 14 | REST, GraphQL, gRPC, WebSockets, OpenAPI contracts and RPC transport. |
| **Databases** | 24 | Relational, analytical, document, key-value, graph and vector storage engines. |
| **Data & Streaming** | 30 | Event logs, CDC, lakehouse table formats, distributed compute and ELT. |
| **Cloud** | 21 | Hyperscale clouds, serverless platforms, edge runtimes and managed infrastructure. |
| **DevOps & Infra** | 33 | Containers, orchestration, GitOps, IaC, CI/CD pipelines and Linux foundations. |
| **AI & ML** | 18 | Classical ML, deep learning frameworks, foundation models and hybrid RAG. |
| **Mobile** | 10 | Native iOS and Android platforms and cross-platform mobile UI toolkits. |
| **Architecture & Systems** | 25 | Distributed consensus, load balancing, rate limiting, caching and resilience. |
| **Security & Identity** | 11 | OAuth/OIDC, JWT, TLS/mTLS, secrets management, zero trust and OWASP defense. |
| **Testing & Quality** | 10 | Unit, integration and cross-browser end-to-end testing, and runtime schema validation. |
| **Observability & SRE** | 10 | Metrics, OpenTelemetry tracing, dashboards, SLO error budgets and telemetry. |
| **Concepts** | 21 | Cross-cutting engineering principles, complexity analysis and trade-offs. |

An entry can sit in several categories, so the counts add up to more than 160.

## What's inside

| | |
| --- | --- |
| **160 entries** | Every entry has at least two reasons to use it and two to avoid it, three pitfalls, three review points, three interview prompts, four cheat-sheet terms, three checklist items, two incident playbooks, two examples and three related entries. The build fails when one falls short. |
| **324 code examples** | In 39 languages and configuration formats, each with a note on what it shows. |
| **765 cheat-sheet terms** | Collected into an A–Z glossary that links back to each entry. |
| **640 interview prompts** | Each with answer notes, including a production scenario written for every entry. |
| **16 comparisons** | Head-to-head matchups such as PostgreSQL vs MySQL vs SQLite and Kafka vs RabbitMQ vs NATS, with per-dimension breakdowns, a winner by constraint and migration triggers. |
| **8 reference stacks** | Multi-layer production blueprints with a target SLO, trade-offs and failure drills. |
| **6 career roadmaps** | Four-stage paths from backend and distributed systems to security and identity, each stage with a milestone check. |
| **800 flashcards** | Synthesized from cheat sheets, decision boundaries and pitfalls. |
| **Course lesson links** | 22 entries link to 50 lessons across the seven LinearBits courses. |
| **160 vector marks** | A bespoke 24×24 SVG mark per entry, with no text or script. |
| **Offline snapshot** | A 160-entry catalog the LinearBits mobile app ships for offline reading. |

## Learn it in a course

`@linearbits/encyclopedia/course-links` connects entries to the Linear Pad lessons that teach them. A link means the lesson teaches or uses that technology or concept, so most entries have none.

| Entry | Lessons |
| --- | --- |
| **Go** | 10 Go (Micro) lessons: program shape, numeric conversions, slices and their capacity, maps, closures, goroutines with `WaitGroup` and channels, interfaces, bytes and runes, errors and tests. |
| **Java** | 11 Java (Micro) lessons: program shape, primitives and wrappers, casts and enums, `ArrayList`, `computeIfAbsent` and `merge`, lambdas, reference identity, interfaces and comparators, `ArrayDeque`, Unicode and builders, exceptions. |
| **Python** | 12 Python (Micro) lessons: script shape, `None` and type hints, list aliasing, `Counter` and `defaultdict`, `itertools`, signatures, closures, `functools.cache`, dataclasses and protocols, `deque`, strings and bytes, exceptions. |
| **SQL**, **PostgreSQL** | The three Data Structures SQL lessons: window-function ranking, joins and anti-joins, `WHERE` versus `HAVING`. |
| **System Design** | 10 Design lessons: an O(1) LRU cache, rate limiters, load balancing, capacity estimates, cache invalidation, consistent hashing, replication and quorums, idempotent retries, token buckets, and SLOs and percentiles. |
| **Caching** | The Design lessons on an O(1) LRU cache and on cache-aside reads with invalidation on writes. |
| **Memcached** | The Design lessons on cache-aside reads with invalidation on writes and on consistent hashing. |
| **Redis** | The Design lessons on cache-aside reads with invalidation on writes and on token buckets for distributed limits. |
| **Rate Limiting & Backpressure** | The Design lessons on per-key rate limiters and on token buckets for distributed limits. |
| **Load Balancing & Traffic Routing** | The Design lessons on assigning requests to servers and on consistent hashing. |
| **Distributed Systems** | The Design lessons on consistent hashing, replication with quorum reads, and idempotent retries. |
| **Apache Cassandra** | The Design lessons on consistent hashing and on replication with quorum reads. |
| **Event-Driven Architecture**, **Kafka**, **RabbitMQ** | Retries, queues, and idempotency keys (Design). |
| **Observability**, **Site Reliability Engineering (SRE)**, **Prometheus**, **Grafana** | Metrics, percentiles, and error budgets (Design). |
| **Concurrency** | Coordinating workers with `WaitGroup` and buffered channels (Go (Micro)), and thread-safe designs with atomic updates (Design). |
| **Big-O** | The recursion tree is the search space and spotting overlapping subproblems (Algorithms), and comparing growth rates (Calculus). |

```ts
import { LESSON_LINKS } from '@linearbits/encyclopedia/course-links';
// [{ entryId: 'python', lessonIds: ['python-micro-complete-script-output', …] }, …]
```

Lesson IDs are the item IDs that the `linear-course-*` packs publish in their `./review` inventories, and Learn opens each one at `/learn/studio?item=<id>`. The same list ships as `lessonLinks` in `catalog.json`.

At course level, `SKILL_COURSE_BRIDGES` gives 15 of these entries a `courseLinks` card for the course map that teaches them, such as `/learn/map/golang-tiny` for Go or `/learn/map/design` for Caching. Every bridge targets a course map Linear Pad serves.

## Interactive tools

`npm run pages:build` writes a standalone site to `preview/` that works straight from disk:

1. **Comparator** (`compare.html`): any two or three entries side by side, or one of the 16 curated matchups.
2. **Knowledge graph** (`graph.html`): all 160 entries and their `depends_on`, `pairs_with`, `alternative`, `prerequisite` and `related` edges.
3. **Reference stacks** (`stacks.html`): the 8 blueprints, layer by layer, with mastery tracking.
4. **Career roadmaps** (`roadmaps.html`): the 6 staged paths.
5. **ADR generator** (`adr.html`): draft an Architecture Decision Record from a chosen entry and its rejected alternatives.
6. **Launch auditor** (`audit.html`): one checklist and runbook pack for the technologies in a stack.
7. **Interview simulator** (`interview.html`): timed scenario drills with a rubric to reveal and self-grading.
8. **Flashcard trainer** (`flashcards.html`): spaced repetition over the 800 cards, with Anki export.
9. **Glossary** (`glossary.html`): the 765 cheat-sheet terms from A to Z.
10. **Snippet explorer** (`snippets.html`): the 324 examples, filtered by language.

Each entry page shows the decision guide, scale envelope, course lessons, checklist, playbooks, examples, cheat sheet and related entries, and keeps bookmarks, Studying or Mastered progress and private notes in the browser's `localStorage`. The site has a command palette (`⌘K` or `/`), `[` and `]` to move between entries, `?` for shortcuts, Auto, Light, Dark and Blueprint themes, print styles and JSON-LD `DefinedTerm` metadata.

## A tour of the encyclopedia

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/entry.webp" alt="The PostgreSQL entry with its kind, operations rating and scale envelope"></td>
    <td width="50%"><img src="docs/screenshots/course-links.webp" alt="The System Design entry listing the ten Design lessons that teach it"></td>
  </tr>
  <tr>
    <td><b>Entries.</b> Each entry opens with what the technology is, its scale envelope and a page outline from decision guide to personal notes.</td>
    <td><b>Learn it in a course.</b> Entries a LinearBits course teaches list those lessons and link straight to them.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/compare.webp" alt="The side-by-side comparator"></td>
    <td><img src="docs/screenshots/graph.webp" alt="The knowledge graph with PostgreSQL selected and its outbound relations"></td>
  </tr>
  <tr>
    <td><b>Compare.</b> Put two or three entries side by side, or open one of the curated matchups.</td>
    <td><b>Knowledge graph.</b> Follow depends-on, pairs-with, alternative and prerequisite edges across all 160 entries.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/interview.webp" alt="The interview simulator with a timed GraphQL N+1 drill"></td>
    <td><img src="docs/screenshots/flashcards.webp" alt="The spaced-repetition flashcard trainer"></td>
  </tr>
  <tr>
    <td><b>Interview drills.</b> Draw a timed scenario, write your answer, then reveal the rubric and grade yourself.</td>
    <td><b>Flashcards.</b> Review the 800-card deck with spaced repetition, or export it to Anki.</td>
  </tr>
</table>

## Encyclopedia CLI

For the full preview audit, build the sibling Courses packs and run `npm run pages:build` here.
The audit compares the browser search index, catalog, flashcards and mobile entries with the
current source data and checks lesson IDs against the built course inventories.

```bash
npm run --silent cli -- stats                          # catalog counts (--json supported)
npm run --silent cli -- search "pagedattention"        # ranked search across names, aliases, summaries and cheat sheets
npm run --silent cli -- entry go                       # one entry as Markdown, with its course lessons
npm run --silent cli -- compare postgresql cockroachdb dynamodb
npm run --silent cli -- adr valkey redis,memcached --context "High-QPS session and quota tier"
npm run --silent cli -- stacks                         # list the reference stacks, or pass a stack ID
npm run --silent cli -- roadmaps backend-distributed-systems
npm run --silent cli -- anki --out /tmp/anki.tsv        # the flashcards as an Anki TSV deck
npm run --silent cli -- markdown ebpf                  # or --all --out <dir> for every entry
npm run --silent cli -- audit                          # catalog and preview checks; pass entry IDs for a stack checklist
```

## Package exports

| Export | What it provides |
| --- | --- |
| `@linearbits/encyclopedia` | `TECH_SKILLS`, `TECH_SKILL_CATEGORIES`, `SKILL_COURSE_BRIDGES`, `synthesizeFlashcards` and the entry types. |
| `@linearbits/encyclopedia/marks` | `TECH_SKILL_MARKS`: the SVG mark and color of each entry. |
| `@linearbits/encyclopedia/comparisons` | `TECH_COMPARISONS`, `getComparisonById` and `getComparisonsForSkill`. |
| `@linearbits/encyclopedia/stacks` | `REFERENCE_STACKS`, `getStackById` and `getStacksForSkill`. |
| `@linearbits/encyclopedia/roadmaps` | `CAREER_ROADMAPS`, `getRoadmapById` and `getRoadmapsForSkill`. |
| `@linearbits/encyclopedia/course-links` | `LESSON_LINKS` and the `EncyclopediaLessonLink` type. |
| `@linearbits/encyclopedia/catalog.json` | Categories, normalized entries and `lessonLinks`: the catalog Linear Pad's API serves. |
| `@linearbits/encyclopedia/mobile.json` | The offline snapshot for the mobile app. |
| `@linearbits/encyclopedia/flashcards.json` | The synthesized flashcard deck. |

## How the encyclopedia reaches learners

This repository provides `@linearbits/encyclopedia` as a sibling checkout to [Linear Pad](https://linearbits.com) (`linear-bits`).

```mermaid
flowchart LR
  A["src/*.ts<br>entries, comparisons, stacks,<br>roadmaps, lesson links"] -->|"sibling checkout<br>@linearbits/encyclopedia"| B["Linear Pad build"]
  B --> C["API catalog<br>catalog.json"]
  B --> D["web app<br>encyclopedia pages and tools"]
  B --> M["mobile app<br>offline snapshot"]
  C --> E(["linearbits.com/learn/tech"])
  D --> E
```

## Run it locally

You need Node.js 24.19.0, the version in `.nvmrc`.

```bash
git clone https://github.com/LinearBits/linear-courses.git
npm --prefix linear-courses ci
npm --prefix linear-courses run build
git clone https://github.com/LinearBits/linear-encyclopedia.git
cd linear-encyclopedia
npm ci
npm test
npm run pages:build
```

`postinstall` uses an existing sibling `../linear-bits` checkout or downloads the [MIT SDK bundle](https://github.com/LinearBits/linear-courses/releases/download/release%2F2026-12-15-oss/linearbits-course-sdk.bundle) via curl. It verifies the SHA-256 digest and package tree IDs in `scripts/source-revisions.json`. Git and curl are required. To use an existing download, set `LINEARBITS_SOURCE_BUNDLE` to its path. No private host credentials are required.

`npm test` compiles `dist/`, builds the preview and checks course links against the pinned route inventory and sibling course lessons. Open `preview/index.html` directly, or serve `preview/` with any static server. Learn links point at `https://linearbits.com`; set `LINEAR_ENCYCLOPEDIA_APP_ORIGIN` to point them somewhere else, such as a local Linear Pad.

Check out the [LinearBits Courses](https://github.com/LinearBits/linear-courses) monorepo (`linear-courses`, containing `courses/{algorithms,data-structures,design,go,java,math,python}`) next to this one to check lesson links against all seven courses. `npm test` then verifies every linked lesson ID against the courses' inventories, and the preview and CLI show lesson titles. Run `npm ci` and `npm run build` in `linear-courses` first, because the TypeScript course inventories live in `dist/`. The test fails if any inventory is unavailable. A standalone `npm run pages:build` can still display lesson IDs without the sibling.

## Integration with Linear Pad

`linear-bits` mounts `../linear-encyclopedia` as a sibling repository (configured in `scripts/workspace/manifest.json`, `.github/workspace-revisions.json`, and `linear-bits.code-workspace`) and regenerates the API/mobile snapshots via:

```bash
npm --prefix web run export-tech-skills
npm --prefix web run check-tech-skills
```

## Repository layout

| Path | What it holds |
| --- | --- |
| `src/languages.ts`, `frameworks.ts`, `databases.ts`, `data.ts`, `cloud.ts`, `devops.ts`, `aiml.ts`, `concepts.ts`, `expanded.ts`, `additions.ts`, `frontier.ts` | The authored entries (barrels over modular parts under `src/{languages,frameworks,expanded,additions,frontier}/`). |
| `src/enrichment/`, `src/expandedEnrichment.ts` | Checklists, examples, pitfalls, review points, cheat-sheet terms and relations layered onto the entries. |
| `src/operational.ts` | Scale profiles and incident playbooks. |
| `src/interview/` | The production interview scenario for each entry. |
| `src/index.ts` | Assembles `TECH_SKILLS` from the entries and the layers above. |
| `src/categories.ts` | The 15 categories. |
| `src/marks.ts` | The vector marks. |
| `src/comparisons.ts`, `src/stacks.ts`, `src/roadmaps.ts` | Comparisons, reference stacks and career roadmaps. |
| `src/course-links.ts` | Lesson links into the LinearBits courses. |
| `src/courses.ts` | Course-map links (`SKILL_COURSE_BRIDGES`) for entries a Linear Pad course teaches. |
| `src/flashcards.ts` | The flashcard synthesizer. |
| `src/mobile.ts` | The mobile offline snapshot. |
| `src/types.ts` | Shared types. |
| `scripts/build-catalog.mjs` | Validates the catalog and writes `dist/catalog.json`, `dist/mobile.json` and `dist/flashcards.json`. |
| `scripts/build-pages.mjs`, `scripts/pages/` | Builds the standalone site in `preview/` from layout, entry, and tool-page builders. |
| `scripts/course-lessons.mjs` | Reads lesson IDs and titles from sibling course checkouts. |
| `scripts/cli.mjs`, `scripts/cli/` | The encyclopedia CLI (`npm run cli`) split into router, command handlers, and Markdown renderers. |
| `scripts/assets/`, `scripts/tools/` | The preview's client scripts, modular interactive tools (bundled into `preview/tools.js`), and styles. |
| `test/` | The encyclopedia rules. |

## Authoring

Add or edit an entry in the domain file that matches it, and put its checklist and any extra examples, pitfalls or relations in `src/enrichment/` (or `src/expandedEnrichment.ts` for the expanded entries). Its scale profile and incident playbooks come from `src/operational.ts`, which derives them from the entry's kind, categories, pitfalls and checklist unless you add an override or curated playbooks there. Every entry also needs an interview scenario in `src/interview/` and a mark in `src/marks.ts`. Keep published entry, category, comparison, stack and roadmap IDs stable: Learn URLs (`/learn/tech/<id>`), Content Studio records and learners' saved notes use them.

To link an entry to a course, add its ID and the lesson IDs to `src/course-links.ts`, reading the IDs from the course's `./review` inventory. Link a lesson only when it teaches or uses the technology or concept; an entry with no fitting lesson stays unlinked. A course-map bridge in `src/courses.ts` follows the same rule and must name a course map Linear Pad serves; the test lists them and where they come from.

## Quality checks

`npm test` fails when any of these break:

- Every entry carries its full set of decision, operations and study content, a valid documentation link, a mark and at least three related entries, and every entry is linked from at least one other.
- Comparisons, stacks, roadmaps and lesson links reference only real entries, and no lesson link repeats an entry or a lesson.
- Course bridges target only the course maps Linear Pad serves at `/learn/map/<id>`.
- All seven course inventories must be present, and every linked lesson ID must appear in one of them.
- The mobile snapshot mirrors every entry, and the flashcard deck matches its synthesizer.
- Every preview page renders, every local link resolves, and linked entries list their course lessons.
- The CLI commands run and the catalog audit passes.

## Contributing

Corrections and improvements are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), and use the **Content error** issue template to report a mistake. Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues as described in [SECURITY.md](SECURITY.md).

## License

The software, including executable code in `src/`, uses [AGPL-3.0-or-later](LICENSE) with the attribution terms in [NOTICE](NOTICE). Original entry text uses [CC BY-NC-SA 4.0](LICENSE-CONTENT.md) and original artwork uses [CC BY-NC-ND 4.0](LICENSE-CONTENT.md). These distinctions also apply to generated catalogs and exports. Third-party logos retain their owners’ rights. See the [license map](LICENSE-MAP.md) and [commercial licensing](COMMERCIAL-LICENSE.md).
