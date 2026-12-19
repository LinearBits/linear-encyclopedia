import type { TechSkillDef, TechSkillResumeSignals } from '../types.js';
import { RESUME_SIGNAL_OVERRIDES } from './overrides.js';

function rolesForSkill(skill: TechSkillDef): string[] {
  const cats = new Set(skill.categoryIds);
  const roles: string[] = [];
  if (cats.has('frontend')) roles.push('Frontend Engineer', 'Full-Stack Engineer');
  if (cats.has('mobile')) roles.push('Mobile Engineer');
  if (cats.has('backend')) roles.push('Backend Engineer');
  if (cats.has('api')) roles.push('API / Platform Engineer');
  if (cats.has('database') || cats.has('data')) roles.push('Data Engineer');
  if (cats.has('cloud') || cats.has('devops')) roles.push('DevOps / Cloud Engineer');
  if (cats.has('observability')) roles.push('SRE / Reliability Engineer');
  if (cats.has('ai-ml')) roles.push('AI / ML Engineer');
  if (cats.has('security')) roles.push('Security Engineer');
  if (cats.has('testing')) roles.push('QA / Full-Stack Engineer');
  if (cats.has('architecture') || cats.has('concept')) roles.push('Staff / Systems Engineer');
  const unique = [...new Set(roles)];
  return unique.length > 0 ? unique.slice(0, 4) : ['Software Engineer'];
}

function canonicalCategoryLabel(skill: TechSkillDef): string {
  const primary = skill.categoryIds[0] ?? skill.kind;
  const map: Record<string, string> = {
    language: 'Languages',
    frontend: 'Frontend & UI',
    backend: 'Backend Services',
    api: 'APIs & Protocols',
    database: 'Databases & Storage',
    data: 'Data Engineering',
    cloud: 'Cloud Platforms',
    devops: 'DevOps & Infrastructure',
    observability: 'Observability & SRE',
    'ai-ml': 'AI & Machine Learning',
    testing: 'Testing & Quality',
    security: 'Security & Identity',
    mobile: 'Mobile Development',
    architecture: 'System Architecture',
    concept: 'CS & Engineering Concepts',
  };
  return map[primary] ?? 'Engineering';
}

function trimSentence(s: string): string {
  return s.trim().replace(/\.$/, '');
}

function lowerFirst(s: string): string {
  const clean = trimSentence(s);
  if (!clean) return clean;
  if (clean.length >= 2 && clean[0]! >= 'A' && clean[0]! <= 'Z' && clean[1]! >= 'A' && clean[1]! <= 'Z') {
    return clean;
  }
  return clean[0]!.toLowerCase() + clean.slice(1);
}

export function enrichResumeSignals(skill: TechSkillDef): TechSkillDef {
  if (skill.resumeSignals) return skill;
  const override = RESUME_SIGNAL_OVERRIDES[skill.id];
  const cheatTerms = (skill.cheatSheet ?? []).map((c) => c.term).filter(Boolean);
  const pitfalls = skill.pitfalls ?? [];
  const reviewPoints = skill.reviewPoints ?? [];
  const checklist = skill.productionChecklist ?? [];
  const whenToUse = skill.whenToUse ?? [];
  const atsAliases = [
    ...new Set(
      [skill.name, skill.lexiconName, ...(skill.aliases ?? []), ...(override?.atsAliases ?? [])]
        .filter((v): v is string => Boolean(v && v.trim()))
        .map((v) => v.trim()),
    ),
  ];

  const baseSignals: TechSkillResumeSignals = {
    canonicalCategory: override?.canonicalCategory ?? canonicalCategoryLabel(skill),
    typicalRoles: override?.typicalRoles ?? rolesForSkill(skill),
    expertiseLevels: override?.expertiseLevels ?? [
      {
        level: 'foundational',
        signals: [
          cheatTerms.length >= 2
            ? `Uses core ${skill.name} primitives (${cheatTerms.slice(0, 2).join(', ')}) accurately in feature work`
            : `Applies ${skill.name} fundamentals to deliver scoped features cleanly`,
          whenToUse[0]
            ? `Knows when ${skill.name} fits: ${lowerFirst(whenToUse[0])}`
            : `Explains ${skill.name}'s primary use case and trade-offs`,
        ],
      },
      {
        level: 'production',
        signals: [
          pitfalls[0]
            ? `Guards against ${lowerFirst(pitfalls[0].title)} with tests or runtime checks`
            : `Operates ${skill.name} reliably under real traffic and error budgets`,
          checklist[0]
            ? `Ships production work enforcing: ${lowerFirst(checklist[0])}`
            : `Instruments latency, failure modes, and regressions for ${skill.name}`,
        ],
      },
      {
        level: 'staff',
        signals: [
          reviewPoints[0]
            ? `Sets org-wide invariants around ${lowerFirst(reviewPoints[0].point)}`
            : `Standardizes ${skill.name} architecture and guardrails across multiple teams`,
          skill.scaleProfile?.bestForWorkload
            ? `Evaluates build-vs-buy and scale limits for ${lowerFirst(skill.scaleProfile.bestForWorkload)}`
            : `Leads migrations, capacity planning, and cost/reliability trade-offs involving ${skill.name}`,
        ],
      },
    ],
    strongBulletPatterns: override?.strongBulletPatterns ?? [
      `Engineered <workload> with ${skill.name}${cheatTerms[0] ? ` (${cheatTerms[0]})` : ''}, cutting <latency/error metric> by <X%> under <scale>.`,
      pitfalls[0]
        ? `Eliminated ${lowerFirst(pitfalls[0].title)} in ${skill.name} via <safeguard>, reducing incidents by <N>/quarter.`
        : `Hardened ${skill.name} production workflows with <guardrail>, improving reliability from <A> to <B>.`,
      checklist[0]
        ? `Adopted ${skill.name} standard (${lowerFirst(checklist[0])}) across <N> services, speeding delivery by <X%>.`
        : `Migrated <legacy component> to ${skill.name}, unlocking <throughput/cost outcome>.`,
    ],
    weakBulletFlags: override?.weakBulletFlags ?? [
      `Listing "${skill.name}" only in a comma-separated skills block with zero experience or project evidence.`,
      `Vague phrasing like "Worked with ${skill.name}" or "Familiar with ${skill.name}" lacking scale, trade-off, or metric.`,
      pitfalls[0]
        ? `Claiming senior ${skill.name} expertise while omitting reliability safeguards against ${lowerFirst(pitfalls[0].title)}.`
        : `Omitting production impact, workload size, or measurable outcomes.`,
    ],
    verificationHints: override?.verificationHints ?? [
      reviewPoints[0]
        ? `Probe whether the candidate understands ${lowerFirst(reviewPoints[0].point)}.`
        : `Ask for the exact constraint that made ${skill.name} the right choice.`,
      pitfalls[0]
        ? `Ask how they diagnosed or prevented ${lowerFirst(pitfalls[0].title)} in production.`
        : `Ask what breaks first in their ${skill.name} setup at 10x scale.`,
      `Request one concrete metric (p99 latency, error rate, cost, or deployment time) tied to their bullet.`,
    ],
    atsAliases,
  };

  return {
    ...skill,
    resumeSignals: baseSignals,
  };
}
