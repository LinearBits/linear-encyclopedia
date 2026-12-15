import { SKILL_COURSE_BRIDGES } from './courses.js';
import type {
  LatencyTier,
  LearningCurveTier,
  MaturityTier,
  OpsComplexityTier,
  TechSkillDef,
  TechSkillIncidentPlaybook,
  TechSkillScaleProfile,
} from './types.js';

const SCALE_OVERRIDES: Readonly<Record<string, Partial<TechSkillScaleProfile>>> = {
  // Languages & Runtimes
  c: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'steep', maturity: 'foundational' },
  cpp: { latencyTier: 'sub-ms', opsComplexity: 'moderate', learningCurve: 'steep', maturity: 'foundational' },
  rust: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'steep', maturity: 'mainstream' },
  zig: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'steep', maturity: 'emerging' },
  go: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  java: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'foundational' },
  kotlin: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  typescript: { latencyTier: 'compile-time', opsComplexity: 'low', learningCurve: 'moderate', maturity: 'mainstream' },
  javascript: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  python: { latencyTier: 'tens-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  nodejs: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  bun: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'emerging' },
  wasm: { latencyTier: 'sub-ms', opsComplexity: 'moderate', learningCurve: 'steep', maturity: 'mainstream' },
  elixir: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  scala: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'steep', maturity: 'mainstream' },

  // Databases & Caches
  redis: { latencyTier: 'sub-ms', opsComplexity: 'moderate', learningCurve: 'gentle', maturity: 'foundational' },
  valkey: { latencyTier: 'sub-ms', opsComplexity: 'moderate', learningCurve: 'gentle', maturity: 'mainstream' },
  memcached: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  sqlite: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  duckdb: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  postgresql: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'foundational' },
  mysql: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'foundational' },
  cockroachdb: { latencyTier: 'tens-ms', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'mainstream' },
  cassandra: { latencyTier: 'low-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'foundational' },
  dynamodb: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'moderate', maturity: 'mainstream' },
  mongodb: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'gentle', maturity: 'mainstream' },
  clickhouse: { latencyTier: 'tens-ms', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'mainstream' },
  snowflake: { latencyTier: 'batch-seconds', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  bigquery: { latencyTier: 'batch-seconds', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  elasticsearch: { latencyTier: 'tens-ms', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'mainstream' },
  neo4j: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  'vector-databases': { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },

  // Data & Streaming
  kafka: { latencyTier: 'low-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'foundational' },
  rabbitmq: { latencyTier: 'low-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'foundational' },
  nats: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  flink: { latencyTier: 'low-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'mainstream' },
  spark: { latencyTier: 'batch-seconds', opsComplexity: 'high', learningCurve: 'steep', maturity: 'foundational' },
  iceberg: { latencyTier: 'batch-seconds', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  parquet: { latencyTier: 'batch-seconds', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  dbt: { latencyTier: 'batch-seconds', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  airflow: { latencyTier: 'batch-seconds', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'mainstream' },
  cdc: { latencyTier: 'low-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'mainstream' },
  temporal: { latencyTier: 'tens-ms', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'mainstream' },

  // Cloud, Infra, Proxies & Security
  kubernetes: { latencyTier: 'low-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'mainstream' },
  docker: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  envoy: { latencyTier: 'sub-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'mainstream' },
  nginx: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'foundational' },
  ebpf: { latencyTier: 'sub-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'mainstream' },
  cloudflare: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  lambda: { latencyTier: 'tens-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  terraform: { latencyTier: 'compile-time', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  argocd: { latencyTier: 'batch-seconds', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  opentelemetry: { latencyTier: 'sub-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  prometheus: { latencyTier: 'tens-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'foundational' },
  'open-policy-agent': { latencyTier: 'sub-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  'passkeys-webauthn': { latencyTier: 'tens-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  k6: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },

  // AI / ML
  vllm: { latencyTier: 'tens-ms', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'emerging' },
  ray: { latencyTier: 'tens-ms', opsComplexity: 'high', learningCurve: 'moderate', maturity: 'mainstream' },
  pytorch: { latencyTier: 'tens-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'mainstream' },
  llms: { latencyTier: 'batch-seconds', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'emerging' },
  rag: { latencyTier: 'tens-ms', opsComplexity: 'moderate', learningCurve: 'moderate', maturity: 'emerging' },
  pydantic: { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },

  // Frontend, Mobile & ORM
  'drizzle-orm': { latencyTier: 'sub-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  prisma: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  expo: { latencyTier: 'low-ms', opsComplexity: 'low', learningCurve: 'gentle', maturity: 'mainstream' },
  crdts: { latencyTier: 'sub-ms', opsComplexity: 'high', learningCurve: 'steep', maturity: 'emerging' },
};

const CURATED_PLAYBOOKS: Readonly<Record<string, readonly TechSkillIncidentPlaybook[]>> = {
  postgresql: [
    {
      symptom: 'API latency spikes and active connections hit max_connections (100% pool saturation).',
      rootCause: 'Idle-in-transaction sessions or an unindexed query holding row/table locks while new requests pile up without PgBouncer transaction pooling.',
      mitigation: 'Inspect pg_stat_activity for blocking PIDs and state = idle in transaction, terminate runaway blockers with pg_terminate_backend(), enforce statement_timeout + idle_in_transaction_session_timeout, and route traffic through PgBouncer.',
    },
    {
      symptom: 'Transaction ID wraparound warning or bloated table scan degradation.',
      rootCause: 'Long-running transactions, orphaned replication slots, or under-provisioned autovacuum workers preventing dead-tuple reclamation and XID freezing.',
      mitigation: 'Drop or advance inactive replication slots, cancel multi-hour stale transactions, lower autovacuum_vacuum_scale_factor on hot tables, and run targeted VACUUM (FREEZE, ANALYZE).',
    },
  ],
  redis: [
    {
      symptom: 'Sudden p99 command latency jump across all tenants despite <30% host CPU average.',
      rootCause: 'Single command thread blocked by KEYS *, massive collection DEL, slow Lua script, or RDB fork copy-on-write page faults.',
      mitigation: 'Check SLOWLOG GET 20 and INFO commandstats, replace DEL with UNLINK, disableKEYS via ACL, add random TTL jitter, and verify maxmemory stays <=65% of host RAM.',
    },
    {
      symptom: 'Backing database CPU spikes to 100% immediately after cache TTL expiry.',
      rootCause: 'Synchronized hot-key expiry triggered a thundering-herd cache stampede across hundreds of app pods.',
      mitigation: 'Deploy singleflight / mutex coalescing on cache misses, serve stale-while-revalidate values briefly, and jitter all TTLs by +/-15%.',
    },
  ],
  kafka: [
    {
      symptom: 'Consumer lag grows monotonically while consumer pods repeatedly enter rebalance storms.',
      rootCause: 'Downstream processing exceeded max.poll.interval.ms, causing the coordinator to evict the consumer and replay uncommitted offsets.',
      mitigation: 'Lower max.poll.records, bound per-message downstream HTTP/DB timeouts, enable CooperativeStickyAssignor, and pause/resume partitions during backpressure.',
    },
    {
      symptom: 'Single broker disk and CPU hit 95% while sibling brokers sit nearly idle.',
      rootCause: 'Hot partition key (e.g., tenant_id = default or null key skew) routing disproportionate volume to one partition leader.',
      mitigation: 'Audit partition key cardinality, add salted sub-keys for whale tenants where ordering allows, and trigger partition reassignment across brokers.',
    },
  ],
  kubernetes: [
    {
      symptom: 'Pods cycle in CrashLoopBackOff or intermittent 502 errors appear during every rolling deployment.',
      rootCause: 'Aggressive livenessProbe killing slow-starting/GC-paused pods, or missing preStop sleep causing pods to close sockets before Endpoints propagate.',
      mitigation: 'Separate startupProbe from livenessProbe, strip downstream DB checks out of livenessProbe, and add a preStop lifecycle hook with graceful SIGTERM drain.',
    },
    {
      symptom: 'Critical service pods OOMKilled unexpectedly under traffic bursts.',
      rootCause: 'Container memory limit set equal to JVM/Node/Go heap without leaving 25-30% headroom for off-heap buffers, page cache, and runtime overhead.',
      mitigation: 'Set GOMEMLIMIT / MaxRAMPercentage (~70-75% of cgroup memory limit), raise pod memory limits, and configure PodDisruptionBudgets + HPA scale-out.',
    },
  ],
};

function defaultLatency(skill: TechSkillDef): LatencyTier {
  const cats = new Set(skill.categoryIds);
  if (skill.id === 'git' || skill.id === 'vite' || skill.id === 'webpack' || skill.id === 'ci-cd' || skill.id === 'github-actions' || skill.id === 'jenkins') {
    return 'compile-time';
  }
  if (cats.has('testing') && skill.kind === 'tool') return 'compile-time';
  if (cats.has('data') && (skill.kind === 'tool' || skill.kind === 'platform')) return 'batch-seconds';
  if (skill.kind === 'language') return 'low-ms';
  if (skill.kind === 'database') return 'low-ms';
  if (cats.has('ai-ml')) return 'tens-ms';
  if (cats.has('cloud')) return 'tens-ms';
  return 'low-ms';
}

function defaultOpsComplexity(skill: TechSkillDef): OpsComplexityTier {
  const cats = new Set(skill.categoryIds);
  if (skill.kind === 'language' || skill.kind === 'library') return 'low';
  if (cats.has('distributed-systems') || cats.has('architecture')) return 'moderate';
  if (skill.kind === 'database' || (cats.has('devops') && skill.kind === 'platform')) return 'moderate';
  if (cats.has('cloud') && skill.kind === 'cloud') return 'moderate';
  return 'low';
}

function defaultLearningCurve(skill: TechSkillDef): LearningCurveTier {
  const cats = new Set(skill.categoryIds);
  if (cats.has('architecture') || cats.has('security') || cats.has('ai-ml')) return 'moderate';
  if (skill.kind === 'concept') return 'moderate';
  return 'gentle';
}

function defaultMaturity(skill: TechSkillDef): MaturityTier {
  const foundational = new Set([
    'sql', 'linux', 'git', 'bash', 'html', 'css', 'http-networking', 'tls-pki',
    'rest', 'big-o', 'concurrency', 'caching', 'system-design', 'distributed-systems',
  ]);
  if (foundational.has(skill.id)) return 'foundational';
  if (skill.categoryIds.includes('ai-ml') && (skill.id === 'langchain' || skill.id === 'huggingface' || skill.id === 'openai')) {
    return 'emerging';
  }
  return 'mainstream';
}

function cleanSentence(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, ' ');
  return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
}

function buildBestForWorkload(skill: TechSkillDef): string {
  const firstUse = skill.whenToUse?.[0]?.trim();
  if (firstUse && firstUse.length >= 18) {
    return firstUse.length > 130 ? `${firstUse.slice(0, 127).trimEnd()}…` : firstUse;
  }
  return skill.summary;
}

function buildIncidentPlaybooks(skill: TechSkillDef): readonly TechSkillIncidentPlaybook[] {
  const curated = CURATED_PLAYBOOKS[skill.id];
  if (curated && curated.length >= 2) return curated;

  const pitfalls = skill.pitfalls ?? [];
  const checklist = skill.productionChecklist ?? [];
  const playbooks: TechSkillIncidentPlaybook[] = [];

  for (let i = 0; i < Math.min(2, pitfalls.length); i += 1) {
    const p = pitfalls[i];
    const detail = p.detail?.trim() ?? '';
    const fixMatch = detail.split(/\bFix:\s*/i);
    const rawCause = fixMatch[0]?.trim() || p.title;
    const causePart = rawCause.length >= 20 ? rawCause : `${p.title} — ${rawCause}`;
    const rawFix =
      fixMatch[1]?.trim() ||
      checklist[i] ||
      checklist[0] ||
      `Apply ${skill.name} production guardrails and verify telemetry before traffic ramp.`;

    playbooks.push({
      symptom: `Production degradation or reliability alert triggered around: ${p.title.replace(/\.$/, '')}.`,
      rootCause: cleanSentence(causePart),
      mitigation: cleanSentence(rawFix.charAt(0).toUpperCase() + rawFix.slice(1)),
    });
  }

  return playbooks;
}

export function enrichOperationalSkill(skill: TechSkillDef): TechSkillDef {
  const override = SCALE_OVERRIDES[skill.id] ?? {};
  const scaleProfile: TechSkillScaleProfile = skill.scaleProfile ?? {
    latencyTier: override.latencyTier ?? defaultLatency(skill),
    opsComplexity: override.opsComplexity ?? defaultOpsComplexity(skill),
    learningCurve: override.learningCurve ?? defaultLearningCurve(skill),
    maturity: override.maturity ?? defaultMaturity(skill),
    bestForWorkload: override.bestForWorkload ?? buildBestForWorkload(skill),
  };

  const incidentPlaybooks =
    skill.incidentPlaybooks && skill.incidentPlaybooks.length >= 2
      ? skill.incidentPlaybooks
      : buildIncidentPlaybooks(skill);

  const courseLinks = skill.courseLinks ?? SKILL_COURSE_BRIDGES[skill.id] ?? [];

  return {
    ...skill,
    scaleProfile,
    incidentPlaybooks,
    ...(courseLinks.length > 0 ? { courseLinks } : {}),
  };
}
