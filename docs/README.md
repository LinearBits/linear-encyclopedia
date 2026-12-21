# Documentation Index — `linear-encyclopedia`

Canonical documentation map for the Tech Encyclopedia (`@linearbits/encyclopedia`).

## Core Guides

| Concern | Document |
| --- | --- |
| Repository overview, coverage and quick start | [README.md](../README.md) |
| Data pipeline, package exports, preview site and host integration | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Setup, commands, CLI reference, configuration and troubleshooting | [DEVELOPMENT.md](DEVELOPMENT.md) |
| Add or change an entry; entry schema reference | [AUTHORING.md](AUTHORING.md) |
| Source modules | [src/README.md](../src/README.md) |
| Build scripts | [scripts/README.md](../scripts/README.md) |
| Agent & cross-repo contract | [AGENTS.md](../AGENTS.md) |
| Contributing guidelines | [CONTRIBUTING.md](../CONTRIBUTING.md) |
| License mapping (code vs content) | [LICENSE-MAP.md](../LICENSE-MAP.md) |
| Content license terms | [LICENSE-CONTENT.md](../LICENSE-CONTENT.md) |
| Security policy | [SECURITY.md](../SECURITY.md) |
| Questions and support | [SUPPORT.md](../SUPPORT.md) |

## Verification Commands

Run `make help` from the repository root for all targets:

- `make arch` — `src/` boundary check, cycle detection, doc links, and logic file-size ratchet (`scripts/check-arch.mjs`)
- `make typecheck` — TypeScript check against `tsconfig.json`
- `make build` / `make pages-build` — compile package outputs, catalog JSON, and static preview pages
- `make test` — rebuild preview pages and run `test/*.test.mjs`
- `make check` — full gate (`arch`, `typecheck`, `test`)

## Visual Assets

- `docs/screenshots/` — catalog, entry, comparison, graph, course link, interview and flashcard views
- `docs/showcase/` — repository showcase illustrations
