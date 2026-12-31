import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { rankSkills, searchQuery, skillDocument } from '../scripts/search.mjs';
import { bundleSearchScript } from '../scripts/pages/browserScript.mjs';

const redis = {
  id: 'redis', name: 'Redis', aliases: ['Cache'], summary: 'Stores sessions',
  cheatSheet: [{ term: 'TTL', meaning: 'Expiry duration' }],
};

test('CLI ranking and browser search match every word without expanding compact documents', () => {
  const separated = searchQuery('  REDIS   sessions ');
  assert.equal(separated.text, 'redis sessions');
  assert.equal(rankSkills([redis], separated)[0].score, 10);
  for (const surface of ['palette', 'cards']) {
    const { text } = skillDocument(redis, surface);
    assert.ok(searchQuery('CACHE').matches(text));
    assert.ok(searchQuery('sessions  redis').matches(text));
    assert.ok(!searchQuery('redis queue').matches(text));
    assert.equal(text.includes('ttl'), surface === 'cards');
    assert.ok(!text.includes('expiry'));
  }
  assert.equal(rankSkills([redis], searchQuery('expiry'))[0].score, 15);
  const cohort = [redis, { ...redis, name: 'Another', id: 'other' }, { ...redis, name: 'Cache', id: 'cache' }];
  const ranked = rankSkills(cohort, searchQuery('cache'));
  assert.deepEqual(ranked.map(({ s, score }) => [s.name, score]), [['Cache', 135], ['Another', 35], ['Redis', 35]]);
  assert.deepEqual(rankSkills(cohort, searchQuery('   ')), []);
});

test('the browser bundle keeps saved filters, navigation entries and a 24-result palette', () => {
  const elements = [];
  function element(dataset = {}) {
    const el = {
      dataset, children: [], value: '',
      set textContent(value) { this.children = []; this.text = value; },
      setAttribute(k, v) { this[k] = v; },
      addEventListener(k, fn) { this[k] = fn; },
      append(...children) { this.children.push(...children); },
      appendChild(child) { this.children.push(child); },
      querySelector: () => null,
      focus() {}, showModal() {},
    };
    elements.push(el);
    return el;
  }
  const search = element();
  const open = element();
  const saved = ['bookmarked', 'mastered', 'studying'].map(filterSaved => element({ filterSaved }));
  const entries = ['a', 'b', 'c'].map(skillId => element({ skillId, search: 'cache' }));
  const document = {
    body: element({ home: '../' }),
    documentElement: element(),
    addEventListener() {},
    querySelector: name => ({ '#search': search, '#cmdk-trigger': open })[name],
    querySelectorAll: name => ({
      '#entry-list [data-search]': entries,
      '[data-filter-saved]': saved,
    })[name] || [],
    createElement: () => element(),
  };
  const catalog = {
    skills: Array.from({ length: 30 }, (_, i) => ({
      id: 'skill-' + i, name: 'Skill ' + i, aliases: ['Cache'], summary: 'Compact', kind: 'db',
    })),
  };
  const localStorage = { getItem: key => ({
    lb_enc_v1_bookmarks: '["a"]',
    lb_enc_v1_mastery: '{"b":"mastered","c":"studying"}',
  })[key] };
  const window = { addEventListener() {}, __LINEAR_ENCYCLOPEDIA__: catalog };
  runInNewContext(bundleSearchScript(), { document, window, localStorage, HTMLTextAreaElement: class {} });
  search.value = ' CACHE ';
  for (const [index, button] of saved.entries()) {
    button.click();
    assert.deepEqual(entries.map(e => !e.hidden), entries.map((_, i) => i === index));
  }
  search.value = 'missing';
  search.input();
  assert.ok(entries.every(e => e.hidden));
  open.click();
  const list = elements.find(el => el.className === 'cmdk-list');
  const input = elements.find(el => el.className === 'cmdk-input');
  assert.equal(list.children.length, 24);
  assert.equal(list.children[0].children[0].href, '../index.html');
  input.value = 'Cache';
  input.input();
  assert.equal(list.children.length, 24);
  assert.equal(list.children[23].children[0].href, '../entries/skill-23.html');
});

