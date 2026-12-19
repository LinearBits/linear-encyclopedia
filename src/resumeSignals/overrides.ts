import type { TechSkillResumeSignals } from '../types.js';

export const RESUME_SIGNAL_OVERRIDES: Readonly<
  Record<string, Partial<TechSkillResumeSignals>>
> = {
  typescript: {
    typicalRoles: ['Frontend Engineer', 'Full-Stack Engineer', 'Backend Engineer'],
    strongBulletPatterns: [
      'Migrated 120k-LOC JS monorepo to strict TypeScript with discriminated unions and runtime Zod boundaries, cutting runtime TypeError bugs by 62%.',
      'Built shared generic API client types and project-reference incremental builds, slashing CI typecheck time from 4m 10s to 48s.',
    ],
    weakBulletFlags: [
      'Saying "wrote TypeScript" without noting strictness (`strict`, `noUncheckedIndexedAccess`), boundary validation, or build/DX impact.',
      'Relying on `any` casts in shared library code while claiming type safety.',
    ],
    verificationHints: [
      'Ask the difference between compile-time narrowing and runtime validation across network boundaries.',
      'Probe conditional/mapped types, discriminated unions, and `tsc` incremental build trade-offs.',
    ],
  },
  react: {
    typicalRoles: ['Frontend Engineer', 'Full-Stack Engineer', 'Product Engineer'],
    strongBulletPatterns: [
      'Eliminated jank on a 10k-row React workspace using memoized selectors, virtualization, and `useTransition`, lowering INP from 420ms to 78ms.',
      'Architected accessible compound UI primitives with zero redundant effect chains, cutting bundle size by 34% and regression bugs by 40%.',
    ],
    weakBulletFlags: [
      'Listing "React hooks" generically without describing state ownership, rendering performance, or data-fetching strategy.',
      'Heavy `useEffect` orchestration used as derived-state glue.',
    ],
    verificationHints: [
      'Probe reconciliation keys, stale closures, effect cleanup, and when memoization actually hurts.',
      'Ask how they debug a slow render (Profiler flamegraphs, state colocation, server vs client boundaries).',
    ],
  },
  postgresql: {
    typicalRoles: ['Backend Engineer', 'Data Engineer', 'Platform Engineer'],
    strongBulletPatterns: [
      'Optimized multi-tenant Postgres queries using covering B-tree/GIN indexes and `EXPLAIN (ANALYZE, BUFFERS)`, cutting p99 latency from 1.4s to 28ms.',
      'Executed zero-downtime schema migration on a 180M-row ledger using expand/contract and `CREATE INDEX CONCURRENTLY` with zero lock timeouts.',
    ],
    weakBulletFlags: [
      'Saying "built CRUD with PostgreSQL" with no mention of indexing, transactions, isolation, or query plans.',
      'Ignoring connection pooling (PgBouncer), lock queues, or MVCC bloat at scale.',
    ],
    verificationHints: [
      'Ask them to read a hypothetical Seq Scan vs Index Only Scan plan and explain buffer hits.',
      'Probe MVCC vacuuming, deadlocks, `SELECT ... FOR UPDATE SKIP LOCKED`, and expand/contract DDL safety.',
    ],
  },
  kubernetes: {
    typicalRoles: ['Platform / SRE Engineer', 'DevOps Engineer', 'Backend Engineer'],
    strongBulletPatterns: [
      'Right-sized HPA, CPU/memory requests, and PDBs across 45 EKS services, cutting compute spend 31% with zero SLO breaches during node drains.',
      'Built zero-downtime rollout pipeline with readiness/startup probes and canary gates, cutting failed deploy rollbacks from 14% to <1%.',
    ],
    weakBulletFlags: [
      'Writing "deployed Docker to Kubernetes" without mentioning probes, resource limits, RBAC, or incident recovery.',
      'Equating Helm templating with production operational mastery.',
    ],
    verificationHints: [
      'Ask what happens step-by-step during `CrashLoopBackOff`, `OOMKilled`, or a `SIGTERM` pod drain.',
      'Probe liveness vs readiness probe outages and CPU throttling from tight CFS limits.',
    ],
  },
  go: {
    typicalRoles: ['Backend Engineer', 'Platform / SRE Engineer', 'Distributed Systems Engineer'],
    strongBulletPatterns: [
      'Built a context-aware Go worker pool processing 40k events/sec with bounded channels and `errgroup`, cutting tail latency 48% and eliminating goroutine leaks.',
      'Profiled heap allocations via `pprof` on hot serialization paths, lowering GC CPU overhead from 22% to 4% under peak traffic.',
    ],
    weakBulletFlags: [
      'Mentioning "Go microservices" without concurrency ownership, cancellation (`context.Context`), or error-wrapping discipline.',
      'Over-using mutexes or unbuffered channels without explaining leak prevention.',
    ],
    verificationHints: [
      'Ask how every goroutine exits on cancellation/shutdown and how they detect leaks (`goleak`, `pprof`).',
      'Probe `-race`, interface nil-gotcha, slice backing-array aliasing, and channel vs mutex choice.',
    ],
  },
  python: {
    typicalRoles: ['Backend Engineer', 'Data Engineer', 'AI / ML Engineer'],
    strongBulletPatterns: [
      'Re-architected Python ingestion pipeline from GIL-bound threads to async I/O + batched multiprocessing, raising throughput 5.4x within the same memory cap.',
      'Added strict mypy typing, Pydantic v2 validation, and pytest fixtures across 180 endpoints, cutting contract bugs by 55%.',
    ],
    weakBulletFlags: [
      'Listing "Python scripting" with no concurrency model, packaging/typing rigor, or runtime profiling.',
      'Mixing blocking SDK calls inside `async def` event loops.',
    ],
    verificationHints: [
      'Ask when to pick `asyncio`, threads, or multiprocessing given the GIL and workload profile.',
      'Probe mutable default arguments, generator streaming memory bounds, and profiling tools.',
    ],
  },
  redis: {
    typicalRoles: ['Backend Engineer', 'Distributed Systems Engineer', 'Platform Engineer'],
    strongBulletPatterns: [
      'Prevented thundering-herd cache stampedes across 80k RPS using singleflight + jittered TTLs on Redis, cutting DB load 76% during peak spikes.',
      'Replaced naive `KEYS *` invalidations and unbounded sets with key-prefix TTLs and Lua-atomic token buckets, resolving recurring latency spikes.',
    ],
    weakBulletFlags: [
      'Saying "added Redis caching" without invalidation strategy, TTL policy, eviction mode, or failure fallback.',
      'Treating Redis as durable source of truth without persistence/failover reasoning.',
    ],
    verificationHints: [
      'Ask how they handle cache invalidation, hot keys, stampedes, and Redis outage fallback.',
      'Probe `allkeys-lru` vs `volatile-lru`, Lua atomicity, and single-threaded command blocking.',
    ],
  },
  kafka: {
    typicalRoles: ['Backend Engineer', 'Data Engineer', 'Distributed Systems Engineer'],
    strongBulletPatterns: [
      'Designed partitioned Kafka event bus (120k msg/s) with idempotent consumers, DLQ replay tooling, and lag SLO alerts, reducing duplicate-processing incidents to zero.',
      'Eliminated consumer rebalance storms by bounding poll batch sizes and decoupling heavy side effects, cutting consumer lag spikes by 88%.',
    ],
    weakBulletFlags: [
      'Saying "used Kafka for async jobs" without partition-key strategy, ordering guarantees, or idempotency.',
      'Confusing at-least-once delivery with end-to-end exactly-once semantics.',
    ],
    verificationHints: [
      'Ask how partition count caps parallelism and what breaks if a hot key hits one partition.',
      'Probe consumer offset commit timing, poison-pill messages, DLQs, and schema evolution.',
    ],
  },
  aws: {
    typicalRoles: ['Cloud / DevOps Engineer', 'Backend Engineer', 'Platform / SRE Engineer'],
    strongBulletPatterns: [
      'Hardened multi-AZ AWS architecture with least-privilege IAM roles, VPC endpoints, and KMS envelope encryption, passing SOC 2 Type II with zero critical findings.',
      'Cut monthly AWS spend 38% via S3 lifecycle tiering, Graviton migration, and NAT Gateway traffic optimization without impacting p99 latency.',
    ],
    weakBulletFlags: [
      'Listing 15 AWS acronyms without showing IAM boundary design, cost awareness, or failover architecture.',
      'Hardcoding static IAM access keys in production workloads.',
    ],
    verificationHints: [
      'Ask how they isolate blast radius across accounts/VPCs and rotate credentials without downtime.',
      'Probe multi-AZ vs multi-region recovery (RTO/RPO) and common cost traps (NAT, cross-AZ transfer).',
    ],
  },
  'system-design': {
    typicalRoles: ['Senior Engineer', 'Staff Engineer', 'Backend Engineer'],
    strongBulletPatterns: [
      'Led end-to-end design of multi-region webhook delivery platform handling 50k RPS with cellular isolation, backpressure queues, and 99.99% delivery SLA.',
      'Authored ADR comparing active-active vs primary-replica topology using explicit capacity math, saving $18k/mo while meeting a 30s RPO target.',
    ],
    weakBulletFlags: [
      'Dropping architecture buzzwords (microservices, Kafka, k8s) without QPS math, bottlenecks, or rejected alternatives.',
      'Skipping failure modes, data consistency boundaries, or migration strategy.',
    ],
    verificationHints: [
      'Ask them to estimate read/write QPS, storage growth, and the #1 bottleneck before picking components.',
      'Probe concrete trade-offs: consistency vs availability, hot shards, idempotency, and graceful degradation.',
    ],
  },
  llms: {
    typicalRoles: ['AI / ML Engineer', 'Applied AI Engineer', 'Full-Stack Engineer'],
    strongBulletPatterns: [
      'Shipped structured-output LLM extraction pipeline with golden evals, schema validation, and tiered model routing, cutting cost per doc 58% while raising accuracy from 82% to 94%.',
      'Hardened prompt-injection defenses, tool-call allowlists, and token/latency budgets across production agent workflows handling 200k daily requests.',
    ],
    weakBulletFlags: [
      'Saying "integrated OpenAI API" with no eval harness, hallucination checks, fallback routing, or latency/cost controls.',
      'Testing prompts only manually on happy-path examples.',
    ],
    verificationHints: [
      'Ask how they catch regressions when changing a prompt or model version (evals, deterministic checks).',
      'Probe streaming TTFT, retries/rate limits, prompt injection isolation, and cost/quality routing.',
    ],
  },
  terraform: {
    typicalRoles: ['DevOps / Cloud Engineer', 'Platform / SRE Engineer'],
    atsAliases: ['tf', 'Terraform HCL'],
    strongBulletPatterns: [
      'Modularized AWS/GCP Terraform stacks across 4 environments with locked S3/DynamoDB remote state and automated PR plan checks, eliminating manual drift incidents.',
      'Refactored monolithic state into bounded service stacks using `moved` blocks with zero resource destruction and 6x faster CI plans.',
    ],
    weakBulletFlags: [
      'Applying `terraform apply` from laptops or committing secrets/state files to git.',
      'Unpinned provider versions or single mega-state holding all environments.',
    ],
    verificationHints: [
      'Ask how they safely rename/split resources in live state (`moved`, `import`, state locking).',
      'Probe drift detection, secret handling (never plaintext tfvars/state), and blast-radius boundaries.',
    ],
  },
};
