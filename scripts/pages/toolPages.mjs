import { browserScript } from './browserScript.mjs';
import { buildReadinessAudit } from '../readiness.mjs';
import { searchQuery } from '../search.mjs';
import { readFileSync } from 'node:fs';
import { escape, inline, kindLabel, list, page, slug } from './layout.mjs';

const TOOL_MODULE_ORDER = [
  'compare.js',
  'graph.js',
  'adr.js',
  'interview.js',
  'flashcards.js',
  'audit.js',
  'filters.js',
  'runtime.js',
];

export function bundleToolsScript() {
  const handlers = TOOL_MODULE_ORDER
    .map((file) => readFileSync(new URL(`../tools/${file}`, import.meta.url), 'utf8'))
    .join('\n');
  return browserScript(handlers, buildReadinessAudit, searchQuery);
}

export function writeToolPages({
  write,
  appOrigin,
  siteOrigin = new URL('https://encyclopedia.linearbits.com'),
  trackUrl = () => {},
  skills,
  categories,
  skillMap,
  comparisons,
  stacks,
  roadmaps,
  flashcards,
}) {
  const TOOL_META = {
    'compare.html': {
      type: 'WebApplication',
      description: `Compare any 2 or 3 of ${skills.length} engineering technologies side by side, with ${comparisons.length} curated architectural matchups.`,
    },
    'graph.html': {
      type: 'WebApplication',
      description: `Explore dependencies and architectural relationships across all ${skills.length} systems engineering entries in an interactive knowledge graph.`,
    },
    'adr.html': {
      type: 'WebApplication',
      description: 'Draft grounded Architecture Decision Records (ADRs) as Markdown from verified technology trade-offs and migration triggers.',
    },
    'interview.html': {
      type: 'WebApplication',
      description: 'Practice timed senior systems-architecture interview scenarios with structured rubrics and self-grading.',
    },
    'flashcards.html': {
      type: 'WebApplication',
      description: `Review ${flashcards.length} spaced-repetition engineering flashcards in the browser or export them as an Anki TSV deck.`,
    },
    'audit.html': {
      type: 'WebApplication',
      description: 'Generate unified production launch-readiness checklists and incident runbooks for your chosen stack.',
    },
    'stacks.html': {
      type: 'CollectionPage',
      description: `Browse ${stacks.length} battle-tested production reference architecture stacks with trade-offs and component links.`,
    },
    'roadmaps.html': {
      type: 'CollectionPage',
      description: `Follow ${roadmaps.length} staged engineering career roadmaps with capstone architecture scenarios.`,
    },
    'glossary.html': {
      type: 'DefinedTermSet',
      description: 'Search the master A–Z systems engineering lexicon of terms, aliases, and concise technical definitions.',
    },
    'snippets.html': {
      type: 'CollectionPage',
      description: 'Browse runnable multi-language engineering code snippets and idioms across the Tech Encyclopedia.',
    },
  };
  const siteUrl = (path = '') => String(new URL(path, siteOrigin));
  const renderToolPage = (title, body, opts) => {
    const file = opts.activeNav;
    const meta = file ? TOOL_META[file] : undefined;
    const canonicalUrl = file ? siteUrl(`/${file}`) : '';
    if (file) trackUrl(`/${file}`, '0.7', 'monthly');
    const jsonLd = meta
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': meta.type,
              name: `${title} · LinearBits Tech Encyclopedia`,
              description: meta.description,
              url: canonicalUrl,
              inLanguage: 'en',
              ...(meta.type === 'WebApplication'
                ? { applicationCategory: 'DeveloperApplication', operatingSystem: 'Web browser' }
                : {}),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Tech Encyclopedia', item: siteUrl('/') },
                { '@type': 'ListItem', position: 2, name: title, item: canonicalUrl },
              ],
            },
          ],
        }
      : null;
    return page(
      title,
      opts.toolPage && !['stacks', 'roadmaps', 'glossary', 'snippets'].includes(opts.toolPage)
        ? `<noscript><p class="panel">This tool runs in your browser and needs JavaScript. The <a href="index.html">entries</a> can be read without it.</p></noscript>\n${body}`
        : body,
      '',
      { ...opts, ...(meta ? { description: meta.description, canonicalUrl, jsonLd } : {}) },
      appOrigin,
    );
  };

  write('compare.html', renderToolPage('Technology Comparator',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Comparator</span></nav>
<h1>Side-by-Side Technology Comparator</h1>
<p class="lead">Compare any 2 or 3 of the ${skills.length} encyclopedia entries—or load one of ${comparisons.length} curated architectural matchups with constraint verdicts and migration triggers.</p>
<div class="panel">
  <div class="form-row">
    <label class="field-label">Technology A<select id="cmp-a" class="input-field"></select></label>
    <label class="field-label">Technology B<select id="cmp-b" class="input-field"></select></label>
    <label class="field-label">Technology C (Optional)<select id="cmp-c" class="input-field"></select></label>
    <div><button type="button" id="cmp-swap" class="btn">Swap A ⇄ B</button></div>
  </div>
  <h3 style="margin-top:1rem">Curated Head-to-Head Matchups</h3>
  <div class="categories">${comparisons.map((c) => `<a href="#${slug(c.id)}">${escape(c.title)}</a>`).join('')}</div>
</div>
<div id="cmp-output"></div>
<section class="entry-section">
  <h2>All ${comparisons.length} Curated Architectural Matchups</h2>
  <div class="decision-grid">${comparisons.map((c) => `<div class="panel" id="card-${slug(c.id)}">
    <h3><a href="#${slug(c.id)}">${escape(c.title)}</a></h3>
    <p class="muted">${escape(c.domain)} — ${escape(c.summary)}</p>
    <p>${c.skillIds.map((sid) => `<a class="pill" href="entries/${slug(sid)}.html">${escape(skillMap.get(sid)?.name || sid)}</a>`).join(' ')}</p>
  </div>`).join('')}</div>
</section>`, { toolPage: 'compare', activeNav: 'compare.html' }));

  write('graph.html', renderToolPage('Ecosystem Knowledge Graph',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Knowledge Graph</span></nav>
<h1>Interactive Ecosystem &amp; Dependency Graph</h1>
<p class="lead">Explore how all ${skills.length} languages, databases, runtimes, and architectural patterns connect via <code>depends_on</code>, <code>pairs_with</code>, <code>alternative</code>, and <code>prerequisite</code> edges. Drag to pan, scroll or use the zoom buttons, and select any node to inspect it.</p>
<div class="panel">
  <div class="form-row">
    <label class="field-label">Highlight / Filter Node<input type="search" id="graph-search" class="input-field" placeholder="e.g. postgresql, envoy, vllm…"></label>
    <label class="field-label">Category
      <select id="graph-cat" class="input-field">
        <option value="all">All ${categories.length} categories</option>
        ${categories.map((c) => `<option value="${escape(c.id)}">${escape(c.title)}</option>`).join('')}
      </select>
    </label>
    <label class="field-label">Relation Kind
      <select id="graph-rel" class="input-field">
        <option value="all">All relation types</option>
        <option value="depends_on">depends on</option>
        <option value="pairs_with">pairs with</option>
        <option value="alternative">alternative</option>
        <option value="prerequisite">prerequisite</option>
        <option value="related">related</option>
      </select>
    </label>
    <div style="display:flex;flex-wrap:wrap;gap:.6rem;align-items:center">
      <label style="font-size:.86rem"><input type="checkbox" id="graph-ego"> Ego network only</label>
      <button type="button" id="graph-zoom-out" class="btn" aria-label="Zoom out">−</button>
      <button type="button" id="graph-zoom-in" class="btn" aria-label="Zoom in">+</button>
      <button type="button" id="graph-reset" class="btn">Reset View</button>
    </div>
  </div>
</div>
<div class="graph-shell">
  <div class="graph-canvas-box"><canvas id="knowledge-graph-canvas" role="img" aria-label="Technology knowledge graph. The list below it holds the same nodes."></canvas></div>
  <aside class="panel" id="graph-inspector" aria-live="polite"></aside>
</div>`, { toolPage: 'graph', activeNav: 'graph.html' }));

  write('adr.html', renderToolPage('ADR Generator',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>ADR Generator</span></nav>
<h1>Architecture Decision Record (ADR) Generator</h1>
<p class="lead">Select your chosen technology and rejected alternatives to synthesize a grounded Markdown ADR complete with scale envelopes, boundary criteria, failure mitigations, and launch checks.</p>
<div class="split-grid">
  <div class="panel">
    <h2>Decision Parameters</h2>
    <div style="display:grid;gap:.8rem">
      <label class="field-label">Decision Title<input type="text" id="adr-title" class="input-field" placeholder="e.g. Adopt PostgreSQL for Core Ledger Store"></label>
      <label class="field-label">Status
        <select id="adr-status" class="input-field">
          <option value="Proposed">Proposed</option>
          <option value="Accepted" selected>Accepted</option>
          <option value="Superseded">Superseded</option>
        </select>
      </label>
      <label class="field-label">Selected Technology<select id="adr-chosen" class="input-field"></select></label>
      <label class="field-label">Rejected Alternative 1<select id="adr-alt1" class="input-field"></select></label>
      <label class="field-label">Rejected Alternative 2<select id="adr-alt2" class="input-field"></select></label>
      <label class="field-label">Workload Context &amp; Constraints
        <textarea id="adr-context" class="notes-area" placeholder="Describe QPS, team size, latency budget, compliance, and failure-domain requirements…"></textarea>
      </label>
    </div>
  </div>
  <div class="panel">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem;margin-bottom:.65rem">
      <h2 style="margin:0">Generated Markdown ADR</h2>
      <div>
        <button type="button" class="btn" data-copy-target="adr-markdown-output">Copy Markdown</button>
        <button type="button" id="adr-download" class="btn btn-primary">Download .md</button>
      </div>
    </div>
    <pre class="code-block"><code id="adr-markdown-output"></code></pre>
  </div>
</div>`, { toolPage: 'adr', activeNav: 'adr.html' }));

  const allKinds = [...new Set(skills.map((s) => s.kind))];
  write('interview.html', renderToolPage('Interview Simulator',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Interview Simulator</span></nav>
<h1>Senior Architecture Interview Simulator</h1>
<p class="lead">Practice timed production incident &amp; design drills drawn across all ${skills.length} entries, inspect follow-up rubric guidance, and track self-graded readiness.</p>
<div class="panel">
  <div class="form-row">
    <label class="field-label">Category
      <select id="iv-cat" class="input-field">
        <option value="all">All categories</option>
        ${categories.map((c) => `<option value="${escape(c.id)}">${escape(c.title)}</option>`).join('')}
      </select>
    </label>
    <label class="field-label">Entry Kind
      <select id="iv-kind" class="input-field">
        <option value="all">All kinds</option>
        ${allKinds.map((k) => `<option value="${escape(k)}">${escape(kindLabel(k))}</option>`).join('')}
      </select>
    </label>
    <label class="field-label">Countdown Timer
      <select id="iv-duration" class="input-field">
        <option value="180">3 minutes (Lightning)</option>
        <option value="300" selected>5 minutes (Standard)</option>
        <option value="600">10 minutes (Deep Dive)</option>
      </select>
    </label>
    <div style="display:flex;gap:.5rem;align-items:center">
      <button type="button" id="iv-draw" class="btn btn-primary">Draw Scenario ↻</button>
      <button type="button" id="iv-timer-toggle" class="btn">Start Timer</button>
      <strong id="iv-timer" style="font-variant-numeric:tabular-nums;font-size:1.15rem">05:00</strong>
    </div>
  </div>
  <p id="iv-score-summary" class="muted" style="margin:.75rem 0 0"></p>
</div>
<div class="panel">
  <div id="iv-skill-badge" class="meta-row"></div>
  <p id="iv-announce" role="status" style="margin:0"></p>
  <h2 id="iv-prompt" aria-live="polite">Loading scenario…</h2>
  <label class="field-label" style="margin-top:.85rem">Your Structured Answer Notes (Problem → Bottleneck → Mitigation → Tradeoffs)
    <textarea id="iv-scratchpad" class="notes-area" placeholder="Outline your diagnosis, instrumentation signals, and architectural tradeoffs before revealing the rubric…"></textarea>
  </label>
  <details id="iv-rubric-details" style="margin-top:1rem">
    <summary>Reveal Senior Answer Rubric &amp; Follow-Up</summary>
    <p id="iv-rubric-notes"></p>
  </details>
  <div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1rem;align-items:center">
    <span class="muted">Self-grade &amp; advance:</span>
    <button type="button" class="btn btn-primary" data-iv-grade="nailed">Nailed it</button>
    <button type="button" class="btn" data-iv-grade="partial">Partial</button>
    <button type="button" class="btn" data-iv-grade="review">Needs Review</button>
  </div>
</div>`, { toolPage: 'interview', activeNav: 'interview.html' }));

  write('flashcards.html', renderToolPage('Flashcard Trainer',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Flashcards</span></nav>
<h1>Spaced-Repetition Flashcard Trainer</h1>
<p class="lead">Drill ${flashcards.length} synthesized recall cards covering cheat-sheet terminology, architectural decision boundaries, and production pitfalls. Press <span class="kbd">Space</span> to flip and <span class="kbd">1</span>–<span class="kbd">4</span> to rate confidence.</p>
<div class="panel">
  <div class="form-row">
    <label class="field-label">Category
      <select id="fc-cat" class="input-field">
        <option value="all">All categories</option>
        ${categories.map((c) => `<option value="${escape(c.id)}">${escape(c.title)}</option>`).join('')}
      </select>
    </label>
    <label class="field-label">Card Type
      <select id="fc-type" class="input-field">
        <option value="all">All card types</option>
        <option value="term">Cheat-Sheet Terms</option>
        <option value="decision">Decision Boundaries</option>
        <option value="pitfall">Failure Modes &amp; Pitfalls</option>
      </select>
    </label>
    <label class="field-label">Study Queue
      <select id="fc-due" class="input-field">
        <option value="all">All matching cards</option>
        <option value="due">Due for review now</option>
      </select>
    </label>
    <div>
      <a id="fc-export-anki" class="btn" href="linearbits-encyclopedia-anki.tsv" download>Export Anki .tsv</a>
    </div>
  </div>
  <p id="fc-status" class="muted" style="margin:.75rem 0 0"></p>
</div>
<section id="fc-stage" class="flashcard-stage" aria-label="Flashcard">
  <div id="fc-meta" class="muted"></div>
  <div aria-live="polite">
    <div id="fc-front" class="flashcard-prompt">Loading deck…</div>
    <div id="fc-back" class="flashcard-answer" hidden></div>
  </div>
  <div class="muted" style="font-size:.82rem">
    <button type="button" id="fc-flip" class="btn" aria-expanded="false" aria-controls="fc-back">Show answer</button>
    or press <span class="kbd">Space</span>
  </div>
</section>
<div style="display:flex;flex-wrap:wrap;gap:.55rem;margin-top:1rem">
  <button type="button" class="btn" data-fc-rate="1">1 · Again (1m)</button>
  <button type="button" class="btn" data-fc-rate="2">2 · Hard (15m)</button>
  <button type="button" class="btn btn-primary" data-fc-rate="3">3 · Good (12h+)</button>
  <button type="button" class="btn" data-fc-rate="4">4 · Easy (2d–7d)</button>
</div>`, { toolPage: 'flashcards', activeNav: 'flashcards.html' }));

  write('audit.html', renderToolPage('Launch Readiness Auditor',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Launch Auditor</span></nav>
<h1>Interactive Stack &amp; Launch Readiness Auditor</h1>
<p class="lead">Select the technologies in your production architecture—or preload a Reference Stack—to generate a unified interactive pre-launch readiness checklist and Day-2 incident runbook pack.</p>
<div class="panel">
  <div class="form-row">
    <label class="field-label">Preload Reference Architecture Stack
      <select id="audit-stack-preset" class="input-field">
        <option value="">— Custom technology selection —</option>
        ${stacks.map((s) => `<option value="${escape(s.id)}">${escape(s.title)}</option>`).join('')}
      </select>
    </label>
    <label class="field-label">Filter Technologies<input type="search" id="audit-skill-filter" class="input-field" placeholder="Filter ${skills.length} skills…"></label>
    <div><button type="button" id="audit-download-md" class="btn btn-primary">Download Audit Report (.md)</button></div>
  </div>
  <div id="audit-skill-picker" class="filter-pills" role="group" aria-label="Technologies in this audit" style="margin-top:.85rem;max-height:9.5rem;overflow-y:auto"></div>
  <p id="audit-picker-status" class="muted" role="status" style="margin:.35rem 0 0"></p>
  <div style="margin-top:1rem">
    <div style="display:flex;justify-content:space-between;font-size:.88rem;margin-bottom:.35rem">
      <strong>Launch Readiness Progress</strong>
      <span id="audit-progress-label" class="muted">0 / 0 checks verified</span>
    </div>
    <div class="progress-track"><div id="audit-progress-fill" class="progress-fill"></div></div>
  </div>
</div>
<div id="audit-checklist-output"></div>`, { toolPage: 'audit', activeNav: 'audit.html' }));

  write('stacks.html', renderToolPage('Reference Architecture Stacks',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Reference Stacks</span></nav>
<h1>Reference Production Architecture Stacks</h1>
<p class="lead">${stacks.length} battle-tested multi-layer production blueprints showing how databases, runtimes, queues, security, and observability compose under real-world SLOs.</p>
<div class="categories">${stacks.map((s) => `<a href="#${slug(s.id)}">${escape(s.title)}</a>`).join('')}</div>
${stacks.map((stack) => `<section id="${slug(stack.id)}" class="panel">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:.75rem">
    <div>
      <h2>${escape(stack.title)}</h2>
      <p class="lead" style="font-size:1rem;margin-bottom:.4rem">${escape(stack.tagline)}</p>
      <p class="muted" style="margin:0"><strong>Target SLO:</strong> ${escape(stack.targetSlo)}<br><strong>Workload:</strong> ${escape(stack.workloadProfile)}</p>
    </div>
    <a class="btn btn-primary" href="audit.html#stack-${slug(stack.id)}">Audit This Stack →</a>
  </div>
  <div data-mastery-group data-mastery-skills="${escape(stack.skillIds.join(','))}" style="margin-block:.9rem">
    <div style="display:flex;justify-content:space-between;font-size:.84rem;margin-bottom:.25rem">
      <span>Your Stack Mastery</span><span class="js-mastery-label muted">0 of ${stack.skillIds.length} skills mastered</span>
    </div>
    <div class="progress-track"><div class="progress-fill"></div></div>
  </div>
  <div class="decision-grid">
    ${stack.layers.map((layer) => `<div class="decision-card">
      <h3>${escape(layer.layer)}</h3>
      <p class="muted" style="margin-top:0">${escape(layer.responsibility)}</p>
      <p>${layer.skillIds.map((sid) => {
        const sk = skillMap.get(sid);
        return sk ? `<a class="pill" href="entries/${slug(sid)}.html">${escape(sk.name)}</a>` : '';
      }).join(' ')}</p>
      <p style="font-size:.86rem;margin-bottom:0">${inline(layer.notes)}</p>
    </div>`).join('')}
  </div>
  <div class="decision-grid" style="margin-top:.85rem">
    <div class="decision-card good"><h3>Architectural Tradeoffs</h3>${list(stack.keyTradeoffs)}</div>
    <div class="decision-card avoid"><h3>Pre-Launch Chaos &amp; Failure Drills</h3>${list(stack.failureDrills)}</div>
  </div>
</section>`).join('')}`, { toolPage: 'stacks', activeNav: 'stacks.html' }));

  write('roadmaps.html', renderToolPage('Engineering Career Roadmaps',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Career Roadmaps</span></nav>
<h1>Role-Based Engineering Career Roadmaps</h1>
<p class="lead">${roadmaps.length} progressive mastery tracks ordering encyclopedia skills from foundational mechanics to Staff/Principal systems architecture. Check off skills to track mastery across roles.</p>
<div class="categories">${roadmaps.map((r) => `<a href="#${slug(r.id)}">${escape(r.title)}</a>`).join('')}</div>
${roadmaps.map((roadmap) => `<section id="${slug(roadmap.id)}" class="panel">
  <h2>${escape(roadmap.title)}</h2>
  <p class="muted">${escape(roadmap.roleSummary)} · <strong>${escape(roadmap.estimatedMonths)}</strong></p>
  <div data-mastery-group data-mastery-skills="${escape(roadmap.skillIds.join(','))}" style="margin-block:.85rem 1.1rem">
    <div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:.25rem">
      <strong>Overall Roadmap Mastery</strong><span class="js-mastery-label muted">0 of ${roadmap.skillIds.length} skills mastered</span>
    </div>
    <div class="progress-track"><div class="progress-fill"></div></div>
  </div>
  <div class="decision-grid">
    ${roadmap.stages.map((st) => `<div class="decision-card">
      <h3>${escape(st.title)}</h3>
      <p class="muted" style="font-size:.87rem">${escape(st.outcome)}</p>
      <ul style="list-style:none;padding:0;display:grid;gap:.4rem">
        ${st.skillIds.map((sid) => {
          const sk = skillMap.get(sid);
          if (!sk) return '';
          return `<li style="display:flex;justify-content:space-between;align-items:center;gap:.4rem">
            <a href="entries/${slug(sid)}.html">${escape(sk.name)}</a>
            <button type="button" class="filter-btn" data-quick-master="${slug(sid)}" data-skill-name="${escape(sk.name)}" aria-pressed="false">Mark mastered</button>
          </li>`;
        }).join('')}
      </ul>
      <p style="font-size:.84rem;margin-bottom:0"><strong>Milestone check:</strong> ${inline(st.milestoneCheck)}</p>
    </div>`).join('')}
  </div>
  <p style="margin-top:.9rem;margin-bottom:0"><strong>Staff Capstone Scenario:</strong> ${inline(roadmap.capstoneScenario)}</p>
</section>`).join('')}`, { toolPage: 'roadmaps', activeNav: 'roadmaps.html' }));

  const glossaryItems = [];
  for (const skill of skills) {
    for (const item of skill.cheatSheet ?? []) {
      const firstChar = (item.term.replace(/[^A-Za-z]/g, '')[0] || '#').toUpperCase();
      const letter = /^[A-Z]$/.test(firstChar) ? firstChar : '#';
      glossaryItems.push({
        letter,
        term: item.term,
        meaning: item.meaning,
        skillId: skill.id,
        skillName: skill.name,
        categoryId: skill.categoryIds[0],
      });
    }
  }
  glossaryItems.sort((a, b) => a.term.localeCompare(b.term));
  const letters = [...new Set(glossaryItems.map((g) => g.letter))].sort();

  write('glossary.html', renderToolPage('Master A–Z Lexicon & Glossary',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Glossary</span></nav>
<h1>Master A–Z Lexicon &amp; Glossary</h1>
<p class="lead">Unified dictionary of ${glossaryItems.length} core engineering terms, protocols, primitives, and acronyms across all ${skills.length} encyclopedia entries.</p>
<div class="controls-bar">
  <div class="controls-top">
    <label class="search">Search glossary terms &amp; definitions
      <span class="search-box"><input type="search" id="tool-search" placeholder="e.g. MVCC, PagedAttention, Raft, XDP, PKCE…"></span>
    </label>
    <button type="button" class="filter-btn" data-clear-tool-filters disabled>Clear filters</button>
    <div class="filter-pills" role="group" aria-label="Filter by initial letter">
      <button type="button" class="filter-btn" data-tool-filter="all" aria-pressed="true">All (${glossaryItems.length})</button>
      ${letters.map((l) => `<button type="button" class="filter-btn" data-tool-filter="${escape(l)}" aria-pressed="false">${escape(l)}</button>`).join('')}
    </div>
  </div>
</div>
<p id="tool-results-count" class="results-meta" role="status">Showing ${glossaryItems.length} of ${glossaryItems.length} items</p>
<dl class="cheat-grid">
  ${glossaryItems.map((g) => `<div class="cheat-item" data-filter-item data-item-tag="${escape(g.letter)}" data-item-search="${escape(`${g.term} ${g.meaning} ${g.skillName}`.toLowerCase())}">
    <dt>${inline(g.term)} <a class="pill" href="entries/${slug(g.skillId)}.html">${escape(g.skillName)}</a></dt>
    <dd>${inline(g.meaning)}</dd>
  </div>`).join('')}
</dl>`, { toolPage: 'glossary', activeNav: 'glossary.html' }));

  const allSnippets = [];
  for (const skill of skills) {
    (skill.usageExamples ?? []).forEach((ex, idx) => {
      allSnippets.push({
        id: `snip-${slug(skill.id)}-${idx}`,
        skillId: skill.id,
        skillName: skill.name,
        title: ex.title,
        lang: (ex.lang || 'text').toLowerCase(),
        code: ex.code || '',
        note: ex.note || '',
      });
    });
  }
  const langCounts = new Map();
  for (const sn of allSnippets) langCounts.set(sn.lang, (langCounts.get(sn.lang) ?? 0) + 1);
  const sortedLangs = [...langCounts.entries()].sort((a, b) => b[1] - a[1]).map(([l]) => l);

  write('snippets.html', renderToolPage('Runnable Code Snippet Explorer',
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">All entries</a> <span aria-hidden="true">/</span> <span>Code Snippets</span></nav>
<h1>Multi-Language Runnable Code Snippet Explorer</h1>
<p class="lead">Filter and copy ${allSnippets.length} production-hardened code examples across ${sortedLangs.length} languages and configuration formats.</p>
<div class="controls-bar">
  <div class="controls-top">
    <label class="search">Search snippets by pattern, API, or concept
      <span class="search-box"><input type="search" id="tool-search" placeholder="e.g. singleflight, Lua, Watermark, WebAuthn, XDP…"></span>
    </label>
    <button type="button" class="filter-btn" data-clear-tool-filters disabled>Clear filters</button>
    <div class="filter-pills" role="group" aria-label="Filter by programming language">
      <button type="button" class="filter-btn" data-tool-filter="all" aria-pressed="true">All (${allSnippets.length})</button>
      ${sortedLangs.map((l) => `<button type="button" class="filter-btn" data-tool-filter="${escape(l)}" aria-pressed="false">${escape(l)} (${langCounts.get(l)})</button>`).join('')}
    </div>
  </div>
</div>
<p id="tool-results-count" class="results-meta" role="status">Showing ${allSnippets.length} of ${allSnippets.length} items</p>
<div>
  ${allSnippets.map((sn) => `<div class="example" data-filter-item data-item-tag="${escape(sn.lang)}" data-item-search="${escape(`${sn.title} ${sn.skillName} ${sn.lang} ${sn.note} ${sn.code}`.toLowerCase())}">
    <div class="example-head">
      <span><strong>${inline(sn.title)}</strong> · <a href="entries/${slug(sn.skillId)}.html">${escape(sn.skillName)}</a></span>
      <div><span class="pill">${escape(sn.lang)}</span> <button type="button" class="copy-btn" data-copy-target="${sn.id}">Copy</button></div>
    </div>
    <pre><code id="${sn.id}">${escape(sn.code)}</code></pre>
    ${sn.note ? `<p>${inline(sn.note)}</p>` : ''}
  </div>`).join('')}
</div>`, { toolPage: 'snippets', activeNav: 'snippets.html' }));

  write('tools.js', bundleToolsScript());
}
