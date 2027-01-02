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
    if (window.location.hash && window.location.protocol !== 'file:') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {}
    }
    renderComparison();
  }));
  swapBtn?.addEventListener('click', () => {
    const tmp = selA.value;
    selA.value = selB.value;
    selB.value = tmp;
    renderComparison();
  });
});
