(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, state, skillById, toolPage, esc, downloadBlob }) => {
  if (toolPage !== 'audit') return;

  const AUDIT_KEY = 'lb_enc_v1_audit';
  const pickerFilter = document.querySelector('#audit-skill-filter');
  const pickerBox = document.querySelector('#audit-skill-picker');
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
    }
  } else if (skillById.has(rawHash)) {
    selected.clear();
    selected.add(rawHash);
    const s = skillById.get(rawHash);
    (s.related || []).slice(0, 2).forEach((r) => selected.add(r.toId));
  }

  function renderSkillPicker() {
    if (!pickerBox) return;
    const q = (pickerFilter?.value || '').trim().toLowerCase();
    pickerBox.innerHTML = '';
    for (const s of data.skills) {
      if (q && !`${s.name} ${s.id}`.toLowerCase().includes(q) && !selected.has(s.id)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.setAttribute('aria-pressed', String(selected.has(s.id)));
      btn.textContent = s.name;
      btn.addEventListener('click', () => {
        if (selected.has(s.id)) selected.delete(s.id);
        else selected.add(s.id);
        renderSkillPicker();
        renderAudit();
      });
      pickerBox.appendChild(btn);
    }
  }

  function buildAuditMarkdown() {
    const checked = state.readJson(AUDIT_KEY, {});
    const chosenSkills = [...selected].map((id) => skillById.get(id)).filter(Boolean);
    const lines = [
      `# Pre-Launch Production Readiness Audit`,
      ``,
      `- **Generated**: ${new Date().toISOString().slice(0, 10)}`,
      `- **Audited Stack (${chosenSkills.length})**: ${chosenSkills.map((s) => s.name).join(', ')}`,
      ``,
    ];
    for (const s of chosenSkills) {
      lines.push(`## ${s.name} (\`opsComplexity: ${s.scaleProfile?.opsComplexity}\`)`);
      (s.productionChecklist || []).forEach((item, i) => {
        const mark = checked[`${s.id}::${i}`] ? 'x' : ' ';
        lines.push(`- [${mark}] ${item}`);
      });
      lines.push(``, `### Incident Runbooks`);
      (s.incidentPlaybooks || []).forEach((pb) => {
        lines.push(`- **${pb.symptom}** -> *Mitigation*: ${pb.mitigation}`);
      });
      lines.push(``);
    }
    return lines.join('\n');
  }

  function renderAudit() {
    if (!checklistContainer) return;
    const checked = state.readJson(AUDIT_KEY, {});
    const chosenSkills = [...selected].map((id) => skillById.get(id)).filter(Boolean);
    let total = 0;
    let done = 0;

    if (!chosenSkills.length) {
      checklistContainer.innerHTML = '<p class="muted">Select at least one technology above to synthesize your launch readiness checklist.</p>';
      if (progressFill) progressFill.style.width = '0%';
      if (progressLabel) progressLabel.textContent = '0 / 0 checks verified (0%)';
      return;
    }

    checklistContainer.innerHTML = chosenSkills.map((s) => {
      const checks = (s.productionChecklist || []).map((item, idx) => {
        const key = `${s.id}::${idx}`;
        total += 1;
        const isChecked = Boolean(checked[key]);
        if (isChecked) done += 1;
        return `<label class="audit-check-item">
          <input type="checkbox" data-audit-key="${esc(key)}" ${isChecked ? 'checked' : ''}>
          <span>${esc(item)}</span>
        </label>`;
      }).join('');
      const runbooks = (s.incidentPlaybooks || []).map((pb) =>
        `<div class="playbook-card"><strong>Symptom: ${esc(pb.symptom)}</strong><p><em>Root cause:</em> ${esc(pb.rootCause)}</p><p><em>Mitigation:</em> ${esc(pb.mitigation)}</p></div>`,
      ).join('');
      return `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem">
          <h3><a href="entries/${esc(s.id)}.html">${esc(s.name)}</a></h3>
          <span class="pill pill-ops-${esc(s.scaleProfile?.opsComplexity)}">Ops complexity: ${esc(s.scaleProfile?.opsComplexity)}</span>
        </div>
        ${checks}
        <details><summary>Day-2 Incident Playbooks (${(s.incidentPlaybooks || []).length})</summary><div class="playbook-grid" style="margin-top:.6rem">${runbooks}</div></details>
      </section>`;
    }).join('');

    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressLabel) progressLabel.textContent = `${done} / ${total} launch readiness checks verified (${pct}%)`;

    for (const box of checklistContainer.querySelectorAll('[data-audit-key]')) {
      box.addEventListener('change', () => {
        const latest = state.readJson(AUDIT_KEY, {});
        const k = box.getAttribute('data-audit-key');
        if (box.checked) latest[k] = true;
        else delete latest[k];
        state.writeJson(AUDIT_KEY, latest);
        renderAudit();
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
