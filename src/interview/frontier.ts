export const FRONTIER_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  valkey: [
    'Your primary Valkey cache hits 95% CPU on a single hot thread even after upgrading to a 16-core VM, and p99 latency jumps to 40ms. How do you diagnose and resolve it?',
    'Command mutation remains single-threaded even when io-threads handle socket reads/writes. Inspect SLOWLOG, latency doctor, and hotkeys/bigkeys to spot O(N) scans, slow Lua scripts, or a single ultra-hot key; enable io-threads for network/TLS offload, replace DEL with UNLINK, add local L1 short-TTL in-process caching for hot keys, or shard across Valkey Cluster slots. Follow-up: how do you migrate from Redis 7.2 to Valkey 8 with zero downtime?',
  ],
  memcached: [
    'Your Memcached cluster has 40% free total RAM, yet one crucial slab class is evicting thousands of hot user profiles per second. What happened?',
    'Slab calcification occurred: 1 MB memory pages were permanently assigned to older item size classes earlier in the process lifecycle, starving the slab class matching current profile sizes. Enable modern `-o modern` (slab_reassign + slab_automove) so background rebalancing moves idle pages across classes, and monitor per-slab eviction stats. Follow-up: how do you prevent a database meltdown when an entire Memcached AZ restarts cold?',
  ],
  cockroachdb: [
    'After migrating a PostgreSQL orders table with a `BIGSERIAL PRIMARY KEY` to a 9-node CockroachDB cluster, throughput is slower than single-node Postgres. Why?',
    'CockroachDB partitions data by sorted key ranges; monotonic BIGSERIAL IDs append 100% of inserts to the end of the keyspace, bottlenecking on a single 512 MB range and its single Raft leaseholder node. Switch to `gen_random_uuid()`, compound `(tenant_id, uuid)` keys, or hash-sharded indexes so writes spread evenly across all nodes. Follow-up: how should application code handle SQLSTATE 40001 errors under SERIALIZABLE isolation?',
  ],
  ebpf: [
    'You roll out a new eBPF syscall tracer across production Kubernetes nodes and application CPU usage jumps 18% with dropped telemetry events. What went wrong?',
    'Attaching unthrottled kprobes to ultra-frequent syscalls (like read/write/futex) and pushing every raw event over perf/ring buffers floods userspace consumers. Filter PIDs/cgroups and aggregate histograms/counters directly inside kernel `BPF_MAP_TYPE_PERCPU_HASH` maps, exporting only periodic summaries. Follow-up: how does BPF CO-RE let one compiled binary run safely across differing Linux kernel versions?',
  ],
  wasm: [
    'Your team ports a JavaScript JSON validation loop to Rust + WebAssembly, yet browser benchmarks show the WASM version is 2x slower. Why?',
    'Every call is marshaling and UTF-8 copying megabytes of JS strings/objects back and forth across the JS-to-WASM linear memory boundary, dwarfing the compute speedup. Move the entire batch loop inside WASM, pass flat `Uint8Array` binary buffers once, and run heavy work inside a Web Worker. Follow-up: how do you stop a malicious tenant WASM plugin from hanging a server host in `while(true)`?',
  ],
  envoy: [
    'During a brief database blip, upstream traffic spikes 9x and collapses your entire service mesh even though external user RPS stayed flat. How did Envoy cause this?',
    'Multiplicative retry amplification: ingress Envoy and two downstream sidecar hops each retried 3 times (`3 * 3 = 9x` load) without a shared circuit breaker. Restrict retries to the outermost edge or single caller, configure a cluster `retry_budget` (~20% cap), and set `max_pending_requests` circuit breakers to fail fast. Follow-up: why does Envoy scale gRPC pods cleanly where an L4 TCP load balancer fails?',
  ],
  nats: [
    'A payment microservice publishes events via `nc.Publish("payments.captured", data)`, and during a 10-second consumer rolling deploy, 400 events vanish. Why, and how do you fix it?',
    'Core NATS (`nc.Publish`) is ephemeral fire-and-forget at-most-once delivery—if no active queue subscriber is ready, messages drop by design. Migrate stateful business events to NATS JetStream (`js.Publish` awaiting `PubAck` with `Nats-Msg-Id` deduplication) consumed by durable Pull Consumers with explicit `msg.Ack()`. Follow-up: when would you still choose Apache Kafka over NATS JetStream?',
  ],
  'drizzle-orm': [
    'A developer runs `drizzle-kit push` in a deployment script after renaming a column, wiping 2 million customer records in that column. What workflow prevents this?',
    '`drizzle-kit push` prototypes schema state directly and may resolve a rename as `DROP COLUMN` + `ADD COLUMN`. Ban `push` outside local dev; use `drizzle-kit generate` to emit explicit versioned `.sql` migrations, enforce CI + human PR review on destructive DDL (`DROP`, locking `ALTER`), and follow expand-backfill-contract phases. Follow-up: how does Drizzle execute nested relational queries without N+1 round-trips?',
  ],
  pydantic: [
    'Upgrading a high-QPS Python ingestion service still leaves 35% of CPU spent in JSON parsing before Pydantic v2 even validates models. What quick change cuts this drastically?',
    'The handler is calling Python `json.loads(raw)` (allocating nested Python dicts/strings) followed by `Model.model_validate(data)`. Switch to `Model.model_validate_json(raw_bytes)` and module-scoped `TypeAdapter` instances so `pydantic-core` parses UTF-8 JSON and validates constraints in a single Rust pass. Follow-up: when should you turn on `ConfigDict(strict=True, extra="forbid")`?',
  ],
  vllm: [
    'Your vLLM GPU cluster achieves great tokens/sec throughput in benchmarks, yet interactive chat users complain it takes 9 seconds before the first word streams back. What is happening?',
    'Time-To-First-Token (TTFT) is starving behind long-context prefill batches and over-full `num_requests_waiting` queues. Enable `--enable-chunked-prefill` so long prefills interleave cleanly with decode steps, turn on `--enable-prefix-caching` for shared system prompts, cap `--max-model-len`, and autoscale replicas on queue depth + KV-cache utilization. Follow-up: why shouldn’t you span tensor parallelism across slow non-NVLink Ethernet nodes?',
  ],
  ray: [
    'A KubeRay batch embedding pipeline runs smoothly for 20 minutes and then the head pod OOM-kills, tearing down all 16 GPU workers. What anti-pattern caused this?',
    'Two classic anti-patterns: scheduling heavy tasks onto the head pod instead of setting head `num-cpus: 0`, and calling `ray.get(ten_thousand_object_refs)` on the driver all at once rather than draining bounded batches via `ray.wait()`. Isolate the head node strictly for cluster control and bound in-flight `ObjectRef` queues. Follow-up: why must KubeRay worker pods mount a generously sized `/dev/shm` volume?',
  ],
  'passkeys-webauthn': [
    'Your backend verifies WebAuthn signatures properly, yet a security pentest replays a captured login payload twice within 30 seconds and gets two valid sessions. What did you miss?',
    'Asymmetric signature verification alone only proves the authenticator signed that challenge—if the server stores the challenge in a stateless cookie or forgets to delete it atomically on first use, the signed assertion is replayable until expiry. Consume the server-generated challenge atomically once (`GETDEL` / `DELETE ... RETURNING`) and verify `rpIdHash`, `origin`, and `UV=1`. Follow-up: why do synced iCloud/Google passkeys report `signCount = 0`?',
  ],
  flink: [
    'A Flink 5-minute event-time tumbling window over a 32-partition Kafka topic suddenly stops emitting results at 2 AM even though 31 partitions are actively receiving events. Why?',
    'Flink advances operator event-time watermarks to the minimum watermark across all input partitions; one quiet regional partition with zero midnight traffic held its watermark at 01:59, freezing downstream window triggers. Chain `.withIdleness(Duration.ofMinutes(1))` onto `WatermarkStrategy` so idle partitions temporarily opt out of watermark minimums. Follow-up: how do you keep RocksDB keyed state from growing infinitely on unbounded streams?',
  ],
  bun: [
    'You switch a Node.js image-processing API container to Bun; unit tests fly, but production pods crash under load inside a legacy C++ V8 addon. How do you handle this?',
    'Bun embeds WebKit JavaScriptCore rather than V8; pure N-API (`napi_*`) addons work portably, whereas legacy addons calling internal `v8::Isolate` C++ symbols break or hit shims. Replace V8-coupled native packages with WebAssembly, pure N-API equivalents, or Bun built-in APIs, and run realistic load tests against production container builds before cutover. Follow-up: why should CI always run `bun install --frozen-lockfile`?',
  ],
  zig: [
    'A Zig network parser passes unit tests but crashes silently with corrupted state when compiled with `-OReleaseFast` against malformed fuzz inputs. What would you change immediately?',
    '`-OReleaseFast` elides runtime slice-bounds, null, and integer-overflow safety checks, turning out-of-bounds bugs into exploitable undefined behavior. Switch untrusted parser binaries to `-OReleaseSafe` (keeping runtime safety traps active), run fuzz corpora under `std.testing.allocator`, and verify all `errdefer` lifecycles with `checkAllAllocationFailures`. Follow-up: how does passing `std.mem.Allocator` enable O(1) per-request memory cleanup?',
  ],
  'open-policy-agent': [
    'After adding `http.send()` inside a Rego policy to look up user roles from an internal service, API p99 latency jumps from 8ms to 600ms and outages cascade. How do you re-architect this?',
    'Policy evaluation sits synchronously on every API call—making live outbound HTTP queries inside Rego adds network RTT and turns the role service into a cluster-wide SPOF. Embed short-lived role claims in verified JWTs or replicate reference entitlements asynchronously into local OPA memory via signed periodic S3 Bundles or OPAL push streams. Follow-up: what happens in Kubernetes if a Gatekeeper webhook fails closed on `kube-system` pods?',
  ],
  k6: [
    'You run a 200-VU closed-loop k6 test with `sleep(1)`; during a DB lock stall response times jump from 50ms to 4s, yet k6 reports fewer errors than expected and only 48 RPS. Why?',
    'Closed-loop VUs suffer from coordinated omission: when each VU blocks 4s waiting for a response plus 1s sleep, achieved throughput drops automatically from ~190 RPS (`200 / 1.05s`) to ~40 RPS (`200 / 5s`), accidentally relieving load on the struggling server. Switch to an open `ramping-arrival-rate` executor to maintain realistic incoming user arrival rates. Follow-up: why must dynamic URL IDs be grouped with `tags: { name }`?',
  ],
  expo: [
    'An engineer adds `expo-camera` in a PR and triggers `eas update --branch production` to ship a quick UI tweak—causing immediate launch crashes for existing App Store users. Why?',
    'OTA updates (`EAS Update`) replace only the JavaScript bundle and assets, not compiled Swift/Kotlin native binaries already installed on user devices. When the new JS bundle imports native `ExpoCamera` symbols absent from the older native binary, Hermes throws on startup. Configure `runtimeVersion: { policy: "fingerprint" }` so OTA updates only target matching native builds. Follow-up: why must auth tokens live in `expo-secure-store` instead of `AsyncStorage`?',
  ],
  parquet: [
    'Your Kafka consumer flushes a new Parquet file to S3 every 10 seconds per partition, and within two weeks DuckDB/Athena queries take 4 minutes just to scan one day of data. Why?',
    'Writing `6 * 60 * 24 = 8,640` tiny Parquet files per partition per day triggers the classic small-file problem: query engines spend minutes issuing tens of thousands of high-latency S3 LIST and footer GET requests instead of streaming large sequential column chunks. Buffer or compact files via Apache Iceberg `rewrite_data_files` into sorted 128–512 MB Parquet files. Follow-up: how do row-group min/max zone maps skip reading irrelevant bytes?',
  ],
  crdts: [
    'Your mobile app uses a CRDT PN-Counter so users can redeem store-credit balances offline, and customers discover they can spend $100 simultaneously on both their phone and tablet from a $100 balance. Why did CRDTs allow this?',
    'CRDTs guarantee eventual convergence without coordination—so two concurrent `-$100` operations on `$100` dutifully converge to `-$100`, violating the non-monotonic `balance >= 0` invariant. Non-negative scarce inventory/money invariants require online serializable consensus or pre-allocated bounded per-device offline quota leases (escrow). Follow-up: why use Hybrid Logical Clocks instead of raw device `Date.now()` in LWW registers?',
  ],
};
