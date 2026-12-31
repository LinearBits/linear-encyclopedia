#!/usr/bin/env node
import { installPinnedSource, useSiblingWorktree } from './vendor/pinned-source.mjs';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { buildPluginSdk } from './vendor/sdk-build.mjs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkHostCheckout,
  readLinearBitsSource,
  sourceDrift,
  verifySourceObjects,
} from './lib/linear-bits-source.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
// Records which pinned objects the cached SDK output was compiled from.
const BUILD_STAMP = 'packages/sdk/dist/.linear-encyclopedia-build.json';
const BUILD_HOST_ENV = 'LINEARBITS_BUILD_HOST_WORKSPACES';
const PREPARE_DONE_ENV = 'LINEARBITS_PREPARE_SOURCES_DONE';

function hasRequired(dir, required) {
  return required.every((entry) => statSync(join(dir, entry), { throwIfNoEntry: false })?.isFile());
}

function ensureSymlink(linkPath, targetDir) {
  mkdirSync(dirname(linkPath), { recursive: true });
  const desired = relative(dirname(linkPath), targetDir);
  const stat = lstatSync(linkPath, { throwIfNoEntry: false });
  if (stat) {
    if (!stat.isSymbolicLink()) {
      throw new Error(`Refusing to replace an existing package at ${linkPath}. Move it aside before retrying.`);
    }
    if (existsSync(linkPath) && realpathSync(linkPath) === realpathSync(targetDir)) return;
    unlinkSync(linkPath);
  }
  symlinkSync(desired, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
}

export function resolveLinearBitsRoot(root = REPO_ROOT, environment = process.env) {
  const source = readLinearBitsSource();
  if (environment.LINEAR_BITS_ROOT?.trim()) {
    const configured = resolve(environment.LINEAR_BITS_ROOT.trim());
    if (!hasRequired(configured, source.required)) {
      throw new Error(`LINEAR_BITS_ROOT is missing required packages at ${configured}.`);
    }
    checkHostCheckout(configured, source, environment);
    return configured;
  }
  const sibling = resolve(root, source.siblingPath);
  let installEnvironment = environment;
  if (hasRequired(sibling, source.required)) {
    if (useSiblingWorktree(sibling, source, environment, checkHostCheckout)) return sibling;
    if (!environment[source.remoteEnv] && !environment.LINEARBITS_SOURCE_BUNDLE) {
      installEnvironment = { ...environment, [source.remoteEnv]: sibling };
    }
  }
  const cached = resolve(root, source.path);
  if (hasRequired(cached, source.required)) {
    try {
      verifySourceObjects(cached, source);
      return cached;
    } catch {
      // Fetched for an earlier pin: replaced below unless it holds local edits.
    }
    let edited = true;
    try {
      edited = sourceDrift(cached, source).some((problem) => problem.startsWith('uncommitted'));
    } catch {
      // Not a Git checkout: treat it as local work.
    }
    if (edited) {
      throw new Error(`The LinearBits source cache at ${cached} has local edits. Move it aside before retrying.`);
    }
    console.log(`→ refreshing ${source.path} for the pinned LinearBits commit ${source.revision}`);
  } else if (lstatSync(cached, { throwIfNoEntry: false })) {
    throw new Error(`Incomplete LinearBits checkout at ${cached}. Move it aside or set LINEAR_BITS_ROOT before retrying.`);
  }
  installPinnedSource(source, cached, installEnvironment, { hasRequired, verify: verifySourceObjects, replace: true });
  return cached;
}

const SDK_OUTPUTS = ['dist/plugin/index.js', 'dist/plugin/index.d.ts'];
const RUNTIME_OUTPUTS = ['dist/core/types.d.ts', 'dist/core/types.js'];

function newestMtime(dir, include) {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir, { recursive: true })
    .filter((name) => include(String(name)))
    .reduce((newest, name) => Math.max(newest, statSync(join(dir, String(name))).mtimeMs), 0);
}

