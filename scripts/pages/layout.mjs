import { TECH_SKILL_MARKS } from '../../dist/marks.js';

export const ALLOWED_PROTOCOLS = ['http:', 'https:'];

export const NAV_PAGES = [
  ['compare.html', 'Compare'],
  ['graph.html', 'Graph'],
  ['stacks.html', 'Stacks'],
  ['roadmaps.html', 'Roadmaps'],
  ['adr.html', 'ADR'],
  ['audit.html', 'Audit'],
  ['interview.html', 'Interview'],
  ['flashcards.html', 'Flashcards'],
  ['glossary.html', 'Glossary'],
  ['snippets.html', 'Snippets'],
];

export function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

export function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function inline(value) {
  return String(value ?? '').split(/(`[^`\n]+`)/).map((part, index) =>
    index % 2 ? `<code>${escape(part.slice(1, -1))}</code>` : escape(part),
  ).join('');
}

export function slug(id) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid page id: ${id}`);
  return id;
}

export function mark(skill) {
  const icon = TECH_SKILL_MARKS[skill.id];
  if (!icon) return '';
  return `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" style="color:${escape(icon.color)}">${icon.paths}</svg>`;
}

export function page(title, body, home, opts = {}, appOrigin = new URL('https://linearbits.com')) {
  const { toolPage = '', jsonLd = null, activeNav = '' } = opts;
  const navHtml = NAV_PAGES.map(([file, label]) => {
    const current = activeNav === file ? ' aria-current="page"' : '';
    return `<a href="${home}${file}"${current}>${escape(label)}</a>`;
  }).join('');
  const navigation = `<nav class="nav-links" aria-label="Site navigation">${navHtml}
    <a href="${home}offline/index.html">Mobile</a>
    <a href="${escape(new URL('/learn/tech', appOrigin))}">Learn ↗</a>
  </nav>`;
  const ldScript = jsonLd
    ? `\n  <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
    : '';
  const toolScript = toolPage ? `\n  <script src="${home}tools.js" defer></script>` : '';
  const catalogScript = toolPage ? 'catalog-data.js' : 'search-index.js';
  const bodyAttrs = `data-home="${escape(home)}"${toolPage ? ` data-tool-page="${escape(toolPage)}"` : ''}`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)} · LinearBits Tech Encyclopedia</title>
  <link rel="stylesheet" href="${home}style.css">${ldScript}
  <script src="${home}${catalogScript}" defer></script>
  <script src="${home}search.js" defer></script>${toolScript}
</head>
<body ${bodyAttrs}>
  <a class="skip-link" href="#encyclopedia-main">Skip to content</a>
  <header class="site-header"><div class="wrap">
    <a class="brand" href="${home}index.html" aria-label="LinearBits Tech Encyclopedia">
      <span class="brand-full">LinearBits Tech Encyclopedia</span>
      <span class="brand-short" aria-hidden="true">Tech Encyclopedia</span>
    </a>
    ${navigation}
    <details class="nav-disclosure">
      <summary aria-label="Site navigation"><span aria-hidden="true">☰</span></summary>
      ${navigation}
    </details>
    <div class="header-tools">
      <button type="button" id="cmdk-trigger" class="icon-btn" title="Open Command Palette (⌘K)">⌘K</button>
      <select id="theme-select" class="theme-select" aria-label="Color theme">
        <option value="auto">Auto</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="blueprint">Blueprint</option>
      </select>
      <button type="button" id="shortcuts-trigger" class="icon-btn" title="Keyboard shortcuts (?)">?</button>
    </div>
  </div></header>
  <main id="encyclopedia-main" class="wrap" tabindex="-1">${body}</main>
  <footer class="wrap"><p>
    <a href="https://github.com/LinearBits/linear-encyclopedia-oss">Source</a> ·
    <a href="https://github.com/LinearBits/linear-encyclopedia-oss/blob/main/LICENSE-MAP.md">Software, content and artwork licenses</a> ·
    <a href="https://github.com/LinearBits/linear-encyclopedia-oss/blob/main/NOTICE">Attribution</a>
  </p></footer>
</body>
</html>
`;
}

