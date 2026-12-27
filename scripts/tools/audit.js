(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, state, skillById, toolPage, esc, inline, today, downloadBlob }) => {
  if (toolPage !== 'audit') return;

  const AUDIT_KEY = 'lb_enc_v1_audit';
  const pickerFilter = document.querySelector('#audit-skill-filter');
  const pickerBox = document.querySelector('#audit-skill-picker');
  const pickerStatus = document.querySelector('#audit-picker-status');
  const stackSelect = document.querySelector('#audit-stack-preset');
  const progressFill = document.querySelector('#audit-progress-fill');
  const progressLabel = document.querySelector('#audit-progress-label');
  const checklistContainer = document.querySelector('#audit-checklist-output');
  const dlBtn = document.querySelector('#audit-download-md');

  const selected = new Set(['postgresql', 'valkey', 'kubernetes', 'opentelemetry']);
  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash.startsWith('stack-')) {
    const st = data.stacks.find((s) => s.id === rawHash.slice(6));
    if (st) {
      selected.clear();
      st.skillIds.forEach((id) => selected.add(id));
      if (stackSelect) stackSelect.value = st.id;
    }
  } else if (skillById.has(rawHash)) {
    selected.clear();
    selected.add(rawHash);
    const s = skillById.get(rawHash);
    (s.related || []).slice(0, 2).forEach((r) => selected.add(r.toId));
  }

  const pickerButtons = new Map();

  function renderSkillPicker() {
    if (!pickerBox) return;
    const query = searchQuery(pickerFilter?.value || '');
    let found = 0;
    pickerBox.innerHTML = '';
    pickerButtons.clear();
    for (const s of data.skills) {
      const matches = query.matches(`${s.name} ${s.id} ${(s.aliases || []).join(' ')}`.toLowerCase());
      if (matches) found += 1;
      if (!matches && !selected.has(s.id)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.setAttribute('aria-pressed', String(selected.has(s.id)));
      btn.textContent = s.name;
      btn.addEventListener('click', () => {
        if (selected.has(s.id)) selected.delete(s.id);
        else selected.add(s.id);
        if (stackSelect) stackSelect.value = '';
        renderSkillPicker();
        renderAudit();
        (pickerButtons.get(s.id) ?? pickerFilter)?.focus();
      });
      pickerBox.appendChild(btn);
      pickerButtons.set(s.id, btn);
    }
    if (pickerStatus) {
      pickerStatus.textContent = found ? '' : 'No technology matches this filter. Your selection is still listed.';
    }
  }

  function selectedAudit() {
    const skills = [...selected].map((id) => skillById.get(id)).filter(Boolean);
    return buildReadinessAudit(skills, state.readJson(AUDIT_KEY, {}));
  }

  function buildAuditMarkdown() {
    const { sections } = selectedAudit();
    const lines = [
      `# Pre-Launch Production Readiness Audit`,
      ``,
      `- **Generated**: ${today()}`,
      `- **Audited Stack (${sections.length})**: ${sections.map((s) => s.name).join(', ')}`,
      ``,
    ];
    for (const s of sections) {
      lines.push(`## ${s.name} (\`opsComplexity: ${s.complexity}\`)`);
      for (const { item, verified } of s.checks) lines.push(`- [${verified ? 'x' : ' '}] ${item}`);
      lines.push(``, `### Incident Runbooks`);
      s.runbooks.forEach((pb) => {
        lines.push(`- **${pb.symptom}** -> *Mitigation*: ${pb.mitigation}`);
      });
      lines.push(``);
    }
    return lines.join('\n');
  }

  function renderProgress({ total, done, percent }) {
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressLabel) progressLabel.textContent = `${done} / ${total} launch readiness checks verified (${percent}%)`;
  }

  function renderAudit() {
    if (!checklistContainer) return;
    const audit = selectedAudit();
    const { sections } = audit;
    if (dlBtn) dlBtn.disabled = !sections.length;

    if (!sections.length) {
      checklistContainer.innerHTML = '<p class="muted">Select at least one technology above to synthesize your launch readiness checklist.</p>';
      if (progressFill) progressFill.style.width = '0%';
      if (progressLabel) progressLabel.textContent = '0 / 0 checks verified (0%)';
      return;
    }

    checklistContainer.innerHTML = sections.map((s) => {
      const checks = s.checks.map(({ item, key, verified }) => {
        return `<label class="audit-check-item">
          <input type="checkbox" data-audit-key="${esc(key)}" ${verified ? 'checked' : ''}>
          <span>${inline(item)}</span>
        </label>`;
      }).join('');
      const runbooks = s.runbooks.map((pb) =>
        `<div class="playbook-card"><strong>Symptom: ${inline(pb.symptom)}</strong><p><em>Root cause:</em> ${inline(pb.rootCause)}</p><p><em>Mitigation:</em> ${inline(pb.mitigation)}</p></div>`,
      ).join('');
      return `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem">
          <h3><a href="entries/${esc(s.id)}.html">${esc(s.name)}</a></h3>
          <span class="pill pill-ops-${esc(s.complexity)}">Ops complexity: ${esc(s.complexity)}</span>
        </div>
        ${checks}
        <details><summary>Day-2 Incident Playbooks (${s.runbooks.length})</summary><div class="playbook-grid" style="margin-top:.6rem">${runbooks}</div></details>
      </section>`;
    }).join('');

    renderProgress(audit);

    for (const box of checklistContainer.querySelectorAll('[data-audit-key]')) {
      box.addEventListener('change', () => {
        const latest = state.readJson(AUDIT_KEY, {});
        const k = box.getAttribute('data-audit-key');
        if (box.checked) latest[k] = true;
        else delete latest[k];
        state.writeJson(AUDIT_KEY, latest);
        // Redrawing the list here would drop keyboard focus and close open playbooks.
        renderProgress(selectedAudit());
      });
    }
  }

  stackSelect?.addEventListener('change', () => {
    const st = data.stacks.find((s) => s.id === stackSelect.value);
    if (!st) return;
    selected.clear();
    st.skillIds.forEach((id) => selected.add(id));
    renderSkillPicker();
    renderAudit();
  });
  pickerFilter?.addEventListener('input', renderSkillPicker);
  dlBtn?.addEventListener('click', () => {
    downloadBlob('launch-readiness-audit.md', buildAuditMarkdown(), 'text/markdown;charset=utf-8');
  });

  renderSkillPicker();
  renderAudit();
});
