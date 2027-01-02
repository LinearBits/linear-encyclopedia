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
    const nailed = history.filter((h) => h?.grade === 'nailed').length;
    const partial = history.filter((h) => h?.grade === 'partial').length;
    const review = history.filter((h) => h?.grade === 'review').length;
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
