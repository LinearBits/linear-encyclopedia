import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { bundleToolsScript } from '../scripts/pages/toolPages.mjs';

/** A select, input or button that remembers its listeners. */
class Control {
  constructor() { this.listeners = {}; this.children = []; this.style = {}; this.value = ''; this.innerHTML = ''; this.dataset = {}; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  dispatch(type, event = {}) { for (const fn of this.listeners[type] ?? []) fn(event); }
  choose(value) { this.value = value; this.dispatch('input'); this.dispatch('change'); }
  setAttribute(name, value) { this[name] = value; }
  getAttribute(name) { return this[name] ?? null; }
  appendChild(child) { this.children.push(child); }
  querySelectorAll() { return []; }
  closest() { return null; }
  focus() { this.focused = true; }
  click() {}
  remove() {}
}

function load(toolPage, { data, hash = '', saved = {}, groups = {}, now, search = '' } = {}) {
  const controls = new Map();
  const files = [];
  const timers = [];
  const documentListeners = {};
  const document = {
    querySelector(selector) {
      if (selector === 'dialog[open]') return null;
      if (!controls.has(selector)) controls.set(selector, new Control());
      return controls.get(selector);
    },
    querySelectorAll: (selector) => groups[selector] ?? [],
    createElement: () => new Control(),
    addEventListener(type, fn) { documentListeners[type] = fn; },
    body: { dataset: { toolPage }, appendChild() {} },
  };
  const location = new URL('http://localhost/' + toolPage + '.html' + search + hash);
  const window = {
    location, addEventListener() {}, __LINEAR_ENCYCLOPEDIA__: { categories: [], skills: [], ...data },
    __LB_STATE__: {
      readJson: (key, fallback) => structuredClone(saved[key]) ?? fallback,
      writeJson(key, value) { saved[key] = structuredClone(value); },
    },
  };
  runInNewContext(bundleToolsScript(), {
    window, document, HTMLSelectElement: Control, HTMLTextAreaElement: Control, HTMLDetailsElement: Control,
    Element: Control, Blob: class { constructor(parts) { files.push(parts.join('')); } },
    URL: class extends URL { static createObjectURL() { return ''; } static revokeObjectURL() {} },
    URLSearchParams, location, history: { replaceState(_state, _title, url) { location.href = url.href; } },
    setTimeout: (fn) => timers.push(fn), clearTimeout() {}, setInterval() {}, clearInterval() {},
    ...(now ? { Date: now } : {}),
  });
  const press = (key, more) => documentListeners.keydown({ key, code: key, target: new Control(), preventDefault() {}, ...more });
  return { $: (selector) => controls.get(selector), files, timers, press, location };
}

const entry = (id, alternatives = []) => ({
  id, name: id.toUpperCase(), kind: 'tool', summary: `${id}.`, categoryIds: ['infra'], productionChecklist: ['Back up'],
  related: alternatives.map((toId) => ({ toId, kind: 'alternative' })),
});

test('the ADR generator suggests only recorded alternatives and never lists one twice', () => {
  const data = { skills: [entry('kafka', ['nats']), entry('kubernetes'), entry('nats'), entry('mysql'), entry('dynamodb')] };
  const { $ } = load('adr', { data, hash: '#kubernetes' });
  const alternatives = () => $('#adr-markdown-output').textContent.match(/Evaluated Alternatives\*\*: (.*)/)[1];
  assert.equal(alternatives(), 'None');
  $('#adr-chosen').choose('kafka');
  assert.equal(alternatives(), 'NATS');
  $('#adr-alt1').choose('mysql');
  $('#adr-alt2').choose('mysql');
  assert.equal(alternatives(), 'MYSQL');
  $('#adr-chosen').choose('kubernetes');
  assert.equal(alternatives(), 'MYSQL', 'a chosen alternative survives a new selection');
});

test('generated documents carry the date in the reader time zone', () => {
  class Evening extends Date {
    getFullYear() { return 2026; }
    getMonth() { return 0; }
    getDate() { return 5; }
    toISOString() { return '2026-01-06T03:00:00.000Z'; }
  }
  const data = { skills: [entry('postgresql')], stacks: [] };
  assert.match(load('adr', { data, now: Evening }).$('#adr-markdown-output').textContent, /\*\*Date\*\*: 2026-01-05/);
  const { $, files } = load('audit', { data, now: Evening });
  $('#audit-download-md').dispatch('click');
  assert.match(files[0], /\*\*Generated\*\*: 2026-01-05/);
});

test('a flashcard rated Hard returns in 15 minutes however well it was known', () => {
  const saved = { lb_enc_v1_srs: { a: { box: 4, dueAt: 0 } } };
  const flashcards = ['a', 'b'].map((id) => ({ id, skillId: id, skillName: id, categoryId: 'infra', cardType: 'term', front: `${id}?`, back: `Run \`${id} <x>\`` }));
  const { $, press } = load('flashcards', { data: { flashcards }, saved });
  assert.equal($('#fc-back').hidden, true);
  $('#fc-flip').dispatch('click');
  assert.equal($('#fc-back').hidden, false);
  assert.equal($('#fc-back').innerHTML, 'Run <code>a &lt;x&gt;</code>');
  assert.equal($('#fc-flip')['aria-expanded'], 'true');
  const before = Date.now();
  press('2');
  const { box, dueAt } = saved.lb_enc_v1_srs.a;
  assert.equal(box, 1);
  assert.ok(Math.abs(dueAt - before - 15 * 60_000) < 5000);
  assert.equal($('#fc-front').innerHTML, 'b?');
  assert.equal($('#fc-back').hidden, true);
  press('3');
  assert.equal(saved.lb_enc_v1_srs.b, undefined, 'a card cannot be rated before its answer shows');
  press('Space');
  press('3', { repeat: true });
  assert.equal(saved.lb_enc_v1_srs.b, undefined, 'a held key does not rate');
  press('3');
  assert.equal(saved.lb_enc_v1_srs.b.box, 2);
});

test('an empty due queue says when the next card returns and refills itself', () => {
  const saved = { lb_enc_v1_srs: { a: { box: 1, dueAt: Date.now() + 14.5 * 60_000 }, retired: { box: 1, dueAt: 0 } } };
  const flashcards = [{ id: 'a', skillId: 'a', skillName: 'a', categoryId: 'infra', cardType: 'term', front: 'a?', back: 'A' }];
  const { $, timers } = load('flashcards', { data: { flashcards }, saved });
  $('#fc-due').choose('due');
  assert.match($('#fc-front').textContent, /returns in 15 minutes/);
  assert.match($('#fc-status').textContent, /1 reviewed/, 'a card that no longer exists is not counted');
  saved.lb_enc_v1_srs.a.dueAt = 0;
  timers.at(-1)();
  assert.equal($('#fc-front').innerHTML, 'a?');
});

test('an interview filter keeps the scenario and its notes while they still match', () => {
  const skills = ['redis', 'kafka'].map((id) => ({ ...entry(id), interviewAngles: [{ prompt: id, notes: '' }] }));
  skills[1].categoryIds = ['streaming'];
  const { $ } = load('interview', { data: { skills } });
  const prompt = $('#iv-prompt').innerHTML;
  $('#iv-scratchpad').value = 'my notes';
  $('#iv-cat').choose(prompt === 'redis' ? 'infra' : 'streaming');
  assert.equal($('#iv-prompt').innerHTML, prompt);
  assert.equal($('#iv-scratchpad').value, 'my notes');
  $('#iv-cat').choose(prompt === 'redis' ? 'streaming' : 'infra');
  assert.notEqual($('#iv-prompt').innerHTML, prompt);
  assert.equal($('#iv-scratchpad').value, '');
});

test('the audit filter finds aliases, says when nothing matches, and an empty audit cannot be downloaded', () => {
  const data = { stacks: [], skills: [{ ...entry('postgresql'), aliases: ['pg'] }, { ...entry('kubernetes'), aliases: ['k8s'] }] };
  const { $ } = load('audit', { data, hash: '#postgresql' });
  $('#audit-skill-filter').choose('k8s');
  assert.deepEqual([...new Set($('#audit-skill-picker').children.slice(-2).map((b) => b.textContent))], ['POSTGRESQL', 'KUBERNETES']);
  assert.equal($('#audit-picker-status').textContent, '');
  $('#audit-skill-filter').choose('zzz');
  assert.match($('#audit-picker-status').textContent, /No technology matches/);
  assert.equal($('#audit-download-md').disabled, false);
  $('#audit-skill-picker').children.at(-1).dispatch('click');
  assert.equal($('#audit-download-md').disabled, true);
});

test('drawing a scenario always changes the question when another one exists', () => {
  const skill = { ...entry('redis'), interviewAngles: [{ prompt: 'One', notes: '' }, { prompt: 'Two', notes: '' }] };
  const { $ } = load('interview', { data: { skills: [skill] } });
  for (let i = 0; i < 20; i += 1) {
    const before = $('#iv-prompt').innerHTML;
    $('#iv-draw').dispatch('click');
    assert.notEqual($('#iv-prompt').innerHTML, before);
  }
});

test('glossary search matches separate words and says when nothing matches', () => {
  const item = (text) => Object.assign(new Control(), { 'data-item-tag': 'm', 'data-item-search': text });
  const items = [item('mvcc snapshot isolation postgresql'), item('raft leader election')];
  const { $ } = load('glossary', { groups: { '[data-filter-item]': items } });
  $('#tool-search').choose('postgresql mvcc');
  assert.deepEqual(items.map((i) => i.hidden), [false, true]);
  assert.equal($('#tool-results-count').textContent, 'Showing 1 of 2 items');
  $('#tool-search').choose('kerberos');
  assert.match($('#tool-results-count').textContent, /No items match/);
});

test('snippet links restore a language and search and clear both without losing unrelated state', () => {
  const items = ['go', 'python'].map(tag => Object.assign(new Control(), {
    'data-item-tag': tag, 'data-item-search': 'queue',
  }));
  const buttons = ['all', 'go', 'python'].map(toolFilter => Object.assign(new Control(), {
    dataset: { toolFilter },
  }));
  const { $, location } = load('snippets', {
    search: '?q=queue&tag=go&source=course',
    groups: { '[data-filter-item]': items, '[data-tool-filter]': buttons },
  });
  assert.deepEqual(items.map(item => item.hidden), [false, true]);
  $('#tool-search').dispatch('keydown', { key: 'Enter' });
  assert.equal(items[0].focused, true);
  $('[data-clear-tool-filters]').dispatch('click');
  assert.deepEqual(items.map(item => item.hidden), [false, false]);
  assert.equal(location.search, '?source=course');
  assert.equal($('#tool-search').focused, true);
});
