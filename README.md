# ![Tech Encyclopedia](docs/showcase/cover.svg)

A reference of 160 technologies for engineers who have to choose one, run it in production and explain the choice.

[**Read it online**](https://encyclopedia.linearbits.com/) · [Features](#features) · [What it covers](#what-it-covers) · [Run locally](#run-it-locally) · [Command line](#encyclopedia-cli) · [How it works](#how-it-works) · [Documentation](#documentation) · [First contribution](#first-contribution)

[![License: AGPL-3.0-or-later code, CC BY-NC-SA 4.0 content](https://img.shields.io/badge/license-AGPL--3.0%20code%20%7C%20CC%20BY--NC--SA%204.0%20content-2563eb)](LICENSE-MAP.md)
[![Node.js 24.19 or later](https://img.shields.io/badge/node-%3E%3D24.19-5fa04e)](.nvmrc)

<a href="https://encyclopedia.linearbits.com/graph.html#postgresql">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/narrow.png">
    <img src="docs/showcase/network.png" alt="Knowledge graph centered on PostgreSQL, with outgoing connections to SQL, Node.js, Redis and other entries" width="100%">
  </picture>
</a>

**When would you choose PostgreSQL over SQLite?** Select [PostgreSQL on the graph](https://encyclopedia.linearbits.com/graph.html#postgresql), follow its connections and compare the storage models, operational costs and trade-offs.

Technology choices rarely fail on the feature list. They fail on a limit nobody wrote down: the workload a database was never built for, the pool nobody sized, the cache that stampedes after a deploy. Each entry starts from that decision and carries it through to the checks before launch and the playbook for when something breaks.

This repository holds the entries and the tools that turn them into a static site, a command line and a typed package. [LinearBits](https://github.com/LinearBits/linear-bits), a source-available learning and business platform, reads the same package into its [technology reference](https://linearbits.com/learn/tech).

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

- Read a study guide with worked examples and common mistakes, and answer the interview questions beside each concept.
- Run a timed scenario, reveal the rubric and grade your answer. Use spaced repetition or export to Anki.
- Use structured interview questions with a short answer, a full answer, red flags and follow-ups, and see what each skill looks like on a resume. These two collections are in the [package data](#package-exports) and on [LinearBits](https://linearbits.com/learn/tech), not on the public site or in the CLI.
- Keep bookmarks, notes and study progress in the browser. Switch between light, dark and blueprint views or print an entry.
- Use the [CLI](#encyclopedia-cli) to search, compare, audit and export Markdown. Import the [package exports](#package-exports) in a project or build the static preview.

</details>

<details>
<summary><strong>See a database comparison</strong></summary>

[Compare PostgreSQL, MySQL and SQLite](https://encyclopedia.linearbits.com/compare.html#postgresql-vs-mysql-vs-sqlite) side by side.

![Compare PostgreSQL, MySQL and SQLite side by side.](docs/showcase/compare.png)

</details>

## What it covers

| Category | Entries | What it covers |
| --- | ---: | --- |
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
| **324 code examples** | In 39 languages and configuration formats, each with a note on what it does. |
| **765 cheat-sheet terms** | Collected into an A–Z glossary that links back to each entry. |
| **640 interview prompts** | Each with answer notes, including a production scenario written for every entry. |
| **843 interview questions** | Structured questions with a short answer, a full answer, red flags and follow-ups. 43 entries have curated sets, 258 questions in all; the rest are generated from the entry. |
| **25 study guides** | Languages, frontend, backend, databases, systems, infrastructure and LLMs, from the mental model to senior questions: 348 concepts and 690 questions with answers. Read them on the [public site](https://encyclopedia.linearbits.com/guides/index.html). |
| **160 resume profiles** | For each entry: signals at three levels, strong and weak bullet patterns, and questions that verify the claim. |
| **16 comparisons** | Head-to-head matchups such as PostgreSQL vs MySQL vs SQLite and Kafka vs RabbitMQ vs NATS, with per-dimension breakdowns, a winner by constraint and migration triggers. |
| **8 reference stacks** | Multi-layer production blueprints with a target SLO, trade-offs and failure drills. |
| **6 career roadmaps** | Four-stage paths from backend and distributed systems to security and identity, each stage with a milestone check. |
| **800 flashcards** | Synthesized from cheat sheets, decision boundaries and pitfalls. |
| **Course lesson links** | 22 entries link to 50 lessons across the seven LinearBits courses. |
| **160 vector marks** | A bespoke 24×24 SVG mark per entry, with no text or script. |
| **Offline snapshot** | A compact catalog of all 160 entries for offline reading, used by the LinearBits mobile app. |

## Learn it in a course

22 entries link to 50 lessons in the [LinearBits courses](https://github.com/LinearBits/linear-courses). A link means that the lesson teaches or uses the technology, so most entries have none.

| Entry | Lessons |
| --- | --- |
| **Go**, **Java**, **Python** | 10, 11 and 12 lessons in the course for that language, from program shape to error handling. |
| **System Design** | 10 lessons, from an O(1) LRU cache to quorums, token buckets and service-level objectives. |
| **SQL**, **PostgreSQL** | Window-function ranking, joins and anti-joins, and `WHERE` versus `HAVING`. |
| **Caching**, **Redis**, **Memcached** | An LRU cache, cache-aside reads with invalidation, consistent hashing and token buckets. |
| **Rate Limiting & Backpressure**, **Load Balancing & Traffic Routing** | Per-key limiters and distributed limits; assigning requests to servers and consistent hashing. |
| **Distributed Systems**, **Apache Cassandra** | Consistent hashing, quorum reads and idempotent retries. |
| **Event-Driven Architecture**, **Kafka**, **RabbitMQ** | Retries, queues and idempotency keys. |
| **Observability**, **Site Reliability Engineering**, **Prometheus**, **Grafana** | Metrics, percentiles and error budgets. |
| **Concurrency**, **Big-O** | Worker coordination and thread-safe designs; recursion trees, overlapping subproblems and growth rates. |

15 of these entries also link to a whole course map. [Course links](docs/ARCHITECTURE.md#course-links) explains both kinds, and [Author an entry](docs/AUTHORING.md#link-an-entry-to-a-course) shows how to add one.

## Interactive tools

The [public site](https://encyclopedia.linearbits.com/) and a local build have the same ten tools:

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

## Run it locally

You need Node.js 24.19.0 or later, Git and curl. You do not need a GitHub account.

```sh
git clone https://github.com/LinearBits/linear-encyclopedia.git
cd linear-encyclopedia
npm ci
npm run --silent cli -- compare postgresql cockroachdb dynamodb
```

`npm ci` downloads a checksum-verified copy of the MIT-licensed LinearBits SDK and builds it. The last command compares the three databases by dimension, then prints their operating ratings and when to use or avoid each one.

To build the site and read it in your browser:

```sh
LINEARBITS_ALLOW_MISSING_LESSONS=1 npm run pages:build
```

The build ends with `Preview:` and the path of `preview/index.html`. Open that file; no server is needed. The variable lets the build finish without the course packs, so course links show lesson IDs instead of titles. For titles, and to run the tests, [build linear-courses beside this checkout](docs/DEVELOPMENT.md#set-up).

## Encyclopedia CLI

```sh
npm run --silent cli -- stats                          # counts of entries, examples, terms and links
npm run --silent cli -- search "pagedattention"        # ranked search across names, aliases, summaries and terms
npm run --silent cli -- entry go                       # one entry as Markdown, with its course lessons
npm run --silent cli -- adr valkey redis,memcached --context "High-QPS session and quota tier"
npm run --silent cli -- audit postgresql redis         # a launch checklist and runbooks for these technologies
npm run --silent cli -- anki --out anki.tsv            # the flashcards as an Anki deck
```

The CLI also lists stacks and roadmaps, exports every entry as Markdown and audits the built preview. The [command reference](docs/DEVELOPMENT.md#command-line) has all arguments and options.

## Package exports

`@linearbits/encyclopedia` is a typed ES module package with no runtime dependencies. It is not on npm: use a checkout, or run `npm pack` here and install the tarball.

```ts
import { TECH_SKILLS } from '@linearbits/encyclopedia';
import { getComparisonsForSkill } from '@linearbits/encyclopedia/comparisons';

const redis = TECH_SKILLS.find((entry) => entry.id === 'redis');
console.log(redis?.whenNot, getComparisonsForSkill('redis').map((item) => item.title));
```

| Export | What it provides |
| --- | --- |
| `@linearbits/encyclopedia` | Entries, categories, course-map links, curated interview questions, the flashcard generator and all types. |
| `/marks`, `/comparisons`, `/stacks`, `/roadmaps`, `/course-links`, `/guides` | Vector marks, comparisons, reference stacks, roadmaps, lesson links and study guides. |
| `/catalog.json`, `/skill-extras.json`, `/interview-questions.json`, `/resume-signals.json`, `/flashcards.json`, `/mobile.json`, `/guides.json` | The same data as JSON for other languages and tools. |
| `/plugin` | The manifest that LinearBits registers. |

[Architecture](docs/ARCHITECTURE.md#package-exports) lists every name and file.

## How it works

```mermaid
flowchart LR
  A["Entries in src/<br>one file per domain"] --> P["Enrichment pipeline<br>checklists, ratings, playbooks,<br>interview and resume data"]
  P --> V["Build and validation<br>dist/ and JSON catalogs"]
  C["linear-courses<br>lesson titles"] --> S
  V --> S["Static site<br>encyclopedia.linearbits.com"]
  V --> T["Command line<br>search, compare, audit"]
  V --> L["LinearBits<br>linearbits.com/learn/tech"]
```

Each entry begins as a short TypeScript record. The pipeline adds the operating detail, interview material and relations, using hand-written text where it exists and deriving the rest from the entry. The build stops if an entry misses one of its [minimums](docs/AUTHORING.md#entry-schema), if an ID does not resolve or if nothing links to an entry.

LinearBits reads this repository as a sibling checkout and pins one commit of it, so a merged change reaches [linearbits.com/learn/tech](https://linearbits.com/learn/tech) with the next LinearBits release that moves the pin. See [Architecture](docs/ARCHITECTURE.md).

## Commands and configuration

| Command | What it does |
| --- | --- |
| `npm run build` | Compile the sources, validate every entry and write the JSON files in `dist/`. |
| `npm run pages:build` | Build, then write the static site to `preview/`. |
| `npm test` | Build the site and run every test. |
| `npm run typecheck` | Check types without writing files. |
| `npm run arch` | Check import boundaries, cycles, file size and documentation links. |
| `npm run check` | Run `arch`, `typecheck` and `test`. |

| Variable | Default | Purpose |
| --- | --- | --- |
| `LINEARBITS_ALLOW_MISSING_LESSONS` | unset | Set to `1` to build a preview without the course packs. |
| `LINEAR_ENCYCLOPEDIA_APP_ORIGIN` | `https://linearbits.com` | Address that lesson and course links point to. |
| `LINEAR_ENCYCLOPEDIA_PUBLIC_URL` | `https://encyclopedia.linearbits.com` | Site address in canonical links and the sitemap. |

[Development](docs/DEVELOPMENT.md#configuration) lists the variables for the SDK source.

## Repository layout

| Path | What it holds |
| --- | --- |
| [`src/`](src/README.md) | Entries, enrichment, comparisons, stacks, roadmaps, marks, course links and types. |
| [`scripts/`](scripts/README.md) | The catalog builder, site builder, CLI, checks and SDK preparation. |
| `scripts/pages/`, `scripts/tools/`, `scripts/assets/` | Page templates, browser tools and styles for the site. |
| `test/` | The rules every entry, export, page and command must meet. |
| [`docs/`](docs/README.md) | Guides, screenshots and showcase images. |

## Documentation

| Guide | Read it to |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Understand the pipeline, exports, site, course links and LinearBits integration. |
| [Development](docs/DEVELOPMENT.md) | Set up, use every command and fix errors. |
| [Author an entry](docs/AUTHORING.md) | Add or change content, with a reference for every field. |
| [Contributing](CONTRIBUTING.md) | Report a mistake or propose a change. |
| [Documentation index](docs/README.md) | Find every document. |

## Authoring

Edit an entry in its domain file, such as [`src/databases.ts`](src/databases.ts), and its checklist and extra examples in [`src/enrichment/`](src/enrichment). Entries in `src/additions/` and `src/frontier/` hold all of this in one record. [Author an entry](docs/AUTHORING.md) covers each layer, the [entry schema](docs/AUTHORING.md#entry-schema), interview questions, marks and course links. Published IDs are permanent, because addresses, Content Studio records and readers' saved notes use them.

## Testing and quality checks

`npm test` needs the seven [course packs](docs/DEVELOPMENT.md#set-up) built beside this checkout. It fails when any of these break:

- Every entry has its full set of decision, operations and study content, a valid documentation link, a mark and at least three related entries, and at least one other entry links to it.
- Comparisons, stacks, roadmaps and course links refer only to entries, courses and lessons that exist.
- The JSON exports and the flashcard deck match the source.
- Every preview page renders and every local link resolves.
- The CLI commands run.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `… linked lesson(s) have no title` | Build the course packs in `../linear-courses`, or set `LINEARBITS_ALLOW_MISSING_LESSONS=1` for a local preview. |
| `Missing or empty course inventories` | Run `npm ci` and `npm run build` in `../linear-courses`. |
| `tech skill "<id>" requires at least …` | The entry is incomplete. See the [minimums](docs/AUTHORING.md#entry-schema). |
| `Missing typescript compiler` | Run `npm ci` before any other command. |
| `audit` reports missing preview tools | Run `npm run pages:build` first. |

[Development](docs/DEVELOPMENT.md#troubleshooting) lists the other error messages with their causes.

## First contribution

Read the [PostgreSQL entry](https://encyclopedia.linearbits.com/entries/postgresql.html) next to [the database source](src/databases.ts). If an example is unclear, [report the entry and expected result](https://github.com/LinearBits/linear-encyclopedia/issues/new?template=content-error.yml). To fix it yourself, edit the source and inspect the result:

```sh
npm run typecheck
npm run --silent cli -- entry postgresql
```

[Contributing](CONTRIBUTING.md) · [Open an issue](https://github.com/LinearBits/linear-encyclopedia/issues/new/choose) · [Discussions](https://github.com/LinearBits/linear-encyclopedia/discussions) · [Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [License map](LICENSE-MAP.md)

[Catalog](https://encyclopedia.linearbits.com/) · [PostgreSQL on a phone](docs/screenshots/postgresql-mobile.png) · [Source releases](https://github.com/LinearBits/linear-encyclopedia/releases)

## License

The software, including executable code in `src/`, uses [AGPL-3.0-or-later](LICENSE) with the attribution terms in [NOTICE](NOTICE). Original entry text uses [CC BY-NC-SA 4.0](LICENSE-CONTENT.md) and original artwork uses [CC BY-NC-ND 4.0](LICENSE-CONTENT.md). These distinctions also apply to generated catalogs and exports. Third-party logos retain their owners’ rights. See the [license map](LICENSE-MAP.md) and [commercial licensing](COMMERCIAL-LICENSE.md).
