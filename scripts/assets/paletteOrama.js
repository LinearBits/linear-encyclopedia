/* global __LINEAR_ORAMA__ */
function createOramaRunner(buildDoc) {
  if (typeof __LINEAR_ORAMA__ !== 'object' || !__LINEAR_ORAMA__) return null;
  let cachedItems = null;
  let db = null;
  let byKey = null;

  return function runOrama(entries, rawQuery, limit = 24) {
    const q = String(rawQuery || '').trim();
    if (q.length < 4 || !entries || !entries.length || limit <= 0) return [];
    if (cachedItems !== entries) {
      cachedItems = entries;
      byKey = new Map();
      db = __LINEAR_ORAMA__.create({
        schema: {
          key: 'string',
          title: 'string',
          sub: 'string',
          kind: 'string',
          search: 'string',
        },
      });
      const docs = [];
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        const key = String(i);
        byKey.set(key, entry);
        docs.push(buildDoc(entry, key));
      }
      __LINEAR_ORAMA__.insertMultiple(db, docs);
    }
    const res = __LINEAR_ORAMA__.search(db, {
      term: q,
      tolerance: q.length >= 7 ? 2 : 1,
      limit,
      boost: { title: 5, kind: 1.5, sub: 1.5, search: 1 },
    });
    const out = [];
    for (let i = 0; i < res.hits.length; i += 1) {
      const item = byKey.get(res.hits[i].document.key);
      if (item) out.push(item);
    }
    return out;
  };
}

const searchPaletteOrama = createOramaRunner((entry, key) => ({
  key,
  title: String(entry.title || ''),
  sub: String(entry.meta || entry.sub || ''),
  kind: String(entry.kind || ''),
  search: String(entry.search || ''),
}));

const searchCardsOrama = createOramaRunner((entry, key) => ({
  key,
  title: String(entry.dataset?.skillId || ''),
  sub: String(entry.dataset?.ops || ''),
  kind: String(entry.dataset?.kind || ''),
  search: String(entry.dataset?.search || ''),
}));

function applyCardOramaFallback(allEntries, facetEligible, queryText) {
  if (!searchCardsOrama || !facetEligible.length) return 0;
  const allowed = new Set(facetEligible);
  const hits = searchCardsOrama(allEntries, queryText, allEntries.length);
  let shown = 0;
  for (let i = 0; i < hits.length; i += 1) {
    const entry = hits[i];
    if (!allowed.has(entry)) continue;
    entry.hidden = false;
    shown += 1;
  }
  return shown;
}
