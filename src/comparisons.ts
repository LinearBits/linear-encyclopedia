export interface ComparisonDimension {
  readonly dimension: string;
  readonly breakdown: Readonly<Record<string, string>>;
}

export interface WinnerByConstraint {
  readonly constraint: string;
  readonly winnerId: string;
  readonly rationale: string;
}

export interface TechComparison {
  readonly id: string;
  readonly title: string;
  readonly domain: string;
  readonly skillIds: readonly string[];
  readonly summary: string;
  readonly dimensions: readonly ComparisonDimension[];
  readonly winnersByConstraint: readonly WinnerByConstraint[];
  readonly migrationTriggers: readonly string[];
}

export const TECH_COMPARISONS: readonly TechComparison[] = [
  {
    id: 'postgresql-vs-mysql-vs-sqlite',
    title: 'PostgreSQL vs MySQL vs SQLite',
    domain: 'Relational OLTP Databases',
    skillIds: ['postgresql', 'mysql', 'sqlite'],
    summary:
      'Choosing between extensible multi-feature client/server SQL, InnoDB clustered-index read scale, and zero-network embedded WAL storage.',
    dimensions: [
      {
        dimension: 'Storage & Index Engine',
        breakdown: {
          postgresql: 'Heap pages + MVCC tuples; rich B-Tree, GIN, GiST, BRIN, JSONB, and pgvector index types.',
          mysql: 'InnoDB clustered primary-key B+Tree; fast PK point lookups, secondary indexes store PK pointers.',
          sqlite: 'Single-file B-Tree + WAL append log in-process; zero socket serialization or IPC latency.',
        },
      },
      {
        dimension: 'Write Concurrency',
        breakdown: {
          postgresql: 'High multi-writer row-level locking; needs PgBouncer pooling and autovacuum discipline.',
          mysql: 'High multi-writer InnoDB concurrency; watch gap locks under default REPEATABLE READ.',
          sqlite: 'Single serialized writer per database file (`BEGIN IMMEDIATE`); blazing fast concurrent WAL readers.',
        },
      },
      {
        dimension: 'Operational Footprint',
        breakdown: {
          postgresql: 'Managed RDS/Cloud SQL or HA Patroni replicas with logical/streaming replication.',
          mysql: 'Mature Vitess/ProxySQL sharding and Group Replication ecosystems.',
          sqlite: 'Zero server daemon; backed up continuously to S3 via Litestream or replicated at the edge.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Default greenfield SaaS backend needing JSONB, geospatial, full-text, or vector search',
        winnerId: 'postgresql',
        rationale: 'Unmatched SQL compliance, transactional DDL, partial/GIN indexes, and rich extension ecosystem.',
      },
      {
        constraint: 'Simple PK-heavy read-replica fleets or Vitess horizontal sharding heritage',
        winnerId: 'mysql',
        rationale: 'InnoDB clustered PK layout and predictable update-in-place undo logs avoid vacuum tuning.',
      },
      {
        constraint: 'Mobile offline-first apps, CLI tools, desktop apps, or per-tenant isolated edge databases',
        winnerId: 'sqlite',
        rationale: 'Microsecond in-process reads eliminate network RTT and external database ops.',
      },
    ],
    migrationTriggers: [
      'Migrate off SQLite to PostgreSQL when concurrent multi-node writers stall on SQLITE_BUSY despite WAL + busy_timeout.',
      'Introduce PgBouncer or read replicas on PostgreSQL before jumping prematurely to sharded distributed SQL.',
    ],
  },
  {
    id: 'kafka-vs-rabbitmq-vs-nats',
    title: 'Apache Kafka vs RabbitMQ vs NATS JetStream',
    domain: 'Messaging & Event Streaming',
    skillIds: ['kafka', 'rabbitmq', 'nats'],
    summary:
      'Immutable partitioned event logs versus smart broker work queues versus lightweight cloud-native subject pub/sub and streams.',
    dimensions: [
      {
        dimension: 'Core Abstraction',
        breakdown: {
          kafka: 'Append-only partitioned commit log retained on disk for days/months; consumers track offsets.',
          rabbitmq: 'Exchanges (direct, topic, fanout, headers) routing messages to queues; deleted once ACKed.',
          nats: 'Hierarchical wildcard subjects (`a.*.c`, `a.>`) with native request-reply + Raft JetStream streams.',
        },
      },
      {
        dimension: 'Throughput & Latency',
        breakdown: {
          kafka: 'Millions of msgs/sec sequential page-cache throughput; low-ms batching latency.',
          rabbitmq: 'Tens to hundreds of thousands of msgs/sec with flexible per-message priority, TTL, and DLX.',
          nats: 'Sub-millisecond RPC/pub-sub in a ~20 MB Go binary; hundreds of thousands of durable JetStream msgs/sec.',
        },
      },
      {
        dimension: 'Replay & Multi-Consumer Fan-Out',
        breakdown: {
          kafka: 'First-class time/offset replay across dozens of independent consumer groups and Flink/Spark jobs.',
          rabbitmq: 'Requires separate bound queues per consumer type; replaying historical ACKed messages is not native.',
          nats: 'JetStream durable streams support full replay, time-windowed dedup, and KV/Object views.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'High-volume immutable event backbone feeding analytics, CDC, Flink, and lakehouses',
        winnerId: 'kafka',
        rationale: 'Partitioned log retention, zero-copy sendfile I/O, and universal stream-processor connectors.',
      },
      {
        constraint: 'Background job queues needing per-message retries, priorities, delays, and dead-letter routing',
        winnerId: 'rabbitmq',
        rationale: 'Per-message ack/nack semantics allow slow tasks without blocking an entire partition offset.',
      },
      {
        constraint: 'Low-ops microservice control planes, request-reply RPC, or multi-region/IoT edge leaf nodes',
        winnerId: 'nats',
        rationale: 'Single Go binary gives sub-ms pub/sub, location-transparent RPC, and Raft streams with minimal ops.',
      },
    ],
    migrationTriggers: [
      'Move background task retries off Kafka into RabbitMQ or NATS JetStream pull consumers when head-of-line partition blocking stalls unrelated jobs.',
      'Introduce Kafka alongside RabbitMQ when data teams require 30-day replayable event history into Iceberg/ClickHouse.',
    ],
  },
  {
    id: 'redis-vs-valkey-vs-memcached',
    title: 'Redis vs Valkey vs Memcached',
    domain: 'In-Memory Caching & Fast State',
    skillIds: ['redis', 'valkey', 'memcached'],
    summary:
      'Evaluating rich RESP data-structure servers, Linux Foundation open-governance multi-threaded Valkey, and slab-allocated volatile caching.',
    dimensions: [
      {
        dimension: 'Data Structures & Programmability',
        breakdown: {
          redis: 'Strings, hashes, lists, sets, sorted sets, streams, HyperLogLog, geospatial, and atomic Lua scripts.',
          valkey: 'Full Redis 7.2 RESP2/RESP3 data-structure & Lua parity under permissive BSD-3 Linux Foundation governance.',
          memcached: 'Volatile binary/string key-value blobs with atomic increment/decrement and CAS optimistic tokens.',
        },
      },
      {
        dimension: 'Threading & Memory Architecture',
        breakdown: {
          redis: 'Single-threaded command execution with optional network I/O offload and jemalloc allocation.',
          valkey: 'Enhanced async multi-threaded socket/TLS I/O, denser dict layouts, and dual-channel replication.',
          memcached: 'Symmetric multi-threaded worker pool across all CPU cores with zero-fragmentation 1 MB slab classes.',
        },
      },
      {
        dimension: 'Licensing & Cloud Ecosystem',
        breakdown: {
          redis: 'Dual/AGPLv3+ & commercial Redis Cloud/Enterprise modules.',
          valkey: 'Permissive open-source BSD-3-Clause backed by AWS ElastiCache, GCP Memorystore, and Linux Foundation.',
          memcached: 'Permissive BSD license; ubiquitous zero-persistence cache daemon.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Default open-source cache, rate-limiter, leaderboard, or pub/sub store on AWS/GCP/Kubernetes',
        winnerId: 'valkey',
        rationale: 'BSD-3 open governance, drop-in Redis wire compatibility, and superior multi-core I/O scaling.',
      },
      {
        constraint: 'Existing Redis Enterprise deployments relying on proprietary active-active CRDB modules',
        winnerId: 'redis',
        rationale: 'Continuity for teams bound to managed Redis Enterprise commercial features.',
      },
      {
        constraint: 'Pure multi-core volatile blob caching on huge 32+ vCPU instances with strict zero-fragmentation RAM bounds',
        winnerId: 'memcached',
        rationale: 'Linear multi-core throughput and zero RDB fork copy-on-write memory spikes.',
      },
    ],
    migrationTriggers: [
      'Replicate Redis 7.2 primaries into Valkey 8 replicas for a zero-downtime open-source cutover.',
      'Upgrade from Memcached to Valkey when application logic needs atomic sorted sets, streams, or Lua rate limiters.',
    ],
  },
  {
    id: 'clickhouse-vs-duckdb-vs-snowflake',
    title: 'ClickHouse vs DuckDB vs Snowflake',
    domain: 'Analytical & OLAP Engines',
    skillIds: ['clickhouse', 'duckdb', 'snowflake'],
    summary:
      'Real-time sub-second user-facing OLAP versus embedded single-node vectorized analytics versus elastic cloud data warehousing.',
    dimensions: [
      {
        dimension: 'Deployment Topology',
        breakdown: {
          clickhouse: 'Shared-nothing / object-backed MergeTree cluster built for high-concurrency real-time ingest & queries.',
          duckdb: 'In-process embedded C++ vectorized OLAP library querying local files, Parquet, and Iceberg directly.',
          snowflake: 'Fully managed cloud warehouse decoupling S3 micro-partitions from elastic virtual compute warehouses.',
        },
      },
      {
        dimension: 'Sweet-Spot Latency & Concurrency',
        breakdown: {
          clickhouse: '50–300ms p95 across hundreds of concurrent customer-facing dashboard/observability queries.',
          duckdb: 'Milliseconds to seconds for single-tenant, CI, notebook, or edge analytics up to hundreds of GBs.',
          snowflake: 'Seconds to minutes across massive enterprise multi-table joins, BI governance, and isolated team warehouses.',
        },
      },
      {
        dimension: 'Cost & Operational Model',
        breakdown: {
          clickhouse: 'Extraordinary hardware efficiency and 10x log compression; requires MergeTree ordering-key expertise.',
          duckdb: 'Free in-process library eliminating warehouse network egress and idle compute credits.',
          snowflake: 'Zero-ops autoscaling and RBAC sharing, billed per-second of virtual warehouse compute.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Customer-facing product analytics, observability logs/traces, and sub-second high-QPS aggregations',
        winnerId: 'clickhouse',
        rationale: 'Sparse primary indexes and vectorized SIMD scans sustain high QPS where cloud warehouses queue or cost a fortune.',
      },
      {
        constraint: 'Local analytics, Parquet/Iceberg pipelines under ~500 GB, CI data tests, or in-browser WASM SQL',
        winnerId: 'duckdb',
        rationale: 'Single modern laptop or container core-count crunches tens of millions of Parquet rows faster than distributed cluster spin-up.',
      },
      {
        constraint: 'Enterprise-wide governed BI warehouse joining dozens of cross-org domains with dbt',
        winnerId: 'snowflake',
        rationale: 'Instant compute isolation per department, time-travel cloning, and zero cluster capacity administration.',
      },
    ],
    migrationTriggers: [
      'Offload high-QPS customer-facing dashboard endpoints from Snowflake to ClickHouse when per-second warehouse credits skyrocket.',
      'Replace heavy single-file PySpark jobs under 100 GB with DuckDB over Parquet to slash runtime and cloud compute bills by 80%+.',
    ],
  },
  {
    id: 'react-vs-vue-vs-svelte',
    title: 'React vs Vue vs Svelte',
    domain: 'Frontend UI Frameworks',
    skillIds: ['react', 'vue', 'svelte'],
    summary:
      'Ecosystem dominance and Server Components versus Batteries-Included progressive reactivity versus compiler-first minimal bundles.',
    dimensions: [
      {
        dimension: 'Reactivity & Rendering Model',
        breakdown: {
          react: 'Explicit immutable state + Fiber reconciliation, Concurrent rendering, and React Server Components.',
          vue: 'Fine-grained Proxy-based Composition API (`ref`/`computed`) tracking exact component dependencies.',
          svelte: 'Ahead-of-time compiler + Svelte 5 `$state` runes generating surgical DOM updates without a Virtual DOM.',
        },
      },
      {
        dimension: 'Ecosystem & Hiring Breadth',
        breakdown: {
          react: 'Largest global talent pool, design-system ecosystem, Next.js, and React Native/Expo mobile sharing.',
          vue: 'Cohesive official router (Vue Router), state (Pinia), Vite integration, and Nuxt full-stack meta-framework.',
          svelte: 'Tightly integrated SvelteKit full-stack framework with minimal boilerplate and top developer satisfaction.',
        },
      },
      {
        dimension: 'Bundle Weight & Client Overhead',
        breakdown: {
          react: 'Larger baseline runtime (~40+ KB gzipped before app code); mitigated via RSC and code splitting.',
          vue: 'Lean tree-shaken runtime (~20–30 KB gzipped) with compiler-informed fast paths.',
          svelte: 'Smallest initial JS payload—ideal for constrained devices, embedded widgets, and interactive data viz.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Large multi-squad orgs sharing web + React Native/Expo mobile talent and rich enterprise component libraries',
        winnerId: 'react',
        rationale: 'Deepest hiring pool, mature accessibility primitives (Radix/React Aria), and cross-platform Expo reuse.',
      },
      {
        constraint: 'Product teams wanting cohesive official routing/state conventions and approachable HTML-centric SFCs',
        winnerId: 'vue',
        rationale: 'Fine-grained Proxy reactivity avoids manual memoization footguns (`useMemo`/`useCallback`).',
      },
      {
        constraint: 'Performance-critical interactive tools, embeddable widgets, or lean teams maximizing shipping speed per LOC',
        winnerId: 'svelte',
        rationale: 'Compiler-emitted DOM mutations and SvelteKit progressive enhancement minimize client JS tax.',
      },
    ],
    migrationTriggers: [
      'Adopt React Compiler or state colocation before rewriting a React app solely over wasted re-renders.',
      'Embed Svelte or Web Components for isolated ultra-lightweight third-party SDK widgets.',
    ],
  },
  {
    id: 'go-vs-rust-vs-java',
    title: 'Go vs Rust vs Java',
    domain: 'Backend & Systems Languages',
    skillIds: ['go', 'rust', 'java'],
    summary:
      'Fast-compiling cloud-native concurrency versus zero-GC compile-time memory safety versus enterprise JVM throughput and Virtual Threads.',
    dimensions: [
      {
        dimension: 'Memory & Tail Latency',
        breakdown: {
          go: 'Concurrent low-pause GC (~sub-ms pauses), value structs reduce heap pressure; occasional GC CPU overhead at extreme heap.',
          rust: 'Deterministic RAII + borrow checker with zero GC pauses; flattest p99.99 tail latency and smallest RAM footprint.',
          java: 'Generational ZGC / G1GC + JIT profile-guided optimization; high steady-state throughput with larger base heap.',
        },
      },
      {
        dimension: 'Concurrency Model',
        breakdown: {
          go: 'M:N goroutines + channels + `context.Context` baked into stdlib from day one.',
          rust: 'Zero-cost state-machine `Future`s over Tokio; `Send`/`Sync` traits prevent data races at compile time.',
          java: 'Java 21+ Virtual Threads (Project Loom) giving lightweight blocking-style syntax atop carrier threads.',
        },
      },
      {
        dimension: 'Onboarding & Build Velocity',
        breakdown: {
          go: 'Sub-second incremental builds, single static binary, 1-week team ramp-up.',
          rust: 'Slower clean LLVM/borrow-check builds and steeper lifetime learning curve; eliminates entire bug classes once compiled.',
          java: 'Mature Spring/Kafka/JDBC enterprise ecosystem, world-class JFR/profilers, slower cold start unless GraalVM.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Cloud infrastructure, Kubernetes operators, CLI tools, API gateways, and high-velocity microservices',
        winnerId: 'go',
        rationale: 'Best ratio of throughput, operational simplicity, tiny static container images, and rapid engineer onboarding.',
      },
      {
        constraint: 'Storage engines, proxies, crypto, WASM kernels, or p99.99 latency budgets intolerant of any GC pause',
        winnerId: 'rust',
        rationale: 'Compile-time ownership and data-race freedom deliver C-level speed without memory-corruption CVEs.',
      },
      {
        constraint: 'Complex domain-heavy enterprise backends deeply integrated with Kafka, Flink, Spring, and JDBC ecosystems',
        winnerId: 'java',
        rationale: 'Modern Java 21+ Records + Virtual Threads pair clean ergonomics with unmatched JVM observability (JFR).',
      },
    ],
    migrationTriggers: [
      'Rewrite isolated CPU/GC-bound Go or Java hot paths (compression, tokenization, proxy filters) in Rust rather than rewriting entire CRUD fleets.',
      'Upgrade Java 11/17 thread-pool services to Java 21 Virtual Threads before migrating languages solely for I/O concurrency.',
    ],
  },
  {
    id: 'docker-vs-kubernetes',
    title: 'Docker (Compose / Single-Host) vs Kubernetes',
    domain: 'Container Packaging & Orchestration',
    skillIds: ['docker', 'kubernetes'],
    summary:
      'Understanding OCI container packaging & single-host simplicity versus declarative multi-node cluster orchestration.',
    dimensions: [
      {
        dimension: 'Architectural Role',
        breakdown: {
          docker: 'Builds immutable OCI container images and runs local/single-VM stacks cleanly via Docker Compose.',
          kubernetes: 'Schedules OCI containers across multi-AZ node pools with self-healing, service discovery, and HPA.',
        },
      },
      {
        dimension: 'Operational Overhead',
        breakdown: {
          docker: 'Minimal: one `compose.yaml` + systemd/reverse-proxy; zero control-plane upgrades or CNI/CRD churn.',
          kubernetes: 'High: requires ingress/Gateway API, RBAC, NetworkPolicies, PDBs, Helm/Argo CD, and quarterly version upgrades.',
        },
      },
      {
        dimension: 'High Availability & Scaling',
        breakdown: {
          docker: 'Single-host vertical scale (which easily serves thousands of RPS!) unless paired with external LB + multi-VM automation.',
          kubernetes: 'Automated rolling deploys, pod anti-affinity across AZs, node auto-repair, and horizontal pod autoscaling.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Local developer environments, CI test containers, and early-stage teams (<10 engineers) running 1–5 services',
        winnerId: 'docker',
        rationale: 'Avoids burning months of engineering runway operating cluster control planes before product-market scale.',
      },
      {
        constraint: 'Multi-team platforms needing multi-AZ self-healing, zero-downtime canary rollouts, and elastic autoscaling',
        winnerId: 'kubernetes',
        rationale: 'Standardizes deployment, secret injection, network isolation, and GitOps reconciliation across dozens of workloads.',
      },
    ],
    migrationTriggers: [
      'Graduate from single-host Docker Compose (or managed PaaS) to managed Kubernetes (EKS/GKE) when multi-AZ SLA requirements, multi-service team autonomy, or dynamic GPU/worker autoscaling justify platform investment.',
    ],
  },
  {
    id: 'rest-openapi-vs-grpc-vs-graphql',
    title: 'REST + OpenAPI vs gRPC vs GraphQL',
    domain: 'API Protocols & Contracts',
    skillIds: ['openapi', 'grpc', 'graphql'],
    summary:
      'Resource-oriented HTTP caching and universal partner reach versus binary Protobuf microservice RPC versus client-driven graph queries.',
    dimensions: [
      {
        dimension: 'Wire Format & Transport',
        breakdown: {
          openapi: 'Human-readable JSON over HTTP/1.1, HTTP/2, or HTTP/3 with native CDN/browser `Cache-Control` and `ETag`.',
          grpc: 'Compact binary Protocol Buffers multiplexed over HTTP/2 with unary, server, client, and bidi streaming.',
          graphql: 'Typed query AST (typically POST JSON over HTTP) returning exact client-selected field projections.',
        },
      },
      {
        dimension: 'Contract Evolution & Tooling',
        breakdown: {
          openapi: 'OpenAPI 3.1 specs generate SDKs, docs, and `oasdiff` breaking-change CI checks universally.',
          grpc: '`buf` lint/breaking checks enforce field-number backward compatibility across polyglot backend languages.',
          graphql: 'Introspectable SDL schema with field-level `@deprecated` evolution and persisted query allowlists.',
        },
      },
      {
        dimension: 'Primary Failure Modes',
        breakdown: {
          openapi: 'Over-fetching/under-fetching across chatty mobile screens or undocumented schema drift.',
          grpc: 'Requires L7 HTTP/2 load balancing (Envoy) and gRPC-Web/Connect translation for direct browser calls.',
          graphql: 'Resolver N+1 database storms (without DataLoader), nested query depth DoS, and broken HTTP GET caching.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Public external developer APIs, webhooks, and CDN-cacheable web resources',
        winnerId: 'openapi',
        rationale: 'Every language, curl, webhook receiver, and HTTP cache understands REST + OpenAPI out of the box.',
      },
      {
        constraint: 'Internal service-to-service East-West microservice calls, high QPS, or bidirectional streaming',
        winnerId: 'grpc',
        rationale: '5–10x smaller serialized payloads, strict generated stubs, deadlines propagation, and streaming.',
      },
      {
        constraint: 'BFF aggregating 10+ domain services for complex web/mobile UIs with rapidly evolving screen shapes',
        winnerId: 'graphql',
        rationale: 'Eliminates waterfall round-trips and bespoke per-screen REST endpoints when paired with DataLoader + persisted queries.',
      },
    ],
    migrationTriggers: [
      'Keep REST + OpenAPI at your public edge while adopting gRPC internally between latency-critical backend services.',
      'Lock production GraphQL gateways to Trusted/Persisted Documents if arbitrary ad-hoc query complexity threatens DB stability.',
    ],
  },
  {
    id: 'prisma-vs-drizzle-orm',
    title: 'Prisma vs Drizzle ORM',
    domain: 'TypeScript Database Access',
    skillIds: ['prisma', 'drizzle-orm'],
    summary:
      'Schema-first ergonomic modeling and generated clients versus lightweight zero-codegen SQL-mirroring TypeScript queries.',
    dimensions: [
      {
        dimension: 'Schema & Type Generation',
        breakdown: {
          prisma: 'Dedicated `.prisma` DSL requiring `prisma generate` to emit typed TypeScript client methods.',
          'drizzle-orm': 'Pure TypeScript table definitions inferring types instantaneously with zero code-generation step.',
        },
      },
      {
        dimension: 'Query Execution & Joins',
        breakdown: {
          prisma: 'Expressive nested object filters/writes; verify relationLoadStrategy (`join` vs `query`) on complex reads.',
          'drizzle-orm': '1:1 SQL builder (`select/leftJoin/with`) + Relational Query API guaranteed to emit a single SQL statement.',
        },
      },
      {
        dimension: 'Bundle Size & Edge Cold Starts',
        breakdown: {
          prisma: 'Historically heavier engine footprint (improved via Prisma Serverless/WASM drivers, still larger bundle).',
          'drizzle-orm': 'Tiny ~7 KB pure JS library starting in <1ms inside AWS Lambda, Bun, and Cloudflare Workers.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Edge/Serverless runtimes, SQL-fluent engineers, and strict single-query predictable execution plans',
        winnerId: 'drizzle-orm',
        rationale: 'Zero codegen, negligible cold-start overhead, and transparent SQL mapping.',
      },
      {
        constraint: 'Rapid full-stack CRUD prototyping with non-SQL-specialist teams valuing `.prisma` readability and Prisma Studio',
        winnerId: 'prisma',
        rationale: 'Highly readable declarative schema file and intuitive nested write ergonomics.',
      },
    ],
    migrationTriggers: [
      'Adopt Drizzle ORM on latency-sensitive serverless routes or complex analytical CTE/window endpoints where Prisma falls back to `$queryRaw`.',
    ],
  },
  {
    id: 'nodejs-vs-bun',
    title: 'Node.js vs Bun',
    domain: 'Server-Side JavaScript & TypeScript Runtimes',
    skillIds: ['nodejs', 'bun'],
    summary:
      'Battle-hardened V8 + libuv enterprise ecosystem parity versus JavaScriptCore + Zig all-in-one speed and ergonomics.',
    dimensions: [
      {
        dimension: 'Engine & Startup Profile',
        breakdown: {
          nodejs: 'Google V8 + C++ libuv; battle-tested steady-state JIT optimization and LTS release train.',
          bun: 'WebKit JavaScriptCore + Zig; ~3–4x faster CLI/serverless cold start and native `.ts`/`.tsx` execution.',
        },
      },
      {
        dimension: 'Built-In Toolchain',
        breakdown: {
          nodejs: 'Focused runtime (now adding built-in test runner & `--experimental-strip-types`), paired with pnpm/Vite/Vitest.',
          bun: 'Unified runtime, blazing-fast lockfile package manager, bundler, test runner, and native SQLite/S3/Postgres APIs.',
        },
      },
      {
        dimension: 'Ecosystem & Compliance Maturity',
        breakdown: {
          nodejs: '100% reference compatibility for every npm package, native V8/N-API addon, APM agent, and FIPS compliance baseline.',
          bun: 'Broad Node.js compatibility for modern stacks, though niche V8-internal C++ addons or APM hooks need CI verification.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Mission-critical enterprise backends relying on vendor APM agents, FIPS crypto, or deep Node/V8 native addons',
        winnerId: 'nodejs',
        rationale: 'Canonical reference implementation with multi-year LTS guarantees and zero compatibility surprises.',
      },
      {
        constraint: 'Fast developer inner loops, monorepo installs, standalone compiled CLIs, and greenfield Web-standard Fetch APIs',
        winnerId: 'bun',
        rationale: 'Eliminates transpiler/bundler config tax while slashing CI install and test times.',
      },
    ],
    migrationTriggers: [
      'Use `bun install --frozen-lockfile` in CI right away even while production containers continue running Node.js LTS.',
    ],
  },
  {
    id: 'spark-vs-flink',
    title: 'Apache Spark vs Apache Flink',
    domain: 'Distributed Data & Stream Compute',
    skillIds: ['spark', 'flink'],
    summary:
      'Batch-first micro-batch lakehouse powerhouse versus event-at-a-time low-latency stateful stream processing.',
    dimensions: [
      {
        dimension: 'Execution Paradigm',
        breakdown: {
          spark: 'Bounded RDD/DataFrame DAG stages + Catalyst SQL optimizer; Structured Streaming uses micro-batches.',
          flink: 'Long-running pipelined streaming operators processing individual events with millisecond latency.',
        },
      },
      {
        dimension: 'State & Windowing Semantics',
        breakdown: {
          spark: 'Best for massive shuffle joins, backfills, ML feature batch generation, and Iceberg compaction.',
          flink: 'Best-in-class RocksDB terabyte keyed state, fine-grained timers, session windows, and out-of-order watermarks.',
        },
      },
      {
        dimension: 'Operational Lifecycle',
        breakdown: {
          spark: 'Ephemeral jobs spin up, crunch petabytes on spot instances, commit to Iceberg, and terminate.',
          flink: '24/7 always-on stateful streaming deployment upgraded carefully via savepoints and Kubernetes Operator.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Hourly/daily petabyte lakehouse ELT, large historical backfills, and Iceberg Parquet compaction',
        winnerId: 'spark',
        rationale: 'Adaptive Query Execution (AQE), spot-node resilience, and transient job economics excel on batch shuffles.',
      },
      {
        constraint: 'Sub-second fraud scoring, live anomaly windows, and stateful multi-stream joins with strict event-time SLAs',
        winnerId: 'flink',
        rationale: 'Native event-time timers, incremental RocksDB checkpoints, and millisecond pipelined transport.',
      },
    ],
    migrationTriggers: [
      'Keep Spark (or DuckDB/dbt) for historical backfills and lakehouse compaction while introducing Flink solely for sub-second operational pipelines.',
    ],
  },
  {
    id: 'nginx-vs-envoy',
    title: 'Nginx vs Envoy Proxy',
    domain: 'Reverse Proxies & L7 Load Balancers',
    skillIds: ['nginx', 'envoy'],
    summary:
      'Ultra-lean static web & reverse-proxy workhorse versus dynamic API-driven cloud-native L7 mesh and gateway proxy.',
    dimensions: [
      {
        dimension: 'Configuration Reload Model',
        breakdown: {
          nginx: 'Declarative text files (`nginx.conf`) applied by spawning new worker processes on `nginx -s reload`.',
          envoy: 'Zero-reload dynamic gRPC xDS discovery streams updating routes, endpoints, and mTLS certs in-memory.',
        },
      },
      {
        dimension: 'Observability & Resilience Primitives',
        breakdown: {
          nginx: 'Fast static file sendfile, HTTP caching, TLS termination, and straightforward upstream proxying.',
          envoy: 'Deep built-in histograms, OpenTelemetry tracing, passive outlier ejection, retry budgets, and gRPC L7 routing.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Serving static SPA assets, simple VM reverse proxying, or straightforward TLS/HTTP caching',
        winnerId: 'nginx',
        rationale: 'Tiny memory footprint, human-auditable config file, and decades of rock-solid stability.',
      },
      {
        constraint: 'Kubernetes Gateway API ingress, gRPC load balancing, canary mirroring, or mTLS service mesh',
        winnerId: 'envoy',
        rationale: 'Dynamic xDS endpoint updates and rich L7 circuit-breaking/telemetry built specifically for ephemeral pods.',
      },
    ],
    migrationTriggers: [
      'Migrate Kubernetes ingress from reload-heavy Nginx setups to Envoy Gateway when frequent pod churn causes reload worker accumulation or unbalanced gRPC streams.',
    ],
  },
  {
    id: 'jest-vs-vitest-vs-playwright',
    title: 'Jest vs Vitest vs Playwright',
    domain: 'JavaScript & Web Testing Stack',
    skillIds: ['jest', 'vitest', 'playwright'],
    summary:
      'Legacy Node/React unit test runner versus Vite-native ESM unit/integration speed versus real cross-browser E2E verification.',
    dimensions: [
      {
        dimension: 'Execution Environment',
        breakdown: {
          jest: 'Node.js + VM contexts + jsdom; requires Babel/ts-jest transforms and bespoke ESM configuration.',
          vitest: 'Shares Vite’s instant ESM transform pipeline + worker threads (plus optional browser mode).',
          playwright: 'Drives real headless/headed Chromium, WebKit, and Firefox browsers over DevTools protocols.',
        },
      },
      {
        dimension: 'Primary Testing Layer',
        breakdown: {
          jest: 'Unit & service integration tests in established CommonJS/React codebases.',
          vitest: 'Fast unit, schema, hook, and API handler tests in modern TypeScript & Vite monorepos.',
          playwright: 'Critical end-to-end user journeys, auth flows, visual regressions, and network/accessibility checks.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Fast unit and component tests in any modern TypeScript / ESM / Vite codebase',
        winnerId: 'vitest',
        rationale: 'Jest-compatible `expect`/`vi` API with 3–10x faster watch feedback and zero ESM transpiler headaches.',
      },
      {
        constraint: 'Verifying real browser rendering, cookies, CORS, navigation, and checkout flows before deploy',
        winnerId: 'playwright',
        rationale: 'Auto-waiting locators, isolated browser contexts in milliseconds, and time-travel Trace Viewer artifacts.',
      },
      {
        constraint: 'Maintaining large existing CommonJS or React Native (`jest-expo`) test suites with deep custom matchers',
        winnerId: 'jest',
        rationale: 'Zero-migration stability where Jest’s ecosystem integration is already tuned.',
      },
    ],
    migrationTriggers: [
      'Pair Vitest (80% fast unit/integration tests) with Playwright (20% critical browser E2E journeys) for a balanced testing trophy.',
    ],
  },
  {
    id: 'postgresql-vs-cockroachdb-vs-dynamodb',
    title: 'PostgreSQL vs CockroachDB vs DynamoDB',
    domain: 'Cloud Transactional Storage',
    skillIds: ['postgresql', 'cockroachdb', 'dynamodb'],
    summary:
      'Single-primary relational speed versus multi-region Raft distributed SQL versus hyperscale serverless key-value predictability.',
    dimensions: [
      {
        dimension: 'Consistency & Query Model',
        breakdown: {
          postgresql: 'Full relational SQL, joins, CTEs, and extensions on a single write primary + async/sync replicas.',
          cockroachdb: 'PostgreSQL-compatible distributed SQL with default SERIALIZABLE ACID across Raft ranges.',
          dynamodb: 'Partition-key + sort-key lookups (`GetItem`/`Query`); requires upfront single-table access modeling.',
        },
      },
      {
        dimension: 'Write Latency & Failure Blast Radius',
        breakdown: {
          postgresql: '1–3ms intra-AZ commits; primary failover takes ~15–60 seconds during an instance outage.',
          cockroachdb: 'Raft quorum RTT (2–5ms multi-AZ, higher cross-region); survives node/AZ loss with zero RPO.',
          dynamodb: 'Consistent single-digit millisecond latency at 100k+ RPS with fully managed multi-AZ replication.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: '95% of SaaS products with rich relational queries and <15k write TPS',
        winnerId: 'postgresql',
        rationale: 'Lowest latency, richest SQL capabilities, simplest debugging, and lowest infrastructure bill.',
      },
      {
        constraint: 'Multi-region active-active ledgers requiring relational SQL + zero-RPO regional survivability',
        winnerId: 'cockroachdb',
        rationale: 'Eliminates manual application-level SQL sharding while enforcing serializable consistency.',
      },
      {
        constraint: 'Serverless AWS workloads with well-known key-access patterns needing hands-off elastic scale',
        winnerId: 'dynamodb',
        rationale: 'IAM auth over HTTPS (zero connection pools!) and predictable latency from 10 RPS to 500k RPS.',
      },
    ],
    migrationTriggers: [
      'Exhaust PostgreSQL vertical sizing, index tuning, PgBouncer, and read replicas before paying the cross-node latency tax of distributed databases.',
    ],
  },
  {
    id: 'oauth-jwt-vs-passkeys-webauthn',
    title: 'OAuth 2.0 + JWT vs Passkeys & WebAuthn',
    domain: 'Authentication & Session Architecture',
    skillIds: ['auth-oauth', 'jwt', 'passkeys-webauthn'],
    summary:
      'Understanding how first-party phishing-resistant user authentication (Passkeys) composes with delegated authorization (OAuth) and stateless tokens (JWT).',
    dimensions: [
      {
        dimension: 'Security Problem Solved',
        breakdown: {
          'passkeys-webauthn': 'First-factor/MFA user identity verification using origin-bound FIDO2 public-key signatures.',
          'auth-oauth': 'Delegated authorization & SSO federation (OIDC) issuing scoped tokens without sharing credentials.',
          jwt: 'Compact signed token format (`header.payload.sig`) carrying short-lived claims across API boundaries.',
        },
      },
      {
        dimension: 'Primary Threat Mitigated',
        breakdown: {
          'passkeys-webauthn': 'Neutralizes password breaches, credential stuffing, and real-time AitM TOTP phishing.',
          'auth-oauth': 'Eliminates password sharing with third-party apps via PKCE + Authorization Code flows.',
          jwt: 'Eliminates central session-DB lookup on every microservice hop when verified against cached JWKS.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Authenticating human users directly into your web or mobile product',
        winnerId: 'passkeys-webauthn',
        rationale: 'Cryptographically origin-bound biometrics eliminate phishable passwords and SMS codes.',
      },
      {
        constraint: 'Enterprise Workforce SSO ("Sign in with Google/Okta") or third-party developer API delegation',
        winnerId: 'auth-oauth',
        rationale: 'Standardized OIDC + OAuth 2.1 Authorization Code + PKCE federation.',
      },
      {
        constraint: 'Short-lived (5–15 min) internal service-to-service identity propagation behind an API gateway',
        winnerId: 'jwt',
        rationale: 'Fast local asymmetric signature verification without synchronous auth-DB bottlenecks.',
      },
    ],
    migrationTriggers: [
      'Combine all three cleanly: authenticate the user at your IdP via Passkeys/WebAuthn, complete OIDC PKCE for client sessions, and mint short-lived JWT access tokens for internal APIs.',
    ],
  },
  {
    id: 'terraform-vs-ansible-vs-argocd',
    title: 'Terraform vs Ansible vs Argo CD',
    domain: 'Infrastructure & Deployment Automation',
    skillIds: ['terraform', 'ansible', 'argocd'],
    summary:
      'Declarative cloud resource state provisioning versus procedural OS configuration versus continuous Kubernetes GitOps reconciliation.',
    dimensions: [
      {
        dimension: 'Primary Layer Owned',
        breakdown: {
          terraform: 'Cloud APIs: VPCs, IAM roles, EKS/GKE clusters, RDS databases, S3 buckets, DNS, and KMS keys.',
          ansible: 'Guest OS internals: SSH-based Linux packages, systemd units, sysctl kernel tuning, and bare-metal hosts.',
          argocd: 'In-cluster Kubernetes workloads: Deployments, Helm charts, Kustomize overlays, and progressive rollouts.',
        },
      },
      {
        dimension: 'Drift Reconciliation Model',
        breakdown: {
          terraform: 'Point-in-time `plan` / `apply` against remote state file in CI pipelines.',
          ansible: 'Push-based idempotent YAML playbooks executed on-demand or on cron.',
          argocd: 'Pull-based in-cluster controller continuously reconciling live K8s state back to Git.',
        },
      },
    ],
    winnersByConstraint: [
      {
        constraint: 'Provisioning immutable cloud infrastructure, VPC networking, IAM, and managed data stores',
        winnerId: 'terraform',
        rationale: 'Dependency graph planning and state tracking prevent orphaned cloud resources.',
      },
      {
        constraint: 'Hardening bare-metal Linux servers, on-prem fleets, or golden VM images (with Packer)',
        winnerId: 'ansible',
        rationale: 'Agentless SSH execution over rich OS modules.',
      },
      {
        constraint: 'Deploying and self-healing Kubernetes applications continuously from Git PRs',
        winnerId: 'argocd',
        rationale: 'Eliminates cluster admin credentials in CI runners and heals manual `kubectl edit` drift automatically.',
      },
    ],
    migrationTriggers: [
      'Stop managing rapidly changing application Kubernetes `Deployment` image tags inside Terraform state—let Terraform provision the EKS cluster + IAM, and hand workload delivery to Argo CD.',
    ],
  },
];

export function getComparisonById(id: string): TechComparison | undefined {
  return TECH_COMPARISONS.find((c) => c.id === id);
}

export function getComparisonsForSkill(skillId: string): readonly TechComparison[] {
  return TECH_COMPARISONS.filter((c) => c.skillIds.includes(skillId));
}
