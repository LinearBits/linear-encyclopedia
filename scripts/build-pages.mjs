import { bundleSearchScript } from './pages/browserScript.mjs';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TECH_SKILL_CATEGORIES, TECH_SKILLS, synthesizeFlashcards } from '../dist/index.js';
import { TECH_CATEGORIES as MOBILE_CATEGORIES, TECH_SKILLS as MOBILE_SKILLS } from '../dist/mobile.js';
import { TECH_COMPARISONS } from '../dist/comparisons.js';
import { REFERENCE_STACKS } from '../dist/stacks.js';
import { CAREER_ROADMAPS } from '../dist/roadmaps.js';
import { LESSON_LINKS } from '../dist/course-links.js';
import { loadTechGuide } from '../dist/guides/index.js';
import { catalogAssets } from './pages/catalogAssets.mjs';
import { formatAnkiDeck } from './anki.mjs';
import { assertLessonsResolved, loadLessonDirectory } from './course-lessons.mjs';
import { ALLOWED_PROTOCOLS, cards, controls, escape, inline, page, slug } from './pages/layout.mjs';
import { buildInboundMap, entryBody } from './pages/entryPage.mjs';
import { guideBody, guideFacts, guideIndexBody } from './pages/guidePage.mjs';
import { writeToolPages } from './pages/toolPages.mjs';
import { writeSiteNotices } from './site-notices.mjs';

const output = new URL('../preview/', import.meta.url);
writeSiteNotices(fileURLToPath(output));
const appOrigin = new URL(process.env.LINEAR_ENCYCLOPEDIA_APP_ORIGIN || 'https://linearbits.com');
if (!ALLOWED_PROTOCOLS.includes(appOrigin.protocol)) throw new Error('Use an HTTP origin for Learn links.');
const siteOrigin = new URL(process.env.LINEAR_ENCYCLOPEDIA_PUBLIC_URL || 'https://encyclopedia.linearbits.com');
if (!ALLOWED_PROTOCOLS.includes(siteOrigin.protocol)) throw new Error('Use an HTTP origin for public URLs.');
const siteUrl = (path = '') => String(new URL(path, siteOrigin));
const sitemapUrls = [];
const trackUrl = (path, priority = '0.7', changefreq = 'monthly') => {
  sitemapUrls.push({ loc: siteUrl(path), priority, changefreq });
};

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const guideSummaries = JSON.parse(readFileSync(new URL('../dist/guides.json', import.meta.url), 'utf8'));
const FLASHCARDS = synthesizeFlashcards(TECH_SKILLS);
const lessonIdsByEntry = new Map(LESSON_LINKS.map((link) => [link.entryId, link.lessonIds]));
const lessonDirectory = await loadLessonDirectory();
if (process.env.LINEARBITS_ALLOW_MISSING_LESSONS !== '1') assertLessonsResolved(LESSON_LINKS, lessonDirectory);
const inboundMap = buildInboundMap(TECH_SKILLS);
const fullEntryOptions = {
  appOrigin,
  inboundMap,
  lessonIdsByEntry,
  lessonDirectory,
  categoryPrefix: '../categories/',
  homeHref: '../index.html',
  isFullEntry: true,
};

function write(filePath, content) {
  const destination = new URL(filePath, output);
  mkdirSync(new URL('.', destination), { recursive: true });
  writeFileSync(destination, content);
}

for (const [file, text] of catalogAssets(version, FLASHCARDS)) write(file, text);
write('linearbits-encyclopedia-anki.tsv', formatAnkiDeck(FLASHCARDS));

const categoryMap = new Map(TECH_SKILL_CATEGORIES.map((category) => [category.id, category]));
const skillMap = new Map(TECH_SKILLS.map((skill) => [skill.id, skill]));
const skillsByCategory = new Map(TECH_SKILL_CATEGORIES.map((category) => [category.id, []]));
for (const skill of TECH_SKILLS) {
  for (const categoryId of new Set(skill.categoryIds)) skillsByCategory.get(categoryId)?.push(skill);
}
const totalExamples = TECH_SKILLS.reduce((acc, s) => acc + (s.usageExamples?.length ?? 0), 0);
const totalGlossaryTerms = TECH_SKILLS.reduce((acc, s) => acc + (s.cheatSheet?.length ?? 0), 0);

