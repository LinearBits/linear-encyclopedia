import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { searchQuery, skillDocument } from '../search.mjs';

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

function buildOramaVendorBanner() {
  const result = esbuild.buildSync({
    stdin: {
      contents: 'export { create, insertMultiple, search } from "@orama/orama";',
      resolveDir: PACKAGE_ROOT,
      loader: 'js',
    },
    bundle: true,
    write: false,
    format: 'iife',
    globalName: '__LINEAR_ORAMA__',
    minify: true,
    platform: 'browser',
  });
  return result.outputFiles[0].text;
}

// Classic scripts keep local file previews usable without a module server.
export function browserScript(source, ...helpers) {
  return `(() => {\n${helpers.join('\n')}\n${source}\n})();`;
}

export function bundleSearchScript() {
  const oramaVendor = buildOramaVendorBanner();
  const paletteOrama = readFileSync(new URL('../assets/paletteOrama.js', import.meta.url), 'utf8');
  const source = readFileSync(new URL('../assets/search.js', import.meta.url), 'utf8');
  return browserScript(`${oramaVendor}\n${paletteOrama}\n${source}`, skillDocument, searchQuery);
}
