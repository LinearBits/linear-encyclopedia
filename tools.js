(() => {
function buildReadinessAudit(skills, checked = {}) {
  let total = 0;
  let done = 0;
  const sections = skills.map(skill => {
    const checks = (skill.productionChecklist ?? []).map((item, index) => {
      const key = `${skill.id}::${index}`;
      const verified = Boolean(checked[key]);
      total++;
      if (verified) done++;
      return { key, item, verified };
    });
    return {
      id: skill.id,
      name: skill.name,
      complexity: skill.scaleProfile?.opsComplexity,
      checks,
      runbooks: skill.incidentPlaybooks ?? [],
    };
  });
  return { sections, total, done, percent: total ? Math.round(done * 100 / total) : 0 };
}
function searchQuery(raw) {
  const words = raw.toLowerCase().split(/\s+/).filter(Boolean);
  return {
    text: words.join(' '),
    matches: text => words.every(word => text.includes(word)),
  };
}
(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, skillById, toolPage, esc, inline }) => {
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
        `<tr><th scope="row">${esc(dim.dimension)}</th>${skills.map((s) => `<td>${inline(dim.breakdown[s.id] || '—')}</td>`).join('')}</tr>`,
      ).join('');
      const verdicts = exactMatchup.winnersByConstraint.map((w) => {
        const winner = skillById.get(w.winnerId);
        return `<li><strong>${esc(winner?.name || w.winnerId)}</strong> — <em>${inline(w.constraint)}</em>: ${inline(w.rationale)}</li>`;
      }).join('');
      const triggers = exactMatchup.migrationTriggers.map((t) => `<li>${inline(t)}</li>`).join('');
      curatedHtml = `<div class="panel">
        <h2>Curated Architectural Matchup: ${esc(exactMatchup.title)}</h2>
        <p class="muted">${inline(exactMatchup.summary)}</p>
        <div class="compare-table-wrap" tabindex="0" role="region" aria-label="Curated comparison table"><table class="compare-table">
          <thead><tr><th scope="col">Architectural Dimension</th>${skills.map((s) => `<th scope="col">${esc(s.name)}</th>`).join('')}</tr></thead>
          <tbody>${dimRows}</tbody>
        </table></div>
        <div class="decision-grid" style="margin-top:1rem">
          <div class="decision-card good"><h3>Winner by Constraint</h3><ul>${verdicts}</ul></div>
          <div class="decision-card avoid"><h3>Migration Triggers</h3><ul>${triggers}</ul></div>
        </div>
      </div>`;
    }

    const row = (label, fn) => `<tr><th scope="row">${esc(label)}</th>${skills.map((s) => `<td>${fn(s)}</td>`).join('')}</tr>`;
    const listHtml = (arr) => `<ul>${(arr || []).slice(0, 4).map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;

    output.innerHTML = `${curatedHtml}
    <div class="compare-table-wrap" tabindex="0" role="region" aria-label="Attribute comparison table"><table class="compare-table">
      <thead><tr><th scope="col">Engineering Attribute</th>${skills.map((s) => `<th scope="col"><a href="entries/${esc(s.id)}.html">${esc(s.name)}</a> <span class="pill">${esc(s.kind)}</span></th>`).join('')}</tr></thead>
      <tbody>
        ${row('Summary', (s) => inline(s.summary))}
        ${row('Latency Tier', (s) => `<code>${esc(s.scaleProfile?.latencyTier)}</code>`)}
        ${row('Ops Complexity', (s) => `<span class="pill pill-ops-${esc(s.scaleProfile?.opsComplexity)}">${esc(s.scaleProfile?.opsComplexity)}</span>`)}
        ${row('Learning Curve & Maturity', (s) => `${esc(s.scaleProfile?.learningCurve)} curve · ${esc(s.scaleProfile?.maturity)}`)}
        ${row('Best-Fit Workload', (s) => inline(s.scaleProfile?.bestForWorkload))}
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
  window.addEventListener('hashchange', () => {
    if (!window.location.hash) return;
    applyHashPreset();
    renderComparison();
    output?.scrollIntoView({ block: 'start' });
  });
  [selA, selB, selC].forEach((el) => el?.addEventListener('change', () => {
    // The address must not keep naming a matchup that is no longer shown, and
    // choosing that matchup again has to change it.
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    renderComparison();
  }));
  swapBtn?.addEventListener('click', () => {
    const tmp = selA.value;
    selA.value = selB.value;
    selB.value = tmp;
    renderComparison();
  });
});

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, skillById, toolPage, esc, inline }) => {
  if (toolPage !== 'graph') return;

  const canvas = document.querySelector('#knowledge-graph-canvas');
  const catSelect = document.querySelector('#graph-cat');
  const relSelect = document.querySelector('#graph-rel');
  const searchInput = document.querySelector('#graph-search');
  const egoToggle = document.querySelector('#graph-ego');
  const resetBtn = document.querySelector('#graph-reset');
  const zoomInBtn = document.querySelector('#graph-zoom-in');
  const zoomOutBtn = document.querySelector('#graph-zoom-out');
  const inspector = document.querySelector('#graph-inspector');

  if (!(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext('2d');
  const graphHost = canvas.parentElement;
  let fallbackPanel = document.querySelector('#graph-a11y-list');
  if (!fallbackPanel && graphHost) {
    fallbackPanel = document.createElement('div');
    fallbackPanel.id = 'graph-a11y-list';
    fallbackPanel.style.cssText = 'margin-top:0.75rem;';
    graphHost.appendChild(fallbackPanel);
  }
  if (fallbackPanel) {
    fallbackPanel.addEventListener('click', (event) => {
      const btn = typeof event.target?.closest === 'function'
        ? event.target.closest('[data-graph-node]')
        : null;
      if (!btn || (typeof fallbackPanel.contains === 'function' && !fallbackPanel.contains(btn))) return;
      const id = btn.getAttribute('data-graph-node');
      if (!id) return;
      window.history.replaceState(null, '', `#${id}`);
      selectNode(id);
    });
  }
  let emptyBanner = document.querySelector('#graph-empty-state');
  if (!emptyBanner && graphHost) {
    emptyBanner = document.createElement('div');
    emptyBanner.id = 'graph-empty-state';
    emptyBanner.setAttribute('role', 'status');
    emptyBanner.hidden = true;
    emptyBanner.className = 'graph-empty';
    emptyBanner.innerHTML = '<span>No matching nodes for the current filters.</span><button type="button" class="btn btn-sm" id="graph-empty-reset">Reset filters</button>';
    graphHost.appendChild(emptyBanner);
  }
  if (!ctx) {
    canvas.hidden = true;
  }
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
  const MIN_ZOOM = 0.4;
  const MAX_ZOOM = 2.6;
  const LABEL_SIZE = 12;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let draggingPointer = null;
  let lastX = 0;
  let lastY = 0;
  let frame = null;
  let renderedNodes = [];
  let lastA11ySignature = null;
  let cachedLabelColor = null;

  // Show the whole graph when it stays readable. On a phone it does not, so start at the selected node.
  function fitView() {
    const { width, height } = canvas.getBoundingClientRect();
    const reachX = Math.max(...nodes.map((n) => Math.abs(n.x))) + 24;
    const reachY = Math.max(...nodes.map((n) => Math.abs(n.y))) + 24;
    const fit = Math.min(width / (2 * reachX), height / (2 * reachY));
    panX = 0;
    panY = 0;
    zoom = fit >= MIN_ZOOM ? Math.min(1, fit) : 0.82;
    if (fit < MIN_ZOOM) centerSelected();
  }

  function centerSelected() {
    const node = nodeMap.get(selectedId);
    panX = -node.x * zoom;
    panY = -node.y * zoom;
  }

  function selectNode(id) {
    selectedId = id;
    // A relation can lead out of the chosen category, and a selected node must be on screen.
    const category = catSelect?.value || 'all';
    if (category !== 'all' && !nodeMap.get(id).skill.categoryIds.includes(category)) catSelect.value = 'all';
    updateInspector();
    revealSelected();
    scheduleDraw();
  }

  function revealSelected() {
    const { width, height } = canvas.getBoundingClientRect();
    const node = nodeMap.get(selectedId);
    const x = Math.abs(node.x * zoom + panX);
    const y = Math.abs(node.y * zoom + panY);
    if (x > width / 2 - 24 || y > height / 2 - 24) centerSelected();
  }

  function zoomBy(factor) {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor));
    panX *= next / zoom;
    panY *= next / zoom;
    zoom = next;
    scheduleDraw();
  }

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
      <p class="muted">${inline(s.summary)}</p>
      <p><span class="pill">${esc(s.kind)}</span> <span class="pill pill-ops-${esc(s.scaleProfile?.opsComplexity)}">${esc(s.scaleProfile?.opsComplexity)} ops</span></p>
      <p><a class="btn btn-primary" href="entries/${esc(s.id)}.html">Open Full Entry →</a></p>
      <h4>Outbound Relations (${(s.related || []).length})</h4>
      <ul>${outbound || '<li>None</li>'}</ul>
      <h4>Inbound Dependents (${edges.filter((e) => e.to === s.id).length})</h4>
      <ul>${inbound || '<li>None</li>'}</ul>`;
  }

  function renderAccessibleList(visibleList) {
    if (!fallbackPanel) return;
    const signature = `${selectedId}|${visibleList.map((n) => n.id).join(',')}`;
    if (signature === lastA11ySignature) return;
    lastA11ySignature = signature;

    const wasOpen = fallbackPanel.querySelector('details')?.open ?? !ctx;
    const summaryLabel = ctx
      ? `Browse visible nodes (${visibleList.length})`
      : `Knowledge Graph list view (${visibleList.length} nodes — 2D canvas unavailable)`;
    const items = visibleList
      .map(
        (n) =>
          `<li><button type="button" class="btn btn-xs" data-graph-node="${esc(n.id)}" aria-pressed="${
            n.id === selectedId ? 'true' : 'false'
          }">${esc(n.skill.name)}</button></li>`,
      )
      .join('');
    const focusedId = document.activeElement?.closest?.('#graph-a11y-list [data-graph-node]')?.getAttribute('data-graph-node');
    fallbackPanel.innerHTML = `<details${wasOpen ? ' open' : ''}>
      <summary>${summaryLabel}</summary>
      <ul style="display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:8px 0 0;margin:0;">${
        items || '<li class="muted">No matching nodes.</li>'
      }</ul>
    </details>`;
    if (focusedId) fallbackPanel.querySelector(`[data-graph-node="${focusedId}"]`)?.focus();
  }

  function draw() {
    const catFilter = catSelect?.value || 'all';
    const relFilter = relSelect?.value || 'all';
    const query = searchQuery(searchInput?.value || '');
    const matchesQuery = ({ id, skill }) =>
      query.matches(`${skill.name} ${id} ${(skill.aliases || []).join(' ')}`.toLowerCase());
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
      (n.id === selectedId || matchesQuery(n))
    );
    renderAccessibleList(renderedNodes);
    if (emptyBanner) {
      // The selected node always stays, so on its own it does not mean that the search found something.
      emptyBanner.hidden = renderedNodes.some(matchesQuery);
      const emptyReset = emptyBanner.querySelector('#graph-empty-reset');
      if (emptyReset && !emptyReset.dataset.bound) {
        emptyReset.dataset.bound = '1';
        emptyReset.addEventListener('click', () => resetBtn?.click());
      }
    }
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const visibleNodes = new Set(renderedNodes.map((node) => node.id));
    if (cachedLabelColor === null) {
      cachedLabelColor = getComputedStyle(document.body).color;
    }
    const labelColor = cachedLabelColor;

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
        ctx.strokeStyle = labelColor;
        ctx.stroke();
      }
    }

    // Labels keep one size on screen at every zoom. The selected node is named first,
    // and a label that would cover another waits until you zoom in.
    const labels = renderedNodes
      .filter((n) => neighborIds.has(n.id) || zoom > 1.15)
      .sort((a, b) => (b.id === selectedId) - (a.id === selectedId) || neighborIds.has(b.id) - neighborIds.has(a.id));
    const placed = [];
    ctx.fillStyle = labelColor;
    for (const n of labels) {
      ctx.font = `${n.id === selectedId ? 700 : 500} ${LABEL_SIZE / zoom}px system-ui, sans-serif`;
      const box = {
        left: n.x + 11,
        right: n.x + 11 + ctx.measureText(n.skill.name).width,
        top: n.y - LABEL_SIZE / zoom / 2,
        bottom: n.y + LABEL_SIZE / zoom / 2,
      };
      if (placed.some((p) => box.left < p.right && box.right > p.left && box.top < p.bottom && box.bottom > p.top)) continue;
      placed.push(box);
      ctx.fillText(n.skill.name, box.left, n.y + LABEL_SIZE / zoom / 3);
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
    let closest = (e.pointerType === 'touch' ? 20 : 12) / zoom;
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
    // A trackpad sends many small steps and a mouse a few large ones, some of them counted in lines.
    const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 100 : e.deltaY;
    zoomBy(Math.exp(-Math.max(-120, Math.min(120, pixels)) * 0.0012));
  }, { passive: false });
  zoomInBtn?.addEventListener('click', () => zoomBy(1.25));
  zoomOutBtn?.addEventListener('click', () => zoomBy(0.8));

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace(/^#/, '');
    if (nodeMap.has(h)) selectNode(h);
  });
  [catSelect, relSelect, egoToggle].forEach((el) => el?.addEventListener('change', scheduleDraw));
  searchInput?.addEventListener('input', scheduleDraw);
  resetBtn?.addEventListener('click', () => {
    fitView();
    if (catSelect) catSelect.value = 'all';
    if (relSelect) relSelect.value = 'all';
    if (searchInput) searchInput.value = '';
    if (egoToggle instanceof HTMLInputElement) egoToggle.checked = false;
    scheduleDraw();
  });
  window.addEventListener('resize', scheduleDraw);
  const invalidateThemeAndDraw = () => {
    cachedLabelColor = null;
    scheduleDraw();
  };
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', invalidateThemeAndDraw);
  new MutationObserver(invalidateThemeAndDraw).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme'],
  });

  updateInspector();
  fitView();
  draw();
});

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

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, state, toolPage, esc, inline }) => {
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
  const announceEl = document.querySelector('#iv-announce');
  const gradeBtns = [...document.querySelectorAll('[data-iv-grade]')];

  const IV_KEY = 'lb_enc_v1_interview';
  const HISTORY_LIMIT = 200;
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
      if (announceEl) announceEl.textContent = 'Time is up. Reveal the rubric and grade your answer.';
    }
  }

  /** A filter that still allows the scenario on screen must not throw away the notes written for it. */
  function applyFilters() {
    rebuildPool();
    if (!pool.some(({ prompt }) => prompt === currentDrill?.prompt)) drawQuestion();
  }

  function drawQuestion() {
    rebuildPool();
    const fresh = pool.filter(({ prompt }) => prompt !== currentDrill?.prompt);
    const drills = fresh.length ? fresh : pool;
    currentDrill = drills.length ? drills[Math.floor(Math.random() * drills.length)] : null;
    if (skillBadge) {
      skillBadge.innerHTML = currentDrill
        ? `<a href="entries/${esc(currentDrill.skill.id)}.html">${esc(currentDrill.skill.name)}</a> · <span class="pill">${esc(currentDrill.skill.kind)}</span>`
        : '';
    }
    if (promptEl) promptEl.innerHTML = inline(currentDrill?.prompt || 'No prompts match current filters.');
    if (rubricNotes) rubricNotes.innerHTML = inline(currentDrill?.notes);
    if (rubricDetails instanceof HTMLDetailsElement) rubricDetails.open = false;
    for (const btn of gradeBtns) btn.disabled = !currentDrill;
    const scratch = document.querySelector('#iv-scratchpad');
    if (scratch instanceof HTMLTextAreaElement) scratch.value = '';
    if (announceEl) announceEl.textContent = '';
    resetTimer();
  }

  function renderScores() {
    const history = state.readJson(IV_KEY, []);
    const nailed = history.filter((h) => h.grade === 'nailed').length;
    const partial = history.filter((h) => h.grade === 'partial').length;
    const review = history.filter((h) => h.grade === 'review').length;
    if (scoreSummary) {
      scoreSummary.textContent = `${history.length >= HISTORY_LIMIT ? `Last ${HISTORY_LIMIT}` : `Completed ${history.length}`} drills · Nailed: ${nailed} · Partial: ${partial} · Needs Review: ${review}`;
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
      state.writeJson(IV_KEY, history.slice(-HISTORY_LIMIT));
      renderScores();
      drawQuestion();
    });
  }

  [catSel, kindSel].forEach((el) => el?.addEventListener('change', applyFilters));
  durSel?.addEventListener('change', resetTimer);
  drawBtn?.addEventListener('click', drawQuestion);
  renderScores();
  drawQuestion();
});

