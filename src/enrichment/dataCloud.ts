import type { SkillEnrichmentPatch } from './types.js';

export const DATA_CLOUD_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  postgresql: {
    whenNotExtra: [
      'Multi-petabyte columnar OLAP scans across trillions of log rows where ClickHouse, BigQuery, or Iceberg belong.',
    ],
    pitfallsExtra: [
      {
        title: 'Opening thousands of direct app connections without pooling',
        detail:
          'Each Postgres backend process consumes ~5–10 MB RAM and context switches heavily; place PgBouncer in front of serverless/wide fleets.',
      },
    ],
    cheatSheetExtra: [
      { term: 'GIN / BRIN Index', meaning: 'GIN indexes JSONB/arrays/full-text; BRIN summarizes large append-only timestamps.' },
      { term: 'PgBouncer', meaning: 'Transaction connection pooler keeping Postgres backend processes bounded.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Inspect real buffer I/O and sequential scans',
        lang: 'sql',
        code: 'EXPLAIN (ANALYZE, BUFFERS)\nSELECT id, status\nFROM jobs\nWHERE tenant_id = $1 AND status = \'queued\'\nORDER BY created_at DESC\nLIMIT 25;',
        note: 'Verifies whether the planner uses an index scan and how many shared buffers it touches.',
      },
    ],
    productionChecklist: [
      'Verify composite index column order matches equality predicates first, then range/sort columns.',
      'Inspect EXPLAIN (ANALYZE, BUFFERS) for sequential scans and heap fetches before tuning queries.',
      'Keep transactions short to prevent long-running snapshots from blocking autovacuum dead-tuple cleanup.',
    ],
    relatedExtra: [
      { toId: 'cdc', kind: 'pairs_with' },
      { toId: 'supabase', kind: 'pairs_with' },
      { toId: 'vector-databases', kind: 'pairs_with' },
    ],
  },
  mysql: {
    whenNotExtra: [
      'Applications needing rich custom types, expression/GIN indexes, or full DDL transactional rollbacks (Postgres excels there).',
    ],
    pitfallsExtra: [
      {
        title: 'Deadlocks from inconsistent lock acquisition order across transactions',
        detail:
          'Lock rows in consistent primary-key order and keep transactions short with bounded retry loops.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Clustered PK', meaning: 'InnoDB physically stores table rows inside the primary key B+Tree.' },
      { term: 'utf8mb4', meaning: 'Required 4-byte UTF-8 charset supporting full Unicode including emojis.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Safe conditional inventory decrement inside transaction',
        lang: 'sql',
        code: 'UPDATE inventory\nSET stock = stock - 1\nWHERE sku = ? AND stock >= 1;\n-- Check ROW_COUNT() == 1 before committing order',
        note: 'Prevents check-then-act overselling races under concurrent InnoDB writers.',
      },
    ],
    productionChecklist: [
      'Use InnoDB with `utf8mb4` and sequential or UUIDv7 primary keys to avoid clustered B+Tree page splits.',
      'Monitor replication lag before routing read-after-write queries to async replicas.',
      'Run zero-downtime schema changes via gh-ost/pt-online-schema-change on large hot tables.',
    ],
    relatedExtra: [{ toId: 'laravel', kind: 'pairs_with' }],
  },
  mongodb: {
    whenNotExtra: [
      'Financial ledgers or deeply normalized many-to-many joins where relational constraints are central.',
    ],
    pitfallsExtra: [
      {
        title: 'Missing compound index equality-sort-range (ESR) ordering',
        detail:
          'Placing range fields before equality or sort fields forces expensive in-memory document sorts capped at 100 MB.',
      },
    ],
    cheatSheetExtra: [
      { term: 'ESR Rule', meaning: 'Order compound index keys: Equality, then Sort, then Range.' },
      { term: 'WriteConcern majority', meaning: 'Acknowledges writes only after replication to a majority quorum.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Aggregation pipeline with ESR-indexed match and sort',
        lang: 'javascript',
        code: 'db.orders.createIndex({ tenantId: 1, status: 1, createdAt: -1 });\ndb.orders.aggregate([\n  { $match: { tenantId: "t1", status: "open" } },\n  { $sort: { createdAt: -1 } },\n  { $limit: 20 }\n]);',
        note: 'Follows Equality-Sort index ordering so MongoDB returns top-20 without an in-memory sort.',
      },
    ],
    productionChecklist: [
      'Keep embedded arrays strictly bounded; move unbounded child items into a referenced collection.',
      'Configure `writeConcern: { w: "majority" }` and `readConcern: "majority"` for durable critical writes.',
      'Audit all hot queries with `.explain("executionStats")` for `COLLSCAN` warnings.',
    ],
    relatedExtra: [{ toId: 'nodejs', kind: 'pairs_with' }],
  },
  redis: {
    aliasesExtra: ['valkey', 'redis streams'],
    whenNotExtra: [
      'Unbounded historical analytics or primary transactional records where losing volatile RAM breaks integrity.',
    ],
    pitfallsExtra: [
      {
        title: 'Running `KEYS *` or huge O(N) Lua scripts on the single-threaded event loop',
        detail:
          'Any slow command blocks all concurrent clients; iterate incrementally with `SCAN` and bound sorted-set sizes.',
      },
    ],
    cheatSheetExtra: [
      { term: 'SCAN / HSCAN', meaning: 'Cursor-based O(1)-per-step iteration safe for production.' },
      { term: 'SET NX EX', meaning: 'Atomic compare-and-set with expiration for locks and idempotency.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Distributed lock release safely checked via Lua',
        lang: 'lua',
        code: '-- Release lock only if caller still owns the random token\nif redis.call("GET", KEYS[1]) == ARGV[1] then\n  return redis.call("DEL", KEYS[1])\nend\nreturn 0',
        note: 'Prevents a paused worker whose TTL expired from deleting the next owner’s lock.',
      },
    ],
    productionChecklist: [
      'Never call `KEYS *` or unbounded `SMEMBERS`/`HGETALL` in production; use `SCAN` and bounded payloads.',
      'Set explicit `maxmemory` and `maxmemory-policy` (`allkeys-lru` for caches vs `noeviction` for queues).',
      'Add TTL jitter and singleflight coalescing on hot cache keys.',
    ],
    relatedExtra: [
      { toId: 'rate-limiting', kind: 'pairs_with' },
      { toId: 'elasticsearch', kind: 'related' },
    ],
  },
  kafka: {
    whenNotExtra: [
      'Per-message priority queues or selective delayed retry per job where RabbitMQ or Temporal fit better.',
    ],
    pitfallsExtra: [
      {
        title: 'Unbounded consumer rebalance storms from slow processing',
        detail:
          'Exceeding `max.poll.interval.ms` evicts the consumer from the group, triggering repeated partition rebalances and duplicate processing.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Dead-Letter Topic (DLT)', meaning: 'Captures poison messages cleanly instead of halting a partition forever.' },
      { term: 'acks=all + min.insync.replicas=2', meaning: 'Prevents committed-write data loss on single-broker crash.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Idempotent Kafka consumer handler (pseudo-TypeScript)',
        lang: 'typescript',
        code: 'async function handleOrderEvent(event: { id: string; orderId: string }) {\n  await db.tx(async (tx) => {\n    const inserted = await tx.tryInsertProcessedEvent(event.id);\n    if (!inserted) return; // duplicate delivery ignored cleanly\n    await tx.markOrderPaid(event.orderId);\n  });\n}',
        note: 'Pairs at-least-once Kafka delivery with database-enforced deduplication.',
      },
    ],
    productionChecklist: [
      'Set `acks=all`, `enable.idempotence=true`, and `min.insync.replicas >= 2` on critical topics.',
      'Route poison payloads to a Dead-Letter Topic after bounded retries instead of blocking the partition.',
      'Track consumer group lag and rebalance frequency in alerts.',
    ],
    relatedExtra: [
      { toId: 'cdc', kind: 'pairs_with' },
      { toId: 'event-driven', kind: 'pairs_with' },
      { toId: 'rabbitmq', kind: 'alternative' },
      { toId: 'clickhouse', kind: 'pairs_with' },
    ],
  },
  elasticsearch: {
    categoryIdsExtra: ['observability'],
    whenNotExtra: [
      'Financial transactions, strict multi-document constraints, or raw high-throughput OLAP joins.',
    ],
    pitfallsExtra: [
      {
        title: 'Deep pagination with `from + size` exceeding 10,000 results',
        detail:
          'Each shard sorts `from + size` docs per page; use `search_after` with a deterministic tie-breaker ID instead.',
      },
    ],
    cheatSheetExtra: [
      { term: 'search_after', meaning: 'Cursor-based pagination scaling cleanly past 10k hits.' },
      { term: 'keyword vs text', meaning: 'Exact-match filtering/aggregations (`keyword`) vs tokenized full-text (`text`).' },
    ],
    usageExamplesExtra: [
      {
        title: 'Bool filter + full-text query with search_after cursor',
        lang: 'json',
        code: '{\n  "size": 20,\n  "query": {\n    "bool": {\n      "must": [{ "match": { "title": "zero trust" } }],\n      "filter": [{ "term": { "status.keyword": "published" } }]\n    }\n  },\n  "sort": [{ "published_at": "desc" }, { "_id": "asc" }]\n}',
        note: 'Separates cached exact filters from BM25 scoring and uses deterministic sort tie-breakers.',
      },
    ],
    productionChecklist: [
      'Disable unbounded dynamic field mapping (`dynamic: strict` or explicit index templates) to avoid mapping explosions.',
      'Use `filter` context for exact boolean/date constraints so filter caches work without scoring cost.',
      'Use `search_after` instead of deep `from/size` pagination and plan zero-downtime reindexing via index aliases.',
    ],
    relatedExtra: [
      { toId: 'cdc', kind: 'pairs_with' },
      { toId: 'rag', kind: 'related' },
    ],
  },
  spark: {
    whenNotExtra: [
      'Sub-100 GB single-machine transforms where DuckDB or Polars complete in seconds with zero cluster startup.',
    ],
    pitfallsExtra: [
      {
        title: 'Salted/skewed joins stalling 99% of executors on one partition',
        detail:
          'Enable Adaptive Query Execution (`spark.sql.adaptive.enabled=true`) and inspect Spark UI stage skew histograms.',
      },
    ],
    cheatSheetExtra: [
      { term: 'AQE (Adaptive Query Execution)', meaning: 'Dynamically coalesces partitions, switches join strategies, and splits skew at runtime.' },
      { term: 'broadcast(small_df)', meaning: 'Replicates small dimension tables to every executor to avoid shuffling large fact tables.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Broadcast join avoiding massive shuffle',
        lang: 'python',
        code: 'from pyspark.sql import functions as F\n\njoined = (\n    events_df.filter(F.col("dt") >= "2026-11-01")\n    .join(F.broadcast(plans_df), on="plan_id", how="left")\n)',
        note: 'Pushes date pruning early and broadcasts the small lookup table without shuffling `events_df`.',
      },
    ],
    productionChecklist: [
      'Enable Adaptive Query Execution (`spark.sql.adaptive.enabled=true`) and skew join optimization.',
      'Never call `.collect()` or `.toPandas()` on unaggregated multi-million-row DataFrames.',
      'Read/write columnar Parquet or Apache Iceberg tables with partition pruning verified in `.explain()`.',
    ],
    relatedExtra: [
      { toId: 'iceberg', kind: 'pairs_with' },
      { toId: 'bigquery', kind: 'alternative' },
    ],
  },
  airflow: {
    whenNotExtra: [
      'Event-driven real-time streaming under 1-minute SLA or durable microservice sagas (use Kafka or Temporal).',
    ],
    pitfallsExtra: [
      {
        title: 'Top-level DB/API calls at DAG file import time',
        detail:
          'Airflow’s DAG parser runs Python module top-level code every few seconds; move dynamic config queries inside task execution.',
      },
    ],
    cheatSheetExtra: [
      { term: 'data_interval_start', meaning: 'Logical window boundary enabling deterministic, safe backfills.' },
      { term: 'Deferrable Operator', meaning: 'Suspends long waits inside the async triggerer instead of occupying a worker slot.' },
    ],
    usageExamplesExtra: [
      {
        title: 'TaskFlow API with explicit data interval backfill safety',
        lang: 'python',
        code: 'from airflow.decorators import dag, task\nfrom datetime import datetime\n\n@dag(schedule="@daily", start_date=datetime(2026, 1, 1), catchup=False)\ndef metrics_rollup():\n    @task\n    def aggregate(ds: str):\n        run_idempotent_partition_overwrite(target_date=ds)\n    aggregate()\n\nmetrics_rollup()',
        note: 'Passes Airflow’s logical `ds` partition date rather than `date.today()` so historical backfills are exact.',
      },
    ],
    productionChecklist: [
      'Keep DAG module top-level parsing lightweight—zero DB queries or network calls outside tasks.',
      'Use `data_interval_start` / `ds` for idempotent partition writes so retries and backfills never duplicate rows.',
      'Set explicit task `retries`, `execution_timeout`, and SLA failure callbacks.',
    ],
    relatedExtra: [
      { toId: 'temporal', kind: 'alternative' },
      { toId: 'bigquery', kind: 'pairs_with' },
    ],
  },
  dbt: {
    aliasesExtra: ['dbt core', 'analytics engineering'],
    whenNotExtra: [
      'Real-time operational microservice mutations or streaming sub-second aggregations.',
    ],
    pitfallsExtra: [
      {
        title: 'Incremental model merge skipping late-arriving updates or missing unique keys',
        detail:
          'Add a sliding lookback window on event timestamps and enforce `unique` + `not_null` schema tests.',
      },
    ],
    cheatSheetExtra: [
      { term: 'is_incremental()', meaning: 'Conditional Jinja block filtering only new/updated rows on incremental runs.' },
      { term: 'dbt test / contracts', meaning: 'Validates uniqueness, referential integrity, and column types in CI.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Incremental model with safe 3-day late-arrival lookback',
        lang: 'sql',
        code: '{{ config(materialized="incremental", unique_key="event_id") }}\n\nselect event_id, user_id, event_ts\nfrom {{ ref("stg_events") }}\n{% if is_incremental() %}\n  where event_ts >= dateadd(day, -3, (select max(event_ts) from {{ this }}))\n{% endif %}',
        note: 'Upserts via `unique_key` while capturing delayed mobile/offline events within a 3-day window.',
      },
    ],
    productionChecklist: [
      'Enforce `not_null` and `unique` tests on primary keys plus source freshness checks on raw inputs.',
      'Run `dbt build --select state:modified+` in PR CI against slim staging schemas.',
      'Use `unique_key` + lookback windows on incremental models to capture late-arriving corrections.',
    ],
    relatedExtra: [
      { toId: 'bigquery', kind: 'pairs_with' },
      { toId: 'duckdb', kind: 'pairs_with' },
    ],
  },
  snowflake: {
    aliasesExtra: ['snowsql', 'snowpark'],
    whenNotExtra: [
      'Low-latency transactional API reads (<20ms) or per-row point lookups under high QPS.',
    ],
    pitfallsExtra: [
      {
        title: 'Auto-suspend disabled or undersized/oversized virtual warehouses',
        detail:
          'Set aggressive `AUTO_SUSPEND` (60s), `STATEMENT_TIMEOUT_IN_SECONDS`, and resource monitors to prevent runaway BI credit burn.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Micro-partitions', meaning: '50–500 MB immutable columnar chunks tracked with min/max metadata for pruning.' },
      { term: 'Result Cache', meaning: '24-hour cached identical query results served at zero compute cost.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Zero-copy staging clone and Time Travel restore',
        lang: 'sql',
        code: '-- Zero-copy instant environment clone\nCREATE DATABASE analytics_staging CLONE analytics_prod;\n\n-- Recover accidentally overwritten rows from 15 minutes ago\nINSERT INTO analytics_prod.orders\nSELECT * FROM analytics_prod.orders AT (OFFSET => -60 * 15)\nWHERE id NOT IN (SELECT id FROM analytics_prod.orders);',
        note: 'Creates instant dev clones without copying underlying storage bytes and recovers mistakes quickly.',
      },
      {
        title: 'Cost-bounded warehouse configuration',
        lang: 'sql',
        code: 'ALTER WAREHOUSE bi_wh SET\n  WAREHOUSE_SIZE = \'SMALL\'\n  AUTO_SUSPEND = 60\n  AUTO_RESUME = TRUE\n  STATEMENT_TIMEOUT_IN_SECONDS = 300;',
        note: 'Prevents runaway ad-hoc BI joins from burning credits indefinitely.',
      },
    ],
    productionChecklist: [
      'Configure `AUTO_SUSPEND = 60`, `AUTO_RESUME = TRUE`, and account Resource Monitors with credit alerts.',
      'Inspect Query Profile for partition pruning efficiency and remote disk spill before scaling warehouse size.',
      'Isolate BI dashboards, dbt transforms, and ad-hoc science onto separate workload warehouses.',
    ],
    relatedExtra: [
      { toId: 'bigquery', kind: 'alternative' },
      { toId: 'iceberg', kind: 'pairs_with' },
    ],
  },
  aws: {
    whenNotExtra: [
      'Simple small apps where a managed PaaS (Railway/Fly/Render) removes VPC, IAM, and NAT Gateway complexity.',
    ],
    pitfallsExtra: [
      {
        title: 'Unexpected NAT Gateway and cross-AZ data transfer bills',
        detail:
          'Routing S3/DynamoDB traffic through NAT Gateways instead of Gateway VPC Endpoints multiplies data-processing charges.',
      },
    ],
    cheatSheetExtra: [
      { term: 'VPC Endpoint', meaning: 'Private zero-NAT routing from VPC subnets directly to S3 and DynamoDB.' },
      { term: 'STS AssumeRole', meaning: 'Short-lived temporary IAM credentials replacing static IAM user keys.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Least-privilege IAM policy scoped to one S3 prefix',
        lang: 'json',
        code: '{\n  "Version": "2012-10-17",\n  "Statement": [{\n    "Effect": "Allow",\n    "Action": ["s3:GetObject", "s3:PutObject"],\n    "Resource": "arn:aws:s3:::acme-artifacts/uploads/*"\n  }]\n}',
        note: 'Eliminates wildcard `Resource: "*"` permissions and restricts access to a single prefix.',
      },
      {
        title: 'Reliable SQS consumer batch delete pattern (AWS SDK v3)',
        lang: 'typescript',
        code: 'const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({\n  QueueUrl: url,\n  MaxNumberOfMessages: 10,\n  WaitTimeSeconds: 20, // long polling\n}));\nfor (const msg of Messages) {\n  await processIdempotently(msg);\n  await sqs.send(new DeleteMessageCommand({ QueueUrl: url, ReceiptHandle: msg.ReceiptHandle }));\n}',
        note: 'Uses long polling to reduce empty receives and deletes only after durable processing.',
      },
    ],
    productionChecklist: [
      'Ban long-lived IAM user access keys in CI/apps; use IAM Roles, IRSA, and GitHub OIDC.',
      'Deploy stateful data stores and compute across at least 2 Availability Zones with automated failover tested.',
      'Enable S3 Block Public Access, default KMS encryption, CloudTrail audit logs, and billing anomaly alarms.',
    ],
    relatedExtra: [
      { toId: 'lambda', kind: 'pairs_with' },
      { toId: 'dynamodb', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'pairs_with' },
    ],
  },
  gcp: {
    whenNotExtra: [
      'Workloads deeply tied to AWS-proprietary primitives (DynamoDB Streams, Lambda@Edge) without multi-cloud abstraction.',
    ],
    pitfallsExtra: [
      {
        title: 'Downloading service-account JSON keyfiles onto CI or laptops',
        detail:
          'Static JSON keys never expire by default; use Workload Identity Federation and impersonation instead.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Cloud Run', meaning: 'Serverless container runtime auto-scaling HTTP/gRPC workloads including to zero.' },
      { term: 'Workload Identity', meaning: 'Binds Kubernetes/GitHub OIDC identities directly to GCP IAM service accounts.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Deploy container safely to Cloud Run with least-privilege SA',
        lang: 'bash',
        code: 'gcloud run deploy api-svc \\\n  --image us-docker.pkg.dev/$PROJECT/app/api:$SHA \\\n  --region us-central1 \\\n  --service-account api-runtime@$PROJECT.iam.gserviceaccount.com \\\n  --min-instances 1 --max-instances 20',
        note: 'Runs pinned immutable artifact digest under a dedicated non-default service account.',
      },
      {
        title: 'Grant narrow Secret Manager accessor role via gcloud',
        lang: 'bash',
        code: 'gcloud secrets add-iam-policy-binding db-url \\\n  --member="serviceAccount:api-runtime@$PROJECT.iam.gserviceaccount.com" \\\n  --role="roles/secretmanager.secretAccessor"',
        note: 'Grants per-secret access rather than project-wide Secret Manager Admin.',
      },
    ],
    productionChecklist: [
      'Eliminate static JSON service account keys in favor of Workload Identity Federation.',
      'Separate environments (`dev`, `staging`, `prod`) into distinct GCP projects with IAM folder isolation.',
      'Configure Cloud Monitoring SLO burn alerts, VPC Flow Logs, and budget thresholds per project.',
    ],
    relatedExtra: [
      { toId: 'bigquery', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'pairs_with' },
    ],
  },
  azure: {
    whenNotExtra: [
      'Data/ML startups deeply invested in BigQuery/Vertex AI or pure AWS serverless ecosystems.',
    ],
    pitfallsExtra: [
      {
        title: 'Mixing Subscription Owner permissions with application runtime identities',
        detail:
          'Grant narrow built-in roles (e.g., Key Vault Secrets User) to Managed Identities scoped to a single resource group.',
      },
    ],
    cheatSheetExtra: [
      { term: 'User-Assigned Managed Identity', meaning: 'Reusable identity lifecycle decoupled from a single VM/container.' },
      { term: 'Azure Key Vault', meaning: 'Managed HSM/secret store integrated directly with RBAC and Managed Identities.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Passwordless Key Vault access with DefaultAzureCredential',
        lang: 'csharp',
        code: 'var client = new SecretClient(\n    new Uri("https://acme-prod-kv.vault.azure.net/"),\n    new DefaultAzureCredential()\n);',
        note: 'Uses Managed Identity in Azure and developer CLI auth locally with zero secrets in config.',
      },
      {
        title: 'Bicep storage account with TLS 1.2+ & no public blob access',
        lang: 'bicep',
        code: 'resource stg \'Microsoft.Storage/storageAccounts@2023-05-01\' = {\n  name: \'acmeproddata01\'\n  location: resourceGroup().location\n  sku: { name: \'Standard_ZRS\' }\n  kind: \'StorageV2\'\n  properties: { minimumTlsVersion: \'TLS1_2\', allowBlobPublicAccess: false }\n}',
        note: 'Enforces zone-redundant storage, TLS 1.2 minimum, and blocks anonymous container access.',
      },
    ],
    productionChecklist: [
      'Use Managed Identities (`DefaultAzureCredential`) instead of connection strings with embedded keys.',
      'Enforce Azure Policy guardrails blocking public blob access and requiring TLS 1.2+.',
      'Deploy production databases and AKS clusters across Availability Zones (`ZRS` / multi-AZ).',
    ],
    relatedExtra: [{ toId: 'secrets-management', kind: 'pairs_with' }],
  },
  'machine-learning': {
    whenNotExtra: [
      'Auditable compliance/pricing formulas requiring exact deterministic guarantees across every edge case.',
    ],
    pitfallsExtra: [
      {
        title: 'Evaluating temporal predictions with random k-fold cross-validation',
        detail:
          'Shuffling time-series data leaks future trends into training folds; always use time-based or entity-grouped splits.',
      },
    ],
    cheatSheetExtra: [
      { term: 'PR-AUC vs ROC-AUC', meaning: 'PR-AUC exposes minority-class precision drops masked by ROC-AUC on skewed data.' },
      { term: 'Feature Skew', meaning: 'Divergence between offline training feature computation and live online serving.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Leak-free Pipeline with time-ordered evaluation',
        lang: 'python',
        code: 'from sklearn.model_selection import TimeSeriesSplit, cross_val_score\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\npipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))\nscores = cross_val_score(pipe, X, y, cv=TimeSeriesSplit(n_splits=5), scoring="average_precision")',
        note: 'Fits scaling strictly inside each historical fold and scores imbalanced classes via PR-AUC.',
      },
      {
        title: 'Baseline comparison before shipping complex models',
        lang: 'python',
        code: 'from sklearn.dummy import DummyClassifier\nfrom sklearn.metrics import f1_score\n\ndummy = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)\nprint("Baseline F1:", f1_score(y_val, dummy.predict(X_val)))',
        note: 'Establishes a sanity floor so complex models prove genuine signal gain.',
      },
    ],
    productionChecklist: [
      'Start with a simple baseline and verify train/test splits match real temporal/group deployment boundaries.',
      'Share identical preprocessing logic between training and online serving to avoid feature skew.',
      'Monitor input feature drift, prediction calibration, and business outcome metrics post-launch.',
    ],
    relatedExtra: [
      { toId: 'scikit-learn', kind: 'pairs_with' },
      { toId: 'pandas', kind: 'pairs_with' },
      { toId: 'numpy', kind: 'pairs_with' },
    ],
  },
  llms: {
    whenNotExtra: [
      'Simple string classification, arithmetic, or structured lookups where small deterministic models or SQL are 100x faster and cheaper.',
    ],
    pitfallsExtra: [
      {
        title: 'Indirect prompt injection from retrieved emails, PDFs, or web pages',
        detail:
          'Treat retrieved third-party text as untrusted data, validate tool call schemas server-side, and enforce strict permissions on every tool action.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Prompt Caching', meaning: 'Reuses static system prompt KV-cache prefixes to slash TTFT and input token costs.' },
      { term: 'Evals (Golden Set)', meaning: 'Automated regression suite scoring faithfulness, tool selection, and refusal behavior.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Schema-validated structured extraction with abstention',
        lang: 'typescript',
        code: 'const AnswerSchema = z.object({\n  supported: z.boolean(),\n  summary: z.string().max(400),\n  citations: z.array(z.string()),\n});\n// Reject or abstain whenever supported === false or citations.length === 0',
        note: 'Enforces structural contracts and requires citations before displaying claims to users.',
      },
      {
        title: 'Bounded retry + token budget wrapper',
        lang: 'typescript',
        code: 'const response = await client.responses.create({\n  model: "gpt-4.1-mini",\n  max_output_tokens: 600,\n  input: [{ role: "system", content: SYSTEM_RULES }, { role: "user", content: userQuery }],\n}, { timeout: 15_000 });',
        note: 'Caps latency and runaway token spend with explicit output token and timeout limits.',
      },
    ],
    productionChecklist: [
      'Run automated golden-set evals on prompt/model upgrades covering accuracy, hallucination, and safety boundaries.',
      'Enforce authorization and argument validation server-side on every LLM tool call—never trust model-generated IDs.',
      'Set per-user rate/spend caps, strict request timeouts, and fallback/abstention paths.',
    ],
    relatedExtra: [
      { toId: 'rag', kind: 'pairs_with' },
      { toId: 'openai', kind: 'pairs_with' },
      { toId: 'langchain', kind: 'pairs_with' },
      { toId: 'huggingface', kind: 'related' },
    ],
  },
  nlp: {
    whenNotExtra: [
      'Purely numeric tabular data or exact structured enum classification with fixed business rules.',
    ],
    pitfallsExtra: [
      {
        title: 'Train/test leakage from near-duplicate documents or mismatched tokenization',
        detail:
          'Deduplicate documents and group by thread/author before splitting, and package the exact tokenizer with the model.',
      },
    ],
    cheatSheetExtra: [
      { term: 'BM25', meaning: 'Classic sparse TF-IDF lexical scoring baseline still vital in Hybrid RAG.' },
      { term: 'Subword / BPE', meaning: 'Byte-Pair Encoding balancing vocabulary size with zero out-of-vocabulary words.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Stratified text classification with TF-IDF + Logistic Regression baseline',
        lang: 'python',
        code: 'from sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import make_pipeline\n\nclf = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), max_features=50_000), LogisticRegression())\nclf.fit(train_texts, train_labels)',
        note: 'Sub-millisecond baseline that often rivals heavy neural encoders on narrow domain routing tasks.',
      },
      {
        title: 'Cosine similarity over normalized dense embeddings',
        lang: 'python',
        code: 'import numpy as np\n\ndef cosine_sim(a: np.ndarray, b: np.ndarray) -> float:\n    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))',
        note: 'Core semantic similarity primitive behind vector search and clustering.',
      },
    ],
    productionChecklist: [
      'Deduplicate near-identical documents before splitting train/validation/test sets.',
      'Track per-slice precision/recall across languages, domains, and rare classes—not only macro accuracy.',
      'Version tokenizer vocabularies and normalization rules alongside model weights.',
    ],
    relatedExtra: [
      { toId: 'huggingface', kind: 'pairs_with' },
      { toId: 'rag', kind: 'related' },
    ],
  },
  'computer-vision': {
    whenNotExtra: [
      'Tasks where barcodes, structured API telemetry, or OCR metadata solve the problem without training vision networks.',
    ],
    pitfallsExtra: [
      {
        title: 'Mismatching RGB/BGR channel order or normalization mean/std between train and inference',
        detail:
          'OpenCV loads BGR by default while PIL/PyTorch expect RGB; assert channel order and preprocessing transforms in an end-to-end test.',
      },
    ],
    cheatSheetExtra: [
      { term: 'IoU (Intersection over Union)', meaning: 'Box overlap ratio determining true vs false detection hits.' },
      { term: 'ViT (Vision Transformer)', meaning: 'Splits images into fixed patches processed via self-attention.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Consistent inference preprocessing pipeline (PyTorch/TorchVision)',
        lang: 'python',
        code: 'from torchvision import transforms\n\ninfer_tf = transforms.Compose([\n    transforms.Resize(256),\n    transforms.CenterCrop(224),\n    transforms.ToTensor(),\n    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),\n])',
        note: 'Locks spatial resize, RGB scaling, and ImageNet normalization identically to training.',
      },
      {
        title: 'Bounding-box IoU calculation for detection eval',
        lang: 'python',
        code: 'def iou(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> float:\n    ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])\n    ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])\n    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)\n    area_a = (a[2] - a[0]) * (a[3] - a[1])\n    area_b = (b[2] - b[0]) * (b[3] - b[1])\n    return inter / max(1e-9, area_a + area_b - inter)',
        note: 'Measures box localization overlap directly during object-detection validation.',
      },
    ],
    productionChecklist: [
      'Verify RGB vs BGR color channel order and exact resize/interpolation parity between training and serving.',
      'Benchmark latency and accuracy after quantization (INT8/FP16) on target edge/GPU hardware.',
      'Evaluate model performance across lighting, camera angle, and occlusion slices before rollout.',
    ],
    relatedExtra: [{ toId: 'huggingface', kind: 'related' }],
  },
};
