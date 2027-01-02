import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { oramaSearchSkills, rankSkills, searchQuery } from '../scripts/search.mjs';
import { bundleSearchScript } from '../scripts/pages/browserScript.mjs';

const sampleSkills = [
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    kind: 'orchestration',
    aliases: ['k8s'],
    summary: 'Container orchestration platform for scheduling workloads',
    cheatSheet: [{ term: 'Pod', meaning: 'Smallest deployable compute unit' }],
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    kind: 'database',
    aliases: ['postgres'],
    summary: 'ACID relational database with MVCC and pgvector',
    cheatSheet: [{ term: 'MVCC', meaning: 'Multi-version concurrency control' }],
  },
];

test('Orama powers typo-tolerant skill search fallback without breaking exact ranking', () => {
  const typoHits = rankSkills(sampleSkills, searchQuery('kubernets'));
  assert.equal(typoHits[0]?.s.id, 'kubernetes');
  const pgTypo = rankSkills(sampleSkills, searchQuery('postgers'));
  assert.equal(pgTypo[0]?.s.id, 'postgresql');
  assert.deepEqual(rankSkills(sampleSkills, searchQuery('zzzzqqq')), []);

  const oramaDirect = oramaSearchSkills(sampleSkills, 'orchestration');
  assert.equal(oramaDirect[0]?.s.id, 'kubernetes');
});

