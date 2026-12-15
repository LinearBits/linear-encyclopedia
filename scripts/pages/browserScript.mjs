import { readFileSync } from 'node:fs';
import { searchQuery, skillDocument } from '../search.mjs';

// Classic scripts keep local file previews usable without a module server.
export function browserScript(source, ...helpers) {
  return `(() => {\n${helpers.join('\n')}\n${source}\n})();`;
}

export function bundleSearchScript() {
  const source = readFileSync(new URL('../assets/search.js', import.meta.url), 'utf8');
  return browserScript(source, skillDocument, searchQuery);
}
