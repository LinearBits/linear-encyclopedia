import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { buildReadinessAudit } from '../scripts/readiness.mjs';
import { bundleToolsScript } from '../scripts/pages/toolPages.mjs';

const skills = [
  { id: 'postgresql', name: 'Postgres', productionChecklist: ['Back up', 'Restore'],
    incidentPlaybooks: [{ symptom: 'Delay', mitigation: 'Retry' }] },
  { id: 'valkey', name: 'Valkey', productionChecklist: ['Evict'] },
];

test('audit uses the original skill/index keys even after reordering and deselecting', () => {
  const keys = { 'postgresql::1': true, 'valkey::0': true, 'postgresql::9': true };
  const { sections, total, done, percent } = buildReadinessAudit(skills.toReversed(), keys);
  assert.deepEqual([total, done, percent], [3, 2, 67]);
  assert.deepEqual(sections[1].checks, [
    { key: 'postgresql::0', item: 'Back up', verified: false },
    { key: 'postgresql::1', item: 'Restore', verified: true },
  ]);
  assert.equal(buildReadinessAudit([skills[0]], keys).done, 1);
  assert.equal(buildReadinessAudit(skills).done, 0);
  assert.equal(buildReadinessAudit([], keys).percent, 0);
});

test('audit panel and Markdown use the same saved checks across selection changes', () => {
  const window = { location: { hash: '' } };
  const controls = new Map();
  function element() {
    return {
      style: {}, setAttribute() {}, appendChild() {}, querySelectorAll: () => [],
      addEventListener(event, handler) { this[event] = handler; },
    };
  }
  const document = {
    createElement: element,
    querySelector(name) {
      if (!controls.has(name)) controls.set(name, element());
      return controls.get(name);
    },
  };
  runInNewContext(bundleToolsScript(), { window, document });
  let markdown;
  const ctx = {
    toolPage: 'audit',
    data: { skills, stacks: [{ id: 'one', skillIds: ['postgresql'] }] },
    skillById: new Map(skills.map(s => [s.id, s])),
    state: { readJson(key) {
      assert.equal(key, 'lb_enc_v1_audit');
      return { 'postgresql::1': true, 'valkey::0': true };
    } },
    esc: String,
    inline: String,
    today: () => '2026-01-05',
    downloadBlob(_name, text) { markdown = text; },
  };
  for (const setup of window.__LB_TOOL_HANDLERS__) setup(ctx);
  function verify(ticks, progress) {
    controls.get('#audit-download-md').click();
    assert.equal(markdown.match(/- \[x\]/g).length, ticks);
    assert.equal(controls.get('#audit-checklist-output').innerHTML.match(/ checked>/g).length, ticks);
    assert.ok(controls.get('#audit-progress-label').textContent.startsWith(progress));
  }
  verify(2, '2 / 3');
  const select = controls.get('#audit-stack-preset');
  select.value = 'one';
  select.change();
  verify(1, '1 / 2');
  assert.match(markdown, /\[ \] Back up\n- \[x\] Restore/);
  assert.match(markdown, /Delay.*Retry/);
  assert.doesNotMatch(markdown, /Evict/);
});
