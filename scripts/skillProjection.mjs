export function clean(value) {
  return String(value ?? '').trim();
}

/** @typedef {import('../dist/index.js').TECH_SKILLS[number]} Skill */

/** @param {Skill} skill */
function identity({ id, name, lexiconName, kind, categoryIds, aliases, summary }) {
  return { id, name, lexiconName, kind, categoryIds, aliases, summary };
}

/** @param {Skill} skill */
export function toolSkill(skill) {
  const { scaleProfile, whenToUse, whenNot, pitfalls, productionChecklist, incidentPlaybooks,
    interviewAngles, cheatSheet, related, docsUrl } = skill;
  return {
    ...identity(skill), scaleProfile, whenToUse, whenNot, pitfalls, productionChecklist, incidentPlaybooks,
    interviewAngles, cheatSheet, related, docsUrl,
  };
}

/** @param {Skill} skill */
export function searchSkill(skill) {
  const { id, name, kind, aliases, summary } = identity(skill);
  return { id, name, kind, aliases, summary, scaleProfile: { opsComplexity: skill.scaleProfile?.opsComplexity } };
}

/** @param {Skill} skill @param {number} index */
export function normalizeSkill(skill, index) {
  const base = identity(skill);
  return {
    id: clean(base.id),
    name: clean(base.name),
    lexiconName: clean(base.lexiconName),
    kind: clean(base.kind) || 'skill',
    categoryIds: (base.categoryIds ?? []).map(clean).filter(Boolean),
    aliases: (base.aliases ?? []).map(clean).filter(Boolean),
    summary: clean(base.summary),
    description: clean(skill.description),
    whenToUse: (skill.whenToUse ?? []).map(clean).filter(Boolean),
    whenNot: (skill.whenNot ?? []).map(clean).filter(Boolean),
    pitfalls: (skill.pitfalls ?? []).map((p) => ({
      title: clean(p.title),
      detail: clean(p.detail),
    })),
    interviewAngles: (skill.interviewAngles ?? []).map((a) => ({
      prompt: clean(a.prompt),
      notes: clean(a.notes),
    })),
    interviewQuestions: (skill.interviewQuestions ?? []).map((q) => ({
      id: clean(q.id),
      kind: clean(q.kind) || 'concept',
      difficulty: clean(q.difficulty) || 'production',
      question: clean(q.question),
      whyAsked: clean(q.whyAsked),
      keyPoints: (q.keyPoints ?? []).map(clean).filter(Boolean),
      conciseAnswer: clean(q.conciseAnswer),
      deepAnswer: clean(q.deepAnswer),
      redFlags: (q.redFlags ?? []).map(clean).filter(Boolean),
      followUps: (q.followUps ?? []).map(clean).filter(Boolean),
      ...(q.roles?.length ? { roles: q.roles.map(clean).filter(Boolean) } : {}),
      source: q.source === 'curated' ? 'curated' : 'derived',
    })),
    resumeSignals: skill.resumeSignals
      ? {
          canonicalCategory: clean(skill.resumeSignals.canonicalCategory),
          typicalRoles: (skill.resumeSignals.typicalRoles ?? []).map(clean).filter(Boolean),
          expertiseLevels: (skill.resumeSignals.expertiseLevels ?? []).map((lvl) => ({
            level: clean(lvl.level),
            signals: (lvl.signals ?? []).map(clean).filter(Boolean),
          })),
          strongBulletPatterns: (skill.resumeSignals.strongBulletPatterns ?? [])
            .map(clean)
            .filter(Boolean),
          weakBulletFlags: (skill.resumeSignals.weakBulletFlags ?? []).map(clean).filter(Boolean),
          verificationHints: (skill.resumeSignals.verificationHints ?? [])
            .map(clean)
            .filter(Boolean),
          atsAliases: (skill.resumeSignals.atsAliases ?? []).map(clean).filter(Boolean),
        }
      : undefined,
    cheatSheet: (skill.cheatSheet ?? []).map((c) => ({
      term: clean(c.term),
      meaning: clean(c.meaning),
    })),
    docsUrl: clean(skill.docsUrl),
    usageExamples: (skill.usageExamples ?? []).map((ex) => ({
      title: clean(ex.title),
      lang: clean(ex.lang).toLowerCase(),
      code: ex.code ?? '',
      note: clean(ex.note),
    })),
    reviewPoints: (skill.reviewPoints ?? []).map((rp) => ({
      point: clean(rp.point),
      detail: clean(rp.detail),
    })),
    productionChecklist: (skill.productionChecklist ?? []).map(clean).filter(Boolean),
    scaleProfile: skill.scaleProfile
      ? {
          latencyTier: clean(skill.scaleProfile.latencyTier),
          opsComplexity: clean(skill.scaleProfile.opsComplexity),
          learningCurve: clean(skill.scaleProfile.learningCurve),
          maturity: clean(skill.scaleProfile.maturity),
          bestForWorkload: clean(skill.scaleProfile.bestForWorkload),
        }
      : undefined,
    incidentPlaybooks: (skill.incidentPlaybooks ?? []).map((pb) => ({
      symptom: clean(pb.symptom),
      rootCause: clean(pb.rootCause),
      mitigation: clean(pb.mitigation),
    })),
    courseLinks: (skill.courseLinks ?? []).map((cl) => ({
      courseSlug: clean(cl.courseSlug),
      title: clean(cl.title),
      path: clean(cl.path),
      focus: clean(cl.focus),
    })),
    related: (skill.related ?? []).map((rel) => ({
      toId: clean(rel.toId),
      kind: clean(rel.kind) || 'related',
    })),
    icon: clean(skill.icon),
    sortOrder: index,
    metadata: skill.metadata ?? {},
  };
}
