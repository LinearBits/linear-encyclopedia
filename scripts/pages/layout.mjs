import { skillDocument } from '../search.mjs';
import { TECH_SKILL_MARKS } from '../../dist/marks.js';
import { source } from '../site-notices.mjs';

export const ALLOWED_PROTOCOLS = ['http:', 'https:'];

export const NAV_PAGES = [
  ['compare.html', 'Compare', 'M3 7h18l-4-4m4 4-4 4M21 17H3l4-4m-4 4 4 4'],
  ['graph.html', 'Graph', 'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4'],
  ['stacks.html', 'Stacks', 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'],
  ['roadmaps.html', 'Roadmaps', 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M7 17l3-7 7-3-3 7z'],
  ['adr.html', 'ADR', 'M5 2h10l4 4v16H5zM14 2v5h5M9 11h6M9 15h6M9 19h3'],
  ['audit.html', 'Audit', 'M2 6l2 2 4-5M2 16l2 2 4-5M12 6h10M12 16h10'],
  ['interview.html', 'Interview', 'M3 4h18v13H9l-6 4zM8 9h8M8 13h5'],
  ['flashcards.html', 'Flashcards', 'M3 8h16v13H3zM6 4h16v14M7 13h8M7 17h4'],
  ['glossary.html', 'Glossary', 'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1zM12 5v16'],
  ['snippets.html', 'Snippets', 'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18'],
  ['offline/index.html', 'Mobile', 'M6 2h12v20H6zM11 18h2'],
];

function navLink(href, label, path, current = false) {
  const icon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"></path></svg>`;
  return `<a href="${escape(href)}"${current ? ' aria-current="page"' : ''}>${icon}${escape(label)}</a>`;
}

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

function clipText(value, limit = 160) {
  const clean = String(value ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  const head = clean.slice(0, limit - 1);
  const cut = head.lastIndexOf(' ');
  return `${(cut > 40 ? head.slice(0, cut) : head).replace(/[\s,;:—–-]+$/, '')}…`;
}

export function page(title, body, home, opts = {}, appOrigin = new URL('https://linearbits.com')) {
  const {
    toolPage = '',
    jsonLd = null,
    activeNav = '',
    description = '',
    canonicalUrl = '',
    robots = 'index,follow',
    ogType = 'website',
  } = opts;
  const navHtml = NAV_PAGES.map(([file, label, path]) =>
    navLink(home + file, label, path, activeNav === file)
  ).join('');
  const navigation = `<nav class="nav-links" aria-label="Site navigation">${navHtml}
    ${navLink(new URL('/learn/tech', appOrigin), 'Learn', 'M10 4H3v17h17v-7M14 3h7v7M21 3 10 14')}
  </nav>`;
  const ldScript = jsonLd
    ? `\n  <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
    : '';
  const fullTitle = `${title} · LinearBits Tech Encyclopedia`;
  const metaDescription = clipText(
    description || `${title} — production systems engineering reference in the LinearBits Tech Encyclopedia.`,
  );
  const canonicalTag = canonicalUrl
    ? `\n  <link rel="canonical" href="${escape(canonicalUrl)}">\n  <meta property="og:url" content="${escape(canonicalUrl)}">`
    : '';
  const toolScript = toolPage ? `\n  <script src="${home}tools.js" defer></script>` : '';
  const catalogScript = toolPage ? 'catalog-data.js' : 'search-index.js';
  const bodyAttrs = `data-home="${escape(home)}"${toolPage ? ` data-tool-page="${escape(toolPage)}"` : ''}`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#fcfcfc" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#171717" media="(prefers-color-scheme: dark)">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(fullTitle)}</title>
  <meta name="description" content="${escape(metaDescription)}">
  <meta name="robots" content="${escape(robots)}">${canonicalTag}
  <meta property="og:type" content="${escape(ogType)}">
  <meta property="og:site_name" content="LinearBits Tech Encyclopedia">
  <meta property="og:title" content="${escape(fullTitle)}">
  <meta property="og:description" content="${escape(metaDescription)}">
  <meta property="og:image" content="${escape(new URL('/og-image.png', appOrigin))}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(fullTitle)}">
  <meta name="twitter:description" content="${escape(metaDescription)}">
  <meta name="twitter:image" content="${escape(new URL('/og-image.png', appOrigin))}">
  <link rel="icon" type="image/svg+xml" href="${escape(new URL('/favicon.svg', appOrigin))}">
  <script>
    try {
      const theme = localStorage.getItem('lb_enc_v1_theme');
      if (['light', 'dark', 'blueprint'].includes(theme)) document.documentElement.dataset.theme = theme;
    } catch {}
  </script>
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
      <button type="button" id="cmdk-trigger" class="icon-btn" title="Open Command Palette (⌘K or Ctrl+K)" aria-label="Command palette ⌘K">⌘K</button>
      <select id="theme-select" class="theme-select" aria-label="Color theme">
        <option value="auto">Auto</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="blueprint">Blueprint</option>
      </select>
      <button type="button" id="shortcuts-trigger" class="icon-btn" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts ?">?</button>
    </div>
  </div></header>
  <main id="encyclopedia-main" class="wrap" tabindex="-1">${body}</main>
  <footer class="wrap"><p>
    <a href="${source}">Source</a> ·
    <a href="${home}LICENSE-MAP.md">Software, content and artwork licenses</a> ·
    <a href="${home}NOTICE">Attribution</a>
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
  return `<p id="results-count" class="results-meta" role="status">Showing ${skills.length} of ${skills.length} entries</p><ul id="entry-list" class="entry-list">${skills.map((skill) => {
    const { text } = skillDocument(skill, 'cards');
    const ops = skill.scaleProfile?.opsComplexity || '';
    return `<li data-search="${escape(text)}" data-kind="${escape(skill.kind)}" data-ops="${escape(ops)}" data-skill-id="${escape(skill.id)}"><a href="${entryPrefix}${slug(skill.id)}.html">${mark(skill)}<span><span class="entry-card-title"><strong>${escape(skill.name)}</strong><span class="entry-kind">${escape(kindLabel(skill.kind))}</span></span><span class="entry-card-summary">${escape(skill.summary)}</span></span></a></li>`;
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
          <button type="button" class="filter-btn" data-filter-saved="unstarted" aria-pressed="false">Not started</button>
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
    <button type="button" class="filter-btn" data-reset-filters hidden>Clear filters</button>
  </div>
  ${extraFacets}
</div>`;
}
