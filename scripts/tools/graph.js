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
      if (window.location.protocol !== 'file:') {
        try {
          window.history.replaceState(null, '', `#${id}`);
        } catch {}
      }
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
      if (window.location.protocol !== 'file:') {
        try {
          history.replaceState(null, '', `#${hit.id}`);
        } catch {}
      }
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
