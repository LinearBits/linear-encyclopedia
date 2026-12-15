import type { TechSkillDef } from './types.js';

export const DATABASES: readonly TechSkillDef[] = [
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    lexiconName: 'PostgreSQL',
    kind: 'database',
    categoryIds: ['database', 'data'],
    aliases: ['postgres', 'pg'],
    summary: 'Advanced open-source relational database — the default choice for new backends.',
    description:
      'PostgreSQL is a feature-rich, standards-compliant relational database with strong ACID guarantees, rich types (JSONB, arrays, ranges), extensions, and sophisticated indexing and query planning. It is the usual default for new application backends that need relational integrity without locking into a proprietary engine.',
    whenToUse: [
      'Primary OLTP store for apps that need ACID transactions, joins, and constraints.',
      'Workloads that mix relational data with JSONB, full-text search, or geospatial (PostGIS).',
    ],
    whenNot: ['Ultra-simple key-value caching or ephemeral session data — prefer Redis.'],
    pitfalls: [
      {
        title: 'Missing indexes on hot filters',
        detail: 'Seq scans on large tables dominate latency; use EXPLAIN ANALYZE before guessing.',
      },
      {
        title: 'Long-running transactions',
        detail: 'They hold snapshots and bloat; keep transactions short and VACUUM healthy.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does MVCC work in PostgreSQL, and why do you need VACUUM?',
        notes: 'Readers see a snapshot; dead tuples accumulate until vacuumed.',
      },
      {
        prompt: 'When would you choose a GIN index over a B-tree?',
        notes:
          'GIN for arrays, JSONB containment, and full-text; B-tree for equality/range on scalars.',
      },
    ],
    cheatSheet: [
      { term: 'MVCC', meaning: 'Multi-version concurrency — readers do not block writers.' },
      { term: 'EXPLAIN ANALYZE', meaning: 'Runs the query and shows the real plan + timings.' },
      { term: 'ON CONFLICT', meaning: 'Upsert idiom: insert or update on unique violation.' },
    ],
    docsUrl: 'https://www.postgresql.org/docs/',
    usageExamples: [
      {
        title: 'Upsert (ON CONFLICT)',
        lang: 'sql',
        code: 'insert into tags (id, label) values ($1, $2)\non conflict (id) do update set label = excluded.label;',
        note: 'Idempotent write keyed by the unique constraint on id.',
      },
    ],
    reviewPoints: [
      {
        point: 'MVCC',
        detail: 'Readers do not block writers; dead tuples are reclaimed by VACUUM.',
      },
      {
        point: 'Index types',
        detail: 'B-tree default; GIN for arrays/JSONB/full-text; partial and expression indexes.',
      },
      {
        point: 'Transaction isolation',
        detail: 'Read Committed default; Serializable for strict correctness.',
      },
      { point: 'EXPLAIN ANALYZE', detail: 'Read the query plan to find seq scans and bad joins.' },
    ],
    related: [
      { toId: 'sql', kind: 'depends_on' },
      { toId: 'mysql', kind: 'alternative' },
      { toId: 'redis', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  {
    id: 'mysql',
    name: 'MySQL',
    lexiconName: 'MySQL',
    kind: 'database',
    categoryIds: ['database', 'data'],
    aliases: ['mariadb'],
    summary: 'Widely deployed open-source relational database, especially in LAMP and SaaS stacks.',
    description:
      'MySQL (and compatible forks like MariaDB) is a mature relational engine known for operational simplicity and broad hosting support. InnoDB is the default storage engine for transactional workloads; replication and managed cloud offerings make it a common production choice.',
    whenToUse: [
      'Existing MySQL/MariaDB estates, WordPress/LAMP stacks, or teams standardized on it.',
      'Read-heavy web apps that need a battle-tested relational store with simple ops.',
    ],
    whenNot: [
      'Greenfield apps that need advanced types, CTEs-heavy analytics, or Postgres-specific extensions.',
    ],
    pitfalls: [
      {
        title: 'Engine and SQL dialect differences',
        detail:
          'Assuming Postgres semantics (types, null handling, window quirks) causes subtle bugs.',
      },
      {
        title: 'Schema changes on large tables',
        detail: 'Online DDL and locking behavior vary; plan migrations carefully in production.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What does InnoDB give you that MyISAM did not?',
        notes: 'Row-level locking, transactions, crash recovery, foreign keys.',
      },
      {
        prompt: 'How would you scale MySQL reads?',
        notes: 'Replicas, connection pooling, careful primary-key design, caching.',
      },
    ],
    cheatSheet: [
      {
        term: 'InnoDB',
        meaning: 'Default transactional storage engine with MVCC-style row versions.',
      },
      { term: 'binlog', meaning: 'Binary log used for replication and point-in-time recovery.' },
      {
        term: 'GTID',
        meaning: 'Global transaction IDs that simplify replication topology changes.',
      },
    ],
    docsUrl: 'https://dev.mysql.com/doc/',
    usageExamples: [
      {
        title: 'Insert ignore / upsert pattern',
        lang: 'sql',
        code: 'insert into users (email, name) values (?, ?)\non duplicate key update name = values(name);',
      },
    ],
    reviewPoints: [
      {
        point: 'InnoDB vs MyISAM',
        detail: 'Prefer InnoDB for ACID, crash safety, and concurrent writes.',
      },
      {
        point: 'Replication',
        detail: 'Async replicas scale reads; know lag and failover implications.',
      },
      {
        point: 'Indexing',
        detail: 'Composite index left-prefix rules and covering indexes matter for query plans.',
      },
    ],
    related: [
      { toId: 'sql', kind: 'depends_on' },
      { toId: 'postgresql', kind: 'alternative' },
    ],
    icon: 'Database',
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    lexiconName: 'MongoDB',
    kind: 'database',
    categoryIds: ['database'],
    aliases: ['mongo'],
    summary: 'Document database storing flexible JSON-like records (BSON).',
    description:
      'MongoDB stores documents in collections with a dynamic schema, which suits evolving product data and nested structures. Querying, aggregation pipelines, and secondary indexes support many app patterns — but modeling still requires deliberate access-path design.',
    whenToUse: [
      'Document-shaped data with frequent schema evolution and nested objects/arrays.',
      'Horizontal scale-out via sharding when a clear shard key matches access patterns.',
    ],
    whenNot: [
      'Heavy multi-document relational integrity where SQL joins and constraints are the natural model.',
    ],
    pitfalls: [
      {
        title: 'Unbounded document growth',
        detail: 'Embedding without size/growth limits creates hot documents and painful updates.',
      },
      {
        title: 'Ignoring access patterns',
        detail:
          'Schema flexibility is not free — wrong embed vs reference choices destroy performance.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'When do you embed a subdocument versus reference another collection?',
        notes: 'Embed for co-read locality and bounded size; reference for sharing and growth.',
      },
      {
        prompt: 'What is a shard key, and what makes a bad one?',
        notes: 'Low cardinality or monotonically increasing keys create hot shards.',
      },
    ],
    cheatSheet: [
      {
        term: 'Document',
        meaning: 'A BSON record — the unit of storage and atomic update (mostly).',
      },
      {
        term: 'Aggregation pipeline',
        meaning: 'Staged transform operators ($match, $group, $lookup, …).',
      },
      { term: 'Replica set', meaning: 'Primary + secondaries for HA and read scaling.' },
    ],
    docsUrl: 'https://www.mongodb.com/docs/',
    usageExamples: [
      {
        title: 'Find with projection',
        lang: 'javascript',
        code: "db.orders.find(\n  { status: 'open', userId: 42 },\n  { _id: 0, total: 1, items: 1 }\n)",
      },
    ],
    reviewPoints: [
      {
        point: 'Schema design',
        detail: 'Model around access patterns; embed vs reference is the key tradeoff.',
      },
      {
        point: 'Indexes',
        detail: 'Compound and multikey indexes must match filter/sort shapes.',
      },
      {
        point: 'Transactions',
        detail:
          'Multi-document ACID exists but has cost — prefer single-document atomicity when possible.',
      },
    ],
    related: [
      { toId: 'postgresql', kind: 'alternative' },
      { toId: 'redis', kind: 'related' },
    ],
    icon: 'Leaf',
  },
  {
    id: 'redis',
    name: 'Redis',
    lexiconName: 'Redis',
    kind: 'database',
    categoryIds: ['database', 'backend'],
    summary: 'In-memory data store used for caching, queues, sessions, and real-time features.',
    description:
      'Redis keeps data primarily in memory and exposes rich structures (strings, hashes, lists, sets, sorted sets, streams) with very low latency. It is rarely the system of record for durable business data; it shines as a cache, coordination layer, rate limiter, or lightweight queue.',
    whenToUse: [
      'Hot-path caching, session stores, rate limiting, leaderboards, and pub/sub or streams.',
      'Short-lived coordination primitives (locks, counters) with careful TTL design.',
    ],
    whenNot: [
      'Primary durable store for critical business records without a persistence/HA strategy you trust.',
    ],
    pitfalls: [
      {
        title: 'Treating Redis as always durable',
        detail: 'AOF/RDB and replication modes have different durability guarantees — know them.',
      },
      {
        title: 'Cache stampede and stale data',
        detail:
          'Missing TTLs, thundering herds, and write-through mistakes cause outages or wrong reads.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do you invalidate or expire cache entries correctly?',
        notes: 'TTL + explicit invalidation on writes; consider stampede protection.',
      },
      {
        prompt: 'Sorted sets vs lists — when would you pick each?',
        notes: 'ZSET for ranked scores; LIST for FIFO queues and recent buffers.',
      },
    ],
    cheatSheet: [
      { term: 'TTL', meaning: 'Time-to-live — key expires after N seconds (or at a unix time).' },
      { term: 'Eviction', meaning: 'Policy when memory is full (e.g. allkeys-lru, volatile-lru).' },
      { term: 'Streams', meaning: 'Append-only log structure with consumer groups.' },
    ],
    docsUrl: 'https://redis.io/docs/',
    usageExamples: [
      {
        title: 'Cache with expiry',
        lang: 'bash',
        code: 'SET user:42:profile \'{"name":"Ada"}\' EX 300\nGET user:42:profile',
      },
    ],
    reviewPoints: [
      {
        point: 'Data structures',
        detail: 'Strings, hashes, lists, sets, sorted sets, streams — pick per use case.',
      },
      {
        point: 'Eviction and TTL',
        detail: 'Cache correctness depends on expiry and eviction policy.',
      },
      {
        point: 'Single-threaded command execution',
        detail: 'Slow commands block the instance; keep payloads and scripts small.',
      },
    ],
    related: [
      { toId: 'caching', kind: 'related' },
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'kafka', kind: 'alternative' },
    ],
    icon: 'Zap',
  },
];
