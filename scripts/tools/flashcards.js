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
