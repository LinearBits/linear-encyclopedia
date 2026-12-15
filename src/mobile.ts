import { TECH_SKILLS as FULL_CATALOG } from './index.js';
import type { TechSkillDef, TechSkillKind } from './types.js';

export interface TechPitfall {
  readonly title: string;
  readonly detail: string;
}

export interface TechInterviewAngle {
  readonly prompt: string;
  readonly notes: string;
}

export interface TechCheatSheetItem {
  readonly term: string;
  readonly meaning: string;
}

export interface TechUsageExample {
  readonly title: string;
  readonly lang?: string;
  readonly code?: string;
  readonly note?: string;
}

export interface TechSkill {
  readonly id: string;
  readonly name: string;
  readonly lexiconName?: string;
  readonly category: string;
  readonly categoryId: string;
  readonly kind: 'language' | 'framework' | 'database' | 'tool' | 'concept' | 'cloud';
  readonly aliases?: readonly string[];
  readonly summary: string;
  readonly description: string;
  readonly whenToUse: readonly string[];
  readonly whenNot: readonly string[];
  readonly pitfalls: readonly TechPitfall[];
  readonly interviewAngles: readonly TechInterviewAngle[];
  readonly cheatSheet: readonly TechCheatSheetItem[];
  readonly usageExamples?: readonly TechUsageExample[];
  readonly productionChecklist?: readonly string[];
  readonly docsUrl?: string;
  readonly relatedIds: readonly string[];
}

export interface TechCategory {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly iconName: string;
}

const systemDesignCategory: TechCategory = {
  id: 'concept',
  title: 'System Design',
  summary: 'Distributed consensus, scalability, concurrency, and fundamentals.',
  iconName: 'map',
};

export const TECH_CATEGORIES: readonly TechCategory[] = [
  { id: 'all', title: 'All', summary: `Explore all ${FULL_CATALOG.length} production engineering skills across the stack.`, iconName: 'cpu' },
  { id: 'language', title: 'Languages', summary: 'Core programming languages, runtimes, and type systems.', iconName: 'code' },
  { id: 'frontend', title: 'Frontend & Mobile', summary: 'Web UI frameworks, native mobile clients, and client performance.', iconName: 'layers' },
  { id: 'backend', title: 'Backend & APIs', summary: 'Server frameworks, HTTP/RPC APIs, and distributed workflows.', iconName: 'zap' },
  { id: 'database', title: 'Databases', summary: 'Relational, document, graph, analytical, and in-memory stores.', iconName: 'target' },
  { id: 'data', title: 'Data Pipelines', summary: 'Streaming, lakehouses, transformation, and CDC architectures.', iconName: 'chart' },
  { id: 'cloud', title: 'Cloud & Edge', summary: 'Managed cloud platforms, serverless compute, and edge delivery.', iconName: 'compass' },
  { id: 'devops', title: 'DevOps & Observability', summary: 'Containers, GitOps CI/CD, IaC, metrics, and tracing.', iconName: 'compass' },
  { id: 'security', title: 'Security & Auth', summary: 'TLS/PKI, OAuth/JWT, secrets, web hardening, and zero-trust.', iconName: 'lock' },
  { id: 'ai-ml', title: 'AI & ML', summary: 'Deep learning frameworks, RAG systems, vector search, and LLMs.', iconName: 'sparkle' },
  { id: 'testing', title: 'Testing & QA', summary: 'Unit, integration, contract, and cross-browser E2E testing.', iconName: 'check' },
  systemDesignCategory,
];

const mobileCategoriesById = new Map(
  TECH_CATEGORIES.filter(({ id }) => id !== 'all').map((category) => [category.id, category]),
);
const categoryAliases = new Map([
  ['mobile', 'frontend'],
  ['api', 'backend'],
  ['observability', 'devops'],
  ['architecture', 'concept'],
]);

function toMobileKind(kind: TechSkillKind): TechSkill['kind'] {
  switch (kind) {
    case 'language':
    case 'framework':
    case 'database':
    case 'tool':
    case 'concept':
    case 'cloud':
      return kind;
    case 'library':
      return 'framework';
    case 'platform':
      return 'tool';
    case 'skill':
      return 'concept';
  }
}

function toMobileCategory({ categoryIds }: TechSkillDef): TechCategory {
  if (categoryIds[0] === 'concept') {
    for (const priority of ['security', 'observability']) {
      if (!categoryIds.includes(priority)) continue;
      const category = mobileCategoriesById.get(categoryAliases.get(priority) ?? priority);
      if (category) return category;
    }
  }
  for (const id of categoryIds) {
    const category = mobileCategoriesById.get(categoryAliases.get(id) ?? id);
    if (category) return category;
  }
  return systemDesignCategory;
}

function toMobileSkill(skill: TechSkillDef, validIds: ReadonlySet<string>): TechSkill {
  const category = toMobileCategory(skill);
  return {
    id: skill.id,
    name: skill.name,
    ...(skill.lexiconName ? { lexiconName: skill.lexiconName } : {}),
    category: category.title,
    categoryId: category.id,
    kind: toMobileKind(skill.kind),
    ...(skill.aliases?.length ? { aliases: [...skill.aliases] } : {}),
    summary: skill.summary,
    description: skill.description ?? skill.summary,
    whenToUse: [...(skill.whenToUse ?? [])],
    whenNot: [...(skill.whenNot ?? [])],
    pitfalls: (skill.pitfalls ?? []).map((p) => ({
      title: p.title,
      detail: p.detail ?? '',
    })),
    interviewAngles: (skill.interviewAngles ?? []).map((a) => ({
      prompt: a.prompt,
      notes: a.notes ?? '',
    })),
    cheatSheet: (skill.cheatSheet ?? []).map((c) => ({
      term: c.term,
      meaning: c.meaning,
    })),
    ...(skill.usageExamples?.length
      ? {
          usageExamples: skill.usageExamples.map((ex) => ({
            title: ex.title,
            ...(ex.lang ? { lang: ex.lang } : {}),
            ...(ex.code ? { code: ex.code } : {}),
            ...(ex.note ? { note: ex.note } : {}),
          })),
        }
      : {}),
    ...(skill.productionChecklist?.length
      ? { productionChecklist: [...skill.productionChecklist] }
      : {}),
    ...(skill.docsUrl ? { docsUrl: skill.docsUrl } : {}),
    relatedIds: (skill.related ?? [])
      .map((rel) => rel.toId)
      .filter((id) => validIds.has(id) && id !== skill.id),
  };
}

const VALID_SKILL_IDS = new Set(FULL_CATALOG.map((skill) => skill.id));

export const TECH_SKILLS: readonly TechSkill[] = FULL_CATALOG.map((skill) =>
  toMobileSkill(skill, VALID_SKILL_IDS),
);