(window.__LB_TOOL_HANDLERS__ = window.__LB_TOOL_HANDLERS__ || []).push(({ data, state, toolPage, esc, inline }) => {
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
  const flipBtn = document.querySelector('#fc-flip');
  const rateBtns = [...document.querySelectorAll('[data-fc-rate]')];

  let deck = [];
  let index = 0;
  let revealed = false;
  let dueTimer = null;

  function renderAnswer() {
    if (backEl) backEl.hidden = !revealed;
    // A rating means something only once the answer has been seen.
    for (const btn of rateBtns) btn.disabled = !deck.length || !revealed;
    if (!flipBtn) return;
    flipBtn.disabled = !deck.length;
    flipBtn.setAttribute('aria-expanded', String(revealed));
    flipBtn.textContent = revealed ? 'Hide answer' : 'Show answer';
  }

  function matchesFilters(card) {
    const c = catSel?.value || 'all';
    const t = typeSel?.value || 'all';
    return (c === 'all' || card.categoryId === c) && (t === 'all' || card.cardType === t);
  }

  function waitText(ms) {
    const minutes = Math.max(1, Math.ceil(ms / 60_000));
    const [count, unit] = minutes < 60 ? [minutes, 'minute']
      : minutes < 2880 ? [Math.ceil(minutes / 60), 'hour'] : [Math.ceil(minutes / 1440), 'day'];
    return `${count} ${unit}${count === 1 ? '' : 's'}`;
  }

  /** Time until the next card of an empty due queue comes back, or null when nothing is scheduled. */
  function nextDueIn(srs) {
    const times = (data.flashcards || []).filter(matchesFilters)
      .map((card) => srs[card.id]?.dueAt).filter(Number.isFinite);
    return times.length ? Math.max(0, Math.min(...times) - Date.now()) : null;
  }

  function renderCard() {
    renderAnswer();
    clearTimeout(dueTimer);
    const srs = state.readJson(SRS_KEY, {});
    const reviewedCount = (data.flashcards || []).filter((card) => srs[card.id]).length;
    if (!deck.length) {
      const wait = dueSel?.value === 'due' ? nextDueIn(srs) : null;
      // Longer waits than a day outlast the page and would overflow a timer.
      if (wait !== null && wait < 86_400_000) dueTimer = setTimeout(rebuildDeck, wait + 250);
      if (metaEl) metaEl.textContent = '';
      if (frontEl) {
        frontEl.textContent = wait === null
          ? 'No cards match these filters.'
          : `No cards are due. The next one returns in ${waitText(wait)}. Set Study Queue to "All matching cards" to keep practicing.`;
      }
      if (statusEl) statusEl.textContent = `0 cards in current queue · ${reviewedCount} reviewed in this browser`;
      return;
    }
    const card = deck[index % deck.length];
    if (metaEl) {
      metaEl.innerHTML = `<a href="entries/${esc(card.skillId)}.html">${esc(card.skillName)}</a> · <span class="pill">${esc(card.cardType)}</span> · Card ${index + 1} of ${deck.length}`;
    }
    if (frontEl) frontEl.innerHTML = inline(card.front);
    if (backEl) backEl.innerHTML = inline(card.back);
    if (statusEl) {
      statusEl.textContent = `${deck.length} cards in queue · ${reviewedCount} reviewed in this browser`;
    }
  }

  function rebuildDeck() {
    const srs = state.readJson(SRS_KEY, {});
    const now = Date.now();
    const mode = dueSel?.value || 'all';
    deck = (data.flashcards || []).filter((card) => {
      if (!matchesFilters(card)) return false;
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
    renderAnswer();
  }

  function rateCard(rating) {
    if (!deck.length || !revealed) return;
    const card = deck[index % deck.length];
    const srs = state.readJson(SRS_KEY, {});
    const prevBox = srs[card.id]?.box || 0;
    const intervalsMin = [1, 15, 720, 2880, 10080];
    // Again and Hard bring any card back in 1 and 15 minutes; only Good and Easy move it on.
    const nextBox = rating <= 2 ? rating - 1 : Math.min(4, prevBox + (rating - 1));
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
    if (e.target instanceof Element && e.target.closest('a, button')) return;
    // Selecting part of the answer to copy it ends with a click too.
    const selection = window.getSelection?.();
    if (selection?.toString() && backEl?.contains(selection.anchorNode)) return;
    flip();
  });
  flipBtn?.addEventListener('click', flip);
  for (const btn of rateBtns) {
    btn.addEventListener('click', () => {
      rateCard(Number(btn.getAttribute('data-fc-rate') || 3));
      // Space must flip the next card, not rate it unseen.
      flipBtn?.focus();
    });
  }
  [catSel, typeSel, dueSel].forEach((el) => el?.addEventListener('change', rebuildDeck));

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const within = (selector) => e.target instanceof Element && e.target.closest(selector);
    if (within('input, textarea, select, [contenteditable="true"]')) return;
    if (e.code === 'Space') {
      if (within('button, a, summary')) return;
      e.preventDefault();
      if (!e.repeat) flip();
    } else if (!e.repeat && ['1', '2', '3', '4'].includes(e.key)) {
      rateCard(Number(e.key));
    }
  });

  rebuildDeck();
});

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
        const name = btn.getAttribute('data-skill-name');
        if (name) btn.setAttribute('aria-label', `${isMastered ? 'Mastered' : 'Mark mastered'}: ${name}`);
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
    // Going back can restore the page as it was left, before a skill was marked on its own page.
    window.addEventListener('pageshow', (event) => { if (event.persisted) refreshMasteryProgress(); });
    window.addEventListener('storage', refreshMasteryProgress);
    refreshMasteryProgress();
  }

  if (toolPage === 'glossary' || toolPage === 'snippets') {
    const qInput = document.querySelector('#tool-search');
    const filterBtns = [...document.querySelectorAll('[data-tool-filter]')];
    const items = [...document.querySelectorAll('[data-filter-item]')];
    const countEl = document.querySelector('#tool-results-count');
    let activeTag = 'all';

    function applyToolFilter() {
      const query = searchQuery(qInput?.value || '');
      let shown = 0;
      for (const item of items) {
        const tag = item.getAttribute('data-item-tag') || '';
        const text = item.getAttribute('data-item-search') || '';
        const ok = (activeTag === 'all' || tag === activeTag) && query.matches(text);
        item.hidden = !ok;
        if (ok) shown += 1;
      }
      if (countEl) {
        countEl.textContent = shown
          ? `Showing ${shown} of ${items.length} items`
          : 'No items match. Clear the search or choose All.';
      }
    }

    qInput?.addEventListener('input', applyToolFilter);
    window.addEventListener('pageshow', () => { if (qInput?.value) applyToolFilter(); });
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

  /** Escaped text with `code` marks shown as code, as the built pages show them. */
  function inline(val) {
    return esc(val).replace(/`([^`\n]+)`/g, '<code>$1</code>');
  }

  /** Today in the reader's time zone, as YYYY-MM-DD. */
  function today() {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, '0')).join('-');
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

  const ctx = { data, state, skillById, catById, toolPage, esc, inline, today, downloadBlob };
  const handlers = window.__LB_TOOL_HANDLERS__ || [];
  for (const handler of handlers) handler(ctx);
})();

})();