const categoryNav = TECH_SKILL_CATEGORIES.map((category) => {
  const count = skillsByCategory.get(category.id).length;
  return `<a href="categories/${slug(category.id)}.html">${escape(category.title)} <span class="cat-count">${count}</span></a>`;
}).join('');

const toolsHubHtml = `<div class="tools-hub" aria-label="Interactive engineering tools">
  <a class="tool-card" href="compare.html"><strong>Side-by-Side Comparator</strong><span>${TECH_COMPARISONS.length} curated matchups + any 2–3 skills</span></a>
  <a class="tool-card" href="graph.html"><strong>Ecosystem Knowledge Graph</strong><span>Interactive ${TECH_SKILLS.length}-node dependency explorer</span></a>
  <a class="tool-card" href="stacks.html"><strong>Reference Architecture Stacks</strong><span>${REFERENCE_STACKS.length} battle-tested production blueprints</span></a>
  <a class="tool-card" href="roadmaps.html"><strong>Role Career Roadmaps</strong><span>${CAREER_ROADMAPS.length} staged engineering mastery paths</span></a>
  <a class="tool-card" href="adr.html"><strong>ADR Markdown Generator</strong><span>Draft grounded Architecture Decision Records</span></a>
  <a class="tool-card" href="audit.html"><strong>Launch Readiness Auditor</strong><span>Unified pre-launch checklist + runbooks</span></a>
  <a class="tool-card" href="interview.html"><strong>Senior Interview Simulator</strong><span>Timed scenario drills + self-grading</span></a>
  <a class="tool-card" href="flashcards.html"><strong>Spaced-Repetition Deck</strong><span>${FLASHCARDS.length} recall cards + Anki export</span></a>
  <a class="tool-card" href="glossary.html"><strong>Master A–Z Lexicon</strong><span>${totalGlossaryTerms}+ systems terms &amp; aliases</span></a>
  <a class="tool-card" href="snippets.html"><strong>Runnable Snippet Explorer</strong><span>${totalExamples} multi-language code patterns</span></a>
</div>`;

const indexDescription = `Production-grade systems engineering encyclopedia covering ${TECH_SKILLS.length} languages, databases, cloud platforms, AI infrastructure, and architecture concepts.`;
const indexJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl('/')}#organization`,
      name: 'LinearBits',
      url: String(appOrigin),
      logo: String(new URL('/assets/logo-icon-256.webp', appOrigin)),
    },
    {
      '@type': 'DefinedTermSet',
      '@id': `${siteUrl('/')}#termset`,
      name: 'LinearBits Tech Encyclopedia',
      description: indexDescription,
      url: siteUrl('/'),
      inLanguage: 'en',
      publisher: { '@id': `${siteUrl('/')}#organization` },
    },
  ],
};

trackUrl('/', '1.0', 'weekly');
write('index.html', page('Overview',
  `<h1>Tech Encyclopedia</h1>
<p class="lead">Production-grade systems engineering field manual covering decision boundaries, scale envelopes, incident playbooks, idiomatic code, and senior architecture interview drills.</p>
<div class="stats-strip">
  <div class="stat-card"><strong>${TECH_SKILLS.length}</strong><span>Engineering skills</span></div>
  <div class="stat-card"><strong>${TECH_SKILL_CATEGORIES.length}</strong><span>Domain categories</span></div>
  <div class="stat-card"><strong>${totalExamples}</strong><span>Runnable examples</span></div>
  <div class="stat-card"><strong>${FLASHCARDS.length}</strong><span>SRS flashcards</span></div>
  <div class="stat-card"><strong>${TECH_COMPARISONS.length}</strong><span>Head-to-head matchups</span></div>
  <div class="stat-card"><strong>${REFERENCE_STACKS.length}</strong><span>Reference stacks</span></div>
</div>
<p><a href="guides/index.html">Read ${Object.keys(guideSummaries).length} interview study guides</a></p>
${toolsHubHtml}
<div class="categories">${categoryNav}</div>
<p><a href="offline/index.html">Browse mobile offline snapshot (${MOBILE_SKILLS.length} skills)</a></p>
${controls(TECH_SKILLS, true)}
${cards(TECH_SKILLS, 'entries/')}`, '', { description: indexDescription, canonicalUrl: siteUrl('/'), jsonLd: indexJsonLd }, appOrigin));

