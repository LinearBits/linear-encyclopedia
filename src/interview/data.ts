export const DATA_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  postgresql: [
    'A query slows down as a table grows even though it has an index. What evidence do you collect?',
    'Inspect the execution plan, estimated versus actual row counts, filter selectivity, sort or spill costs, and lock waits. An index may not match the predicate or ordering, or scanning may genuinely be cheaper. Keep statistics current and measure the write cost of another index. Follow-up: why must EXPLAIN ANALYZE be used carefully on writes?',
  ],
  mysql: [
    'Two otherwise correct transactions deadlock. Is that necessarily a database bug?',
    'Deadlocks can occur when transactions acquire conflicting locks in different orders. Keep transactions short, use consistent access order and suitable indexes, and retry the entire failed transaction safely. Inspect the deadlock report instead of merely increasing timeouts. Isolation and storage-engine details matter. Follow-up: how do you keep the retry from duplicating an external side effect?',
  ],
  mongodb: [
    'When would you embed related data, and when would you reference it?',
    'Start from access patterns, ownership, bounded size, and update frequency. Embedding can make a related read or single-document atomic update simple; references suit independent or unbounded relationships but require additional reads or joins. Transactions do not remove modeling costs. Follow-up: what happens when an embedded array grows indefinitely?',
  ],
  redis: [
    'A cache failure suddenly overloads the primary database. How would you prevent the cascade?',
    'Bound fallback concurrency, coalesce identical misses, spread expiration times, and define whether serving stale values is acceptable. Monitor hit rate, evictions, memory, and backend load. Treat cached data as disposable only when there is an authoritative source. Follow-up: how do you prevent a stale writer from repopulating an invalidated key?',
  ],
  kafka: [
    'A consumer writes to a database and crashes before committing its offset. What happens next?',
    'The record may be delivered again. Make the database effect idempotent, for example with an event identifier and transactional deduplication. Committing before processing trades duplicates for possible loss. Kafka transaction guarantees do not automatically cover an unrelated database. Ordering is scoped to partitions. Follow-up: how would a rebalance affect in-flight processing?',
  ],
  elasticsearch: [
    'A newly indexed document is not immediately visible in search. What distinction matters?',
    'Search visibility depends on refresh behavior and is different from accepting a write or durably recording it. Set a freshness contract and use supported refresh controls sparingly. Inspect mappings, analyzers, and query semantics before concluding data is missing. Follow-up: why can forcing a refresh on every write hurt throughput?',
  ],
  spark: [
    'Most Spark tasks finish quickly, but a few run for minutes. What would you inspect?',
    'Look for skewed keys, oversized partitions, shuffle volume, spill, and executor memory pressure. Repartition or use an appropriate join strategy only after inspecting the data distribution. A broadcast join requires the broadcast side to fit its memory budget. Follow-up: how could salting a key change downstream aggregation requirements?',
  ],
  airflow: [
    'A daily pipeline must be rerun for last month. What makes its tasks safe to backfill?',
    'Use the logical data interval explicitly, make writes idempotent or partition-replacing, and avoid reading wall-clock time as the target date. Keep task dependencies and retry behavior explicit. Airflow orchestrates work; it is not the bulk data transport. Follow-up: how do you prevent a backfill from exhausting the production database?',
  ],
  dbt: [
    'An incremental model misses corrections to older records. What assumption failed?',
    'A watermark on new timestamps may not capture late arrivals, updates, or deletes. Define the source change contract, choose an appropriate key and incremental strategy, and use a lookback or full refresh when needed. Test uniqueness, relationships, and reconciliation totals. Follow-up: how would you distinguish a transformation bug from a source correction?',
  ],
  snowflake: [
    'A dashboard query scans far more data than expected. What do you investigate before scaling compute?',
    'Inspect the query profile, pruning, join expansion, and filter placement. Partition-like organization and clustering choices affect how much data must be read; warehouse sizing does not repair an incorrect join. Separate queue time from execution time and account for cost. Follow-up: how would you benchmark without confusing cache hits with compute improvements?',
  ],
  cassandra: [
    'Why can a schema that works well in a relational database perform poorly in Cassandra?',
    'Cassandra modeling starts with queries and partition keys, often duplicating data to serve access paths. Bound partition size and avoid designs that require broad filtering or cross-partition joins. Explain consistency choices per operation and repair requirements. Follow-up: how would a time bucket change both partition growth and query fan-out?',
  ],
  dynamodb: [
    'One customer gets throttled while total table traffic seems modest. What would you check?',
    'Inspect partition-key distribution and hot access patterns rather than only aggregate capacity. Design keys and secondary indexes from required queries; consider bucketing or sharding with explicit read fan-out costs. Conditional writes can protect invariants. Follow-up: what consistency guarantees are available on the specific read path you chose?',
  ],
  rabbitmq: [
    'What is the difference between a publisher confirm and a consumer acknowledgement?',
    'A publisher confirm concerns broker acceptance under the configured queue and durability behavior; a consumer acknowledgement concerns handling of a delivery. Neither alone proves an external business effect completed exactly once. Acknowledge after safe processing, bound prefetch, and plan for redelivery and poison messages. Follow-up: how do you prevent endless immediate requeue loops?',
  ],
  bigquery: [
    'How would you lower the cost of a frequently run analytical query?',
    'Inspect bytes scanned, partition pruning, selected columns, join shape, and repeated transformations. Use partition filters and appropriate clustering, and consider materializing reused results with a clear freshness contract. LIMIT alone does not guarantee a cheap scan. Follow-up: how would you validate both cost and result equivalence?',
  ],
  sqlite: [
    'Why might SQLite be an excellent embedded database but struggle with many concurrent writers?',
    'Its embedded design removes a separate server, but writes are serialized. Keep transactions short, inspect busy handling, and understand journal-mode behavior; WAL can improve reader-writer coexistence without creating unlimited writers. Consider operational and deployment constraints before changing databases. Follow-up: how would you back up a live database consistently?',
  ],
  clickhouse: [
    'Why is an analytical column store not automatically a substitute for an OLTP database?',
    'Columnar scans and compression favor aggregations over selected columns, while frequent point updates and transactional workflows have different requirements. Explain the chosen table engine, ordering key, ingestion pattern, and mutation semantics. Benchmark realistic query and write patterns. Follow-up: how do late or duplicate events affect your aggregate results?',
  ],
  duckdb: [
    'When would you choose DuckDB over sending data to a database service?',
    'Choose an embedded analytical engine when local or in-process SQL over files fits the workload and deployment. Evaluate data size, memory, concurrency, and sharing requirements. It is not automatically a multi-user transactional server. Follow-up: how would you keep a large file query within memory and verify filter pushdown?',
  ],
  pandas: [
    'A merge unexpectedly multiplies the number of rows. What happened?',
    'Duplicate join keys on both sides create a many-to-many expansion. Check key uniqueness and null behavior, validate the expected relationship, and reconcile row counts and aggregates. Vectorization does not fix an incorrect join. Follow-up: when should you aggregate before merging, and when would that discard meaningful data?',
  ],
  numpy: [
    'Why can changing a sliced array unexpectedly change the original?',
    'Many slicing operations return a view sharing the original buffer; other indexing operations create copies. Be explicit about ownership when mutating, and inspect shape, strides, and dtype. Broadcasting avoids some copies but can still produce a very large output. Follow-up: what would you measure before forcing contiguous copies?',
  ],
};
