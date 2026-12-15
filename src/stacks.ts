export interface StackLayer {
  readonly layer: string;
  readonly responsibility: string;
  readonly skillIds: readonly string[];
  readonly notes: string;
}

export interface ReferenceStack {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly targetSlo: string;
  readonly workloadProfile: string;
  readonly layers: readonly StackLayer[];
  readonly keyTradeoffs: readonly string[];
  readonly failureDrills: readonly string[];
  readonly skillIds: readonly string[];
}

function defineStack(spec: Omit<ReferenceStack, 'skillIds'>): ReferenceStack {
  const uniqueIds = [...new Set(spec.layers.flatMap((layer) => layer.skillIds))];
  return {
    ...spec,
    skillIds: uniqueIds,
  };
}

export const REFERENCE_STACKS: readonly ReferenceStack[] = [
  defineStack({
    id: 'high-throughput-event-streaming',
    title: 'High-Throughput Event Streaming & Real-Time Analytics',
    tagline: 'Ingest millions of events/sec with sub-second anomaly scoring, customer-facing OLAP, and open lakehouse retention.',
    targetSlo: '99.95% ingest availability · <500ms end-to-end streaming alert lag · <250ms p95 OLAP dashboard queries',
    workloadProfile: '50k–1M events/sec telemetry, ad-tech, IoT, or fintech activity streams with dual hot + cold analytical tiers.',
    layers: [
      {
        layer: 'Change Capture & Durable Log',
        responsibility: 'Transactional outbox CDC and partitioned immutable event backbone.',
        skillIds: ['cdc', 'kafka'],
        notes: 'Debezium streams OLTP outbox commits into partitioned Kafka topics with acks=all and min.insync.replicas=2.',
      },
      {
        layer: 'Stateful Stream Compute',
        responsibility: 'Event-time windowing, deduplication, enrichment joins, and fraud/anomaly triggers.',
        skillIds: ['flink'],
        notes: 'Flink maintains keyed RocksDB state with incremental S3 checkpoints and idleness-aware watermarks.',
      },
      {
        layer: 'Hot Serving OLAP & Cold Lakehouse',
        responsibility: 'Sub-second customer queries alongside low-cost petabyte historical storage.',
        skillIds: ['clickhouse', 'iceberg', 'parquet'],
        notes: 'ClickHouse serves hot 30–90 day interactive slices while Flink compacts full history into Zstd Parquet Iceberg tables.',
      },
      {
        layer: 'Platform Runtime & Telemetry',
        responsibility: 'Operator-driven scheduling, lag alerting, and trace correlation.',
        skillIds: ['kubernetes', 'opentelemetry', 'prometheus'],
        notes: 'Alert on consumer-group lag seconds, Flink checkpoint alignment duration, and ClickHouse part merge backlog.',
      },
    ],
    keyTradeoffs: [
      'Dual ClickHouse + Iceberg sinks trade slightly higher pipeline complexity for 10x lower hot-dashboard cost than running cloud warehouses 24/7.',
      'Requires strict schema registry evolution (additive fields) so upstream deploys never poison stateful Flink consumers.',
    ],
    failureDrills: [
      'Pause ClickHouse sink for 20 minutes and verify Kafka retention + Flink backpressure absorb the surge without dropping events.',
      'Kill a stateful Flink TaskManager mid-window and confirm automatic RocksDB checkpoint restore produces zero duplicate aggregates.',
    ],
  }),
  defineStack({
    id: 'multi-tenant-b2b-saas',
    title: 'Multi-Tenant B2B SaaS Platform',
    tagline: 'End-to-end type-safe full-stack architecture with tenant isolation, phishing-resistant auth, and durable background workflows.',
    targetSlo: '99.95% API availability · <120ms p95 read latency · Zero cross-tenant data leakage',
    workloadProfile: 'Interactive collaborative web SaaS with enterprise SSO/passkeys, RBAC, webhooks, and billing workflows.',
    layers: [
      {
        layer: 'Web Client & Server Rendering',
        responsibility: 'Streaming UI, optimistic client cache, and runtime form/payload validation.',
        skillIds: ['typescript', 'react', 'nextjs', 'tanstack-query', 'zod'],
        notes: 'Server Components render initial data close to the DB while TanStack Query manages client mutations and cache invalidation.',
      },
      {
        layer: 'Identity, Access & Abuse Protection',
        responsibility: 'Passkey + OIDC SSO login, tenant-scoped tokens, and per-tenant quota enforcement.',
        skillIds: ['passkeys-webauthn', 'auth-oauth', 'jwt', 'rate-limiting'],
        notes: 'Enforce tenant_id inside every session context and apply Valkey-backed sliding-window quotas per org.',
      },
      {
        layer: 'API, ORM & Transactional Persistence',
        responsibility: 'Zero-codegen SQL queries, row-level tenant boundaries, and look-aside hot caching.',
        skillIds: ['nodejs', 'drizzle-orm', 'postgresql', 'valkey'],
        notes: 'Composite (tenant_id, id) indexes + PostgreSQL RLS guard against cross-tenant leaks; PgBouncer pools connections.',
      },
      {
        layer: 'Durable Workflows & Observability',
        responsibility: 'Multi-step onboarding, Stripe/webhook retries, and tenant-tagged distributed traces.',
        skillIds: ['temporal', 'opentelemetry'],
        notes: 'Temporal handles multi-day trial/billing sagas deterministically; every trace span carries tenant.id.',
      },
    ],
    keyTradeoffs: [
      'Shared-table multi-tenancy (`tenant_id` column + RLS) maximizes operational density and migration speed compared to database-per-tenant.',
      'Pairs stateless Node.js APIs with Temporal workers so HTTP pods remain trivially horizontally scalable.',
    ],
    failureDrills: [
      'Simulate a noisy-neighbor tenant bursting 50x API traffic and verify per-tenant Valkey rate limiters shed only that tenant with 429 + Retry-After.',
      'Run automated cross-tenant integration tests verifying User A can never read or mutate Org B resources.',
    ],
  }),
  defineStack({
    id: 'production-rag-llm-inference',
    title: 'Production Hybrid RAG & High-Throughput LLM Inference',
    tagline: 'Citation-grounded enterprise AI combining hybrid lexical+vector retrieval, vLLM GPU serving, and strict schema validation.',
    targetSlo: '<800ms p95 Time-To-First-Token · <35ms/token decode ITL · >=95% golden-eval citation faithfulness',
    workloadProfile: 'Enterprise copilot, support triage, and document Q&A serving thousands of concurrent streaming sessions.',
    layers: [
      {
        layer: 'API Gateway & Guardrail Contracts',
        responsibility: 'Async token streaming, input/output schema validation, and token-budget rate limiting.',
        skillIds: ['python', 'fastapi', 'pydantic', 'rate-limiting'],
        notes: 'Pydantic v2 schemas drive constrained JSON decoding and validate every tool call before execution.',
      },
      {
        layer: 'Hybrid Retrieval & Reranking',
        responsibility: 'ACL-filtered BM25 + dense vector recall fused via Reciprocal Rank Fusion and cross-encoder reranking.',
        skillIds: ['rag', 'vector-databases', 'postgresql', 'elasticsearch'],
        notes: 'Pre-filter document chunks by user ACL entitlements before similarity scoring so unauthorized chunks never enter prompts.',
      },
      {
        layer: 'GPU Model Serving & Batch Embedding',
        responsibility: 'Continuous-batched LLM generation and distributed document ingestion/embedding.',
        skillIds: ['vllm', 'ray', 'pytorch'],
        notes: 'vLLM serves quantized models with Automatic Prefix Caching and chunked prefill; Ray Data embeds document corpora.',
      },
      {
        layer: 'Semantic Caching & LLM Telemetry',
        responsibility: 'Exact/prefix caching, token cost accounting, and offline/online eval tracing.',
        skillIds: ['valkey', 'opentelemetry'],
        notes: 'Record prompt version, retrieved chunk IDs, TTFT, ITL, and token counts on OpenTelemetry spans.',
      },
    ],
    keyTradeoffs: [
      'Hybrid BM25 + vector retrieval + cross-encoder reranking adds ~40ms of retrieval latency in exchange for dramatically fewer SKU/acronym hallucinations.',
      'Self-hosted vLLM cuts unit token cost 3–5x at steady utilization, whereas bursty low-volume workloads should route to managed APIs.',
    ],
    failureDrills: [
      'Inject prompt-injection payloads inside retrieved documents and verify tool-call authorization and output validators block exfiltration.',
      'Flood long 16k-token prompts concurrently and verify chunked prefill keeps interactive chat ITL under SLO.',
    ],
  }),
  defineStack({
    id: 'edge-first-global-web',
    title: 'Edge-First Global Web Application',
    tagline: 'Sub-50ms worldwide TTFB combining V8 isolates, WASM compute kernels, smart origin placement, and hardened HTTP caching.',
    targetSlo: '<50ms global edge TTFB · <1.8s p75 mobile LCP · <150ms p75 INP',
    workloadProfile: 'Global e-commerce storefronts, media publishing, developer docs, and real-time collaborative edge gateways.',
    layers: [
      {
        layer: 'Global Edge Network & Compute',
        responsibility: 'Anycast TLS 1.3 termination, WAF/DDoS filtering, V8 isolates, and WASM sandboxes.',
        skillIds: ['cloudflare', 'wasm', 'tls-pki', 'http-networking'],
        notes: 'Verify JWTs, rewrite A/B routes, and serve stale-while-revalidate assets at 300+ edge locations.',
      },
      {
        layer: 'Frontend Performance & Hydration',
        responsibility: 'Minimal main-thread blocking, priority resource hints, and resilient client state.',
        skillIds: ['typescript', 'react', 'tanstack-query', 'web-performance'],
        notes: 'Prioritize hero LCP assets (`fetchpriority="high"`), split interactive islands, and track field RUM Core Web Vitals.',
      },
      {
        layer: 'Edge State & Origin Persistence',
        responsibility: 'Read-replicated SQLite/D1 + Durable Objects coordination backed by transactional PostgreSQL.',
        skillIds: ['sqlite', 'drizzle-orm', 'postgresql'],
        notes: 'Keep sequential multi-query transactions co-located with the database via Smart Placement rather than chatty cross-ocean edge hops.',
      },
      {
        layer: 'Browser & Origin Security',
        responsibility: 'Strict CSP, Authenticated Origin Pulls, and zero shared caching of private responses.',
        skillIds: ['web-security', 'rate-limiting'],
        notes: 'Enforce `Cache-Control: private, no-store` on personalized routes and lock origin IPs exclusively to edge mTLS.',
      },
    ],
    keyTradeoffs: [
      'Running compute at the edge helps only when data or cache lives at the edge too—chatty 5-query SQL waterfalls to us-east-1 must run near us-east-1.',
    ],
    failureDrills: [
      'Audit CDN cache keys with authenticated session cookies present to prove zero cross-user response bleed.',
      'Simulate origin outage and verify edge serves `stale-if-error` catalog pages cleanly while checkout degrades gracefully.',
    ],
  }),
  defineStack({
    id: 'low-latency-trading-ledger',
    title: 'Deterministic Low-Latency Financial Ledger & Core Engine',
    tagline: 'Double-entry accounting, idempotent command sagas, zero-GC hot paths, and Raft-replicated serializable persistence.',
    targetSlo: '99.99% availability · Zero RPO (zero lost committed transactions) · Deterministic double-entry invariants',
    workloadProfile: 'Payment clearing, wallet balances, order matching, and regulated treasury ledgers.',
    layers: [
      {
        layer: 'Deterministic Core Engine & RPC',
        responsibility: 'Memory-safe hot matching/validation and strongly typed internal binary RPC.',
        skillIds: ['rust', 'go', 'grpc'],
        notes: 'Rust handles latency-critical matching/ledger math with integer minor units (never IEEE-754 floats); Go powers control APIs.',
      },
      {
        layer: 'Serializable Distributed Ledger Store',
        responsibility: 'Append-only immutable journal entries under Raft consensus and SERIALIZABLE isolation.',
        skillIds: ['cockroachdb', 'postgresql', 'consensus-raft'],
        notes: 'Enforce `SUM(debits) == SUM(credits)` per journal batch, idempotency keys, and fencing tokens.',
      },
      {
        layer: 'Saga Orchestration & Internal Messaging',
        responsibility: 'Compensating settlement workflows and low-latency internal event distribution.',
        skillIds: ['temporal', 'nats'],
        notes: 'Temporal coordinates external rail calls (ACH/card networks) with deterministic retries and reconciliation activities.',
      },
      {
        layer: 'Auditability & Golden Signals',
        responsibility: 'Cryptographic secrets hygiene, continuous reconciliation metrics, and tail-latency alerts.',
        skillIds: ['secrets-management', 'prometheus', 'grafana'],
        notes: 'Run continuous automated trial-balance reconciliation queries alerting immediately on any 1-cent discrepancy.',
      },
    ],
    keyTradeoffs: [
      'Strict SERIALIZABLE isolation and multi-AZ Raft quorums add a few milliseconds per commit in exchange for eliminating lost-update and split-brain balance corruption.',
    ],
    failureDrills: [
      'Replay identical settlement requests 100 times concurrently under chaos network drops to verify idempotency keys allow exactly one debit.',
      'Terminate the active Raft leaseholder AZ mid-transfer and confirm zero committed ledger drift.',
    ],
  }),
  defineStack({
    id: 'lakehouse-analytics-platform',
    title: 'Modern Open Lakehouse & governed ELT Platform',
    tagline: 'Store once in open Apache Iceberg + Parquet on object storage; query seamlessly from Spark, dbt, DuckDB, and Snowflake.',
    targetSlo: 'Freshness SLA <15m for core silver tables · Zero vendor storage lock-in · 100% CI-tested SQL contracts',
    workloadProfile: 'Company-wide data platform unifying product events, OLTP CDC replicas, ML feature tables, and executive BI.',
    layers: [
      {
        layer: 'Open Table & Physical File Layer',
        responsibility: 'ACID snapshots, schema evolution, hidden partitioning, and Zstd columnar storage.',
        skillIds: ['iceberg', 'parquet'],
        notes: 'All engines share one open Iceberg catalog over S3/GCS Parquet files—eliminating proprietary storage silos.',
      },
      {
        layer: 'Ingestion & Distributed Compute',
        responsibility: 'CDC replication, heavy historical backfills, and automated small-file compaction.',
        skillIds: ['cdc', 'spark', 'python'],
        notes: 'Scheduled Spark maintenance compacts small Parquet files, rewrites manifests, and expires old snapshots.',
      },
      {
        layer: 'Declarative ELT & Local/CI Execution',
        responsibility: 'Version-controlled modular SQL transformations, lineage DAGs, and data quality assertions.',
        skillIds: ['dbt', 'sql', 'duckdb'],
        notes: 'Run fast PR unit/contract tests locally and in GitHub Actions on DuckDB before touching cloud warehouse credits.',
      },
      {
        layer: 'Orchestration & Enterprise BI Serving',
        responsibility: 'Asset-aware scheduling, SLA alerting, and governed cross-department BI warehouses.',
        skillIds: ['airflow', 'snowflake'],
        notes: 'Idempotent partition-overwrite DAGs guarantee safe backfills without duplicate rows.',
      },
    ],
    keyTradeoffs: [
      'Standardizing on Iceberg + Parquet decouples storage permanently from query engines, requiring disciplined background compaction jobs.',
    ],
    failureDrills: [
      'Introduce an upstream column rename in staging CDC and verify dbt schema contract tests halt publication before corrupting executive dashboards.',
      'Restore a corrupted silver table instantaneously to its pre-incident snapshot using Iceberg time travel.',
    ],
  }),
  defineStack({
    id: 'zero-trust-cloud-mesh',
    title: 'Zero-Trust Cloud-Native Service Mesh & GitOps Platform',
    tagline: 'Cryptographic workload identity, mTLS everywhere, kernel-level eBPF visibility, and declarative Rego policy gates.',
    targetSlo: '100% East-West mTLS encryption · <15m automated cert rotation · Zero standing human cluster-admin credentials',
    workloadProfile: 'Regulated fintech, healthcare, and multi-team cloud platforms enforcing defense-in-depth across Kubernetes.',
    layers: [
      {
        layer: 'Immutable IaC & GitOps Delivery',
        responsibility: 'Declarative cloud provisioning and pull-based cluster reconciliation.',
        skillIds: ['terraform', 'kubernetes', 'argocd', 'ci-cd'],
        notes: 'All infrastructure and workload changes flow through signed Git commits reconciled continuously by Argo CD.',
      },
      {
        layer: 'L4/L7 Mesh Data Plane & Kernel Networking',
        responsibility: 'Short-lived SPIFFE mTLS, L7 traffic policy, and sidecarless/kernel packet enforcement.',
        skillIds: ['envoy', 'ebpf', 'tls-pki', 'zero-trust'],
        notes: 'Cilium eBPF handles high-speed CNI + L3/L4 identity policy while Envoy enforces L7 gRPC/HTTP authorization and circuit breaking.',
      },
      {
        layer: 'Policy-as-Code & Dynamic Secrets',
        responsibility: 'Admission guardrails, fine-grained ABAC authz, and envelope-encrypted ephemeral secrets.',
        skillIds: ['open-policy-agent', 'secrets-management'],
        notes: 'OPA Gatekeeper blocks privileged containers and untrusted images at admission; KMS/Vault rotates credentials automatically.',
      },
      {
        layer: 'Runtime Security & SRE Telemetry',
        responsibility: 'Syscall anomaly detection, distributed tracing, and SLO burn-rate alerting.',
        skillIds: ['opentelemetry', 'prometheus', 'sre'],
        notes: 'Correlate eBPF process/network events with OpenTelemetry trace IDs and OPA decision audit logs.',
      },
    ],
    keyTradeoffs: [
      'Strict default-deny NetworkPolicies, mTLS, and OPA admission gates raise platform complexity—mitigated via golden developer Helm/Kustomize templates.',
    ],
    failureDrills: [
      'Attempt lateral pod-to-pod curl from a compromised frontend namespace to an internal payments DB and verify both eBPF NetworkPolicy and mTLS reject the connection.',
      'Rotate intermediate workload CA certificates under live k6 load and verify zero dropped RPCs.',
    ],
  }),
  defineStack({
    id: 'mobile-first-offline-sync',
    title: 'Mobile-First Local-First Offline Sync Architecture',
    tagline: 'Zero-spinner 60fps mobile UX reading/writing embedded SQLite locally with deterministic CRDT delta convergence on reconnect.',
    targetSlo: '<16ms local read/write frame budget · 100% offline read/edit availability · Deterministic conflict convergence',
    workloadProfile: 'Field-service inspection apps, travel/productivity notes, POS terminals, and collaborative mobile tools.',
    layers: [
      {
        layer: 'Universal Mobile Client & OTA Delivery',
        responsibility: 'Cross-platform native UI, gesture animations, and fingerprint-guarded OTA hotfixes.',
        skillIds: ['expo', 'react-native', 'typescript'],
        notes: 'Expo CNG + runtime fingerprints prevent incompatible OTA JavaScript updates from reaching older native builds.',
      },
      {
        layer: 'Embedded Local Storage & Conflict Resolution',
        responsibility: 'Instantaneous local SQL queries and convergent offline mutation logs.',
        skillIds: ['sqlite', 'crdts'],
        notes: 'UI reads reactively from local WAL-mode SQLite; mutations record Hybrid Logical Clock CRDT deltas queued locally.',
      },
      {
        layer: 'Biometric Device Auth & Secure Keychain',
        responsibility: 'Passkey login and hardware-backed token/encryption-key storage.',
        skillIds: ['passkeys-webauthn', 'jwt'],
        notes: 'Persist session credentials exclusively inside Keychain / Keystore (`expo-secure-store`), never plain AsyncStorage.',
      },
      {
        layer: 'Delta Sync Relay & Authoritative Cloud Store',
        responsibility: 'Resumable WebSocket delta push/pull, ACL validation, and durable cloud storage.',
        skillIds: ['websocket', 'nodejs', 'postgresql'],
        notes: 'Clients exchange compact HLC cursors/state vectors over WebSocket on reconnect, applying idempotent delta batches.',
      },
    ],
    keyTradeoffs: [
      'Local-first sync delivers unbeatable 0ms perceived latency and subway/airplane reliability, but requires strict schema forward/backward compatibility across months-old mobile app versions.',
    ],
    failureDrills: [
      'Edit the same record concurrently on two offline devices in Airplane Mode, advance one device clock +2 hours, reconnect in both orders, and verify identical HLC-guarded convergence.',
      'Simulate flaky 3G packet loss with mid-batch disconnects and verify delta cursor resumption produces zero duplicate or lost edits.',
    ],
  }),
];

export function getStackById(id: string): ReferenceStack | undefined {
  return REFERENCE_STACKS.find((s) => s.id === id);
}

export function getStacksForSkill(skillId: string): readonly ReferenceStack[] {
  return REFERENCE_STACKS.filter((s) => s.skillIds.includes(skillId));
}
