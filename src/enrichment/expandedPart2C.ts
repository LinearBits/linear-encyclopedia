import type { SkillEnrichmentPatch } from './types.js';

export const EXPANDED_PART2_ENRICHMENTS_PART3: Readonly<Record<string, SkillEnrichmentPatch>> = {
  opentelemetry: {
    lexiconName: 'OpenTelemetry (OTel)',
    aliasesExtra: ['OTel', 'OTLP', 'Distributed Tracing', 'Traceparent'],
    whenToUseExtra: [
      'Standardizing traces, metrics, and correlated logs via vendor-neutral OTLP across polyglot Go, Python, Node, and browser services.',
      'Decoupling application telemetry instrumentation from SaaS backends (Datadog, Grafana Tempo/Prometheus, Jaeger) via the OTel Collector.',
    ],
    whenNotExtra: [
      'Blindly exporting `100%` of high-QPS trace spans directly to expensive commercial APM ingestion without tail/head sampling.',
      'Putting unbounded cardinality values (`user_id`, `request_id`, UUIDs) into OTel metric attributes.',
    ],
    pitfallsExtra: [
      {
        title: 'Broken trace context across async queues and HTTP workers',
        detail: 'Kafka/SQS producers or custom HTTP clients drop `traceparent`, leaving fragments as disconnected root spans. Fix: Propagate W3C `traceparent`/`tracestate` explicitly in HTTP headers and queue message headers using OTel propagators.',
      },
      {
        title: 'High-cardinality metric attributes blowing up TSDB memory',
        detail: 'Adding `path=/users/12345` or `email` as a metric dimension creates millions of active time series and OOMs collectors. Fix: Normalize route templates (`/users/{id}`) on metrics and keep high-cardinality IDs in traces and structured logs.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Route templating and PII scrubbing inside Collector/SDK',
        detail: 'Verify auth tokens, cookies, emails, and raw SQL literals are scrubbed before spans leave service boundaries.',
      },
      {
        point: 'Latency histograms use explicit buckets aligned to SLO targets',
        detail: 'Confirm server histograms define buckets covering millisecond/SLO thresholds rather than coarse defaults.',
      },
    ],
    cheatSheetExtra: [
      { term: '3 Signals', meaning: 'Traces (request path) + Metrics (aggregates) + Logs (with `trace_id`)' },
      { term: 'W3C Header', meaning: '`traceparent: 00-<trace_id>-<span_id>-01` across HTTP & queues' },
      { term: 'Cardinality Rule', meaning: 'User/Order UUIDs -> Trace attributes/logs ONLY, never metric labels' },
      { term: 'Collector Flow', meaning: 'App OTLP -> OTel Collector (scrub/tail-sample/batch) -> Backend' },
    ],
    usageExamplesExtra: [
      {
        title: 'Injecting and extracting W3C traceparent across async queue boundaries',
        lang: 'typescript',
        code: `import { context, propagation, trace } from '@opentelemetry/api';

export function publishWithTrace(queueHeaders: Record<string, string>, payload: unknown) {
  const tracer = trace.getTracer('orders-worker');
  return tracer.startActiveSpan('orders.publish', (span) => {
    try {
      propagation.inject(context.active(), queueHeaders);
      return sendMessage(queueHeaders, payload);
    } finally {
      span.end();
    }
  });
}

export function consumeWithTrace(queueHeaders: Record<string, string>, fn: () => Promise<void>) {
  const parentCtx = propagation.extract(context.active(), queueHeaders);
  return context.with(parentCtx, fn);
}`,
        note: 'Propagating context explicitly across message headers keeps distributed waterfalls unbroken through Kafka or SQS.',
      },
      {
        title: 'OTel Collector tail-sampling errors & slow traces while keeping 5% baseline',
        lang: 'yaml',
        code: `processors:
  batch:
    timeout: 2s
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: keep-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 800 }
      - name: baseline
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }`,
        note: 'Tail sampling captures 100% of slow/failing traces without paying for 100% baseline healthy traffic.',
      },
    ],
    productionChecklist: [
      'Propagate W3C `traceparent` across all HTTP calls, gRPC interceptors, and message brokers.',
      'Keep high-cardinality user/request IDs off metric attributes; reserve them cleanly for spans and correlated JSON logs.',
      'Route telemetry through an OTel Collector configured with PII scrubbing, batching, and error-aware sampling.',
    ],
    relatedExtra: [
      { toId: 'sre', kind: 'pairs_with' },
    ],
    icon: 'Activity',
  },
  argocd: {
    lexiconName: 'Argo CD',
    aliasesExtra: ['GitOps', 'Kubernetes GitOps', 'ApplicationSet'],
    whenToUseExtra: [
      'Continuously reconciling declarative Kubernetes manifests, Helm charts, or Kustomize overlays from a Git source of truth.',
      'Detecting and healing live cluster configuration drift (`OutOfSync`) with full Git auditability and PR approvals.',
    ],
    whenNotExtra: [
      'Embedding plaintext Secrets directly in Git repos instead of External Secrets Operator / Sealed Secrets / Vault.',
      'Letting CI pipelines and humans simultaneously mutate live Deployments with `kubectl edit`, fighting Argo’s reconciliation loop.',
    ],
    pitfallsExtra: [
      {
        title: 'Autoscaled HPA `replicas` triggering perpetual `OutOfSync` diffs',
        detail: 'When Git hardcodes `replicas: 3` and HPA scales to `8`, auto-sync fights HPA back down to 3. Fix: Omit `spec.replicas` from Deployment manifests managed by HPA or configure `ignoreDifferences` for `spec.replicas`.',
      },
      {
        title: 'Enabling destructive `prune: true` globally without sync waves or protection',
        detail: 'A temporary typo or removed directory in Git causes Argo CD to immediately delete stateful PVCs, namespaces, or CRDs. Fix: Annotate critical stateful/namespace objects with `argocd.argoproj.io/sync-options: Prune=false` and enforce PR review.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'CI commits pinned digest back to Git (never `latest`)',
        detail: 'Verify CI image updater updates exact SHA tags in the GitOps config repo so `git revert` cleanly rolls back production.',
      },
      {
        point: 'AppProject RBAC limits namespace & cluster destinations',
        detail: 'Check `AppProject` whitelist restrictions prevent staging apps from deploying into production clusters or namespaces.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Sync Wave', meaning: '`argocd.argoproj.io/sync-wave: "-1"` runs CRDs/jobs before Deployments' },
      { term: 'Protect Resource', meaning: '`argocd.argoproj.io/sync-options: Prune=false` protects PVCs/DBs' },
      { term: 'HPA Harmony', meaning: 'Drop `replicas` from Git Deployment YAML or ignore `/spec/replicas` diffs' },
      { term: 'Drift Heal', meaning: '`automated: { selfHeal: true, prune: true }` enforces Git state' },
    ],
    usageExamplesExtra: [
      {
        title: 'Hardened Argo CD Application with HPA ignoreDifferences',
        lang: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-api-prod
  namespace: argocd
spec:
  project: prod-workloads
  source:
    repoURL: https://github.com/org/k8s-gitops.git
    targetRevision: main
    path: apps/orders-api/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: orders
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers: ['/spec/replicas']
  syncPolicy:
    automated:
      selfHeal: true
      prune: true
    syncOptions:
      - CreateNamespace=false`,
        note: 'Ignoring `/spec/replicas` lets HPA autoscale cleanly while still protecting every other Deployment field.',
      },
      {
        title: 'Argo CD CLI diff preview & wave-aware rollout check',
        lang: 'bash',
        code: `# Inspect manifest diff before syncing production changes
argocd app diff orders-api-prod --local ./apps/orders-api/overlays/prod
argocd app wait orders-api-prod --health --sync --timeout 180`,
        note: 'Previewing `argocd app diff` in PR checks catches unintended deletions before merge.',
      },
    ],
    productionChecklist: [
      'Separate CI image-build repos from GitOps config repos and promote immutable image digests only.',
      'Add `Prune=false` sync annotations to stateful PVCs/namespaces and restrict blast radius via `AppProject` RBAC.',
      'Integrate External Secrets Operator or Sealed Secrets so zero plaintext credentials live in Git.',
    ],
    relatedExtra: [
      { toId: 'devops', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'pairs_with' },
    ],
    icon: 'GitBranch',
  },
  cloudflare: {
    lexiconName: 'Cloudflare Edge Platform',
    aliasesExtra: ['Cloudflare Workers', 'WAF & CDN', 'KV / R2 / Durable Objects'],
    whenToUseExtra: [
      'Terminating TLS, DDoS protection, rate limiting, and CDN caching globally at the edge before origin servers are touched.',
      'Running low-latency edge logic (redirects, JWT header verification, A/B routing, S3-compatible R2 egress-free storage) in V8 isolates.',
    ],
    whenNotExtra: [
      'Long-running heavy CPU ML inference, raw TCP databases, or tight origin PostgreSQL loops (edge-to-DB round trips ruin latency).',
      'Caching HTML or JSON containing user cookies without explicit `Vary` / `Cache-Control: private` discipline.',
    ],
    pitfallsExtra: [
      {
        title: 'Accidental public caching of authenticated responses',
        detail: 'Overriding Cache Rules to "Cache Everything" on routes returning `Set-Cookie` or personalized JSON leaks private user data. Fix: Require explicit `Cache-Control: private, no-store` on all authenticated/session endpoints and scope CDN rules strictly to immutable static/public paths.',
      },
      {
        title: 'Using Workers KV when strong consistency is required',
        detail: 'KV is globally eventually consistent (~60s propagation), breaking distributed locks, counters, or immediate session revocations. Fix: Use Durable Objects for single-writer strong consistency or origin Postgres/Redis for transactional state.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Origin locked behind Authenticated Origin Pulls / Tunnel / Allowlist',
        detail: 'Verify attackers cannot bypass Cloudflare WAF/rate-limiting by hitting the raw origin IP directly.',
      },
      {
        point: 'Immutable cache busting vs clean `Cache-Control` headers',
        detail: 'Check hashed assets use `public, max-age=31536000, immutable` while HTML/API metadata stays `no-cache` or short `s-maxage`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'KV vs DO', meaning: 'KV = eventually consistent global reads; Durable Objects = strong single-threaded state' },
      { term: 'Private Safety', meaning: 'Authenticated/cookie APIs must send `Cache-Control: private, no-store`' },
      { term: 'Immutable Asset', meaning: '`Cache-Control: public, max-age=31536000, immutable` for hashed bundles' },
      { term: 'Origin Lock', meaning: 'Block direct origin IP bypass via Tunnel or Authenticated Origin Pulls (mTLS)' },
    ],
    usageExamplesExtra: [
      {
        title: 'Edge Worker verifying Origin/Cache headers before routing to upstream',
        lang: 'typescript',
        code: `export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const originRes = await fetch(request);
      const headers = new Headers(originRes.headers);
      headers.set('Cache-Control', 'private, no-store');
      headers.set('X-Edge-Worker', 'api-passthrough');
      return new Response(originRes.body, { status: originRes.status, headers });
    }
    return env.ASSETS.fetch(request);
  },
};`,
        note: 'Enforcing `private, no-store` centrally on `/api/*` at the edge eliminates accidental shared caching of user data.',
      },
      {
        title: 'R2 pre-signed or Worker-streamed object delivery with ETag',
        lang: 'typescript',
        code: `export async function serveAsset(bucket: R2Bucket, key: string, ifNoneMatch: string | null): Promise<Response> {
  const obj = await bucket.get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  if (ifNoneMatch === obj.httpEtag) return new Response(null, { status: 304 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('ETag', obj.httpEtag);
  headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
  return new Response(obj.body, { headers });
}`,
        note: 'Supporting `If-None-Match` conditional 304 saves bandwidth for both clients and edge POPs.',
      },
    ],
    productionChecklist: [
      'Ensure direct origin IPs reject non-Cloudflare traffic via Cloudflare Tunnel, IP allowlists, or Authenticated Origin Pulls.',
      'Audit all Cache Rules and `Vary` headers to confirm private/authenticated responses never enter shared edge cache.',
      'Enable WAF managed rules, rate-limiting on login/expensive routes, and Workers error/tail logging.',
    ],
    relatedExtra: [
      { toId: 'http-networking', kind: 'pairs_with' },
      { toId: 'rate-limiting', kind: 'pairs_with' },
      { toId: 'tls-pki', kind: 'pairs_with' },
    ],
    icon: 'Cloud',
  },
  supabase: {
    lexiconName: 'Supabase',
    aliasesExtra: ['Supabase Postgres', 'Supabase Auth', 'Row Level Security (RLS)'],
    whenToUseExtra: [
      'Shipping full PostgreSQL databases paired with managed Auth, Storage, Realtime subscriptions, and `pgvector` rapidly with open SQL ownership.',
      'Leveraging PostgreSQL Row Level Security (RLS) when client SDKs query PostgREST endpoints directly.',
    ],
    whenNotExtra: [
      'Assuming Row Level Security is optional on tables exposed in the `public` schema—PostgREST exposes every non-RLS table automatically.',
      'Exposing `SUPABASE_SERVICE_ROLE_KEY` in client apps, Edge browser bundles, or mobile binaries.',
    ],
    pitfallsExtra: [
      {
        title: 'Leaving RLS disabled on `public` schema tables',
        detail: 'With the public `anon` key shipped in frontend code, any `public.*` table lacking `ENABLE ROW LEVEL SECURITY` is readable/writable by anyone. Fix: Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on every exposed table and write explicit least-privilege policies + indexes on policy columns.',
      },
      {
        title: 'Unindexed RLS predicates causing full sequential table scans',
        detail: 'Policies checking `auth.uid() = owner_id` or `tenant_id IN (...)` run per row unless indexed and wrapped cleanly (`(SELECT auth.uid())`). Fix: Create B-tree indexes on all columns referenced inside RLS policies and wrap `auth.uid()` inside `(SELECT auth.uid())` for initPlan caching.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Zero `service_role` keys in client/mobile source code',
        detail: 'Verify `service_role` lives strictly in trusted backend servers or Edge Functions, never `NEXT_PUBLIC_*` / `VITE_*` / Expo env.',
      },
      {
        point: 'Separate schemas (`private`) for internal helper tables',
        detail: 'Check that admin/job tables not meant for REST exposure live in a non-exposed schema rather than `public`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'RLS Rule', meaning: '`ENABLE ROW LEVEL SECURITY` on EVERY table in `public` before launch' },
      { term: 'InitPlan Speed', meaning: 'Use `(SELECT auth.uid()) = user_id` in policies so Postgres evaluates once/query' },
      { term: 'Key Split', meaning: '`anon` key = public browser key; `service_role` bypasses RLS (server only!)' },
      { term: 'Connection Pool', meaning: 'Serverless workers connect via Supavisor transaction pooler (:6543)' },
    ],
    usageExamplesExtra: [
      {
        title: 'High-performance Row Level Security policy with B-tree index',
        lang: 'sql',
        code: `ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_notes_owner_id ON public.notes (owner_id);

CREATE POLICY "notes_owner_all"
  ON public.notes
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);`,
        note: 'Wrapping `auth.uid()` in `(SELECT auth.uid())` turns per-row function evaluation into a single cached initPlan lookup.',
      },
      {
        title: 'Calling Supabase server RPC cleanly with anon + user JWT',
        lang: 'typescript',
        code: `import { createClient } from '@supabase/supabase-js';

export function createUserScopedClient(userJwt: string) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: \`Bearer \${userJwt}\` } },
    auth: { persistSession: false },
  });
}`,
        note: 'Passing the user JWT on the `anon` client preserves full Postgres RLS enforcement even inside SSR routes.',
      },
    ],
    productionChecklist: [
      'Verify via Postgres catalog check that zero tables in exposed schemas (`public`) lack `relrowsecurity = true`.',
      'Audit frontend bundles and mobile APKs to confirm `service_role` secrets are absent.',
      'Route serverless workloads through Supavisor pooling and index every column referenced in RLS policies.',
    ],
    relatedExtra: [
      { toId: 'prisma', kind: 'pairs_with' },
      { toId: 'cdc', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  jwt: {
    lexiconName: 'JSON Web Tokens (JWT)',
    aliasesExtra: ['JWS', 'JWK / JWKS', 'Access Token'],
    whenToUseExtra: [
      'Short-lived stateless capability tokens (5–15 min) verified across microservices cleanly via asymmetric public keys (`RS256` / `EdDSA` + JWKS).',
      'Standard OpenID Connect `id_token` identity assertions and OAuth 2.0 service-to-service bearer tokens.',
    ],
    whenNotExtra: [
      'Putting sensitive PII, secrets, or role permissions without server verification into a base64url-encoded payload (JWTs are signed, NOT encrypted unless JWE!).',
      'Issuing long-lived multi-week JWT sessions that cannot be revoked immediately upon password reset or breach.',
    ],
    pitfallsExtra: [
      {
        title: 'Accepting unpinned `alg` headers (`none` or `RS256`->`HS256` confusion)',
        detail: 'Trusting the token header’s `alg` field lets attackers pass unsigned tokens or sign HMAC tokens with your public RSA key. Fix: Explicitly pin expected algorithms (`algorithms: ["EdDSA"]` or `["RS256"]`), `iss`, and `aud` in verifier config.',
      },
      {
        title: 'Storing bearer JWTs in `localStorage` exposed to XSS',
        detail: 'Any injected third-party script can read `localStorage` and steal the token across sessions. Fix: Keep session/refresh credentials in `HttpOnly; Secure; SameSite=Lax` cookies or BFF backends.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Strict `iss`, `aud`, `exp`, and `nbf` verification',
        detail: 'Check that tokens issued for Service A cannot be replayed against Service B due to missing `aud` validation.',
      },
      {
        point: 'JWKS key rotation support via `kid` lookup + caching',
        detail: 'Ensure key verifiers cache JWKS respectfully and refresh automatically when an unseen valid `kid` arrives during rotation.',
      },
    ],
    cheatSheetExtra: [
      { term: '3 Parts', meaning: '`header.payload.signature` — Base64URL encoded, readable by anyone!' },
      { term: 'Pin Checks', meaning: 'Always enforce `algorithms`, `iss`, `aud`, and `exp` on every verify call' },
      { term: 'Expiry Rule', meaning: 'Short access JWT (5–15m) + rotatable server-revocable refresh token' },
      { term: 'Storage', meaning: '`HttpOnly` cookies beat `localStorage` against XSS exfiltration' },
    ],
    usageExamplesExtra: [
      {
        title: 'Strict asymmetric JWT verification with JWKS (`jose`)',
        lang: 'typescript',
        code: `import { createRemoteJWKSet, jwtVerify } from 'jose';

const JWKS = createRemoteJWKSet(new URL('https://auth.example.com/.well-known/jwks.json'));

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, JWKS, {
    algorithms: ['EdDSA', 'RS256'],
    issuer: 'https://auth.example.com',
    audience: 'api://orders',
    clockTolerance: '5s',
  });
  if (!payload.sub) throw new Error('Missing subject');
  return payload;
}`,
        note: 'Allowing only asymmetric algorithms plus exact `issuer` and `audience` defeats algorithm-confusion and cross-service replay attacks.',
      },
      {
        title: 'Signing short-lived service-to-service EdDSA JWT in Go (`golang-jwt/v5`)',
        lang: 'go',
        code: `now := time.Now().UTC()
claims := jwt.RegisteredClaims{
    Issuer:    "orders-service",
    Subject:   svcAccountID,
    Audience:  jwt.ClaimStrings{"api://billing"},
    IssuedAt:  jwt.NewNumericDate(now),
    ExpiresAt: jwt.NewNumericDate(now.Add(5 * time.Minute)),
    ID:        uuid.NewString(),
}
token := jwt.NewWithClaims(jwt.SigningMethodEdDSA, claims)
token.Header["kid"] = currentKeyID
signed, err := token.SignedString(edPrivateKey)`,
        note: 'Setting `kid`, short `exp` (5m), and unique `jti` supports graceful key rotation and replay auditing.',
      },
    ],
    productionChecklist: [
      'Pin explicit verification `algorithms`, `iss`, `aud`, and `exp` with tight clock skew bounds (`<= 30s`).',
      'Keep access JWT TTLs short (<= 15m) and store browser tokens in `HttpOnly; Secure; SameSite=Lax` cookies.',
      'Include `kid` headers backed by rolling JWKS rotation so signing keys can rotate cleanly without downtime.',
    ],
    relatedExtra: [
      { toId: 'web-security', kind: 'pairs_with' },
      { toId: 'tls-pki', kind: 'pairs_with' },
    ],
    icon: 'Shield',
  },
  'event-driven': {
    lexiconName: 'Event-Driven Architecture',
    aliasesExtra: ['EDA', 'Transactional Outbox', 'Idempotent Consumer'],
    whenToUseExtra: [
      'Decoupling cross-domain side effects (emails, search indexing, analytics projections, billing triggers) from user-facing request latency.',
      'Rebuilding derived projections, fan-out notifications, and audit logs asynchronously with resilient replay.',
    ],
    whenNotExtra: [
      'Workflows requiring instant read-your-own-writes consistency across services where synchronous RPC is simpler and faster.',
      'Publishing domain events from application code directly after DB commit without an outbox—dual-writes lose events on crash.',
    ],
    pitfallsExtra: [
      {
        title: 'Dual-write bug between DB commit and broker publish',
        detail: 'Committing Postgres and then calling Kafka/SQS crashes occasionally mid-flight, silently losing events forever. Fix: Write the domain state and an `outbox_events` row in the SAME local DB transaction, then relay via CDC or poller.',
      },
      {
        title: 'Non-idempotent consumers duplicating side effects on retry',
        detail: 'All real brokers deliver at-least-once; naive handlers charge cards or send notifications twice during rebalances. Fix: Include immutable `event_id` + monotonically increasing `version`, deduplicate via unique DB ledger/inbox keys, and route poison pills to a DLQ.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Backward-compatible versioned event contracts',
        detail: 'Verify consumers tolerate additive optional fields and schema changes obey forward/backward compatibility rules.',
      },
      {
        point: 'Dead-letter queue (DLQ) alerting and replay runbook',
        detail: 'Ensure poisoned messages move out of blocking retry loops after bounded attempts and can be inspected & replayed.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Dual-Write Fix', meaning: 'Transactional Outbox (`state` + `outbox` in same DB tx) + CDC/Relay' },
      { term: 'Delivery Mode', meaning: 'At-least-once delivery + idempotent consumer (`processed_events` PK)' },
      { term: 'Ordering Scope', meaning: 'Partition key = aggregate ID (`order_id`) when order matters' },
      { term: 'Poison Pill', meaning: 'Bounded retries with jitter -> DLQ -> alert & replay tool' },
    ],
    usageExamplesExtra: [
      {
        title: 'Transactional Outbox insert + idempotent inbox consumer in SQL',
        lang: 'sql',
        code: `-- Producer: state mutation and outbox commit atomically
BEGIN;
INSERT INTO orders (id, status, total_cents) VALUES ($1, 'confirmed', $2);
INSERT INTO outbox_events (event_id, aggregate_id, event_type, payload)
VALUES (gen_random_uuid(), $1, 'order.confirmed.v1', $3::jsonb);
COMMIT;

-- Consumer: deduplicate via processed_events primary key before applying side effects
BEGIN;
INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING;
-- Application checks rowCount === 1 before charging/sending notification
COMMIT;`,
        note: 'Combining Transactional Outbox on writes with an Inbox table on reads eliminates dual-write losses and duplicate side effects.',
      },
      {
        title: 'Envelope schema enforcing event metadata for tracing and replay',
        lang: 'typescript',
        code: `export interface EventEnvelope<T> {
  readonly eventId: string;
  readonly eventType: string;
  readonly schemaVersion: 1;
  readonly aggregateId: string;
  readonly occurredAt: string;
  readonly traceparent?: string;
  readonly payload: T;
}`,
        note: 'Including `eventId`, `aggregateId`, `schemaVersion`, and `traceparent` makes debugging and replay straightforward.',
      },
    ],
    productionChecklist: [
      'Eliminate DB-plus-broker dual-writes using the Transactional Outbox or WAL CDC.',
      'Enforce consumer idempotency keyed by unique `eventId` and protect downstream callers with bounded retries + DLQ.',
      'Propagate `traceparent` inside event headers so distributed traces bridge async broker hops.',
    ],
    relatedExtra: [
      { toId: 'cdc', kind: 'pairs_with' },
      { toId: 'temporal', kind: 'pairs_with' },
    ],
    icon: 'Zap',
  },
  'distributed-systems': {
    lexiconName: 'Distributed Systems',
    aliasesExtra: ['CAP / PACELC', 'Consensus & Quorums', 'Partial Failure'],
    whenToUseExtra: [
      'Designing multi-node data stores, replication topologies, leases, and cross-service workflows resilient to network partitions, clock skew, and gray failures.',
      'Reasoning rigorously about consistency trade-offs (linearizability vs bounded staleness), quorum math, and tail-latency amplification.',
    ],
    whenNotExtra: [
      'Sharding prematurely when vertical scaling + read replicas + clean PostgreSQL indexing handle 10x current traffic without distributed complexity.',
      'Using local monotonic assumptions (`time.Now()`) across hosts for ordering—wall clocks jump backward and drift under NTP/VM pauses.',
    ],
    pitfallsExtra: [
      {
        title: 'Using client wall clocks for last-write-wins conflict resolution',
        detail: 'Clock skew of even milliseconds across nodes silently drops newer writes when servers trust client timestamps. Fix: Use monotonic server-assigned sequence numbers, Lamport/HLC timestamps, fencing tokens, or single-leader/Raft consensus.',
      },
      {
        title: 'Retry storms amplifying partial brownouts into total outages',
        detail: 'Unbounded synchronized retries multiply request volume 5–10x exactly when a dependency is slow. Fix: Use full-jitter exponential backoff, per-client retry budgets (`<= 10%` overhead), hedged request limits, and circuit breakers.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Fencing tokens guard distributed leases after GC/network pauses',
        detail: 'Confirm lock holders carry monotonic epoch/fencing tokens validated by downstream storage servers on write.',
      },
      {
        point: 'Idempotency keys and deadlines propagate end-to-end',
        detail: 'Verify RPC chains honor remaining deadline budgets instead of retrying work whose caller already timed out.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Quorum Math', meaning: '`W + R > N` ensures read quorum overlaps latest write quorum' },
      { term: 'PACELC', meaning: 'Even without Partitions (`E`), trade off Latency (`L`) vs Consistency (`C`)' },
      { term: 'Lease Safety', meaning: 'Pair leases with monotonic fencing tokens verified by storage' },
      { term: 'Outage Guard', meaning: 'Propagate deadlines + cap retries via exponential full jitter + budget' },
    ],
    usageExamplesExtra: [
      {
        title: 'Full-jitter exponential backoff preventing synchronized retry waves',
        lang: 'go',
        code: `func BackoffWithFullJitter(attempt int, base, capDelay time.Duration) time.Duration {
    exp := float64(base) * math.Pow(2, float64(attempt))
    maxDelay := math.Min(exp, float64(capDelay))
    return time.Duration(rand.Float64() * maxDelay)
}`,
        note: 'Spreading retries uniformly across `[0, min(cap, base * 2^attempt)]` breaks thundering-herd spikes.',
      },
      {
        title: 'Server-side fencing token check defeating zombie lock holders',
        lang: 'sql',
        code: `-- Storage update succeeds ONLY if incoming monotonic fencing token exceeds last seen token
UPDATE shared_resources
SET state = $2, last_fence_token = $3
WHERE resource_id = $1 AND last_fence_token < $3;`,
        note: 'If a paused lock holder wakes up late with a stale token, the storage engine rejects its write safely.',
      },
    ],
    productionChecklist: [
      'Propagate explicit timeouts/deadlines down every RPC hop and cap retry budgets to stop cascading brownouts.',
      'Validate monotonic fencing tokens on distributed lock targets instead of trusting lease timeouts alone.',
      'Test network partition, packet drop, and leader failover scenarios regularly via chaos drills or deterministic simulation.',
    ],
    relatedExtra: [
      { toId: 'consensus-raft', kind: 'pairs_with' },
      { toId: 'load-balancing', kind: 'pairs_with' },
      { toId: 'rate-limiting', kind: 'pairs_with' },
    ],
    icon: 'Network',
  },
  'zero-trust': {
    lexiconName: 'Zero-Trust Security',
    aliasesExtra: ['Zero Trust Architecture', 'BeyondCorp', 'mTLS & Least Privilege'],
    whenToUseExtra: [
      'Protecting internal microservices, admin consoles, databases, and cloud workloads under the assumption that no network segment is inherently trusted.',
      'Combining cryptographic workload identity (mTLS/SPIFFE), short-lived credentials, continuous device/user context evaluation, and per-request authorization.',
    ],
    whenNotExtra: [
      'Relying solely on VPN perimeter firewalls ("inside the VPC is trusted") with flat East-West access and static long-lived secrets.',
      'Layering mTLS transport identity without still enforcing user/tenant authorization inside each API handler.',
    ],
    pitfallsExtra: [
      {
        title: 'Network-level allowlisting confused with authorization',
        detail: 'Checking `if req.Header.Get("X-Internal") == "true"` or trusting internal subnet IPs lets one compromised pod impersonate any user. Fix: Require cryptographically verified service identity (mTLS / OIDC workload JWT) PLUS explicit per-request tenant/RBAC checks.',
      },
      {
        title: 'Long-lived static API keys shared across staging and production',
        detail: 'A leaked static credential remains exploitable for months and blurs audit attribution. Fix: Issue short-lived workload tokens (OIDC federation, Vault dynamic DB creds) scoped strictly per service and environment.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Every hop verifies both caller service identity and end-user claims',
        detail: 'Confirm backend services do not blindly trust spoofable `X-User-Id` headers without gateway mTLS or signed assertion verification.',
      },
      {
        point: 'Default-deny egress and network policies restrict lateral movement',
        detail: 'Verify namespaces/VPCs restrict Pod-to-Pod and egress traffic to explicit required destinations only.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Core Tenet', meaning: 'Never trust network location; authenticate & authorize every request' },
      { term: 'Service Identity', meaning: 'mTLS (SPIFFE/mesh) + OIDC workload identity instead of static keys' },
      { term: 'Credentials', meaning: 'Short-lived dynamic secrets + automated rotation, zero shared roots' },
      { term: 'Blast Radius', meaning: 'Default-deny Kubernetes NetworkPolicies / VPC Security Groups' },
    ],
    usageExamplesExtra: [
      {
        title: 'Default-deny Kubernetes NetworkPolicy permitting only explicit caller',
        lang: 'yaml',
        code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: billing-deny-except-api
  namespace: billing
spec:
  podSelector:
    matchLabels:
      app: billing-svc
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: api
          podSelector:
            matchLabels:
              app: api-gateway
      ports:
        - protocol: TCP
          port: 8443`,
        note: 'Blocking all unapproved East-West ingress/egress contains compromise even inside the same cluster.',
      },
      {
        title: 'Go mTLS client-certificate SPIFFE/SAN verification middleware',
        lang: 'go',
        code: `func RequirePeerSPIFFE(allowedURI string, next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if r.TLS == nil || len(r.TLS.VerifiedChains) == 0 {
            http.Error(w, "mTLS required", http.StatusUnauthorized)
            return
        }
        leaf := r.TLS.VerifiedChains[0][0]
        for _, uri := range leaf.URIs {
            if uri.String() == allowedURI {
                next.ServeHTTP(w, r)
                return
            }
        }
        http.Error(w, "forbidden workload identity", http.StatusForbidden)
    })
}`,
        note: 'Checking verified TLS peer SAN URIs prevents any unrelated workload with a cluster-signed cert from calling sensitive endpoints.',
      },
    ],
    productionChecklist: [
      'Eliminate implicit IP-trust zones by requiring mTLS or cryptographically signed workload identities on East-West RPCs.',
      'Replace static secrets with OIDC workload federation and short-lived dynamic database credentials.',
      'Enforce default-deny NetworkPolicies/security groups and verify every request still authorizes user/tenant claims.',
    ],
    relatedExtra: [
      { toId: 'tls-pki', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'pairs_with' },
      { toId: 'web-security', kind: 'pairs_with' },
    ],
    icon: 'ShieldCheck',
  },
};
