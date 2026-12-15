#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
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

function installBundle(source, stage, git, environment) {
  const { url, sha256, commit } = source.bundle;
  const local = environment.LINEARBITS_SOURCE_BUNDLE;
  const bytes = local ? readFileSync(local) : execFileSync('curl', [
    '--disable', '--fail', '--silent', '--show-error', '--location', '--proto', '=https',
    '--retry', '2', '--max-time', '90', url,
  ], { maxBuffer: 8 * 1024 * 1024 });
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) {
    throw new Error('Unexpected LinearBits SDK bundle checksum.');
  }
  const file = join(stage, '.git', 'sdk.bundle');
  writeFileSync(file, bytes);
  git('bundle', 'unbundle', file);
  writeFileSync(join(stage, '.git', 'info', 'exclude'), '/packages/*/dist/\n');
  git('checkout', '--quiet', '--detach', commit);
  rmSync(file);
}

function fetchSparseLinearBits(source, target, environment) {
  const remote = environment[source.remoteEnv] || source.remote;
  const { LINEARBITS_SOURCE_TOKEN: token, ...env } = environment;
  for (const key of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY',
    'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_SHALLOW_FILE', 'GIT_QUARANTINE_PATH', 'GIT_CONFIG']) {
    delete env[key];
  }
  env.GIT_TERMINAL_PROMPT = '0';
  const gitOptions = [];
  if (token && remote === source.remote) {
    env.LINEARBITS_SOURCE_AUTH_HEADER = `Authorization: Basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`;
    gitOptions.push(`--config-env=http.${source.remote}.extraheader=LINEARBITS_SOURCE_AUTH_HEADER`);
  }
  mkdirSync(dirname(target), { recursive: true });
  const stage = mkdtempSync(join(dirname(target), `.${source.name}-build-`));
  const git = (...args) => {
    const res = spawnSync('git', [...gitOptions, ...args], { cwd: stage, env, stdio: 'inherit' });
    if (res.error) throw res.error;
    if (res.status !== 0) throw new Error(`git ${args[0]} failed while preparing ${source.name}.`);
  };
  try {
    git('init', '--quiet');
    if (source.bundle && !environment[source.remoteEnv]) {
      installBundle(source, stage, git, environment);
    } else {
      git('remote', 'add', 'origin', remote);
      git('config', 'remote.origin.promisor', 'true');
      git('config', 'remote.origin.partialclonefilter', 'blob:none');
      git('sparse-checkout', 'set', ...source.sparse);
      git('fetch', '--quiet', '--no-tags', '--depth=1', '--filter=blob:none', 'origin', source.revision);
      git('checkout', '--quiet', '--detach', 'FETCH_HEAD');
    }
    verifySourceObjects(stage, source);
    if (!hasRequired(stage, source.required)) {
      throw new Error(`Pinned ${source.name} revision is missing required packages.`);
    }
    try {
      renameSync(stage, target);
    } catch (error) {
      if (!hasRequired(target, source.required)) throw error;
    }
  } finally {
    rmSync(stage, { recursive: true, force: true });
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
  fetchSparseLinearBits(source, cached, environment);
  return cached;
}

function compileTypes(tscBin, cwd, { stub, include, exclude = [], options = {} }) {
  const project = mkdtempSync(join(tmpdir(), 'linear-encyclopedia-types-'));
  try {
    const config = join(project, 'tsconfig.json');
    writeFileSync(join(project, 'stubs.d.ts'), stub);
    writeFileSync(config, JSON.stringify({
      compilerOptions: {
        target: 'ES2023',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        strict: true,
        declaration: true,
        declarationMap: true,
        sourceMap: true,
        skipLibCheck: true,
        rootDir: join(cwd, 'src'),
        outDir: join(cwd, 'dist'),
        ...options,
      },
      include: ['stubs.d.ts', join(cwd, include)],
      exclude: exclude.map((pattern) => join(cwd, pattern)),
    }));
    execFileSync(process.execPath, [tscBin, '-p', config], { cwd, stdio: 'inherit' });
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

function ensureRuntimeTypesBuilt(linearBitsRoot, tscBin) {
  const runtimeDir = join(linearBitsRoot, 'packages/anim-runtime');
  if (
    existsSync(join(runtimeDir, 'dist/core/types.d.ts')) &&
    existsSync(join(runtimeDir, 'dist/core/types.js'))
  ) {
    return;
  }
  compileTypes(tscBin, runtimeDir, {
    stub: "declare module 'react' {\n  export type ComponentType<P = Record<string, unknown>> = (props: P) => unknown;\n}\n",
    include: 'src/core/types.ts',
  });
}

function ensurePluginSdkBuilt(linearBitsRoot, root) {
  const sdkDir = join(linearBitsRoot, 'packages/sdk');
  const expected = ['dist/plugin/index.js', 'dist/plugin/index.d.ts'];
  if (expected.every((rel) => existsSync(join(sdkDir, rel)))) return;
  const tscBin = join(root, 'node_modules/typescript/bin/tsc');
  if (!existsSync(tscBin)) {
    throw new Error(`Missing typescript compiler at ${tscBin}; run npm ci first.`);
  }
  ensureRuntimeTypesBuilt(linearBitsRoot, tscBin);
  compileTypes(tscBin, sdkDir, {
    stub: [
      "declare module 'react' {",
      '  export function createElement(...args: unknown[]): unknown;',
      '}',
      "declare module '@linear-anim/runtime/board' {",
      '  export const ArrayRow: unknown;',
      '}',
      '',
    ].join('\n'),
    include: 'src/plugin/**/*.ts',
    exclude: ['src/plugin/**/*.test.ts'],
    options: {
      exactOptionalPropertyTypes: true,
      noImplicitOverride: true,
      noUncheckedIndexedAccess: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noImplicitReturns: true,
      noFallthroughCasesInSwitch: true,
      paths: {
        '@linear-anim/runtime/core/types': [join(linearBitsRoot, 'packages/anim-runtime/dist/core/types.d.ts')],
      },
    },
  });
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
