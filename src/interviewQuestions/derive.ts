import type {
  TechSkillDef,
  TechSkillInterviewQuestion,
} from '../types.js';

function lowerStart(value: string): string {
  const s = value.trim().replace(/\.$/, '');
  if (!s) return s;
  if (s.length >= 2 && s[0]! >= 'A' && s[0]! <= 'Z' && s[1]! >= 'A' && s[1]! <= 'Z') {
    return s;
  }
  return s[0]!.toLowerCase() + s.slice(1);
}

function defaultRolesForSkill(skill: TechSkillDef): string[] {
  const cats = new Set(skill.categoryIds);
  const roles: string[] = [];
  if (cats.has('frontend')) roles.push('Frontend Engineer');
  if (cats.has('mobile')) roles.push('Mobile Engineer');
  if (cats.has('backend') || cats.has('api')) roles.push('Backend Engineer');
  if (cats.has('database') || cats.has('data')) roles.push('Data Engineer');
  if (cats.has('cloud') || cats.has('devops') || cats.has('observability')) {
    roles.push('Platform / SRE Engineer');
  }
  if (cats.has('ai-ml')) roles.push('ML / AI Engineer');
  if (cats.has('security')) roles.push('Security Engineer');
  if (cats.has('testing')) roles.push('Quality / Full-Stack Engineer');
  if (roles.length === 0) roles.push('Software Engineer');
  return roles.slice(0, 3);
}

