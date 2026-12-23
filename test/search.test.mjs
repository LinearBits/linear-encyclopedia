import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { rankSkills, searchQuery, skillDocument } from '../scripts/search.mjs';
import { bundleSearchScript } from '../scripts/pages/browserScript.mjs';

const redis = {
  id: 'redis', name: 'Redis', aliases: ['Cache'], summary: 'Stores sessions',
  cheatSheet: [{ term: 'TTL', meaning: 'Expiry duration' }],
};

test('CLI ranking and browser phrases share fields without expanding compact documents', () => {
  const separated = searchQuery('  REDIS   sessions ', 'words');
  assert.equal(separated.text, 'redis sessions');
  assert.equal(rankSkills([redis], separated)[0].score, 10);
  for (const surface of ['palette', 'cards']) {
    const { text } = skillDocument(redis, surface);
    assert.ok(searchQuery('CACHE', 'phrase').matches(text));
    assert.ok(!searchQuery('redis sessions', 'phrase').matches(text));
    assert.ok(!searchQuery('stores   sessions', 'phrase').matches(text));
    assert.equal(text.includes('ttl'), surface === 'cards');
    assert.ok(!text.includes('expiry'));
  }
  assert.equal(rankSkills([redis], searchQuery('expiry', 'words'))[0].score, 15);
  const cohort = [redis, { ...redis, name: 'Another', id: 'other' }, { ...redis, name: 'Cache', id: 'cache' }];
  const ranked = rankSkills(cohort, searchQuery('cache', 'words'));
  assert.deepEqual(ranked.map(({ s, score }) => [s.name, score]), [['Cache', 135], ['Another', 35], ['Redis', 35]]);
  assert.deepEqual(rankSkills(cohort, searchQuery('   ', 'words')), []);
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
