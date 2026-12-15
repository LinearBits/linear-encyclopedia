export const ADDITION_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  c: [
    'A C service occasionally crashes under load with memory corruption that vanishes under a debugger. How do you isolate it?',
    'Timing differences alter heap layout and mask undefined behavior like use-after-free, out-of-bounds writes, or data races. Rebuild test suites with AddressSanitizer, UndefinedBehaviorSanitizer, and ThreadSanitizer, audit ownership boundaries and buffer lengths, and replace unbounded string/copy calls. Follow-up: how do you expose a safe C library boundary to another language via FFI?',
  ],
  'http-networking': [
    'P99 latency spikes every few minutes with intermittent 502 Bad Gateway errors between your API gateway and backend. Where do you look?',
    'Check TCP/HTTP keep-alive idle timeout mismatches where the backend closes an idle pooled socket just as the gateway reuses it, DNS TTL failover staleness, and head-of-line blocking or connection-pool exhaustion. Measure DNS, connect, TLS, and TTFB separately. Follow-up: when does switching to HTTP/3 (QUIC) help and when does it not?',
  ],
  'tls-pki': [
    'Browsers load your HTTPS API fine, but Go and Python clients fail certificate verification. What is misconfigured?',
    'The server is likely serving only the leaf certificate without the intermediate CA chain; browsers cache or fetch intermediates via AIA while programmatic TLS clients require the full chain. Verify with openssl s_client and check SNI/SAN matching. Follow-up: how do you automate rotation for internal mTLS workload certificates?',
  ],
  'web-security': [
    'A user submits an avatar URL and your backend downloads it to create a thumbnail. What security vulnerability does this introduce and how do you neutralize it?',
    'This exposes Server-Side Request Forgery (SSRF), allowing attackers to probe internal VPC services or cloud metadata endpoints (169.254.169.254). Allow only HTTP/HTTPS, resolve DNS to IPs, deny private/loopback/link-local ranges on both the resolved IP and any redirects, and isolate egress. Follow-up: how would you serve uploaded SVGs safely without introducing stored XSS?',
  ],
  'secrets-management': [
    'A KMS-encrypted database column needs a key rotation after a compliance audit. How do you rotate keys without downtime?',
    'Use envelope encryption with a key_id/version stored alongside each wrapped DEK and AEAD ciphertext. Activate the new KMS key for all new writes while keeping decrypt permissions on the old version, re-wrap DEKs in a background backfill, and retire the old key only after zero rows reference it. Follow-up: why wrap a local DEK instead of calling KMS directly for every row payload?',
  ],
  openapi: [
    'Mobile app users on an older release start crashing right after a backend REST endpoint shipped. What OpenAPI contract rule was broken?',
    'A non-additive breaking change—such as renaming a field, changing a type, making a request field required, or removing an enum value—broke existing deployed clients. Add oasdiff breaking-change checks to CI and evolve contracts additively or via explicit versioning. Follow-up: how do you keep hand-written OpenAPI docs from drifting behind handler code?',
  ],
  'load-balancing': [
    'A Kubernetes gRPC service scales to 10 pods, yet 1 pod takes 80% of all traffic. Why did scaling fail to balance load?',
    'L4 load balancers balance TCP connections, not individual HTTP/2 or gRPC RPC streams—so long-lived client connections stay pinned to the pods that existed before scale-out. Switch to an L7 Envoy/mesh proxy or client-side gRPC round-robin with periodic DNS/endpoint refresh. Follow-up: how do you drain in-flight RPCs cleanly during a pod rollout?',
  ],
  'rate-limiting': [
    'A customer runs 50 concurrent workers and blows past a 10-req/sec Redis rate limiter implemented with GET followed by INCR. Why did it leak?',
    'GET-check-then-INCR has a classic read-check-write race across concurrent requests and app instances. Move the increment, conditional TTL initialization, and limit check into an atomic Redis Lua script (or atomic token-bucket script), and emit Retry-After headers on 429 responses. Follow-up: when should a rate limiter fail open vs fail closed if Redis becomes unreachable?',
  ],
  'consensus-raft': [
    'A primary scheduler node experiences a 20-second GC pause while another node takes over leadership. When the old node resumes, it writes duplicate jobs. How do you prevent this?',
    'A lease timeout alone cannot stop a paused process from executing stale commands upon waking. Issue a monotonically increasing fencing token (Raft term/index) on every leader election and enforce `fencing_epoch < new_epoch` checks in downstream storage. Follow-up: why do Raft clusters deploy 3 or 5 nodes instead of 4?',
  ],
  cdc: [
    'After enabling PostgreSQL logical replication for Debezium CDC, primary disk usage climbs steadily even during quiet weekends. What happened?',
    'A stopped or disconnected CDC consumer left an inactive logical replication slot open, preventing PostgreSQL from recycling WAL segments. Monitor replication slot lag bytes, enforce max_slot_wal_keep_size safety caps, and alert before disk saturation. Follow-up: why is streaming an outbox table safer than exposing every internal normalized table directly?',
  ],
  temporal: [
    'You ship a bugfix to a Temporal workflow while thousands of 30-day onboarding executions are still sleeping in production. What breaks if you just overwrite the function?',
    'Temporal replays recorded Event History through the updated code; altering branching/activity order breaks determinism and stalls open workflows with Nondeterminism errors. Use workflow versioning (Patched / Worker Build IDs) so historical runs follow the original branch while new runs use the updated code. Follow-up: why must network and DB calls run in Activities instead of directly in workflow functions?',
  ],
  iceberg: [
    'Streaming writes into an Apache Iceberg table every 30 seconds cause dashboard queries to slow down 10x after a week. What is happening inside the table?',
    'Frequent micro-batches generate thousands of tiny Parquet files and delete files, inflating metadata planning and S3 GET overhead. Run periodic rewrite_data_files compaction, compact delete files, and run expire_snapshots / remove_orphan_files to bound snapshot history and storage cost. Follow-up: how does hidden partitioning prevent queries from accidentally skipping partition pruning?',
  ],
  neo4j: [
    'A Cypher query finding 3-hop connections runs in 12ms for most users but times out for one power user. What graph pattern caused the spike?',
    'A supernode (a hub entity connected to hundreds of thousands of edges) caused exponential fan-out during traversal. Inspect PROFILE output, narrow traversal by specific typed/directed edges or time-bucketed relationships, index starting nodes, and bound variable path depth explicitly. Follow-up: when does a relational database with indexed joins beat a native graph database?',
  ],
  'tanstack-query': [
    'A user toggles a filter quickly from A to B and back, and the list briefly flashes stale data from A over B. What TanStack Query setup prevents this?',
    'Pass the exact filter in queryKey and forward the AbortSignal provided to queryFn down to fetch so superseded requests cancel cleanly rather than landing out of order. Set an intentional staleTime and keep mutation invalidations scoped by key prefix. Follow-up: how do you structure optimistic updates so failures never corrupt the cache?',
  ],
  'web-performance': [
    'A React landing page scores well on Lighthouse desktop, yet real mobile users report sluggish button clicks and layout jumps. Which metrics capture that and how do you fix them?',
    'Synthetic desktop tests miss real-device INP and CLS. Inspect field p75 RUM data: break up main-thread tasks >50ms and split heavy hydration bundles for INP, reserve explicit width/height and font fallbacks for CLS, and prioritize hero media with fetchpriority="high" for LCP. Follow-up: why can loading="lazy" on a hero image worsen LCP?',
  ],
};
