import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { gitEnv } from '../vendor/pinned-source.mjs';
export { gitEnv, installBundle } from '../vendor/pinned-source.mjs';

export const SOURCE_REVISIONS = new URL('../source-revisions.json', import.meta.url);
export const ALLOW_UNPINNED = 'LINEARBITS_ALLOW_UNPINNED_SIBLINGS';
const COMMIT = /^[0-9a-f]{40}$/;

/** The pinned LinearBits source: a commit and the Git object of every sparse path in it. */
export function readLinearBitsSource(file = SOURCE_REVISIONS) {
  const [source] = JSON.parse(readFileSync(file, 'utf8'));
  if (!COMMIT.test(source.revision ?? '')) {
    throw new Error(`scripts/source-revisions.json must pin a LinearBits commit SHA, not "${source.revision}".`);
  }
  for (const path of source.sparse) {
    if (!COMMIT.test(source.objects?.[path] ?? '')) {
      throw new Error(`scripts/source-revisions.json has no pinned Git object for ${path}.`);
    }
  }
  return source;
}

export function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: gitEnv(), stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd();
}

/** Whether `directory` is the top of its own Git checkout. */
export function isOwnCheckout(directory) {
  try {
    return realpathSync(git(directory, ['rev-parse', '--show-toplevel'])) === realpathSync(directory);
  } catch {
    return false;
  }
}

/**
 * How the checkout at `directory` differs from the pin: each sparse path whose
 * committed tree differs from the pinned object, and each uncommitted change
 * under those paths. Empty when it matches.
 */
export function sourceDrift(directory, source) {
  const problems = [];
  for (const path of source.sparse) {
    let actual = '';
    try {
      actual = git(directory, ['rev-parse', '--verify', '--quiet', `HEAD:${path}`]);
    } catch {
      // Missing at HEAD.
    }
    if (actual !== source.objects[path]) {
      problems.push(`${path} at HEAD is ${actual || 'missing'} (pinned ${source.objects[path]})`);
    }
  }
  const status = git(directory, ['status', '--porcelain', '--untracked-files=normal', '--', ...source.sparse]);
  for (const line of status.split('\n').filter(Boolean)) problems.push(`uncommitted change: ${line.slice(3)}`);
  return problems;
}

/** Throws unless a fetched source checkout is exactly the pinned commit. */
export function verifySourceObjects(directory, source) {
  const head = git(directory, ['rev-parse', 'HEAD']);
  const problems = sourceDrift(directory, source);
  if (head !== source.revision && head !== source.bundle?.commit) {
    problems.unshift(`HEAD is ${head} (pinned ${source.revision})`);
  }
  if (problems.length) {
    throw new Error(`Source mismatch in ${directory}:\n  ${problems.join('\n  ')}`);
  }
}

/**
 * Checks a LinearBits checkout the encyclopedia builds against (the sibling or
 * LINEAR_BITS_ROOT) against the pinned objects. A mismatch fails unless
 * LINEARBITS_ALLOW_UNPINNED_SIBLINGS=1, which downgrades it to a warning.
 */
export function checkHostCheckout(directory, source, environment = process.env, warn = console.warn) {
  if (!isOwnCheckout(directory)) {
    warn(`⚠ ${directory} is not a Git checkout, so its LinearBits sources cannot be checked against the pin ${source.revision}.`);
    return;
  }
  const problems = sourceDrift(directory, source);
  if (!problems.length) return;
  const message = [
    `${directory} does not match the LinearBits sources pinned in scripts/source-revisions.json (${source.revision}):`,
    ...problems.map((problem) => `  ${problem}`),
    'Check out the pinned sources there, move the pin with `npm run pin:linear-bits`, or set',
    `${ALLOW_UNPINNED}=1 to build against this checkout anyway.`,
  ].join('\n');
  if (environment[ALLOW_UNPINNED] === '1') {
    warn(`⚠ ${message}`);
    return;
  }
  throw new Error(message);
}
