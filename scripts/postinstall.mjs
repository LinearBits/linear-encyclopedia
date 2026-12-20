#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const built = existsSync(fileURLToPath(new URL('../dist/index.js', import.meta.url)));
if (process.env.LINEARBITS_SKIP_PREPARE_SOURCES !== '1' && !built) {
  const { prepareLinearBits } = await import('./prepare-linear-bits.mjs');
  console.log(`✓ prepared @linearbits/sdk from ${prepareLinearBits()}`);
}
