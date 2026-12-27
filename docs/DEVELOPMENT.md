# Development

Set up the repository, run it every day and fix common failures. For the design, see [Architecture](ARCHITECTURE.md). To edit content, see [Author an entry](AUTHORING.md).

- [Prerequisites](#prerequisites)
- [Set up](#set-up)
- [Commands](#commands)
- [Command line](#command-line)
- [Configuration](#configuration)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## Prerequisites

- Node.js 24.19.0 or later. `.nvmrc` pins the exact version, and the `make` targets require it.
- Git and curl.
- For the tests and a full preview, a built [linear-courses](https://github.com/LinearBits/linear-courses) checkout beside this one.

You do not need a GitHub account or token.

## Set up

Place both repositories in the same directory. The encyclopedia shows lesson titles from the course packs and checks each lesson link against them.

```sh
git clone https://github.com/LinearBits/linear-courses.git
npm --prefix linear-courses ci
npm --prefix linear-courses run build
git clone https://github.com/LinearBits/linear-encyclopedia.git
cd linear-encyclopedia
npm ci
npm test
```

`npm ci` also prepares `@linearbits/sdk`. It uses a `../linear-bits` checkout when there is one and otherwise downloads a verified bundle into `.sources/linear-bits/`. [Source preparation](ARCHITECTURE.md#source-preparation) explains the steps.

`npm test` builds the package and the preview before it runs the tests. Open `preview/index.html` in a browser to see the site.

### Preview without the courses

To read the site without cloning the course packs, allow lesson links without titles:

```sh
LINEARBITS_ALLOW_MISSING_LESSONS=1 npm run pages:build
```

The entry pages then show lesson IDs. The tests still need the course packs.

### Install without a network

Download the bundle named in [`scripts/source-revisions.json`](../scripts/source-revisions.json) and pass its path. npm still needs its own cache for TypeScript.

```sh
LINEARBITS_SOURCE_BUNDLE=/path/to/linearbits-course-sdk.bundle npm ci
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run build` | Compile `src/`, validate every entry and write the JSON files in `dist/`. |
| `npm run pages:build` | Build, then write the static site to `preview/`. |
| `npm test` | Build the site, then run `test:unit`. |
| `npm run test:unit` | Run every test in `test/` against the already-built `dist/` and `preview/`. |
| `npm run typecheck` | Check types without writing files. |
| `npm run arch` | Check import boundaries, cycles, file size and documentation links. |
| `npm run check` | Run `arch`, `typecheck` and `test`. |
| `npm run --silent cli -- <command>` | Run the [command line](#command-line). |
| `npm run clean` | Delete `dist/`. |
| `npm run prepare:sources` | Link and build the SDK. Other commands run it for you. |
| `npm run pin:linear-bits` | Move `scripts/source-revisions.json` to a committed revision of a local `linear-bits` checkout. |

`make help` lists the same gates as `make` targets.

## Command line

```sh
npm run --silent cli -- search "pagedattention"
npm run --silent cli -- compare postgresql cockroachdb dynamodb
npm run --silent cli -- adr valkey redis,memcached --context "High-QPS session and quota tier"
```

| Command | Arguments and options | Output |
| --- | --- | --- |
| `stats` | `--json` | Counts of entries, examples, terms, flashcards and links. The default command. |
| `search <query>` | `--limit <n>`, default 12 | Ranked matches in names, aliases, summaries and terms. |
| `entry <id>` | | One entry as Markdown, with its course lessons. |
| `compare [id] [id] [id]` | or one comparison ID; no ID lists them | Operating ratings, and when to use or avoid each one. A curated comparison also prints its dimensions and winners. |
| `adr <id> [alt,alt]` | `--title`, `--context`, `--out <file>` | An architecture decision record. Without alternatives, it uses the entry's `alternative` relations. |
| `stacks [id]` | | All reference stacks, or one in detail. |
| `roadmaps [id]` | | All roadmaps, or one in detail. |
| `anki` | `--out <file>` | The flashcards as a tab-separated file for Anki. |
| `markdown <id>` or `markdown --all` | `--out <file or directory>` | Entries as Markdown. `--all` writes to `dist/markdown` by default. |
| `audit` | | A check of the catalog, the preview and the course links. |
| `audit <id> [id]` | or `--stack <id>` | A launch checklist and runbooks for the technologies you name. |

Three things to know:

- `node scripts/cli.mjs --help` lists every command. A failed command prints the reason and exits with 1.
- Use `--out` to write a file. The npm script prepares the SDK first and prints a line about it, so a shell redirect would capture that line too. After a build, `node scripts/cli.mjs stats --json` prints only JSON.
- `audit` without arguments needs a built preview and built course packs. Run `npm run pages:build` first.

## Configuration

None of these variables is required.

| Variable | Default | Purpose |
| --- | --- | --- |
| `LINEARBITS_ALLOW_MISSING_LESSONS` | unset | Set to `1` to build a preview without the course packs. |
| `LINEAR_ENCYCLOPEDIA_APP_ORIGIN` | `https://linearbits.com` | Address that lesson and course links point to. |
| `LINEAR_ENCYCLOPEDIA_PUBLIC_URL` | `https://encyclopedia.linearbits.com` | Site address written into canonical links and the sitemap. |
| `LINEAR_BITS_ROOT` | `../linear-bits` when present | Use a LinearBits checkout at another path. |
| `LINEARBITS_ALLOW_UNPINNED_SIBLINGS` | unset | Set to `1` to downgrade a pinned-source mismatch warning in a sibling checkout instead of failing. |
| `LINEARBITS_BUILD_HOST_WORKSPACES` | unset | Set to `1` to let `prepare:sources` rebuild missing or stale SDK outputs inside a sibling checkout. |
| `LINEARBITS_SOURCE_BUNDLE` | unset | Read the SDK bundle from a local file. Its checksum is still verified. |
| `LINEARBITS_SOURCE_REMOTE` | unset | Fetch the pinned commit from this Git remote instead of using the bundle. |
| `LINEARBITS_SOURCE_TOKEN` | unset | A token for a Git fetch from the default remote. The bundle does not need one. |
| `LINEARBITS_SKIP_PREPARE_SOURCES` | unset | Set to `1` to skip source preparation after `npm ci`. |
| `LINEARBITS_PREPARE_SOURCES_DONE` | unset | Set to `1` after running `npm run prepare:sources` once so later lifecycle hooks skip repeating it. |

## Testing

`npm test` always rebuilds `dist/` and `preview/` first, because the tests read both. After that build, you can run one file while you work:

```sh
node --test test/course-links.test.mjs
```

| Tests | What they cover |
| --- | --- |
| `catalog`, `interview`, `interview-and-resume-signals`, `marks` | Every entry is complete, with valid questions, signals and a safe mark. |
| `course-links`, `course-inventory` | Lesson links exist in the seven course packs, and course-map links match the maps that LinearBits serves. |
| `features`, `cli`, `search`, `readiness` | Comparisons, stacks, roadmaps, the command line, ranking and checklists. |
| `pages`, `graph`, `catalog-assets` | Every preview page renders and its links resolve. |
| `mobile`, `skill-extras`, `skillProjection` | The JSON exports match the source. |
| `prepare-linear-bits`, `postinstall` | SDK preparation is safe to repeat and never overwrites a developer's checkout. |

A missing course pack fails the tests instead of skipping them.

## Troubleshooting

| Message or symptom | Cause | Fix |
| --- | --- | --- |
| `… linked lesson(s) have no title` | The course packs are missing or not built. | Run `npm ci` and `npm run build` in `../linear-courses`, or set `LINEARBITS_ALLOW_MISSING_LESSONS=1` for a local preview. |
| `Missing or empty course inventories: …` | One of the seven packs has no built inventory. | Run `npm run build` in `../linear-courses`. |
| `tech skill "<id>" requires at least …` | The entry is incomplete. | Add the missing items. [Entry schema](AUTHORING.md#entry-schema) lists every minimum. |
| `orphan tech skill "<id>" has zero inbound related references` | No other entry links to it. | Add a relation to it from a neighboring entry. |
| `✘ Missing standalone preview tools or assets` | `audit` ran before the preview was built. | Run `npm run pages:build`. |
| `Unknown skill IDs: …` | A command received an ID that does not exist. | Find the ID with `npm run --silent cli -- search <query>`. |
| `Missing typescript compiler at …; run npm ci first.` | The SDK was prepared before the dependencies were installed. `make install` does this in a clone without a sibling host. | Run `npm ci`. |
| `The LinearBits packages in … are missing or stale` | The `../linear-bits` checkout has no installed dependencies, so its SDK cannot be built. | Run `npm --prefix ../linear-bits ci`, then `npm --prefix ../linear-bits run build:workspaces`. |
| `Incomplete LinearBits checkout at …` | The source cache is damaged. | Move `.sources/linear-bits` aside and run `npm ci`. |
| `Unexpected LinearBits revision` or `Source mismatch for …` | The source cache belongs to another pin. | Move `.sources/linear-bits` aside and run `npm ci`. |
| `Unexpected LinearBits SDK bundle checksum.` | The bundle is not the pinned one. | Download it again and check your proxy. Do not edit the checksum. |
| `Refusing to replace an existing package at …` | `node_modules` holds a real directory where a link belongs. | Move that directory aside and run `npm run prepare:sources`. |
| `linear-encyclopedia needs Node …` | A `make` target found another Node version. | Run `nvm install` and `nvm use`, or call the npm script. |

If the message is not listed, search the [issues](https://github.com/LinearBits/linear-encyclopedia/issues) or ask in [Discussions](https://github.com/LinearBits/linear-encyclopedia/discussions).
