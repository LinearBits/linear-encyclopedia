import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = [
  'LICENSE', 'NOTICE', 'LICENSE-MAP.md', 'LICENSE-CONTENT.md', 'CLA.md', 'TRADEMARKS.md', 'COMMERCIAL-LICENSE.md',
];

function revision() {
  if (!existsSync(join(root, '.git'))) return null;
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  const status = git('status', '--porcelain');
  if (status.status !== 0 || status.stdout) return null;
  const head = git('rev-parse', '--verify', 'HEAD');
  return head.status === 0 ? head.stdout.trim() : null;
}

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

const rev = revision();
const repo = 'https://github.com/LinearBits/linear-encyclopedia';
export const source = rev ? `${repo}/tree/${rev}` : repo;

export function writeSiteNotices(destination) {
  const manifest = { siteRevision: rev, noticeRevision: rev, source, sha256: {} };
  for (const file of files) {
    const bytes = readFileSync(join(root, file));
    if (!bytes.length) throw new Error(`Empty notice: ${file}`);
    const target = join(destination, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
    manifest.sha256[file] = sha256(bytes);
  }
  writeFileSync(join(destination, '.nojekyll'), '');
  writeFileSync(join(destination, 'revision.txt'), `${rev ?? 'local'}\n`);
  writeFileSync(join(destination, 'notices.json'), JSON.stringify(manifest, null, 2) + '\n');
}
