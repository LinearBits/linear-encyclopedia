// Global interactive shell: Theme Switcher, Multi-Faceted Filtering, Bookmarks,
// Mastery Status, Personal Engineering Notes, Keyboard Navigation, and Command Palette.
(() => {
  const STORAGE = {
    theme: 'lb_enc_v1_theme',
    bookmarks: 'lb_enc_v1_bookmarks',
    mastery: 'lb_enc_v1_mastery',
    notes: 'lb_enc_v1_notes',
  };
  const pendingStorage = new Map();

  function readJson(key, fallback) {
    let raw = pendingStorage.get(key);
    try {
      raw ??= localStorage.getItem(key);
      if (!raw) return fallback;
      const value = JSON.parse(raw);
      if (Array.isArray(fallback)) return Array.isArray(value) ? value : fallback;
      if (fallback && typeof fallback === 'object') {
        return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
      }
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    const raw = JSON.stringify(value);
    try {
      localStorage.setItem(key, raw);
      pendingStorage.delete(key);
      return true;
    } catch {
      pendingStorage.set(key, raw);
      warnNotSaved();
      return false;
    }
  }

  const liveRegion = document.createElement('p');
  liveRegion.className = 'visually-hidden';
  liveRegion.setAttribute('role', 'status');
  document.body.appendChild(liveRegion);

  let storageWarning = null;
  function warnNotSaved() {
    if (storageWarning) return;
    storageWarning = document.createElement('p');
    storageWarning.className = 'storage-warning';
    storageWarning.setAttribute('role', 'alert');
    storageWarning.textContent = 'This browser is not saving your progress. It will be lost when you leave this page.';
    document.body.appendChild(storageWarning);
  }

  // 1. Theme Switcher (Auto / Light / Dark / Blueprint)
  const themeSelect = document.querySelector('#theme-select');
  function applyTheme(mode, save = false) {
    const cleanMode = ['auto', 'light', 'dark', 'blueprint'].includes(mode) ? mode : 'auto';
    if (cleanMode === 'auto') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = cleanMode;
    }
    if (themeSelect && themeSelect.value !== cleanMode) {
      themeSelect.value = cleanMode;
    }
    if (!save) return;
    try {
      localStorage.setItem(STORAGE.theme, cleanMode);
    } catch {
      // ignore
    }
  }

  try {
    applyTheme(localStorage.getItem(STORAGE.theme) || 'auto');
  } catch {
    applyTheme('auto');
  }
  themeSelect?.addEventListener('change', () => applyTheme(themeSelect.value, true));
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE.theme || event.key === null) applyTheme(event.newValue);
  });

  // 2. Bookmarks & Mastery State Helpers
  function getBookmarks() {
    return new Set(readJson(STORAGE.bookmarks, []));
  }
  function toggleBookmark(id) {
    const set = getBookmarks();
    if (set.has(id)) set.delete(id);
    else set.add(id);
    writeJson(STORAGE.bookmarks, [...set]);
    return set.has(id);
  }
  function getMasteryMap() {
    return readJson(STORAGE.mastery, {});
  }
  function setMastery(id, status) {
    const map = getMasteryMap();
    if (!status || status === 'none') delete map[id];
    else map[id] = status;
    writeJson(STORAGE.mastery, map);
    window.dispatchEvent(new CustomEvent('lb-mastery-change'));
  }

  window.__LB_STATE__ = {
    getBookmarks,
    toggleBookmark,
    getMasteryMap,
    setMastery,
    readJson,
    writeJson,
  };

  // 3. Multi-Faceted Filtering on Landing / Category / Offline Lists
  const input = document.querySelector('#search');
  const entries = [...document.querySelectorAll('#entry-list [data-search]')];
  const groups = ['kind', 'ops', 'saved'].map((name) => ({
    key: 'filter' + name[0].toUpperCase() + name.slice(1),
    buttons: document.querySelectorAll('[data-filter-' + name + ']'),
  }));
  const statusEl = document.querySelector('#results-count');
  const resetBtn = document.querySelector('[data-reset-filters]');

  const empty = document.createElement('p');
  empty.hidden = true;
  empty.setAttribute('role', 'status');
  empty.textContent = 'No matching entries found. ';
  const resetEmptyBtn = document.createElement('button');
  resetEmptyBtn.type = 'button';
  resetEmptyBtn.className = 'btn btn-xs';
  resetEmptyBtn.textContent = 'Reset all filters';
  empty.appendChild(resetEmptyBtn);
  document.querySelector('#entry-list')?.after(empty);
  function resetFilters() {
    if (input) input.value = '';
    for (const group of groups) group.value = 'all';
    applyFilter();
    input?.focus();
  }
  resetBtn?.addEventListener('click', resetFilters);
  resetEmptyBtn.addEventListener('click', resetFilters);

  function decorateEntryBadges() {
    if (!entries.length) return;
    const bookmarks = getBookmarks();
    const mastery = getMasteryMap();
    for (const entry of entries) {
      const sid = entry.dataset.skillId;
      if (!sid) continue;
      let holder = entry.querySelector('.js-personal-badges');
      const isBookmarked = bookmarks.has(sid);
      const mState = mastery[sid];
      if (!isBookmarked && !mState) {
        holder?.remove();
        continue;
      }
      if (!holder) {
        holder = document.createElement('span');
        holder.className = 'entry-card-badges js-personal-badges';
        entry.querySelector('a > span')?.appendChild(holder);
      }
      holder.textContent = '';
      if (isBookmarked) {
        const b = document.createElement('span');
        b.className = 'mini-badge';
        b.textContent = '★ Bookmarked';
        holder.appendChild(b);
      }
      if (mState) {
        const m = document.createElement('span');
        m.className = 'mini-badge';
        m.textContent = mState === 'mastered' ? '✓ Mastered' : 'Studying';
        holder.appendChild(m);
      }
    }
  }

  function applyFilter() {
    if (!entries.length) return;
    const query = searchQuery(input?.value ?? '');
    const [activeKind, activeOps, activeSaved] = groups.map((group) => group.value);
    for (const { key, buttons, value } of groups) {
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset[key] === value));
    }
    const bookmarks = activeSaved === 'bookmarked' ? getBookmarks() : null;
    const mastery = activeSaved === 'all' || bookmarks ? null : getMasteryMap();
    let matches = 0;

    const facetHits = [];
    for (const entry of entries) {
      const { kind, ops, skillId: sid } = entry.dataset;
      const kindMatch = activeKind === 'all' || kind === activeKind;
      const opsMatch = activeOps === 'all' || ops === activeOps;
      let savedMatch = true;
      if (bookmarks) savedMatch = bookmarks.has(sid);
      else if (activeSaved === 'mastered') savedMatch = mastery[sid] === 'mastered';
      else if (activeSaved === 'studying') savedMatch = mastery[sid] === 'studying';
      else if (activeSaved === 'unstarted') savedMatch = !mastery[sid];

      const facetOk = kindMatch && opsMatch && savedMatch;
      const hidden = !facetOk || !query.matches(entry.dataset.search || '');
      if (entry.hidden !== hidden) entry.hidden = hidden;
      if (!hidden) matches += 1;
      else if (facetOk) facetHits.push(entry);
    }
    if (!matches && query.text && facetHits.length && applyCardOramaFallback) matches = applyCardOramaFallback(entries, facetHits, query.text);
    empty.hidden = matches > 0;
    if (resetBtn) resetBtn.hidden = !input?.value && groups.every((group) => group.value === 'all');
    if (statusEl) statusEl.textContent = `Showing ${matches} of ${entries.length} entries`;
  }

  decorateEntryBadges();
  input?.addEventListener('input', applyFilter);
  input?.addEventListener('keydown', (event) => {
    if (event.isComposing || event.defaultPrevented) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      entries.find((entry) => !entry.hidden)?.querySelector('a')?.focus();
    }
  });
  let syncToolbar = () => {};
  function refreshStudyState() {
    decorateEntryBadges();
    applyFilter();
    syncToolbar();
  }
  window.addEventListener('pageshow', refreshStudyState);
  window.addEventListener('storage', (event) => {
    if ([STORAGE.bookmarks, STORAGE.mastery, null].includes(event.key)) refreshStudyState();
  });

  for (const group of groups) {
    group.value = 'all';
    for (const button of group.buttons) {
      button.addEventListener('click', () => {
        group.value = button.dataset[group.key];
        applyFilter();
      });
    }
  }

  // 4. Entry Page Bookmark, Mastery, & Personal Engineering Notes
  const toolbar = document.querySelector('[data-entry-actions]');
  if (toolbar) {
    const skillId = toolbar.getAttribute('data-entry-actions');
    const bmBtn = toolbar.querySelector('[data-bookmark-toggle]');
    const masteryBtns = [...toolbar.querySelectorAll('[data-mastery-set]')];

    syncToolbar = () => {
      if (bmBtn && skillId) {
        const active = getBookmarks().has(skillId);
        bmBtn.setAttribute('aria-pressed', String(active));
        bmBtn.textContent = active ? '★ Bookmarked' : '☆ Bookmark';
      }
      const current = (skillId && getMasteryMap()[skillId]) || 'none';
      for (const btn of masteryBtns) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-mastery-set') === current));
      }
    };
    syncToolbar();

    bmBtn?.addEventListener('click', () => {
      if (!skillId) return;
      toggleBookmark(skillId);
      syncToolbar();
    });
    for (const btn of masteryBtns) {
      btn.addEventListener('click', () => {
        if (!skillId) return;
        setMastery(skillId, btn.getAttribute('data-mastery-set'));
        syncToolbar();
      });
    }
  }

  const notesBox = document.querySelector('[data-entry-notes]');
  if (notesBox instanceof HTMLTextAreaElement) {
    const skillId = notesBox.getAttribute('data-entry-notes') || '';
    const notesStatus = document.querySelector('#notes-save-status');
    const allNotes = readJson(STORAGE.notes, {});
    notesBox.value = allNotes[skillId] || '';
    notesBox.addEventListener('input', () => {
      const latest = readJson(STORAGE.notes, {});
      const val = notesBox.value.trim();
      if (val) latest[skillId] = notesBox.value;
      else delete latest[skillId];
      const saved = writeJson(STORAGE.notes, latest);
      if (notesStatus) notesStatus.textContent = saved
        ? 'Saved locally in browser storage.'
        : 'Kept on this page. Copy your notes before leaving.';
    });
  }

  // 5. Copy Buttons (delegated so dynamically rendered code blocks work too!)
  const copyTimers = new WeakMap();
  document.addEventListener('click', async (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-copy-target]') : null;
    if (!target) return;
    const id = target.getAttribute('data-copy-target');
    const code = id ? document.getElementById(id)?.textContent ?? '' : '';
    if (!code) return;
    let result = 'Copied';
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      result = 'Copy failed';
    }
    const label = target.dataset.copyLabel ??= target.textContent;
    target.textContent = result;
    liveRegion.textContent = result;
    clearTimeout(copyTimers.get(target));
    copyTimers.set(target, setTimeout(() => { target.textContent = label; liveRegion.textContent = ''; }, 1400));
  });

  // 6. Global Command Palette (⌘K / Ctrl+K) & Keyboard Shortcuts Modal (?)
  const homePrefix = document.body.dataset.home || '';
  const catalog = window.__LINEAR_ENCYCLOPEDIA__;

  function buildPaletteItems() {
    const items = [
      { title: 'Encyclopedia Overview', meta: 'Page', path: `${homePrefix}index.html` },
      { title: 'Interview Study Guides', meta: 'Page', path: `${homePrefix}guides/index.html` },
      { title: 'Side-by-Side Technology Comparator', meta: 'Tool', path: `${homePrefix}compare.html` },
      { title: 'Interactive Ecosystem Knowledge Graph', meta: 'Tool', path: `${homePrefix}graph.html` },
      { title: 'Reference Production Architecture Stacks', meta: 'Tool', path: `${homePrefix}stacks.html` },
      { title: 'Role-Based Engineering Career Roadmaps', meta: 'Tool', path: `${homePrefix}roadmaps.html` },
      { title: 'Architecture Decision Record (ADR) Generator', meta: 'Tool', path: `${homePrefix}adr.html` },
      { title: 'Stack & Launch Readiness Auditor', meta: 'Tool', path: `${homePrefix}audit.html` },
      { title: 'Senior Architecture Interview Simulator', meta: 'Tool', path: `${homePrefix}interview.html` },
      { title: 'Spaced-Repetition Flashcard Trainer', meta: 'Tool', path: `${homePrefix}flashcards.html` },
      { title: 'Master A–Z Lexicon & Glossary', meta: 'Tool', path: `${homePrefix}glossary.html` },
      { title: 'Multi-Language Runnable Snippet Explorer', meta: 'Tool', path: `${homePrefix}snippets.html` },
    ];
    if (catalog) {
      for (const comp of catalog.comparisons || []) {
        items.push({
          title: comp.title,
          meta: 'Comparison',
          search: `${comp.title} ${comp.domain}`.toLowerCase(),
          path: `${homePrefix}compare.html#${comp.id}`,
        });
      }
      for (const stack of catalog.stacks || []) {
        items.push({
          title: stack.title,
          meta: 'Stack',
          search: `${stack.title} ${stack.tagline}`.toLowerCase(),
          path: `${homePrefix}stacks.html#${stack.id}`,
        });
      }
      for (const roadmap of catalog.roadmaps || []) {
        items.push({
          title: roadmap.title,
          meta: 'Roadmap',
          search: `${roadmap.title} ${roadmap.roleSummary}`.toLowerCase(),
          path: `${homePrefix}roadmaps.html#${roadmap.id}`,
        });
      }
      for (const category of catalog.categories || []) {
        items.push({
          title: category.title,
          meta: 'Category',
          search: `${category.title} ${category.id}`.toLowerCase(),
          path: `${homePrefix}categories/${category.id}.html`,
        });
      }
      const withGuide = new Set(catalog.guides || []);
      for (const skill of catalog.skills || []) {
        if (withGuide.has(skill.id)) {
          items.push({
            title: `${skill.name} interview guide`,
            meta: 'Study guide',
            search: `${skillDocument(skill, 'palette').text} interview study guide`,
            path: `${homePrefix}guides/${skill.id}.html`,
          });
        }
        items.push({
          title: skill.name,
          meta: `${skill.kind} · ${skill.scaleProfile?.opsComplexity || 'low'} ops`,
          search: skillDocument(skill, 'palette').text,
          names: [skill.name, skill.id, ...(skill.aliases ?? [])].map((name) => name.toLowerCase()),
          path: `${homePrefix}entries/${skill.id}.html`,
        });
      }
    }
    return items;
  }

  let cmdkModal = null;
  let cmdkInput = null;
  let cmdkList = null;
  let activeIdx = 0;
  let currentMatches = [];
  let paletteItems;

  function createModal(label) {
    const modal = document.createElement('dialog');
    modal.className = 'modal-backdrop';
    modal.setAttribute('aria-label', label);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.close();
    });
    document.body.appendChild(modal);
    return modal;
  }

  function ensureCmdkModal() {
    if (cmdkModal) return;
    cmdkModal = createModal('Command palette');
    const card = document.createElement('div');
    card.className = 'modal-card';

    cmdkInput = document.createElement('input');
    cmdkInput.type = 'search';
    cmdkInput.className = 'cmdk-input';
    cmdkInput.setAttribute('aria-label', 'Find in the encyclopedia');
    cmdkInput.placeholder = 'Jump to any skill, guide, comparison, stack, or tool…';
    cmdkInput.setAttribute('role', 'combobox');
    cmdkInput.setAttribute('aria-autocomplete', 'list');
    cmdkInput.setAttribute('aria-controls', 'cmdk-list');

    cmdkList = document.createElement('ul');
    cmdkList.className = 'cmdk-list';
    cmdkList.id = 'cmdk-list';

    card.append(cmdkInput, cmdkList);
    cmdkModal.appendChild(card);
    cmdkList.addEventListener('click', (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.target?.closest?.('a')) cmdkModal.close?.(); });
    cmdkInput.addEventListener('input', renderCmdkList);
    cmdkInput.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = Math.min(activeIdx + 1, Math.max(0, currentMatches.length - 1)); highlightCmdk(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = Math.max(0, activeIdx - 1); highlightCmdk(); }
      else if (e.key === 'Enter' && currentMatches[activeIdx]) { e.preventDefault(); cmdkModal.close?.(); window.location.assign(currentMatches[activeIdx].path); }
    });
  }

  function highlightCmdk() {
    if (!cmdkList) return;
    const links = [...cmdkList.querySelectorAll('a')];
    links.forEach((a, idx) => {
      a.setAttribute('data-active', String(idx === activeIdx));
      a.setAttribute('aria-selected', String(idx === activeIdx));
    });
    cmdkInput.setAttribute('aria-activedescendant', links[activeIdx]?.id ?? '');
    links[activeIdx]?.scrollIntoView({ block: 'nearest' });
  }

  // An exact name comes first, then an exact alias, then the shortest title that starts with the text.
  function rankPalette(items, text) {
    const rank = ({ title, names }) => {
      const name = title.toLowerCase();
      if (name === text) return -1;
      if (names?.includes(text)) return 0;
      return name.startsWith(text) ? name.length : Infinity;
    };
    return items
      .map((item) => [rank(item), item])
      .sort(([a], [b]) => (a === b ? 0 : a - b))
      .map(([, item]) => item);
  }

  function renderCmdkList() {
    if (!cmdkList || !cmdkInput) return;
    const query = searchQuery(cmdkInput.value);
    const all = paletteItems ??= buildPaletteItems();
    const exactMatches = query.text
      ? rankPalette(all.filter((it) => query.matches(it.search || it.title.toLowerCase())), query.text)
      : all;
    const matches =
      exactMatches.length || !query.text
        ? exactMatches
        : searchPaletteOrama
          ? searchPaletteOrama(all, query.text)
          : [];
    currentMatches = matches.slice(0, 24);
    activeIdx = 0;
    cmdkList.textContent = '';
    cmdkList.setAttribute('role', currentMatches.length ? 'listbox' : 'list');
    cmdkInput.setAttribute('aria-expanded', String(currentMatches.length > 0));
    cmdkInput.setAttribute('aria-activedescendant', currentMatches.length ? 'cmdk-option-0' : '');
    if (currentMatches.length === 0) {
      const li = document.createElement('li');
      li.setAttribute('role', 'status');
      li.className = 'muted';
      li.style.padding = '10px 12px';
      li.textContent = query.text
        ? `No matches for "${cmdkInput.value.trim()}".`
        : 'No entries available.';
      cmdkList.appendChild(li);
      return;
    }
    for (const [idx, item] of currentMatches.entries()) {
      const li = document.createElement('li');
      li.setAttribute('role', 'none');
      const a = document.createElement('a');
      a.setAttribute('href', item.path);
      a.setAttribute('role', 'option');
      a.setAttribute('id', `cmdk-option-${idx}`);
      a.setAttribute('data-active', String(idx === 0));
      a.setAttribute('aria-selected', String(idx === 0));
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const meta = document.createElement('span');
      meta.className = 'muted';
      meta.textContent = item.meta;
      a.append(strong, meta);
      li.appendChild(a);
      cmdkList.appendChild(li);
    }
  }

  function openCmdk() {
    ensureCmdkModal();
    if (helpModal?.open) helpModal.close();
    cmdkInput.value = '';
    renderCmdkList();
    if (!cmdkModal.open) cmdkModal.showModal();
    cmdkInput.focus();
  }

  let helpModal = null;
  function toggleShortcutsModal() {
    if (!helpModal) {
      helpModal = createModal('Keyboard shortcuts');
      const card = document.createElement('div');
      card.className = 'modal-card';
      card.style.padding = '1.25rem';
      card.innerHTML = [
        '<h2>Keyboard shortcuts</h2>',
        '<ul>',
        '<li><span class="kbd">⌘K</span> / <span class="kbd">Ctrl+K</span> — Open global Command Palette</li>',
        '<li><span class="kbd">/</span> — Search this page, or open the Command Palette</li>',
        '<li><span class="kbd">[</span> / <span class="kbd">]</span> — Previous / Next entry or study guide</li>',
        '<li><span class="kbd">Space</span> — Flip active flashcard</li>',
        '<li><span class="kbd">1</span>–<span class="kbd">4</span> — Rate active flashcard once its answer shows</li>',
        '<li><span class="kbd">?</span> — Toggle this keyboard shortcut guide</li>',
        '<li><span class="kbd">Esc</span> — Close active modal</li>',
        '</ul>',
        '<button type="button" class="btn" autofocus>Close</button>',
      ].join('');
      card.querySelector('button').addEventListener('click', () => helpModal.close());
      helpModal.appendChild(card);
    }
    if (helpModal.open) helpModal.close();
    else {
      if (cmdkModal?.open) cmdkModal.close();
      helpModal.showModal();
    }
  }

  document.querySelector('#cmdk-trigger')?.addEventListener('click', openCmdk);
  document.querySelector('#shortcuts-trigger')?.addEventListener('click', toggleShortcutsModal);

  const siteNavigation = document.querySelector('.nav-disclosure');
  siteNavigation?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !siteNavigation.open) return;
    event.preventDefault();
    siteNavigation.open = false;
    siteNavigation.querySelector('summary')?.focus();
  });

  document.addEventListener('keydown', (event) => {
    const inEditable = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? '');
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openCmdk();
      return;
    }
    if (inEditable || cmdkModal?.open) return;
    // Cmd+[ and Cmd+] are the browser's Back and Forward. AltGr, which types brackets on
    // some keyboards, reports Ctrl and Alt together.
    if (event.metaKey || (event.ctrlKey && !event.altKey)) return;
    if (event.key === '?') {
      event.preventDefault();
      toggleShortcutsModal();
      return;
    }
    if (helpModal?.open) return;

    if (event.key === '/') {
      event.preventDefault();
      const pageSearch = input ?? document.querySelector('#tool-search');
      if (pageSearch) pageSearch.focus();
      else openCmdk();
    } else if (event.key === '[') {
      const prev = document.querySelector('[data-prev-entry]');
      if (prev instanceof HTMLAnchorElement) window.location.assign(prev.href);
    } else if (event.key === ']') {
      const next = document.querySelector('[data-next-entry]');
      if (next instanceof HTMLAnchorElement) window.location.assign(next.href);
    }
  });
})();
