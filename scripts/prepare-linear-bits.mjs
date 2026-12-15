#!/usr/bin/env node
import { installPinnedSource } from './vendor/pinned-source.mjs';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  lstatSync,
  mkdirSync,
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

function ensurePluginSdkBuilt(linearBitsRoot, root) {
  const sdkDir = join(linearBitsRoot, 'packages/sdk');
  const expected = ['dist/plugin/index.js', 'dist/plugin/index.d.ts'];
  if (expected.every((rel) => existsSync(join(sdkDir, rel)))) return;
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
  const linearBitsRoot = prepareLinearBits();
  console.log(`✓ prepared @linearbits/sdk from ${linearBitsRoot}`);
}