for (const category of TECH_SKILL_CATEGORIES) {
  const skills = skillsByCategory.get(category.id);
  const relPath = `categories/${slug(category.id)}.html`;
  const canonicalUrl = siteUrl(`/${relPath}`);
  trackUrl(`/${relPath}`, '0.8', 'monthly');
  const categoryJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${category.title} · LinearBits Tech Encyclopedia`,
        description: category.summary,
        url: canonicalUrl,
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Tech Encyclopedia', item: siteUrl('/') },
          { '@type': 'ListItem', position: 2, name: category.title, item: canonicalUrl },
        ],
      },
    ],
  };
  write(relPath, page(category.title,
    `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">All entries</a> <span aria-hidden="true">/</span> <span>${escape(category.title)}</span></nav>
<h1>${escape(category.title)}</h1>
<p class="lead">${inline(category.summary)}</p>
${controls(skills, true)}
${cards(skills, '../entries/')}`, '../', { description: category.summary, canonicalUrl, jsonLd: categoryJsonLd }, appOrigin));
}

const guides = await Promise.all(TECH_SKILLS.filter((skill) => Object.hasOwn(guideSummaries, skill.id)).map(async (skill) => ({
  skill,
  guide: await loadTechGuide(skill.id),
  summary: guideSummaries[skill.id],
})));
const guideIndexDescription = `Interview study guides for ${guides.length} engineering topics, from ${guides[0].skill.name} to ${guides.at(-1).skill.name}, with answers.`;
trackUrl('/guides/index.html', '0.9', 'monthly');
write('guides/index.html', page('Interview study guides', guideIndexBody(guides), '../', {
  description: guideIndexDescription,
  canonicalUrl: siteUrl('/guides/index.html'),
}, appOrigin));
guides.forEach(({ skill, guide, summary }, idx) => {
  const relPath = `guides/${slug(skill.id)}.html`;
  const canonicalUrl = siteUrl(`/${relPath}`);
  const description = `${skill.name} for interviews: ${guideFacts(summary)}, with answers and common mistakes.`;
  trackUrl(`/${relPath}`, '0.9', 'monthly');
  write(relPath, page(`${skill.name} interview guide`, guideBody(skill, guide, summary, {
    appOrigin,
    previous: guides[idx - 1]?.skill,
    next: guides[idx + 1]?.skill,
  }), '../', {
    description,
    canonicalUrl,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: `${skill.name} interview guide`,
      description,
      url: canonicalUrl,
      dateModified: `${guide.reviewed}-01`,
      about: { '@type': 'DefinedTerm', name: skill.name, url: siteUrl(`/entries/${slug(skill.id)}.html`) },
    },
  }, appOrigin));
});

TECH_SKILLS.forEach((skill, idx) => {
  const relPath = `entries/${slug(skill.id)}.html`;
  const canonicalUrl = siteUrl(`/${relPath}`);
  trackUrl(`/${relPath}`, '0.8', 'monthly');
  const termJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTerm',
        name: skill.name,
        termCode: skill.id,
        description: skill.summary,
        alternateName: skill.aliases ?? [],
        url: canonicalUrl,
        inDefinedTermSet: siteUrl('/'),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Tech Encyclopedia', item: siteUrl('/') },
          { '@type': 'ListItem', position: 2, name: skill.name, item: canonicalUrl },
        ],
      },
    ],
  };
  write(relPath, page(skill.name,
    `${entryBody(skill, {
      ...fullEntryOptions,
      guideSummary: guideSummaries[skill.id],
      byId: skillMap,
      categories: categoryMap,
      previous: TECH_SKILLS[idx - 1],
      next: TECH_SKILLS[idx + 1],
    })}
<p class="cta-row"><a href="${escape(new URL(`/learn/tech/${slug(skill.id)}`, appOrigin))}">Open ${escape(skill.name)} in Learn</a></p>`, '../', { description: skill.summary, canonicalUrl, ogType: 'article', jsonLd: termJsonLd }, appOrigin));
});

const mobileSkillMap = new Map(MOBILE_SKILLS.map((skill) => [skill.id, skill]));
const mobileCategoryMap = new Map(MOBILE_CATEGORIES.map((category) => [category.id, category]));
write('offline/index.html', page('Mobile offline catalog',
  `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Full catalog</a> <span aria-hidden="true">/</span> <span>Mobile offline catalog</span></nav>
<h1>Mobile offline catalog</h1>
<p class="lead">Complete ${MOBILE_SKILLS.length}-entry offline reference bundle shipped directly in LinearBits Mobile.</p>
${controls(MOBILE_SKILLS, false)}
${cards(MOBILE_SKILLS, '')}`, '../', {
    description: `Mobile offline reference snapshot of ${MOBILE_SKILLS.length} engineering entries in the LinearBits Tech Encyclopedia.`,
    canonicalUrl: siteUrl('/'),
    robots: 'noindex,follow',
  }, appOrigin));

MOBILE_SKILLS.forEach((skill, idx) => {
  const mobileEntry = {
    ...skill,
    categoryIds: [skill.categoryId],
    related: skill.relatedIds.filter((id) => mobileSkillMap.has(id)).map((id) => ({ toId: id, kind: 'related' })),
  };
  const hasFull = skillMap.has(skill.id);
  write(`offline/${slug(skill.id)}.html`, page(skill.name,
    entryBody(mobileEntry, {
      byId: mobileSkillMap,
      categories: mobileCategoryMap,
      homeHref: 'index.html',
      previous: MOBILE_SKILLS[idx - 1],
      next: MOBILE_SKILLS[idx + 1],
    }), '../', {
      description: skill.summary,
      canonicalUrl: hasFull ? siteUrl(`/entries/${slug(skill.id)}.html`) : siteUrl('/'),
      robots: 'noindex,follow',
    }, appOrigin));
});

// GitHub Pages serves this file at any depth, so its links start at the site root.
write('404.html', page('Page not found',
  `<h1>Page not found</h1>
<p class="lead">This address does not match an entry, a study guide or a tool. It may have moved or been renamed.</p>
<p class="cta-row"><a href="/index.html">Search all ${TECH_SKILLS.length} entries</a> <a href="/guides/index.html">Browse the study guides</a></p>`,
  '/', { description: 'This page does not exist in the LinearBits Tech Encyclopedia.', robots: 'noindex,follow' }, appOrigin));

writeToolPages({
  write,
  appOrigin,
  siteOrigin,
  trackUrl,
  skills: TECH_SKILLS,
  categories: TECH_SKILL_CATEGORIES,
  skillMap,
  comparisons: TECH_COMPARISONS,
  stacks: REFERENCE_STACKS,
  roadmaps: CAREER_ROADMAPS,
  flashcards: FLASHCARDS,
});

const xmlEscape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map(({ loc, priority, changefreq }) =>
    `  <url>\n    <loc>${xmlEscape(loc)}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`),
  '</urlset>',
  '',
].join('\n');
write('sitemap.xml', sitemapXml);

const robotsTxt = [
  '# robots.txt for LinearBits Tech Encyclopedia',
  '# AUTO-GENERATED by scripts/build-pages.mjs — do not edit by hand.',
  '',
  'User-agent: *',
  'Allow: /',
  'Disallow: /offline/',
  '',
  'User-agent: OAI-SearchBot',
  'User-agent: ChatGPT-User',
  'User-agent: Claude-SearchBot',
  'User-agent: Claude-User',
  'User-agent: PerplexityBot',
  'User-agent: Perplexity-User',
  'User-agent: DuckAssistBot',
  'User-agent: MistralAI-User',
  'User-agent: Applebot',
  'User-agent: YouBot',
  'User-agent: Meta-ExternalFetcher',
  'User-agent: Meta-WebIndexer',
  'User-agent: Google-CloudVertexBot',
  'Allow: /',
  'Disallow: /offline/',
  '',
  'User-agent: GPTBot',
  'User-agent: ClaudeBot',
  'User-agent: Google-Extended',
  'User-agent: Applebot-Extended',
  'User-agent: Meta-ExternalAgent',
  'User-agent: CCBot',
  'User-agent: Amazonbot',
  'Allow: /',
  'Disallow: /offline/',
  '',
  `Sitemap: ${siteUrl('/sitemap.xml')}`,
  `# LLM-readable index: ${siteUrl('/llms.txt')}`,
  `# Full LLM context: ${siteUrl('/llms-full.txt')}`,
  '',
].join('\n');
write('robots.txt', robotsTxt);

