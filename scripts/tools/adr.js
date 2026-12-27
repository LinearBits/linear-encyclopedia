(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, skillById, toolPage, today, downloadBlob }) => {
  if (toolPage !== 'adr') return;

  const titleIn = document.querySelector('#adr-title');
  const statusIn = document.querySelector('#adr-status');
  const contextIn = document.querySelector('#adr-context');
  const chosenIn = document.querySelector('#adr-chosen');
  const alt1In = document.querySelector('#adr-alt1');
  const alt2In = document.querySelector('#adr-alt2');
  const previewPre = document.querySelector('#adr-markdown-output');
  const dlBtn = document.querySelector('#adr-download');

  [chosenIn, alt1In, alt2In].forEach((sel, idx) => {
    if (!(sel instanceof HTMLSelectElement)) return;
    if (idx > 0) sel.innerHTML = '<option value="">— Optional rejected alternative —</option>';
    for (const s of data.skills) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      sel.appendChild(opt);
    }
  });

  const hashSkill = window.location.hash.replace(/^#/, '');
  if (chosenIn instanceof HTMLSelectElement) {
    chosenIn.value = skillById.has(hashSkill) ? hashSkill : 'postgresql';
    suggestAlternatives();
  }

  // Suggest only recorded alternatives: an unrelated technology was never a candidate.
  function suggestAlternatives() {
    const alts = (skillById.get(chosenIn?.value)?.related || [])
      .filter((r) => r.kind === 'alternative').map((r) => r.toId);
    if (alt1In) alt1In.value = alts[0] || '';
    if (alt2In) alt2In.value = alts[1] || '';
  }

  function buildAdrMarkdown() {
    const chosen = skillById.get(chosenIn?.value) || data.skills[0];
    const alts = [...new Set([alt1In?.value, alt2In?.value])]
      .filter((id) => id && id !== chosen.id && skillById.has(id))
      .map((id) => skillById.get(id));
    const customTitle = titleIn?.value?.trim() || `Adopt ${chosen.name} for Core Production Workload`;
    const status = statusIn?.value || 'Accepted';
    const ctx = contextIn?.value?.trim() ||
      `We need a dependable ${chosen.kind} meeting our latency, reliability, and team operational-complexity constraints without hidden scaling traps.`;

    const altLines = alts.length
      ? alts.map((a) => [
          `### Rejected Alternative: ${a.name}`,
          `- **Summary**: ${a.summary}`,
          `- **Scale Envelope**: Latency \`${a.scaleProfile?.latencyTier}\` · Ops complexity \`${a.scaleProfile?.opsComplexity}\` · Curve \`${a.scaleProfile?.learningCurve}\``,
          `- **Where ${a.name} shines**: ${(a.whenToUse || [])[0] || ''}`,
          `- **Why rejected for our constraint**: ${(a.whenNot || [])[0] || ''}`,
        ].join('\n')).join('\n\n')
      : '_No rejected alternatives selected._';

    return [
      `# ADR: ${customTitle}`,
      ``,
      `- **Date**: ${today()}`,
      `- **Status**: ${status}`,
      `- **Selected Technology**: ${chosen.name} (\`${chosen.id}\`)`,
      `- **Evaluated Alternatives**: ${alts.map((a) => a.name).join(', ') || 'None'}`,
      ``,
      `## 1. Context & Problem Statement`,
      ctx,
      ``,
      `## 2. Decision`,
      `We will adopt **${chosen.name}** (${chosen.summary})`,
      ``,
      `- **Latency Tier**: \`${chosen.scaleProfile?.latencyTier}\``,
      `- **Operational Complexity**: \`${chosen.scaleProfile?.opsComplexity}\``,
      `- **Team Learning Curve**: \`${chosen.scaleProfile?.learningCurve}\``,
      `- **Best-Fit Workload**: ${chosen.scaleProfile?.bestForWorkload}`,
      ``,
      `### Why ${chosen.name} Fits`,
      ...(chosen.whenToUse || []).map((u) => `- ${u}`),
      ``,
      `### Explicit Non-Goals / Boundaries`,
      ...(chosen.whenNot || []).map((n) => `- ${n}`),
      ``,
      `## 3. Alternatives Considered`,
      altLines,
      ``,
      `## 4. Known Failure Modes & Mitigations`,
      ...(chosen.pitfalls || []).map((p) => `- **${p.title}**: ${p.detail}`),
      ``,
      `## 5. Mandatory Pre-Launch Readiness Checklist`,
      ...(chosen.productionChecklist || []).map((c) => `- [ ] ${c}`),
      ``,
      `## 6. Day-2 Incident Runbook Triggers`,
      ...(chosen.incidentPlaybooks || []).map((pb) => `- **Symptom**: ${pb.symptom}\n  - *Root Cause*: ${pb.rootCause}\n  - *Mitigation*: ${pb.mitigation}`),
      ``,
    ].join('\n');
  }

  function syncAdr() {
    if (previewPre) previewPre.textContent = buildAdrMarkdown();
  }
  let ownAlternatives = false;
  [alt1In, alt2In].forEach((el) => el?.addEventListener('input', () => { ownAlternatives = true; }));
  chosenIn?.addEventListener('input', () => { if (!ownAlternatives) suggestAlternatives(); });
  [titleIn, statusIn, contextIn, chosenIn, alt1In, alt2In].forEach((el) => el?.addEventListener('input', syncAdr));
  [statusIn, chosenIn, alt1In, alt2In].forEach((el) => el?.addEventListener('change', syncAdr));
  dlBtn?.addEventListener('click', () => {
    const slugId = chosenIn?.value || 'decision';
    downloadBlob(`adr-${slugId}.md`, buildAdrMarkdown(), 'text/markdown;charset=utf-8');
  });
  syncAdr();
});
