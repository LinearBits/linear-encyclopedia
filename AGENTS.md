# linear-encyclopedia agent contract

These instructions apply to every AI or automation agent working in this repository. The host platform's contract in [LinearBits](https://github.com/LinearBits/linear-bits/blob/main/AGENTS.md) also applies.

This repository owns the Tech Encyclopedia, published as `@linearbits/encyclopedia`: the entries, their examples and drills, the CLI, and the package exports the host installs. Read [`README.md`](README.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md) before changing entries or exports.

## Cross-repository boundaries

- Keep this checkout beside `../linear-bits` and `../linear-courses`. `npm run prepare:sources` builds against them; never edit their files from here.
- The package exports are a contract the host and the courses read. Change them additively, and update the consumers in the same change set.
- After committing a change the host consumes, run `make -C ../linear-bits workspace-sync` and commit the new pin in the host's [`workspace-revisions.json`](https://github.com/LinearBits/linear-bits/blob/main/.github/workspace-revisions.json).
- Entry text is licensed separately from the code; see [`LICENSE-MAP.md`](LICENSE-MAP.md).

## Verification

- Run `make check` (`npm run arch && npm run typecheck && npm test`) and `npm run build` before handoff (`make help` lists all root targets). Tests must fail, not skip, when a sibling they need is missing. See [`docs/README.md`](docs/README.md).

## Git hygiene

- Preserve unrelated work: other sessions share these checkouts. Stage by explicit path, never `git add -A`.
- Never commit secrets, and never push or publish packages without the maintainer's go-ahead.

## Cross-repo engineering standards

Follow the canonical [LinearBits cross-repo standards](https://github.com/LinearBits/.github/blob/main/standards/INDEX.md) (local sibling path: `../.github/standards/INDEX.md`).

- Before any non-trivial change or refactor (>1 file, core/shared code, public contract, DB schema, or dependency), read `LLM-PLAYBOOK.md` and write the pre-refactor Change Contract.
- Follow the matching `languages/*.md` guide, `ARCHITECTURE-AND-EXTENSIBILITY.md`, `LOGGING-ERRORS-AND-OBSERVABILITY.md`, and `CANONICAL-LIBRARIES.md`.
- Repo-specific rules in this file narrow or override org defaults only where explicitly stated. Never add unapproved libraries, bypass extension points, or drive-by rewrite unrelated files.
