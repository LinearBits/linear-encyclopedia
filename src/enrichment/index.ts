import type { TechSkillDef, TechSkillRelation, TechSkillUsageExample } from '../types.js';
import type { SkillEnrichmentPatch } from './types.js';
import { LANGUAGE_ENRICHMENTS } from './languages.js';
import { FRAMEWORK_ENRICHMENTS } from './frameworks.js';
import { DATA_CLOUD_ENRICHMENTS } from './dataCloud.js';
import { DEVOPS_CONCEPT_ENRICHMENTS } from './devopsConcepts.js';
import { EXPANDED_PART1_ENRICHMENTS } from './expandedPart1.js';
import { EXPANDED_PART2_ENRICHMENTS } from './expandedPart2.js';
import { LEGACY_EXAMPLE_NOTES } from './exampleNotes.js';

export const SKILL_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  ...LANGUAGE_ENRICHMENTS,
  ...FRAMEWORK_ENRICHMENTS,
  ...DATA_CLOUD_ENRICHMENTS,
  ...DEVOPS_CONCEPT_ENRICHMENTS,
  ...EXPANDED_PART1_ENRICHMENTS,
  ...EXPANDED_PART2_ENRICHMENTS,
};

const FRONTIER_BACKLINKS: Readonly<Record<string, readonly TechSkillRelation[]>> = {
  redis: [
    { toId: 'valkey', kind: 'alternative' },
    { toId: 'memcached', kind: 'alternative' },
  ],
  caching: [
    { toId: 'valkey', kind: 'related' },
    { toId: 'memcached', kind: 'related' },
  ],
  postgresql: [
    { toId: 'cockroachdb', kind: 'related' },
    { toId: 'drizzle-orm', kind: 'pairs_with' },
  ],
  'consensus-raft': [{ toId: 'cockroachdb', kind: 'related' }],
  linux: [{ toId: 'ebpf', kind: 'pairs_with' }],
  opentelemetry: [{ toId: 'ebpf', kind: 'pairs_with' }],
  rust: [
    { toId: 'wasm', kind: 'pairs_with' },
    { toId: 'zig', kind: 'alternative' },
  ],
  cloudflare: [{ toId: 'wasm', kind: 'pairs_with' }],
  nginx: [{ toId: 'envoy', kind: 'alternative' }],
  'load-balancing': [{ toId: 'envoy', kind: 'related' }],
  kafka: [
    { toId: 'nats', kind: 'alternative' },
    { toId: 'flink', kind: 'pairs_with' },
  ],
  rabbitmq: [{ toId: 'nats', kind: 'alternative' }],
  prisma: [{ toId: 'drizzle-orm', kind: 'alternative' }],
  fastapi: [{ toId: 'pydantic', kind: 'depends_on' }],
  zod: [{ toId: 'pydantic', kind: 'alternative' }],
  llms: [{ toId: 'vllm', kind: 'pairs_with' }],
  rag: [{ toId: 'vllm', kind: 'pairs_with' }],
  pytorch: [{ toId: 'ray', kind: 'pairs_with' }],
  spark: [
    { toId: 'ray', kind: 'alternative' },
    { toId: 'flink', kind: 'alternative' },
    { toId: 'parquet', kind: 'pairs_with' },
  ],
  'auth-oauth': [{ toId: 'passkeys-webauthn', kind: 'pairs_with' }],
  jwt: [{ toId: 'passkeys-webauthn', kind: 'pairs_with' }],
  nodejs: [{ toId: 'bun', kind: 'alternative' }],
  c: [{ toId: 'zig', kind: 'alternative' }],
  'zero-trust': [{ toId: 'open-policy-agent', kind: 'pairs_with' }],
  kubernetes: [{ toId: 'open-policy-agent', kind: 'pairs_with' }],
  grafana: [{ toId: 'k6', kind: 'pairs_with' }],
  playwright: [{ toId: 'k6', kind: 'related' }],
  'react-native': [{ toId: 'expo', kind: 'pairs_with' }],
  iceberg: [{ toId: 'parquet', kind: 'depends_on' }],
  duckdb: [{ toId: 'parquet', kind: 'pairs_with' }],
  sqlite: [{ toId: 'crdts', kind: 'pairs_with' }],
  'distributed-systems': [{ toId: 'crdts', kind: 'related' }],
};

function dedupeStrings(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

function dedupeBy<T>(items: readonly T[], keyOf: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = keyOf(item).trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function normalizeExample(skillId: string, example: TechSkillUsageExample): TechSkillUsageExample | null {
  const code = example.code?.trim();
  if (!code) return null;
  const title = example.title.trim();
  const lang = (example.lang ?? '').trim().toLowerCase();
  const note = example.note?.trim() || LEGACY_EXAMPLE_NOTES[`${skillId}::${title}`];
  return {
    title,
    ...(lang ? { lang } : {}),
    code: example.code!,
    ...(note ? { note } : {}),
  };
}

export function applySkillEnrichment(skill: TechSkillDef): TechSkillDef {
  const patch = SKILL_ENRICHMENTS[skill.id];
  const backlinks = FRONTIER_BACKLINKS[skill.id] ?? [];
  const baseExamples = (skill.usageExamples ?? [])
    .map((ex) => normalizeExample(skill.id, ex))
    .filter((ex): ex is TechSkillUsageExample => ex !== null);

  if (!patch) {
    return {
      ...skill,
      lexiconName: skill.lexiconName || skill.name,
      usageExamples: baseExamples,
      related: dedupeBy([...(skill.related ?? []), ...backlinks], (rel) => rel.toId),
    };
  }

  const extraExamples = (patch.usageExamplesExtra ?? [])
    .map((ex) => normalizeExample(skill.id, ex))
    .filter((ex): ex is TechSkillUsageExample => ex !== null);

  return {
    ...skill,
    lexiconName: patch.lexiconName ?? skill.lexiconName ?? skill.name,
    categoryIds: dedupeStrings([...skill.categoryIds, ...(patch.categoryIdsExtra ?? [])]),
    aliases: dedupeStrings([...(skill.aliases ?? []), ...(patch.aliasesExtra ?? [])]),
    whenToUse: dedupeStrings([...(skill.whenToUse ?? []), ...(patch.whenToUseExtra ?? [])]),
    whenNot: dedupeStrings([...(skill.whenNot ?? []), ...(patch.whenNotExtra ?? [])]),
    pitfalls: dedupeBy(
      [...(skill.pitfalls ?? []), ...(patch.pitfallsExtra ?? [])],
      (p) => p.title,
    ),
    reviewPoints: dedupeBy(
      [...(skill.reviewPoints ?? []), ...(patch.reviewPointsExtra ?? [])],
      (r) => r.point,
    ),
    cheatSheet: dedupeBy(
      [...(skill.cheatSheet ?? []), ...(patch.cheatSheetExtra ?? [])],
      (c) => c.term,
    ),
    interviewAngles: dedupeBy(
      [...(skill.interviewAngles ?? []), ...(patch.interviewAnglesExtra ?? [])],
      (a) => a.prompt,
    ),
    usageExamples: dedupeBy([...baseExamples, ...extraExamples], (ex) => ex.title),
    productionChecklist: dedupeStrings([
      ...(skill.productionChecklist ?? []),
      ...patch.productionChecklist,
    ]),
    docsUrl: patch.docsUrl ?? skill.docsUrl,
    related: dedupeBy(
      [...(skill.related ?? []), ...(patch.relatedExtra ?? []), ...backlinks],
      (rel) => rel.toId,
    ),
    icon: patch.icon ?? skill.icon ?? 'Layers',
  };
}
