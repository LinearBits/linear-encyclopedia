import type { SkillEnrichmentPatch } from './types.js';

export const DEVOPS_CONCEPT_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  kubernetes: {
    aliasesExtra: ['k8s', 'kubectl', 'pods'],
    whenNotExtra: [
      'Small teams shipping 1–3 web services where Kubernetes YAML and cluster upgrades steal time from product engineering.',
    ],
    pitfallsExtra: [
      {
        title: 'Coupling liveness probes to downstream databases or cascading restarts',
        detail:
          'When a DB hiccup makes `/healthz` fail, kubelet kills every pod simultaneously; reserve liveness for unrecoverable process deadlocks and readiness for dependency gating.',
      },
    ],
    cheatSheetExtra: [
      { term: 'PodDisruptionBudget', meaning: 'Guarantees minimum available replicas during voluntary node drains/upgrades.' },
      { term: 'Startup Probe', meaning: 'Protects slow-booting JVM/ML pods from premature liveness kills.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Separate readiness, liveness, and explicit resource bounds',
        lang: 'yaml',
        code: 'readinessProbe:\n  httpGet: { path: /readyz, port: 8080 }\n  periodSeconds: 5\nlivenessProbe:\n  httpGet: { path: /healthz, port: 8080 }\n  initialDelaySeconds: 15\nresources:\n  requests: { cpu: "250m", memory: "256Mi" }\n  limits: { memory: "512Mi" }',
        note: 'Prevents premature traffic routing and protects nodes from noisy-neighbor OOM crashes.',
      },
    ],
    productionChecklist: [
      'Separate readiness probes (traffic gating) from liveness probes (container restart) to avoid cascading restarts.',
      'Set explicit memory requests and limits so OOMKills and scheduler bin-packing remain predictable.',
      'Use PodDisruptionBudgets and topology spread constraints to survive node drains without downtime.',
    ],
    relatedExtra: [
      { toId: 'helm', kind: 'pairs_with' },
      { toId: 'argocd', kind: 'pairs_with' },
      { toId: 'load-balancing', kind: 'pairs_with' },
    ],
  },
  docker: {
    aliasesExtra: ['dockerfile', 'oci', 'docker compose'],
    whenNotExtra: [
      'Untrusted multi-tenant code execution without a hardened microVM sandbox (Docker shares the host kernel—use Firecracker/gVisor).',
    ],
    pitfallsExtra: [
      {
        title: 'No `.dockerignore` copying `.git`, `node_modules`, and `.env` into build context',
        detail:
          'Bloats build context uploads and risks baking local credentials into image layers; lock down `.dockerignore` and run as non-root `USER`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'COPY --from=builder', meaning: 'Transfers compiled binary/dist artifacts into a distroless/alpine runtime.' },
      { term: 'USER nonroot', meaning: 'Drops container root privileges to limit container breakout blast radius.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Multi-stage non-root Go build',
        lang: 'dockerfile',
        code: 'FROM golang:1.24-alpine AS builder\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /out/server ./cmd/server\n\nFROM gcr.io/distroless/static:nonroot\nCOPY --from=builder /out/server /server\nUSER nonroot:nonroot\nENTRYPOINT ["/server"]',
        note: 'Produces a tiny ~15 MB immutable non-root runtime image with zero shell or compiler tools.',
      },
    ],
    productionChecklist: [
      'Use multi-stage builds and `.dockerignore` so source toolchains, `.git`, and `.env` never ship.',
      'Run processes as a non-root `USER` and keep secrets out of `ARG`/`ENV` Dockerfile directives.',
      'Pin base images by major/minor tag or SHA256 digest and scan layers for CVEs in CI.',
    ],
    relatedExtra: [
      { toId: 'github-actions', kind: 'pairs_with' },
      { toId: 'bash', kind: 'related' },
    ],
  },
  terraform: {
    aliasesExtra: ['opentofu', 'tfstate', 'hcl'],
    whenNotExtra: [
      'Application-level Kubernetes releases or runtime feature configuration better handled by Argo CD or Helm.',
    ],
    pitfallsExtra: [
      {
        title: 'Blindly applying destructive plan diffs (`-/+ replace`) on stateful databases',
        detail:
          'Changing immutable RDS/disk attributes triggers destroy-and-recreate unless guarded with `lifecycle { prevent_destroy = true }`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'prevent_destroy = true', meaning: 'Lifecycle safety block failing plans that attempt to destroy critical stateful resources.' },
      { term: 'terraform import', meaning: 'Adopts an existing cloud resource into state without recreating it.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Remote encrypted state backend + destroy protection',
        lang: 'hcl',
        code: 'terraform {\n  backend "s3" {\n    bucket       = "acme-tf-state"\n    key          = "prod/network.tfstate"\n    region       = "us-east-1"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\n\nresource "aws_db_instance" "primary" {\n  lifecycle { prevent_destroy = true }\n}',
        note: 'Locks concurrent state edits, encrypts sensitive state, and blocks accidental database deletion.',
      },
    ],
    productionChecklist: [
      'Store state in an encrypted, versioned, locked remote backend—never commit `terraform.tfstate` to Git.',
      'Protect production databases, KMS keys, and buckets with `lifecycle { prevent_destroy = true }`.',
      'Review `terraform plan` output in PRs before applying and split blast-radius stacks by environment.',
    ],
    relatedExtra: [
      { toId: 'devops', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'related' },
    ],
  },
  'ci-cd': {
    whenNotExtra: [
      'Shipping untested database drops or schema locks directly without migration dry-runs and staging verification.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `latest` mutable tags instead of immutable commit-SHA artifacts',
        detail:
          'Tagging builds `:latest` makes rollback unpredictable and prevents knowing what code is running across pods.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Immutable Artifact', meaning: 'Built once from a commit SHA and promoted identically through staging and prod.' },
      { term: 'Blue-Green / Canary', meaning: 'Progressive traffic shift validating metrics before 100% rollout.' },
    ],
    docsUrl: 'https://martinfowler.com/articles/continuousIntegration.html',
    usageExamplesExtra: [
      {
        title: 'Multi-gate GitHub Actions CI + OIDC release pipeline',
        lang: 'yaml',
        code: 'jobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm run typecheck && npm test\n  deploy:\n    needs: verify\n    if: github.ref == \'refs/heads/main\'\n    steps:\n      - run: ./scripts/deploy.sh "${{ github.sha }}"',
        note: 'Blocks deploys unless tests and typechecks pass, then ships the exact immutable commit SHA.',
      },
      {
        title: 'Post-deploy automated smoke verification step',
        lang: 'bash',
        code: 'set -euo pipefail\ncurl --fail --retry 5 --retry-delay 3 https://staging.example.com/healthz\ncurl --fail https://staging.example.com/readyz',
        note: 'Validates live health & readiness immediately after rollout before promoting to production.',
      },
    ],
    productionChecklist: [
      'Build and sign immutable artifacts once per commit SHA and promote the exact artifact across environments.',
      'Gate merges on fast deterministic tests, typechecks, and security/dependency scans.',
      'Automate staging smoke checks and maintain tested one-command rollback or roll-forward runbooks.',
    ],
    relatedExtra: [
      { toId: 'github-actions', kind: 'pairs_with' },
      { toId: 'jenkins', kind: 'alternative' },
      { toId: 'argocd', kind: 'pairs_with' },
      { toId: 'devops', kind: 'related' },
    ],
  },
  git: {
    aliasesExtra: ['git cli', 'version control', 'rebase'],
    whenNotExtra: [
      'Versioning multi-gigabyte ML model checkpoints or raw video assets directly without Git LFS or object storage.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `git push --force` instead of `--force-with-lease` on rebased PR branches',
        detail:
          'Blind `--force` clobbers teammate commits pushed since your last fetch; `--force-with-lease` fails safely if upstream moved.',
      },
    ],
    cheatSheetExtra: [
      { term: 'git revert <sha>', meaning: 'Appends a safe inverse commit preserving public shared history.' },
      { term: 'git bisect', meaning: 'O(log N) binary search across commits to locate the exact regression commit.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Safe history inspection and automated bisect',
        lang: 'bash',
        code: 'git bisect start HEAD v1.4.0\ngit bisect run npm test -- src/cache.test.ts\n# Leave the bisect first, then undo the commit it found without rewriting shared history:\nbad=$(git rev-parse refs/bisect/bad)\ngit bisect reset\ngit revert --no-edit "$bad"',
        note: 'Locates regressions in logarithmic commits and reverts without rewriting shared branch history.',
      },
    ],
    productionChecklist: [
      'Protect `main` / release branches against force-pushes and require passing CI checks before merge.',
      'Use `git revert` (never `reset --hard` + force-push) to undo commits already shared with others.',
      'Configure `.gitignore` and secret-scanning hooks so credentials and local artifacts stay out of history.',
    ],
    relatedExtra: [
      { toId: 'github-actions', kind: 'pairs_with' },
      { toId: 'jira', kind: 'pairs_with' },
      { toId: 'bash', kind: 'pairs_with' },
    ],
  },
  linux: {
    whenNotExtra: [
      'Writing platform-specific bash assumptions inside cross-platform developer tooling without testing Linux vs macOS GNU/BSD flags.',
    ],
    pitfallsExtra: [
      {
        title: 'Running out of open file descriptors (`ulimit -n`) or ephemeral ports under high socket load',
        detail:
          'Default `nofile` limits (1024) break high-concurrency proxies and DBs; raise systemd `LimitNOFILE` and tune socket reuse cleanly.',
      },
    ],
    cheatSheetExtra: [
      { term: 'ps / top / vmstat / iostat', meaning: 'Isolates CPU vs RAM swap vs disk I/O bottlenecks quickly.' },
      { term: 'journalctl -u svc -f', meaning: 'Streams systemd unit stdout/stderr logs in real time.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Triage CPU, memory, disk, and file-descriptor pressure fast',
        lang: 'bash',
        code: 'uptime                # load average vs core count\nfree -h               # available RAM & swap pressure\ndf -h && df -i        # disk space AND inode exhaustion\ndmesg -T | grep -i oom # confirm OOM killer events',
        note: 'Separates CPU saturation, memory/OOM kills, and full disks/inodes in 10 seconds.',
      },
    ],
    productionChecklist: [
      'Raise process `LimitNOFILE` and verify kernel socket/backlog tuning on high-connection servers.',
      'Handle `SIGTERM` gracefully in services and never rely on `SIGKILL` for normal shutdowns.',
      'Alert on both disk byte capacity and inode exhaustion, plus host OOM-killer events.',
    ],
    relatedExtra: [
      { toId: 'bash', kind: 'pairs_with' },
      { toId: 'c', kind: 'related' },
    ],
  },
  nginx: {
    whenNotExtra: [
      'Complex gRPC/Envoy L7 retries, dynamic xDS service meshes, or programmable edge JS middleware (use Envoy or Cloudflare Workers).',
    ],
    pitfallsExtra: [
      {
        title: 'Missing `proxy_http_version 1.1` and Upgrade headers breaking WebSockets/SSE',
        detail:
          'Nginx defaults to HTTP/1.0 upstream proxying, stripping keep-alive pooling and breaking WebSocket handshakes.',
      },
    ],
    cheatSheetExtra: [
      { term: 'proxy_read_timeout', meaning: 'Caps how long Nginx waits for an upstream response chunk.' },
      { term: 'nginx -t && nginx -s reload', meaning: 'Validates syntax and hot-reloads config with zero dropped connections.' },
    ],
    usageExamplesExtra: [
      {
        title: 'WebSocket & SSE-safe HTTP/1.1 proxy block',
        lang: 'nginx',
        code: 'location /ws/ {\n  proxy_pass http://app_pool;\n  proxy_http_version 1.1;\n  proxy_set_header Upgrade $http_upgrade;\n  proxy_set_header Connection "upgrade";\n  proxy_read_timeout 3600s;\n  proxy_buffering off;\n}',
        note: 'Enables HTTP/1.1 upgrade framing and disables response buffering for real-time streams.',
      },
    ],
    productionChecklist: [
      'Always validate edits with `nginx -t` before running `nginx -s reload`.',
      'Trust `X-Forwarded-For` / `X-Real-IP` only from verified upstream CDN/LB CIDRs (`set_real_ip_from`).',
      'Set `client_max_body_size` and proxy read/connect timeouts explicitly per route tier.',
    ],
    relatedExtra: [
      { toId: 'load-balancing', kind: 'pairs_with' },
      { toId: 'tls-pki', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'pairs_with' },
    ],
  },
  ansible: {
    aliasesExtra: ['ansible playbook', 'iac'],
    whenNotExtra: [
      'Ephemeral immutable container fleets running in Kubernetes/ECS where rebuilding container images replaces in-place patching.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `shell:` or `command:` modules without `creates:` / `changed_when:`',
        detail:
          'Raw shell steps defeat idempotency checks and silently mutate live servers on every playbook re-run.',
      },
    ],
    cheatSheetExtra: [
      { term: '--check --diff', meaning: 'Dry-run mode previewing file and state changes before mutating hosts.' },
      { term: 'ansible-vault', meaning: 'Encrypts sensitive inventory variables cleanly inside Git repositories.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Idempotent config update triggering zero-downtime handler',
        lang: 'yaml',
        code: '- name: Deploy nginx site config\n  ansible.builtin.template:\n    src: api.conf.j2\n    dest: /etc/nginx/conf.d/api.conf\n    validate: "nginx -t -c /etc/nginx/nginx.conf"\n  notify: Reload nginx',
        note: 'Validates rendered syntax before replacing the live config and reloads only when bytes change.',
      },
    ],
    productionChecklist: [
      'Test playbooks twice in staging to prove true idempotency (`changed=0` on the second pass).',
      'Encrypt all credentials in `ansible-vault` or fetch dynamically from KMS/Vault at run time.',
      'Use `serial:` rolling batches and `validate:` hooks when rolling config changes across live fleets.',
    ],
    relatedExtra: [
      { toId: 'bash', kind: 'pairs_with' },
      { toId: 'devops', kind: 'related' },
    ],
  },
  prometheus: {
    categoryIdsExtra: ['observability'],
    aliasesExtra: ['promql', 'alertmanager'],
    whenNotExtra: [
      'Storing raw per-request user traces, stack traces, or multi-megabyte JSON logs (use OpenTelemetry + trace/log stores).',
    ],
    pitfallsExtra: [
      {
        title: 'Using `irate()` on sparse scrape intervals or averaging pre-computed quantiles across pods',
        detail:
          'Never average p95 gauges across instances; export histogram buckets and compute `histogram_quantile()` over `sum(rate(...))`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'histogram_quantile(0.99, ...)', meaning: 'Aggregates bucket rates cleanly across pods to compute true fleet tail latency.' },
      { term: 'increase() / rate()', meaning: 'Handles counter resets on pod restarts automatically over `[window]`.' },
    ],
    usageExamplesExtra: [
      {
        title: '5xx error-ratio burn query over 5-minute window',
        lang: 'promql',
        code: 'sum(rate(http_requests_total{status=~"5.."}[5m]))\n/\nsum(rate(http_requests_total[5m]))',
        note: 'Divides fleet 5xx rate by total request rate to drive accurate SLO burn alerts.',
      },
    ],
    productionChecklist: [
      'Never include unbounded values (`user_id`, `request_id`, full URL path) in Prometheus metric labels.',
      'Use Histograms (or Native Histograms) so percentiles aggregate validly across multiple pods.',
      'Route pages via Alertmanager multi-window SLO burn alerts rather than noisy instant spikes.',
    ],
    relatedExtra: [
      { toId: 'sre', kind: 'pairs_with' },
      { toId: 'opentelemetry', kind: 'pairs_with' },
      { toId: 'datadog', kind: 'alternative' },
    ],
  },
  grafana: {
    categoryIdsExtra: ['observability'],
    aliasesExtra: ['loki', 'tempo', 'mimir'],
    whenNotExtra: [
      'Complex ad-hoc relational BI joins over billing tables better handled in SQL notebooks or warehouse BI tools.',
    ],
    pitfallsExtra: [
      {
        title: 'Building click-ops dashboards only in the UI with no Git backup',
        detail:
          'Hand-edited dashboards drift and disappear on cluster rebuilds; version dashboards as JSON/Terraform/Grafonnet.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Exemplars', meaning: 'Clickable trace ID dots overlaid on latency graphs linking straight to slow traces.' },
      { term: '$__rate_interval', meaning: 'Grafana macro matching Prometheus scrape interval safely across zoom levels.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Fleet 5xx percentage alert rule expression',
        lang: 'promql',
        code: '100 * (\n  sum by (service) (rate(http_requests_total{status=~"5.."}[$__rate_interval]))\n  /\n  sum by (service) (rate(http_requests_total[$__rate_interval]))\n) > 1',
        note: 'Uses `$__rate_interval` so zoom changes never produce noisy empty rate windows.',
      },
    ],
    productionChecklist: [
      'Provision datasources and core SLO dashboards via IaC/Git provisioning rather than manual UI edits.',
      'Include runbook links and trace exemplars directly on high-severity dashboard panels.',
      'Ensure consistent units (ms vs s) and explicit `by (le)` clauses on histogram queries.',
    ],
    relatedExtra: [
      { toId: 'sre', kind: 'pairs_with' },
      { toId: 'opentelemetry', kind: 'pairs_with' },
      { toId: 'datadog', kind: 'alternative' },
    ],
  },
  rest: {
    whenNotExtra: [
      'High-frequency internal binary RPC streams or real-time full-duplex multiplayer updates where gRPC or WebSockets shine.',
    ],
    pitfallsExtra: [
      {
        title: 'Returning 200 OK with `{ ok: false }` or ignoring `Idempotency-Key` on retries',
        detail:
          'Breaking HTTP status semantics tricks caches and client retry logic; pair proper 4xx/5xx statuses with durable Idempotency-Keys on mutations.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Idempotency-Key', meaning: 'Client-generated UUID ensuring network retries never double-charge or duplicate writes.' },
      { term: '409 / 422 / 429', meaning: 'Conflict (state race), Unprocessable validation error, Rate limited (with Retry-After).' },
    ],
    usageExamplesExtra: [
      {
        title: 'Idempotent POST with ETag optimistic concurrency',
        lang: 'http',
        code: 'POST /api/payments HTTP/1.1\nIdempotency-Key: 9b2e8c20-3f7b-4f88-90aa-61e0c4d11111\nContent-Type: application/json\n\n{"orderId": "ord_123", "amountCents": 4900}',
        note: 'Allows safe automatic client retries after ambiguous gateway timeouts.',
      },
      {
        title: 'RFC 9457 structured JSON error response',
        lang: 'json',
        code: '{\n  "type": "https://api.example.com/errors/validation",\n  "title": "Invalid input",\n  "status": 422,\n  "detail": "amountCents must be greater than zero",\n  "requestId": "req_8f12ab"\n}',
        note: 'Gives clients stable machine-readable error fields plus correlation IDs for support.',
      },
    ],
    productionChecklist: [
      'Support `Idempotency-Key` backed by unique database constraints on non-idempotent POST operations.',
      'Paginate every collection endpoint (prefer cursor/keyset pagination) with strict max `limit` caps.',
      'Document endpoints in OpenAPI and avoid breaking schema changes on deployed versions.',
    ],
    relatedExtra: [
      { toId: 'openapi', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'depends_on' },
      { toId: 'rate-limiting', kind: 'pairs_with' },
    ],
  },
  grpc: {
    whenNotExtra: [
      'Direct unproxied browser apps requiring universal caching and human-readable JSON debugging without Envoy/grpc-web.',
    ],
    pitfallsExtra: [
      {
        title: 'Reusing deleted Protobuf field numbers or skipping deadline propagation',
        detail:
          'Never reuse retired tag numbers (`reserved 4;`); always set client `context.WithTimeout` so downstream services stop orphaned work.',
      },
    ],
    cheatSheetExtra: [
      { term: 'reserved <tag>', meaning: 'Prevents future engineers from accidentally reusing deleted protobuf field numbers.' },
      { term: 'grpc-timeout', meaning: 'Wire deadline propagated automatically across downstream RPC hops.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Backward-compatible Protobuf service definition',
        lang: 'protobuf',
        code: 'syntax = "proto3";\npackage billing.v1;\n\nservice LedgerService {\n  rpc RecordEntry(RecordEntryRequest) returns (RecordEntryResponse);\n}\n\nmessage RecordEntryRequest {\n  reserved 2;\n  string idempotency_key = 1;\n  int64 amount_cents = 3;\n}',
        note: 'Reserves retired tag numbers so older serialized clients never corrupt newer schemas.',
      },
      {
        title: 'Propagated RPC deadline in Go client',
        lang: 'go',
        code: 'ctx, cancel := context.WithTimeout(parentCtx, 800*time.Millisecond)\ndefer cancel()\nresp, err := client.RecordEntry(ctx, req)',
        note: 'Ensures downstream gRPC servers abort gracefully once the caller budget expires.',
      },
    ],
    productionChecklist: [
      'Enforce `buf breaking` checks and `reserved` field tags in Protobuf CI.',
      'Use L7 load balancing (Envoy) or client-side round-robin so HTTP/2 sockets spread across scaled pods.',
      'Always attach bounded deadlines on client calls and handle `codes.DeadlineExceeded` / `Unavailable` cleanly.',
    ],
    relatedExtra: [
      { toId: 'load-balancing', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'depends_on' },
      { toId: 'openapi', kind: 'alternative' },
    ],
  },
  websocket: {
    whenNotExtra: [
      'Unidirectional live feeds (stock tickers, LLM token streaming) where Server-Sent Events (SSE) work cleanly over plain HTTP.',
    ],
    pitfallsExtra: [
      {
        title: 'Broadcasting into unbounded per-client write buffers until OOM',
        detail:
          'Slow mobile clients stall send queues; bound outbound channel buffers, drop/close slow consumers, and require heartbeats.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Ping / Pong Frames', meaning: 'Control frames detecting silent dead TCP sockets across NATs/proxies.' },
      { term: 'Resumable Seq Cursor', meaning: 'Allows reconnecting clients to fetch only missed deltas instead of full snapshots.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Resumable reconnect with exponential backoff + jitter (TS)',
        lang: 'typescript',
        code: 'let attempt = 0;\nfunction connect(cursor: number) {\n  const ws = new WebSocket(`wss://api.example.com/ws?after=${cursor}`);\n  ws.onopen = () => { attempt = 0; };\n  ws.onclose = () => {\n    const delay = Math.min(30_000, 500 * 2 ** attempt++) * (0.5 + Math.random() * 0.5);\n    setTimeout(() => connect(cursor), delay);\n  };\n}',
        note: 'Passes a resume cursor and random jitter so server restarts do not trigger synchronized reconnect storms.',
      },
      {
        title: 'Verify Origin and enforce ping/pong heartbeat server-side',
        lang: 'go',
        code: 'if origin != expectedOrigin {\n  http.Error(w, "forbidden origin", http.StatusForbidden)\n  return\n}\n// Set SetReadDeadline(now + pongWait) and refresh inside SetPongHandler',
        note: 'Stops cross-site WebSocket hijacking and reaps half-open dead sockets promptly.',
      },
    ],
    productionChecklist: [
      'Validate `Origin` on upgrade, enforce `wss://`, and bound max frame/message byte sizes.',
      'Implement heartbeat ping/pong deadlines and bounded per-client send queues that evict stalled readers.',
      'Pair horizontal replicas with Redis Pub/Sub or NATS backplane and sequence-based reconnect recovery.',
    ],
    relatedExtra: [
      { toId: 'elixir', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'depends_on' },
      { toId: 'load-balancing', kind: 'pairs_with' },
    ],
  },
  'system-design': {
    categoryIdsExtra: ['architecture'],
    whenNotExtra: [
      'Adding distributed queues, shards, or multi-region replication before measuring single-node capacity and actual failure modes.',
    ],
    pitfallsExtra: [
      {
        title: 'Designing happy-path boxes with zero backpressure, SPOF, or migration strategy',
        detail:
          'Every design review must name single points of failure, retry amplification, data-retention limits, and rollback safety.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Back-of-Envelope QPS', meaning: '1M daily active ops ≈ ~12 avg QPS; peak often 5–10x average.' },
      { term: 'Idempotency & Outbox', meaning: 'Core reliability pattern linking DB state and async side effects.' },
    ],
    docsUrl: 'https://sre.google/sre-book/table-of-contents/',
    usageExamplesExtra: [
      {
        title: 'System design back-of-the-envelope capacity check',
        lang: 'text',
        code: 'Writes: 10M events/day -> ~115 avg writes/s, ~1,000 peak writes/s\nPayload: 1 KB/event -> 10 GB/day raw (~3.6 TB/year)\nRead cache: 80/20 rule -> top 20% hot keys (~200 MB) fit in single Redis RAM\nStorage: Single partitioned Postgres + S3 cold archive handles years cleanly',
        note: 'Concrete math immediately distinguishes real bottlenecks from premature sharding.',
      },
      {
        title: 'Circuit-breaker & timeout layering across hops',
        lang: 'text',
        code: 'Edge Gateway (timeout: 5s, rate-limit: 100 rps/tenant)\n  -> API Service (budget propagated: 4s, bulkhead pool: 64)\n    -> Primary DB (statement_timeout: 1500ms) + Cache (timeout: 50ms, fail-open)',
        note: 'Nested timeouts prevent slow dependencies from consuming caller budgets indefinitely.',
      },
    ],
    productionChecklist: [
      'Quantify read/write QPS, payload sizes, and p99 latency targets before choosing storage or sharding.',
      'Isolate synchronous critical paths from asynchronous side effects with durable queues and idempotency keys.',
      'Design graceful degradation and circuit breaking for every downstream dependency.',
    ],
    relatedExtra: [
      { toId: 'distributed-systems', kind: 'pairs_with' },
      { toId: 'load-balancing', kind: 'pairs_with' },
      { toId: 'rate-limiting', kind: 'pairs_with' },
      { toId: 'big-o', kind: 'related' },
    ],
  },
  concurrency: {
    categoryIdsExtra: ['architecture'],
    whenNotExtra: [
      'Wrapping uncontended single-threaded batch scripts in complex lock hierarchies that add overhead without throughput gains.',
    ],
    pitfallsExtra: [
      {
        title: 'Lock inversion deadlocks and unbounded task spawning',
        detail:
          'Acquiring lock A→B in one path and B→A in another deadlocks; enforce global lock order and bound worker queues.',
      },
    ],
    cheatSheetExtra: [
      { term: 'CAS (Compare-And-Swap)', meaning: 'Lock-free atomic CPU instruction underpinning atomic counters and mutexes.' },
      { term: 'Bounded Worker Pool', meaning: 'Fixed number of workers reading a capped channel/queue for natural backpressure.' },
    ],
    docsUrl: 'https://go.dev/doc/effective_go#concurrency',
    usageExamplesExtra: [
      {
        title: 'Bounded worker pool with clean shutdown (Go)',
        lang: 'go',
        code: 'jobs := make(chan Job, 64)\nvar wg sync.WaitGroup\nfor w := 0; w < 8; w++ {\n  wg.Add(1)\n  go func() {\n    defer wg.Done()\n    for job := range jobs { handle(ctx, job) }\n  }()\n}\n// Producer closes jobs, then wg.Wait() drains all active workers cleanly',
        note: 'Bounds concurrency to 8 workers and drains every in-flight item before shutdown.',
      },
      {
        title: 'Deadlock-free multi-account lock ordering (pseudocode)',
        lang: 'typescript',
        code: 'async function transfer(fromId: string, toId: string, cents: number) {\n  const [first, second] = fromId < toId ? [fromId, toId] : [toId, fromId];\n  await withLock(first, () => withLock(second, () => moveFunds(fromId, toId, cents)));\n}',
        note: 'Global lexicographical ordering makes circular lock waits mathematically impossible.',
      },
    ],
    productionChecklist: [
      'Acquire multiple locks in a globally consistent order to eliminate lock-inversion deadlocks.',
      'Bound worker pools and queues to apply backpressure instead of spawning unbounded tasks.',
      'Prefer immutable value snapshots or confined thread ownership over fine-grained shared mutable state.',
    ],
    relatedExtra: [
      { toId: 'elixir', kind: 'related' },
      { toId: 'rate-limiting', kind: 'related' },
    ],
  },
  caching: {
    categoryIdsExtra: ['architecture'],
    whenNotExtra: [
      'Unbounded personalized responses cached in shared CDN layers without tenant/auth key separation.',
    ],
    pitfallsExtra: [
      {
        title: 'Stale write race (slow reader repopulates old value after invalidation)',
        detail:
          'Set short TTL safety bounds, use versioned keys (`user:v42:profile`), or coalesce origin reads with singleflight.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Singleflight', meaning: 'Deduplicates simultaneous cache misses for the same key into 1 DB query.' },
      { term: 'Negative Caching', meaning: 'Caches missing/404 lookups briefly with short TTL to stop penetration floods.' },
    ],
    docsUrl: 'https://redis.io/glossary/cache-invalidation/',
    usageExamplesExtra: [
      {
        title: 'Singleflight + jittered TTL cache-aside (Go)',
        lang: 'go',
        code: 'val, err, _ := sfGroup.Do(key, func() (any, error) {\n  if cached, ok := cache.Get(key); ok { return cached, nil }\n  fresh, err := db.LoadProfile(ctx, key)\n  if err != nil { return nil, err }\n  ttl := 5*time.Minute + time.Duration(rand.IntN(45))*time.Second // jitter\n  cache.Set(key, fresh, ttl)\n  return fresh, nil\n})',
        note: 'Coalesces thundering-herd misses into 1 DB read and spreads expiration spikes with jitter.',
      },
      {
        title: 'Version-keyed invalidation avoiding DEL races',
        lang: 'text',
        code: 'Cache key: "catalog:v" + catalogVersion + ":" + locale\nOn publish: increment catalogVersion atomically in Postgres/Redis\nResult: old entries expire naturally while readers see consistent new snapshots immediately',
        note: 'Eliminates race windows between multi-key deletes and concurrent cache fills.',
      },
    ],
    productionChecklist: [
      'Add random jitter to TTL expirations and singleflight request coalescing to prevent cache stampedes.',
      'Define explicit invalidation or write-through ownership before caching mutable domain records.',
      'Bound cache memory with an eviction policy (LRU/LFU) and monitor hit-ratio and eviction rate.',
    ],
    relatedExtra: [
      { toId: 'cloudflare', kind: 'pairs_with' },
      { toId: 'tanstack-query', kind: 'related' },
      { toId: 'distributed-systems', kind: 'pairs_with' },
    ],
  },
  'auth-oauth': {
    categoryIdsExtra: ['security'],
    whenNotExtra: [
      'Treating a decoded OAuth access token as proof of identity without validating OIDC ID token issuer, audience, and signature.',
    ],
    pitfallsExtra: [
      {
        title: 'Open redirect or missing `state` CSRF validation on OAuth callback',
        detail:
          'Verify exact redirect_uri allowlists and cryptographic `state` + `nonce` + PKCE `code_verifier` on callback.',
      },
    ],
    cheatSheetExtra: [
      { term: 'PKCE (S256)', meaning: 'Binds auth code exchange to a cryptographic verifier so intercepted codes are useless.' },
      { term: 'BFF Pattern', meaning: 'Backend-for-Frontend holds OAuth tokens server-side behind HttpOnly SameSite cookies.' },
    ],
    usageExamplesExtra: [
      {
        title: 'PKCE SHA-256 code challenge generation (Web Crypto)',
        lang: 'typescript',
        code: 'const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));\nconst digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));\nconst challenge = base64Url(new Uint8Array(digest));\n// Send code_challenge=challenge&code_challenge_method=S256, verify with verifier at /token',
        note: 'Required on all modern OAuth 2.0 / 2.1 public and confidential browser flows.',
      },
      {
        title: 'Verify OIDC ID token claims strictly',
        lang: 'typescript',
        code: 'const { payload } = await jwtVerify(idToken, jwks, {\n  issuer: "https://accounts.google.com",\n  audience: process.env.GOOGLE_CLIENT_ID,\n  algorithms: ["RS256"],\n});\nif (payload.nonce !== expectedSessionNonce) throw new Error("nonce mismatch");',
        note: 'Verifies cryptographic signature, exact issuer/audience, algorithm allowlist, and replay nonce.',
      },
    ],
    productionChecklist: [
      'Enforce Authorization Code + PKCE (S256), strict `state` validation, and exact redirect URI matching.',
      'Validate `iss`, `aud`, `exp`, `nonce`, and signing `alg` via JWKS before trusting any OIDC token.',
      'Store user sessions in HttpOnly, Secure, SameSite cookies rather than browser `localStorage`.',
    ],
    relatedExtra: [
      { toId: 'jwt', kind: 'pairs_with' },
      { toId: 'zero-trust', kind: 'pairs_with' },
      { toId: 'web-security', kind: 'pairs_with' },
    ],
  },
  observability: {
    categoryIdsExtra: ['observability'],
    whenNotExtra: [
      'Logging sensitive PII, passwords, bearer tokens, or raw credit cards into unredacted central log aggregators.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `console.log` unstructured text with no request/trace correlation IDs',
        detail:
          'Emit structured JSON logs carrying `trace_id`, `span_id`, `service`, and `status` so logs jump directly to traces.',
      },
    ],
    cheatSheetExtra: [
      { term: 'RED Method', meaning: 'Request Rate, Error Rate, Duration histograms for user-facing services.' },
      { term: 'USE Method', meaning: 'Utilization, Saturation, Errors for infrastructure queues, CPUs, and pools.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Structured JSON log with trace correlation and safe fields',
        lang: 'json',
        code: '{\n  "ts": "2026-11-29T22:10:04.122Z",\n  "level": "error",\n  "service": "checkout-api",\n  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",\n  "route": "POST /api/orders",\n  "status": 503,\n  "duration_ms": 1504\n}',
        note: 'Enables instant log-to-trace correlation without logging request secrets or PII.',
      },
      {
        title: 'Propagate W3C traceparent header across outbound fetches',
        lang: 'typescript',
        code: 'const span = tracer.startSpan("inventory.reserve");\nawait context.with(trace.setSpan(context.active(), span), async () => {\n  const headers = {};\n  propagation.inject(context.active(), headers); // injects traceparent\n  await fetch(inventoryUrl, { headers });\n});',
        note: 'Connects parent and child service spans into a unified distributed flame graph.',
      },
    ],
    productionChecklist: [
      'Instrument RED metrics (Rate, Errors, Duration histograms) on every service boundary.',
      'Propagate trace context IDs across HTTP, gRPC, and queue hops for end-to-end latency attribution.',
      'Alert on user-facing SLO burn rates rather than noisy single-host CPU spikes.',
    ],
    relatedExtra: [
      { toId: 'opentelemetry', kind: 'pairs_with' },
      { toId: 'datadog', kind: 'pairs_with' },
      { toId: 'sre', kind: 'pairs_with' },
    ],
  },
  microservices: {
    categoryIdsExtra: ['architecture'],
    whenNotExtra: [
      'Early-stage teams under ~20 engineers where a well-structured modular monolith ships 3x faster with ACID joins.',
    ],
    pitfallsExtra: [
      {
        title: 'Sharing one database schema across multiple independently deployed services',
        detail:
          'Shared tables break independent deployments; enforce schema-per-service ownership and communicate via versioned APIs or events.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Modular Monolith', meaning: 'Single deployable with strict in-process module boundaries—best starting topology.' },
      { term: 'Strangler Fig', meaning: 'Incrementally extracts new services at the edge without risky big-bang rewrites.' },
    ],
    docsUrl: 'https://microservices.io/',
    usageExamplesExtra: [
      {
        title: 'Saga compensation flow for cross-service checkout',
        lang: 'text',
        code: '1. OrdersSvc: Create Order (PENDING) + Outbox(OrderCreated)\n2. InventorySvc: Reserve Stock -> emit InventoryReserved (or InventoryFailed)\n3. BillingSvc: Charge Payment -> emit PaymentCharged (or PaymentFailed -> InventorySvc ReleaseReservation)\n4. OrdersSvc: Transition Order -> CONFIRMED (or CANCELLED)',
        note: 'Replaces brittle distributed 2PC locks with local ACID transactions and compensating actions.',
      },
      {
        title: 'Bulkhead isolation preventing one slow dependency starving all routes',
        lang: 'typescript',
        code: 'const searchBulkhead = createSemaphore(16); // cap concurrent calls to slow search svc\nasync function safeSearch(q: string) {\n  if (!searchBulkhead.tryAcquire()) return FALLBACK_RESULTS;\n  try { return await searchClient.query(q, { timeoutMs: 400 }); }\n  finally { searchBulkhead.release(); }\n}',
        note: 'Caps failure blast radius so non-search endpoints stay 100% healthy during search degradation.',
      },
    ],
    productionChecklist: [
      'Own data exclusively per service—never share mutable database tables across service deployables.',
      'Require idempotency tokens on retried mutating RPCs and outbox-pattern events.',
      'Version wire contracts backward-compatibly so rolling deployments never require lockstep releases.',
    ],
    relatedExtra: [
      { toId: 'event-driven', kind: 'pairs_with' },
      { toId: 'temporal', kind: 'pairs_with' },
      { toId: 'distributed-systems', kind: 'related' },
    ],
  },
  'big-o': {
    whenNotExtra: [
      'Guessing bottlenecks without profiling—hardware cache lines and allocations often flip constant factors on N < 1,000.',
    ],
    pitfallsExtra: [
      {
        title: 'Hidden O(n²) loops from string concatenation, `array.includes()`, or `pop(0)` inside a loop',
        detail:
          'Converting membership checks to a `Set`/`Map` and replacing `shift()`/`pop(0)` with pointers or `deque` drops O(n²) to O(n).',
      },
    ],
    cheatSheetExtra: [
      { term: 'O(2^n) / O(n!)', meaning: 'Exponential/factorial backtracking; viable only for N <= 20.' },
      { term: 'Master Theorem / Log-Linear', meaning: 'Balanced divide-and-conquer recurrences like Merge Sort give O(n log n).' },
    ],
    docsUrl: 'https://en.wikipedia.org/wiki/Big_O_notation',
    usageExamplesExtra: [
      {
        title: 'Turning O(n²) nested array scan into O(n) hash-set lookup',
        lang: 'python',
        code: '# Slow O(n * m): [x for x in items if x in allowed_list]\n# Fast O(n + m): convert lookup collection to a set once\nallowed_set = set(allowed_list)\nfiltered = [x for x in items if x in allowed_set]',
        note: 'Trades O(m) hash-set memory for O(1) expected lookups across N elements.',
      },
      {
        title: 'Choosing optimal algorithm by N constraint',
        lang: 'text',
        code: 'N <= 15       -> O(n!) permutations / O(2^n) bitmask DP\nN <= 2,000    -> O(n^2) DP / pair comparisons\nN <= 200,000  -> O(n log n) sorting, heap, binary search, Fenwick/SegTree\nN >= 1,000,000 -> O(n) two pointers, sliding window, monotonic stack, hash map',
        note: 'Reading input bounds upfront instantly narrows valid time complexities in interviews.',
      },
    ],
    productionChecklist: [
      'Check input constraint N against target complexity: N ≤ 20 → O(2^N), N ≤ 2000 → O(N²), N ≤ 10^5 → O(N log N) or O(N).',
      'Account for auxiliary recursion stack depth and output allocation when stating space complexity.',
      'Distinguish amortized O(1) (dynamic array append, hash table lookup) from worst-case per-operation bounds.',
    ],
    relatedExtra: [
      { toId: 'go', kind: 'related' },
      { toId: 'cpp', kind: 'related' },
    ],
  },
};
