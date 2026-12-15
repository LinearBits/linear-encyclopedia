import type { TechSkillDef } from '../types.js';

export const EXPANDED_SKILL_BASE_PART3: readonly TechSkillDef[] = [
  {
    id: 'prisma',
    name: 'Prisma',
    lexiconName: 'Prisma',
    kind: 'library',
    categoryIds: ['backend', 'database'],
    aliases: ['prisma orm', 'prisma client'],
    summary:
      'Schema-first TypeScript and Node.js ORM generating end-to-end type-safe database queries and migrations.',
    description:
      'Prisma uses a declarative schema.prisma file to manage SQL migrations and generate a fully type-safe client where nested includes, selects, and filters are validated at TypeScript compile time.',
    whenToUse: [
      'TypeScript/Node.js backends where compile-time query result types and automated schema migrations speed up delivery',
    ],
    whenNot: [
      'Complex analytical window functions, CTEs, or ultra-low-overhead edge queries better written in raw SQL',
    ],
    pitfalls: [
      {
        title: 'Over-fetching wide relations or falling back to sequential loop queries',
        detail: 'Use explicit select projections and interactive $transaction batches.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does Prisma’s schema-driven code generation prevent runtime SQL/TypeScript drift?',
        notes:
          'Generated types reflect the exact subset of selected and included fields per query call.',
      },
    ],
    cheatSheet: [
      {
        term: 'schema.prisma',
        meaning: 'Single source of truth for models, relations, indexes, and generators',
      },
      {
        term: 'prisma migrate deploy',
        meaning: 'Applies pending SQL migrations deterministically in CI/CD',
      },
    ],
    docsUrl: 'https://www.prisma.io/docs',
    related: [
      { toId: 'typescript', kind: 'depends_on' },
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'nodejs', kind: 'depends_on' },
    ],
  },
  {
    id: 'trpc',
    name: 'tRPC',
    lexiconName: 'tRPC',
    kind: 'library',
    categoryIds: ['api', 'backend', 'frontend'],
    aliases: ['trpc router'],
    summary:
      'End-to-end typesafe RPC layer for TypeScript monorepos without code generation or OpenAPI schemas.',
    description:
      'tRPC lets TypeScript frontends import the type signature of backend router procedures directly, providing instant IDE autocomplete, Zod input validation, and React Query integration.',
    whenToUse: [
      'Full-stack TypeScript monorepos (Next.js/React + Node) where client and server deploy together',
    ],
    whenNot: [
      'Public third-party APIs or polyglot microservices consumed by Go, Python, or mobile clients',
    ],
    pitfalls: [
      {
        title: 'Accidentally importing server runtime code into the client bundle',
        detail:
          'Use import type { AppRouter } so only TypeScript types cross the client/server boundary.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Compare tRPC, GraphQL, and REST/OpenAPI for full-stack TypeScript vs polyglot architectures.',
        notes:
          'tRPC wins on zero-codegen TS ergonomics; REST/gRPC/GraphQL win on language-agnostic contracts.',
      },
    ],
    cheatSheet: [
      {
        term: 'publicProcedure.input(z.object(...))',
        meaning: 'Validates runtime payloads with Zod and infers handler input types',
      },
      {
        term: 'import type { AppRouter }',
        meaning: 'Zero-runtime-byte type bridge from server to client',
      },
    ],
    docsUrl: 'https://trpc.io/docs',
    related: [
      { toId: 'typescript', kind: 'depends_on' },
      { toId: 'zod', kind: 'pairs_with' },
      { toId: 'graphql', kind: 'alternative' },
    ],
  },
  {
    id: 'zod',
    name: 'Zod',
    lexiconName: 'Zod',
    kind: 'library',
    categoryIds: ['testing', 'backend', 'frontend'],
    aliases: ['zod schema'],
    summary:
      'TypeScript-first schema declaration and runtime validation library with static type inference.',
    description:
      'Zod eliminates duplicate TypeScript interfaces and runtime validators: define a runtime schema once (z.object(...)) and infer the exact static TypeScript type via z.infer<typeof Schema> at trust boundaries.',
    whenToUse: [
      'Validating untrusted API payloads, LLM structured outputs, form inputs, and environment variables in TypeScript',
    ],
    whenNot: ['Hot inner loops validating millions of trusted internal objects per second'],
    pitfalls: [
      {
        title: 'Using .parse() without handling ZodError at user-facing boundaries',
        detail:
          'Prefer .safeParse() when returning structured validation errors to forms or API callers.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Why is runtime schema validation (Zod) necessary at API boundaries when TypeScript already checks types?',
        notes:
          'TypeScript types are erased at compile time; network JSON, env vars, and LLM outputs are untrusted at runtime.',
      },
    ],
    cheatSheet: [
      {
        term: 'z.infer<typeof Schema>',
        meaning: 'Extracts the compile-time TypeScript type from a runtime Zod schema',
      },
      {
        term: 'safeParse()',
        meaning: 'Returns { success, data | error } without throwing exceptions',
      },
    ],
    docsUrl: 'https://zod.dev',
    related: [
      { toId: 'typescript', kind: 'depends_on' },
      { toId: 'trpc', kind: 'pairs_with' },
    ],
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    lexiconName: 'Salesforce',
    kind: 'platform',
    categoryIds: ['cloud', 'api'],
    aliases: ['sfdc', 'apex', 'lightning web components'],
    summary:
      'Enterprise CRM cloud platform extensible via Apex, SOQL, Lightning Web Components, and REST/Bulk APIs.',
    description:
      'Salesforce powers enterprise revenue, support, and RevOps workflows. Engineers integrate with or build on Salesforce using REST/Composite/Bulk APIs, Platform Events, Apex triggers, and SOQL.',
    whenToUse: [
      'Enterprise CRM integrations, bidirectional customer data syncs, and custom RevOps automation',
    ],
    whenNot: ['High-throughput consumer product databases outside CRM/customer lifecycle domains'],
    pitfalls: [
      {
        title: 'Hitting multi-tenant Governor Limits with unbatched SOQL or API calls',
        detail:
          'Bulkify all Apex triggers and use Bulk API 2.0 / Composite APIs for external syncs.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you design an idempotent, rate-limit-safe bidirectional sync between a product DB and Salesforce?',
        notes:
          'Use external IDs for upserts, Change Data Capture / Platform Events, and Bulk API batching.',
      },
    ],
    cheatSheet: [
      {
        term: 'Governor Limits',
        meaning:
          'Strict per-transaction CPU, heap, and SOQL query caps in Salesforce’s multi-tenant runtime',
      },
      {
        term: 'SOQL',
        meaning: 'Salesforce Object Query Language for querying CRM records and relationships',
      },
    ],
    docsUrl: 'https://developer.salesforce.com/docs',
    related: [
      { toId: 'rest', kind: 'pairs_with' },
      { toId: 'auth-oauth', kind: 'pairs_with' },
    ],
  },
  {
    id: 'jira',
    name: 'Jira',
    lexiconName: 'Jira',
    kind: 'tool',
    categoryIds: ['concept', 'devops'],
    aliases: ['atlassian jira', 'jql'],
    summary:
      'Issue tracking and agile project management platform for sprint planning, incident tracking, and delivery workflows.',
    description:
      'Jira structures engineering backlogs, epics, sprint boards, and release workflows, integrating with Git branches, PR webhooks, and JQL (Jira Query Language) reporting.',
    whenToUse: [
      'Coordinating multi-team engineering roadmaps, sprint backlogs, bug triage, and audit-compliant release tracking',
    ],
    whenNot: [
      'Using ticket velocity points as an individual developer performance metric (Goodhart’s Law)',
    ],
    pitfalls: [
      {
        title: 'Over-engineered 15-state workflows that block developer flow',
        detail:
          'Keep board states minimal (To Do, In Progress, In Review, Done) and automate transitions from PR events.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you break an ambiguous product initiative into well-scoped epics, vertical slices, and shippable milestones?',
        notes:
          'Focus on user-visible vertical slices, explicit acceptance criteria, and dependency mapping.',
      },
    ],
    cheatSheet: [
      {
        term: 'JQL',
        meaning:
          'Structured query language for filtering issues by project, status, assignee, and labels',
      },
      {
        term: 'Vertical Slice',
        meaning: 'A user-valuable increment cutting cleanly through UI, API, and storage',
      },
    ],
    docsUrl: 'https://support.atlassian.com/jira-software-cloud/',
    related: [
      { toId: 'git', kind: 'pairs_with' },
      { toId: 'ci-cd', kind: 'pairs_with' },
    ],
  },
  {
    id: 'figma',
    name: 'Figma',
    lexiconName: 'Figma',
    kind: 'tool',
    categoryIds: ['frontend', 'concept'],
    aliases: ['figma design', 'auto layout', 'design systems'],
    summary:
      'Collaborative interface design and prototyping platform bridging design tokens, Auto Layout, and frontend code.',
    description:
      'Figma is the shared canvas for product designers and frontend engineers. Mastery of Auto Layout (Flexbox), Design Variables (CSS custom properties), variants, and Dev Mode accelerates pixel-accurate UI engineering.',
    whenToUse: [
      'Translating component systems, design tokens, responsive constraints, and interactive states into production UI',
    ],
    whenNot: [
      'Treating static mockups as complete specs without designing loading, empty, error, and overflow states',
    ],
    pitfalls: [
      {
        title: 'Hardcoding pixel values instead of mapping Figma Variables to CSS design tokens',
        detail:
          'Align spacing, typography, and semantic color variables 1:1 between Figma and CSS/Tailwind.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you collaborate with designers in Figma to build a resilient, accessible component library?',
        notes:
          'Discuss design tokens, compound component APIs, keyboard/focus states, and responsive container behavior.',
      },
    ],
    cheatSheet: [
      {
        term: 'Auto Layout',
        meaning: 'Figma’s visual equivalent of CSS Flexbox (direction, gap, padding, hug/fill)',
      },
      {
        term: 'Design Variables',
        meaning: 'Reusable tokens for colors, spacing, and themes (light/dark mode)',
      },
    ],
    docsUrl: 'https://help.figma.com',
    related: [
      { toId: 'css', kind: 'pairs_with' },
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'tailwind', kind: 'pairs_with' },
    ],
  },
  {
    id: 'devops',
    name: 'DevOps Engineering',
    lexiconName: 'DevOps',
    kind: 'concept',
    categoryIds: ['devops', 'concept'],
    aliases: ['devops practices', 'platform engineering'],
    summary:
      'Engineering discipline unifying software development and infrastructure operations through CI/CD, IaC, and automation.',
    description:
      'DevOps eliminates the wall between writing code and running it in production through continuous integration, declarative Infrastructure as Code, automated testing gates, reproducible containers, and shared on-call ownership.',
    whenToUse: [
      'Accelerating deployment frequency and reducing change-failure rates across engineering organizations',
    ],
    whenNot: [
      'Treating DevOps as a siloed ticket-ops queue rather than self-service platform tooling',
    ],
    pitfalls: [
      {
        title: 'Manual click-ops in production cloud consoles',
        detail:
          'Unversioned console changes cause configuration drift; codify all infrastructure in Terraform/GitOps.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do DORA metrics (Deployment Frequency, Lead Time, Change Failure Rate, MTTR) guide DevOps improvements?',
        notes:
          'Small, frequent, automated releases with fast rollback outperform infrequent large batch releases.',
      },
    ],
    cheatSheet: [
      {
        term: 'DORA Metrics',
        meaning: 'Four industry benchmarks measuring software delivery throughput and stability',
      },
      {
        term: 'GitOps',
        meaning:
          'Using Git pull requests as the single source of truth for infrastructure and app state',
      },
    ],
    docsUrl: 'https://dora.dev',
    related: [
      { toId: 'ci-cd', kind: 'pairs_with' },
      { toId: 'terraform', kind: 'pairs_with' },
      { toId: 'sre', kind: 'related' },
    ],
  },
  {
    id: 'sre',
    name: 'Site Reliability Engineering (SRE)',
    lexiconName: 'SRE',
    kind: 'concept',
    categoryIds: ['observability', 'devops', 'architecture'],
    aliases: ['site reliability engineering', 'slo', 'error budgets'],
    summary:
      'Discipline applying software engineering to operations using SLIs, SLOs, error budgets, and blameless postmortems.',
    description:
      'Pioneered at Google, SRE treats reliability as an engineering problem: quantifying availability and latency via Service Level Indicators (SLIs) and Objectives (SLOs), governing velocity with Error Budgets, and eliminating operational toil.',
    whenToUse: [
      'Operating critical production systems with clear availability targets, incident response protocols, and capacity planning',
    ],
    whenNot: [
      'Chasing 100% availability targets where the cost of the extra nine outweighs user value',
    ],
    pitfalls: [
      {
        title:
          'Alert fatigue from paging on CPU/memory symptoms instead of user-facing SLO burn rate',
        detail:
          'Page humans only on multi-window SLO error-budget burn rates that impact real users.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Distinguish SLI, SLO, and SLA, and explain how an Error Budget balances feature velocity against reliability work.',
        notes:
          'SLI is the measurement, SLO is the target (e.g., 99.9%), Error Budget is 100% - SLO (0.1% allowed downtime).',
      },
    ],
    cheatSheet: [
      {
        term: 'SLI / SLO / SLA',
        meaning: 'Indicator (metric), Objective (internal target), Agreement (external contract)',
      },
      {
        term: 'Toil',
        meaning:
          'Manual, repetitive, automatable operational work devoid of enduring engineering value',
      },
    ],
    docsUrl: 'https://sre.google/sre-book/table-of-contents/',
    related: [
      { toId: 'observability', kind: 'pairs_with' },
      { toId: 'prometheus', kind: 'pairs_with' },
      { toId: 'devops', kind: 'related' },
    ],
  },
  {
    id: 'opentelemetry',
    name: 'OpenTelemetry',
    kind: 'tool',
    categoryIds: ['observability', 'devops'],
    aliases: ['otel', 'otlp'],
    summary:
      'CNCF vendor-neutral standard and SDK suite for instrumenting, collecting, and exporting traces, metrics, and logs.',
    description:
      'OpenTelemetry (OTel) unifies telemetry instrumentation across languages with W3C TraceContext propagation and the OTLP wire protocol, decoupling application code from backend vendors like Datadog, Grafana Tempo, or Honeycomb.',
    whenToUse: [
      'Instrumenting polyglot microservices once with vendor-neutral distributed tracing, metrics, and correlated logs',
    ],
    whenNot: [
      'Leaving head-based 100% trace sampling enabled at massive scale without tail-sampling collectors',
    ],
    pitfalls: [
      {
        title: 'Broken trace context propagation across async queues or HTTP boundaries',
        detail:
          'Ensure W3C traceparent headers are injected and extracted across HTTP clients and message broker headers.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Explain the difference between head-based and tail-based trace sampling in OpenTelemetry Collector pipelines.',
        notes:
          'Tail-based sampling buffers spans in the collector so 100% of error and high-latency traces are kept.',
      },
    ],
    cheatSheet: [
      {
        term: 'traceparent',
        meaning: 'W3C HTTP header propagating trace-id, parent-span-id, and sampling flags',
      },
      {
        term: 'OTel Collector',
        meaning: 'Vendor-agnostic proxy receiving, batching, sampling, and exporting OTLP data',
      },
    ],
    docsUrl: 'https://opentelemetry.io/docs/',
    related: [
      { toId: 'observability', kind: 'depends_on' },
      { toId: 'datadog', kind: 'pairs_with' },
      { toId: 'prometheus', kind: 'pairs_with' },
    ],
  },
  {
    id: 'argocd',
    name: 'Argo CD',
    kind: 'tool',
    categoryIds: ['devops', 'cloud'],
    aliases: ['argo cd', 'gitops'],
    summary:
      'Declarative GitOps continuous delivery controller for Kubernetes that reconciles cluster state with Git repositories.',
    description:
      'Argo CD runs inside Kubernetes, continuously comparing live cluster resources against desired Helm/Kustomize/YAML manifests in Git, surfacing drift visually and automating self-healing syncs and progressive rollouts.',
    whenToUse: [
      'Pull-based GitOps deployments across single or multi-cluster Kubernetes fleets with auditability and instant rollback',
    ],
    whenNot: ['Non-Kubernetes workloads'],
    pitfalls: [
      {
        title: 'Storing plaintext Kubernetes Secrets in Git',
        detail:
          'Pair Argo CD with External Secrets Operator, Sealed Secrets, or SOPS to hydrate secrets from cloud vaults.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Why is pull-based GitOps (Argo CD) more secure and resilient than push-based kubectl apply in CI?',
        notes:
          'CI runners never need cluster-admin credentials; the cluster reconciles drift continuously.',
      },
    ],
    cheatSheet: [
      {
        term: 'ApplicationSet',
        meaning: 'Generates Argo CD Applications dynamically across clusters and directories',
      },
      {
        term: 'Sync Wave',
        meaning:
          'Annotations ordering resource creation (e.g., CRDs and DB migrations before Deployments)',
      },
    ],
    docsUrl: 'https://argo-cd.readthedocs.io/',
    related: [
      { toId: 'kubernetes', kind: 'depends_on' },
      { toId: 'helm', kind: 'pairs_with' },
      { toId: 'ci-cd', kind: 'related' },
    ],
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers & Edge',
    kind: 'cloud',
    categoryIds: ['cloud', 'backend'],
    aliases: ['cloudflare workers', 'durable objects', 'r2', 'd1'],
    summary:
      'Global edge platform running V8 isolates, Durable Objects, R2 object storage, and CDN/WAF across 300+ cities.',
    description:
      'Cloudflare Workers execute JavaScript, TypeScript, and WebAssembly inside lightweight V8 isolates rather than containers, starting in under 5ms globally alongside stateful Durable Objects, KV, D1 SQLite, and zero-egress R2 storage.',
    whenToUse: [
      'Ultra-low-latency edge APIs, auth/routing middleware, real-time collaborative state (Durable Objects), and global CDN security',
    ],
    whenNot: [
      'Long-running CPU-intensive jobs or workloads requiring full Node.js native C++ addons',
    ],
    pitfalls: [
      {
        title: 'Placing edge workers in front of a single-region database without smart placement',
        detail:
          'Multiple sequential DB round-trips from a distant edge PoP are slower than running compute near the DB (Smart Placement).',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do V8 Isolates in Cloudflare Workers eliminate cold starts compared to container/microVM FaaS?',
        notes:
          'Hundreds of isolates share a single pre-warmed V8 runtime process with sub-millisecond context switching.',
      },
    ],
    cheatSheet: [
      {
        term: 'V8 Isolate',
        meaning: 'Lightweight sandboxed JS/WASM execution context with ~0ms cold start',
      },
      {
        term: 'Durable Objects',
        meaning: 'Single-threaded globally coordinated actor with strongly consistent storage',
      },
    ],
    docsUrl: 'https://developers.cloudflare.com/workers/',
    related: [
      { toId: 'serverless', kind: 'related' },
      { toId: 'typescript', kind: 'pairs_with' },
    ],
  },
  {
    id: 'supabase',
    name: 'Supabase',
    kind: 'platform',
    categoryIds: ['database', 'backend', 'cloud'],
    aliases: ['supabase auth', 'postgrest'],
    summary:
      'Open-source Postgres development platform bundling Row-Level Security, Auth, Realtime subscriptions, and pgvector.',
    description:
      'Supabase wraps dedicated PostgreSQL databases with GoTrue authentication, PostgREST auto-generated APIs, logical-replication Realtime websockets, object storage, and first-class pgvector semantic search.',
    whenToUse: [
      'Full-stack web and AI applications wanting real relational Postgres + pgvector with built-in Auth and Row-Level Security',
    ],
    whenNot: [
      'Complex domain logic pushed entirely into client-side table mutations instead of server endpoints',
    ],
    pitfalls: [
      {
        title: 'Enabling public table access without PostgreSQL Row-Level Security (RLS) policies',
        detail:
          'Any table exposed to the anon/authenticated API role MUST have explicit RLS policies tested for tenant isolation.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does PostgreSQL Row-Level Security (RLS) enforce multi-tenant authorization directly inside the database?',
        notes:
          'Policies append a mandatory WHERE predicate (e.g., auth.uid() = owner_id) to every SELECT/INSERT/UPDATE/DELETE.',
      },
    ],
    cheatSheet: [
      {
        term: 'RLS Policy',
        meaning: 'Database-enforced row predicate restricting which rows a role can read or mutate',
      },
      {
        term: 'pgvector',
        meaning: 'PostgreSQL extension storing embeddings and running HNSW cosine/L2 vector search',
      },
    ],
    docsUrl: 'https://supabase.com/docs',
    related: [
      { toId: 'postgresql', kind: 'depends_on' },
      { toId: 'vector-databases', kind: 'pairs_with' },
    ],
  },
  {
    id: 'jwt',
    name: 'JSON Web Tokens (JWT)',
    kind: 'concept',
    categoryIds: ['security', 'api', 'backend'],
    aliases: ['jwt auth', 'jws', 'jwks'],
    summary:
      'Compact, cryptographically signed token standard (RFC 7519) for stateless identity and claim propagation across services.',
    description:
      'A JWT consists of a Base64URL-encoded Header, Payload (claims like sub, exp, aud, iss), and Signature (HMAC or RSA/ECDSA). Services verify the signature via a public JWKS keyset without hitting a central session store on every request.',
    whenToUse: [
      'Short-lived stateless access tokens verified across distributed API gateways and microservices',
    ],
    whenNot: [
      'Long-lived revocable browser sessions stored in localStorage (use HttpOnly SameSite cookies)',
    ],
    pitfalls: [
      {
        title: 'Storing long-lived JWTs in localStorage and skipping aud/iss/alg validation',
        detail:
          'localStorage is readable by any XSS payload; use short-lived access tokens + HttpOnly refresh cookies and pin allowed signing algorithms.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you handle immediate token revocation and key rotation when using stateless JWT access tokens?',
        notes:
          'Pair short-lived (5–15 min) access JWTs with stateful refresh tokens, kid header rotation via JWKS, or a Redis denylist.',
      },
    ],
    cheatSheet: [
      {
        term: 'iss / sub / aud / exp',
        meaning: 'Standard claims: Issuer, Subject (user ID), Audience, and Expiration timestamp',
      },
      {
        term: 'JWKS',
        meaning: 'JSON Web Key Set endpoint publishing public keys for signature verification',
      },
    ],
    docsUrl: 'https://datatracker.ietf.org/doc/html/rfc7519',
    related: [
      { toId: 'auth-oauth', kind: 'pairs_with' },
      { toId: 'zero-trust', kind: 'related' },
    ],
  },
  {
    id: 'event-driven',
    name: 'Event-Driven Architecture',
    kind: 'concept',
    categoryIds: ['architecture', 'data', 'concept'],
    aliases: ['eda', 'outbox pattern', 'cqrs', 'event sourcing'],
    summary:
      'Architectural pattern decoupling producers and consumers via immutable domain events, brokers, and eventual consistency.',
    description:
      'Event-Driven Architecture replaces synchronous request chains with durable asynchronous events. Key reliability patterns include the Transactional Outbox, idempotent consumers, Saga orchestration/choreography, and CQRS read projections.',
    whenToUse: [
      'Decoupling cross-domain side effects (billing, notifications, search indexing, analytics) and absorbing traffic spikes',
    ],
    whenNot: [
      'Simple synchronous CRUD workflows where immediate read-your-writes consistency is required',
    ],
    pitfalls: [
      {
        title:
          'Dual-write bug (committing to DB and publishing to Kafka/RabbitMQ without a Transactional Outbox)',
        detail:
          'If the process crashes between DB commit and broker publish, state diverges permanently; write events to an outbox table in the same ACID transaction.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Explain the Dual-Write problem and how the Transactional Outbox pattern + idempotent consumers solve it.',
        notes:
          'At-least-once delivery is guaranteed by the outbox relay; consumers deduplicate by event_id.',
      },
    ],
    cheatSheet: [
      {
        term: 'Transactional Outbox',
        meaning:
          'Writes domain state and outgoing event in one DB transaction for guaranteed publish',
      },
      {
        term: 'Idempotent Consumer',
        meaning:
          'Tracks processed event IDs so duplicate deliveries produce no duplicate side effects',
      },
    ],
    docsUrl: 'https://microservices.io/patterns/data/transactional-outbox.html',
    related: [
      { toId: 'kafka', kind: 'pairs_with' },
      { toId: 'rabbitmq', kind: 'pairs_with' },
      { toId: 'microservices', kind: 'related' },
    ],
  },
  {
    id: 'distributed-systems',
    name: 'Distributed Systems',
    kind: 'concept',
    categoryIds: ['architecture', 'concept'],
    aliases: ['cap theorem', 'raft', 'consensus', 'consistent hashing'],
    summary:
      'Core principles for building fault-tolerant, scalable multi-node systems under partial network and hardware failures.',
    description:
      'Distributed systems engineering addresses replication (leader-follower, quorum, Raft/Paxos), partitioning (consistent hashing), consistency models (linearizability vs eventual), distributed locks, and backpressure.',
    whenToUse: [
      'Designing horizontally scalable storage, queues, schedulers, and multi-region services that survive node/AZ failures',
    ],
    whenNot: [
      'Single-node vertical scaling (up to 64+ vCPU / 512 GB RAM) can handle the workload with zero network partition complexity',
    ],
    pitfalls: [
      {
        title: 'Retry storms without exponential backoff, jitter, and circuit breakers',
        detail:
          'Synchronized retries against a degraded downstream service amplify load into a cascading outage.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do Consistent Hashing, Quorum replication, and Exponential Backoff with Jitter work in practice?',
        notes:
          'Virtual nodes minimize key movement on scale-out; jitter desynchronizes client retry waves.',
      },
    ],
    cheatSheet: [
      {
        term: 'PACELC',
        meaning: 'If Partition: Availability vs Consistency; Else: Latency vs Consistency',
      },
      {
        term: 'Backoff + Full Jitter',
        meaning: 'sleep = random(0, min(cap, base * 2^attempt)) to prevent thundering herds',
      },
    ],
    docsUrl: 'https://dataintensive.net/',
    related: [
      { toId: 'system-design', kind: 'related' },
      { toId: 'microservices', kind: 'related' },
      { toId: 'caching', kind: 'pairs_with' },
    ],
  },
  {
    id: 'zero-trust',
    name: 'Zero-Trust Security',
    kind: 'concept',
    categoryIds: ['security', 'architecture', 'cloud'],
    aliases: ['mtls', 'owasp', 'rbac', 'least privilege'],
    summary:
      'Security model verifying identity, context, and least-privilege authorization on every request regardless of network perimeter.',
    description:
      'Zero-Trust ("never trust, always verify") replaces flat internal network trust with mutual TLS (mTLS) service identities, fine-grained RBAC/ABAC, row-level tenant isolation, secret rotation, and OWASP defense-in-depth.',
    whenToUse: [
      'Securing multi-tenant SaaS platforms, service-to-service communication, and cloud IAM policies',
    ],
    whenNot: [
      'Assuming requests originating inside a VPC or Kubernetes cluster are inherently authorized',
    ],
    pitfalls: [
      {
        title: 'Broken Object Level Authorization (BOLA / IDOR)',
        detail:
          'Always scope database queries by the authenticated owner/tenant ID alongside the resource UUID.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you prevent Broken Object Level Authorization (IDOR) and lateral movement in a multi-tenant cloud app?',
        notes:
          'Enforce owner/tenant predicates at the repository/RLS layer, use workload IAM roles, and authenticate east-west traffic with mTLS.',
      },
    ],
    cheatSheet: [
      {
        term: 'mTLS',
        meaning:
          'Mutual TLS where both client and server present cryptographic X.509 identity certificates',
      },
      {
        term: 'BOLA / IDOR',
        meaning: 'OWASP API #1 risk: accessing another user’s record by guessing or swapping an ID',
      },
    ],
    docsUrl: 'https://owasp.org/www-project-api-security/',
    related: [
      { toId: 'auth-oauth', kind: 'pairs_with' },
      { toId: 'jwt', kind: 'pairs_with' },
    ],
  },
];
