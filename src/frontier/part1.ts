import type { TechSkillDef } from '../types.js';

export const FRONTIER_SKILLS_PART1: readonly TechSkillDef[] = [
  {
    id: 'valkey',
    name: 'Valkey',
    lexiconName: 'Valkey',
    kind: 'database',
    categoryIds: ['database', 'backend', 'architecture'],
    aliases: ['valkey 8', 'open-source redis fork', 'linux foundation valkey'],
    summary:
      'Linux Foundation open-source in-memory data structure server delivering sub-millisecond caching, pub/sub, and multi-threaded I/O.',
    description:
      'Valkey is the vendor-neutral BSD-3-Clause successor forked from Redis 7.2.4 under the Linux Foundation and backed by AWS, Google Cloud, Oracle, and Ericsson. Valkey 8+ preserves drop-in RESP2/RESP3 protocol compatibility while introducing asynchronous I/O threading, dual-channel replication, and denser hash-table memory layouts that push single-node throughput past one million ops/sec.',
    whenToUse: [
      'Drop-in BSD-licensed replacement for Redis caching, distributed rate-limiting, session stores, and leaderboards.',
      'High-QPS read-heavy hot paths benefiting from Valkey 8 multi-threaded network I/O and memory-efficient dict layouts.',
      'Cloud-managed ElastiCache or Memorystore deployments standardizing on open-governance RESP3 engines.',
    ],
    whenNot: [
      'Durable primary system-of-record workloads requiring multi-key ACID transactions with strict fsync guarantees.',
      'Multi-terabyte cold datasets where NVMe/object-backed analytical or relational storage is orders of magnitude cheaper.',
      'Pure volatile string-blob caching across dozens of CPU cores on a single VM where Memcached slab allocation suffices.',
    ],
    pitfalls: [
      {
        title: 'Main command thread blocked by O(N) scans or Lua scripts',
        detail:
          'Even with async I/O threads offloading socket reads/writes, command execution remains single-threaded; KEYS *, huge SMEMBERS, or slow Lua scripts stall all concurrent clients.',
      },
      {
        title: 'Cache stampede on hot-key TTL expiration',
        detail:
          'Synchronized TTL expiry on a celebrity or config key triggers thousands of concurrent DB rebuilds; add random TTL jitter and singleflight request coalescing.',
      },
      {
        title: 'Fork copy-on-write memory spikes during RDB snapshots',
        detail:
          'Heavy write traffic during BGSAVE duplicates dirty memory pages via OS copy-on-write, risking Linux OOM kills if maxmemory exceeds ~65% of host RAM.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Valkey 8 scale past classic Redis single-thread limits while keeping atomic command semantics?',
        notes:
          'Valkey 8 offloads socket read/parse and write/flush plus TLS encryption onto worker I/O threads while serializing actual data-structure mutations on the main thread—preserving lock-free atomicity for INCR, ZADD, and Lua.',
      },
      {
        prompt: 'Walk through migrating a live production Redis 7 cluster to Valkey with zero downtime.',
        notes:
          'Attach Valkey 8 replicas to existing Redis 7.2 primaries using wire-compatible replication, verify replica lag reaches zero and client RESP compatibility, then execute controlled failover.',
      },
    ],
    cheatSheet: [
      { term: 'io-threads', meaning: 'Offloads socket read/parsing and TLS I/O across CPU cores while preserving atomic command execution.' },
      { term: 'allkeys-lfu', meaning: 'Frequency-aware eviction policy ideal for skewed power-law cache access distributions.' },
      { term: 'RESP3', meaning: 'Typed wire protocol supporting maps, sets, doubles, and client-side cache invalidation push messages.' },
      { term: 'Dual-Channel Replication', meaning: 'Streams RDB snapshot and incremental replication backlog concurrently to cut full-sync memory overhead.' },
    ],
    docsUrl: 'https://valkey.io/topics/',
    usageExamples: [
      {
        title: 'Atomic sliding-window quota check via Valkey Lua script',
        lang: 'typescript',
        code: "const SLIDING_LIMIT = `\n  local key = KEYS[1]\n  local now = tonumber(ARGV[1])\n  local window = tonumber(ARGV[2])\n  local limit = tonumber(ARGV[3])\n  redis.call('ZREMRANGEBYSCORE', key, 0, now - window)\n  local count = redis.call('ZCARD', key)\n  if count >= limit then return 0 end\n  redis.call('ZADD', key, now, now .. ':' .. ARGV[4])\n  redis.call('PEXPIRE', key, window)\n  return 1\n`;\nconst allowed = await valkey.eval(SLIDING_LIMIT, 1, `rl:${tenantId}`, Date.now(), 60_000, 120, reqId);",
        note: 'Executes prune, count, insert, and TTL refresh atomically on the Valkey command thread without race conditions.',
      },
      {
        title: 'Production valkey.conf tuning for caching and async I/O',
        lang: 'bash',
        code: 'valkey-server --maxmemory 12gb \\\n  --maxmemory-policy allkeys-lfu \\\n  --io-threads 4 \\\n  --lazyfree-lazy-eviction yes \\\n  --lazyfree-lazy-expire yes',
        note: 'Enables LFU eviction, async UNLINK-style background memory freeing, and multi-threaded socket I/O.',
      },
    ],
    reviewPoints: [
      {
        point: 'Explicit maxmemory and eviction policy',
        detail: 'Verify caches configure allkeys-lfu or volatile-lru rather than noeviction unless acting as a queue.',
      },
      {
        point: 'Bounded collection cardinality',
        detail: 'Ensure hashes, sets, and sorted sets have explicit trimming (ZREMRANGEBYRANK / XTRIM) so keys never grow unbounded.',
      },
      {
        point: 'Lazy-free deletion for large keys',
        detail: 'Use UNLINK instead of DEL on multi-megabyte collections to avoid main-thread deallocation stalls.',
      },
    ],
    productionChecklist: [
      'Cap maxmemory at <= 65-70% of container RAM to leave headroom for replication buffers and BGSAVE copy-on-write pages.',
      'Set explicit connect/command timeouts and jittered TTLs in clients, and ban KEYS * in production via rename-command or ACLs.',
      'Enable lazyfree-lazy-eviction and monitor evicted_keys, latest_fork_usec, and replication lag in Prometheus.',
    ],
    related: [
      { toId: 'redis', kind: 'alternative' },
      { toId: 'memcached', kind: 'alternative' },
      { toId: 'caching', kind: 'related' },
      { toId: 'rate-limiting', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  {
    id: 'memcached',
    name: 'Memcached',
    lexiconName: 'Memcached',
    kind: 'database',
    categoryIds: ['database', 'backend', 'architecture'],
    aliases: ['slab allocator cache', 'mcrouter', 'volatile kv cache'],
    summary:
      'Multi-threaded volatile in-memory key-value cache engineered around deterministic slab allocation and predictable tail latency.',
    description:
      'Memcached is a battle-tested, multi-threaded volatile object cache designed to absorb massive read concurrency in front of relational and document stores. By partitioning RAM into fixed-size slab classes rather than calling general-purpose malloc/free per item, Memcached avoids heap fragmentation and scales linearly across all CPU cores on a single node.',
    whenToUse: [
      'Pure look-aside key-value caching of serialized HTML fragments, API responses, or user profile blobs at extreme QPS.',
      'Vertically scaling cache throughput across 16–64 vCPUs on a single instance without managing cluster shard slots.',
      'Strict memory-ceiling environments requiring zero fragmentation and predictable sub-millisecond p99 latency.',
    ],
    whenNot: [
      'Workloads needing native sorted sets, streams, pub/sub, geospatial indexes, or server-side Lua scripting (use Valkey/Redis).',
      'State that cannot survive cold cache restarts—such as unbacked sessions, durable job queues, or financial counters.',
      'Values routinely exceeding 1–5 MB where object storage or CDN edge caching is far better suited.',
    ],
    pitfalls: [
      {
        title: 'Slab calcification when value size distributions shift',
        detail:
          'Pages assigned to 2 KB slabs early in process life can starve new 16 KB payloads and cause premature evictions unless modern slab_reassign / automove is active.',
      },
      {
        title: 'Modulo hashing rehashing 90%+ of keys when a node dies',
        detail:
          'Using hash(key) % N invalidates almost the entire cache ring on node resize; always route clients via consistent hashing (ketama / Jump Hash).',
      },
      {
        title: 'Unauthenticated UDP or plaintext port 11211 exposure',
        detail:
          'Exposed Memcached ports have caused massive DDoS amplification and data leaks; disable UDP (-U 0), bind to private VPC interfaces, and enforce SASL/TLS.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why would a large-scale social graph or web tier still choose Memcached over Redis/Valkey for look-aside caching?',
        notes:
          'True symmetric multi-threading across cores, simpler operational model with zero persistence/fork pauses, and slab allocation eliminating jemalloc fragmentation for pure get/set/cas workloads.',
      },
      {
        prompt: 'How do Check-And-Set (CAS) tokens in Memcached prevent stale overwrites without distributed locks?',
        notes:
          'gets returns a monotonic 64-bit cas_unique version token per key; cas succeeds only if no concurrent writer mutated that key since it was read.',
      },
    ],
    cheatSheet: [
      { term: 'Slab Class', meaning: 'Pre-carved 1 MB memory pages divided into fixed-size chunks (growth factor -f) to prevent fragmentation.' },
      { term: 'gets / cas', meaning: 'Optimistic concurrency primitive verifying a 64-bit mutation token before updating a cached item.' },
      { term: 'Consistent Hashing', meaning: 'Ketama virtual-node ring limiting key remapping to ~1/N when adding or losing a cache node.' },
      { term: 'Lease / Gutter Pool', meaning: 'Pattern mitigating thundering herds and hot-shard failures when a primary cache node restarts.' },
    ],
    docsUrl: 'https://memcached.org/',
    usageExamples: [
      {
        title: 'Optimistic read-modify-write cache update using gets + cas',
        lang: 'python',
        code: 'for _ in range(3):\n    raw, cas_token = mc.gets(f"profile:{user_id}")\n    if raw is None:\n        mc.add(f"profile:{user_id}", serialize(fresh), expire=300)\n        break\n    updated = merge_badge(deserialize(raw), badge)\n    if mc.cas(f"profile:{user_id}", serialize(updated), cas_token, expire=300):\n        break',
        note: 'Retries cleanly on concurrent contention without holding blocking locks across network round-trips.',
      },
      {
        title: 'Hardened Memcached daemon startup flags',
        lang: 'bash',
        code: 'memcached -m 16384 -t 8 -c 8192 -U 0 -l 10.0.4.12 -o modern',
        note: 'Allocates 16 GB across 8 worker threads, disables UDP (-U 0), and enables modern segmented LRU + slab automove.',
      },
    ],
    reviewPoints: [
      {
        point: 'Consistent hashing client configuration',
        detail: 'Confirm client pools use ketama consistent hashing with dead-server backoff rather than naive modulo routing.',
      },
      {
        point: 'Payload compression threshold',
        detail: 'Compress JSON/protobuf values above ~1 KB client-side to fit lower slab classes and cut NIC egress.',
      },
      {
        point: 'Cold-cache database survival',
        detail: 'Verify the backing database has circuit breakers or read-pool headroom if a Memcached fleet restarts cold.',
      },
    ],
    productionChecklist: [
      'Disable UDP (-U 0), restrict port 11211 to private VPC security groups, and enable -o modern for slab automove and segmented LRU.',
      'Configure client pools with ketama consistent hashing, bounded failover timeouts (<50ms), and singleflight stampede protection.',
      'Track slab evictions, evicted_unfetched, and listen_disabled_num per slab class to spot sizing imbalances early.',
    ],
    related: [
      { toId: 'valkey', kind: 'alternative' },
      { toId: 'redis', kind: 'alternative' },
      { toId: 'caching', kind: 'related' },
      { toId: 'postgresql', kind: 'pairs_with' },
    ],
    icon: 'Layers',
  },
  {
    id: 'cockroachdb',
    name: 'CockroachDB',
    lexiconName: 'CockroachDB',
    kind: 'database',
    categoryIds: ['database', 'cloud', 'architecture'],
    aliases: ['distributed sql', 'newsql', 'crdb'],
    summary:
      'Geo-distributed PostgreSQL-wire-compatible SQL database providing Raft-replicated survivability and serializable ACID transactions.',
    description:
      'CockroachDB shards relational tables automatically into 512 MB contiguous key-value ranges stored in Pebble LSM trees and replicated across zones or regions via Raft consensus. Using Hybrid Logical Clocks (HLC) rather than specialized atomic hardware, it guarantees default SERIALIZABLE isolation while surviving disk, node, AZ, or regional outages without manual failover.',
    whenToUse: [
      'Financial ledgers, billing, inventory, and identity systems requiring multi-AZ or multi-region zero-RPO survivability.',
      'OLTP workloads outgrowing single-primary PostgreSQL write scale while still needing strict multi-row ACID transactions.',
      'Data-residency compliance (GDPR) pinning tenant rows to regional Raft leaseholders via REGIONAL BY ROW.',
    ],
    whenNot: [
      'Single-region apps under ~10k TPS where managed PostgreSQL delivers sub-millisecond intra-node commits at much lower cost.',
      'OLAP star-schema aggregations scanning billions of rows (offload via changefeeds to ClickHouse, Snowflake, or Iceberg).',
      'Lift-and-shift apps relying heavily on PostgreSQL stored procedures, triggers, or monotonic SERIAL primary keys without testing.',
    ],
    pitfalls: [
      {
        title: 'Range write hotspots from sequential SERIAL or timestamp primary keys',
        detail:
          'Monotonically increasing primary keys funnel every INSERT onto a single Raft range leaseholder; use gen_random_uuid() or hash-sharded indexes.',
      },
      {
        title: 'Cross-region Raft quorum RTT inflating every write transaction',
        detail:
          'Spanning 3 continents means every commit waits for cross-ocean quorum; align table localities (REGIONAL BY TABLE / ROW) with client geography.',
      },
      {
        title: 'Missing client-side retry loops on SQLSTATE 40001 serialization errors',
        detail:
          'Under SERIALIZABLE contention, CockroachDB aborts conflicting transactions with 40001; wrappers must replay the transaction block idempotently.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does CockroachDB achieve distributed transactions without Google Spanner’s TrueTime atomic clocks?',
        notes:
          'It combines NTP-bounded Hybrid Logical Clocks (HLC) with an uncertainty interval; if a reader encounters a timestamp within its clock uncertainty window, it restarts at a higher timestamp to preserve external consistency.',
      },
      {
        prompt: 'Why do sequential auto-increment IDs cripple distributed range-partitioned SQL engines?',
        notes:
          'Keys are sorted lexicographically across 512 MB ranges, so monotonic IDs concentrate 100% of writes onto the final range’s single leaseholder node.',
      },
    ],
    cheatSheet: [
      { term: 'Range & Leaseholder', meaning: '512 MB sorted key-space shard replicated via Raft; the leaseholder coordinates reads and writes.' },
      { term: 'Hybrid Logical Clock', meaning: 'Combines physical wall time + logical counter to order causal events across nodes.' },
      { term: 'SQLSTATE 40001', meaning: 'Retryable serialization failure code requiring idempotent client transaction retry.' },
      { term: 'REGIONAL BY ROW', meaning: 'Table locality clause homing individual rows to specific cloud regions by a crdb_region column.' },
    ],
    docsUrl: 'https://www.cockroachlabs.com/docs/',
    usageExamples: [
      {
        title: 'Geo-partitioned multi-region ledger table with UUID keys',
        lang: 'sql',
        code: "CREATE TABLE ledger_entries (\n  id UUID NOT NULL DEFAULT gen_random_uuid(),\n  tenant_id UUID NOT NULL,\n  amount_cents INT8 NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  PRIMARY KEY (tenant_id, id)\n) LOCALITY REGIONAL BY ROW;",
        note: 'Compound (tenant_id, UUID) primary key distributes Raft writes evenly while co-locating tenant scans.',
      },
      {
        title: 'Idempotent transaction retry loop handling SQLSTATE 40001',
        lang: 'go',
        code: 'err := crdbpgx.ExecuteTx(ctx, pool, pgx.TxOptions{}, func(tx pgx.Tx) error {\n  _, err := tx.Exec(ctx,\n    `UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1`,\n    debitCents, acctID,\n  )\n  return err\n})',
        note: 'crdbpgx automatically wraps SAVEPOINT cockroach_restart and retries transient 40001 contention.',
      },
    ],
    reviewPoints: [
      {
        point: 'UUID or hash-sharded primary keys',
        detail: 'Reject SERIAL / BIGSERIAL primary keys on high-write tables to prevent single-leaseholder hotspots.',
      },
      {
        point: 'Transaction retry wrapper discipline',
        detail: 'Ensure no non-idempotent side effects (emails, webhooks) fire inside a retryable 40001 transaction closure.',
      },
      {
        point: 'Follower reads for stale-tolerant queries',
        detail: 'Use AS OF SYSTEM TIME follower_read_timestamp() on read-heavy dashboards to read from the nearest local replica.',
      },
    ],
    productionChecklist: [
      'Enforce NTP clock-sync monitoring across nodes and alert if clock offset approaches max-offset (~500ms default).',
      'Wrap all multi-statement transactions in SQLSTATE 40001 retry helpers and verify UUID/compound key distribution.',
      'Configure enterprise/core changefeeds or scheduled object-storage backups and test zone-failure failover drills.',
    ],
    related: [
      { toId: 'postgresql', kind: 'alternative' },
      { toId: 'dynamodb', kind: 'alternative' },
      { toId: 'consensus-raft', kind: 'depends_on' },
      { toId: 'distributed-systems', kind: 'related' },
    ],
    icon: 'Database',
  },
  {
    id: 'ebpf',
    name: 'eBPF',
    lexiconName: 'eBPF',
    kind: 'platform',
    categoryIds: ['devops', 'observability', 'security'],
    aliases: ['extended berkeley packet filter', 'cilium', 'bpftrace', 'xdp'],
    summary:
      'Linux kernel verifier-backed bytecode runtime enabling zero-instrumentation observability, XDP packet processing, and runtime security.',
    description:
      'Extended Berkeley Packet Filter (eBPF) lets privileged engineers load sandboxed, JIT-compiled programs directly into the Linux kernel without modifying kernel source or risking kernel panics via loadable modules. Validated statically for termination and memory safety by the kernel verifier, eBPF powers Cilium sidecarless networking, continuous profiling, Tetragon/Falco security enforcement, and XDP line-rate DDoS mitigation.',
    whenToUse: [
      'Cluster-wide L3/L4/L7 Kubernetes networking and kube-proxy replacement via Cilium without per-pod Envoy sidecar overhead.',
      'Zero-code-change continuous CPU profiling, syscall latency histograms, and TLS uprobes across polyglot production fleets.',
      'Line-rate XDP packet dropping at the NIC driver before Linux sk_buff allocation during volumetric DDoS attacks.',
    ],
    whenNot: [
      'Application-level business metrics or semantic distributed traces that belong in explicit OpenTelemetry SDK spans.',
      'Restricted serverless/FaaS sandboxes where containers lack CAP_BPF / CAP_PERFMON or host kernel access.',
      'Complex stateful L7 transformations or unbounded loops that cannot pass the Linux kernel eBPF verifier.',
    ],
    pitfalls: [
      {
        title: 'Kernel version skew breaking struct offsets without CO-RE / BTF',
        detail:
          'Hardcoding kernel struct layouts breaks across distro upgrades; compile with BPF CO-RE (Compile Once – Run Everywhere) against kernel BTF metadata.',
      },
      {
        title: 'High-frequency kprobes adding hidden syscall CPU tax',
        detail:
          'Attaching unthrottled kprobes to read()/write() or scheduler hot paths on busy hosts can burn 10-20% CPU; aggregate in per-CPU BPF maps before ring-buffer export.',
      },
      {
        title: 'Over-granting privileged container capabilities instead of least-privilege CAP_BPF',
        detail:
          'Running observability daemonsets with --privileged exposes full host root escape vectors; scope capabilities strictly to CAP_BPF, CAP_PERFMON, and CAP_NET_ADMIN.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does the Linux kernel guarantee an eBPF program cannot crash the host or hang in an infinite loop?',
        notes:
          'Before JIT compilation, the in-kernel verifier performs static control-flow DAG analysis, bounds-checks all pointer/map accesses, forbids arbitrary kernel memory writes, and enforces bounded instruction counts.',
      },
      {
        prompt: 'Why is XDP dramatically faster than iptables for dropping malicious UDP flood packets?',
        notes:
          'XDP executes inside the NIC driver receive hook on raw DMA ring buffers before the kernel allocates sk_buff structs or traverses netfilter chains.',
      },
    ],
    cheatSheet: [
      { term: 'eBPF Verifier', meaning: 'In-kernel static analyzer proving memory safety, valid helper calls, and bounded execution before JIT.' },
      { term: 'BPF Maps & RingBuf', meaning: 'Shared key-value/per-CPU data structures and lockless ring buffers exchanging state between kernel and user space.' },
      { term: 'XDP (eXpress Data Path)', meaning: 'Earliest NIC driver packet hook capable of XDP_DROP / XDP_REDIRECT at tens of millions of pps.' },
      { term: 'CO-RE & BTF', meaning: 'BPF Type Format relocations letting one compiled eBPF object run portably across Linux kernel versions.' },
    ],
    docsUrl: 'https://ebpf.io/what-is-ebpf/',
    usageExamples: [
      {
        title: 'bpftrace one-liner measuring block I/O latency histogram by process',
        lang: 'bash',
        code: "sudo bpftrace -e '\n  tracepoint:block:block_rq_issue { @start[args->dev, args->sector] = nsecs; }\n  tracepoint:block:block_rq_complete /@start[args->dev, args->sector]/ {\n    @usecs[comm] = hist((nsecs - @start[args->dev, args->sector]) / 1000);\n    delete(@start[args->dev, args->sector]);\n  }'",
        note: 'Aggregates microsecond disk latency histograms inside kernel BPF maps without streaming every event to userspace.',
      },
      {
        title: 'Minimal XDP C program dropping packets from a blocked IPv4 subnet',
        lang: 'c',
        code: 'SEC("xdp")\nint xdp_drop_blocklist(struct xdp_md *ctx) {\n  void *data = (void *)(long)ctx->data;\n  void *data_end = (void *)(long)ctx->data_end;\n  struct ethhdr *eth = data;\n  if ((void *)(eth + 1) > data_end) return XDP_PASS;\n  if (eth->h_proto != __constant_htons(ETH_P_IP)) return XDP_PASS;\n  struct iphdr *ip = (void *)(eth + 1);\n  if ((void *)(ip + 1) > data_end) return XDP_PASS;\n  return bpf_map_lookup_elem(&blocked_ips, &ip->saddr) ? XDP_DROP : XDP_PASS;\n}',
        note: 'Explicit data_end pointer bounds checks satisfy the eBPF verifier while dropping blocked IPs at driver speed.',
      },
    ],
    reviewPoints: [
      {
        point: 'Verifier bounds checks & CO-RE portability',
        detail: 'Confirm kernel BTF (CONFIG_DEBUG_INFO_BTF=y) and CO-RE headers are used rather than fragile runtime clang builds.',
      },
      {
        point: 'In-kernel aggregation vs ringbuf flood',
        detail: 'Aggregate counters/histograms in BPF_MAP_TYPE_PERCPU_HASH and watch ringbuf drop counters under load.',
      },
      {
        point: 'Minimal Linux capabilities',
        detail: 'Use CAP_BPF + CAP_PERFMON rather than full privileged: true pod specs wherever kernel >= 5.8.',
      },
    ],
    productionChecklist: [
      'Verify target Linux nodes expose BTF (/sys/kernel/btf/vmlinux) and test CO-RE relocations across staging kernel upgrades.',
      'Measure CPU overhead on high-frequency tracepoints/uprobes under peak synthetic traffic before fleet-wide rollout.',
      'Scope DaemonSet securityContexts to minimal BPF capabilities and monitor BPF map fullness and ring-buffer lost events.',
    ],
    related: [
      { toId: 'linux', kind: 'depends_on' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'opentelemetry', kind: 'pairs_with' },
      { toId: 'envoy', kind: 'pairs_with' },
    ],
    icon: 'Activity',
  },
  {
    id: 'wasm',
    name: 'WebAssembly (WASM)',
    lexiconName: 'WebAssembly',
    kind: 'platform',
    categoryIds: ['language', 'frontend', 'cloud'],
    aliases: ['wasm', 'wasi', 'wasmtime', 'component model'],
    summary:
      'Portable, capability-sandboxed binary instruction format delivering near-native execution across browsers, edge POPs, and plugin hosts.',
    description:
      'WebAssembly (WASM) is a stack-based virtual instruction format compiled from Rust, C, C++, Go, or Zig into deterministic, memory-isolated linear memory modules. In browsers it accelerates CAD, video codecs, Figma-class canvases, and SQLite/DuckDB engines; on servers, WASI and runtimes like Wasmtime execute untrusted tenant plugins and Envoy filters with microsecond cold starts and capability-based security.',
    whenToUse: [
      'Compute-heavy browser workloads—image/video codecs, cryptography, physics, CAD canvases, or in-browser DuckDB/SQLite.',
      'Multi-tenant plugin sandboxes (Envoy proxy-wasm, UDFs in databases, Shopify/Cloudflare edge functions) needing <1ms startup.',
      'Sharing one battle-tested Rust/C++ core engine deterministically across web, mobile, CLI, and server runtimes.',
    ],
    whenNot: [
      'Standard CRUD DOM rendering where JavaScript frameworks already hit 60fps and WASM boundary marshaling adds overhead.',
      'Workloads requiring unrestricted POSIX raw sockets, fork(), or direct GPU kernel drivers outside WASI host bindings.',
      'Large GC-heavy runtimes bundled naively into 20 MB .wasm binaries that regress mobile First Contentful Paint.',
    ],
    pitfalls: [
      {
        title: 'Chatty JS-to-WASM string/JSON serialization across linear memory',
        detail:
          'Copying megabytes of UTF-8 strings across the host boundary on every frame erases compute gains; pass typed-array views or batch coarse-grained calls.',
      },
      {
        title: 'Blocking the browser main thread with synchronous WASM instantiation or compute',
        detail:
          'Use WebAssembly.instantiateStreaming() over HTTP with application/wasm MIME type and run heavy loops inside a Web Worker.',
      },
      {
        title: 'Unbounded guest execution in multi-tenant server sandboxes without fuel/epoch limits',
        detail:
          'Memory isolation alone does not stop infinite loops; configure Wasmtime fuel metering or epoch interruption plus max linear memory pages.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why can server-side WASI sandboxes run thousands of untrusted tenant plugins on one host more densely than containers?',
        notes:
          'WASM enforces bounds-checked linear memory and capability-explicit host imports in-process with kilobytes of footprint and sub-millisecond instantiation, avoiding guest OS/namespace overhead.',
      },
      {
        prompt: 'When does moving a hot JavaScript function to Rust + WASM actually make a web app slower?',
        notes:
          'When frequent fine-grained calls copy strings/objects across the JS/WASM linear-memory boundary, costing more in UTF-8 encode/decode than JIT-optimized V8 JS saved.',
      },
    ],
    cheatSheet: [
      { term: 'Linear Memory', meaning: 'Contiguous bounds-checked byte array isolated per WASM instance with no ambient host pointers.' },
      { term: 'WASI & WIT', meaning: 'WebAssembly System Interface and Component Model IDL granting explicit capability handles (files, clocks, HTTP).' },
      { term: 'instantiateStreaming', meaning: 'Compiles and instantiates a .wasm module concurrently while bytes stream from the network.' },
      { term: 'Fuel / Epoch Metering', meaning: 'Host runtime instruction/time quotas preempting runaway tenant WASM modules deterministically.' },
    ],
    docsUrl: 'https://webassembly.org/',
    usageExamples: [
      {
        title: 'Streaming WASM module instantiation inside a browser Web Worker',
        lang: 'typescript',
        code: "const { instance } = await WebAssembly.instantiateStreaming(\n  fetch('/wasm/image_kernel.wasm'),\n  { env: { abort: () => { throw new Error('wasm abort'); } } },\n);\nconst exports = instance.exports as { memory: WebAssembly.Memory; blur: (ptr: number, len: number) => void };\nconst view = new Uint8Array(exports.memory.buffer, 0, pixels.byteLength);\nview.set(pixels);\nexports.blur(0, pixels.byteLength);",
        note: 'Streams compilation off the network and mutates pixels in-place inside shared linear memory.',
      },
      {
        title: 'Rust wasm-bindgen export compiled with size optimization',
        lang: 'rust',
        code: 'use wasm_bindgen::prelude::*;\n\n#[wasm_bindgen]\npub fn checksum_fnv1a(bytes: &[u8]) -> u64 {\n    let mut hash: u64 = 0xcbf29ce484222325;\n    for &b in bytes {\n        hash ^= u64::from(b);\n        hash = hash.wrapping_mul(0x100000001b3);\n    }\n    hash\n}',
        note: 'Accepts a byte slice directly to minimize JS-to-WASM marshaling overhead.',
      },
    ],
    reviewPoints: [
      {
        point: 'Coarse-grained host/guest boundary',
        detail: 'Keep loops inside WASM and exchange flat typed buffers rather than per-item JS object callbacks.',
      },
      {
        point: 'Binary size & streaming MIME headers',
        detail: 'Serve .wasm with Content-Type: application/wasm, Brotli compression, and wasm-opt -Oz stripping.',
      },
      {
        point: 'Server-side fuel, memory, and WASI capability caps',
        detail: 'Enforce strict linear-memory ceilings, execution fuel/epoch timeouts, and zero ambient filesystem mounts.',
      },
    ],
    productionChecklist: [
      'Serve .wasm assets with Content-Type: application/wasm + Brotli compression and run heavy compute inside Web Workers.',
      'Optimize release builds with LTO and wasm-opt, verifying gzipped bundle budgets in CI.',
      'In server/plugin hosts, enforce per-invocation memory limits, fuel/epoch timeouts, and explicit WASI capability allowlists.',
    ],
    related: [
      { toId: 'rust', kind: 'pairs_with' },
      { toId: 'c', kind: 'pairs_with' },
      { toId: 'cloudflare', kind: 'pairs_with' },
      { toId: 'web-performance', kind: 'related' },
    ],
    icon: 'Cpu',
  },
  {
    id: 'envoy',
    name: 'Envoy Proxy',
    lexiconName: 'Envoy Proxy',
    kind: 'tool',
    categoryIds: ['api', 'architecture', 'devops'],
    aliases: ['envoy', 'xds', 'istio data plane', 'envoy gateway'],
    summary:
      'Cloud-native C++ L4/L7 edge and service mesh proxy featuring dynamic xDS APIs, gRPC/HTTP3 routing, circuit breaking, and rich telemetry.',
    description:
      'Envoy is a high-performance C++ distributed proxy designed as the universal data plane for modern microservice meshes (Istio, Cilium L7) and Kubernetes Gateway API ingress. Configured dynamically without reloads via gRPC xDS discovery streams (LDS, RDS, CDS, EDS), Envoy provides per-RPC load balancing, automatic mTLS (SDS), outlier detection, retries with hedging, and native OpenTelemetry spans.',
    whenToUse: [
      'API gateway or service-mesh sidecar/waypoint needing L7 gRPC, HTTP/2, and HTTP/3 load balancing with zero-reload xDS updates.',
      'Uniform cross-language resilience policies—outlier ejection, circuit breaking, rate-limit callouts, and mTLS rotation.',
      'Canary traffic splitting, header-based routing, and request mirroring (shadowing) with consistent golden-signal metrics.',
    ],
    whenNot: [
      'Simple static file serving and single-VM reverse proxying where a 30-line Nginx or Caddy config is far simpler to operate.',
      'Ultra-low-latency L4 packet forwarding where kernel eBPF/IPVS avoids userspace socket proxy hops entirely.',
      'Small monolith deployments without dedicated platform engineers to maintain an xDS control plane.',
    ],
    pitfalls: [
      {
        title: 'Retry storms multiplying cascading failures across mesh hops',
        detail:
          'Configuring 3 retries at both ingress Envoy and downstream sidecar Envoys turns 1 failure into 9 upstream calls; cap retry_budget (~20%) and retry only at the edge.',
      },
      {
        title: 'Unbounded xDS cluster/endpoint fan-out exhausting sidecar RAM',
        detail:
          'Pushing all 5,000 Kubernetes services into every Envoy sidecar consumes gigabytes of memory fleet-wide; scope visibility via Istio Sidecar resources or ambient waypoints.',
      },
      {
        title: 'Misconfigured xff_num_trusted_hops allowing client IP spoofing',
        detail:
          'Trusting raw X-Forwarded-For headers lets attackers bypass IP rate limits and geo-blocks; set exact xff_num_trusted_hops matching your external load-balancer count.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Envoy’s xDS architecture eliminate the reload spikes seen in traditional file-based reverse proxies?',
        notes:
          'Listeners, routes, clusters, endpoints, and TLS secrets stream incrementally over gRPC xDS APIs and swap locklessly via thread-local RCU pointers without forking worker processes or dropping connections.',
      },
      {
        prompt: 'Explain how Envoy outlier detection differs from active health checks.',
        notes:
          'Active checks poll /healthz periodically, whereas passive outlier detection tracks live consecutive 5xx/gateway failures or latency standard deviations and ejects unhealthy hosts immediately.',
      },
    ],
    cheatSheet: [
      { term: 'LDS / RDS / CDS / EDS', meaning: 'Dynamic Listener, Route, Cluster, and Endpoint Discovery Services forming the xDS API.' },
      { term: 'Outlier Detection', meaning: 'Passive health ejection removing upstream hosts exhibiting consecutive 5xxs or p99 latency spikes.' },
      { term: 'Circuit Breakers', meaning: 'Hard upstream caps on max_connections, max_pending_requests, and max_requests to prevent queue collapse.' },
      { term: 'Request Shadowing', meaning: 'Fire-and-forget asynchronous mirroring of live production traffic to a dark-launch cluster.' },
    ],
    docsUrl: 'https://www.envoyproxy.io/docs',
    usageExamples: [
      {
        title: 'Envoy cluster definition with HTTP/2 gRPC, circuit breakers, and outlier ejection',
        lang: 'yaml',
        code: 'name: payments_grpc\ntype: STRICT_DNS\nconnect_timeout: 0.5s\ntyped_extension_protocol_options:\n  envoy.extensions.upstreams.http.v3.HttpProtocolOptions:\n    "@type": type.googleapis.com/envoy.extensions.upstreams.http.v3.HttpProtocolOptions\n    explicit_http_config:\n      http2_protocol_options: {}\ncircuit_breakers:\n  thresholds:\n    - max_connections: 1024\n      max_pending_requests: 256\n      max_retries: 32\noutlier_detection:\n  consecutive_5xx: 5\n  base_ejection_time: 30s',
        note: 'Combines L7 HTTP/2 multiplexing with bounded retry concurrency and automatic unhealthy-pod ejection.',
      },
      {
        title: 'Inspecting live upstream outlier ejections and circuit-breaker trips via Admin API',
        lang: 'bash',
        code: "curl -s http://127.0.0.1:9901/stats | grep -E 'cluster\\.payments_grpc\\.(upstream_rq_retry|outlier_detection\\.ejections_active|upstream_cx_overflow)'",
        note: 'Bind port 9901 strictly to 127.0.0.1 so external callers can never hit Envoy admin endpoints.',
      },
    ],
    reviewPoints: [
      {
        point: 'Bounded retry budgets and idempotency',
        detail: 'Restrict automatic retries to idempotent methods/status codes with a cluster-wide retry_budget cap.',
      },
      {
        point: 'Loopback-only Admin interface',
        detail: 'Ensure the Envoy admin port (9901) binds strictly to 127.0.0.1 / unix socket—never 0.0.0.0.',
      },
      {
        point: 'Explicit route & idle timeouts',
        detail: 'Configure route timeout, stream_idle_timeout, and normalize_path: true on edge HTTP connection managers.',
      },
    ],
    productionChecklist: [
      'Bind the Envoy admin interface exclusively to loopback, enable path normalization, and set exact xff_num_trusted_hops at ingress.',
      'Configure explicit route timeouts, circuit-breaker pending-request ceilings, retry budgets, and passive outlier detection.',
      'Enable overload_manager heap watermarks so Envoy sheds load gracefully with 503s before hitting container OOM kills.',
    ],
    related: [
      { toId: 'nginx', kind: 'alternative' },
      { toId: 'load-balancing', kind: 'related' },
      { toId: 'grpc', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'zero-trust', kind: 'pairs_with' },
    ],
    icon: 'Network',
  },
  {
    id: 'nats',
    name: 'NATS & JetStream',
    lexiconName: 'NATS',
    kind: 'platform',
    categoryIds: ['data', 'backend', 'architecture', 'api'],
    aliases: ['jetstream', 'nats.io', 'cloud-native pub/sub'],
    summary:
      'Single-binary Go messaging fabric uniting sub-millisecond subject-based pub/sub, request-reply RPC, and Raft-backed JetStream persistence.',
    description:
      'NATS is a lightweight CNCF messaging system built in Go around hierarchical wildcard subjects (orders.us.created), leaf-node edge clustering, and zero-dependency operation. Core NATS delivers fire-and-forget pub/sub and location-transparent request-reply in hundreds of microseconds, while its built-in JetStream engine adds Raft-replicated durable streams, exactly-once deduplication headers, KV stores, and pull/push consumers in a single ~20 MB binary.',
    whenToUse: [
      'Low-latency microservice command/event fabrics needing wildcard subject routing, queue groups, and native request-reply.',
      'Multi-region, IoT, or retail-edge topologies bridging intermittent WAN links via outbound-only NATS Leaf Nodes.',
      'Teams wanting durable streams, KV watch state, and work queues without operating JVM/KRaft clusters.',
    ],
    whenNot: [
      'Multi-petabyte immutable analytical event logs scanned by Spark/Flink batch jobs (Apache Kafka + Iceberg excels here).',
      'Complex AMQP legacy enterprise broker routing or JMS transaction managers already standardized on RabbitMQ.',
      'Using Core NATS (non-JetStream) for financial or order events that must never drop when consumers disconnect.',
    ],
    pitfalls: [
      {
        title: 'Publishing critical business events on ephemeral Core NATS instead of JetStream',
        detail:
          'Core NATS drops messages when no subscriber is connected or a slow consumer overflows max_pending; use JetStream PubAck for durable delivery.',
      },
      {
        title: 'Slow-consumer disconnects from unbounded wildcard subscriptions',
        detail:
          'Subscribing to > (all subjects) without sufficient worker concurrency fills server outbound buffers and triggers Slow Consumer disconnects.',
      },
      {
        title: 'Missing Nats-Msg-Id header causing duplicate entries on publisher retry',
        detail:
          'Network retries after lost ACKs duplicate stream records unless publishers attach deterministic Nats-Msg-Id within the stream duplicate_window.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Compare NATS JetStream, Apache Kafka, and RabbitMQ across operational footprint, routing flexibility, and throughput scale.',
        notes:
          'NATS ships as one small Go binary with hierarchical wildcard subjects, edge leaf nodes, and sub-ms RPC+streams; Kafka wins on massive partitioned log retention and lakehouse throughput; RabbitMQ excels at rich exchange/queue routing.',
      },
      {
        prompt: 'How do NATS Leaf Nodes simplify multi-cloud or retail-edge connectivity across NAT firewalls?',
        notes:
          'Edge leaf servers initiate outbound TLS/mTLS connections to a central hub cluster, providing local sub-millisecond pub/sub offline resilience without opening inbound firewall ports.',
      },
    ],
    cheatSheet: [
      { term: 'Subject Wildcards (* / >)', meaning: '* matches a single token (orders.*.paid); > matches any trailing hierarchy (orders.>).' },
      { term: 'Queue Group', meaning: 'Load-balances messages across subscribers sharing a queue name with zero broker reconfiguration.' },
      { term: 'JetStream Pull Consumer', meaning: 'Client-paced batch fetching preventing backpressure overload alongside explicit Ack/Nak/Term.' },
      { term: 'Nats-Msg-Id', meaning: 'Idempotency header deduplicated by JetStream within its configured duplicate_window.' },
    ],
    docsUrl: 'https://docs.nats.io/',
    usageExamples: [
      {
        title: 'Idempotent JetStream publish + pull consumer worker in Go',
        lang: 'go',
        code: '_, err := js.Publish(ctx, "orders.eu.paid", payload, jetstream.WithMsgID(orderID))\nif err != nil { return err }\n\ncons, _ := js.CreateOrUpdateConsumer(ctx, "ORDERS", jetstream.ConsumerConfig{\n  Durable: "fulfillment-worker", AckPolicy: jetstream.AckExplicitPolicy, MaxDeliver: 5,\n})\nbatch, _ := cons.Fetch(32, jetstream.FetchMaxWait(2*time.Second))\nfor msg := range batch.Messages() {\n  if err := handleOrder(msg.Data()); err == nil { _ = msg.Ack() } else { _ = msg.NakWithDelay(time.Second) }\n}',
        note: 'Pairs Nats-Msg-Id publisher deduplication with explicit pull-consumer batching and bounded retries.',
      },
      {
        title: 'Inspecting JetStream stream Raft health and consumer lag via NATS CLI',
        lang: 'bash',
        code: 'nats stream report && nats consumer report ORDERS',
        note: 'Surfaces Raft leader placement, storage utilization, unacknowledged messages, and redelivery spikes.',
      },
    ],
    reviewPoints: [
      {
        point: 'Core NATS vs JetStream durability choice',
        detail: 'Verify state-changing events wait on JetStream PubAck rather than fire-and-forget Core NATS.',
      },
      {
        point: 'Bounded MaxDeliver + dead-letter advisory handling',
        detail: 'Cap MaxDeliver on durable consumers and subscribe to $JS.EVENT.ADVISORY.CONSUMER.MAX_DELIVERIES for poison messages.',
      },
      {
        point: 'Account & NKey/JWT multi-tenant isolation',
        detail: 'Isolate services into NATS Accounts with explicit subject export/import permissions rather than shared global credentials.',
      },
    ],
    productionChecklist: [
      'Deploy 3- or 5-node JetStream clusters across availability zones with explicit MaxBytes/MaxAge retention limits per stream.',
      'Attach deterministic Nats-Msg-Id headers on publishers, use Pull Consumers with bounded MaxAckPending, and handle MaxDeliver advisories.',
      'Enforce TLS + NKey/JWT account isolation and alert on slow_consumers, JetStream storage watermark >75%, and Raft leader changes.',
    ],
    related: [
      { toId: 'kafka', kind: 'alternative' },
      { toId: 'rabbitmq', kind: 'alternative' },
      { toId: 'go', kind: 'pairs_with' },
      { toId: 'event-driven', kind: 'related' },
    ],
    icon: 'Waves',
  },
  {
    id: 'drizzle-orm',
    name: 'Drizzle ORM',
    lexiconName: 'Drizzle ORM',
    kind: 'library',
    categoryIds: ['backend', 'database'],
    aliases: ['drizzle', 'drizzle-kit', 'sql-first typescript orm'],
    summary:
      'Zero-codegen, SQL-mirroring TypeScript ORM compiling relational queries to single predictable SQL statements across server and edge runtimes.',
    description:
      'Drizzle ORM models PostgreSQL, MySQL, and SQLite schemas directly in TypeScript without separate DSL files or Rust query-engine binaries. Its query builder mirrors ANSI SQL 1:1 while its relational query API compiles nested includes into a single lateral/JSON-aggregated SQL query—eliminating hidden N+1 round-trips and booting instantaneously inside AWS Lambda, Cloudflare Workers, and Bun.',
    whenToUse: [
      'TypeScript backends wanting strict end-to-end SQL type inference without code-generation steps or binary engine cold starts.',
      'Serverless and V8 isolate edge runtimes (Cloudflare Workers + D1/Hyperdrive, Vercel Edge, Lambda) with strict bundle budgets.',
      'Performance-sensitive services where engineers want full control over joins, CTEs, partial indexes, and generated SQL.',
    ],
    whenNot: [
      'Polyglot organizations sharing database access across Go, Python, and Java where SQL-first codegen like sqlc or OpenAPI services fit better.',
      'Teams preferring opinionated Active-Record lifecycle hooks or visual admin studios out of the box without writing SQL concepts.',
      'Dynamic user-defined ad-hoc reporting builders where raw parameterized AST/SQL compilers are clearer than typed ORM schemas.',
    ],
    pitfalls: [
      {
        title: 'Running drizzle-kit push directly against production databases',
        detail:
          'Schema push bypasses reviewed SQL migration history and can drop or recreate columns destructively; always run drizzle-kit generate, review the SQL diff, and apply versioned migrations.',
      },
      {
        title: 'Omitting .where() on update() or delete() builders',
        detail:
          'Like raw SQL, db.update(users).set(...) without a .where(...) mutates every row in the table; wrap mutations in repository helpers or lint rules requiring predicates.',
      },
      {
        title: 'Opening unpooled TCP connections per request in serverless functions',
        detail:
          'Drizzle is a thin wrapper over your driver (pg / postgres.js); pair serverless deployments with PgBouncer, RDS Proxy, or HTTP/WebSocket poolers.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Drizzle’s relational query API avoid the N+1 query problem compared to naive ORM lazy loading?',
        notes:
          'db.query.posts.findMany({ with: { comments: true } }) compiles nested relations into a single SQL query using LATERAL joins and JSON array aggregation, guaranteeing exactly one database round-trip.',
      },
      {
        prompt: 'Compare Prisma and Drizzle ORM across cold-start latency, SQL transparency, and schema workflow.',
        notes:
          'Drizzle uses pure TypeScript schemas with zero codegen and ~7 KB footprint ideal for serverless/edge and explicit SQL control; Prisma offers a dedicated .prisma DSL and polished ergonomics.',
      },
    ],
    cheatSheet: [
      { term: 'pgTable / sqliteTable', meaning: 'TypeScript-native table declarations inferring $inferSelect and $inferInsert types automatically.' },
      { term: 'db.query.* (RQB)', meaning: 'Relational Query Builder compiling nested relations into a single SQL round-trip.' },
      { term: 'sql`...` tag', meaning: 'Parameterized SQL escape hatch composing safely inside select, where, and CTE clauses.' },
      { term: 'drizzle-kit generate', meaning: 'Diffs TypeScript schema snapshots into auditable, version-controlled SQL migration files.' },
    ],
    docsUrl: 'https://orm.drizzle.team/docs/overview',
    usageExamples: [
      {
        title: 'TypeScript PostgreSQL schema with composite index and inferred types',
        lang: 'typescript',
        code: "import { pgTable, uuid, text, integer, timestamp, index } from 'drizzle-orm/pg-core';\n\nexport const invoices = pgTable('invoices', {\n  id: uuid('id').defaultRandom().primaryKey(),\n  orgId: uuid('org_id').notNull(),\n  status: text('status', { enum: ['draft', 'paid', 'void'] }).notNull(),\n  totalCents: integer('total_cents').notNull(),\n  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),\n}, (t) => [index('invoices_org_status_idx').on(t.orgId, t.status)]);\n\nexport type Invoice = typeof invoices.$inferSelect;",
        note: 'Keeps column types, composite indexes, and TypeScript domain types in a single source of truth.',
      },
      {
        title: 'Transactional upsert with RETURNING and parameterized conflict handling',
        lang: 'typescript',
        code: "import { eq, sql } from 'drizzle-orm';\n\nconst [updated] = await db\n  .insert(quotas)\n  .values({ orgId, usedTokens: delta })\n  .onConflictDoUpdate({\n    target: quotas.orgId,\n    set: { usedTokens: sql`${quotas.usedTokens} + ${delta}` },\n  })\n  .returning();",
        note: 'Compiles to a single atomic INSERT ... ON CONFLICT DO UPDATE ... RETURNING statement.',
      },
    ],
    reviewPoints: [
      {
        point: 'Reviewed SQL migrations over push',
        detail: 'Check generated .sql files in PRs for table-locking ALTERs, missing CONCURRENTLY indexes, or accidental drops.',
      },
      {
        point: 'Predicate guard on update/delete',
        detail: 'Verify every db.update() and db.delete() call carries an explicit eq/and .where() clause.',
      },
      {
        point: 'Prepared statements on ultra-hot paths',
        detail: 'Use .prepare("name") with placeholder() on high-QPS endpoints to skip repeated SQL string building and parse overhead.',
      },
    ],
    productionChecklist: [
      'Commit drizzle-kit generated SQL migrations to version control and inspect lock impact before production rollout.',
      'Pair underlying database drivers with connection pooling, statement_timeout, and query-duration OpenTelemetry hooks.',
      'Derive runtime API schemas (drizzle-zod) directly from table definitions so validation and DB constraints never drift.',
    ],
    related: [
      { toId: 'prisma', kind: 'alternative' },
      { toId: 'typescript', kind: 'depends_on' },
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'sqlite', kind: 'pairs_with' },
      { toId: 'zod', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  {
    id: 'pydantic',
    name: 'Pydantic',
    lexiconName: 'Pydantic',
    kind: 'library',
    categoryIds: ['backend', 'ai-ml', 'testing', 'api'],
    aliases: ['pydantic v2', 'pydantic-core', 'pydantic-settings'],
    summary:
      'Rust-accelerated Python data validation, JSON Schema generation, and structured LLM output contract library.',
    description:
      'Pydantic enforces runtime data validation and serialization in Python using standard type annotations powered by pydantic-core (written in Rust for 5–50x speedups in v2). It serves as the schema backbone of FastAPI, environment configuration via pydantic-settings, and structured tool-calling/JSON outputs across OpenAI, Anthropic, and modern RAG pipelines.',
    whenToUse: [
      'Validating untrusted HTTP payloads, webhook events, message-queue records, and startup environment variables in Python.',
      'Enforcing deterministic JSON schemas on LLM structured outputs and agent tool arguments with automatic retry feedback.',
      'High-throughput JSON parsing via model_validate_json() where Rust-level validation + deserialization runs in a single pass.',
    ],
    whenNot: [
      'Tight inner numerical loops creating millions of internal value objects per second (use dataclasses with slots=True, NumPy, or Polars).',
      'Trusting static mypy/pyright checks alone at external I/O boundaries where malformed runtime JSON still arrives.',
      'Using lax coercion blindly on security/financial fields where `"0"` or `"false"` strings could coerce unexpectedly.',
    ],
    pitfalls: [
      {
        title: 'Calling json.loads() before model_validate() instead of model_validate_json()',
        detail:
          'Parsing in Python json.loads() allocates intermediate dicts before Rust sees them; model_validate_json(raw_bytes) parses and validates directly in Rust.',
      },
      {
        title: 'Lax-mode type coercion silently accepting unexpected wire types',
        detail:
          'Default lax mode converts `"123"` to int 123 or `1` to `"1"` depending on config; enable ConfigDict(strict=True) or Field(strict=True) on security-sensitive contracts.',
      },
      {
        title: 'Leaking raw ValidationError details or secret env values into logs',
        detail:
          'Wrap API secrets in SecretStr so repr/logging redacts them (`**********`), and sanitize internal validation stack details on public 422 responses.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why did rewriting Pydantic v2’s core in Rust (pydantic-core) change Python API performance characteristics?',
        notes:
          'Validation trees compile once at class-definition time into Rust validators; model_validate_json parses UTF-8 JSON bytes and validates constraints inside Rust without Python frame overhead per field.',
      },
      {
        prompt: 'How do you use Pydantic to make LLM structured extraction reliable in production?',
        notes:
          'Export strict JSON Schema via model_json_schema() to constrained decoding / response_format APIs, validate responses with model_validate_json, and enforce domain invariants inside @model_validator.',
      },
    ],
    cheatSheet: [
      { term: 'model_validate_json()', meaning: 'Single-pass Rust JSON parser + validator avoiding Python json.loads dict allocation.' },
      { term: 'ConfigDict(strict=True, extra="forbid")', meaning: 'Rejects implicit type coercion and unknown payload fields at trust boundaries.' },
      { term: 'TypeAdapter(T)', meaning: 'Validates and serializes standalone types (list[User], TypedDict, Union) without BaseModel inheritance.' },
      { term: 'SecretStr / BaseSettings', meaning: 'Masks sensitive credentials in logs/tracebacks while validating 12-factor env configs at boot.' },
    ],
    docsUrl: 'https://docs.pydantic.dev/latest/',
    usageExamples: [
      {
        title: 'Strict boundary schema with cross-field validator and single-pass JSON parsing',
        lang: 'python',
        code: "from pydantic import BaseModel, ConfigDict, Field, model_validator\n\nclass TransferCommand(BaseModel):\n    model_config = ConfigDict(strict=True, extra='forbid', frozen=True)\n    from_account: str = Field(min_length=8, max_length=36)\n    to_account: str = Field(min_length=8, max_length=36)\n    amount_cents: int = Field(gt=0, le=100_000_00)\n\n    @model_validator(mode='after')\n    def distinct_accounts(self) -> 'TransferCommand':\n        if self.from_account == self.to_account:\n            raise ValueError('source and destination accounts must differ')\n        return self\n\ncmd = TransferCommand.model_validate_json(raw_body)",
        note: 'Combines strict types, unknown-field rejection, immutability, and Rust-speed JSON parsing.',
      },
      {
        title: 'Fail-fast startup configuration via pydantic-settings and SecretStr',
        lang: 'python',
        code: "from pydantic import PostgresDsn, SecretStr\nfrom pydantic_settings import BaseSettings, SettingsConfigDict\n\nclass AppSettings(BaseSettings):\n    model_config = SettingsConfigDict(env_prefix='APP_', extra='ignore')\n    database_url: PostgresDsn\n    jwt_signing_key: SecretStr\n\nsettings = AppSettings()",
        note: 'Crashes immediately on boot if required env vars are malformed while masking secrets in logs.',
      },
    ],
    reviewPoints: [
      {
        point: 'extra="forbid" and max_length bounds on public inputs',
        detail: 'Prevent mass-assignment typos and multi-megabyte string/list memory exhaustion attacks.',
      },
      {
        point: 'Discriminated unions for polymorphic payloads',
        detail: 'Use Field(discriminator="type") on unions for O(1) dispatch and pinpoint validation errors.',
      },
      {
        point: 'Module-scope TypeAdapter reuse',
        detail: 'Instantiate TypeAdapter once at module import rather than inside request handlers so Rust schemas compile once.',
      },
    ],
    productionChecklist: [
      'Use model_validate_json() / model_dump_json() on HTTP and queue hot paths and instantiate TypeAdapters at module scope.',
      'Set extra="forbid", explicit string/collection size bounds, and SecretStr wrappers on all external schemas and settings.',
      'Validate all startup environment variables via BaseSettings before binding healthcheck ports.',
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'fastapi', kind: 'pairs_with' },
      { toId: 'zod', kind: 'alternative' },
      { toId: 'llms', kind: 'pairs_with' },
    ],
    icon: 'CheckCircle2',
  },
  {
    id: 'vllm',
    name: 'vLLM',
    lexiconName: 'vLLM',
    kind: 'framework',
    categoryIds: ['ai-ml', 'backend'],
    aliases: ['pagedattention', 'continuous batching', 'llm serving engine'],
    summary:
      'High-throughput open-weight LLM inference and serving engine powered by PagedAttention, continuous batching, and OpenAI-compatible APIs.',
    description:
      'vLLM is the industry-standard GPU serving engine for open-weight Large Language Models (Llama, Qwen, Mistral, DeepSeek). By managing transformer KV-cache tensors in non-contiguous fixed-size blocks modeled on OS virtual memory paging (PagedAttention) and scheduling token iterations dynamically via continuous batching, vLLM eliminates 60–80% of VRAM fragmentation and multiplies token throughput per GPU.',
    whenToUse: [
      'Self-hosting open-weight LLMs or embedding/reranker models behind an OpenAI-compatible HTTP/gRPC gateway at high concurrency.',
      'Workloads sharing long system prompts or RAG context prefixes via Automatic Prefix Caching (APC).',
      'Multi-GPU tensor-parallel inference with FP8/AWQ/GPTQ quantization, speculative decoding, and guided JSON decoding.',
    ],
    whenNot: [
      'Low-volume prototypes under a few thousand requests/day where managed pay-per-token APIs cost far less than idle GPUs.',
      'On-device laptop/mobile CPU quantized inference where llama.cpp or MLX targets unified consumer memory.',
      'Training or full-parameter gradient fine-tuning jobs (use PyTorch FSDP / DeepSpeed / Ray Train instead).',
    ],
    pitfalls: [
      {
        title: 'Leaving max-model-len at 128k default and starving concurrent KV-cache slots',
        detail:
          'Supporting 128k context reserves massive KV-cache headroom and slashes batch concurrency; cap --max-model-len to your true product p99 context window.',
      },
      {
        title: 'Measuring total throughput while ignoring TTFT vs ITL latency SLOs',
        detail:
          'Stuffing huge batches maximizes tokens/sec at the expense of Time-To-First-Token (prefill queuing) and Inter-Token Latency; enable chunked prefill and cap max-num-seqs.',
      },
      {
        title: 'Tensor parallelism across non-NVLink PCIe nodes collapsing token latency',
        detail:
          'Tensor parallelism performs all-reduce synchronization every layer; keep TP within a single NVLink node (2/4/8 GPUs) and scale across nodes via data-parallel replicas.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do PagedAttention and Continuous Batching solve the two biggest GPU utilization bottlenecks in LLM serving?',
        notes:
          'Static batching pads sequences to max length and waits for the longest response to finish, while contiguous KV-cache pre-allocation wastes >60% of VRAM. PagedAttention allocates fixed token blocks on demand with copy-on-write prefix sharing, and continuous batching swaps finished sequences at every decode step.',
      },
      {
        prompt: 'How do you tune vLLM separately for interactive chat (low TTFT/ITL) versus offline batch extraction (max tokens/sec)?',
        notes:
          'Chat prioritizes chunked prefill, Automatic Prefix Caching, speculative decoding, and conservative concurrency limits; offline batch maximizes GPU memory utilization and batch size.',
      },
    ],
    cheatSheet: [
      { term: 'PagedAttention', meaning: 'Partitions KV-cache into fixed-size virtual memory blocks to eliminate GPU VRAM fragmentation.' },
      { term: 'Continuous Batching', meaning: 'Iteration-level scheduling inserting new prompts and evicting EOS-completed requests every token step.' },
      { term: 'TTFT vs ITL', meaning: 'Time To First Token (prefill compute bound) vs Inter-Token Latency (decode memory-bandwidth bound).' },
      { term: 'Prefix Caching (APC)', meaning: 'Reuses computed KV blocks across requests sharing identical system prompts or few-shot examples.' },
    ],
    docsUrl: 'https://docs.vllm.ai/',
    usageExamples: [
      {
        title: 'Production vLLM OpenAI-compatible server launch with prefix caching and FP8',
        lang: 'bash',
        code: 'vllm serve Qwen/Qwen2.5-32B-Instruct \\\n  --tensor-parallel-size 2 \\\n  --quantization fp8 \\\n  --max-model-len 16384 \\\n  --gpu-memory-utilization 0.90 \\\n  --enable-prefix-caching \\\n  --enable-chunked-prefill',
        note: 'Bounds context length to 16k, shares system-prompt KV blocks, and prevents long prefills from stalling active token streams.',
      },
      {
        title: 'Calling vLLM guided JSON structured output via OpenAI SDK',
        lang: 'python',
        code: 'resp = await client.chat.completions.create(\n    model="Qwen/Qwen2.5-32B-Instruct",\n    messages=[{"role": "user", "content": ticket_text}],\n    response_format={"type": "json_schema", "json_schema": {"name": "triage", "schema": TicketTriage.model_json_schema()}},\n    max_tokens=512,\n    temperature=0.0,\n)',
        note: 'Enforces finite-state grammar masking during token sampling so output always conforms to the Pydantic JSON Schema.',
      },
    ],
    reviewPoints: [
      {
        point: 'Bounded max-model-len and max_tokens',
        detail: 'Always enforce server --max-model-len and per-request max_tokens so runaway generations cannot exhaust KV-cache.',
      },
      {
        point: 'Prefix-aware load balancing',
        detail: 'Route conversations or shared tenant prompts with KV-cache-affinity routing rather than naive round-robin.',
      },
      {
        point: 'Pinned model revision & pre-warmed weights',
        detail: 'Pin immutable Hugging Face commit SHAs on local NVMe/PVC volumes instead of pulling floating main tags at pod boot.',
      },
    ],
    productionChecklist: [
      'Pin exact model weights on fast local/shared storage, set --max-model-len to actual workload bounds, and enable chunked prefill.',
      'Scrape vLLM /metrics in Prometheus for gpu_cache_usage_perc, num_requests_waiting, time_to_first_token_seconds, and time_per_output_token_seconds.',
      'Enforce upstream token-based rate limiting and per-request max_tokens + timeout cancellation.',
    ],
    related: [
      { toId: 'llms', kind: 'related' },
      { toId: 'pytorch', kind: 'depends_on' },
      { toId: 'ray', kind: 'pairs_with' },
      { toId: 'pydantic', kind: 'pairs_with' },
      { toId: 'rag', kind: 'pairs_with' },
    ],
    icon: 'BrainCircuit',
  },
];