test('browser search bundle uses Orama for command palette typo queries', () => {
  const docListeners = {};
  function makeEl() {
    const attrs = {};
    const children = [];
    const cls = new Set();
    const elListeners = {};
    return {
      children,
      dataset: {},
      value: '',
      textContent: '',
      hidden: false,
      style: {},
      classList: {
        toggle: (k, force) => (force === false ? cls.delete(k) : cls.add(k)),
        add: (k) => cls.add(k),
        remove: (k) => cls.delete(k),
      },
      setAttribute: (k, v) => {
        attrs[k] = v;
      },
      getAttribute: (k) => attrs[k],
      addEventListener: (k, fn) => {
        elListeners[k] = fn;
      },
      dispatch: (k, ev = {}) => elListeners[k]?.(ev),
      append(...nodes) {
        children.push(...nodes);
      },
      appendChild(node) {
        children.push(node);
        return node;
      },
      querySelector: () => null,
      querySelectorAll: () => [],
      focus() {},
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    };
  }
  const created = [];
  const document = {
    body: Object.assign(makeEl(), { dataset: { home: '' } }),
    documentElement: makeEl(),
    addEventListener(type, fn) {
      docListeners[type] = fn;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => {
      const el = makeEl();
      created.push(el);
      return el;
    },
  };
  const window = {
    addEventListener() {},
    __LINEAR_ENCYCLOPEDIA__: {
      guides: [],
      roadmaps: [],
      categories: [],
      skills: sampleSkills,
    },
  };
  const localStorage = { getItem: () => null, setItem() {} };

  runInNewContext(bundleSearchScript(), {
    document,
    window,
    localStorage,
    HTMLTextAreaElement: class {},
  });

  docListeners.keydown({ key: '/', metaKey: false, ctrlKey: false, altKey: false, preventDefault() {} });
  const inputEl = created.find((el) => el.className === 'cmdk-input');
  const listEl = created.find((el) => el.getAttribute('role') === 'listbox' || el.className === 'cmdk-list');
  assert.ok(inputEl && listEl, 'expected palette input and list elements');
  inputEl.value = 'kubernets';
  inputEl.dispatch('input');
  const hrefs = listEl.children
    .map((li) => li.children?.[0]?.getAttribute('href'))
    .filter(Boolean);
  assert.ok(hrefs.includes('entries/kubernetes.html'), `expected kubernetes match, got ${JSON.stringify(hrefs)}`);
});

test('browser #search filter uses Orama typo fallback while respecting facet filters', () => {
  const listeners = {};
  function element(dataset = {}) {
    const attrs = {};
    const elListeners = {};
    return {
      dataset,
      children: [],
      afterNodes: [],
      value: '',
      hidden: false,
      set textContent(value) { this.text = value; },
      get textContent() { return this.text ?? ''; },
      setAttribute(k, v) { attrs[k] = v; },
      getAttribute: (k) => attrs[k],
      addEventListener(k, fn) { elListeners[k] = fn; },
      dispatch(k, ev = {}) { elListeners[k]?.(ev); },
      append(...nodes) { this.children.push(...nodes); },
      appendChild(node) { this.children.push(node); return node; },
      after(node) { this.afterNodes.push(node); },
      querySelector: () => null,
      focus() {},
      showModal() {},
    };
  }
  const search = element();
  const entryList = element();
  const statusEl = element();
  const kindAll = element({ filterKind: 'all' });
  const kindDb = element({ filterKind: 'database' });
  const entries = [
    element({ skillId: 'kubernetes', kind: 'orchestration', ops: 'high', search: 'kubernetes k8s container orchestration' }),
    element({ skillId: 'postgresql', kind: 'database', ops: 'moderate', search: 'postgresql postgres acid relational mvcc' }),
  ];
  const document = {
    body: element({ home: '' }),
    documentElement: element(),
    addEventListener(k, fn) { listeners[k] = fn; },
    querySelector: (sel) => ({ '#search': search, '#entry-list': entryList, '#results-count': statusEl })[sel] ?? null,
    querySelectorAll: (sel) => ({
      '#entry-list [data-search]': entries,
      '[data-filter-kind]': [kindAll, kindDb],
    })[sel] ?? [],
    createElement: () => element(),
  };
  const window = { addEventListener() {}, __LINEAR_ENCYCLOPEDIA__: { skills: sampleSkills } };
  let storageReads = 0;
  runInNewContext(bundleSearchScript(), {
    document,
    window,
    localStorage: { getItem() { storageReads++; return null; }, setItem() {} },
    HTMLTextAreaElement: class {},
  });

  storageReads = 0;
  search.value = 'kubernets';
  search.dispatch('input');
  assert.equal(storageReads, 0, 'ordinary typing does not read personal study state');
  assert.equal(entries[0].hidden, false);
  assert.equal(entries[1].hidden, true);
  assert.equal(statusEl.textContent, 'Showing 1 of 2 entries');

  // Typo fallback must respect active facet filters.
  kindDb.dispatch('click');
  assert.equal(entries[0].hidden, true);
  assert.equal(statusEl.textContent, 'Showing 0 of 2 entries');

  kindAll.dispatch('click');
  search.value = 'no-such-skill-xyz';
  search.dispatch('input');
  assert.equal(entries[0].hidden, true);
  assert.equal(entries[1].hidden, true);
  assert.equal(statusEl.textContent, 'Showing 0 of 2 entries');
});

test('facet-filtered card typo fallback does not drop matches beyond global top 24 and handles 4-char typos', () => {
  function element(dataset = {}) {
    const attrs = {};
    const elListeners = {};
    return {
      dataset,
      children: [],
      afterNodes: [],
      value: '',
      hidden: false,
      set textContent(value) { this.text = value; },
      get textContent() { return this.text ?? ''; },
      setAttribute(k, v) { attrs[k] = v; },
      getAttribute: (k) => attrs[k],
      addEventListener(k, fn) { elListeners[k] = fn; },
      dispatch(k, ev = {}) { elListeners[k]?.(ev); },
      append(...nodes) { this.children.push(...nodes); },
      appendChild(node) { this.children.push(node); return node; },
      after(node) { this.afterNodes.push(node); },
      querySelector: () => null,
      focus() {},
      showModal() {},
    };
  }
  const search = element();
  const entryList = element();
  const statusEl = element();
  const kindAll = element({ filterKind: 'all' });
  const kindDb = element({ filterKind: 'database' });
  const entries = [
    ...Array.from({ length: 29 }, (_, i) => element({
      skillId: `service-${i}`,
      kind: 'tool',
      ops: 'low',
      search: `service-${i} tool service runtime`,
    })),
    element({
      skillId: 'jwt',
      kind: 'database',
      ops: 'low',
      search: 'jwt token service authentication',
    }),
  ];
  const document = {
    body: element({ home: '' }),
    documentElement: element(),
    addEventListener() {},
    querySelector: (sel) => ({ '#search': search, '#entry-list': entryList, '#results-count': statusEl })[sel] ?? null,
    querySelectorAll: (sel) => ({
      '#entry-list [data-search]': entries,
      '[data-filter-kind]': [kindAll, kindDb],
    })[sel] ?? [],
    createElement: () => element(),
  };
  runInNewContext(bundleSearchScript(), {
    document,
    window: { addEventListener() {}, __LINEAR_ENCYCLOPEDIA__: { skills: [] } },
    localStorage: { getItem: () => null, setItem() {} },
    HTMLTextAreaElement: class {},
  });

  kindDb.dispatch('click');
  search.value = 'servce';
  search.dispatch('input');
  assert.equal(entries[29].hidden, false);
  assert.equal(statusEl.textContent, 'Showing 1 of 30 entries');

  search.value = 'jwat';
  search.dispatch('input');
  assert.equal(entries[29].hidden, false);
  assert.equal(statusEl.textContent, 'Showing 1 of 30 entries');
});