/** Runs the site script against a page with the given elements and returns its document listeners. */
function loadPage({ elements = {}, catalog, navigator, setTimeout, localStorage = { getItem: () => null } } = {}) {
  const listeners = {};
  const visited = [];
  const created = [];
  class El {
    constructor() { this.style = {}; this.children = []; this.dataset = {}; this.value = ''; created.push(this); }
    set textContent(value) { this.children = []; this.text = value; }
    get textContent() { return this.text ?? ''; }
    setAttribute(k, v) { this[k] = v; }
    getAttribute(k) { return this[k] ?? null; }
    addEventListener(k, fn) { this[k] = fn; }
    append(...children) { this.children.push(...children); }
    appendChild(child) { this.children.push(child); return child; }
    querySelector() { return null; }
    querySelectorAll() { return []; }
    closest() { return this; }
    focus() { this.focused = true; }
    showModal() { this.open = true; }
    close() { this.open = false; }
  }
  const document = {
    body: Object.assign(new El(), { dataset: { home: '' } }),
    documentElement: new El(),
    activeElement: null,
    addEventListener(k, fn) { (listeners[k] ??= []).push(fn); },
    querySelector: (selector) => elements[selector] ?? null,
    querySelectorAll: () => [],
    getElementById: (id) => elements[`#${id}`] ?? null,
    createElement: () => new El(),
  };
  const window = {
    addEventListener() {}, __LINEAR_ENCYCLOPEDIA__: catalog,
    location: { assign: (href) => visited.push(href) },
  };
  runInNewContext(bundleSearchScript(), {
    document, window, navigator, setTimeout, clearTimeout() {}, Element: El, HTMLAnchorElement: El,
    HTMLTextAreaElement: class {}, localStorage,
  });
  const press = (key, modifiers = {}) => {
    for (const fn of listeners.keydown) fn({ key, preventDefault() {}, ...modifiers });
  };
  const palette = (text) => {
    const input = created.find((el) => el.className === 'cmdk-input');
    input.value = text;
    input.input();
    return created.find((el) => el.className === 'cmdk-list').children.map((li) => li.children[0]?.href);
  };
  return { El, listeners, visited, press, palette, created, state: window.__LB_STATE__ };
}

test('the palette puts an exact name or alias first and matches words in any order', () => {
  const skill = (id, name, aliases = [], summary = '') => ({ id, name, aliases, summary, kind: 'tool' });
  const { press, palette } = loadPage({ catalog: {
    comparisons: [{ id: 'go-vs-rust', title: 'Go vs Rust', domain: 'Languages' }],
    skills: [
      ...Array.from({ length: 30 }, (_, i) => skill(`tool-${i}`, `Tool ${i}`, [], 'Works with C and Go')),
      skill('go', 'Go', ['Golang'], 'Compiled language'), skill('c', 'C', [], 'Systems language'),
      skill('google-cloud', 'Google Cloud', [], 'Cloud platform'),
      skill('redis', 'Redis', ['Valkey']), skill('valkey', 'Valkey'),
    ],
  } });
  press('/');
  assert.equal(palette('go')[0], 'entries/go.html');
  assert.deepEqual(palette('go').slice(1, 3), ['compare.html#go-vs-rust', 'entries/google-cloud.html']);
  assert.equal(palette('C')[0], 'entries/c.html');
  assert.equal(palette('golang')[0], 'entries/go.html');
  assert.equal(palette('valkey')[0], 'entries/valkey.html');
  assert.deepEqual(palette('language systems'), ['entries/c.html']);
});

