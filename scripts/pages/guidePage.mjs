import { escape, inline, mark, slug } from './layout.mjs';

const LEVELS = [
  ['core', 'Core', 'Asked in almost every interview on this topic.'],
  ['production', 'Production', 'Asked of people who have run it for real users.'],
  ['staff', 'Staff', 'Asked for senior and staff roles.'],
];

/** Guide text allows `code` and **bold**. Bold may contain code, never the reverse. */
export function rich(value) {
  return String(value ?? '').split(/(`[^`\n]+`|\*\*.+?\*\*)/).map((part) =>
    part.startsWith('**') && part.length > 4 ? `<strong>${inline(part.slice(2, -2))}</strong>` : inline(part),
  ).join('');
}

export function guideFacts(summary) {
  const questions = summary.concepts.reduce((sum, concept) => sum + concept.checkIds.length, 0);
  return `${summary.concepts.length} concepts, ${questions} questions, ${summary.minutes} min read`;
}

function reviewedLabel(month) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function guideTable({ columns, rows }, label) {
  return `<div class="guide-table" tabindex="0" role="region" aria-label="${escape(label)} table"><table><thead><tr>${columns.map((cell) => `<th scope="col">${rich(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(([head, ...cells]) =>
    `<tr><th scope="row">${rich(head)}</th>${cells.map((cell) => `<td>${rich(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function guideExample(example, codeId) {
  return `<div class="example">
      <div class="example-head"><strong>${rich(example.title)}</strong><div><span class="pill">${escape(example.lang)}</span> <button type="button" class="copy-btn" data-copy-target="${codeId}">Copy</button></div></div>
      <pre><code id="${codeId}">${escape(example.code)}</code></pre>
      <p>${rich(example.note)}</p>
    </div>`;
}

function guideCheck(check) {
  return `<details><summary>${rich(check.question)}</summary><p>${rich(check.answer)}</p><ul>${check.points.map((point) => `<li>${rich(point)}</li>`).join('')}</ul></details>`;
}

function guideConcept(concept) {
  return `<section id="${slug(concept.id)}" class="guide-concept">
    <h3>${escape(concept.title)}</h3>
    <p class="guide-gist">${rich(concept.gist)}</p>
    ${concept.body.map((paragraph) => `<p>${rich(paragraph)}</p>`).join('\n    ')}
    ${concept.table ? guideTable(concept.table, concept.title) : ''}
    ${concept.example ? guideExample(concept.example, `ex-${slug(concept.id)}`) : ''}
    <p class="guide-trap"><strong>Common mistake.</strong> ${rich(concept.trap)}</p>
    <h4>Interview questions</h4>
    ${concept.checks.map(guideCheck).join('')}
  </section>`;
}

export function guideBody(skill, guide, summary, { appOrigin, previous, next }) {
  const learnUrl = escape(new URL(`/learn/tech/${slug(skill.id)}`, appOrigin));
  const levels = LEVELS.map(([level, title, note]) => {
    const concepts = guide.concepts.filter((concept) => concept.level === level);
    return concepts.length
      ? `<section class="entry-section"><h2>${title}</h2><p class="muted">${note}</p>${concepts.map(guideConcept).join('')}</section>`
      : '';
  }).join('');
  return `<div class="entry-layout">
  <article id="overview">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">All entries</a> <span aria-hidden="true">/</span> <a href="index.html">Study guides</a> <span aria-hidden="true">/</span> <span>${escape(skill.name)}</span></nav>
    <div class="entry-title">${mark(skill)}<h1>${escape(skill.name)} interview guide</h1></div>
    <p class="muted">${guideFacts(summary)}. ${escape(guide.scope.replace(/\.$/, ''))}. Checked ${reviewedLabel(guide.reviewed)}.</p>
    <p class="lead">${rich(guide.model)}</p>
    <p class="cta-row"><a href="${learnUrl}">Practice these questions in Learn</a> <a href="../entries/${slug(skill.id)}.html">${escape(skill.name)} reference</a></p>
    ${levels}
    <section id="insights" class="entry-section"><h2>What experience teaches</h2><dl class="guide-insights">${guide.insights.map((insight) =>
      `<dt>${rich(insight.title)}</dt><dd>${rich(insight.detail)}</dd>`).join('')}</dl></section>
    <nav class="pager" aria-label="Adjacent guides">
      <span>${previous ? `← <a data-prev-entry href="${slug(previous.id)}.html">${escape(previous.name)}</a>` : ''}</span>
      <span>${next ? `<a data-next-entry href="${slug(next.id)}.html">${escape(next.name)}</a> →` : ''}</span>
    </nav>
  </article>
  <aside class="toc-rail" aria-label="On this page">
    <h2>On this page</h2>
    <ul>${guide.concepts.map((concept) => `<li><a href="#${slug(concept.id)}">${escape(concept.title)}</a></li>`).join('')}<li><a href="#insights">What experience teaches</a></li></ul>
  </aside>
</div>`;
}

export function guideIndexBody(guides) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">All entries</a> <span aria-hidden="true">/</span> <span>Study guides</span></nav>
<h1>Study guides</h1>
<p class="lead">Learn a topic from first principles, then answer the questions interviewers ask about it.</p>
<ul class="entry-list">${guides.map(({ skill, summary }) =>
    `<li><a href="${slug(skill.id)}.html">${mark(skill)}<span><span class="entry-card-title"><strong>${escape(skill.name)}</strong></span><span class="entry-card-summary">${guideFacts(summary)}</span></span></a></li>`).join('')}</ul>`;
}
