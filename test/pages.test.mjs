import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { TECH_SKILL_CATEGORIES, TECH_SKILLS } from '../dist/index.js';
import { TECH_SKILLS as MOBILE_SKILLS } from '../dist/mobile.js';
import { formatAnkiDeck } from '../scripts/anki.mjs';
import { entryBody } from '../scripts/pages/entryPage.mjs';
import { page } from '../scripts/pages/layout.mjs';

const preview = new URL('../preview/', import.meta.url);

test('the catalog offers a reset and a filter for untouched topics', () => {
  const html = readFileSync(new URL('index.html', preview), 'utf8');
  assert.match(html, /data-reset-filters hidden/);
  assert.match(html, /data-filter-saved="unstarted"/);
});

test('the full and compact tool navigations keep an icon and label on every link', () => {
  const html = readFileSync(new URL('compare.html', preview), 'utf8');
  const menus = [...html.matchAll(/<nav class="nav-links"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(menus.length, 2);
  assert.equal(menus[0][1], menus[1][1]);
  const links = [...menus[0][1].matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 12);
  for (const [, content] of links) {
    assert.match(content, /<svg\b[^>]*aria-hidden="true"[^>]*>[\s\S]+<\/svg>/);
    assert.ok(content.replace(/<[^>]+>/g, '').trim());
  }
  assert.match(menus[0][1], /href="compare.html" aria-current="page"/);
});

test('the preview carries local notices, attribution and matching digests', () => {
  const manifest = JSON.parse(readFileSync(new URL('notices.json', preview)));
  for (const name of ['LICENSE', 'NOTICE', 'LICENSE-MAP.md', 'LICENSE-CONTENT.md', 'CLA.md', 'TRADEMARKS.md', 'COMMERCIAL-LICENSE.md']) {
    const bytes = readFileSync(new URL(`../${name}`, import.meta.url));
    assert.deepEqual(readFileSync(new URL(name, preview)), bytes);
    assert.equal(manifest.sha256[name], createHash('sha256').update(bytes).digest('hex'));
  }
  for (const prefix of ['', 'offline/', 'entries/']) {
    const file = prefix === 'entries/' ? TECH_SKILLS[0].id : 'index';
    const html = readFileSync(new URL(`${prefix}${file}.html`, preview), 'utf8');
    assert.ok(html.includes(`href="${manifest.source}"`));
    assert.ok(html.includes(`href="${prefix ? '../' : ''}LICENSE-MAP.md"`));
    assert.ok(html.includes(`href="${prefix ? '../' : ''}NOTICE"`));
  }
});

test('the preview links and renders every authored article, category, and offline entry', () => {
  const paths = [
    'index.html',
    'offline/index.html',
    ...TECH_SKILL_CATEGORIES.map(({ id }) => `categories/${id}.html`),
    ...TECH_SKILLS.map(({ id }) => `entries/${id}.html`),
    ...MOBILE_SKILLS.map(({ id }) => `offline/${id}.html`),
  ];
  assert.equal(new Set(paths).size, paths.length);
  for (const path of paths) {
    const page = new URL(path, preview);
    const html = readFileSync(page, 'utf8');
    assert.match(html, /src="[^"]*search-index\.js"/, path);
    assert.doesNotMatch(html, /src="[^"]*catalog-data\.js"/, path);
    for (const [, target] of html.matchAll(/\b(?:href|src)="([^":]+)"/g)) {
      assert.ok(existsSync(new URL(target, page)), `${path} points to missing ${target}`);
    }
    if (path.startsWith('entries/') || (path.startsWith('offline/') && path !== 'offline/index.html')) {
      assert.match(html, /<h2>Production readiness checklist<\/h2>/, path);
      assert.match(html, /<h2>Interview practice<\/h2>/, path);
      assert.match(html, /<details><summary>/, path);
      assert.match(html, /data-copy-target="/, path);
      assert.match(html, /class="toc-rail"/, path);
    }
  }
  const landing = readFileSync(new URL('index.html', preview), 'utf8');
  assert.equal([...landing.matchAll(/href="entries\//g)].length, TECH_SKILLS.length);
  assert.match(landing, /id="results-count"/);
  const mobileLanding = readFileSync(new URL('offline/index.html', preview), 'utf8');
  assert.equal([...mobileLanding.matchAll(/<li data-search=/g)].length, MOBILE_SKILLS.length);
});

test('the not-found page works at any depth and stays out of search results', () => {
  const html = readFileSync(new URL('404.html', preview), 'utf8');
  assert.match(html, /name="robots" content="noindex/);
  for (const [, target] of html.matchAll(/\b(?:href|src)="([^":#]+)"/g)) {
    assert.ok(target.startsWith('/'), target);
    assert.ok(existsSync(new URL(`.${target}`, preview)), target);
  }
});

test('tool pages receive their data while the search index omits tool payloads', () => {
  const tool = readFileSync(new URL('flashcards.html', preview), 'utf8');
  const index = readFileSync(new URL('search-index.js', preview), 'utf8');
  assert.match(tool, /src="catalog-data\.js"/);
  assert.doesNotMatch(index, /"flashcards":|"productionChecklist":/);
});

test('the glossary and snippet explorer share linkable filters and keyboard access', () => {
  for (const page of ['glossary.html', 'snippets.html']) {
    const html = readFileSync(new URL(page, preview), 'utf8');
    assert.match(html, /data-clear-tool-filters disabled/);
  }
  const tools = readFileSync(new URL('tools.js', preview), 'utf8');
  assert.match(tools, /params.get\('tag'\)/);
  assert.match(tools, /first.focus\(\)/);
});

test('an entry still shows incoming connections when it has no outgoing connections', () => {
  const [skill, source] = TECH_SKILLS;
  const html = entryBody({ ...skill, related: [] }, {
    appOrigin: new URL('https://linearbits.com'),
    byId: new Map([[source.id, source]]),
    categories: new Map(),
    homeHref: '../index.html',
    inboundMap: new Map([[skill.id, [{ fromId: source.id, kind: 'related' }]]]),
    lessonIdsByEntry: new Map(),
    isFullEntry: true,
  });
  assert.ok(html.includes(`<h3>Referenced by</h3><ul><li><a href="${source.id}.html">`));
  assert.doesNotMatch(html, /<h3>Outbound connections<\/h3>/);
});

test('the offline flashcard download matches the CLI Anki deck and retains code punctuation', () => {
  const filename = 'linearbits-encyclopedia-anki.tsv';
  const browserDeck = readFileSync(new URL(filename, preview), 'utf8');
  const cli = fileURLToPath(new URL('../scripts/cli.mjs', import.meta.url));
  assert.equal(execFileSync(process.execPath, [cli, 'anki'], { encoding: 'utf8' }), browserDeck);
  assert.ok(readFileSync(new URL('flashcards.html', preview), 'utf8').includes(`href="${filename}" download`));
  assert.match(formatAnkiDeck([{ front: 'a < b && b > c', back: 'first\r\nsecond' }]), /^#tags column:3$[\s\S]*a &lt; b &amp;&amp; b &gt; c\tfirst<br>second/m);
});

test('page metadata honors a custom appOrigin for social images and favicon', () => {
  const html = page('Custom', '<p>Body</p>', '', {}, new URL('https://staging.example.com'));
  assert.match(html, /property="og:image" content="https:\/\/staging\.example\.com\/og-image\.png"/);
  assert.match(html, /name="twitter:image" content="https:\/\/staging\.example\.com\/og-image\.png"/);
  assert.match(html, /rel="icon" type="image\/svg\+xml" href="https:\/\/staging\.example\.com\/favicon\.svg"/);
});
