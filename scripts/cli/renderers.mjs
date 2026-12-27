import { lessonUrl } from '../course-lessons.mjs';

export function renderLessonLinks(skill, lessonIdsByEntry, lessonDirectory, appOrigin) {
  const lessonIds = lessonIdsByEntry.get(skill.id) ?? [];
  if (!lessonIds.length) return [];
  return [
    `## Learn it in a course`,
    ...lessonIds.map((id) => {
      const lesson = lessonDirectory.get(id);
      const label = lesson?.title ? `${lesson.title}${lesson.course ? ` (${lesson.course})` : ''}` : `\`${id}\``;
      return `- ${label}: ${lessonUrl(id, appOrigin)}`;
    }),
    ``,
  ];
}

export function renderSkillMarkdown(
  skill,
  { catById, lessonIdsByEntry, lessonDirectory = new Map(), appOrigin = 'https://linearbits.com' },
) {
  const lines = [
    `# ${skill.name} (\`${skill.id}\`)`,
    ``,
    `> ${skill.summary}`,
    ``,
    `- **Kind**: \`${skill.kind}\``,
    `- **Categories**: ${skill.categoryIds.map((id) => catById.get(id)?.title || id).join(', ')}`,
    `- **Aliases**: ${(skill.aliases || []).join(', ')}`,
    `- **Scale Envelope**: Latency \`${skill.scaleProfile?.latencyTier}\` · Ops \`${skill.scaleProfile?.opsComplexity}\` · Curve \`${skill.scaleProfile?.learningCurve}\` · Maturity \`${skill.scaleProfile?.maturity}\``,
    `- **Best-Fit Workload**: ${skill.scaleProfile?.bestForWorkload}`,
    `- **Documentation**: ${skill.docsUrl}`,
    ``,
    `## Overview`,
    skill.description || skill.summary,
    ``,
    ...renderLessonLinks(skill, lessonIdsByEntry, lessonDirectory, appOrigin),
    `## When to Use`,
    ...(skill.whenToUse || []).map((u) => `- ${u}`),
    ``,
    `## When to Avoid`,
    ...(skill.whenNot || []).map((n) => `- ${n}`),
    ``,
    `## Production Readiness Checklist`,
    ...(skill.productionChecklist || []).map((c) => `- [ ] ${c}`),
    ``,
    `## Incident Playbooks`,
    ...(skill.incidentPlaybooks || []).map(
      (pb) => `- **Symptom**: ${pb.symptom}\n  - **Root Cause**: ${pb.rootCause}\n  - **Mitigation**: ${pb.mitigation}`,
    ),
    ``,
    `## Pitfalls & Failure Modes`,
    ...(skill.pitfalls || []).map((p) => `- **${p.title}**: ${p.detail}`),
    ``,
    `## Cheat Sheet`,
    ...(skill.cheatSheet || []).map((c) => `- **\`${c.term}\`**: ${c.meaning}`),
    ``,
    `## Examples`,
  ];

  for (const ex of skill.usageExamples || []) {
    lines.push(`### ${ex.title}`, `\`\`\`${ex.lang || ''}`, ex.code || '', `\`\`\``, `_${ex.note || ''}_`, ``);
  }
  return lines.join('\n');
}

export function renderAdrMarkdown({ chosen, alts, title, context, date }) {
  return [
    `# ADR: ${title}`,
    ``,
    `- **Date**: ${date}`,
    `- **Status**: Accepted`,
    `- **Chosen**: ${chosen.name} (\`${chosen.id}\`)`,
    `- **Rejected Alternatives**: ${alts.map((a) => a.name).join(', ') || 'None'}`,
    ``,
    `## Context`,
    context,
    ``,
    `## Decision`,
    `Adopt **${chosen.name}** — ${chosen.summary}`,
    ``,
    `### Positive Consequences`,
    ...(chosen.whenToUse || []).map((u) => `- ${u}`),
    ``,
    `### Boundaries & Non-Goals`,
    ...(chosen.whenNot || []).map((n) => `- ${n}`),
    ``,
    `## Rejected Alternatives`,
    ...(alts.length
      ? alts.map((a) => `- **${a.name}**: ${a.summary} Rejected when: ${(a.whenNot || [])[0]}`)
      : ['- None specified.']),
    ``,
    `## Pitfalls to Mitigate`,
    ...(chosen.pitfalls || []).map((p) => `- **${p.title}**: ${p.detail}`),
    ``,
    `## Pre-Launch Readiness Checklist`,
    ...(chosen.productionChecklist || []).map((c) => `- [ ] ${c}`),
    ``,
  ].join('\n');
}
