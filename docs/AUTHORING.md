# Author an entry

This guide shows where each part of the encyclopedia lives, what every field means and how to check a change. PostgreSQL is the running example, so you can open the named files next to this page.

- [Choose what to change](#choose-what-to-change)
- [Change an entry](#change-an-entry)
- [Add an entry](#add-an-entry)
- [Entry schema](#entry-schema)
- [Interview questions and resume signals](#interview-questions-and-resume-signals)
- [Study guides](#study-guides)
- [Comparisons, stacks and roadmaps](#comparisons-stacks-and-roadmaps)
- [Link an entry to a course](#link-an-entry-to-a-course)
- [Check your change](#check-your-change)
- [Writing rules](#writing-rules)

Complete the [setup](DEVELOPMENT.md#set-up) first. [Architecture](ARCHITECTURE.md#from-source-to-entry) explains how the layers combine.

## Choose what to change

| To change | Edit |
| --- | --- |
| Summary, description, when to use or avoid, first pitfalls and examples | The domain file that holds the entry (see the next table) |
| Production checklist, extra examples, pitfalls, terms or relations | [`src/enrichment/`](../src/enrichment), or the entry itself in `src/additions/` and `src/frontier/` |
| Latency, operations, learning curve or maturity rating | `SCALE_OVERRIDES` in [`src/operational.ts`](../src/operational.ts) |
| Incident playbooks | `CURATED_PLAYBOOKS` in [`src/operational.ts`](../src/operational.ts) |
| The production interview scenario | [`src/interview/`](../src/interview) |
| Structured interview questions | [`src/interviewQuestions/`](../src/interviewQuestions) |
| The study guide: concepts, examples and recall questions | [`src/guides/`](../src/guides) |
| Resume signals | [`src/resumeSignals/overrides.ts`](../src/resumeSignals/overrides.ts) |
| The icon | [`src/marks.ts`](../src/marks.ts) |
| Course lessons | [`src/course-links.ts`](../src/course-links.ts) |
| Categories | [`src/categories.ts`](../src/categories.ts) |

Entries are grouped by domain:

| File | Entries |
| --- | --- |
| `src/languages/` | Programming languages and SQL |
| `src/frameworks/` | Web, mobile and machine learning frameworks, and runtimes |
| `src/databases.ts`, `src/data.ts` | Databases, streaming and data processing |
| `src/cloud.ts`, `src/devops.ts` | Cloud platforms, containers, delivery and infrastructure |
| `src/aiml.ts` | Machine learning and language models |
| `src/concepts.ts` | Engineering concepts |
| `src/expanded/`, `src/additions/`, `src/frontier/` | Later additions across all domains |

To find an entry, search for its ID: `grep -rn "id: 'postgresql'" src`.

## Change an entry

The PostgreSQL entry starts in [`src/databases.ts`](../src/databases.ts). This excerpt is shortened:

```ts
{
  id: 'postgresql',
  name: 'PostgreSQL',
  lexiconName: 'PostgreSQL',
  kind: 'database',
  categoryIds: ['database', 'data'],
  aliases: ['postgres', 'pg'],
  summary: 'Advanced open-source relational database — the default choice for new backends.',
  whenToUse: ['Primary OLTP store for apps that need ACID transactions, joins, and constraints.'],
  whenNot: ['Ultra-simple key-value caching or ephemeral session data — prefer Redis.'],
  pitfalls: [
    {
      title: 'Missing indexes on hot filters',
      detail: 'Seq scans on large tables dominate latency; use EXPLAIN ANALYZE before guessing.',
    },
  ],
  docsUrl: 'https://www.postgresql.org/docs/',
}
```

Its operating detail is a patch in [`src/enrichment/dataCloud.ts`](../src/enrichment/dataCloud.ts), keyed by the same ID:

```ts
postgresql: {
  whenNotExtra: ['Multi-petabyte columnar OLAP scans across trillions of log rows …'],
  pitfallsExtra: [{ title: 'Opening thousands of direct app connections without pooling', detail: '…' }],
  cheatSheetExtra: [{ term: 'PgBouncer', meaning: 'Transaction connection pooler …' }],
  usageExamplesExtra: [{ title: '…', lang: 'sql', code: '…', note: '…' }],
  productionChecklist: ['Keep transactions short to prevent long-running snapshots …'],
  relatedExtra: [{ toId: 'cdc', kind: 'pairs_with' }],
}
```

The pipeline adds patch items after the base items and removes duplicates. Inspect the merged result in your terminal:

```sh
npm run --silent cli -- entry postgresql
```

The command leaves out the interview material, review points, resume signals and relations. After `npm run build`, read those in `dist/catalog.json`.

## Add an entry

1. **Write the entry** in the domain file that fits. Choose a short lowercase ID with hyphens. The ID is permanent, because it becomes the address `/learn/tech/<id>`.
2. **Add the enrichment patch** in the matching file in `src/enrichment/`. A patch needs a `productionChecklist` of at least three items. If you add the entry to `src/additions/` or `src/frontier/`, put these fields in the entry itself, as the others there do. Relations need at least three targets, and at least one other entry must point back to yours.
3. **Add the interview scenario** in `src/interview/` as `[question, answer notes]`. The notes must include a `Follow-up:` question.
4. **Add a mark** in `src/marks.ts`: a hex color and SVG paths for a 24 by 24 view box, without text, scripts or styles.
5. **Review the derived parts.** Read the scale profile, playbooks and interview questions that the pipeline produced. Add an override where a derived sentence is wrong or weak.
6. **Update the totals.** The number 160 is asserted in `test/features.test.mjs`, `test/cli.test.mjs`, `test/interview-and-resume-signals.test.mjs` and `scripts/cli/commands.mjs`, and it is written in `package.json`, `src/plugin.ts`, `scripts/pages/toolPages.mjs`, the README and `docs/ARCHITECTURE.md`. An entry in a category also changes the README's category table.
7. **Run the checks** in [Check your change](#check-your-change).

A release also changes the version in `package.json` and `src/plugin.ts`. Keep the two equal, and update the version that `test/features.test.mjs` asserts.

## Entry schema

[`src/types.ts`](../src/types.ts) defines `TechSkillDef`. Many fields are optional in the type because a later layer can supply them. The build and the tests check the merged entry against the minimums below.

| Field | Type | Minimum | Meaning |
| --- | --- | --- | --- |
| `id` | string | required, unique | Permanent identifier. |
| `name` | string | required | Display name. |
| `lexiconName` | string | unique | Glossary name. Defaults to `name`. |
| `kind` | `language`, `framework`, `library`, `tool`, `platform`, `cloud`, `database`, `concept` or `skill` | required | What the subject is. |
| `categoryIds` | string[] | 1 | IDs from `src/categories.ts`. The first one is the main category. |
| `aliases` | string[] | 1 | Other names that search should match. |
| `summary` | string | 20 characters | One sentence. |
| `description` | string | 40 characters | One paragraph. |
| `whenToUse`, `whenNot` | string[] | 2 each | Workloads that fit, and workloads that do not. |
| `pitfalls` | `{ title, detail? }[]` | 3 | Common mistakes. |
| `reviewPoints` | `{ point, detail? }[]` | 3 | What to check in a design or code review. |
| `interviewAngles` | `{ prompt, notes? }[]` | 3 | Open questions with answer notes. |
| `interviewQuestions` | [structured questions](#interview-questions-and-resume-signals) | 4 | Derived unless a curated set exists. |
| `resumeSignals` | [resume signals](#interview-questions-and-resume-signals) | required | Derived, with optional overrides. |
| `cheatSheet` | `{ term, meaning }[]` | 4 | Terms for the glossary and the flashcards. The first three become cards. |
| `usageExamples` | `{ title, lang, code, note }[]` | 2 | Examples. All four fields are required, and `lang` is lowercase. |
| `productionChecklist` | string[] | 3 | Checks before launch. |
| `scaleProfile` | see below | required | Operating ratings. |
| `incidentPlaybooks` | `{ symptom, rootCause, mitigation }[]` | 2 | What to do when it breaks. |
| `related` | `{ toId, kind }[]` | 3 | Edges in the knowledge graph. |
| `docsUrl` | string | required | The official documentation, over HTTPS. |
| `courseLinks` | `{ courseSlug, title, path, focus }[]` | optional | Course-map links from `src/courses.ts`. |
| `icon`, `metadata` | string, object | optional | A fallback icon name and free-form data. |

`scaleProfile` has five fields:

| Field | Values |
| --- | --- |
| `latencyTier` | `sub-ms`, `low-ms`, `tens-ms`, `batch-seconds` or `compile-time` |
| `opsComplexity` | `low`, `moderate` or `high` |
| `learningCurve` | `gentle`, `moderate` or `steep` |
| `maturity` | `foundational`, `mainstream` or `emerging` |
| `bestForWorkload` | One sentence |

A relation has one of five kinds:

| Kind | Meaning |
| --- | --- |
| `depends_on` | Needs the other technology to work. |
| `prerequisite` | Learn the other one first. |
| `pairs_with` | Often used together. |
| `alternative` | Could replace it. |
| `related` | Connected in another way. |

## Interview questions and resume signals

`interviewQuestions` are generated from the entry unless `src/interviewQuestions/` has a curated set for the ID. A curated set replaces the derived questions and has exactly six. Write one as a tuple in one of the `curated*.ts` files with `buildCuratedQuestions`:

| Position | Field | Rule |
| --- | --- | --- |
| 1 | slug | The question ID becomes `<entry-id>-<slug>` and must be unique across the catalog. |
| 2 | `kind` | `concept`, `tradeoff`, `pitfall`, `system_design`, `debugging` or `resume_verify` |
| 3 | `difficulty` | `core`, `production` or `staff` |
| 4 | `question` | The question to ask. |
| 5 | `whyAsked` | What it reveals. |
| 6 | `keyPoints` | At least two points a good answer covers. |
| 7 | `conciseAnswer` | A short answer of more than 20 characters. |
| 8 | `deepAnswer` | A full answer of more than 40 characters. |
| 9 | `redFlags` | At least one sign of a weak answer. |
| 10 | `followUps` | Questions to ask next. |
| 11 | `roles` | Optional job titles. |

[`curated2.ts`](../src/interviewQuestions/curated2.ts) has complete examples for Rust. A new file must be added to [`index.ts`](../src/interviewQuestions/index.ts).

`resumeSignals` describes how a skill appears on a resume: `canonicalCategory`, `typicalRoles`, three `expertiseLevels` (`foundational`, `production` and `staff`), `strongBulletPatterns`, `weakBulletFlags`, `verificationHints` and `atsAliases`. An override replaces only the fields it names, except that its `atsAliases` are added to the entry's own names.

## Study guides

A study guide teaches one entry from its mental model to the questions a senior interviewer asks. It lives in `src/guides/<entry-id>.ts`, and the entry ID is registered in [`src/guides/index.ts`](../src/guides/index.ts). An entry without a guide still has its reference material. [`react.ts`](../src/guides/react.ts) is the example to follow.

LinearBits shows the text concept by concept and schedules every recall question for spaced review. A question has to be answerable from the text above it, and its ID is permanent once published.

| Field | Rule |
| --- | --- |
| `reviewed`, `scope` | The month you checked the facts, and the versions they hold for. |
| `model` | One paragraph: the picture that makes the rest predictable. |
| `concepts` | 8 to 14, ordered `core`, then `production`, then `staff`, with at least one of each. |
| `gist` | The concept in one sentence, at most 220 characters. |
| `body` | Two to five paragraphs. Only `` `code` `` and `**bold**` are rendered. |
| `example` | At least five per guide. At most 32 lines of 92 characters, and the note says what to notice. |
| `table` | Optional, for a real comparison. |
| `trap` | One mistake people really make, and what goes wrong. |
| `checks` | One to three per concept and at least 14 per guide. `answer` is 15 to 90 words, as you would say it. `points` are the two to five things it must mention. |
| `insights` | Three things experience teaches that the documentation does not say. |

How to write one:

- **Explain the mechanism before the rule.** "Don't use the index as a key" is a rule. "The key is the identity React attaches state to" lets a reader answer a follow-up nobody listed.
- **Cover what is asked, not everything that exists.** Pick the concepts a candidate meets in a real interview for this topic, and leave the rest to the official documentation.
- **Ask the way interviewers ask**: predict this output, debug this symptom, choose between these two, explain why. Avoid "What is X?" when a sharper question exists.
- **Use plain words and short sentences.** Define a term where it first appears. Do not write filler such as "powerful", "robust" or "in today's world".
- **Give numbers only when you can source them**, and say what they depend on.
- **Run the examples.** Predicted output in a note must be the real output.

Check a guide while you write, without a build:

```sh
node scripts/guides.mjs react
```

## Comparisons, stacks and roadmaps

These modules refer to entries by ID, and the build rejects an unknown ID.

| Module | A record holds |
| --- | --- |
| [`src/comparisons.ts`](../src/comparisons.ts) | `id`, `title`, `domain`, `skillIds`, `summary`, `dimensions` with a `breakdown` per entry, `winnersByConstraint` and `migrationTriggers`. A winner must be one of the compared entries. |
| [`src/stacks.ts`](../src/stacks.ts) | `id`, `title`, `tagline`, `targetSlo`, `workloadProfile`, `layers`, `keyTradeoffs` and `failureDrills`. Each layer lists its entries, and a stack needs at least six in total. |
| [`src/roadmaps.ts`](../src/roadmaps.ts) | `id`, `title`, `roleSummary`, `estimatedMonths`, `stages` and `capstoneScenario`. Each stage has an `outcome`, a `milestoneCheck` and its entries. |

## Link an entry to a course

Add the entry ID and the lesson IDs to `LESSON_LINKS` in [`src/course-links.ts`](../src/course-links.ts):

```ts
{
  entryId: 'python',
  lessonIds: ['python-micro-complete-script-output', 'python-micro-none-sentinels-hints'],
}
```

Copy lesson IDs from the course's `./review` inventory in [linear-courses](https://github.com/LinearBits/linear-courses). Link a lesson only when it teaches or uses the technology. An entry without a fitting lesson stays unlinked.

A course-map link in [`src/courses.ts`](../src/courses.ts) follows the same rule and must name a course map that LinearBits serves. `test/course-map-ids.json` lists them.

## Check your change

```sh
npm run typecheck
npm run build
npm run --silent cli -- entry <id>
npm test
```

`npm run build` reports the first incomplete entry, for example `tech skill "redis" requires at least 3 pitfalls`. `npm test` also builds the preview, so the course packs must be [built beside this checkout](DEVELOPMENT.md#set-up). When the tests pass, open `preview/entries/<id>.html` and read the page as a reviewer would.

## Writing rules

- Make each fact checkable. Link the official documentation and check version-specific behavior against it.
- Examples must be valid for the language or tool they name, and the note must say what the code does.
- Say when not to use something as clearly as when to use it.
- Write original text. Do not paste from books, courses or vendor documentation.
- Keep published entry, category, comparison, stack and roadmap IDs stable. Addresses, Content Studio records and saved notes use them.
