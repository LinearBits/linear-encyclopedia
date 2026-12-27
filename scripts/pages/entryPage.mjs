import { getComparisonsForSkill } from '../../dist/comparisons.js';
import { getStacksForSkill } from '../../dist/stacks.js';
import { getRoadmapsForSkill } from '../../dist/roadmaps.js';
import { lessonUrl } from '../course-lessons.mjs';
import { guideFacts } from './guidePage.mjs';
import {
  ALLOWED_PROTOCOLS,
  details,
  escape,
  inline,
  kindLabel,
  list,
  mark,
  section,
  slug,
} from './layout.mjs';

export function buildInboundMap(skills) {
  const inboundMap = new Map(skills.map((s) => [s.id, []]));
  for (const s of skills) {
    for (const r of s.related ?? []) {
      inboundMap.get(r.toId)?.push({ fromId: s.id, kind: r.kind });
    }
  }
  return inboundMap;
}

export function entryBody(skill, {
  previous,
  next,
  byId,
  categories,
  categoryPrefix,
  homeHref,
  appOrigin,
  inboundMap,
  lessonIdsByEntry,
  lessonDirectory,
  isFullEntry = false,
  guideSummary,
}) {
  const categoryLinks = skill.categoryIds.map((id) => {
    const category = categories.get(id);
    if (!category) return '';
    return categoryPrefix
      ? `<a href="${categoryPrefix}${slug(id)}.html">${escape(category.title)}</a>`
      : `<span>${escape(category.title)}</span>`;
  }).filter(Boolean).join(' ');

  const primaryCat = categories.get(skill.categoryIds[0]);
  const breadcrumbCat = primaryCat && categoryPrefix
    ? `<a href="${categoryPrefix}${slug(primaryCat.id)}.html">${escape(primaryCat.title)}</a> <span aria-hidden="true">/</span> `
    : '';
  const breadcrumb = `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${homeHref}">All entries</a> <span aria-hidden="true">/</span> ${breadcrumbCat}<span>${escape(skill.name)}</span></nav>`;

  const aliases = (skill.aliases ?? []).slice(0, 6).map((a) => `<span class="pill">${escape(a)}</span>`).join('');
  const opsPill = skill.scaleProfile
    ? `<span class="pill pill-ops-${escape(skill.scaleProfile.opsComplexity)}">Ops: ${escape(skill.scaleProfile.opsComplexity)}</span>`
    : '';
  const metaPills = [
    `<span class="pill">${escape(kindLabel(skill.kind))}</span>`,
    opsPill,
    skill.lexiconName && skill.lexiconName !== skill.name ? `<span class="pill">Lexicon: ${escape(skill.lexiconName)}</span>` : '',
    aliases,
  ].filter(Boolean).join('');

  const entryToolbar = isFullEntry
    ? `<div class="entry-toolbar" data-entry-actions="${slug(skill.id)}">
        <button type="button" class="filter-btn" data-bookmark-toggle aria-pressed="false">☆ Bookmark</button>
        <button type="button" class="filter-btn" data-mastery-set="studying" aria-pressed="false">Studying</button>
        <button type="button" class="filter-btn" data-mastery-set="mastered" aria-pressed="false">✓ Mastered</button>
        <button type="button" class="filter-btn" data-mastery-set="none" aria-pressed="true">Reset</button>
        <a href="../compare.html#${slug(skill.id)}">Compare ⇄</a>
        <a href="../graph.html#${slug(skill.id)}">Ecosystem Graph</a>
        <a href="../adr.html#${slug(skill.id)}">Draft ADR</a>
        <a href="../audit.html#${slug(skill.id)}">Launch Audit</a>
      </div>`
    : '';

  const scaleEnvelope = isFullEntry && skill.scaleProfile
    ? `<div class="scale-grid">
        <div class="scale-item"><span>Latency Tier</span><strong>${escape(skill.scaleProfile.latencyTier)}</strong></div>
        <div class="scale-item"><span>Ops Complexity</span><strong>${escape(skill.scaleProfile.opsComplexity)}</strong></div>
        <div class="scale-item"><span>Learning Curve</span><strong>${escape(skill.scaleProfile.learningCurve)}</strong></div>
        <div class="scale-item"><span>Ecosystem Maturity</span><strong>${escape(skill.scaleProfile.maturity)}</strong></div>
      </div>
      <p class="muted"><strong>Best-fit workload:</strong> ${inline(skill.scaleProfile.bestForWorkload)}</p>`
    : '';

  const lessonIds = isFullEntry ? lessonIdsByEntry.get(skill.id) ?? [] : [];
  const courseLessons = lessonIds.length
    ? `<div class="course-grid">${lessonIds.map((lessonId) => {
        const lesson = lessonDirectory.get(lessonId);
        const label = lesson?.title ? escape(lesson.title) : `<code>${escape(lessonId)}</code>`;
        return `<a class="course-card" href="${escape(lessonUrl(lessonId, appOrigin))}"><strong>${label} ↗</strong><span>${escape(lesson?.course || 'Linear Pad lesson')}</span></a>`;
      }).join('')}</div>`
    : '';

  const courseBridges = isFullEntry && skill.courseLinks?.length
    ? `<div class="course-grid">${skill.courseLinks.map((cl) =>
        `<a class="course-card" href="${escape(new URL(cl.path, appOrigin))}"><strong>${escape(cl.title)} ↗</strong><span>${escape(cl.focus)}</span></a>`,
      ).join('')}</div>`
    : '';

  const playbooks = isFullEntry && skill.incidentPlaybooks?.length
    ? `<div class="playbook-grid">${skill.incidentPlaybooks.map((pb) =>
        `<div class="playbook-card"><strong>Symptom: ${inline(pb.symptom)}</strong><p><strong>Root cause:</strong> ${inline(pb.rootCause)}</p><p><strong>Immediate mitigation:</strong> ${inline(pb.mitigation)}</p></div>`,
      ).join('')}</div>`
    : '';

  const documentation = URL.parse(skill.docsUrl ?? '');
  const outboundRel = skill.related?.map((relation) => {
    const target = byId.get(relation.toId);
    if (!target) return '';
    return `<li><a href="${slug(relation.toId)}.html">${escape(target.name)}</a> <span class="muted">${escape(relation.kind.replaceAll('_', ' '))}</span></li>`;
  }).filter(Boolean).join('');

  const inboundList = isFullEntry
    ? (inboundMap.get(skill.id) ?? []).map((inb) => {
        const src = byId.get(inb.fromId);
        if (!src) return '';
        return `<li><a href="${slug(inb.fromId)}.html">${escape(src.name)}</a> <span class="muted">(${escape(inb.kind.replaceAll('_', ' '))} → ${escape(skill.name)})</span></li>`;
      }).filter(Boolean).join('')
    : '';

  const skillComparisons = isFullEntry ? getComparisonsForSkill(skill.id) : [];
  const skillStacks = isFullEntry ? getStacksForSkill(skill.id) : [];
  const skillRoadmaps = isFullEntry ? getRoadmapsForSkill(skill.id) : [];

  const ecosystemLinks = isFullEntry && (skillComparisons.length || skillStacks.length || skillRoadmaps.length)
    ? `<div class="meta-row" style="margin-top:.75rem">
        ${skillComparisons.map((c) => `<a class="pill" href="../compare.html#${slug(c.id)}">Matchup: ${escape(c.title)}</a>`).join('')}
        ${skillStacks.map((st) => `<a class="pill" href="../stacks.html#${slug(st.id)}">Stack: ${escape(st.title)}</a>`).join('')}
        ${skillRoadmaps.map((rm) => `<a class="pill" href="../roadmaps.html#${slug(rm.id)}">Roadmap: ${escape(rm.title)}</a>`).join('')}
      </div>`
    : '';

  const relatedBody = [
    outboundRel ? `<h3>Outbound connections</h3><ul>${outboundRel}</ul>` : '',
    inboundList ? `<h3>Referenced by</h3><ul>${inboundList}</ul>` : '',
    ecosystemLinks,
  ].join('');

  const examples = skill.usageExamples?.map((example, exIndex) => {
    const codeId = `ex-${slug(skill.id)}-${exIndex}`;
    return `<div class="example">
      <div class="example-head">
        <strong>${inline(example.title)}</strong>
        <div>${example.lang ? `<span class="pill">${escape(example.lang)}</span> ` : ''}${example.code ? `<button type="button" class="copy-btn" data-copy-target="${codeId}">Copy</button>` : ''}</div>
      </div>
      ${example.code ? `<pre><code id="${codeId}">${escape(example.code)}</code></pre>` : ''}
      ${example.note ? `<p>${inline(example.note)}</p>` : ''}
    </div>`;
  }).join('');

  const checklist = skill.productionChecklist?.length
    ? `<ul class="checklist">${skill.productionChecklist.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`
    : '';

  const cheatSheet = skill.cheatSheet?.map((item) =>
    `<div class="cheat-item"><dt>${inline(item.term)}</dt><dd>${inline(item.meaning)}</dd></div>`,
  ).join('');

  const decisions = (skill.whenToUse?.length || skill.whenNot?.length)
    ? `<div class="decision-grid">
        <div class="decision-card good"><h3>When to use it</h3>${list(skill.whenToUse)}</div>
        <div class="decision-card avoid"><h3>When to avoid it</h3>${list(skill.whenNot)}</div>
      </div>`
    : '';

  const notesSection = isFullEntry
    ? section(
        'personal-notes',
        'Personal engineering notes',
        `<textarea class="notes-area" aria-label="Personal notes for ${escape(skill.name)}" aria-describedby="notes-save-status" data-entry-notes="${slug(skill.id)}" placeholder="Record architecture notes, production gotchas, or links for ${escape(skill.name)} (saved locally in your browser)…"></textarea><p id="notes-save-status" class="muted" role="status">Stored only in this browser.</p>`,
      )
    : '';

  const tocItems = [
    ['overview', 'Overview'],
    scaleEnvelope ? ['scale-envelope', 'Scale envelope'] : null,
    courseLessons ? ['course-lessons', 'Learn it in a course'] : null,
    courseBridges ? ['course-bridges', 'LinearBits courses'] : null,
    decisions ? ['decisions', 'When to use vs avoid'] : null,
    checklist ? ['checklist', 'Production checklist'] : null,
    playbooks ? ['incident-playbooks', 'Incident playbooks'] : null,
    examples ? ['examples', 'Code examples'] : null,
    skill.pitfalls?.length ? ['pitfalls', 'Pitfalls'] : null,
    skill.reviewPoints?.length ? ['review-points', 'Review points'] : null,
    skill.interviewAngles?.length ? ['interview-practice', 'Interview practice'] : null,
    cheatSheet ? ['cheat-sheet', 'Cheat sheet'] : null,
    relatedBody ? ['related', 'Related entries'] : null,
    notesSection ? ['personal-notes', 'Personal notes'] : null,
  ].filter(Boolean);

  const pager = `<nav class="pager" aria-label="Adjacent entries">
        <span>${previous ? `← <a data-prev-entry href="${slug(previous.id)}.html">${escape(previous.name)}</a>` : ''}</span>
        <span>${next ? `<a data-next-entry href="${slug(next.id)}.html">${escape(next.name)}</a> →` : ''}</span>
      </nav>`;

  return `<div class="entry-layout">
  <article id="overview">
    ${breadcrumb}
    <div class="entry-title">${mark(skill)}<h1>${escape(skill.name)}</h1></div>
    <div class="meta-row">${metaPills}</div>
    ${entryToolbar}
    <div class="categories">${categoryLinks}</div>
    <p class="lead">${inline(skill.summary)}</p>
    ${skill.description ? `<p class="description">${inline(skill.description)}</p>` : ''}
    ${guideSummary ? `<p><a href="../guides/${slug(skill.id)}.html">Read the ${escape(skill.name)} interview guide</a> <span class="muted">(${guideFacts(guideSummary)})</span></p>` : ''}
    ${section('scale-envelope', 'Scale & operational envelope', scaleEnvelope)}
    ${section('course-lessons', 'Learn it in a course', courseLessons)}
    ${section('course-bridges', 'Interactive LinearBits courses', courseBridges)}
    ${section('decisions', 'Decision guide', decisions)}
    ${section('checklist', 'Production readiness checklist', checklist)}
    ${section('incident-playbooks', 'Incident playbooks', playbooks)}
    ${section('examples', 'Examples', examples)}
    ${section('pitfalls', 'Pitfalls', details(skill.pitfalls, 'title', 'detail'))}
    ${section('review-points', 'Review points', details(skill.reviewPoints, 'point', 'detail'))}
    ${section('interview-practice', 'Interview practice', details(skill.interviewAngles, 'prompt', 'notes'))}
    ${section('cheat-sheet', 'Cheat sheet', cheatSheet && `<dl class="cheat-grid">${cheatSheet}</dl>`)}
    ${section('related', 'Related entries', relatedBody)}
    ${notesSection}
    ${(documentation && ALLOWED_PROTOCOLS.includes(documentation.protocol)) ? `<div class="cta-row"><a href="${escape(documentation)}">Official documentation for ${escape(skill.name)} ↗</a></div>` : ''}
    ${skill.docsUrl && !documentation ? `<p class="cta-row">Documentation: ${escape(skill.docsUrl)}</p>` : ''}
    ${pager}
  </article>
  <aside class="toc-rail" aria-label="On this page">
    <h2>On this page</h2>
    <ul>${tocItems.map(([anchor, label]) => `<li><a href="#${anchor}">${escape(label)}</a></li>`).join('')}</ul>
  </aside>
</div>`;
}
