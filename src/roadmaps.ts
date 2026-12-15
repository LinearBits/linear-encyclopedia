export interface RoadmapStage {
  readonly id: string;
  readonly title: string;
  readonly outcome: string;
  readonly milestoneCheck: string;
  readonly skillIds: readonly string[];
}

export interface CareerRoadmap {
  readonly id: string;
  readonly title: string;
  readonly roleSummary: string;
  readonly estimatedMonths: string;
  readonly stages: readonly RoadmapStage[];
  readonly capstoneScenario: string;
  readonly skillIds: readonly string[];
}

function defineRoadmap(spec: Omit<CareerRoadmap, 'skillIds'>): CareerRoadmap {
  const uniqueIds = [...new Set(spec.stages.flatMap((s) => s.skillIds))];
  return {
    ...spec,
    skillIds: uniqueIds,
  };
}

export const CAREER_ROADMAPS: readonly CareerRoadmap[] = [
  defineRoadmap({
    id: 'backend-distributed-systems',
    title: 'Backend & Distributed Systems Engineer',
    roleSummary:
      'Design, build, and operate high-throughput APIs, transactional databases, resilient asynchronous workflows, and multi-node distributed systems.',
    estimatedMonths: '6–9 months structured mastery',
    stages: [
      {
        id: 'foundation',
        title: 'Stage 1 · Language, OS & Network Foundations',
        outcome: 'Write memory-aware concurrent server code and debug raw TCP/HTTP/SQL interactions cleanly.',
        milestoneCheck: 'Build an HTTP/JSON service from scratch with graceful shutdown, structured timeouts, and parameterized SQL.',
        skillIds: ['go', 'linux', 'http-networking', 'sql', 'git', 'big-o'],
      },
      {
        id: 'production-apis',
        title: 'Stage 2 · Production APIs, Storage & Caching',
        outcome: 'Model normalized schemas, tune indexes/MVCC, enforce API contracts, and eliminate cache stampedes.',
        milestoneCheck: 'Achieve <50ms p95 under k6 load with PostgreSQL + PgBouncer, Valkey singleflight caching, and OpenAPI validation.',
        skillIds: ['postgresql', 'valkey', 'caching', 'openapi', 'grpc', 'rate-limiting'],
      },
      {
        id: 'async-resilience',
        title: 'Stage 3 · Event-Driven & Durable Workflows',
        outcome: 'Decouple services safely using transactional outboxes, idempotent consumers, and durable saga orchestration.',
        milestoneCheck: 'Implement an order-to-settlement pipeline surviving worker crashes with zero lost or double-charged events.',
        skillIds: ['concurrency', 'kafka', 'nats', 'cdc', 'temporal', 'opentelemetry'],
      },
      {
        id: 'staff-architecture',
        title: 'Stage 4 · Staff Distributed Architecture',
        outcome: 'Reason rigorously about consensus quorums, fencing tokens, multi-region partitioning, and tail-latency amplification.',
        milestoneCheck: 'Defend a multi-AZ/multi-region architecture ADR under node partitions, clock skew, and cascading retry storms.',
        skillIds: ['system-design', 'distributed-systems', 'consensus-raft', 'cockroachdb', 'load-balancing', 'microservices'],
      },
    ],
    capstoneScenario:
      'Architect a multi-region payment ledger processing 25,000 TPS with strict idempotency, zero-RPO Raft persistence, per-tenant token-bucket rate limits, and automated reconciliation.',
  }),
  defineRoadmap({
    id: 'frontend-web-platform',
    title: 'Frontend & Web Platform Engineer',
    roleSummary:
      'Master browser rendering mechanics, type-safe reactive architectures, Core Web Vitals performance, accessibility, and cross-platform mobile/edge delivery.',
    estimatedMonths: '5–8 months structured mastery',
    stages: [
      {
        id: 'foundation',
        title: 'Stage 1 · Semantic Web, CSS Layout & TypeScript',
        outcome: 'Author accessible semantic markup, intrinsic Grid/Flexbox layouts, and strict discriminated-union TypeScript.',
        milestoneCheck: 'Ship a zero-library keyboard-accessible interactive UI passing strict tsc and WCAG contrast/ARIA checks.',
        skillIds: ['html', 'css', 'javascript', 'typescript', 'http-networking'],
      },
      {
        id: 'modern-ui',
        title: 'Stage 2 · Component Architecture & Server State',
        outcome: 'Separate ephemeral UI state from async server cache with cancellation, optimistic updates, and schema validation.',
        milestoneCheck: 'Eliminate race conditions and stale flashes across complex filtered tables and multi-step forms.',
        skillIds: ['react', 'nextjs', 'tailwind', 'tanstack-query', 'zod', 'trpc'],
      },
      {
        id: 'quality-perf',
        title: 'Stage 3 · Core Web Vitals, Security & Build Tooling',
        outcome: 'Diagnose real-user LCP/INP/CLS bottlenecks, harden CSP/XSS/Passkey flows, and automate cross-browser E2E gates.',
        milestoneCheck: 'Hit green p75 mobile CWV (<2.5s LCP, <200ms INP, <0.1 CLS) verified by Vitest + Playwright CI pipelines.',
        skillIds: ['vite', 'web-performance', 'web-security', 'passkeys-webauthn', 'vitest', 'playwright'],
      },
      {
        id: 'platform-scale',
        title: 'Stage 4 · Edge Compute, WASM & Local-First Sync',
        outcome: 'Push heavy client workloads into Web Workers/WASM, deploy edge gateways, and share code across native mobile.',
        milestoneCheck: 'Deliver an offline-capable local-first workspace syncing seamlessly across web and Expo mobile clients.',
        skillIds: ['cloudflare', 'wasm', 'expo', 'react-native', 'crdts'],
      },
    ],
    capstoneScenario:
      'Build a real-time collaborative canvas & document studio running offline over IndexedDB/SQLite + CRDTs, accelerating heavy layout kernels in WASM inside a Web Worker.',
  }),
  defineRoadmap({
    id: 'cloud-infrastructure-sre',
    title: 'Cloud Infrastructure, DevOps & SRE',
    roleSummary:
      'Build immutable cloud foundations, GitOps Kubernetes platforms, eBPF/Envoy networking, and SLO-driven incident resilience.',
    estimatedMonths: '6–9 months structured mastery',
    stages: [
      {
        id: 'foundation',
        title: 'Stage 1 · Linux, Containers & Networking Internals',
        outcome: 'Inspect namespaces, cgroups, sockets, DNS, and TLS certificate chains directly from Linux primitives.',
        milestoneCheck: 'Build minimal non-root distroless OCI containers and debug broken mTLS/DNS/keep-alive hops with CLI tools.',
        skillIds: ['linux', 'bash', 'git', 'docker', 'http-networking', 'tls-pki'],
      },
      {
        id: 'declarative-cloud',
        title: 'Stage 2 · Cloud Foundations, IaC & CI/CD Pipelines',
        outcome: 'Provision repeatable cloud VPCs/IAM via remote-state Terraform and ship signed artifacts through fast CI.',
        milestoneCheck: 'Bootstrap a multi-AZ cloud environment from scratch using OIDC workload identity with zero static cloud keys.',
        skillIds: ['aws', 'terraform', 'ci-cd', 'github-actions', 'secrets-management'],
      },
      {
        id: 'kubernetes-gitops',
        title: 'Stage 3 · Kubernetes Orchestration, GitOps & L7 Mesh',
        outcome: 'Operate self-healing clusters with probes, PDBs, Argo CD reconciliation, Envoy gateways, and OPA admission policies.',
        milestoneCheck: 'Execute zero-downtime canary deployments under live k6 arrival-rate traffic while surviving node drains.',
        skillIds: ['kubernetes', 'helm', 'argocd', 'envoy', 'open-policy-agent', 'load-balancing'],
      },
      {
        id: 'sre-kernel',
        title: 'Stage 4 · Observability, eBPF & Reliability Engineering',
        outcome: 'Govern releases with error-budget burn-rate alerts, vendor-neutral OpenTelemetry pipelines, and kernel eBPF visibility.',
        milestoneCheck: 'Isolate a noisy-neighbor kernel/tail-latency regression in under 10 minutes using RED metrics, traces, and eBPF.',
        skillIds: ['observability', 'opentelemetry', 'prometheus', 'grafana', 'ebpf', 'sre', 'k6'],
      },
    ],
    capstoneScenario:
      'Design and chaos-test a multi-AZ GitOps Kubernetes platform with Envoy Gateway ingress, Cilium eBPF policies, OPA admission guardrails, and multi-window SLO burn-rate paging.',
  }),
  defineRoadmap({
    id: 'data-streaming-engineering',
    title: 'Data & Streaming Platform Engineer',
    roleSummary:
      'Architect end-to-end CDC pipelines, stateful event-time streaming, open Apache Iceberg lakehouses, and sub-second OLAP engines.',
    estimatedMonths: '6–9 months structured mastery',
    stages: [
      {
        id: 'foundation',
        title: 'Stage 1 · Analytical SQL, Python & Columnar Storage',
        outcome: 'Write window-heavy analytical SQL, vectorized data pipelines, and optimally sorted/compressed Parquet datasets.',
        milestoneCheck: 'Crunch a 50M-row Parquet dataset locally in seconds using DuckDB + Python with predicate pushdown verified.',
        skillIds: ['sql', 'python', 'postgresql', 'parquet', 'duckdb'],
      },
      {
        id: 'elt-warehousing',
        title: 'Stage 2 · Governed ELT, Orchestration & Cloud Warehousing',
        outcome: 'Structure idempotent incremental transformations, schema contracts, and asset-driven orchestration DAGs.',
        milestoneCheck: 'Ship a production dbt + Airflow pipeline with automated schema tests, lineage docs, and safe backfill partitions.',
        skillIds: ['dbt', 'airflow', 'snowflake', 'bigquery'],
      },
      {
        id: 'streaming-cdc',
        title: 'Stage 3 · Change Data Capture & Stateful Stream Compute',
        outcome: 'Stream low-latency transactional changes through Kafka and stateful Flink event-time windows without data loss.',
        milestoneCheck: 'Maintain WAL-safe Debezium CDC into Kafka + Flink tumbling/session windows with RocksDB state TTL.',
        skillIds: ['cdc', 'kafka', 'flink', 'event-driven'],
      },
      {
        id: 'lakehouse-olap',
        title: 'Stage 4 · Open Lakehouse & Real-Time OLAP Serving',
        outcome: 'Unify batch and streaming over Apache Iceberg while serving sub-second customer-facing queries in ClickHouse.',
        milestoneCheck: 'Operate an automated Iceberg compaction + snapshot lifecycle alongside a high-QPS ClickHouse serving cluster.',
        skillIds: ['iceberg', 'spark', 'clickhouse', 'opentelemetry'],
      },
    ],
    capstoneScenario:
      'Replace a brittle nightly CSV batch pipeline with an end-to-end Debezium -> Kafka -> Flink -> Iceberg + ClickHouse lakehouse delivering <10s data freshness.',
  }),
  defineRoadmap({
    id: 'applied-ai-ml-systems',
    title: 'Applied AI & ML Systems Engineer',
    roleSummary:
      'Bridge ML modeling and production systems engineering: evaluation harnesses, hybrid RAG, GPU inference serving, and distributed compute.',
    estimatedMonths: '6–9 months structured mastery',
    stages: [
      {
        id: 'foundation',
        title: 'Stage 1 · Scientific Python, Classical ML & Typed Contracts',
        outcome: 'Build leak-free ML baselines, vectorized tensor pipelines, and strict Rust-backed Pydantic API schemas.',
        milestoneCheck: 'Deploy a reproducible baseline classifier + FastAPI endpoint with time-based validation splits and calibration metrics.',
        skillIds: ['python', 'numpy', 'pandas', 'scikit-learn', 'machine-learning', 'pydantic', 'fastapi'],
      },
      {
        id: 'deep-learning',
        title: 'Stage 2 · Deep Learning, Transformers & Foundation Models',
        outcome: 'Understand autograd, mixed-precision GPU execution, tokenization, KV-caches, and structured LLM decoding.',
        milestoneCheck: 'Fine-tune or adapt an open-weight transformer in PyTorch and build an automated golden-dataset eval suite.',
        skillIds: ['pytorch', 'huggingface', 'llms', 'nlp', 'openai'],
      },
      {
        id: 'production-rag',
        title: 'Stage 3 · Hybrid RAG, Vector Indexing & Guardrails',
        outcome: 'Combine ACL-aware lexical + vector search, reranking, and deterministic tool validation to eliminate ungrounded answers.',
        milestoneCheck: 'Ship a citation-verified Hybrid RAG service measuring Recall@K, faithfulness, and prompt-injection resistance.',
        skillIds: ['rag', 'vector-databases', 'postgresql', 'elasticsearch', 'valkey'],
      },
      {
        id: 'gpu-infra',
        title: 'Stage 4 · High-Throughput GPU Serving & Distributed Compute',
        outcome: 'Scale multi-GPU inference with vLLM PagedAttention and orchestrate distributed data/training actors on Ray.',
        milestoneCheck: 'Tune a vLLM + Ray cluster to meet strict TTFT and ITL latency SLOs under concurrent streaming load.',
        skillIds: ['vllm', 'ray', 'kubernetes', 'opentelemetry'],
      },
    ],
    capstoneScenario:
      'Architect a multi-tenant enterprise AI search & agent platform serving 500 concurrent streams via vLLM prefix caching, ACL-filtered Hybrid RAG, and online regression evals.',
  }),
  defineRoadmap({
    id: 'security-platform-identity',
    title: 'Security & Platform Identity Engineer',
    roleSummary:
      'Harden modern cloud applications end-to-end: cryptographic PKI/mTLS, passkey authentication, zero-trust meshes, secrets rotation, and policy-as-code.',
    estimatedMonths: '5–8 months structured mastery',
    stages: [
      {
        id: 'foundation',
        title: 'Stage 1 · Network Transport, TLS/PKI & Browser Defense',
        outcome: 'Master X.509 trust chains, TLS 1.3 handshakes, SameSite cookies, CSP, CORS, and SSRF/XSS/CSRF elimination.',
        milestoneCheck: 'Audit and remediate an intentionally vulnerable web service against OWASP Top 10 and TLS misconfigurations.',
        skillIds: ['http-networking', 'tls-pki', 'web-security', 'linux'],
      },
      {
        id: 'modern-identity',
        title: 'Stage 2 · Modern Identity: OAuth 2.1, JWT & Passkeys',
        outcome: 'Implement Authorization Code + PKCE, JWKS key rotation, and phishing-resistant WebAuthn/FIDO2 passkey flows.',
        milestoneCheck: 'Ship end-to-end Conditional UI Passkey authentication + OIDC token rotation with atomic replay protection.',
        skillIds: ['auth-oauth', 'jwt', 'passkeys-webauthn', 'rate-limiting'],
      },
      {
        id: 'secrets-policy',
        title: 'Stage 3 · Envelope Secrets, IaC Guardrails & Policy-as-Code',
        outcome: 'Eliminate static secrets via KMS envelope encryption + OIDC federation, and gate deployments with Rego policies.',
        milestoneCheck: 'Rotate envelope-encrypted DB keys with zero downtime and enforce 90%-tested OPA policies in CI and Kubernetes.',
        skillIds: ['secrets-management', 'open-policy-agent', 'terraform', 'ci-cd'],
      },
      {
        id: 'zero-trust-runtime',
        title: 'Stage 4 · Zero-Trust Mesh & Kernel Runtime Security',
        outcome: 'Enforce workload-identity mTLS across services and detect container/syscall anomalies at the Linux kernel layer.',
        milestoneCheck: 'Operate a default-deny zero-trust cluster combining Envoy mTLS, OPA authz, and eBPF runtime enforcement.',
        skillIds: ['zero-trust', 'kubernetes', 'envoy', 'ebpf', 'opentelemetry'],
      },
    ],
    capstoneScenario:
      'Lead the security architecture overhaul of a B2B fintech platform: migrate admin logins to mandatory Passkeys, enforce SPIFFE mTLS + OPA ABAC across services, and automate KMS key rotation.',
  }),
];

export function getRoadmapById(id: string): CareerRoadmap | undefined {
  return CAREER_ROADMAPS.find((r) => r.id === id);
}

export function getRoadmapsForSkill(skillId: string): readonly CareerRoadmap[] {
  return CAREER_ROADMAPS.filter((r) => r.skillIds.includes(skillId));
}
