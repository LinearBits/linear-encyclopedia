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