/** A host workspace's build is stale when an output is missing or older than its newest input. */
function hostOutputsStale(packageDir, outputs) {
  if (outputs.some((rel) => !existsSync(join(packageDir, rel)))) return true;
  const inputs = Math.max(
    ...['package.json', 'tsconfig.json', 'tsconfig.build.json']
      .filter((name) => existsSync(join(packageDir, name)))
      .map((name) => statSync(join(packageDir, name)).mtimeMs),
    newestMtime(join(packageDir, 'src'), (name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)),
  );
  return outputs.some((rel) => statSync(join(packageDir, rel)).mtimeMs < inputs);
}

/**
 * A developer's LinearBits checkout (the sibling or LINEAR_BITS_ROOT) builds its
 * own packages with its real dependencies, so stub-typed output never lands there.
 * Rebuilding the host checkout is opt-in via LINEARBITS_BUILD_HOST_WORKSPACES=1.
 */
export function buildHostWorkspaces(linearBitsRoot, environment = process.env) {
  const stale = [
    ['@linear-anim/runtime', 'packages/anim-runtime', RUNTIME_OUTPUTS],
    ['@linearbits/sdk', 'packages/sdk', SDK_OUTPUTS],
  ].filter(([, dir, outputs]) => hostOutputsStale(join(linearBitsRoot, dir), outputs));
  if (!stale.length) return;
  const names = stale.map(([name]) => name).join(', ');
  if (environment[BUILD_HOST_ENV] !== '1') {
    throw new Error(
      `The LinearBits packages in ${linearBitsRoot} are missing or stale (${names}). ` +
        `Build them there: npm ci && npm run build:workspaces (or set ${BUILD_HOST_ENV}=1 to let prepare:sources run that build).`,
    );
  }
  if (!existsSync(join(linearBitsRoot, 'node_modules/.bin/tsc'))) {
    throw new Error(
      `The LinearBits packages in ${linearBitsRoot} are missing or stale (${names}). ` +
        'Build them there: npm ci && npm run build:workspaces',
    );
  }
  for (const [name] of stale) {
    execFileSync(npmBin, ['run', 'build', '--workspace', name], { cwd: linearBitsRoot, stdio: 'inherit' });
  }
}

function buildCachedSdk(linearBitsRoot, root, source) {
  const sdkDir = join(linearBitsRoot, 'packages/sdk');
  const runtimeDir = join(linearBitsRoot, 'packages/anim-runtime');
  const stampPath = join(linearBitsRoot, BUILD_STAMP);
  const stamp = `${JSON.stringify({ revision: source.revision, objects: source.objects })}\n`;
  if (
    SDK_OUTPUTS.every((rel) => existsSync(join(sdkDir, rel))) &&
    RUNTIME_OUTPUTS.every((rel) => existsSync(join(runtimeDir, rel))) &&
    existsSync(stampPath) &&
    readFileSync(stampPath, 'utf8') === stamp
  ) {
    return;
  }
  const tscBin = join(root, 'node_modules/typescript/bin/tsc');
  buildPluginSdk(linearBitsRoot, tscBin, 'encyclopedia');
  mkdirSync(dirname(stampPath), { recursive: true });
  writeFileSync(stampPath, stamp);
}

export function ensurePluginSdkBuilt(
  linearBitsRoot,
  root = REPO_ROOT,
  { buildHost = buildHostWorkspaces, environment = process.env } = {},
) {
  const source = readLinearBitsSource();
  if (resolve(linearBitsRoot) === resolve(root, source.path)) buildCachedSdk(linearBitsRoot, root, source);
  else buildHost(linearBitsRoot, environment);
}

export function prepareLinearBits(root = REPO_ROOT, environment = process.env, options = {}) {
  const linearBitsRoot = resolveLinearBitsRoot(root, environment);
  const nodeModules = join(root, 'node_modules');
  mkdirSync(nodeModules, { recursive: true });
  ensureSymlink(join(nodeModules, '@linear-anim/runtime'), join(linearBitsRoot, 'packages/anim-runtime'));
  ensureSymlink(join(nodeModules, '@linearbits/sdk'), join(linearBitsRoot, 'packages/sdk'));
  ensurePluginSdkBuilt(linearBitsRoot, root, { environment, ...options });
  return linearBitsRoot;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  if (process.env[PREPARE_DONE_ENV] !== '1') {
    try {
      const linearBitsRoot = prepareLinearBits();
      console.log(`✓ prepared @linearbits/sdk from ${linearBitsRoot}`);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
