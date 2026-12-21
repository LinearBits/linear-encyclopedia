# Contributing to the Tech Encyclopedia

Thank you for helping improve the encyclopedia. Learners read it at [linearbits.com](https://linearbits.com/learn/tech), and every entry, comparison, stack and roadmap in it comes from this repository.

## Report a mistake

Open an issue with the **Content error** template. Name the entry, comparison, stack or roadmap (its title or its linearbits.com link), quote what it says now, and say what it should say. Wrong or outdated facts, examples that do not run, broken documentation links, course lesson links that point at the wrong lesson, and typos are all worth reporting.

## Propose a change

1. Fork the repository and branch from `main`.
2. Install Node.js 24.19.0, the version in `.nvmrc`, and follow the [setup](docs/DEVELOPMENT.md#set-up). The tests need the seven course packs built in `../linear-courses`.
3. Edit the sources. [Author an entry](docs/AUTHORING.md) says where each part of an entry lives and what every field must contain.
4. Run `npm run check` until it passes, and open `preview/index.html` to read your change the way a reviewer will.
5. Open a pull request that says what changed, why, and how you checked it.

If a command fails, look for its message in [Troubleshooting](docs/DEVELOPMENT.md#troubleshooting).

## Ground rules

- Keep published entry, category, comparison, stack and roadmap IDs stable. Learn URLs, Content Studio records and learners' saved notes use them.
- Code examples must be valid for the language or tool they name, and their notes must say what the code really does.
- Keep facts checkable: link the official documentation, and check version-specific behavior against it.
- Link an entry to a course lesson only when the lesson teaches or uses that technology or concept, and copy the lesson ID from the course's `./review` inventory.
- Write original explanations, examples and questions. Do not paste text from books, courses, vendor documentation or other sites.
- `linear-bits` mounts sibling `../linear-encyclopedia` directly, so changes reach learners once included and released in `linear-bits`.

## Contributor agreement and license

Contributions are accepted under the [LinearBits Contributor Assignment Agreement](CLA.md). Read the acceptance instructions in the agreement before contributing. See [LICENSE-MAP.md](LICENSE-MAP.md) for the code ([AGPL-3.0-or-later](LICENSE)), content (`CC-BY-NC-SA-4.0`), and artwork (`CC-BY-NC-ND-4.0`) licenses, and [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md) for commercial licensing.

If no bot responds, follow the **How to accept** section of [CLA.md](CLA.md) and link to your acceptance comment or arrange a paper signature as described there. Maintainers verify the agreement before merging a contribution.

## Conduct and security

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

## Review and merge

Open a focused pull request against `main`. Use a title that will make sense in the commit history. Link the issue, explain the trade-offs and include the checks you ran, their results and any gaps.

- A [code owner](.github/CODEOWNERS) reviews the change. A new change to the diff dismisses stale approvals.
- Resolve review conversations before merging. If an administrator is the only eligible reviewer and wrote the change, they can use the review exception on the pull request and record the reason there.
- Squash the pull request into one commit. GitHub removes the merged branch in this repository. Direct pushes, force pushes and deletion of the default branch are blocked.
- Treat `v*` and `release/*` tags as permanent. Publish a new version to correct a release.

See [Support](SUPPORT.md) for questions, the [code of conduct](CODE_OF_CONDUCT.md) for participation standards and the [security policy](SECURITY.md) for confidential reports.
