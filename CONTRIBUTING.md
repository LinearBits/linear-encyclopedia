# Contributing to the Tech Encyclopedia

Thank you for helping improve the encyclopedia. Learners read it at [linearbits.com](https://linearbits.com/learn/tech), and every entry, comparison, stack and roadmap in it comes from this repository.

## Report a mistake

Open an issue with the **Content error** template. Name the entry, comparison, stack or roadmap (its title or its linearbits.com link), quote what it says now, and say what it should say. Wrong or outdated facts, examples that do not run, broken documentation links, course lesson links that point at the wrong lesson, and typos are all worth reporting.

## Propose a change

1. Fork the repository and branch from `main`.
2. Install the prerequisites: Node.js 24.19.0, the version in `.nvmrc`. Build the [seven course packs](README.md) beside this checkout before running `npm ci` and `npm test`.
3. Edit the sources. The README's **Authoring** section says where each part of the encyclopedia lives.
4. Run `npm test` until it passes, and open `preview/index.html` to read your change the way a reviewer will.
5. Open a pull request that says what changed, why, and how you checked it.

## Ground rules

- Keep published entry, category, comparison, stack and roadmap IDs stable. Learn URLs, Content Studio records and learners' saved notes use them.
- Code examples must be valid for the language or tool they name, and their notes must say what the code really does.
- Keep facts checkable: link the official documentation, and check version-specific behavior against it.
- Link an entry to a course lesson only when the lesson teaches or uses that technology or concept, and copy the lesson ID from the course's `./review` inventory.
- Write original explanations, examples and questions. Do not paste text from books, courses, vendor documentation or other sites.
- `linear-bits` mounts sibling `../linear-encyclopedia-oss` directly, so changes reach learners once included and released in `linear-bits`.

## Contributor agreement and license

Contributions are accepted under the [LinearBits Contributor Assignment Agreement](CLA.md). When you open your first pull request, the CLA check asks you to confirm that agreement in a comment. See [LICENSE-MAP.md](LICENSE-MAP.md) for the code ([AGPL-3.0-or-later](LICENSE)), content (`CC-BY-NC-SA-4.0`), and artwork (`CC-BY-NC-ND-4.0`) licenses, and [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md) for commercial licensing.

## Conduct and security

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md), not in a public issue.
