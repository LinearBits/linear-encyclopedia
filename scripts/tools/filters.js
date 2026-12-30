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
    const clear = document.querySelector('[data-clear-tool-filters]');
    let activeTag = 'all';

    function applyToolFilter() {
      for (const button of filterBtns) {
        button.setAttribute('aria-pressed', String(button.dataset.toolFilter === activeTag));
      }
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
          : 'No items match. Clear filters to see all items.';
      }
      if (clear) clear.disabled = !qInput?.value && activeTag === 'all';
      const url = new URL(location.href);
      for (const [key, value] of [['q', qInput?.value.trim()], ['tag', activeTag === 'all' ? '' : activeTag]]) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      if (location.protocol !== 'file:' && url.href !== location.href) {
        history.replaceState(history.state, '', url);
      }
    }

    function restoreToolFilters() {
      const params = new URLSearchParams(location.search);
      if (qInput) qInput.value = params.get('q') || '';
      const tag = params.get('tag');
      activeTag = filterBtns.some(button => button.dataset.toolFilter === tag) ? tag : 'all';
      applyToolFilter();
    }
    clear?.addEventListener('click', () => {
      if (qInput) qInput.value = '';
      activeTag = 'all';
      applyToolFilter();
      qInput?.focus();
    });
    qInput?.addEventListener('input', applyToolFilter);
    qInput?.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      const first = items.find(item => !item.hidden);
      if (!first) return;
      first.tabIndex = -1;
      first.focus();
    });
    window.addEventListener('pageshow', restoreToolFilters);
    window.addEventListener('popstate', restoreToolFilters);
    for (const btn of filterBtns) {
      btn.addEventListener('click', () => {
        activeTag = btn.getAttribute('data-tool-filter') || 'all';
        applyToolFilter();
      });
    }
    restoreToolFilters();
  }
});
