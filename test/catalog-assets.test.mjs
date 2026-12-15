import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { alignedMobileCatalog, assetMatches, catalogAssets } from '../scripts/pages/catalogAssets.mjs';

test('rejects stale browser assets even if their name and byte length match', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'catalog-audit-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const assets = catalogAssets('1.0', []);
  assert.deepEqual([...assets.keys()], ['catalog-data.js', 'search-index.js']);
  for (const [name, expected] of assets) {
    const file = join(dir, name);
    assert.equal(assetMatches(file, expected), false);
    writeFileSync(file, expected);
    assert.equal(assetMatches(file, expected), true);
    writeFileSync(file, expected.replace('typescript', 'typescrapt'));
    assert.equal(assetMatches(file, expected), false);
  }
});

test('mobile parity matches by ID and rejects stale text and duplicate entries', () => {
  const entries = [{ id:'a', summary:'one' }, { id:'b', summary:'two' }];
  assert.equal(alignedMobileCatalog(entries, [...entries].reverse()), true);
  assert.equal(alignedMobileCatalog(entries, [entries[1], entries[1]]), false);
  assert.equal(alignedMobileCatalog(entries, [entries[0], { id:'b', summary:'old' }]), false);
});
