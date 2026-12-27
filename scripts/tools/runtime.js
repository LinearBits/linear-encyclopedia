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