export function deriveInterviewQuestions(
  skill: TechSkillDef,
): readonly TechSkillInterviewQuestion[] {
  const roles = defaultRolesForSkill(skill);
  const out: TechSkillInterviewQuestion[] = [];
  const angles = skill.interviewAngles ?? [];
  const pitfalls = skill.pitfalls ?? [];
  const reviewPoints = skill.reviewPoints ?? [];
  const whenToUse = skill.whenToUse ?? [];
  const whenNot = skill.whenNot ?? [];
  const cheat = skill.cheatSheet ?? [];
  const incidents = skill.incidentPlaybooks ?? [];
  const checklist = skill.productionChecklist ?? [];

  // 1. Core concept (anchored to primary interviewAngle + review points)
  const angle0 = angles[0];
  const conceptPoints = [
    ...(angle0?.notes ? [angle0.notes] : []),
    ...reviewPoints.slice(0, 3).map((rp) => (rp.detail ? `${rp.point}: ${rp.detail}` : rp.point)),
  ].slice(0, 4);
  if (conceptPoints.length === 0) conceptPoints.push(skill.summary);
  out.push({
    id: `${skill.id}-core-concept`,
    kind: 'concept',
    difficulty: 'core',
    question:
      angle0?.prompt ||
      `How does ${skill.name} work under the hood, and what core invariants matter most in production?`,
    whyAsked: `Verifies whether your ${skill.name} mental model covers runtime semantics and invariants instead of surface syntax.`,
    keyPoints: conceptPoints,
    conciseAnswer: angle0?.notes || skill.summary,
    deepAnswer: [
      angle0?.notes || skill.summary,
      ...reviewPoints.slice(0, 2).map((rp) => `${rp.point}: ${rp.detail || skill.summary}`),
    ].join(' '),
    redFlags: [
      `Reciting buzzwords from ${skill.name}'s marketing tagline without describing its execution or data model.`,
      `Ignoring limits or invariants such as ${reviewPoints[0]?.point ?? 'failure boundaries'}.`,
    ],
    followUps: [
      angles[1]?.prompt ||
        `Which internal mechanism of ${skill.name} surprises engineers most when moving from tutorial to production?`,
      ...(cheat[0] ? [`How would you explain \`${cheat[0].term}\` (${cheat[0].meaning}) during a code review?`] : []),
    ].slice(0, 2),
    roles,
    source: 'derived',
  });

  // 2. Trade-off / selection (When to use vs When not)
  const useSummary = whenToUse.slice(0, 2).join('; ');
  const notSummary = whenNot.slice(0, 2).join('; ');
  if (useSummary || notSummary) {
    out.push({
      id: `${skill.id}-selection-tradeoff`,
      kind: 'tradeoff',
      difficulty: 'production',
      question: `When is ${skill.name} the right choice for a workload, and under what constraints would you deliberately reject it?`,
      whyAsked: `Checks pragmatic architecture judgment and whether you weigh ${skill.name}'s operational envelope against alternatives.`,
      keyPoints: [
        ...whenToUse.slice(0, 2).map((u) => `Use when: ${u}`),
        ...whenNot.slice(0, 2).map((n) => `Avoid when: ${n}`),
      ],
      conciseAnswer: `Use ${skill.name} when ${lowerStart(useSummary || skill.summary)}; avoid it when ${lowerStart(notSummary || 'simpler primitives cover the workload')}.`,
      deepAnswer: `Fit check for ${skill.name} (${skill.scaleProfile?.bestForWorkload || 'general production workloads'}): reach for it when ${lowerStart(useSummary || skill.summary)}. Operational cost is ${skill.scaleProfile?.opsComplexity ?? 'moderate'} with ${skill.scaleProfile?.latencyTier ?? 'low-ms'} latency characteristics. Push back and evaluate alternatives when ${lowerStart(notSummary || 'team familiarity or operational overhead dominates')}.`,
      redFlags: [
        `Recommending ${skill.name} universally without naming at least one concrete constraint where it is a poor fit.`,
        'Skipping operational complexity, migration cost, or team readiness in the trade-off.',
      ],
      followUps: [
        `If you inherited ${skill.name} inside a workload that hits one of its anti-patterns, how would you phase out or bound the risk?`,
      ],
      roles,
      source: 'derived',
    });
  }

  // 3. Pitfall / debugging (from pitfalls + incident playbooks)
  const pf0 = pitfalls[0];
  const pb0 = incidents[0];
  if (pf0 || pb0) {
    out.push({
      id: `${skill.id}-prod-pitfall`,
      kind: pb0 ? 'debugging' : 'pitfall',
      difficulty: 'production',
      question: pb0
        ? `During a production incident with ${skill.name}, you see: "${pb0.symptom}". How do you isolate the root cause and mitigate safely?`
        : `In production, how does "${pf0!.title}" happen with ${skill.name}, and what guardrails prevent it?`,
      whyAsked: `Tests hands-on troubleshooting instincts and production incident discipline around ${skill.name}.`,
      keyPoints: [
        ...(pb0
          ? [`Likely root cause: ${pb0.rootCause}`, `Mitigation: ${pb0.mitigation}`]
          : []),
        ...pitfalls
          .slice(0, 2)
          .map((pf) => (pf.detail ? `${pf.title} — ${pf.detail}` : pf.title)),
      ].slice(0, 4),
      conciseAnswer: pb0
        ? `First check for ${lowerStart(pb0.rootCause)}, then mitigate via ${lowerStart(pb0.mitigation)}.`
        : `${pf0!.title}: ${pf0!.detail || 'add targeted guards, observability, and regression coverage.'}`,
      deepAnswer: [
        pb0
          ? `Symptom "${pb0.symptom}" typically stems from ${lowerStart(pb0.rootCause)}. Immediate mitigation: ${pb0.mitigation}`
          : `${pf0!.title} happens when ${lowerStart(pf0!.detail || 'assumptions fail under load')}.`,
        checklist[0] ? `Prevent recurrence with production check: ${checklist[0]}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
      redFlags: [
        'Suggesting "just restart it" or blind retries without naming the signal that confirms the root cause.',
        `Failing to mention rollback safety or preventative controls for ${skill.name}.`,
      ],
      followUps: [
        `Which alert, metric, or trace span would give you the earliest warning before users notice this ${skill.name} failure?`,
      ],
      roles,
      source: 'derived',
    });
  }

  // 4. Staff / design angle (second interview angle or system design)
  const angle1 = angles[1];
  out.push({
    id: `${skill.id}-staff-design`,
    kind: 'system_design',
    difficulty: 'staff',
    question:
      angle1?.prompt ||
      `How would you roll out and govern ${skill.name} safely across multiple services as traffic and team size grow 10x?`,
    whyAsked: `Distinguishes engineers who write isolated ${skill.name} code from senior/staff owners who design guardrails at scale.`,
    keyPoints: [
      ...(angle1?.notes ? [angle1.notes] : []),
      ...checklist.slice(0, 3),
    ].slice(0, 4),
    conciseAnswer:
      angle1?.notes ||
      `Standardize defaults, enforce ${checklist[0] ? lowerStart(checklist[0]) : 'observability and safe rollout gates'}, and define clear SLOs before scaling ${skill.name} adoption.`,
    deepAnswer: [
      angle1?.notes || `${skill.name} scales safely when teams bake invariants into shared tooling instead of relying on tribal memory.`,
      checklist.length > 0 ? `Baseline checklist: ${checklist.slice(0, 3).join('; ')}.` : '',
    ]
      .filter(Boolean)
      .join(' '),
    redFlags: [
      'Hand-waving governance with "we would just document best practices in a wiki".',
      'Ignoring backward compatibility, phased rollout, or cost visibility at 10x scale.',
    ],
    followUps: [
      angles[2]?.prompt ||
        `What single operational metric tells you a team's ${skill.name} usage is becoming unhealthy?`,
    ],
    roles,
    source: 'derived',
  });

  // 5. Resume verification prompt (always grounded to verify candidate claims)
  out.push({
    id: `${skill.id}-resume-verify`,
    kind: 'resume_verify',
    difficulty: 'production',
    question: `You list ${skill.name} on your resume. Walk through a specific production feature or outage where ${skill.name} was critical — what trade-off did you make and what metric moved?`,
    whyAsked: `Confirms real hands-on ownership of ${skill.name} versus passive exposure or boilerplate tutorial use.`,
    keyPoints: [
      `Specific system context and scale where ${skill.name} sat on the critical path`,
      `Concrete decision tied to ${whenToUse[0] ? lowerStart(whenToUse[0]) : skill.name + ' constraints'}`,
      `Failure mode handled (${pitfalls[0]?.title ?? 'edge cases under load'})`,
      'Measurable production outcome (latency, error rate, cost, or delivery speed)',
    ],
    conciseAnswer: `Anchor in one real system (Situation/Task), state the ${skill.name} trade-off and safeguard against ${lowerStart(pitfalls[0]?.title ?? 'production regressions')} (Action), and close with a quantified delta (Result).`,
    deepAnswer: `Strong answers separate personal engineering decisions from team boilerplate. Name why ${skill.name} beat an alternative under your workload, describe one hard bug or safeguard (for example ${pitfalls[0]?.title ?? 'backpressure or correctness'}), and quantify the before/after impact with numbers you can defend under follow-up probing.`,
    redFlags: [
      `Only saying "we used ${skill.name} on the team" without owning a specific design decision or bug fix.`,
      'No concrete metric, constraint, or lesson learned from production.',
    ],
    followUps: [
      `If you had to defend that ${skill.name} choice to a skeptical staff engineer today, what would you change?`,
    ],
    roles,
    source: 'derived',
  });

  return out;
}
