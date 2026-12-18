# Documentation Index — `linear-encyclopedia`

Canonical documentation map for the Tech Encyclopedia (`@linearbits/encyclopedia`).

## Core Guides

| Concern | Document |
| --- | --- |
| Repository overview, CLI & package exports | [README.md](../README.md) |
| Agent & cross-repo contract | [AGENTS.md](../AGENTS.md) |
| Contributing guidelines | [CONTRIBUTING.md](../CONTRIBUTING.md) |
| License mapping (code vs content) | [LICENSE-MAP.md](../LICENSE-MAP.md) |
| Content license terms | [LICENSE-CONTENT.md](../LICENSE-CONTENT.md) |
| Security policy | [SECURITY.md](../SECURITY.md) |

## Verification Commands

Run `make help` from the repository root for all targets:

- `make arch` — `src/` boundary check, cycle detection, doc links, and logic file-size ratchet (`scripts/check-arch.mjs`)
- `make typecheck` — TypeScript check against `tsconfig.json`
- `make build` / `make pages-build` — compile package outputs, catalog JSON, and static preview pages
- `make test` — rebuild preview pages and run `test/*.test.mjs`
- `make check` — full gate (`arch`, `typecheck`, `test`)

## Visual Assets

- `docs/screenshots/` — encyclopedia catalog, graph, flashcards, and entry views
- `docs/showcase/` — repository showcase illustrations
