#!/usr/bin/env node
// Moves the LinearBits pin in scripts/source-revisions.json to a commit of a
// local linear-bits checkout: its SHA and the Git object of every sparse path.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SOURCE_REVISIONS, git, isOwnCheckout, sourceDrift } from './lib/linear-bits-source.mjs';

export function pinLinearBits({ from, revision = 'HEAD', file = SOURCE_REVISIONS }) {
  const sources = JSON.parse(readFileSync(file, 'utf8'));
  const [source] = sources;
  if (!isOwnCheckout(from)) throw new Error(`${from} is not a linear-bits Git checkout.`);
  let commit;
  try {
    commit = git(from, ['rev-parse', '--verify', `${revision}^{commit}`]);
  } catch {
    throw new Error(`${revision} is not a commit in ${from}.`);
  }
  const objects = {};
  for (const path of source.sparse) {
    try {
      objects[path] = git(from, ['rev-parse', '--verify', `${commit}:${path}`]);
    } catch {
      throw new Error(`${path} is missing at ${commit} in ${from}.`);
    }
  }
  if (revision === 'HEAD') {
    const edits = sourceDrift(from, { ...source, objects }).filter((problem) => problem.startsWith('uncommitted'));
    if (edits.length) {
      throw new Error(`Commit these first; a pin names committed sources only:\n  ${edits.join('\n  ')}`);
    }
  }
  sources[0] = { ...source, revision: commit, objects };
  if (source.revision !== commit) delete sources[0].bundle;
  writeFileSync(file, `${JSON.stringify(sources, null, 2)}\n`);
  return sources[0];
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { values } = parseArgs({
      options: { from: { type: 'string' }, revision: { type: 'string' } },
    });
    const from = resolve(values.from?.trim() || fileURLToPath(new URL('../../linear-bits', import.meta.url)));
    const pinned = pinLinearBits({ from, ...(values.revision ? { revision: values.revision.trim() } : {}) });
    console.log(
      `✓ pinned linear-bits ${pinned.revision}. Push that commit, update test/course-map-ids.json, and publish a matching SDK bundle before merging this pin.`,
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