const toolSummaries = [
  ['Side-by-Side Comparator', 'compare.html', `${TECH_COMPARISONS.length} curated technology matchups and interactive comparison.`],
  ['Ecosystem Knowledge Graph', 'graph.html', `Interactive ${TECH_SKILLS.length}-node dependency explorer.`],
  ['Reference Architecture Stacks', 'stacks.html', `${REFERENCE_STACKS.length} production architecture blueprints.`],
  ['Role Career Roadmaps', 'roadmaps.html', `${CAREER_ROADMAPS.length} staged engineering mastery paths.`],
  ['ADR Markdown Generator', 'adr.html', 'Draft grounded Architecture Decision Records.'],
  ['Launch Readiness Auditor', 'audit.html', 'Unified pre-launch checklist and runbooks.'],
  ['Senior Interview Simulator', 'interview.html', 'Timed scenario drills with self-grading.'],
  ['Spaced-Repetition Deck', 'flashcards.html', `${FLASHCARDS.length} recall cards with Anki TSV export.`],
  ['Master A–Z Lexicon', 'glossary.html', `${totalGlossaryTerms}+ systems terms and aliases.`],
  ['Runnable Snippet Explorer', 'snippets.html', `${totalExamples} multi-language code patterns.`],
];

const llmsTxt = [
  '# LinearBits Tech Encyclopedia',
  '',
  `> ${indexDescription}`,
  '',
  `Production-grade systems engineering field manual covering ${TECH_SKILLS.length} entries across ${TECH_SKILL_CATEGORIES.length} categories, with decision guides, scale envelopes, incident playbooks, ${totalExamples} code examples, and ${FLASHCARDS.length} flashcards.`,
  '',
  '## Interactive tools',
  '',
  ...toolSummaries.map(([name, file, desc]) => `- [${name}](${siteUrl(`/${file}`)}): ${desc}`),
  '',
  '## Categories',
  '',
  ...TECH_SKILL_CATEGORIES.map((category) => `- [${category.title}](${siteUrl(`/categories/${slug(category.id)}.html`)}): ${category.summary}`),
  '',
  '## Study guides',
  '',
  ...guides.map(({ skill, summary }) => `- [${skill.name} interview guide](${siteUrl(`/guides/${slug(skill.id)}.html`)}): ${guideFacts(summary)}`),
  '',
  '## Entries',
  '',
  ...TECH_SKILLS.map((skill) => `- [${skill.name}](${siteUrl(`/entries/${slug(skill.id)}.html`)}): ${skill.summary}`),
  '',
  '## Optional',
  '',
  `- [LinearBits Platform](${String(appOrigin)}): Main coding interview preparation platform.`,
  `- [Full plain-text encyclopedia index](${siteUrl('/llms-full.txt')}): Expanded summaries, aliases, and category groupings.`,
  '',
].join('\n');
write('llms.txt', llmsTxt);

const llmsFullTxt = [
  '# LinearBits Tech Encyclopedia — Full Reference Index',
  '',
  `> ${indexDescription}`,
  '',
  ...TECH_SKILL_CATEGORIES.flatMap((category) => {
    const skills = skillsByCategory.get(category.id);
    return [
      `## ${category.title}`,
      '',
      category.summary,
      '',
      ...skills.map((skill) => {
        const aliases = skill.aliases?.length ? ` (aliases: ${skill.aliases.join(', ')})` : '';
        return `- **${skill.name}**${aliases} — [${siteUrl(`/entries/${slug(skill.id)}.html`)}](${siteUrl(`/entries/${slug(skill.id)}.html`)}): ${skill.summary}`;
      }),
      '',
    ];
  }),
  '## Curated comparisons',
  '',
  ...TECH_COMPARISONS.map((cmp) => `- **${cmp.title}**: ${cmp.summary ?? cmp.decision ?? ''}`.trim()),
  '',
].join('\n');
write('llms-full.txt', llmsFullTxt);

cpSync(new URL('assets/style.css', import.meta.url), new URL('style.css', output));
write('search.js', bundleSearchScript());
console.log(`Preview: ${fileURLToPath(new URL('index.html', output))}`);
