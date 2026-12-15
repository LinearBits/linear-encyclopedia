import type { TechSkillDef } from '../types.js';

export const ADDITION_SKILLS_PART2: readonly TechSkillDef[] = [
  {
    id: 'consensus-raft',
    name: 'Consensus & Raft',
    lexiconName: 'Consensus & Raft',
    kind: 'concept',
    categoryIds: ['architecture', 'database', 'concept'],
    aliases: ['raft', 'paxos', 'quorum', 'leader election', 'etcd'],
    summary:
      'Fault-tolerant distributed consensus protocols (Raft, Paxos) electing leaders and replicating ordered state logs across quorum nodes.',
    description:
      'Consensus algorithms let a cluster of machines agree on a single sequence of state transitions even when nodes crash or networks partition. Raft decomposes consensus into randomized Leader Election, Log Replication via majority quorums (⌊N/2⌋ + 1), and Safety constraints—powering etcd, Consul, CockroachDB, and Kafka KRaft.',
    whenToUse: [
      'Coordinating cluster metadata, leader election, distributed locks, and strongly consistent configuration (etcd, ZooKeeper, KRaft).',
      'Replicated transactional databases requiring linearizable writes across availability zones.',
    ],
    whenNot: [
      'High-throughput stateless request serving or large blob storage—consensus belongs on small control-plane or metadata groups (3 or 5 nodes).',
      'Distributed locking without fencing tokens against stale paused leaders.',
    ],
    pitfalls: [
      {
        title: 'Using even cluster sizes or ignoring quorum math',
        detail:
          'A 4-node cluster tolerates only 1 failure (same as 3 nodes) because majority quorum of 4 is 3; always deploy odd sizes (3, 5, 7).',
      },
      {
        title: 'Split-brain writes without fencing tokens',
        detail:
          'A GC-paused old leader can wake up and overwrite storage unless downstream resources reject stale monotonically increasing fencing tokens.',
      },
      {
        title: 'Serving stale local reads as linearizable',
        detail:
          'Reading directly from a follower or unverified leader risks stale state; linearizable reads require ReadIndex/quorum heartbeat or leases.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain how Raft guarantees only one leader per term and why odd node counts (3, 5) are standard.',
        notes:
          'Candidates increment term, vote once per term, and need majority (N/2 + 1) votes; two majorities always overlap in at least one node. Even counts increase quorum cost without gaining extra fault tolerance.',
      },
      {
        prompt: 'What is a fencing token and why can a distributed lock alone fail to prevent corruption?',
        notes:
          'A client holding a lease can pause (GC/VM stall) until its lock expires, then execute a write; a monotonic term/epoch token checked by storage rejects the stale writer.',
      },
    ],
    cheatSheet: [
      { term: 'Term', meaning: 'Monotonic logical clock epoch with at most one elected Raft leader.' },
      { term: 'Quorum (⌊N/2⌋+1)', meaning: 'Minimum overlapping majority required to commit entries or elect leaders.' },
      { term: 'Fencing Token', meaning: 'Monotonic sequence number proving a writer holds the newest lease/term.' },
      { term: 'ReadIndex', meaning: 'Leader confirms quorum leadership via heartbeat before serving a linearizable read.' },
    ],
    docsUrl: 'https://raft.github.io/',
    usageExamples: [
      {
        title: 'Fencing token validation in storage layer',
        lang: 'sql',
        code: '-- Reject writes from a paused stale leader whose epoch is older\nUPDATE ledger_state\nSET balance = $1, fencing_epoch = $2\nWHERE account_id = $3 AND fencing_epoch < $2;',
        note: 'Turns advisory distributed leases into strict storage-enforced mutual exclusion.',
      },
      {
        title: 'Safe etcd lease-backed leader election pattern',
        lang: 'go',
        code: 'lease, _ := client.Grant(ctx, 10) // 10s TTL\nsess, _ := concurrency.NewSession(client, concurrency.WithLease(lease.ID))\nelection := concurrency.NewElection(sess, "/leaders/scheduler")\nif err := election.Campaign(ctx, instanceID); err == nil {\n  // Use election.Rev() as monotonic fencing token for downstream writes\n}',
        note: 'Associates leadership with an expiring lease and exposes a monotonic revision token.',
      },
    ],
    reviewPoints: [
      {
        point: 'Quorum overlap',
        detail: 'Any write quorum and read/election quorum share at least one up-to-date voter.',
      },
      {
        point: 'Sub-problems of Raft',
        detail: 'Leader election, log replication, and safety (up-to-date log election restriction).',
      },
      {
        point: 'Cross-AZ placement',
        detail: 'Spread 3 or 5 Raft voters across 3 distinct failure domains (AZs) to survive zone loss.',
      },
      {
        point: 'Fencing over timing assumptions',
        detail: 'Clocks and process pauses lie; monotonic epoch numbers enforce correctness.',
      },
    ],
    productionChecklist: [
      'Deploy consensus clusters with 3 or 5 odd-numbered nodes spread across independent availability zones.',
      'Pass monotonic fencing tokens/revisions to downstream storage whenever locks guard critical mutations.',
      'Monitor leader election churn, disk fsync latency (WAL), and snapshot compaction duration.',
    ],
    related: [
      { toId: 'distributed-systems', kind: 'depends_on' },
      { toId: 'kubernetes', kind: 'related' },
      { toId: 'kafka', kind: 'related' },
      { toId: 'postgresql', kind: 'related' },
    ],
    icon: 'Layers',
  },
  {
    id: 'cdc',
    name: 'Change Data Capture (CDC)',
    lexiconName: 'CDC',
    kind: 'concept',
    categoryIds: ['data', 'database', 'architecture'],
    aliases: ['debezium', 'wal streaming', 'change data capture', 'outbox'],
    summary:
      'Streaming committed database row inserts, updates, and deletes directly from the transaction log into downstream search, caches, and lakes.',
    description:
      'CDC tails the database write-ahead log or binlog (e.g., PostgreSQL logical replication via Debezium) to emit ordered change events without polling tables or risking dual-write inconsistency. It powers cache invalidation, Elasticsearch indexing, analytics ingestion, and Transactional Outbox relays.',
    whenToUse: [
      'Syncing OLTP database changes reliably into Elasticsearch, Redis caches, ClickHouse, or Iceberg data lakes.',
      'Implementing the Transactional Outbox pattern via log tailing instead of polling.',
    ],
    whenNot: [
      'Polling updated_at columns with SELECT queries that miss hard deletes and skew under clock drift.',
      'Leaking internal physical database table schemas directly as public cross-team domain contracts without an outbox/mapping layer.',
    ],
    pitfalls: [
      {
        title: 'Unbounded replication slot retaining WAL until disk fills',
        detail:
          'If a Postgres CDC connector stops for days, inactive logical replication slots keep WAL segments on primary disk until storage hits 100%.',
      },
      {
        title: 'Coupling downstream consumers to internal table DDL',
        detail:
          'Column renames break downstream pipelines unless emitted via stable Outbox events or versioned schema registry contracts.',
      },
      {
        title: 'Non-idempotent sinks under at-least-once snapshot + stream handoff',
        detail:
          'Initial snapshots and WAL restarts replay overlapping LSNs; sinks must deduplicate by primary key + LSN/version.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Compare log-based CDC (Debezium + WAL) vs query-based polling vs application dual-writes.',
        notes:
          'Dual-writes diverge on crash; query polling misses hard deletes and hits OLTP DB with read load; log-based CDC captures committed inserts/updates/deletes in order with minimal primary overhead.',
      },
      {
        prompt: 'How do you combine CDC with the Transactional Outbox pattern cleanly?',
        notes:
          'Services write clean versioned domain events into an outbox table in the same ACID transaction; Debezium tails only the outbox WAL to Kafka, avoiding exposing internal tables.',
      },
    ],
    cheatSheet: [
      { term: 'Logical Replication / WAL', meaning: 'Postgres decoded transaction stream (pgoutput) feeding CDC connectors.' },
      { term: 'LSN / Binlog Offset', meaning: 'Monotonic log position enabling resumable replay and sink deduplication.' },
      { term: 'Debezium', meaning: 'Open-source CDC platform streaming Postgres, MySQL, MongoDB changes to Kafka.' },
      { term: 'Replication Slot Lag', meaning: 'Critical metric tracking retained WAL bytes before primary disk exhaustion.' },
    ],
    docsUrl: 'https://debezium.io/documentation/reference/stable/',
    usageExamples: [
      {
        title: 'Transactional Outbox table for clean CDC domain events',
        lang: 'sql',
        code: 'CREATE TABLE public.outbox_events (\n  id         uuid PRIMARY KEY,\n  topic      text NOT NULL,\n  agg_key    text NOT NULL,\n  payload    jsonb NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now()\n);',
        note: 'Application transactions insert into business tables + outbox_events atomically; CDC streams only outbox_events.',
      },
      {
        title: 'PostgreSQL publication for Debezium pgoutput',
        lang: 'sql',
        code: '-- Enable logical replication (wal_level = logical)\nCREATE PUBLICATION app_outbox_pub FOR TABLE public.outbox_events;\nSELECT slot_name, active, pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) AS lag_bytes\nFROM pg_replication_slots;',
        note: 'Monitors exact retained WAL bytes so stalled connectors never fill primary disk silently.',
      },
    ],
    reviewPoints: [
      {
        point: 'Single source of commit truth',
        detail: 'Transaction logs capture only committed changes in exact commit order.',
      },
      {
        point: 'Outbox over raw table exposure',
        detail: 'Stream stable event schemas from an outbox table rather than leaking internal normalized schemas.',
      },
      {
        point: 'WAL retention safety',
        detail: 'Set max_slot_wal_keep_size and alert on replication slot lag continuously.',
      },
      {
        point: 'Idempotent consumers',
        detail: 'Snapshot + streaming transitions guarantee at-least-once delivery, not exactly-once.',
      },
    ],
    productionChecklist: [
      'Configure max_slot_wal_keep_size and page on replication slot lag so downed CDC connectors cannot fill primary disk.',
      'Use an outbox table or versioned Avro/JSON Schema contracts to isolate consumers from internal table refactors.',
      'Make downstream CDC sinks idempotent using primary keys + monotonic LSN/event versions.',
    ],
    related: [
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'kafka', kind: 'pairs_with' },
      { toId: 'event-driven', kind: 'pairs_with' },
      { toId: 'elasticsearch', kind: 'pairs_with' },
      { toId: 'mongodb', kind: 'pairs_with' },
    ],
    icon: 'Waves',
  },
  {
    id: 'temporal',
    name: 'Temporal & Durable Execution',
    lexiconName: 'Temporal',
    kind: 'platform',
    categoryIds: ['backend', 'architecture', 'data'],
    aliases: ['temporal.io', 'durable execution', 'workflow engine'],
    summary:
      'Durable execution platform turning long-running multi-step workflows, retries, timers, and sagas into fault-tolerant deterministic code.',
    description:
      'Temporal records every workflow step (timers, activity completions, signals) in an append-only event history. If a worker crashes mid-execution—minutes or months into a workflow—another worker replays the deterministic workflow function from history to recover exact local variables and continue seamlessly.',
    whenToUse: [
      'Multi-service billing, onboarding, provisioning, and saga compensations requiring days-long waits and exact retry state.',
      'Replacing fragile cron + database state-machine polling loops with inspectable durable workflows.',
    ],
    whenNot: [
      'Sub-10ms synchronous user-facing CRUD reads or bulk streaming ETL pipelines.',
      'Performing non-deterministic calls (Date.now(), Math.random(), direct HTTP) inside workflow code instead of Activities.',
    ],
    pitfalls: [
      {
        title: 'Non-deterministic edits breaking active workflow history replay',
        detail:
          'Changing control flow for already-running workflows causes Nondeterminism errors unless gated with workflow.Patched / versioning.',
      },
      {
        title: 'Direct I/O inside workflow functions instead of Activities',
        detail:
          'During replay after crash, workflow functions re-execute; all network/DB side effects must live inside Activities.',
      },
      {
        title: 'Unbounded event history growth on infinite loops',
        detail:
          'Long-running actor loops must periodically call ContinueAsNew to truncate history size.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Temporal replay recover in-flight local code state after a worker process crashes?',
        notes:
          'The server stores an ordered Event History of activity results and timers; a new worker re-executes the deterministic workflow code, feeding recorded results from history without re-running completed activities.',
      },
      {
        prompt: 'When would you choose Temporal over Kafka + database state machines for a Saga?',
        notes:
          'Temporal provides built-in durable timers, retries, heartbeats, cancellation/compensation stacks, and visual execution traces without hand-building outboxes and cron sweepers.',
      },
    ],
    cheatSheet: [
      { term: 'Workflow', meaning: 'Deterministic orchestration code whose state survives crashes via event replay.' },
      { term: 'Activity', meaning: 'Side-effecting I/O step (API/DB call) with automatic retries and timeouts.' },
      { term: 'Signal / Query', meaning: 'Send external state updates into or read state out of a running workflow.' },
      { term: 'ContinueAsNew', meaning: 'Atomically resets event history for perpetual/cyclic workflows.' },
    ],
    docsUrl: 'https://docs.temporal.io/',
    usageExamples: [
      {
        title: 'Order saga with compensation in Go',
        lang: 'go',
        code: 'func OrderWorkflow(ctx workflow.Context, order OrderInput) error {\n  ao := workflow.ActivityOptions{StartToCloseTimeout: 30 * time.Second}\n  ctx = workflow.WithActivityOptions(ctx, ao)\n  if err := workflow.ExecuteActivity(ctx, ReserveInventory, order).Get(ctx, nil); err != nil {\n    return err\n  }\n  if err := workflow.ExecuteActivity(ctx, ChargeCard, order).Get(ctx, nil); err != nil {\n    _ = workflow.ExecuteActivity(ctx, ReleaseInventory, order).Get(ctx, nil)\n    return err\n  }\n  return nil\n}',
        note: 'If the worker crashes between ReserveInventory and ChargeCard, replay resumes directly at ChargeCard.',
      },
      {
        title: 'Idempotent Activity with StartToClose + Heartbeat',
        lang: 'typescript',
        code: 'export async function transcodeVideo(jobId: string): Promise<void> {\n  for (let pct = 0; pct <= 100; pct += 20) {\n    await processChunk(jobId, pct);\n    Context.current().heartbeat(pct); // detects stalled worker quickly\n  }\n}',
        note: 'Heartbeats let Temporal detect hung long-running activities in seconds rather than waiting for full timeout.',
      },
    ],
    reviewPoints: [
      {
        point: 'Determinism invariant',
        detail: 'Use workflow SDK time, RNG, and UUID helpers inside workflows; isolate side effects in Activities.',
      },
      {
        point: 'Activity idempotency',
        detail: 'Temporal guarantees at-least-once activity execution on timeouts; key mutations by workflow/activity ID.',
      },
      {
        point: 'Safe code evolution',
        detail: 'Version workflow logic changes with Patching/Build IDs while long workflows remain open.',
      },
      {
        point: 'Timeouts & heartbeats',
        detail: 'Always configure StartToCloseTimeout and HeartbeatTimeout on long tasks.',
      },
    ],
    productionChecklist: [
      'Ensure every Activity performing external mutations uses an idempotency key derived from WorkflowID + ActivityID.',
      'Gate workflow logic changes with Temporal Patching / Worker Versioning when old executions are still in flight.',
      'Set explicit StartToCloseTimeout, ScheduleToCloseTimeout, and retry policies (non-retryable error types) on every activity.',
    ],
    related: [
      { toId: 'microservices', kind: 'pairs_with' },
      { toId: 'event-driven', kind: 'alternative' },
      { toId: 'go', kind: 'pairs_with' },
      { toId: 'typescript', kind: 'pairs_with' },
    ],
    icon: 'Workflow',
  },
  {
    id: 'iceberg',
    name: 'Apache Iceberg',
    lexiconName: 'Apache Iceberg',
    kind: 'tool',
    categoryIds: ['data', 'database'],
    aliases: ['iceberg', 'lakehouse', 'open table format'],
    summary:
      'Open-source lakehouse table format bringing ACID transactions, time travel, schema evolution, and hidden partitioning to Parquet on object storage.',
    description:
      'Apache Iceberg tracks immutable Parquet/ORC data files in an atomic snapshot tree stored alongside object storage (S3/GCS). Multiple engines (Spark, Trino, DuckDB, Snowflake, BigQuery) safely read and write the same tables concurrently with zero-copy schema evolution, partition evolution, and snapshot rollback.',
    whenToUse: [
      'Building multi-engine open data lakehouses on S3/GCS with ACID commits, time travel, and Parquet compaction.',
      'Eliminating Hive metastore directory listing bottlenecks and brittle manual partition paths.',
    ],
    whenNot: [
      'Sub-10ms OLTP row mutations and transactional user sessions (use PostgreSQL or DynamoDB).',
      'Small single-team datasets under a few GB where DuckDB over plain Parquet or Postgres suffices.',
    ],
    pitfalls: [
      {
        title: 'Small-file explosion from streaming micro-batches',
        detail:
          'Writing tiny Parquet files every few seconds degrades planning and reads; run periodic rewrite_data_files compaction and expire_snapshots.',
      },
      {
        title: 'Unexpired orphan snapshots leaking object-storage bills',
        detail:
          'Snapshot time travel retains deleted data files indefinitely until expire_snapshots and remove_orphan_files run.',
      },
      {
        title: 'Merge-on-Read delete files degrading read scans',
        detail:
          'Accumulated positional/equality delete files slow readers unless rewritten during background compaction.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Apache Iceberg achieve ACID commits and hidden partitioning over immutable object storage?',
        notes:
          'An atomic catalog pointer swap advances the current metadata JSON -> manifest list -> manifest files pointing to immutable Parquet files; partition transforms live in metadata so queries prune without needing derived partition columns.',
      },
      {
        prompt: 'Compare Copy-on-Write (CoW) vs Merge-on-Read (MoR) in Iceberg updates and deletes.',
        notes:
          'CoW rewrites affected Parquet files on write (fast reads, slower writes); MoR writes lightweight delete files for fast upserts/streaming and merges at read time until compacted.',
      },
    ],
    cheatSheet: [
      { term: 'Snapshot', meaning: 'Immutable point-in-time table state enabling time travel and atomic swaps.' },
      { term: 'Hidden Partitioning', meaning: 'Partition transforms (days(ts), bucket(16, id)) applied transparently on filter pushdown.' },
      { term: 'Manifest List / File', meaning: 'Metadata tree indexing Parquet files with min/max column statistics for pruning.' },
      { term: 'Compaction', meaning: 'Rewrites small Parquet and delete files into optimal ~128–512 MB files.' },
    ],
    docsUrl: 'https://iceberg.apache.org/docs/latest/',
    usageExamples: [
      {
        title: 'Create Iceberg table with hidden partitioning (Spark SQL)',
        lang: 'sql',
        code: 'CREATE TABLE lake.events (\n  event_id   STRING,\n  tenant_id  BIGINT,\n  created_at TIMESTAMP,\n  payload    STRING\n)\nUSING iceberg\nPARTITIONED BY (days(created_at), bucket(16, tenant_id));',
        note: 'Queries filtering WHERE created_at >= ... prune partitions automatically without extra date columns.',
      },
      {
        title: 'Time-travel query and snapshot maintenance',
        lang: 'sql',
        code: '-- Query table as of a prior timestamp\nSELECT count(*) FROM lake.events TIMESTAMP AS OF \'2026-11-28 00:00:00\';\n\n-- Compact small files and expire snapshots older than 7 days\nCALL lake.system.rewrite_data_files(table => \'events\');\nCALL lake.system.expire_snapshots(table => \'events\', older_than => TIMESTAMP \'2026-11-22 00:00:00\');',
        note: 'Maintains fast query planning and bounds S3/GCS storage growth.',
      },
    ],
    reviewPoints: [
      {
        point: 'Atomic catalog swap',
        detail: 'Optimistic concurrency compares metadata pointers in the Iceberg catalog before commit.',
      },
      {
        point: 'File-level pruning',
        detail: 'Manifest min/max bounds skip irrelevant Parquet files before touching data blocks.',
      },
      {
        point: 'Schema & partition evolution',
        detail: 'Add/rename columns via field IDs and change partition granularity without rewriting old files.',
      },
      {
        point: 'Lifecycle compaction',
        detail: 'Schedule data-file compaction and snapshot expiration as core production hygiene.',
      },
    ],
    productionChecklist: [
      'Schedule automated Iceberg rewrite_data_files compaction, expire_snapshots, and remove_orphan_files jobs.',
      'Align write sort order (write.distribution-mode) with frequent query filter columns for tight min/max pruning.',
      'Use an atomic transactional Iceberg catalog (REST Catalog, Nessie, Glue) rather than raw filesystem locks.',
    ],
    related: [
      { toId: 'spark', kind: 'pairs_with' },
      { toId: 'duckdb', kind: 'pairs_with' },
      { toId: 'bigquery', kind: 'related' },
      { toId: 'snowflake', kind: 'related' },
    ],
    icon: 'Database',
  },
  {
    id: 'neo4j',
    name: 'Neo4j & Graph Databases',
    lexiconName: 'Neo4j',
    kind: 'database',
    categoryIds: ['database', 'data'],
    aliases: ['graph db', 'cypher', 'property graph'],
    summary:
      'Native labeled-property graph database built on index-free adjacency for sub-second multi-hop relationship queries.',
    description:
      'Neo4j stores nodes, directed typed relationships, and properties directly as connected pointer structures (index-free adjacency). Unlike relational join tables whose latency degrades exponentially with hop depth, Neo4j traverses 3–6+ relationship hops (fraud rings, permissions graphs, supply chains, GraphRAG) in time proportional only to the traversed subgraph.',
    whenToUse: [
      'Fraud detection rings, identity/RBAC authorization graphs, dependency lineage, and GraphRAG knowledge graphs.',
      'Workloads dominated by variable-depth multi-hop pathfinding (shortest path, reachability, cycles).',
    ],
    whenNot: [
      'Bulk analytical aggregations over millions of flat rows (use ClickHouse, BigQuery, or DuckDB).',
      'Standard 1–2 hop transactional CRUD where PostgreSQL joins + indexes are simpler and more cost-effective.',
    ],
    pitfalls: [
      {
        title: 'Supernode traversals exploding fan-out',
        detail:
          'Traversing a celebrity/hub node with millions of edges pulls huge neighborhoods into heap unless filtered by relationship type and direction.',
      },
      {
        title: 'Unbounded variable-length path queries (*)',
        detail:
          'Writing MATCH (a)-[*]->(b) without an explicit upper hop bound (*1..4) triggers exponential graph scans.',
      },
      {
        title: 'Missing starting-node indexes',
        detail:
          'Index-free adjacency accelerates hops once you have a node, but finding the starting node still requires a B-tree/range index.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain index-free adjacency and why graph databases outperform SQL recursive CTEs on deep traversals.',
        notes:
          'Each node stores direct physical pointers to its adjacent relationships, making each hop O(degree) independent of total table size—whereas SQL index joins perform global B-tree probes at every recursive hop.',
      },
      {
        prompt: 'How do you handle supernodes (skewed high-degree vertices) in graph modeling?',
        notes:
          'Split generic relationships into specific typed/time-bucketed edges (e.g., :PURCHASED_2026_11), enforce direction, and limit hop depth + degree.',
      },
    ],
    cheatSheet: [
      { term: 'Cypher', meaning: 'Declarative ASCII-art graph query language: (u:User)-[:FOLLOWS]->(v:User).' },
      { term: 'Index-Free Adjacency', meaning: 'Nodes directly point to neighbor records; traversal avoids global index lookups.' },
      { term: 'MERGE vs CREATE', meaning: 'MERGE matches-or-creates idempotently; CREATE always inserts new nodes/edges.' },
      { term: 'GraphRAG', meaning: 'Combines vector similarity entry points with multi-hop graph context retrieval.' },
    ],
    docsUrl: 'https://neo4j.com/docs/',
    usageExamples: [
      {
        title: 'Bounded fraud-ring detection in Cypher',
        lang: 'cypher',
        code: 'MATCH (a:Account {id: $acctId})-[:USES_DEVICE|SHARES_CARD*1..4]-(other:Account)\nWHERE other <> a AND other.flagged = true\nRETURN DISTINCT other.id, other.riskScore\nLIMIT 25;',
        note: 'Bounded hop depth (*1..4) and indexed starting node find linked flagged accounts without full-graph scans.',
      },
      {
        title: 'Idempotent upsert with MERGE',
        lang: 'cypher',
        code: 'MERGE (u:User {id: $userId})\nON CREATE SET u.createdAt = datetime()\nMERGE (r:Role {name: $role})\nMERGE (u)-[:HAS_ROLE]->(r);',
        note: 'Safely creates nodes and edges without duplicating relationships on retries.',
      },
    ],
    reviewPoints: [
      {
        point: 'Property graph model',
        detail: 'Nodes carry labels & props; relationships are typed, directed, and carry props.',
      },
      {
        point: 'Anchor + hop discipline',
        detail: 'Always index starting lookup keys and bound variable-length path hops.',
      },
      {
        point: 'Degree modeling',
        detail: 'Promote high-cardinality attributes to nodes carefully while splitting supernode edges.',
      },
      {
        point: 'Graph + Vector pairing',
        detail: 'Hybrid GraphRAG fuses vector seed retrieval with structured multi-hop context.',
      },
    ],
    productionChecklist: [
      'Create unique constraints/indexes on all starting lookup properties (e.g., User.id) before running MERGE queries.',
      'Cap variable-length path queries (*1..N) and inspect PROFILE/EXPLAIN plans for Expand(All) bottlenecks.',
      'Size pagecache + heap memory deliberately and guard against supernode traversals in query timeouts.',
    ],
    related: [
      { toId: 'postgresql', kind: 'alternative' },
      { toId: 'vector-databases', kind: 'pairs_with' },
      { toId: 'rag', kind: 'pairs_with' },
      { toId: 'sql', kind: 'related' },
    ],
    icon: 'Network',
  },
  {
    id: 'tanstack-query',
    name: 'TanStack Query',
    lexiconName: 'TanStack Query',
    kind: 'library',
    categoryIds: ['frontend'],
    aliases: ['react query', '@tanstack/react-query', 'swr'],
    summary:
      'Asynchronous server-state management library automating caching, request deduplication, background revalidation, and optimistic UI updates.',
    description:
      'TanStack Query separates asynchronous server cache from local/global UI state. Keyed by hierarchical queryKeys, it deduplicates concurrent component requests, serves stale-while-revalidate caches, cancels stale AbortSignals, manages pagination/infinite scroll, and rolls back optimistic mutations cleanly.',
    whenToUse: [
      'React/Vue/Svelte apps fetching, caching, polling, and mutating remote API data.',
      'Replacing handwritten useEffect + useState loading/error/race-condition boilerplate.',
    ],
    whenNot: [
      'Purely synchronous local UI state (modals, form drafts, drag state) that belongs in React state or Zustand.',
      'Mirroring server query responses redundantly into Redux slices manually.',
    ],
    pitfalls: [
      {
        title: 'Unstable or incomplete query keys causing missed cache invalidation',
        detail:
          'Every filter/parameter used inside queryFn must appear in queryKey so entries do not overwrite each other.',
      },
      {
        title: 'Setting staleTime: 0 unknowingly triggering storms on mount',
        detail:
          'Default staleTime is 0ms, meaning every mount refetches in background; tune staleTime deliberately for stable data.',
      },
      {
        title: 'Optimistic updates without rollback snapshots',
        detail:
          'Cancel outgoing queries in onMutate, snapshot prior cache, restore in onError, and always invalidate in onSettled.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why is server state fundamentally different from client state, and how does stale-while-revalidate work?',
        notes:
          'Server state is asynchronously owned remotely, shared, and potentially out-of-date; SWR paints cached data immediately for instant UX while revalidating silently in background based on staleTime.',
      },
      {
        prompt: 'Walk through implementing an optimistic update with safe rollback on failure.',
        notes:
          'onMutate calls cancelQueries, snapshots previous data via getQueryData, optimistically writes setQueryData, returns context for onError rollback, and calls invalidateQueries in onSettled.',
      },
    ],
    cheatSheet: [
      { term: 'queryKey', meaning: 'Serializable dependency array uniquely identifying cached server data.' },
      { term: 'staleTime vs gcTime', meaning: 'How long cached data stays fresh vs how long inactive data stays in memory.' },
      { term: 'invalidateQueries', meaning: 'Marks matching query keys stale and triggers background refetch.' },
      { term: 'AbortSignal', meaning: 'Passed to queryFn automatically to cancel outdated requests on key change/unmount.' },
    ],
    docsUrl: 'https://tanstack.com/query/latest/docs/framework/react/overview',
    usageExamples: [
      {
        title: 'Cancelable query with explicit staleTime',
        lang: 'tsx',
        code: 'const { data, isPending } = useQuery({\n  queryKey: ["skills", filter],\n  staleTime: 60_000,\n  queryFn: ({ signal }) => fetchSkills(filter, { signal }),\n});',
        note: 'Deduplicates concurrent callers with the same filter and aborts obsolete fetches automatically.',
      },
      {
        title: 'Optimistic mutation with rollback',
        lang: 'tsx',
        code: 'useMutation({\n  mutationFn: toggleBookmark,\n  onMutate: async (id) => {\n    await qc.cancelQueries({ queryKey: ["bookmarks"] });\n    const prev = qc.getQueryData<string[]>(["bookmarks"]);\n    qc.setQueryData<string[]>(["bookmarks"], (old = []) => [...old, id]);\n    return { prev };\n  },\n  onError: (_err, _id, ctx) => qc.setQueryData(["bookmarks"], ctx?.prev),\n  onSettled: () => qc.invalidateQueries({ queryKey: ["bookmarks"] }),\n});',
        note: 'Prevents race overwrites and guarantees cache convergence even when the server returns an error.',
      },
    ],
    reviewPoints: [
      {
        point: 'Key-driven caching',
        detail: 'Treat queryKey like a useEffect dependency array for your fetcher parameters.',
      },
      {
        point: 'staleTime vs gcTime',
        detail: 'Tune freshness separately from garbage-collection eviction of unmounted queries.',
      },
      {
        point: 'Deduplication & cancellation',
        detail: 'Forward signal to fetch so rapid typing never leaks stale completions.',
      },
      {
        point: 'Clean mutation sync',
        detail: 'Invalidate or update normalized query caches in onSuccess/onSettled.',
      },
    ],
    productionChecklist: [
      'Forward the AbortSignal from queryFn to fetch/Axios to prevent out-of-order response races.',
      'Centralize hierarchical queryKey factories so mutations invalidate exact subtrees reliably.',
      'Configure deliberate retry policies (skip retrying 401/403/404) and global error boundaries.',
    ],
    related: [
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'trpc', kind: 'pairs_with' },
      { toId: 'redux', kind: 'alternative' },
    ],
    icon: 'Zap',
  },
  {
    id: 'web-performance',
    name: 'Web Performance & Core Web Vitals',
    lexiconName: 'Web Performance',
    kind: 'concept',
    categoryIds: ['frontend', 'observability', 'concept'],
    aliases: ['core web vitals', 'cwv', 'lcp', 'inp', 'cls'],
    summary:
      'Engineering fast loading, responsive interaction, and visual stability in browsers measured by LCP, INP, and CLS.',
    description:
      'Web performance governs how quickly users see primary content (Largest Contentful Paint ≤ 2.5s), how fast the UI responds to input (Interaction to Next Paint ≤ 200ms), and whether layouts jump during load (Cumulative Layout Shift ≤ 0.1). Optimizing CWV requires eliminating render-blocking assets, splitting JS bundles, prioritizing hero media, and breaking up long main-thread tasks.',
    whenToUse: [
      'Optimizing landing pages, SPAs, and interactive editors for SEO rankings, retention, and mobile users.',
      'Diagnosing slow cold loads, janky typing/scrolling, or layout shifts using field RUM telemetry and Lighthouse.',
    ],
    whenNot: [
      'Micro-optimizing off-screen code while shipping multi-megabyte unsplit JavaScript bundles on initial load.',
      'Measuring only synthetic fast-desktop Lighthouse scores while ignoring real-user p75 mobile field data.',
    ],
    pitfalls: [
      {
        title: 'Lazy-loading the LCP hero image',
        detail:
          'Putting loading="lazy" on above-the-fold hero images delays discovery; preload them or set fetchpriority="high".',
      },
      {
        title: 'Missing image/slot dimensions causing CLS',
        detail:
          'Images or async banners without width/height or aspect-ratio push content down after hydration.',
      },
      {
        title: 'Long synchronous JS tasks hurting INP',
        detail:
          'Tasks over 50ms block paint frames after user clicks; defer non-critical work and keep event handlers lean.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain LCP, INP, and CLS—what causes each to degrade and how do you fix them?',
        notes:
          'LCP: slow TTFB, render-blocking CSS/JS, late hero resource discovery (fix via SSR/CDN, inline critical CSS, fetchpriority="high"). INP: >50ms main-thread blocks during handlers (code-split, yield, avoid heavy re-renders). CLS: unsized media/fonts/late banners (reserve aspect-ratio/min-height, font-display: swap).',
      },
      {
        prompt: 'Why is INP replacing FID, and how does hydration affect interactivity?',
        notes:
          'FID only measured first input delay; INP measures the worst-case p98 latency across ALL interactions (input delay + processing + presentation). Large hydration work blocks main thread immediately after paint.',
      },
    ],
    cheatSheet: [
      { term: 'LCP (≤ 2.5s)', meaning: 'Time until largest above-the-fold image or text block paints.' },
      { term: 'INP (≤ 200ms)', meaning: 'Responsiveness from user interaction until the next visual frame paints.' },
      { term: 'CLS (≤ 0.1)', meaning: 'Sum of unexpected layout shifts during page lifetime.' },
      { term: 'fetchpriority="high"', meaning: 'Browser hint elevating critical hero image ahead of secondary scripts.' },
    ],
    docsUrl: 'https://web.dev/articles/vitals',
    usageExamples: [
      {
        title: 'Reserve dimensions & prioritize LCP hero image',
        lang: 'html',
        code: '<img\n  src="/assets/hero.w1200.avif"\n  srcset="/assets/hero.w800.avif 800w, /assets/hero.w1200.avif 1200w"\n  sizes="(max-width: 768px) 100vw, 960px"\n  width="1200" height="675"\n  fetchpriority="high"\n  decoding="async"\n  alt="Memory room architectural plate" />',
        note: 'Locks aspect ratio to prevent CLS=0 and tells the preload scanner to fetch immediately.',
      },
      {
        title: 'Keep animations GPU-composited without layout thrashing',
        lang: 'css',
        code: '.card {\n  transition: transform 160ms ease, opacity 160ms ease;\n  content-visibility: auto;\n  contain-intrinsic-size: 0 240px;\n}',
        note: 'Skips off-screen layout/paint work while reserving scroll height and animating compositor properties only.',
      },
    ],
    reviewPoints: [
      {
        point: 'Field p75 over synthetic',
        detail: 'Optimize real user CrUX/RUM 75th-percentile metrics on mid-tier mobile connections.',
      },
      {
        point: 'Critical rendering path',
        detail: 'Minimize initial JS closure and render-blocking CSS before first contentful paint.',
      },
      {
        point: 'Main-thread budget (<50ms)',
        detail: 'Break up heavy parses, virtualization, and hydration to protect INP.',
      },
      {
        point: 'Reserve space early',
        detail: 'Always declare width/height or min-height placeholders for async media and embeds.',
      },
    ],
    productionChecklist: [
      'Enforce initial JS/CSS gzip bundle budgets and route-level code splitting in CI.',
      'Ensure above-the-fold LCP media never uses loading="lazy" and sets explicit width/height attributes.',
      'Track field p75 LCP, INP, and CLS alongside backend TTFB rather than relying solely on local DevTools.',
    ],
    related: [
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'nextjs', kind: 'pairs_with' },
      { toId: 'vite', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'related' },
    ],
    icon: 'Activity',
  },
];