export function section(id, title, body) {
  return body ? `<section id="${id}" class="entry-section"><h2>${escape(title)}</h2>${body}</section>` : '';
}

export function list(items) {
  return items?.length ? `<ul>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>` : '';
}

export function details(items, summaryKey, detailKey) {
  return items?.map((item) =>
    `<details><summary>${inline(item[summaryKey])}</summary><p>${inline(item[detailKey])}</p></details>`,
  ).join('') ?? '';
}

export function kindLabel(kind) {
  return String(kind || 'skill').replaceAll('-', ' ');
}

export function cards(skills, entryPrefix) {
  return `<p id="results-count" class="results-meta">Showing ${skills.length} of ${skills.length} entries</p><ul id="entry-list" class="entry-list">${skills.map((skill) => {
    const searchTokens = [
      skill.name,
      skill.summary,
      skill.lexiconName,
      ...(skill.aliases ?? []),
      skill.category,
      ...(skill.cheatSheet ?? []).map((c) => c.term),
    ].filter(Boolean).join(' ');
    const ops = skill.scaleProfile?.opsComplexity || '';
    return `<li data-search="${escape(searchTokens.toLowerCase())}" data-kind="${escape(skill.kind)}" data-ops="${escape(ops)}" data-skill-id="${escape(skill.id)}"><a href="${entryPrefix}${slug(skill.id)}.html">${mark(skill)}<span><span class="entry-card-title"><strong>${escape(skill.name)}</strong><span class="entry-kind">${escape(kindLabel(skill.kind))}</span></span><span class="entry-card-summary">${escape(skill.summary)}</span></span></a></li>`;
  }).join('')}</ul>`;
}

export function controls(skills, includeFacets = true) {
  const kinds = [...new Set(skills.map((s) => s.kind))];
  const kindPills = ['all', ...kinds].map((k) =>
    `<button type="button" class="filter-btn" data-filter-kind="${escape(k)}" aria-pressed="${k === 'all' ? 'true' : 'false'}">${escape(k === 'all' ? 'All types' : kindLabel(k))}</button>`,
  ).join('');

  const extraFacets = includeFacets
    ? `<div class="controls-facets">
        <div class="facet-group" role="group" aria-label="Filter by ops complexity">
          <span class="facet-label">Ops</span>
          <button type="button" class="filter-btn" data-filter-ops="all" aria-pressed="true">All</button>
          <button type="button" class="filter-btn" data-filter-ops="low" aria-pressed="false">Low</button>
          <button type="button" class="filter-btn" data-filter-ops="moderate" aria-pressed="false">Moderate</button>
          <button type="button" class="filter-btn" data-filter-ops="high" aria-pressed="false">High</button>
        </div>
        <div class="facet-group" role="group" aria-label="Filter by personal study state">
          <span class="facet-label">Personal</span>
          <button type="button" class="filter-btn" data-filter-saved="all" aria-pressed="true">All</button>
          <button type="button" class="filter-btn" data-filter-saved="bookmarked" aria-pressed="false">★ Bookmarked</button>
          <button type="button" class="filter-btn" data-filter-saved="mastered" aria-pressed="false">✓ Mastered</button>
          <button type="button" class="filter-btn" data-filter-saved="studying" aria-pressed="false">Studying</button>
        </div>
      </div>`
    : '';

  return `<div class="controls-bar">
  <div class="controls-top">
    <label class="search">Search encyclopedia
      <span class="search-box">
        <input type="search" id="search" placeholder="Filter by topic, alias, or cheat-sheet term…" aria-controls="entry-list">
        <span class="search-kbd" aria-hidden="true">/</span>
      </span>
    </label>
    <div class="filter-pills" role="group" aria-label="Filter by entry type">${kindPills}</div>
  </div>
  ${extraFacets}
</div>`;
}
