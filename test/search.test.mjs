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
