#!/usr/bin/env node
import { installPinnedSource } from './vendor/pinned-source.mjs';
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
} from 'node:fs';
import { buildPluginSdk } from './vendor/sdk-build.mjs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';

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

function verifySourceObjects(directory, source) {
  const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: directory, encoding: 'utf8' }).trim();
  if (head !== source.revision && head !== source.bundle?.commit) {
    throw new Error('Unexpected LinearBits revision. Move the source cache aside and run npm ci.');
  }
  if (!source.objects) {
    if (/^[0-9a-f]{40}$/.test(source.revision)) return;
    throw new Error('A branch source requires pinned Git objects.');
  }
  for (const path of source.sparse) {
    const actual = execFileSync('git', ['rev-parse', '--verify', `HEAD:${path}`], {
      cwd: directory,
      encoding: 'utf8',
    }).trim();
    if (actual !== source.objects[path]) {
      throw new Error(`Source mismatch for ${path} in ${directory}. Use a matching sibling checkout or refresh the source pins.`);
    }
  }
}

export function resolveLinearBitsRoot(root = REPO_ROOT, environment = process.env) {
  const [source] = JSON.parse(
    readFileSync(new URL('./source-revisions.json', import.meta.url), 'utf8'),
  );
  if (environment.LINEAR_BITS_ROOT?.trim()) {
    const configured = resolve(environment.LINEAR_BITS_ROOT.trim());
    if (hasRequired(configured, source.required)) return configured;
    throw new Error(`LINEAR_BITS_ROOT is missing required packages at ${configured}.`);
  }
  const sibling = resolve(root, source.siblingPath);
  if (hasRequired(sibling, source.required)) return sibling;
  const cached = resolve(root, source.path);
  if (hasRequired(cached, source.required)) {
    verifySourceObjects(cached, source);
    return cached;
  }
  if (lstatSync(cached, { throwIfNoEntry: false })) {
    throw new Error(`Incomplete LinearBits checkout at ${cached}. Move it aside or set LINEAR_BITS_ROOT before retrying.`);
  }
  installPinnedSource(source, cached, environment, { hasRequired, verify: verifySourceObjects });
  return cached;
}

const SDK_OUTPUTS = ['dist/plugin/index.js', 'dist/plugin/index.d.ts'];
const RUNTIME_OUTPUTS = ['dist/core/types.d.ts', 'dist/core/types.js'];

/** A host workspace's build is stale when an output is missing or older than its newest input. */
function hostOutputsStale(packageDir, outputs) {
  if (outputs.some((rel) => !existsSync(join(packageDir, rel)))) return true;
  const src = join(packageDir, 'src');
  const inputs = [
    ...['package.json', 'tsconfig.json', 'tsconfig.build.json'].map((name) => join(packageDir, name)),
    ...(existsSync(src) ? readdirSync(src, { recursive: true }) : [])
      .map(String)
      .filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name))
      .map((name) => join(src, name)),
  ].filter((file) => existsSync(file));
  const newest = Math.max(...inputs.map((file) => statSync(file).mtimeMs));
  return outputs.some((rel) => statSync(join(packageDir, rel)).mtimeMs < newest);
}

/**
 * A developer's LinearBits checkout (the sibling or LINEAR_BITS_ROOT) builds its
 * own packages with its real dependencies, so stub-typed output never lands there.
 */
function buildHostWorkspaces(linearBitsRoot) {
  const stale = [
    ['@linear-anim/runtime', 'packages/anim-runtime', RUNTIME_OUTPUTS],
    ['@linearbits/sdk', 'packages/sdk', SDK_OUTPUTS],
  ].filter(([, dir, outputs]) => hostOutputsStale(join(linearBitsRoot, dir), outputs));
  if (!stale.length) return;
  if (!existsSync(join(linearBitsRoot, 'node_modules/.bin/tsc'))) {
    throw new Error(
      `The LinearBits packages in ${linearBitsRoot} are missing or stale (${stale.map(([name]) => name).join(', ')}). ` +
        'Build them there: npm ci && npm run build:workspaces',
    );
  }
  for (const [name] of stale) {
    execFileSync(npmBin, ['run', 'build', '--workspace', name], { cwd: linearBitsRoot, stdio: 'inherit' });
  }
}

export function ensurePluginSdkBuilt(linearBitsRoot, root = REPO_ROOT, { buildHost = buildHostWorkspaces } = {}) {
  const [source] = JSON.parse(readFileSync(new URL('./source-revisions.json', import.meta.url), 'utf8'));
  if (resolve(linearBitsRoot) !== resolve(root, source.path)) {
    buildHost(linearBitsRoot);
    return;
  }
  const sdkDir = join(linearBitsRoot, 'packages/sdk');
  if (SDK_OUTPUTS.every((rel) => existsSync(join(sdkDir, rel)))) return;
  const tscBin = join(root, 'node_modules/typescript/bin/tsc');
  buildPluginSdk(linearBitsRoot, tscBin, 'encyclopedia');
}

export function prepareLinearBits(root = REPO_ROOT, environment = process.env) {
  const linearBitsRoot = resolveLinearBitsRoot(root, environment);
  const nodeModules = join(root, 'node_modules');
  mkdirSync(nodeModules, { recursive: true });
  ensureSymlink(join(nodeModules, '@linear-anim/runtime'), join(linearBitsRoot, 'packages/anim-runtime'));
  ensureSymlink(join(nodeModules, '@linearbits/sdk'), join(linearBitsRoot, 'packages/sdk'));
  ensurePluginSdkBuilt(linearBitsRoot, root);
  return linearBitsRoot;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const linearBitsRoot = prepareLinearBits();
    console.log(`✓ prepared @linearbits/sdk from ${linearBitsRoot}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
