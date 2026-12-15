import type { TechSkillDef } from '../types.js';

export const FRONTIER_SKILLS_PART2: readonly TechSkillDef[] = [
  {
    id: 'ray',
    name: 'Ray',
    lexiconName: 'Ray',
    kind: 'framework',
    categoryIds: ['ai-ml', 'data'],
    aliases: ['ray.io', 'kube-ray', 'ray train', 'ray serve', 'ray data'],
    summary:
      'Unified distributed Python compute runtime orchestrating stateless tasks, stateful GPU actors, streaming ML data, and multi-node training.',
    description:
      'Ray scales Python and AI/ML workloads from a single laptop to thousands of heterogeneous CPU+GPU nodes using two core primitives: stateless `@ray.remote` tasks and stateful `@ray.remote` actors backed by a zero-copy shared-memory Plasma object store. Through KubeRay and libraries (Ray Data, Ray Train, Ray Tune, Ray Serve), teams pipeline CPU preprocessing directly into GPU training or multi-model inference without stitching disparate orchestrators.',
    whenToUse: [
      'Distributed PyTorch training, hyperparameter sweeps (Ray Tune), and RLHF/post-training pipelines orchestrating vLLM + FSDP.',
      'Heterogeneous AI pipelines streaming petabyte S3/Parquet preprocessing on cheap CPU nodes directly into GPU inference actors.',
      'Composite multi-model serving (Ray Serve) combining embeddings, rerankers, vision models, and Python business logic with fractional GPUs.',
    ],
    whenNot: [
      'SQL-centric lakehouse transformations and BI aggregations already served cleanly by dbt, DuckDB, ClickHouse, or Spark SQL.',
      'Durable multi-day business workflows (approvals, billing sagas) where Temporal event-history replay belongs.',
      'Single-node workloads under 16 cores where Python multiprocessing or asyncio avoids cluster serialization and ops cost.',
    ],
    pitfalls: [
      {
        title: 'Driver OOMs from calling ray.get() on thousands of large object references at once',
        detail:
          'ray.get(all_refs) materializes every distributed object onto the head/driver node simultaneously; process results incrementally in batches via ray.wait().',
      },
      {
        title: 'Passing multi-megabyte arrays directly as task arguments instead of ray.put() refs',
        detail:
          'Inline arguments serialize repeatedly into GCS/RPC payloads on every task invocation; store shared read-only weights/tables once via ray.put().',
      },
      {
        title: 'Exposing the Ray Dashboard (8265) or client port without authentication',
        detail:
          'Ray executes arbitrary Python code by design; exposing port 8265 outside a private VPC allows trivial remote code execution.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why did AI infrastructure converge on Ray over Apache Spark for multimodal preprocessing and LLM post-training?',
        notes:
          'Spark’s synchronous bulk-parallel stage model leaves expensive GPUs idle waiting for CPU stages or stragglers, whereas Ray pipelines streaming CPU batches asynchronously into long-lived stateful GPU actors via zero-copy shared memory.',
      },
      {
        prompt: 'Explain how Ray’s Plasma shared-memory object store avoids serialization overhead between co-located workers.',
        notes:
          'Immutable Arrow/NumPy buffers placed in node shared memory (/dev/shm) are memory-mapped zero-copy into multiple worker processes on the same node without pickling.',
      },
    ],
    cheatSheet: [
      { term: '@ray.remote (Task vs Actor)', meaning: 'Decorates functions as stateless distributed tasks or classes as stateful worker processes.' },
      { term: 'ObjectRef & Plasma', meaning: 'Future handle referencing immutable data in Ray’s shared-memory distributed object store.' },
      { term: 'ray.wait()', meaning: 'Returns ready ObjectRefs incrementally to enable bounded-memory streaming backpressure.' },
      { term: 'KubeRay Operator', meaning: 'Kubernetes operator managing elastic RayCluster, ephemeral RayJob, and zero-downtime RayService rollouts.' },
    ],
    docsUrl: 'https://docs.ray.io/',
    usageExamples: [
      {
        title: 'Stateful GPU inference actor pool with bounded backpressure via ray.wait()',
        lang: 'python',
        code: "@ray.remote(num_gpus=0.5, max_restarts=2)\nclass EmbedWorker:\n    def __init__(self, model_id: str):\n        self.model = load_encoder(model_id)\n    def encode(self, texts: list[str]):\n        return self.model.encode(texts)\n\nactors = [EmbedWorker.remote('BAAI/bge-m3') for _ in range(4)]\nin_flight = []\nfor idx, batch in enumerate(batches):\n    if len(in_flight) >= 8:\n        done, in_flight = ray.wait(in_flight, num_returns=1)\n        persist(ray.get(done[0]))\n    in_flight.append(actors[idx % len(actors)].encode.remote(batch))",
        note: 'Loads model weights once per fractional-GPU actor and caps in-flight ObjectRefs so memory stays bounded.',
      },
      {
        title: 'Ephemeral KubeRay RayJob spec with dedicated /dev/shm volume',
        lang: 'yaml',
        code: 'apiVersion: ray.io/v1\nkind: RayJob\nmetadata:\n  name: nightly-embeddings\nspec:\n  shutdownAfterJobFinishes: true\n  entrypoint: python jobs/embed_catalog.py',
        note: 'Tears down expensive GPU worker pods automatically as soon as the batch job completes.',
      },
    ],
    reviewPoints: [
      {
        point: 'Sufficient /dev/shm shared memory mount',
        detail: 'Mount /dev/shm >= 30% of pod RAM in Kubernetes so Plasma object store never spills prematurely to slow disk.',
      },
      {
        point: 'Coarse task granularity (>10ms)',
        detail: 'Batch tiny millisecond items into chunks of hundreds/thousands so Ray scheduling overhead stays negligible.',
      },
      {
        point: 'Network lockdown on Ray dashboard & GCS ports',
        detail: 'Enforce strict Kubernetes NetworkPolicies around ports 6379, 8265, and 10001.',
      },
    ],
    productionChecklist: [
      'Isolate Ray clusters inside private VPCs / NetworkPolicies with zero public exposure of port 8265 or Ray client ports.',
      'Mount dedicated memory-backed /dev/shm volumes on KubeRay pods, pin identical Python/CUDA container images across head and workers, and cap head-node compute to num-cpus=0.',
      'Use ray.put() for shared broadcast data and ray.wait() bounded queues to prevent driver and object-store OOMs.',
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'pytorch', kind: 'pairs_with' },
      { toId: 'vllm', kind: 'pairs_with' },
      { toId: 'spark', kind: 'alternative' },
      { toId: 'kubernetes', kind: 'pairs_with' },
    ],
    icon: 'Cpu',
  },
  {
    id: 'passkeys-webauthn',
    name: 'Passkeys & WebAuthn',
    lexiconName: 'Passkeys & WebAuthn',
    kind: 'concept',
    categoryIds: ['security', 'frontend', 'mobile'],
    aliases: ['fido2', 'webauthn', 'ctap2', 'passwordless auth'],
    summary:
      'Phishing-resistant W3C/FIDO2 public-key authentication binding asymmetric credentials cryptographically to the relying party origin.',
    description:
      'Passkeys combine the W3C WebAuthn browser/OS API and FIDO2 CTAP2 authenticator protocol to replace shared secrets (passwords and phishable 6-digit TOTP codes) with asymmetric ECDSA/Ed25519 keypairs stored in Secure Enclaves, TPMs, hardware YubiKeys, or end-to-end encrypted credential managers. Because the browser/OS injects the exact Relying Party ID (RP ID) into the signed clientDataJSON, lookalike phishing domains cannot harvest or replay credentials.',
    whenToUse: [
      'Primary passwordless sign-in or high-assurance MFA step-up for consumer apps, fintech, admin consoles, and developer platforms.',
      'Eliminating credential stuffing, database password-hash breaches, and SMS/TOTP real-time adversary-in-the-middle phishing.',
      'Frictionless biometric re-authentication via Conditional UI autofill on web, iOS Associated Domains, and Android Credential Manager.',
    ],
    whenNot: [
      'Headless machine-to-machine CI/CD or microservice authentication where mTLS, OIDC workload identity, or scoped API keys belong.',
      'Shipping passkey-only enrollment without multi-device recovery or verified fallback paths for lost authenticators.',
      'Cross-domain white-label deployments spanning unrelated eTLD+1 domains that cannot share a single RP ID or Related Origins config.',
    ],
    pitfalls: [
      {
        title: 'Reusing or failing to expire server challenges enabling assertion replay',
        detail:
          'Every navigator.credentials.create/get call requires a fresh >=16-byte CSPRNG server challenge stored single-use with a tight TTL (2-5 minutes) and deleted atomically on verification.',
      },
      {
        title: 'Skipping RP ID hash or User Verification (UV) flag checks on the backend',
        detail:
          'Always verify sha256(rpId) in authenticatorData, confirm origin matches your exact HTTPS origin, and require UV=1 when passkeys act as single-factor passwordless login.',
      },
      {
        title: 'Hard-failing synced iCloud/Google passkeys that always report signCount = 0',
        detail:
          'Multi-device synced passkeys intentionally return signCount = 0 to avoid cross-device sync races; treat regression checks only when stored and incoming counters are > 0.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why can a real-time reverse-proxy phishing kit steal password + TOTP sessions, yet completely fail against WebAuthn passkeys?',
        notes:
          'With TOTP, the user types the 6-digit code into evil-login.com, which forwards it to login.com. With WebAuthn, the browser itself binds window.location.origin and RP ID into the cryptographic signature—which the legitimate server rejects as an origin/rpIdHash mismatch.',
      },
      {
        prompt: 'Distinguish synced multi-device passkeys from device-bound hardware security keys and when to enforce each.',
        notes:
          'Synced passkeys (BE/BS flags set) maximize consumer recovery across phones/laptops; workforce/root-admin zero-trust policies may enforce attestation + hardware security keys (FIPS YubiKeys) to prevent cloud-account compromise inheritance.',
      },
    ],
    cheatSheet: [
      { term: 'RP ID (Relying Party ID)', meaning: 'Effective domain scope (e.g., example.com) cryptographically bound to every credential keypair.' },
      { term: 'Challenge-Response', meaning: 'One-time server nonce signed by the authenticator private key; only the public key lives in your DB.' },
      { term: 'UV vs UP Flags', meaning: 'User Verified (biometric/PIN unlocked) vs User Present (physical touch); passwordless requires UV=required.' },
      { term: 'Conditional UI', meaning: 'mediation: "conditional" + autocomplete="username webauthn" surfacing passkeys directly in input autofill.' },
    ],
    docsUrl: 'https://www.w3.org/TR/webauthn-3/',
    usageExamples: [
      {
        title: 'Browser Conditional UI passkey authentication request',
        lang: 'typescript',
        code: "if (await PublicKeyCredential.isConditionalMediationAvailable?.()) {\n  const assertion = await navigator.credentials.get({\n    mediation: 'conditional',\n    publicKey: {\n      challenge: Uint8Array.from(atob(serverChallengeB64), (c) => c.charCodeAt(0)),\n      rpId: 'linearbits.com',\n      userVerification: 'required',\n    },\n  });\n  await verifyAssertionOnServer(assertion);\n}",
        note: 'Presents saved passkeys natively inside the browser autofill prompt alongside traditional login fields.',
      },
      {
        title: 'Server-side WebAuthn assertion verification with @simplewebauthn/server',
        lang: 'typescript',
        code: "const challenge = await challengeStore.consumeOnce(sessionId);\nif (!challenge) throw new UnauthorizedError('Expired or replayed WebAuthn challenge');\n\nconst verification = await verifyAuthenticationResponse({\n  response: body,\n  expectedChallenge: challenge,\n  expectedOrigin: 'https://linearbits.com',\n  expectedRPID: 'linearbits.com',\n  credential: storedCredential,\n  requireUserVerification: true,\n});",
        note: 'Atomically consumes the single-use challenge before verifying rpIdHash, origin, UV bit, and signature.',
      },
    ],
    reviewPoints: [
      {
        point: 'Atomic single-use challenge consumption',
        detail: 'Delete the challenge via atomic GETDEL in Valkey/Redis or DELETE ... RETURNING in SQL so concurrent replays fail.',
      },
      {
        point: 'Opaque random user.id handle',
        detail: 'Never put PII (email/username) inside PublicKeyCredentialUserEntity.id; use a random 32-byte opaque identifier.',
      },
      {
        point: 'Account recovery strength parity',
        detail: 'Ensure the account recovery flow is not a weak SMS OTP backdoor that downgrades passkey security.',
      },
    ],
    productionChecklist: [
      'Generate >=16-byte CSPRNG challenges with <=5m TTL, consume them atomically once, and verify expectedOrigin, expectedRPID, and requireUserVerification: true.',
      'Host apple-app-site-association and assetlinks.json so web and native mobile apps share passkeys seamlessly under one RP ID.',
      'Support multiple registered passkeys per user, display device/backup-state metadata in security settings, and harden recovery flows.',
    ],
    related: [
      { toId: 'auth-oauth', kind: 'pairs_with' },
      { toId: 'jwt', kind: 'pairs_with' },
      { toId: 'web-security', kind: 'related' },
      { toId: 'tls-pki', kind: 'depends_on' },
    ],
    icon: 'ShieldCheck',
  },
  {
    id: 'flink',
    name: 'Apache Flink',
    lexiconName: 'Apache Flink',
    kind: 'framework',
    categoryIds: ['data', 'architecture'],
    aliases: ['flink sql', 'stateful stream processing', 'pyflink'],
    summary:
      'True event-at-a-time stateful stream processing engine featuring RocksDB state backends, event-time watermarks, and Chandy-Lamport checkpoints.',
    description:
      'Apache Flink treats bounded batch datasets as a special case of unbounded streams, executing pipelined operators with millisecond latency while maintaining terabytes of keyed local state in embedded RocksDB backed by S3/GCS checkpoints. Through event-time watermarks, timers, and distributed Chandy-Lamport barrier snapshots, Flink powers real-time fraud scoring, sessionization, feature stores, and streaming Kafka-to-Iceberg lakehouse ingestion with end-to-end exactly-once semantics.',
    whenToUse: [
      'Sub-second stateful streaming—fraud detection, anomaly scoring, dynamic pricing, and session windows over out-of-order events.',
      'Streaming enrichment joins and deduplication across multi-terabyte keyed state stored in RocksDB + incremental S3 checkpoints.',
      'Continuous CDC / Kafka ingestion compacting and committing into Apache Iceberg or ClickHouse.',
    ],
    whenNot: [
      'Hourly or daily ELT batch transformations where dbt, Spark, or DuckDB run transiently without 24/7 cluster ops.',
      'Stateless per-event Kafka consumers (filter -> HTTP/DB write) easily handled by standard Go/Java consumer groups.',
      'Ad-hoc interactive BI SQL exploration expecting instant cold query startup (use ClickHouse, DuckDB, or Snowflake).',
    ],
    pitfalls: [
      {
        title: 'Unbounded keyed state without StateTtlConfig or window eviction',
        detail:
          'Keying by user_id or session_id forever without TTL or timer cleanup grows RocksDB disk and checkpoint sizes monotonically until TaskManagers crash.',
      },
      {
        title: 'Idle Kafka partitions stalling global event-time watermark advancement',
        detail:
          'Flink advances watermarks to the minimum across all upstream partitions—one quiet partition freezes every event-time window unless .withIdleness() is configured.',
      },
      {
        title: 'Breaking state schema compatibility during job upgrades without uid() tags',
        detail:
          'Adding/reordering operators without explicit .uid("stable-id") hashes changes generated operator IDs and prevents restoring production savepoints.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do Flink’s Chandy-Lamport checkpoint barriers achieve consistent distributed state snapshots without stopping the world?',
        notes:
          'Sources inject checkpoint barriers inline into data streams; operators align (or record in-flight buffers for unaligned checkpoints) across input channels and snapshot RocksDB SST increments asynchronously to S3 while continuing processing.',
      },
      {
        prompt: 'Walk through handling events that arrive 15 minutes late in an event-time tumbling window.',
        notes:
          'Combine bounded-out-of-orderness watermarks for common jitter, allowedLateness() to emit incremental window retractions/updates, and a sideOutputLateData() stream so extreme stragglers are audited rather than silently dropped.',
      },
    ],
    cheatSheet: [
      { term: 'Watermark', meaning: 'Monotonic event-time progress marker asserting no earlier records are expected before timestamp T.' },
      { term: 'RocksDB State Backend', meaning: 'Spills terabytes of keyed state to local NVMe SSTables with fast incremental object-store checkpoints.' },
      { term: 'Checkpoint vs Savepoint', meaning: 'Automated fault-tolerance snapshot vs portable manual snapshot taken before code/parallelism upgrades.' },
      { term: 'TwoPhaseCommitSink', meaning: 'Coordinates Flink checkpoint completion with Kafka/Iceberg transactions for end-to-end exactly-once writes.' },
    ],
    docsUrl: 'https://nightlies.apache.org/flink/flink-docs-stable/',
    usageExamples: [
      {
        title: 'Flink SQL event-time tumbling window with bounded lateness watermark',
        lang: 'sql',
        code: "CREATE TABLE payments (\n  merchant_id STRING,\n  amount_cents BIGINT,\n  event_ts TIMESTAMP(3),\n  WATERMARK FOR event_ts AS event_ts - INTERVAL '10' SECOND\n) WITH ('connector' = 'kafka', 'topic' = 'payments.v1', 'format' = 'json');\n\nSELECT merchant_id, window_start, window_end, SUM(amount_cents) AS gross_cents\nFROM TABLE(TUMBLE(TABLE payments, DESCRIPTOR(event_ts), INTERVAL '1' MINUTE))\nGROUP BY merchant_id, window_start, window_end;",
        note: 'Tolerates up to 10s of network out-of-order arrival while computing deterministic 1-minute merchant totals.',
      },
      {
        title: 'DataStream operator assigning stable UID and RocksDB StateTTL',
        lang: 'java',
        code: 'StateTtlConfig ttl = StateTtlConfig.newBuilder(Duration.ofHours(24))\n    .setUpdateType(StateTtlConfig.UpdateType.OnCreateAndWrite)\n    .cleanupInRocksdbCompactFilter(1000L)\n    .build();\ndesc.enableTimeToLive(ttl);\nstream.keyBy(Event::tenantId).process(new DedupProcessFn()).uid("tenant-dedup-v1");',
        note: 'Purges expired keys during RocksDB compaction and pins operator UID for safe savepoint upgrades.',
      },
    ],
    reviewPoints: [
      {
        point: 'Explicit .uid() on every stateful operator',
        detail: 'Guarantees savepoints remain restorable across topology refactors and Flink version upgrades.',
      },
      {
        point: 'Bounded state TTL + withIdleness() watermarks',
        detail: 'Ensure keyed state expires and quiet Kafka partitions cannot freeze downstream window triggers.',
      },
      {
        point: 'Backpressure & checkpoint alignment monitoring',
        detail: 'Investigate slow sinks or hot-key skew whenever checkpoint duration or unaligned buffer size climbs.',
      },
    ],
    productionChecklist: [
      'Assign explicit .uid() identifiers and StateTtlConfig on all stateful operators, and enable incremental RocksDB checkpoints to S3/GCS.',
      'Configure WatermarkStrategy.withIdleness() on multi-partition Kafka sources so quiet shards never stall event-time windows.',
      'Deploy via Flink Kubernetes Operator with savepoint-based rollouts and alert on failedCheckpoints, checkpointAlignmentTime, and backPressuredTimeMsPerSecond.',
    ],
    related: [
      { toId: 'kafka', kind: 'pairs_with' },
      { toId: 'spark', kind: 'alternative' },
      { toId: 'iceberg', kind: 'pairs_with' },
      { toId: 'cdc', kind: 'pairs_with' },
    ],
    icon: 'Waves',
  },
  {
    id: 'bun',
    name: 'Bun',
    lexiconName: 'Bun',
    kind: 'platform',
    categoryIds: ['backend', 'frontend', 'language'],
    aliases: ['bun.sh', 'bun runtime', 'bun test', 'javascriptcore runtime'],
    summary:
      'All-in-one JavaScriptCore and Zig runtime uniting native TypeScript execution, ultra-fast package installation, bundling, and Jest-compatible testing.',
    description:
      'Bun replaces a fragmented Node.js + npm/pnpm + tsx + esbuild + Vitest/Jest toolchain with a single cohesive binary written in Zig atop WebKit’s JavaScriptCore engine. Designed for sub-10ms cold starts, zero-config `.ts`/`.tsx` execution, built-in `Bun.serve` HTTP/WebSocket servers, native `bun:sqlite` and PostgreSQL/S3 clients, and hardlink/clonefile global package caching, Bun accelerates developer inner loops and serverless/CLI workloads.',
    whenToUse: [
      'High-speed monorepo package installs (`bun install`), zero-config TypeScript scripts, CLIs, and fast unit test suites (`bun test`).',
      'Low-cold-start HTTP/WebSocket APIs and SSR servers built on Web-standard `Request`/`Response` and `Bun.serve`.',
      'Single-file standalone executables (`bun build --compile`) shipping TypeScript tools without target-machine Node installation.',
    ],
    whenNot: [
      'Legacy enterprise apps depending on obscure Node C++ native N-API/V8 internals (`v8` / `vm` / undocumented libuv hooks) without verification.',
      'Regulated long-term-support environments mandating multi-year Node.js LTS FIPS cryptographic certification.',
      'CPU-bound number crunching or low-level systems services better written in Go, Rust, or Zig.',
    ],
    pitfalls: [
      {
        title: 'Assuming 100% behavioral parity on edge-case Node.js internals and native addons',
        detail:
          'While Bun implements vast Node API coverage, V8-specific native addons or subtle stream/vm edge cases can diverge; run full integration suites under Bun in CI before switching production.',
      },
      {
        title: 'Skipping --frozen-lockfile in CI/Docker builds',
        detail:
          'Running bare bun install in CI can silently mutate dependency resolutions; enforce bun install --frozen-lockfile against committed bun.lock.',
      },
      {
        title: 'Trusting postinstall lifecycle scripts from transitive npm packages',
        detail:
          'Bun wisely blocks untrusted dependency lifecycle scripts by default unless listed in trustedDependencies; review scripts carefully before allowlisting.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why does Bun start scripts and install packages noticeably faster than traditional Node.js + npm setups?',
        notes:
          'JavaScriptCore prioritizes fast startup + tiered JIT, Zig system calls use macOS clonefile / Linux copy_file_range + io_uring for lockfile installs, and native TypeScript/JSX transpilation runs in-process without spawning external transpilers.',
      },
      {
        prompt: 'How do you adopt Bun incrementally in an existing Node.js TypeScript monorepo while minimizing production risk?',
        notes:
          'Adopt bun install (--frozen-lockfile) and bun test in CI/dev first for immediate DX wins, validate Node native-addon compatibility in staging, and migrate stateless edge/API services behind canary traffic.',
      },
    ],
    cheatSheet: [
      { term: 'Bun.serve()', meaning: 'High-throughput Web-standard Fetch + pub/sub WebSocket server written in Zig + uSockets.' },
      { term: 'bun install --frozen-lockfile', meaning: 'Deterministic CI package installation failing if bun.lock drifts from package.json.' },
      { term: 'bun:sqlite', meaning: 'Synchronous C-speed embedded SQLite driver compiled directly into the Bun binary.' },
      { term: 'bun build --compile', meaning: 'Packages TypeScript source + runtime into a single self-contained native binary.' },
    ],
    docsUrl: 'https://bun.sh/docs',
    usageExamples: [
      {
        title: 'Zero-dependency HTTP + pub/sub WebSocket server with Bun.serve',
        lang: 'typescript',
        code: "const server = Bun.serve<{ orgId: string }>({\n  port: 3000,\n  fetch(req, srv) {\n    const url = new URL(req.url);\n    if (url.pathname === '/ws' && srv.upgrade(req, { data: { orgId: 'acme' } })) return;\n    if (url.pathname === '/healthz') return Response.json({ ok: true });\n    return new Response('Not Found', { status: 404 });\n  },\n  websocket: {\n    open(ws) { ws.subscribe(`org:${ws.data.orgId}`); },\n    message(ws, msg) { server.publish(`org:${ws.data.orgId}`, msg); },\n  },\n});",
        note: 'Handles HTTP routing and topic-based WebSocket fan-out natively without external ws/express packages.',
      },
      {
        title: 'Deterministic multi-stage Docker build with pinned Bun version',
        lang: 'bash',
        code: 'bun install --frozen-lockfile --production && bun run src/server.ts',
        note: 'Enforces lockfile integrity and strips devDependencies in production containers.',
      },
    ],
    reviewPoints: [
      {
        point: 'Pinned Bun runtime version across dev, CI, and Dockerfile',
        detail: 'Pin exact oven/bun:<version> tags so JSC/API updates occur via explicit tested PRs.',
      },
      {
        point: 'Minimal trustedDependencies allowlist',
        detail: 'Audit every package added to trustedDependencies to preserve supply-chain postinstall protection.',
      },
      {
        point: 'Graceful SIGTERM drain on Bun.serve()',
        detail: 'Handle SIGTERM -> server.stop(false) so in-flight HTTP requests finish cleanly during pod rollouts.',
      },
    ],
    productionChecklist: [
      'Commit text-based bun.lock, enforce bun install --frozen-lockfile in CI, and pin identical Bun versions in .tool-versions and Dockerfiles.',
      'Keep trustedDependencies minimal and run integration tests against real native addons (sharp, bcrypt, database drivers) under Bun.',
      'Wire SIGTERM handlers calling server.stop() and export OpenTelemetry traces/metrics from production services.',
    ],
    related: [
      { toId: 'nodejs', kind: 'alternative' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'vite', kind: 'related' },
      { toId: 'vitest', kind: 'alternative' },
      { toId: 'sqlite', kind: 'pairs_with' },
    ],
    icon: 'Server',
  },
  {
    id: 'zig',
    name: 'Zig',
    lexiconName: 'Zig',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    aliases: ['ziglang', 'comptime', 'zig cc'],
    summary:
      'Low-level systems language with explicit allocators, compile-time code execution (comptime), zero hidden control flow, and drop-in C cross-compilation.',
    description:
      'Zig modernizes low-level systems programming—powering TigerBeetle, Bun, and Ghostty—by stripping away C’s preprocessor macros, undefined-behavior traps, and hidden heap allocations without introducing a garbage collector. Every function that allocates memory receives an explicit `std.mem.Allocator`, generics and reflection execute as ordinary Zig code at compile time (`comptime`), and `zig cc` doubles as a zero-setup hermetic C/C++ cross-compiler.',
    whenToUse: [
      'Deterministic storage engines, financial ledgers (TigerBeetle style), JS/WASM runtimes, terminal emulators, and game/embedded kernels.',
      'Gradually replacing or wrapping C/C++ modules via `@cImport` with zero FFI glue and hermetic `zig cc` cross-compilation.',
      'Systems requiring arena/fixed-buffer allocation where out-of-memory must be handled explicitly as a typed error union.',
    ],
    whenNot: [
      'Standard CRUD web APIs or SaaS backends where Go, TypeScript, or Python ship 5x faster with mature cloud SDKs.',
      'Projects requiring compile-time borrow-checked memory-safety proofs across large teams without sanitizer discipline (prefer Rust).',
      'Teams intolerant of minor stdlib/build.zig API migrations prior to Zig 1.0 stabilization.',
    ],
    pitfalls: [
      {
        title: 'Compiling production binaries in ReleaseFast without evaluating ReleaseSafe bounds checks',
        detail:
          'ReleaseFast strips runtime slice-bounds and integer-overflow traps for peak speed, turning logic bugs into memory corruption; prefer ReleaseSafe on untrusted network/parser surfaces.',
      },
      {
        title: 'Returning slices backed by stack arrays or freed ArenaAllocator buffers',
        detail:
          'Zig has no borrow checker—returning a slice pointing into a local stack frame or reset arena creates use-after-free bugs caught by GeneralPurposeAllocator / Valgrind in tests.',
      },
      {
        title: 'Ordering errdefer vs defer incorrectly during multi-step resource initialization',
        detail:
          'defer and errdefer execute in reverse LIFO order of declaration; place errdefer immediately after each fallible acquisition so partial failures unwind cleanly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Compare Zig, Rust, and C across memory safety guarantees, allocator ergonomics, and C interoperability.',
        notes:
          'C gives raw control with silent UB; Rust proves lifetime/alias safety statically via borrow checking at the cost of steeper complexity; Zig keeps explicit allocators, spatial bounds checks in ReleaseSafe, testing leak detection, and frictionless @cImport ABI compatibility.',
      },
      {
        prompt: 'Why is passing std.mem.Allocator explicitly to functions a superpower for high-throughput servers?',
        notes:
          'Callers can swap a per-request ArenaAllocator (freed in O(1) at response end) or FixedBufferAllocator (zero heap syscalls) into any library without global allocator hacks.',
      },
    ],
    cheatSheet: [
      { term: 'std.mem.Allocator', meaning: 'Explicit interface passed to any memory-allocating function (Arena, FixedBuffer, GPA, c_allocator).' },
      { term: 'comptime', meaning: 'Executes ordinary Zig functions and types at compile time—replacing macros, templates, and codegen.' },
      { term: '!T / try / errdefer', meaning: 'Typed error unions paired with scope-exit cleanup running only when a function returns an error.' },
      { term: 'zig cc', meaning: 'Bundled Clang/musl/glibc cross-compiler targeting Linux, macOS, Windows, and WASM out of the box.' },
    ],
    docsUrl: 'https://ziglang.org/documentation/master/',
    usageExamples: [
      {
        title: 'Explicit allocator + errdefer resource safety in Zig',
        lang: 'zig',
        code: 'const std = @import("std");\n\npub fn cloneHex(alloc: std.mem.Allocator, raw: []const u8) ![]u8 {\n    var out = try alloc.alloc(u8, raw.len * 2);\n    errdefer alloc.free(out);\n    _ = try std.fmt.bufPrint(out, "{s}", .{std.fmt.fmtSliceHexLower(raw)});\n    return out;\n}',
        note: 'Forces caller choice of allocator, propagates OOM via ![]u8, and frees partial buffers on error.',
      },
      {
        title: 'Zero-leak unit test using std.testing.allocator',
        lang: 'zig',
        code: 'test "cloneHex frees cleanly without leaks" {\n    const hex = try cloneHex(std.testing.allocator, "ok");\n    defer std.testing.allocator.free(hex);\n    try std.testing.expectEqualStrings("6f6b", hex);\n}',
        note: 'std.testing.allocator automatically fails the test if any allocated byte is leaked or double-freed.',
      },
    ],
    reviewPoints: [
      {
        point: 'std.testing.allocator coverage on error paths',
        detail: 'Inject std.testing.checkAllAllocationFailures to prove every errdefer path cleans up under OOM.',
      },
      {
        point: 'ReleaseSafe vs ReleaseFast threat modeling',
        detail: 'Default network-facing parsers to -OReleaseSafe so bounds/overflow checks remain active in production.',
      },
      {
        point: 'Pinned Zig toolchain version',
        detail: 'Pin exact Zig compiler version in build.zig.zon (`minimum_zig_version`) and CI scripts.',
      },
    ],
    productionChecklist: [
      'Pin exact Zig compiler version in CI and build.zig.zon, and run zig build test with std.testing.allocator leak checks + fuzzing.',
      'Default security-critical binaries to -OReleaseSafe unless profiling justifies isolated -OReleaseFast kernels.',
      'Use per-request ArenaAllocator or startup pre-allocation (TigerBeetle pattern) to bound production latency and memory ceilings.',
    ],
    related: [
      { toId: 'c', kind: 'alternative' },
      { toId: 'rust', kind: 'alternative' },
      { toId: 'wasm', kind: 'pairs_with' },
      { toId: 'bun', kind: 'related' },
    ],
    icon: 'Code2',
  },
  {
    id: 'open-policy-agent',
    name: 'Open Policy Agent (OPA)',
    lexiconName: 'Open Policy Agent',
    kind: 'tool',
    categoryIds: ['security', 'devops', 'cloud'],
    aliases: ['opa', 'rego', 'gatekeeper', 'policy as code'],
    summary:
      'CNCF general-purpose policy engine decoupling fine-grained authorization and compliance guardrails into version-controlled Rego policies.',
    description:
      'Open Policy Agent (OPA) unifies authorization and infrastructure policy-as-code across Kubernetes admission control (Gatekeeper), Envoy external authz filters, Terraform plan gates (Conftest), and microservice RBAC/ABAC APIs. Applications pass structured JSON input (`subject`, `action`, `resource`, `context`) to a co-located OPA sidecar, Go library, or compiled WASM bundle, receiving deterministic millisecond allow/deny/reason decisions.',
    whenToUse: [
      'Kubernetes Gatekeeper admission policies blocking privileged pods, `:latest` tags, missing resource limits, or untrusted registries.',
      'Centralized ABAC / fine-grained authorization evaluated consistently across polyglot Go, Java, Python, and Envoy services.',
      'Shifting compliance left in CI by gating Terraform plans, Dockerfiles, and OpenAPI specs with `opa test` and `conftest`.',
    ],
    whenNot: [
      'Google Zanzibar-style relationship graphs over hundreds of millions of document ACL tuples changing every millisecond (use SpiceDB/OpenFGA).',
      'Simple 3-role (`admin`, `member`, `viewer`) CRUD apps where 20 lines of in-process middleware is clearer than operating policy bundles.',
      'Performing synchronous remote SQL/HTTP calls inside Rego `http.send` on hot API paths.',
    ],
    pitfalls: [
      {
        title: 'Calling http.send() synchronously inside Rego on latency-critical request paths',
        detail:
          'Network fetches during policy evaluation wreck p99 tail latency and availability; push reference data asynchronously via signed OPA Bundles or JWT claims.',
      },
      {
        title: 'Fail-open Kubernetes ValidatingWebhookConfiguration or missing namespace exclusions',
        detail:
          'Blocking kube-system / gatekeeper-system pods during cluster bootstrap can deadlock node recovery, while failurePolicy: Ignore silently bypasses security gates.',
      },
      {
        title: 'Forgetting `default allow := false` and returning undefined instead of explicit deny',
        detail:
          'In Rego, rules with no matching body evaluate to undefined rather than false; always anchor entrypoints with `default allow := false` and unit-test negative cases.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do you distribute policy and reference-data updates to 500 microservice pods with sub-millisecond evaluation latency and zero external SPOF?',
        notes:
          'Run OPA as a local sidecar (or embedded WASM policy) pulling signed, versioned tar.gz Bundles from S3/CDN asynchronously, evaluating all requests against local memory in <1ms even if the control plane blips.',
      },
      {
        prompt: 'When should an architecture choose OPA (ABAC/policy-as-code) versus a Zanzibar ReBAC engine?',
        notes:
          'OPA excels at attribute/context rules (JWT claims, IP, time, K8s manifests, Terraform ASTs) over bounded local bundles; Zanzibar excels at deep transitive graph relationships (user -> group -> parent_folder -> doc) across massive mutable ACL datasets.',
      },
    ],
    cheatSheet: [
      { term: 'default allow := false', meaning: 'Closed-by-default Rego anchor guaranteeing unmatched inputs evaluate to false.' },
      { term: 'OPA Bundles', meaning: 'Signed, versioned archives of Rego rules + JSON data pulled periodically from object storage.' },
      { term: 'Gatekeeper ConstraintTemplate', meaning: 'Kubernetes CRD wrapping Rego logic into reusable cluster admission constraints.' },
      { term: 'Decision Logs', meaning: 'Structured audit stream recording input, bundle revision, and allow/deny result for compliance.' },
    ],
    docsUrl: 'https://www.openpolicyagent.org/docs/latest/',
    usageExamples: [
      {
        title: 'Rego microservice ABAC policy with explicit default deny and structured reasons',
        lang: 'rego',
        code: 'package authz.invoices\nimport rego.v1\n\ndefault allow := false\n\nallow if {\n  input.user.tenant_id == input.resource.tenant_id\n  "billing:write" in input.user.scopes\n  not input.user.mfa_expired\n}\n\ndeny_reasons contains "cross-tenant access denied" if {\n  input.user.tenant_id != input.resource.tenant_id\n}',
        note: 'Pairs closed-by-default `default allow := false` with auditable human-readable denial reasons.',
      },
      {
        title: 'Running Rego unit tests and coverage gate in CI',
        lang: 'bash',
        code: 'opa check --strict policies/ && opa test policies/ -v --coverage --threshold 90',
        note: 'Enforces strict Rego v1 linting and >=90% rule branch coverage before bundle publication.',
      },
    ],
    reviewPoints: [
      {
        point: 'Explicit default false & strict mode',
        detail: 'Require `import rego.v1`, `opa check --strict`, and `default allow := false` on every entrypoint package.',
      },
      {
        point: 'Signed bundles & redacted decision logs',
        detail: 'Verify OPA verifies bundle signatures and masks Authorization/PII fields via `decision_logs` mask policies.',
      },
      {
        point: 'Audit/dry-run rollout for new Gatekeeper constraints',
        detail: 'Deploy new Kubernetes constraints in `enforcementAction: dryrun` first to catch false positives before blocking deploys.',
      },
    ],
    productionChecklist: [
      'Enforce `opa check --strict` and `opa test --coverage` in CI, and sign production OPA Bundles stored on HA object storage.',
      'Roll out new Gatekeeper/admission policies in dryrun/warn mode before switching to deny, exempting critical kube-system control-plane namespaces.',
      'Enable redacted OPA decision logs and monitor bundle download age, evaluation p99 latency, and heap usage.',
    ],
    related: [
      { toId: 'zero-trust', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'terraform', kind: 'pairs_with' },
      { toId: 'envoy', kind: 'pairs_with' },
      { toId: 'auth-oauth', kind: 'related' },
    ],
    icon: 'ShieldCheck',
  },
  {
    id: 'k6',
    name: 'Grafana k6',
    lexiconName: 'Grafana k6',
    kind: 'tool',
    categoryIds: ['testing', 'observability', 'devops'],
    aliases: ['k6', 'load testing', 'performance testing', 'k6-operator'],
    summary:
      'Developer-centric load, stress, spike, and soak testing engine executing TypeScript/JavaScript scenarios inside a high-concurrency Go runtime.',
    description:
      'Grafana k6 lets engineers author version-controlled API, WebSocket, and gRPC load tests in clean JavaScript/TypeScript while executing virtual users (VUs) asynchronously inside a compiled Go event loop—generating tens of thousands of RPS from a single container without JVM thread bloat. Built-in `thresholds` turn p95/p99 latency and error-rate SLOs directly into automated CI pass/fail exit codes.',
    whenToUse: [
      'Pre-launch capacity planning, connection-pool sizing, autoscaler validation, and Black Friday spike/soak simulations.',
      'Automated CI performance regression gates asserting `http_req_duration: ["p(99)<250"]` and `http_req_failed: ["rate<0.005"]`.',
      'Distributed cluster load generation via k6-operator on Kubernetes correlated directly with Prometheus/Grafana and OpenTelemetry traces.',
    ],
    whenNot: [
      'Functional cross-browser DOM accessibility and multi-step UI assertions (use Playwright instead, or k6 browser sparingly for hybrid checks).',
      'Pointing high-RPS stress tests at shared third-party SaaS sandboxes or production payment gateways without explicit authorization.',
      'Closed-loop constant-VU tests alone when modeling open-world traffic spikes—use `ramping-arrival-rate` so slow targets don’t throttle your test.',
    ],
    pitfalls: [
      {
        title: 'Coordinated omission from closed-loop VU sleep() masking overload queues',
        detail:
          'When an API slows from 20ms to 5s, fixed-VU loops naturally send fewer requests and under-report latency collapse; model real arrival traffic with `constant-arrival-rate` or `ramping-arrival-rate`.',
      },
      {
        title: 'Prometheus / InfluxDB metric cardinality explosion from ungrouped dynamic URLs',
        detail:
          'Calling `http.get(\`/users/${id}\`)` creates a distinct `name` tag per user ID; always pass `{ tags: { name: "GET /users/:id" } }`.',
      },
      {
        title: 'Load generator CPU/ephemeral-port saturation masquerading as server latency',
        detail:
          'If the k6 runner hits >80% CPU or exhausts ephemeral sockets, client-measured TTFB inflates artificially; monitor runner CPU and distribute via k6-operator.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain the difference between closed-model (constant VUs) and open-model (arrival rate) load tests, and why closed models hide tail-latency disasters.',
        notes:
          'Closed models wait for each response before starting the next iteration, unintentionally backing off when the server stalls; open arrival-rate executors inject requests on schedule regardless of server slowness, faithfully reproducing real user queue buildup.',
      },
      {
        prompt: 'Design a complete load-testing suite (smoke, stress, spike, soak) before launching a new checkout API.',
        notes:
          'Run a 5-VU smoke test in PR CI, a stepped arrival-rate breakpoint stress test to locate saturation bottlenecks, a sudden 5x flash-sale spike test for HPA/pool behavior, and a 4-hour soak test to catch memory/connection leaks.',
      },
    ],
    cheatSheet: [
      { term: 'ramping-arrival-rate', meaning: 'Open-workload executor driving exact iterations/sec independent of target response time.' },
      { term: 'thresholds', meaning: 'Declarative SLO pass/fail expressions (p(95)<200, rate<0.01) returning non-zero exit code on breach.' },
      { term: 'tags: { name }', meaning: 'Groups parameterized route URLs under a bounded metric label to prevent cardinality blowup.' },
      { term: 'discardResponseBodies', meaning: 'Drops unused HTTP payloads in memory-intensive high-RPS runs to cut GC pressure.' },
    ],
    docsUrl: 'https://grafana.com/docs/k6/latest/',
    usageExamples: [
      {
        title: 'Open-model k6 arrival-rate scenario with strict p99 and error-rate SLO thresholds',
        lang: 'javascript',
        code: "import http from 'k6/http';\nimport { check } from 'k6';\n\nexport const options = {\n  discardResponseBodies: true,\n  scenarios: {\n    checkout_peak: {\n      executor: 'ramping-arrival-rate',\n      startRate: 50, timeUnit: '1s',\n      preAllocatedVUs: 100, maxVUs: 500,\n      stages: [{ target: 300, duration: '2m' }, { target: 300, duration: '5m' }, { target: 0, duration: '1m' }],\n    },\n  },\n  thresholds: {\n    http_req_failed: ['rate<0.005'],\n    'http_req_duration{name:POST /checkout}': ['p(95)<180', 'p(99)<400'],\n  },\n};\n\nexport default function () {\n  const res = http.post('https://staging.example.internal/checkout', '{\"sku\":\"pro\"}', {\n    headers: { 'Content-Type': 'application/json' },\n    tags: { name: 'POST /checkout' },\n  });\n  check(res, { 'status is 200': (r) => r.status === 200 });\n}",
        note: 'Uses open arrival-rate scheduling, route tag grouping, and automated CI threshold gates.',
      },
      {
        title: 'Streaming k6 metrics directly to Prometheus Remote Write',
        lang: 'bash',
        code: 'K6_PROMETHEUS_RW_SERVER_URL=http://prometheus:9090/api/v1/write \\\n  k6 run -o experimental-prometheus-rw perf/checkout.js',
        note: 'Correlates client-side latency percentiles alongside server CPU, DB pool saturation, and GC metrics on one Grafana dashboard.',
      },
    ],
    reviewPoints: [
      {
        point: 'URL tag normalization (`tags.name`)',
        detail: 'Ensure every dynamic ID/UUID path segment is normalized via `tags: { name }` or `http.url` template tagging.',
      },
      {
        point: 'Realistic cache-busting test data',
        detail: 'Sample diverse tenant/product IDs via SharedArray rather than hammering one cached row 50,000 times.',
      },
      {
        point: 'Open arrival-rate executors for capacity tests',
        detail: 'Prefer ramping-arrival-rate over constant-vus whenever validating throughput SLOs.',
      },
    ],
    productionChecklist: [
      'Normalize dynamic URL paths with explicit `tags.name`, load realistic fixture distributions via `SharedArray`, and mock or isolate external third-party APIs.',
      'Encode p95/p99 latency and error-rate SLOs as k6 `thresholds` so regressions fail release pipelines automatically.',
      'Monitor load-generator CPU/socket health alongside target DB pools, GC pauses, and trace exemplars during runs.',
    ],
    related: [
      { toId: 'grafana', kind: 'pairs_with' },
      { toId: 'prometheus', kind: 'pairs_with' },
      { toId: 'playwright', kind: 'related' },
      { toId: 'sre', kind: 'pairs_with' },
      { toId: 'rate-limiting', kind: 'related' },
    ],
    icon: 'Activity',
  },
  {
    id: 'expo',
    name: 'Expo',
    lexiconName: 'Expo',
    kind: 'framework',
    categoryIds: ['mobile', 'frontend'],
    aliases: ['expo router', 'eas build', 'eas update', 'continuous native generation'],
    summary:
      'Production React Native framework providing file-based universal routing, Continuous Native Generation, and over-the-air JS bundle updates.',
    description:
      'Expo is the React team’s recommended production framework for React Native across iOS, Android, and Web. Modern Expo eliminates old “ejecting” tradeoffs via Continuous Native Generation (`expo prebuild` + Config Plugins), modular Swift/Kotlin Expo Modules API, file-based `expo-router` deep linking, cloud/CI native compilation (`EAS Build`), and runtime-fingerprint-guarded OTA hotfixes (`EAS Update`).',
    whenToUse: [
      'Greenfield and scaled cross-platform iOS + Android apps sharing TypeScript UI, navigation, and business logic.',
      'Shipping critical JavaScript/UI bugfixes in minutes via EAS Update without waiting days for App Store review—guarded by native runtimeVersion fingerprints.',
      'Teams wanting declarative `app.config.ts` plugins for push notifications, passkeys, biometrics, and local SQLite without hand-maintaining fragile Xcode `.pbxproj` diffs.',
    ],
    whenNot: [
      '3D AAA mobile games, ARKit/Metal shader engines, or low-latency audio DSP apps requiring pure Swift/Kotlin/C++ loops.',
      'Tiny OS-specific companion widgets or Watch/Auto extensions with near-zero cross-platform UI overlap.',
      'Pushing feature/store-policy changes via OTA updates that violate Apple App Store Guideline 3.3.2 or mismatch native binary symbols.',
    ],
    pitfalls: [
      {
        title: 'Publishing an OTA EAS Update after adding a new native module without bumping runtimeVersion',
        detail:
          'JS bundles calling a native Swift/Kotlin symbol missing from older installed App Store binaries crash immediately on launch; use `runtimeVersion: { policy: "fingerprint" }`.',
      },
      {
        title: 'Hand-editing generated ios/ and android/ folders while also running expo prebuild --clean',
        detail:
          'Continuous Native Generation regenerates native directories from Config Plugins; move native Info.plist/Gradle customizations into versioned Config Plugins.',
      },
      {
        title: 'Storing OAuth refresh tokens in unencrypted AsyncStorage instead of expo-secure-store',
        detail:
          'Plain AsyncStorage persists unencrypted SQLite/plist files readable on rooted backups; store tokens in Keychain / Android Keystore via `expo-secure-store`.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How did Continuous Native Generation (CNG) and Config Plugins eliminate the historic “Expo vs Bare React Native” ceiling?',
        notes:
          'Instead of locking apps inside a fixed Expo Go sandbox or permanently ejecting into brittle Xcode/Gradle maintenance, CNG treats ios/ and android/ as deterministic build artifacts generated from app.config.ts plugins and custom Swift/Kotlin Expo Modules.',
      },
      {
        prompt: 'Design a safe release & OTA hotfix pipeline for a React Native + Expo app with 500k active devices.',
        notes:
          'Compute native build fingerprints (`@expo/fingerprint`) as runtimeVersion so OTA bundles target only ABI-compatible native builds, stage rollouts at 5% -> 25% -> 100%, monitor Crashlytics/Sentry crash-free sessions, and keep instant OTA rollback ready.',
      },
    ],
    cheatSheet: [
      { term: 'CNG & Config Plugins', meaning: 'Generates ios/ and android/ native projects deterministically from declarative TypeScript config.' },
      { term: 'Runtime Fingerprint', meaning: 'Hashes native dependencies + config so EAS Update never ships incompatible JS to old binaries.' },
      { term: 'Development Builds', meaning: 'Custom team-built debug client containing your exact native SDKs (replacing generic Expo Go).' },
      { term: 'Expo Router', meaning: 'File-system navigation giving automatic universal links (iOS) and App Links (Android) across screens.' },
    ],
    docsUrl: 'https://docs.expo.dev/',
    usageExamples: [
      {
        title: 'Fingerprint-guarded app.config.ts preventing incompatible OTA crashes',
        lang: 'typescript',
        code: "import { ExpoConfig } from 'expo/config';\n\nconst config: ExpoConfig = {\n  name: 'LinearBits',\n  slug: 'linearbits',\n  scheme: 'linearbits',\n  runtimeVersion: { policy: 'fingerprint' },\n  updates: { url: 'https://u.expo.dev/00000000-0000-0000-0000-000000000000', checkAutomatically: 'ON_LOAD' },\n  plugins: ['expo-router', 'expo-secure-store', 'expo-sqlite'],\n};\nexport default config;",
        note: 'Binds OTA update compatibility automatically to a cryptographic hash of all native dependencies and plugins.',
      },
      {
        title: 'Hardware-backed token persistence using expo-secure-store',
        lang: 'typescript',
        code: "import * as SecureStore from 'expo-secure-store';\n\nexport async function saveSessionToken(token: string) {\n  await SecureStore.setItemAsync('lb_session_v1', token, {\n    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,\n  });\n}",
        note: 'Prevents encrypted Keychain tokens from migrating onto new devices via unencrypted cloud backups.',
      },
    ],
    reviewPoints: [
      {
        point: 'Fingerprint runtimeVersion policy',
        detail: 'Verify native dependency changes automatically isolate OTA channels from older binary releases.',
      },
      {
        point: 'Hermes bytecode + bundle size audit',
        detail: 'Keep Hermes enabled and inspect `npx expo-atlas` bundle treemaps so heavy Node/web polyfills stay out.',
      },
      {
        point: 'SecureStore over AsyncStorage for credentials',
        detail: 'Enforce iOS Keychain / Android Keystore storage for all bearer/refresh tokens and encryption keys.',
      },
    ],
    productionChecklist: [
      'Enable Hermes engine, configure `runtimeVersion: { policy: "fingerprint" }`, and test production release builds on real low-end Android devices.',
      'Store auth credentials exclusively in `expo-secure-store` and verify Universal Links / App Links association files.',
      'Upload source maps + Hermes debug symbols to crash reporting on every native build and staged EAS Update rollout.',
    ],
    related: [
      { toId: 'react-native', kind: 'depends_on' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'flutter', kind: 'alternative' },
      { toId: 'ios', kind: 'related' },
      { toId: 'android', kind: 'related' },
    ],
    icon: 'Smartphone',
  },
  {
    id: 'parquet',
    name: 'Apache Parquet',
    lexiconName: 'Apache Parquet',
    kind: 'tool',
    categoryIds: ['data', 'database'],
    aliases: ['columnar storage', 'parquet footer', 'predicate pushdown'],
    summary:
      'Open columnar storage file format combining hybrid RLE/dictionary encoding, row-group min/max statistics, and bloom filters for lakehouse analytics.',
    description:
      'Apache Parquet is the universal physical storage layer underneath Apache Iceberg, Delta Lake, DuckDB, Spark, Snowflake external tables, and BigQuery/Athena object-store scans. By storing values column-by-column inside horizontal Row Groups (~128–512 MB) and Column Chunks with embedded min/max zone maps, dictionary pages, and Zstandard compression, analytical engines read only the exact columns and row groups matching a query—slashing S3 I/O and cloud scan bills by 10–100x over CSV or JSON.',
    whenToUse: [
      'Data lakes, Apache Iceberg tables, ML training feature datasets, and archival cold storage on S3, GCS, or R2.',
      'Analytical queries scanning 3–5 columns out of 200-column wide fact tables with Zstandard compression and predicate pushdown.',
      'Zero-ETL interchange shared directly across DuckDB, Polars, PyArrow, Spark, Flink, ClickHouse, and Snowflake.',
    ],
    whenNot: [
      'OLTP point row updates or millisecond single-record lookups by ID (Parquet files are immutable write-once objects—use PostgreSQL/DynamoDB).',
      'Streaming micro-batches writing thousands of 50 KB files per hour without compaction (causes catastrophic S3 LIST/GET metadata latency).',
      'Human-editable configuration files or tiny single-row HTTP API payloads.',
    ],
    pitfalls: [
      {
        title: 'Small-file explosion crippling S3 GET latency and query planning',
        detail:
          'Writing millions of 1 MB Parquet files turns fast sequential scans into thousands of high-RTT S3 HEAD/GET requests for file footers; compact files toward 128–512 MB.',
      },
      {
        title: 'Writing unsorted data so row-group min/max statistics overlap everywhere',
        detail:
          'If every row group spans `2020-01-01` to `2026-12-31`, engines cannot prune a single row group; sort/cluster writers by primary filter columns (`tenant_id`, `event_date`).',
      },
      {
        title: 'Incompatible schema evolution (e.g., int32 -> string) across partition files',
        detail:
          'Ad-hoc raw Parquet directories lack atomic schema metadata; govern table evolution through Apache Iceberg and enforce Arrow/Parquet writer contracts.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Trace step-by-step how DuckDB or Spark answers `SELECT sum(amount) FROM events WHERE tenant_id = \'acme\'` over a 10 GB Parquet file on S3 while downloading <50 MB.',
        notes:
          'It issues an HTTP Range read for the trailing Parquet footer, inspects Row Group min/max + Bloom filter metadata for `tenant_id` to skip non-matching row groups, and issues targeted byte-range reads solely for the `tenant_id` and `amount` column chunks of surviving row groups.',
      },
      {
        prompt: 'Why does sorting rows before writing Parquet simultaneously improve compression ratio AND query speed?',
        notes:
          'Sorting clusters identical values together—boosting Run-Length and Dictionary encoding ratios—while tightening per-row-group [min, max] bounds so predicate pushdown skips 95%+ of row groups.',
      },
    ],
    cheatSheet: [
      { term: 'Row Group & Column Chunk', meaning: 'Horizontal slice (~128–512 MB) storing each column contiguously for projection + predicate pruning.' },
      { term: 'Footer & Zone Maps', meaning: 'Trailing metadata block indexing schema, byte offsets, null counts, and min/max stats per chunk.' },
      { term: 'RLE + Dictionary Encoding', meaning: 'Replaces repeated low-cardinality strings with compact integer IDs and run lengths before Zstd.' },
      { term: 'Bloom Filter Page', meaning: 'Probabilistic bitset skipping row groups on high-cardinality point lookups (UUIDs, trace_ids).' },
    ],
    docsUrl: 'https://parquet.apache.org/docs/',
    usageExamples: [
      {
        title: 'Writing sorted, Zstd-compressed Parquet with Bloom filters via DuckDB',
        lang: 'sql',
        code: "COPY (\n  SELECT tenant_id, event_date, trace_id, latency_ms\n  FROM staging_events\n  ORDER BY tenant_id, event_date\n) TO 's3://lake/events_2026_11.parquet' (\n  FORMAT PARQUET,\n  COMPRESSION 'ZSTD',\n  ROW_GROUP_SIZE 122880\n);",
        note: 'Sorting by (tenant_id, event_date) maximizes RLE/Zstd compression and row-group zone-map pruning.',
      },
      {
        title: 'Inspecting Parquet row-group statistics and column encodings with PyArrow',
        lang: 'python',
        code: "import pyarrow.parquet as pq\n\nmeta = pq.read_metadata('events_2026_11.parquet')\nfor rg in range(meta.num_row_groups):\n    col = meta.row_group(rg).column(0)\n    print(rg, col.path_in_schema, col.total_compressed_size, col.statistics.min, col.statistics.max)",
        note: 'Reads only the compact file footer to verify row-group sizing and non-overlapping min/max bounds.',
      },
    ],
    reviewPoints: [
      {
        point: 'Target file size (128–512 MB) & row-group sizing',
        detail: 'Avoid tiny streaming files and oversized >2 GB single row groups that limit reader parallelism.',
      },
      {
        point: 'Zstandard compression & sort order',
        detail: 'Prefer ZSTD over legacy GZIP/Snappy for superior compression-to-decompression throughput and cluster by filter keys.',
      },
      {
        point: 'Typed timestamps (TIMESTAMPTZ micros) over INT96 strings',
        detail: 'Avoid deprecated legacy Spark INT96 timestamps; standardize on UTC int64 microsecond logical types.',
      },
    ],
    productionChecklist: [
      'Sort batches on primary query predicates before write, use ZSTD compression, and enable Bloom filters on high-cardinality ID columns.',
      'Schedule compaction jobs so object-store Parquet files stay in the 128–512 MB sweet spot without small-file metadata sprawl.',
      'Manage multi-file datasets behind Apache Iceberg catalogs to guarantee atomic commits, time travel, and safe schema evolution.',
    ],
    related: [
      { toId: 'iceberg', kind: 'pairs_with' },
      { toId: 'duckdb', kind: 'pairs_with' },
      { toId: 'spark', kind: 'pairs_with' },
      { toId: 'clickhouse', kind: 'pairs_with' },
      { toId: 'snowflake', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  {
    id: 'crdts',
    name: 'CRDTs & Local-First Sync',
    lexiconName: 'CRDTs',
    kind: 'concept',
    categoryIds: ['architecture', 'mobile', 'concept', 'database'],
    aliases: ['conflict-free replicated data types', 'yjs', 'automerge', 'local-first'],
    summary:
      'Mathematically convergent replicated data structures enabling instant offline-first writes and lock-free real-time collaboration.',
    description:
      'Conflict-Free Replicated Data Types (CRDTs) allow mobile devices, browsers, and geo-distributed replicas to mutate local state immediately with zero network round-trips—even offline inside airplanes or subways—and merge concurrent edits deterministically without central consensus locks. Using join-semilattice state merges (CvRDTs) or commutative operations (CmRDTs) implemented in libraries like Yjs and Automerge or LWW/OR-Set sync engines over SQLite, replicas that have observed the same updates always converge to identical state.',
    whenToUse: [
      'Multiplayer rich-text editors, whiteboards, design canvases, and collaborative notes (Yjs / Automerge sequence CRDTs).',
      'Mobile and field-service offline-first apps reading/writing local SQLite instantaneously and syncing deltas opportunistically.',
      'Geo-distributed active-active counters, shopping carts (OR-Set), and presence state tolerating network partitions (AP in CAP).',
    ],
    whenNot: [
      'Strict invariants forbidding concurrent over-allocation—bank balances, seat inventory, unique username claims, or coupon redemptions (require serializable consensus / Raft).',
      'Simple online-only CRUD forms where TanStack Query + optimistic server mutations avoid persistent client sync-engine complexity.',
      'Naively syncing multi-gigabyte tombstoned document histories to every mobile client without snapshot compaction.',
    ],
    pitfalls: [
      {
        title: 'Tombstone metadata bloat degrading memory and load time on long-lived documents',
        detail:
          'Sequence and set CRDTs retain deleted item tombstones to resolve concurrent inserts/deletes; choose columnar/run-length compacted engines (Yjs / Automerge 2) and snapshot archival revisions.',
      },
      {
        title: 'Wall-clock skew causing Last-Write-Wins (LWW) registers to silently drop newer edits',
        detail:
          'A client device with its clock accidentally set 1 hour ahead wins every LWW conflict; use Hybrid Logical Clocks (HLC) + server-bounded drift rejection.',
      },
      {
        title: 'Applying CRDT convergence to business invariants that are not monotonic',
        detail:
          'Two offline users each spending $80 from a $100 wallet converge cleanly in a PN-Counter to -$60—violating non-negative balance invariants unless reservations/escrow quotas are used.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why does a naive Set with union/remove break when two offline clients concurrently add and remove the same item—and how does an Observed-Remove Set (OR-Set) fix it?',
        notes:
          'Plain add/remove operations do not commute across delays. An OR-Set tags each added element instance with a unique `(actorId, counter)` dot; `remove(x)` tombstones only the specific tags observed at that replica, so a concurrent `add(x)` with an unseen tag survives deterministically (add-wins).',
      },
      {
        prompt: 'Compare CRDTs against Operational Transformation (OT) for collaborative document editing.',
        notes:
          'Classic OT requires a central serialization server to transform concurrent index shifts, whereas CRDTs assign immutable fractional/tree item IDs so peer-to-peer, edge Durable Object, and multi-day offline merges converge without central ordering.',
      },
    ],
    cheatSheet: [
      { term: 'Join-Semilattice (⊔)', meaning: 'Merge function that is associative, commutative, and idempotent: A ⊔ B = B ⊔ A and A ⊔ A = A.' },
      { term: 'LWW-Element-Map / HLC', meaning: 'Field-level Last-Write-Wins map ordered by Hybrid Logical Clock + deterministic actor tie-breaker.' },
      { term: 'OR-Set (Add-Wins)', meaning: 'Tags every insertion uniquely so removals only delete causally observed tags.' },
      { term: 'State Vector / Delta Sync', meaning: 'Compact per-actor version summary letting peers exchange only missing operations on reconnect.' },
    ],
    docsUrl: 'https://crdt.tech/',
    usageExamples: [
      {
        title: 'Deterministic LWW-Register merge using Hybrid Logical Clock tuple',
        lang: 'typescript',
        code: "export interface LwwCell<T> { value: T; hlcWallMs: number; hlcLogical: number; actorId: string; }\n\nexport function mergeLww<T>(a: LwwCell<T>, b: LwwCell<T>): LwwCell<T> {\n  if (a.hlcWallMs !== b.hlcWallMs) return a.hlcWallMs > b.hlcWallMs ? a : b;\n  if (a.hlcLogical !== b.hlcLogical) return a.hlcLogical > b.hlcLogical ? a : b;\n  return a.actorId >= b.actorId ? a : b;\n}",
        note: 'Commutative, associative, and idempotent merge guaranteeing identical state regardless of message arrival order.',
      },
      {
        title: 'Incremental delta sync between two offline-edited Yjs documents',
        lang: 'typescript',
        code: "import * as Y from 'yjs';\n\nconst missingFromPeer = Y.encodeStateAsUpdate(localDoc, Y.encodeStateVector(remoteDoc));\nY.applyUpdate(remoteDoc, missingFromPeer);",
        note: 'Computes and transmits only operations unseen by the remote state vector—safe to apply multiple times.',
      },
    ],
    reviewPoints: [
      {
        point: 'Commutativity, associativity, and idempotence property tests',
        detail: 'Fuzz-test custom merge functions under arbitrary permutation, duplication, and partition healing orders.',
      },
      {
        point: 'Authorization & schema validation on incoming CRDT ops',
        detail: 'Never blindly relay untrusted client CRDT binary blobs without verifying write permissions and max document size.',
      },
      {
        point: 'Clock-drift bounds on HLC timestamps',
        detail: 'Reject or clamp client HLC timestamps drifting more than a few minutes ahead of server time.',
      },
    ],
    productionChecklist: [
      'Property-test merge convergence (A⊔B == B⊔A, (A⊔B)⊔C == A⊔(B⊔C), A⊔A == A) across randomized concurrent edit traces.',
      'Use Hybrid Logical Clocks with server max-drift guards rather than raw client Date.now(), and enforce payload size/ACL checks at sync relays.',
      'Track document byte growth, tombstone ratios, and reconnect delta-sync latency across long-lived collaborative rooms.',
    ],
    related: [
      { toId: 'distributed-systems', kind: 'related' },
      { toId: 'sqlite', kind: 'pairs_with' },
      { toId: 'websocket', kind: 'pairs_with' },
      { toId: 'expo', kind: 'pairs_with' },
      { toId: 'consensus-raft', kind: 'alternative' },
    ],
    icon: 'Network',
  },
];
