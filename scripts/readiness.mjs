export function buildReadinessAudit(skills, checked = {}) {
  let total = 0;
  let done = 0;
  const sections = skills.map(skill => {
    const checks = (skill.productionChecklist ?? []).map((item, index) => {
      const key = `${skill.id}::${index}`;
      const verified = Boolean(checked[key]);
      total++;
      if (verified) done++;
      return { key, item, verified };
    });
    return {
      id: skill.id,
      name: skill.name,
      complexity: skill.scaleProfile?.opsComplexity,
      checks,
      runbooks: skill.incidentPlaybooks ?? [],
    };
  });
  return { sections, total, done, percent: total ? Math.round(done * 100 / total) : 0 };
}