test('the palette reaches guides, roadmaps and categories and names the active option', () => {
  const { press, palette, created } = loadPage({ catalog: {
    guides: ['go'], roadmaps: [{ id: 'backend', title: 'Backend Engineer', roleSummary: 'Services' }],
    categories: [{ id: 'language', title: 'Languages' }],
    skills: [{ id: 'go', name: 'Go', aliases: [], summary: '', kind: 'language' }],
  } });
  press('/');
  assert.deepEqual(palette('go'), ['entries/go.html', 'guides/go.html']);
  const input = created.find((el) => el.className === 'cmdk-input');
  assert.equal(input['aria-activedescendant'], 'cmdk-option-0');
  assert.deepEqual(palette('backend engineer'), ['roadmaps.html#backend']);
  assert.deepEqual(palette('languages'), ['categories/language.html']);
  palette('zzz');
  assert.equal(input['aria-expanded'], 'false');
});

test('a refused save is reported once and the value lasts for the page', () => {
  const { state, created } = loadPage({ localStorage: { getItem: () => null, setItem() { throw new Error('full'); } } });
  state.writeJson('k', [1]);
  state.writeJson('k', [1, 2]);
  assert.equal(state.readJson('k', []).length, 2);
  assert.equal(created.filter((el) => el.className === 'storage-warning').length, 1);
});

test('entry shortcuts leave the browser Back and Forward keys alone', () => {
  const link = (href) => Object.assign(Object.create(null), { href });
  const elements = {};
  const { El, press, visited } = loadPage({ elements });
  elements['[data-prev-entry]'] = Object.assign(new El(), link('prev.html'));
  elements['[data-next-entry]'] = Object.assign(new El(), link('next.html'));
  press('[', { metaKey: true });
  press(']', { metaKey: true });
  press('[', { ctrlKey: true });
  assert.deepEqual(visited, []);
  press('[');
  press(']', { ctrlKey: true, altKey: true });
  assert.deepEqual(visited, ['prev.html', 'next.html']);
});

test('a copy button always returns to its own label and reports a refused copy', async () => {
  const timers = [];
  let refuse = false;
  const elements = {};
  const { El, listeners } = loadPage({
    elements,
    navigator: { clipboard: { writeText: async () => { if (refuse) throw new Error('denied'); } } },
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
  });
  elements['#code'] = Object.assign(new El(), { text: 'go test ./...' });
  const button = Object.assign(new El(), { text: 'Copy Markdown', 'data-copy-target': 'code' });
  const click = () => Promise.all(listeners.click.map((fn) => fn({ target: button })));
  await click();
  assert.equal(button.textContent, 'Copied');
  await click();
  timers.at(-1)();
  assert.equal(button.textContent, 'Copy Markdown');
  refuse = true;
  await click();
  assert.equal(button.textContent, 'Copy failed');
});

