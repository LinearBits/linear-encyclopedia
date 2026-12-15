import type { TechSkillDef } from './types.js';

export const DATA_SKILLS: readonly TechSkillDef[] = [
  {
    id: 'kafka',
    name: 'Kafka',
    lexiconName: 'Kafka',
    kind: 'tool',
    categoryIds: ['data', 'backend'],
    aliases: ['apache kafka'],
    summary: 'Distributed event-streaming platform for high-throughput data pipelines.',
    description:
      'Kafka is a durable, partitioned commit log. Producers append events to topics; consumers read at their own offset. It decouples services and underpins event-driven and streaming architectures at scale.',
    whenToUse: [
      'High-throughput event pipelines, CDC, and fan-out between many producers and consumers.',
      'When you need durable replay and independent consumer progress (offsets).',
    ],
    whenNot: [
      'Simple request/response RPC or low-volume task queues where a lighter broker or DB outbox is enough.',
    ],
    pitfalls: [
      {
        title: 'Assuming global ordering',
        detail: 'Ordering is per partition only; keys choose the partition.',
      },
      {
        title: 'At-least-once duplicates',
        detail: 'Consumers must be idempotent unless you design for exactly-once end to end.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain partitions, keys, and consumer groups.',
        notes: 'Partitions parallelize; keys co-locate; groups share partition assignment.',
      },
      {
        prompt: 'How do you get exactly-once semantics with Kafka?',
        notes: 'Idempotent producers + transactions or idempotent sinks; know the caveats.',
      },
    ],
    usageExamples: [
      {
        title: 'Produce a keyed record (conceptual)',
        lang: 'java',
        code: 'producer.send(new ProducerRecord<>("orders", orderId, payload));',
        note: 'The key picks the partition so same-key records stay ordered.',
      },
    ],
    cheatSheet: [
      { term: 'Topic', meaning: 'Named stream of records, split into partitions.' },
      { term: 'Offset', meaning: 'Position of a consumer within a partition.' },
      {
        term: 'Consumer group',
        meaning: 'Set of consumers that share partition work for a topic.',
      },
    ],
    docsUrl: 'https://kafka.apache.org/documentation/',
    reviewPoints: [
      {
        point: 'Partitions and keys',
        detail: 'Ordering is guaranteed per partition; the key decides the partition.',
      },
      {
        point: 'Consumer groups',
        detail: 'Partitions are balanced across a group for horizontal scaling.',
      },
      {
        point: 'Delivery semantics',
        detail: 'At-least-once by default; idempotent/transactional for exactly-once.',
      },
    ],
    related: [
      { toId: 'spark', kind: 'pairs_with' },
      { toId: 'redis', kind: 'alternative' },
      { toId: 'microservices', kind: 'related' },
    ],
    icon: 'Radio',
  },
  {
    id: 'elasticsearch',
    name: 'Elasticsearch',
    lexiconName: 'Elasticsearch',
    kind: 'tool',
    categoryIds: ['data', 'backend'],
    aliases: ['elastic', 'es', 'opensearch'],
    summary: 'Search and analytics engine for full-text and log data.',
    description:
      'Elasticsearch indexes JSON documents for fast full-text search, aggregations, and log analytics. It is commonly paired with Beats/Logstash/Kibana (or OpenSearch alternatives) for observability and product search.',
    whenToUse: [
      'Full-text product search, autocomplete, and relevance-tuned document retrieval.',
      'Log/metrics search and aggregations at volume where inverted indexes shine.',
    ],
    whenNot: [
      'Primary transactional store requiring strong relational integrity and multi-row ACID updates.',
    ],
    pitfalls: [
      {
        title: 'Mapping explosions',
        detail: 'Dynamic fields with high cardinality can blow up cluster state and memory.',
      },
      {
        title: 'Using it as a database of record',
        detail: 'Near-real-time search with eventual consistency is not a substitute for Postgres.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does inverted indexing enable full-text search?',
        notes: 'Terms map to posting lists of documents; scoring ranks hits.',
      },
      {
        prompt: 'What is a mapping, and why is it hard to change later?',
        notes: 'Field types are fixed per index; wrong types force reindex.',
      },
    ],
    usageExamples: [
      {
        title: 'Match query',
        lang: 'json',
        code: '{\n  "query": {\n    "match": { "title": "kubernetes probes" }\n  }\n}',
      },
    ],
    cheatSheet: [
      { term: 'Index', meaning: 'Logical collection of documents (like a table, loosely).' },
      { term: 'Mapping', meaning: 'Schema of field types and analyzers for an index.' },
      { term: 'Shard', meaning: 'Horizontal slice of an index distributed across nodes.' },
    ],
    docsUrl: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html',
    reviewPoints: [
      {
        point: 'Analyzers',
        detail: 'Tokenization and normalization decide what queries can match.',
      },
      {
        point: 'Relevance vs filters',
        detail: 'Use filters for exact constraints; score only what needs ranking.',
      },
      {
        point: 'Cluster health',
        detail: 'Know primary/replica shards, yellow/red status, and reindex strategies.',
      },
    ],
    related: [
      { toId: 'postgresql', kind: 'related' },
      { toId: 'kafka', kind: 'pairs_with' },
      { toId: 'observability', kind: 'related' },
    ],
    icon: 'Search',
  },
  {
    id: 'spark',
    name: 'Spark',
    lexiconName: 'Spark',
    kind: 'tool',
    categoryIds: ['data'],
    aliases: ['apache spark', 'pyspark'],
    summary: 'Distributed compute engine for large-scale data processing.',
    description:
      'Apache Spark runs data transformations across a cluster with in-memory speed. It exposes DataFrame/SQL and streaming APIs; jobs are lazy DAGs of transformations executed when an action runs.',
    whenToUse: [
      'Batch ETL/ELT and analytics over large datasets that exceed single-machine memory.',
      'Structured streaming pipelines when you already have a Spark-centric data platform.',
    ],
    whenNot: [
      'Low-latency single-request serving or small datasets better handled in SQL or pandas.',
    ],
    pitfalls: [
      {
        title: 'Unnecessary shuffles',
        detail:
          'Wide transformations (joins, groupBy) dominate cost — filter early and broadcast wisely.',
      },
      {
        title: 'Collecting to the driver',
        detail: '`.collect()` on large results OOMs the driver; aggregate in the cluster.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is the difference between a transformation and an action?',
        notes: 'Transformations build a lazy DAG; actions trigger execution.',
      },
      {
        prompt: 'How do you reduce shuffle cost in a large join?',
        notes: 'Broadcast small side, pre-partition, salting skew keys, pushdown filters.',
      },
    ],
    usageExamples: [
      {
        title: 'DataFrame filter + aggregate',
        lang: 'python',
        code: "df.filter(df.country == 'US').groupBy('city').count().show()",
        note: 'Transformations stay lazy until an action like show/count.',
      },
    ],
    cheatSheet: [
      { term: 'DataFrame', meaning: 'Distributed table API with Catalyst optimizer.' },
      { term: 'Shuffle', meaning: 'Network redistribution of data across partitions.' },
      { term: 'Partition', meaning: 'Unit of parallelism for RDD/DataFrame execution.' },
    ],
    docsUrl: 'https://spark.apache.org/docs/latest/',
    reviewPoints: [
      {
        point: 'Transformations vs actions',
        detail: 'Transformations are lazy; actions trigger execution.',
      },
      {
        point: 'Shuffles',
        detail: 'Wide dependencies (joins/groupBy) trigger expensive shuffles — minimize them.',
      },
      {
        point: 'Partitioning',
        detail: 'Right-size partitions to balance parallelism and overhead.',
      },
    ],
    related: [
      { toId: 'scala', kind: 'pairs_with' },
      { toId: 'python', kind: 'pairs_with' },
      { toId: 'kafka', kind: 'pairs_with' },
      { toId: 'airflow', kind: 'pairs_with' },
    ],
    icon: 'Sparkles',
  },
  {
    id: 'airflow',
    name: 'Airflow',
    lexiconName: 'Airflow',
    kind: 'tool',
    categoryIds: ['data'],
    aliases: ['apache airflow'],
    summary: 'Workflow orchestrator for scheduling and monitoring data pipelines.',
    description:
      'Apache Airflow defines pipelines as DAGs of tasks with schedules, retries, and dependencies. It is an orchestrator — it schedules and monitors work rather than being the compute engine that transforms data.',
    whenToUse: [
      'Scheduled batch pipelines with clear dependencies, retries, and observability.',
      'Coordinating heterogeneous systems (Spark jobs, dbt, SQL, APIs) in one DAG.',
    ],
    whenNot: [
      'Sub-second streaming or embedding heavy compute inside Airflow workers as the data engine.',
    ],
    pitfalls: [
      {
        title: 'Doing heavy work in the scheduler/worker process',
        detail: 'Operators should trigger external compute; keep tasks thin.',
      },
      {
        title: 'Dynamic task mapping gone wild',
        detail: 'Unbounded fan-out creates scheduler pressure and hard-to-debug graphs.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is a DAG in Airflow, and how do dependencies work?',
        notes: 'Tasks are nodes; edges define order; scheduler respects them.',
      },
      {
        prompt: 'Idempotency and retries — how should a task behave?',
        notes: 'Safe to re-run; prefer upserts and explicit state over side-effect piles.',
      },
    ],
    usageExamples: [
      {
        title: 'Minimal DAG',
        lang: 'python',
        code: "with DAG('daily_etl', schedule='@daily', catchup=False) as dag:\n    extract >> transform >> load",
      },
    ],
    cheatSheet: [
      { term: 'DAG', meaning: 'Directed acyclic graph of tasks that defines a pipeline.' },
      { term: 'Operator', meaning: 'Template for a task (Bash, Python, SparkSubmit, …).' },
      { term: 'Sensor', meaning: 'Task that waits for an external condition before succeeding.' },
    ],
    docsUrl: 'https://airflow.apache.org/docs/',
    reviewPoints: [
      {
        point: 'Orchestration vs compute',
        detail: 'Airflow schedules; Spark/dbt/warehouses do the heavy lifting.',
      },
      {
        point: 'Idempotent tasks',
        detail: 'Retries are normal — design tasks to be safe on re-execution.',
      },
      {
        point: 'SLAs and alerting',
        detail: 'Monitor failed/stuck DAGs; backfills need careful catch-up strategy.',
      },
    ],
    related: [
      { toId: 'dbt', kind: 'pairs_with' },
      { toId: 'spark', kind: 'pairs_with' },
      { toId: 'snowflake', kind: 'pairs_with' },
    ],
    icon: 'Workflow',
  },
  {
    id: 'dbt',
    name: 'dbt',
    lexiconName: 'dbt',
    kind: 'tool',
    categoryIds: ['data'],
    summary: 'SQL-first transformation tool that brings software practices to analytics.',
    description:
      'dbt (data build tool) turns warehouse SQL into versioned models with tests, docs, and dependency graphs. It focuses on the T in ELT: transform data already loaded into a warehouse or lakehouse.',
    whenToUse: [
      'Analytics engineering in a warehouse (Snowflake, BigQuery, Redshift, Databricks SQL).',
      'When you want tested, documented, modular SQL models with a clear DAG of dependencies.',
    ],
    whenNot: [
      'Ingest/extract from operational systems — use dedicated EL tools; dbt is for transforms.',
    ],
    pitfalls: [
      {
        title: 'Giant untested models',
        detail: 'Without tests and contracts, silent schema drift breaks downstream dashboards.',
      },
      {
        title: 'Pushing orchestration into dbt alone',
        detail: 'Complex multi-system schedules still need Airflow/Dagster/etc.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is the difference between a source, a staging model, and a mart?',
        notes: 'Sources are raw; staging cleans; marts are business-facing tables.',
      },
      {
        prompt: 'How do dbt tests improve data quality?',
        notes: 'Schema and data tests (unique, not_null, relationships) fail the build.',
      },
    ],
    cheatSheet: [
      { term: 'Model', meaning: 'A SQL (or Python) transform that materializes a relation.' },
      { term: 'ref()', meaning: 'Dependency on another model — builds the DAG.' },
      { term: 'Materialization', meaning: 'table, view, incremental, ephemeral strategies.' },
    ],
    docsUrl: 'https://docs.getdbt.com/',
    usageExamples: [
      {
        title: 'Staging model',
        lang: 'sql',
        code: "-- models/staging/stg_orders.sql\nselect\n  id as order_id,\n  user_id,\n  cast(amount_cents as numeric) / 100 as amount\nfrom {{ source('raw', 'orders') }}",
      },
    ],
    reviewPoints: [
      {
        point: 'ELT focus',
        detail: 'Load raw first; transform in the warehouse with dbt models.',
      },
      {
        point: 'Tests and docs',
        detail: 'Treat analytics SQL like production code with CI.',
      },
      {
        point: 'Incremental models',
        detail: 'Process only new/changed rows for large fact tables.',
      },
    ],
    related: [
      { toId: 'snowflake', kind: 'pairs_with' },
      { toId: 'airflow', kind: 'pairs_with' },
      { toId: 'sql', kind: 'depends_on' },
    ],
    icon: 'Database',
  },
  {
    id: 'snowflake',
    name: 'Snowflake',
    lexiconName: 'Snowflake',
    kind: 'platform',
    categoryIds: ['data', 'cloud'],
    summary: 'Cloud data warehouse for analytics at scale.',
    description:
      'Snowflake separates storage and compute so you can scale warehouses independently and share data securely across accounts. It is a managed SQL analytics platform commonly paired with ELT tools and dbt.',
    whenToUse: [
      'Cloud analytics/BI and ELT workloads that need elastic compute and easy sharing.',
      'Teams that want a managed warehouse without operating cluster hardware.',
    ],
    whenNot: ['Low-latency OLTP for user-facing transactional apps — use an operational database.'],
    pitfalls: [
      {
        title: 'Warehouse sprawl and cost',
        detail: 'Idle or oversized warehouses burn credits; suspend and right-size.',
      },
      {
        title: 'Poor clustering/pruning design',
        detail: 'Large scans without pruning or clustering keys inflate compute bills.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Snowflake separate storage and compute?',
        notes: 'Centralized cloud storage; virtual warehouses are independent compute.',
      },
      {
        prompt: 'What is Time Travel, and when is it useful?',
        notes: 'Query historical table versions for recovery and auditing within retention.',
      },
    ],
    cheatSheet: [
      { term: 'Virtual warehouse', meaning: 'Elastic compute cluster billed while running.' },
      { term: 'Time Travel', meaning: 'Query or restore table data as of a past point.' },
      { term: 'Zero-copy clone', meaning: 'Instant logical copy without duplicating storage.' },
    ],
    docsUrl: 'https://docs.snowflake.com/',
    reviewPoints: [
      {
        point: 'Storage vs compute',
        detail: 'Scale and bill them independently; suspend unused warehouses.',
      },
      {
        point: 'Roles and RBAC',
        detail: 'Least-privilege roles and secure data sharing are first-class concerns.',
      },
      {
        point: 'Micro-partitions',
        detail: 'Automatic partitioning enables pruning; design filters accordingly.',
      },
    ],
    related: [
      { toId: 'dbt', kind: 'pairs_with' },
      { toId: 'airflow', kind: 'pairs_with' },
      { toId: 'sql', kind: 'depends_on' },
      { toId: 'aws', kind: 'related' },
    ],
    icon: 'Snowflake',
  },
];
