(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, skillById, toolPage, esc }) => {
  if (toolPage !== 'compare') return;

  const selA = document.querySelector('#cmp-a');
  const selB = document.querySelector('#cmp-b');
  const selC = document.querySelector('#cmp-c');
  const output = document.querySelector('#cmp-output');
  const swapBtn = document.querySelector('#cmp-swap');

  function populateSelect(sel, allowEmpty) {
    if (!(sel instanceof HTMLSelectElement)) return;
    sel.innerHTML = allowEmpty ? '<option value="">— None (2-way compare) —</option>' : '';
    for (const s of data.skills) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.name} (${s.kind})`;
      sel.appendChild(opt);
    }
  }
  populateSelect(selA, false);
  populateSelect(selB, false);
  populateSelect(selC, true);

  function applyHashPreset() {
    const rawHash = window.location.hash.replace(/^#/, '').trim();
    const matchup = data.comparisons.find((c) => c.id === rawHash);
    if (matchup) {
      selA.value = matchup.skillIds[0] || 'postgresql';
      selB.value = matchup.skillIds[1] || 'mysql';
      selC.value = matchup.skillIds[2] || '';
      return;
    }
    if (skillById.has(rawHash)) {
      const chosen = skillById.get(rawHash);
      const altRel = (chosen.related || []).find((r) => r.kind === 'alternative') || (chosen.related || [])[0];
      selA.value = chosen.id;
      selB.value = altRel?.toId || (chosen.id === 'postgresql' ? 'mysql' : 'postgresql');
      selC.value = '';
      return;
    }
    selA.value = 'postgresql';
    selB.value = 'mysql';
    selC.value = 'sqlite';
  }

  function renderComparison() {
    const chosenIds = [...new Set([selA.value, selB.value, selC.value].filter((id) => skillById.has(id)))];
    const skills = chosenIds.map((id) => skillById.get(id));
    if (!output) return;
    if (skills.length < 2) {
      output.textContent = 'Choose at least two different technologies to compare.';
      return;
    }

    const exactMatchup = data.comparisons.find(
      (c) => c.skillIds.length === chosenIds.length && c.skillIds.every((id) => chosenIds.includes(id)),
    );

    let curatedHtml = '';
    if (exactMatchup) {
      const dimRows = exactMatchup.dimensions.map((dim) =>
        `<tr><th>${esc(dim.dimension)}</th>${skills.map((s) => `<td>${esc(dim.breakdown[s.id] || '—')}</td>`).join('')}</tr>`,
      ).join('');
      const verdicts = exactMatchup.winnersByConstraint.map((w) => {
        const winner = skillById.get(w.winnerId);
        return `<li><strong>${esc(winner?.name || w.winnerId)}</strong> — <em>${esc(w.constraint)}</em>: ${esc(w.rationale)}</li>`;
      }).join('');
      const triggers = exactMatchup.migrationTriggers.map((t) => `<li>${esc(t)}</li>`).join('');
      curatedHtml = `<div class="panel">
        <h2>Curated Architectural Matchup: ${esc(exactMatchup.title)}</h2>
        <p class="muted">${esc(exactMatchup.summary)}</p>
        <div class="compare-table-wrap"><table class="compare-table">
          <thead><tr><th>Architectural Dimension</th>${skills.map((s) => `<th>${esc(s.name)}</th>`).join('')}</tr></thead>
          <tbody>${dimRows}</tbody>
        </table></div>
        <div class="decision-grid" style="margin-top:1rem">
          <div class="decision-card good"><h3>Winner by Constraint</h3><ul>${verdicts}</ul></div>
          <div class="decision-card avoid"><h3>Migration Triggers</h3><ul>${triggers}</ul></div>
        </div>
      </div>`;
    }

    const row = (label, fn) => `<tr><th>${esc(label)}</th>${skills.map((s) => `<td>${fn(s)}</td>`).join('')}</tr>`;
    const listHtml = (arr) => `<ul>${(arr || []).slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

    output.innerHTML = `${curatedHtml}
    <div class="compare-table-wrap"><table class="compare-table">
      <thead><tr><th>Engineering Attribute</th>${skills.map((s) => `<th><a href="entries/${esc(s.id)}.html">${esc(s.name)}</a> <span class="pill">${esc(s.kind)}</span></th>`).join('')}</tr></thead>
      <tbody>
        ${row('Summary', (s) => esc(s.summary))}
        ${row('Latency Tier', (s) => `<code>${esc(s.scaleProfile?.latencyTier)}</code>`)}
        ${row('Ops Complexity', (s) => `<span class="pill pill-ops-${esc(s.scaleProfile?.opsComplexity)}">${esc(s.scaleProfile?.opsComplexity)}</span>`)}
        ${row('Learning Curve & Maturity', (s) => `${esc(s.scaleProfile?.learningCurve)} curve · ${esc(s.scaleProfile?.maturity)}`)}
        ${row('Best-Fit Workload', (s) => esc(s.scaleProfile?.bestForWorkload))}
        ${row('When to Use', (s) => listHtml(s.whenToUse))}
        ${row('When to Avoid', (s) => listHtml(s.whenNot))}
        ${row('Top Failure Modes', (s) => listHtml((s.pitfalls || []).map((p) => `${p.title}: ${p.detail}`)))}
        ${row('Production Launch Checks', (s) => listHtml(s.productionChecklist))}
        ${row('Ecosystem Relations', (s) => (s.related || []).map((r) => `<span class="pill">${esc(skillById.get(r.toId)?.name || r.toId)} (${esc(r.kind.replaceAll('_', ' '))})</span>`).join(' '))}
      </tbody>
    </table></div>`;
  }

  applyHashPreset();
  renderComparison();
  window.addEventListener('hashchange', () => { applyHashPreset(); renderComparison(); });
  [selA, selB, selC].forEach((el) => el?.addEventListener('change', renderComparison));
  swapBtn?.addEventListener('click', () => {
    const tmp = selA.value;
    selA.value = selB.value;
    selB.value = tmp;
    renderComparison();
  });
});

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, skillById, toolPage, esc }) => {
  if (toolPage !== 'graph') return;

  const canvas = document.querySelector('#knowledge-graph-canvas');
  const catSelect = document.querySelector('#graph-cat');
  const relSelect = document.querySelector('#graph-rel');
  const searchInput = document.querySelector('#graph-search');
  const egoToggle = document.querySelector('#graph-ego');
  const resetBtn = document.querySelector('#graph-reset');
  const inspector = document.querySelector('#graph-inspector');

  if (!(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext('2d');
  const catOrder = data.categories.map((c) => c.id);
  const palette = [
    '#3b82f6', '#06b6d4', '#10b981', '#8b9cf6', '#f59e0b',
    '#ec4899', '#6366f1', '#14b8a6', '#f97316', '#84cc16',
    '#0ea5e9', '#ef4444', '#22c55e', '#eab308', '#a855f7',
  ];
  const catColor = new Map(catOrder.map((id, i) => [id, palette[i % palette.length]]));

  const grouped = new Map(catOrder.map((id) => [id, []]));
  for (const s of data.skills) {
    const primary = s.categoryIds[0] || 'concept';
    (grouped.get(primary) || grouped.get('concept')).push(s);
  }

  const nodes = [];
  const nodeMap = new Map();
  let sectorIdx = 0;
  for (const [cid, list] of grouped.entries()) {
    const sectorAngle = (sectorIdx / catOrder.length) * Math.PI * 2;
    const cx = Math.cos(sectorAngle) * 320;
    const cy = Math.sin(sectorAngle) * 320;
    list.forEach((s, i) => {
      const ring = 42 + Math.floor(i / 7) * 44;
      const a = ((i % 7) / Math.min(7, list.length)) * Math.PI * 2 + sectorIdx * 0.4;
      const n = {
        id: s.id,
        skill: s,
        cat: cid,
        color: catColor.get(cid) || '#60a5fa',
        x: cx + Math.cos(a) * ring,
        y: cy + Math.sin(a) * ring,
      };
      nodes.push(n);
      nodeMap.set(s.id, n);
    });
    sectorIdx += 1;
  }

  const edges = [];
  for (const s of data.skills) {
    for (const r of s.related || []) {
      if (nodeMap.has(r.toId)) {
        edges.push({ from: s.id, to: r.toId, kind: r.kind });
      }
    }
  }

  let selectedId = window.location.hash.replace(/^#/, '') || 'postgresql';
  if (!nodeMap.has(selectedId)) selectedId = 'postgresql';
  let zoom = 0.82;
  let panX = 0;
  let panY = 0;
  let draggingPointer = null;
  let lastX = 0;
  let lastY = 0;
  let frame = null;
  let renderedNodes = [];

  function updateInspector() {
    const s = skillById.get(selectedId);
    if (!s || !inspector) return;
    const outbound = (s.related || []).map((r) =>
      `<li><a href="#${esc(r.toId)}">${esc(skillById.get(r.toId)?.name || r.toId)}</a> <span class="muted">(${esc(r.kind.replaceAll('_', ' '))})</span></li>`,
    ).join('');
    const inbound = edges
      .filter((e) => e.to === s.id)
      .map((e) => `<li><a href="#${esc(e.from)}">${esc(skillById.get(e.from)?.name || e.from)}</a> <span class="muted">(${esc(e.kind.replaceAll('_', ' '))})</span></li>`)
      .join('');
    inspector.innerHTML = `<h3>${esc(s.name)}</h3>
      <p class="muted">${esc(s.summary)}</p>
      <p><span class="pill">${esc(s.kind)}</span> <span class="pill pill-ops-${esc(s.scaleProfile?.opsComplexity)}">${esc(s.scaleProfile?.opsComplexity)} ops</span></p>
      <p><a class="btn btn-primary" href="entries/${esc(s.id)}.html">Open Full Entry →</a></p>
      <h4>Outbound Relations (${(s.related || []).length})</h4>
      <ul>${outbound || '<li>None</li>'}</ul>
      <h4>Inbound Dependents (${edges.filter((e) => e.to === s.id).length})</h4>
      <ul>${inbound || '<li>None</li>'}</ul>`;
  }

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const catFilter = catSelect?.value || 'all';
    const relFilter = relSelect?.value || 'all';
    const query = (searchInput?.value || '').trim().toLowerCase();
    const egoOnly = egoToggle instanceof HTMLInputElement ? egoToggle.checked : false;

    const neighborIds = new Set([selectedId]);
    for (const e of edges) {
      if (relFilter !== 'all' && e.kind !== relFilter) continue;
      if (e.from === selectedId) neighborIds.add(e.to);
      if (e.to === selectedId) neighborIds.add(e.from);
    }

    renderedNodes = nodes.filter((n) =>
      (catFilter === 'all' || n.skill.categoryIds.includes(catFilter)) &&
      (!egoOnly || neighborIds.has(n.id)) &&
      (!query || n.id === selectedId || `${n.skill.name} ${n.id}`.toLowerCase().includes(query))
    );
    const visibleNodes = new Set(renderedNodes.map((node) => node.id));
    const labelColor = getComputedStyle(document.body).color;

    ctx.save();
    ctx.translate(rect.width / 2 + panX, rect.height / 2 + panY);
    ctx.scale(zoom, zoom);

    for (const e of edges) {
      if (relFilter !== 'all' && e.kind !== relFilter) continue;
      if (!visibleNodes.has(e.from) || !visibleNodes.has(e.to)) continue;
      const a = nodeMap.get(e.from);
      const b = nodeMap.get(e.to);
      const isFocus = e.from === selectedId || e.to === selectedId;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = isFocus ? 'rgba(96, 165, 250, 0.85)' : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = isFocus ? 2 : 0.9;
      ctx.stroke();
    }

    for (const n of renderedNodes) {
      const isSelected = n.id === selectedId;
      const isNeighbor = neighborIds.has(n.id);
      ctx.beginPath();
      ctx.arc(n.x, n.y, isSelected ? 10 : isNeighbor ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();
      if (isSelected) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
      if (isSelected || isNeighbor || zoom > 1.15) {
        ctx.font = isSelected ? '700 12px system-ui, sans-serif' : '500 10.5px system-ui, sans-serif';
        ctx.fillStyle = labelColor;
        ctx.fillText(n.skill.name, n.x + 11, n.y + 4);
      }
    }
    ctx.restore();
  }

  function scheduleDraw() {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      draw();
    });
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || draggingPointer !== null) return;
    const rect = canvas.getBoundingClientRect();
    const wx = (e.clientX - rect.left - rect.width / 2 - panX) / zoom;
    const wy = (e.clientY - rect.top - rect.height / 2 - panY) / zoom;
    let hit;
    let closest = 12;
    for (const node of renderedNodes) {
      const distance = Math.hypot(node.x - wx, node.y - wy);
      if (distance < closest) { hit = node; closest = distance; }
    }
    if (hit) {
      selectedId = hit.id;
      history.replaceState(null, '', `#${hit.id}`);
      updateInspector();
      scheduleDraw();
      return;
    }
    draggingPointer = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    lastX = e.clientX;
    lastY = e.clientY;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== draggingPointer) return;
    panX += e.clientX - lastX;
    panY += e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    scheduleDraw();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, (e) => {
      if (e.pointerId === draggingPointer) draggingPointer = null;
    });
  }
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.min(2.6, Math.max(0.4, zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
    scheduleDraw();
  }, { passive: false });

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace(/^#/, '');
    if (nodeMap.has(h)) {
      selectedId = h;
      updateInspector();
      scheduleDraw();
    }
  });
  [catSelect, relSelect, egoToggle].forEach((el) => el?.addEventListener('change', scheduleDraw));
  searchInput?.addEventListener('input', scheduleDraw);
  resetBtn?.addEventListener('click', () => {
    zoom = 0.82;
    panX = 0;
    panY = 0;
    if (catSelect) catSelect.value = 'all';
    if (relSelect) relSelect.value = 'all';
    if (searchInput) searchInput.value = '';
    if (egoToggle instanceof HTMLInputElement) egoToggle.checked = false;
    scheduleDraw();
  });
  window.addEventListener('resize', scheduleDraw);

  updateInspector();
  draw();
});

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, skillById, toolPage, downloadBlob }) => {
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
    const chosenObj = skillById.get(chosenIn.value);
    const alts = (chosenObj?.related || []).filter((r) => r.kind === 'alternative').map((r) => r.toId);
    if (alt1In instanceof HTMLSelectElement) alt1In.value = alts[0] || 'mysql';
    if (alt2In instanceof HTMLSelectElement) alt2In.value = alts[1] || 'dynamodb';
  }

  function buildAdrMarkdown() {
    const chosen = skillById.get(chosenIn?.value) || data.skills[0];
    const alts = [alt1In?.value, alt2In?.value]
      .filter((id) => id && id !== chosen.id && skillById.has(id))
      .map((id) => skillById.get(id));
    const customTitle = titleIn?.value?.trim() || `Adopt ${chosen.name} for Core Production Workload`;
    const status = statusIn?.value || 'Accepted';
    const ctx = contextIn?.value?.trim() ||
      `We need a dependable ${chosen.kind} meeting our latency, reliability, and team operational-complexity constraints without hidden scaling traps.`;
    const today = new Date().toISOString().slice(0, 10);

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
      `- **Date**: ${today}`,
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
  [titleIn, statusIn, contextIn, chosenIn, alt1In, alt2In].forEach((el) => el?.addEventListener('input', syncAdr));
  [statusIn, chosenIn, alt1In, alt2In].forEach((el) => el?.addEventListener('change', syncAdr));
  dlBtn?.addEventListener('click', () => {
    const slugId = chosenIn?.value || 'decision';
    downloadBlob(`adr-${slugId}.md`, buildAdrMarkdown(), 'text/markdown;charset=utf-8');
  });
  syncAdr();
});

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, state, toolPage, esc }) => {
  if (toolPage !== 'interview') return;

  const catSel = document.querySelector('#iv-cat');
  const kindSel = document.querySelector('#iv-kind');
  const durSel = document.querySelector('#iv-duration');
  const drawBtn = document.querySelector('#iv-draw');
  const timerEl = document.querySelector('#iv-timer');
  const timerBtn = document.querySelector('#iv-timer-toggle');
  const promptEl = document.querySelector('#iv-prompt');
  const skillBadge = document.querySelector('#iv-skill-badge');
  const rubricDetails = document.querySelector('#iv-rubric-details');
  const rubricNotes = document.querySelector('#iv-rubric-notes');
  const scoreSummary = document.querySelector('#iv-score-summary');
  const gradeBtns = [...document.querySelectorAll('[data-iv-grade]')];

  const IV_KEY = 'lb_enc_v1_interview';
  let pool = [];
  let currentDrill = null;
  let remainingMs = 300_000;
  let deadline = null;
  let timerHandle = null;

  function rebuildPool() {
    const c = catSel?.value || 'all';
    const k = kindSel?.value || 'all';
    pool = [];
    for (const s of data.skills) {
      if (c !== 'all' && !s.categoryIds.includes(c)) continue;
      if (k !== 'all' && s.kind !== k) continue;
      for (const angle of (s.interviewAngles || []).slice(0, 3)) {
        pool.push({ skill: s, prompt: angle.prompt, notes: angle.notes });
      }
    }
  }

  function formatSec(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopTimer() {
    if (timerHandle !== null) clearInterval(timerHandle);
    timerHandle = null;
    deadline = null;
  }

  function resetTimer() {
    stopTimer();
    remainingMs = Number(durSel?.value || 300) * 1000;
    if (timerEl) timerEl.textContent = formatSec(Math.ceil(remainingMs / 1000));
    if (timerBtn) {
      timerBtn.textContent = 'Start Timer';
      timerBtn.disabled = !currentDrill;
    }
  }

  function updateTimer() {
    if (deadline === null) return;
    remainingMs = Math.max(0, deadline - Date.now());
    if (timerEl) timerEl.textContent = formatSec(Math.ceil(remainingMs / 1000));
    if (remainingMs === 0) {
      stopTimer();
      if (timerBtn) {
        timerBtn.textContent = 'Time Up';
        timerBtn.disabled = true;
      }
    }
  }

  function drawQuestion() {
    rebuildPool();
    currentDrill = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (skillBadge) {
      skillBadge.innerHTML = currentDrill
        ? `<a href="entries/${esc(currentDrill.skill.id)}.html">${esc(currentDrill.skill.name)}</a> · <span class="pill">${esc(currentDrill.skill.kind)}</span>`
        : '';
    }
    if (promptEl) promptEl.textContent = currentDrill?.prompt || 'No prompts match current filters.';
    if (rubricNotes) rubricNotes.textContent = currentDrill?.notes || '';
    if (rubricDetails instanceof HTMLDetailsElement) rubricDetails.open = false;
    for (const btn of gradeBtns) btn.disabled = !currentDrill;
    const scratch = document.querySelector('#iv-scratchpad');
    if (scratch instanceof HTMLTextAreaElement) scratch.value = '';
    resetTimer();
  }

  function renderScores() {
    const history = state.readJson(IV_KEY, []);
    const nailed = history.filter((h) => h.grade === 'nailed').length;
    const partial = history.filter((h) => h.grade === 'partial').length;
    const review = history.filter((h) => h.grade === 'review').length;
    if (scoreSummary) {
      scoreSummary.textContent = `Completed ${history.length} drills · Nailed: ${nailed} · Partial: ${partial} · Needs Review: ${review}`;
    }
  }

  timerBtn?.addEventListener('click', () => {
    if (!currentDrill || remainingMs === 0) return;
    if (deadline !== null) {
      updateTimer();
      stopTimer();
      if (remainingMs > 0) timerBtn.textContent = 'Resume Timer';
    } else {
      deadline = Date.now() + remainingMs;
      timerBtn.textContent = 'Pause Timer';
      timerHandle = setInterval(updateTimer, 250);
    }
  });

  for (const btn of gradeBtns) {
    btn.addEventListener('click', () => {
      if (!currentDrill) return;
      const history = state.readJson(IV_KEY, []);
      history.push({
        skillId: currentDrill.skill.id,
        grade: btn.getAttribute('data-iv-grade'),
        at: Date.now(),
      });
      state.writeJson(IV_KEY, history.slice(-200));
      renderScores();
      drawQuestion();
    });
  }

  [catSel, kindSel].forEach((el) => el?.addEventListener('change', drawQuestion));
  durSel?.addEventListener('change', resetTimer);
  drawBtn?.addEventListener('click', drawQuestion);
  renderScores();
  drawQuestion();
});

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, state, toolPage, esc }) => {
  if (toolPage !== 'flashcards') return;

  const SRS_KEY = 'lb_enc_v1_srs';
  const catSel = document.querySelector('#fc-cat');
  const typeSel = document.querySelector('#fc-type');
  const dueSel = document.querySelector('#fc-due');
  const stage = document.querySelector('#fc-stage');
  const metaEl = document.querySelector('#fc-meta');
  const frontEl = document.querySelector('#fc-front');
  const backEl = document.querySelector('#fc-back');
  const statusEl = document.querySelector('#fc-status');
  const rateBtns = [...document.querySelectorAll('[data-fc-rate]')];

  let deck = [];
  let index = 0;
  let revealed = false;

  function renderCard() {
    const srs = state.readJson(SRS_KEY, {});
    const reviewedCount = Object.keys(srs).length;
    for (const btn of rateBtns) btn.disabled = !deck.length;
    if (!deck.length) {
      if (metaEl) metaEl.textContent = '';
      if (frontEl) frontEl.textContent = 'All matching cards are caught up! Switch filter to "All cards" to keep practicing.';
      if (backEl) backEl.hidden = true;
      if (statusEl) statusEl.textContent = `0 cards in current queue · ${reviewedCount} reviewed overall`;
      return;
    }
    const card = deck[index % deck.length];
    if (metaEl) {
      metaEl.innerHTML = `<a href="entries/${esc(card.skillId)}.html">${esc(card.skillName)}</a> · <span class="pill">${esc(card.cardType)}</span> · Card ${index + 1} of ${deck.length}`;
    }
    if (frontEl) frontEl.textContent = card.front;
    if (backEl) {
      backEl.textContent = card.back;
      backEl.hidden = !revealed;
    }
    if (statusEl) {
      statusEl.textContent = `${deck.length} cards in queue · ${reviewedCount} reviewed in localStorage`;
    }
  }

  function rebuildDeck() {
    const srs = state.readJson(SRS_KEY, {});
    const now = Date.now();
    const c = catSel?.value || 'all';
    const t = typeSel?.value || 'all';
    const mode = dueSel?.value || 'all';
    deck = (data.flashcards || []).filter((card) => {
      if (c !== 'all' && card.categoryId !== c) return false;
      if (t !== 'all' && card.cardType !== t) return false;
      if (mode === 'due') {
        const rec = srs[card.id];
        if (rec && rec.dueAt > now) return false;
      }
      return true;
    });
    index = 0;
    revealed = false;
    renderCard();
  }

  function flip() {
    if (!deck.length) return;
    revealed = !revealed;
    if (backEl) backEl.hidden = !revealed;
  }

  function rateCard(rating) {
    if (!deck.length) return;
    const card = deck[index % deck.length];
    const srs = state.readJson(SRS_KEY, {});
    const prevBox = srs[card.id]?.box || 0;
    const intervalsMin = [1, 15, 720, 2880, 10080];
    const nextBox = rating === 1 ? 0 : Math.min(4, prevBox + (rating - 1));
    srs[card.id] = {
      box: nextBox,
      lastRating: rating,
      dueAt: Date.now() + intervalsMin[nextBox] * 60_000,
    };
    state.writeJson(SRS_KEY, srs);
    if (dueSel?.value === 'due') {
      rebuildDeck();
      return;
    }
    index = (index + 1) % deck.length;
    revealed = false;
    renderCard();
  }

  stage?.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) return;
    flip();
  });
  for (const btn of rateBtns) {
    btn.addEventListener('click', () => rateCard(Number(btn.getAttribute('data-fc-rate') || 3)));
  }
  [catSel, typeSel, dueSel].forEach((el) => el?.addEventListener('change', rebuildDeck));

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      flip();
    } else if (['1', '2', '3', '4'].includes(e.key)) {
      rateCard(Number(e.key));
    }
  });

  rebuildDeck();
});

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

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ state, toolPage }) => {
  if (toolPage === 'stacks' || toolPage === 'roadmaps') {
    function refreshMasteryProgress() {
      const mastery = state.getMasteryMap();
      for (const meter of document.querySelectorAll('[data-mastery-group]')) {
        const ids = (meter.getAttribute('data-mastery-skills') || '').split(',').filter(Boolean);
        const done = ids.filter((id) => mastery[id] === 'mastered').length;
        const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
        const fill = meter.querySelector('.progress-fill');
        const label = meter.querySelector('.js-mastery-label');
        if (fill instanceof HTMLElement) fill.style.width = `${pct}%`;
        if (label) label.textContent = `${done} of ${ids.length} skills mastered (${pct}%)`;
      }
      for (const btn of document.querySelectorAll('[data-quick-master]')) {
        const sid = btn.getAttribute('data-quick-master') || '';
        const isMastered = mastery[sid] === 'mastered';
        btn.setAttribute('aria-pressed', String(isMastered));
        btn.textContent = isMastered ? '✓ Mastered' : 'Mark mastered';
      }
    }

    document.addEventListener('click', (e) => {
      const btn = e.target instanceof Element ? e.target.closest('[data-quick-master]') : null;
      if (!btn) return;
      const sid = btn.getAttribute('data-quick-master');
      if (!sid) return;
      const cur = state.getMasteryMap()[sid];
      state.setMastery(sid, cur === 'mastered' ? 'none' : 'mastered');
      refreshMasteryProgress();
    });
    window.addEventListener('lb-mastery-change', refreshMasteryProgress);
    refreshMasteryProgress();
  }

  if (toolPage === 'glossary' || toolPage === 'snippets') {
    const qInput = document.querySelector('#tool-search');
    const filterBtns = [...document.querySelectorAll('[data-tool-filter]')];
    const items = [...document.querySelectorAll('[data-filter-item]')];
    const countEl = document.querySelector('#tool-results-count');
    let activeTag = 'all';

    function applyToolFilter() {
      const q = (qInput?.value || '').trim().toLowerCase();
      let shown = 0;
      for (const item of items) {
        const tag = item.getAttribute('data-item-tag') || '';
        const text = item.getAttribute('data-item-search') || '';
        const ok = (activeTag === 'all' || tag === activeTag) && (!q || text.includes(q));
        item.hidden = !ok;
        if (ok) shown += 1;
      }
      if (countEl) countEl.textContent = `Showing ${shown} of ${items.length} items`;
    }

    qInput?.addEventListener('input', applyToolFilter);
    for (const btn of filterBtns) {
      btn.addEventListener('click', () => {
        activeTag = btn.getAttribute('data-tool-filter') || 'all';
        for (const b of filterBtns) b.setAttribute('aria-pressed', String(b === btn));
        applyToolFilter();
      });
    }
  }
});

(() => {
  const data = window.__LINEAR_ENCYCLOPEDIA__;
  if (!data) return;

  const state = window.__LB_STATE__ || {
    getMasteryMap: () => ({}),
    setMastery: () => {},
    readJson: (_k, fb) => fb,
    writeJson: () => {},
  };

  const skillById = new Map(data.skills.map((s) => [s.id, s]));
  const catById = new Map(data.categories.map((c) => [c.id, c]));
  const toolPage = document.body.dataset.toolPage || '';

  function esc(val) {
    return String(val ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[ch]);
  }

  function downloadBlob(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const ctx = { data, state, skillById, catById, toolPage, esc, downloadBlob };
  const handlers = window.__LB_TOOL_HANDLERS__ || [];
  for (const handler of handlers) handler(ctx);
})();