test('empty-state "Reset all filters" button clears search input, resets filter pills, and re-renders results', () => {
  const created = [];
  function element(dataset = {}) {
    const listeners = {};
    const attrs = {};
    const el = {
      dataset,
      children: [],
      afterNodes: [],
      value: '',
      hidden: false,
      set textContent(value) { this.children = []; this.text = value; },
      get textContent() { return this.text ?? ''; },
      setAttribute(k, v) { attrs[k] = v; this[k] = v; },
      getAttribute(k) { return attrs[k]; },
      addEventListener(k, fn) { listeners[k] = fn; },
      dispatch(k, ev = {}) { listeners[k]?.(ev); },
      append(...children) { this.children.push(...children); },
      appendChild(child) { this.children.push(child); return child; },
      after(node) { this.afterNodes.push(node); },
      querySelector: () => null,
      focus() {},
      showModal() {},
    };
    created.push(el);
    return el;
  }

  const search = element();
  const entryList = element();
  const resultsCount = element();
  const kindAll = element({ filterKind: 'all' });
  const kindDb = element({ filterKind: 'database' });
  const opsAll = element({ filterOps: 'all' });
  const opsHigh = element({ filterOps: 'high' });
  const savedAll = element({ filterSaved: 'all' });
  const savedBm = element({ filterSaved: 'bookmarked' });
  const entries = [
    element({ skillId: 'postgresql', kind: 'database', ops: 'moderate', search: 'postgresql relational sql' }),
    element({ skillId: 'valkey', kind: 'cache', ops: 'low', search: 'valkey memory cache' }),
  ];

  const document = {
    body: element({ home: '' }),
    documentElement: element(),
    addEventListener() {},
    querySelector: (sel) => ({
      '#search': search,
      '#entry-list': entryList,
      '#results-count': resultsCount,
    })[sel] ?? null,
    querySelectorAll: (sel) => ({
      '#entry-list [data-search]': entries,
      '[data-filter-kind]': [kindAll, kindDb],
      '[data-filter-ops]': [opsAll, opsHigh],
      '[data-filter-saved]': [savedAll, savedBm],
    })[sel] ?? [],
    createElement: () => element(),
  };
  const localStorage = {
    getItem: (key) => ({ lb_enc_v1_bookmarks: '["postgresql"]' })[key] ?? null,
    setItem() {},
  };
  const window = { addEventListener() {}, __LINEAR_ENCYCLOPEDIA__: { skills: [] } };

  runInNewContext(bundleSearchScript(), {
    document,
    window,
    localStorage,
    HTMLTextAreaElement: class {},
  });

  const emptyStatus = entryList.afterNodes[0];
  assert.ok(emptyStatus, 'expected empty-state status paragraph inserted after #entry-list');
  const resetBtn = emptyStatus.children.find((c) => c.textContent === 'Reset all filters');
  assert.ok(resetBtn, 'expected "Reset all filters" button inside empty-state element');

  kindDb.dispatch('click');
  opsHigh.dispatch('click');
  savedBm.dispatch('click');
  search.value = 'no-such-skill-xyz';
  search.dispatch('input');

  assert.equal(emptyStatus.hidden, false);
  assert.ok(entries.every((e) => e.hidden));
  assert.equal(resultsCount.textContent, 'Showing 0 of 2 entries');

  assert.doesNotThrow(() => resetBtn.dispatch('click'));

  assert.equal(search.value, '');
  assert.equal(kindAll.getAttribute('aria-pressed'), 'true');
  assert.equal(kindDb.getAttribute('aria-pressed'), 'false');
  assert.equal(opsAll.getAttribute('aria-pressed'), 'true');
  assert.equal(opsHigh.getAttribute('aria-pressed'), 'false');
  assert.equal(savedAll.getAttribute('aria-pressed'), 'true');
  assert.equal(savedBm.getAttribute('aria-pressed'), 'false');
  assert.equal(emptyStatus.hidden, true);
  assert.ok(entries.every((e) => !e.hidden));
  assert.equal(resultsCount.textContent, 'Showing 2 of 2 entries');
});

test('command palette ignores IME composition keys and closes before navigating or clicking a link', () => {
  const { press, palette, created, visited } = loadPage({
    catalog: {
      comparisons: [{ id: 'go-vs-rust', title: 'Go vs Rust', domain: 'Languages' }],
      skills: [{ id: 'go', name: 'Go', aliases: [], summary: 'Compiled language', kind: 'language' }],
    },
  });
  press('/');
  const modal = created.find((el) => el.className === 'modal-backdrop');
  const input = created.find((el) => el.className === 'cmdk-input');
  const list = created.find((el) => el.className === 'cmdk-list');
  palette('go');
  assert.equal(modal.open, true);

  input.keydown({ key: 'ArrowDown', isComposing: true, preventDefault() {} });
  input.keydown({ key: 'Enter', isComposing: true, preventDefault() {} });
  assert.equal(modal.open, true);
  assert.deepEqual(visited, []);

  input.keydown({ key: 'Enter', isComposing: false, preventDefault() {} });
  assert.equal(modal.open, false);
  assert.deepEqual(visited, ['entries/go.html']);

  press('/');
  palette('go');
  assert.equal(modal.open, true);
  list.click({ target: list.children[0].children[0], metaKey: true });
  assert.equal(modal.open, true);
  list.click({ target: list.children[0].children[0] });
  assert.equal(modal.open, false);
});
