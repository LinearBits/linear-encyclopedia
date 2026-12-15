import type { SkillEnrichmentPatch } from './types.js';

export const FRAMEWORK_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  react: {
    whenNotExtra: [
      'Purely static multi-page marketing content where zero-JS HTML templates load faster with simpler maintenance.',
    ],
    pitfallsExtra: [
      {
        title: 'Using array indices as keys on reorderable or filterable lists',
        detail:
          'Index keys corrupt component state and focus when items are inserted, deleted, or sorted; always use stable entity IDs.',
      },
    ],
    cheatSheetExtra: [
      { term: 'useRef', meaning: 'Mutable container persisting across renders without triggering re-renders.' },
      { term: 'useId', meaning: 'Generates stable SSR-safe IDs for accessible label/input pairs.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Race-safe search effect with AbortController cleanup',
        lang: 'tsx',
        code: 'useEffect(() => {\n  const ctrl = new AbortController();\n  fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })\n    .then((r) => r.json())\n    .then(setResults)\n    .catch((err) => { if (err.name !== "AbortError") setError(err); });\n  return () => ctrl.abort();\n}, [q]);',
        note: 'Cancels superseded network requests on fast typing so older results never overwrite newer ones.',
      },
    ],
    productionChecklist: [
      'Wrap route subtrees in Error Boundaries and Suspense fallbacks so partial crashes do not blank the app.',
      'Use stable domain IDs (never array indices) as `key` props on dynamic lists.',
      'Guard async effects with cleanup flags or AbortController to prevent stale state updates.',
    ],
    relatedExtra: [
      { toId: 'redux', kind: 'pairs_with' },
      { toId: 'tanstack-query', kind: 'pairs_with' },
      { toId: 'web-performance', kind: 'related' },
    ],
  },
  nextjs: {
    whenNotExtra: [
      'Static-only internal SPAs deployed to object storage with no SSR/edge compute requirement.',
    ],
    pitfallsExtra: [
      {
        title: 'Leaking server secrets or user-specific cache entries across tenants',
        detail:
          'Never import server-only modules into `"use client"` files and disable shared fetch caching on cookie/session-scoped routes.',
      },
    ],
    cheatSheetExtra: [
      { term: 'server-only', meaning: 'Build-time guard failing loudly if a secret server module is imported by client code.' },
      { term: 'ISR (revalidate)', meaning: 'Regenerates cached static routes incrementally in background after TTL.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Authenticated Server Action with input validation',
        lang: 'tsx',
        code: '"use server";\nimport { z } from "zod";\n\nconst Schema = z.object({ title: z.string().min(1).max(120) });\n\nexport async function createNote(raw: unknown) {\n  const user = await requireSessionUser();\n  const input = Schema.parse(raw);\n  return db.insertNote({ ownerId: user.id, title: input.title });\n}',
        note: 'Treats every Server Action as a public HTTP endpoint: verifies session and validates input with Zod.',
      },
    ],
    productionChecklist: [
      'Re-verify authentication and authorization inside every Server Action and Route Handler—never rely only on middleware redirects.',
      'Mark per-user dynamic routes `force-dynamic` / `noStore()` so CDN caches never serve another user’s payload.',
      'Monitor client bundle size per route and avoid importing heavy server libraries into `"use client"` trees.',
    ],
    relatedExtra: [
      { toId: 'tailwind', kind: 'pairs_with' },
      { toId: 'web-performance', kind: 'pairs_with' },
    ],
  },
  vue: {
    whenNotExtra: [
      'Orgs heavily standardized on React/Next.js shared component libraries where cross-team mobility is critical.',
    ],
    pitfallsExtra: [
      {
        title: 'Side effects inside computed() getters',
        detail:
          'Computed properties must remain pure and synchronous; trigger fetches or mutations inside watch/watchEffect with onCleanup.',
      },
    ],
    cheatSheetExtra: [
      { term: 'computed', meaning: 'Cached pure derived reactive value recomputed only when dependencies change.' },
      { term: 'onWatcherCleanup', meaning: 'Cancels in-flight async work before the next watch execution.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Computed derivation with cancelable watchEffect',
        lang: 'typescript',
        code: 'import { computed, ref, watchEffect } from "vue";\n\nconst query = ref("");\nconst normalized = computed(() => query.value.trim().toLowerCase());\n\nwatchEffect((onCleanup) => {\n  const ctrl = new AbortController();\n  fetch(`/api/items?q=${encodeURIComponent(normalized.value)}`, { signal: ctrl.signal });\n  onCleanup(() => ctrl.abort());\n});',
        note: 'Separates pure derived state from side-effect cancellation cleanly.',
      },
    ],
    productionChecklist: [
      'Use `toRefs` / `storeToRefs` when destructuring reactive Pinia or object state.',
      'Register `onCleanup` callbacks inside async watchers to cancel superseded requests.',
      'Keep `<script setup>` TypeScript strict with `vue-tsc --noEmit` in CI.',
    ],
    relatedExtra: [
      { toId: 'svelte', kind: 'alternative' },
      { toId: 'tanstack-query', kind: 'pairs_with' },
    ],
  },
  angular: {
    aliasesExtra: ['ng', 'rxjs', 'angular signals'],
    whenNotExtra: [
      'Lightweight embedded widgets or micro-sites where Angular’s framework bootstrap overhead hurts LCP.',
    ],
    pitfallsExtra: [
      {
        title: 'Nested manual .subscribe() calls leaking or racing',
        detail:
          'Prefer `switchMap` + `async` pipe or `takeUntilDestroyed()` so route changes cancel obsolete HTTP requests automatically.',
      },
    ],
    cheatSheetExtra: [
      { term: 'takeUntilDestroyed', meaning: 'RxJS operator auto-completing streams when the component/service destroys.' },
      { term: 'signal / computed', meaning: 'Fine-grained synchronous reactive primitives replacing Zone-wide dirty checks.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Race-safe typeahead with switchMap and takeUntilDestroyed',
        lang: 'typescript',
        code: 'results$ = this.queryControl.valueChanges.pipe(\n  debounceTime(200),\n  distinctUntilChanged(),\n  switchMap((q) => this.api.search(q)),\n  takeUntilDestroyed()\n);',
        note: 'switchMap automatically cancels in-flight HTTP observables whenever a newer query arrives.',
      },
    ],
    productionChecklist: [
      'Use `ChangeDetectionStrategy.OnPush` and Signals/async-pipe across list-heavy views.',
      'Eliminate raw `.subscribe()` calls without `takeUntilDestroyed()` or async pipe teardown.',
      'Enforce strict template type checking (`strictTemplates: true`) in `tsconfig.json`.',
    ],
    relatedExtra: [{ toId: 'jest', kind: 'pairs_with' }],
  },
  svelte: {
    aliasesExtra: ['sveltekit', 'svelte5'],
    whenNotExtra: [
      'Enterprises demanding huge off-the-shelf third-party UI suites where React has broader ecosystem coverage.',
    ],
    pitfallsExtra: [
      {
        title: 'Duplicating state with $effect instead of deriving values',
        detail:
          'Synchronizing two state variables via `$effect` introduces circular updates and stale frames; compute directly with `$derived`.',
      },
    ],
    cheatSheetExtra: [
      { term: '$state / $derived', meaning: 'Svelte 5 runes for reactive state and pure computed derivations.' },
      { term: 'SvelteKit load()', meaning: 'Isomorphic data loader running on SSR and client navigation.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Derived state and cleanup in Svelte',
        lang: 'svelte',
        code: '<script>\n  let items = $state(["go", "rust"]);\n  let query = $state("");\n  let filtered = $derived(items.filter((i) => i.includes(query)));\n</script>\n<input bind:value={query} placeholder="Filter" />\n<ul>{#each filtered as item (item)}<li>{item}</li>{/each}</ul>',
        note: 'Keyed `{#each}` preserves DOM identity and `$derived` stays pure without manual effect syncing.',
      },
    ],
    productionChecklist: [
      'Always provide a unique key expression in `{#each items as item (item.id)}` blocks.',
      'Keep SvelteKit server-only secrets inside `+page.server.ts` / `$env/static/private`.',
      'Return cleanup functions from `$effect` whenever attaching listeners or timers.',
    ],
    relatedExtra: [
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'web-performance', kind: 'related' },
    ],
  },
  graphql: {
    aliasesExtra: ['gql', 'apollo', 'dataloader'],
    whenNotExtra: [
      'File uploads/downloads, streaming telemetry, or high-frequency binary RPC where REST or gRPC is simpler.',
    ],
    pitfallsExtra: [
      {
        title: 'Disabling introspection vs real depth/complexity limits',
        detail:
          'Hiding schema introspection does not stop deeply nested cyclical query DoS attacks; enforce depth/cost limits and persisted queries.',
      },
    ],
    cheatSheetExtra: [
      { term: 'DataLoader', meaning: 'Per-request batcher coalescing N+1 field lookups into a single IN query.' },
      { term: 'Persisted Queries', meaning: 'Allowlists pre-approved query hashes in production to prevent arbitrary AST abuse.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Request-scoped DataLoader preventing N+1 SQL hits',
        lang: 'typescript',
        code: 'const createLoaders = (viewerId: string) => ({\n  userById: new DataLoader<string, User>(async (ids) => {\n    const rows = await db.users.findManyByIds(ids, viewerId);\n    const byId = new Map(rows.map((u) => [u.id, u]));\n    return ids.map((id) => byId.get(id) ?? new Error(`Missing ${id}`));\n  }),\n});',
        note: 'Instantiated per request with viewer authorization context so cached entities never leak across tenants.',
      },
    ],
    productionChecklist: [
      'Instantiate DataLoaders fresh per HTTP request—never share a global DataLoader across users.',
      'Enforce query depth, complexity/cost limits, and list pagination bounds on public GraphQL endpoints.',
      'Authorize inside domain/resolver boundaries rather than only on top-level query fields.',
    ],
    relatedExtra: [
      { toId: 'trpc', kind: 'alternative' },
      { toId: 'openapi', kind: 'alternative' },
    ],
  },
  tailwind: {
    aliasesExtra: ['tw', 'tailwind v4'],
    whenNotExtra: [
      'White-label multi-tenant themes expecting arbitrary untrusted CSS injected dynamically from CMS inputs.',
    ],
    pitfallsExtra: [
      {
        title: 'Constructing class names dynamically like `bg-${color}-500`',
        detail:
          'Tailwind’s static content scanner cannot see interpolated strings and purges them in production; map full class literals in an object.',
      },
    ],
    cheatSheetExtra: [
      { term: '@theme / CSS vars', meaning: 'Maps semantic design tokens (bg-panel, text-ink) cleanly across light/dark modes.' },
      { term: 'group-* / peer-*', meaning: 'Applies styling based on parent hover or sibling input state without JS.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Static lookup map safe from Tailwind CSS purging',
        lang: 'tsx',
        code: 'const TONE_CLASSES = {\n  ok: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",\n  warn: "bg-amber-500/15 text-amber-800 border-amber-500/30",\n} as const;\n\nexport function Badge({ tone, label }: { tone: keyof typeof TONE_CLASSES; label: string }) {\n  return <span className={`rounded border px-2 py-0.5 text-xs ${TONE_CLASSES[tone]}`}>{label}</span>;\n}',
        note: 'Complete static class strings guarantee the build scanner preserves every variant.',
      },
    ],
    productionChecklist: [
      'Never interpolate dynamic Tailwind class segments; map finite variants to complete class literals.',
      'Use semantic CSS variable tokens for theme surfaces instead of hardcoding hex utilities.',
      'Verify production CSS purge coverage in preview builds across dynamic component variants.',
    ],
    relatedExtra: [
      { toId: 'css', kind: 'depends_on' },
      { toId: 'figma', kind: 'pairs_with' },
    ],
  },
  nodejs: {
    aliasesExtra: ['node.js', 'libuv', 'esm'],
    whenNotExtra: [
      'Heavy numerical computing, video encoding, or multi-core shared-memory workloads where Rust/Go/C++ excel.',
    ],
    pitfallsExtra: [
      {
        title: 'Buffering multi-hundred-MB uploads in RAM instead of streaming',
        detail:
          'Concatenating chunks in memory crashes pods under concurrent uploads; use `stream/promises` `pipeline()`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'stream.pipeline', meaning: 'Connects readable/transform/writable streams with automatic backpressure and cleanup.' },
      { term: 'AsyncLocalStorage', meaning: 'Carries request trace/user context safely across async awaits.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Backpressure-safe file stream pipeline with graceful shutdown',
        lang: 'javascript',
        code: 'import { pipeline } from "node:stream/promises";\nimport { createReadStream } from "node:fs";\nimport { createGzip } from "node:zlib";\n\nexport async function streamGzip(path, res) {\n  res.setHeader("Content-Encoding", "gzip");\n  await pipeline(createReadStream(path), createGzip(), res);\n}',
        note: 'Propagates backpressure and closes file descriptors if the client disconnects mid-stream.',
      },
    ],
    productionChecklist: [
      'Handle SIGTERM/SIGINT gracefully: stop accepting new connections, drain active HTTP requests, then close DB pools.',
      'Never call `*Sync` filesystem/crypto methods inside HTTP request paths.',
      'Monitor event-loop lag (`perf_hooks.monitorEventLoopDelay`) and bound request body sizes.',
    ],
    relatedExtra: [
      { toId: 'prisma', kind: 'pairs_with' },
      { toId: 'webpack', kind: 'pairs_with' },
      { toId: 'electron', kind: 'pairs_with' },
    ],
  },
  django: {
    aliasesExtra: ['drf', 'django rest framework'],
    whenNotExtra: [
      'High-concurrency WebSocket/streaming services where async-native Go or FastAPI scales with smaller footprint.',
    ],
    pitfallsExtra: [
      {
        title: 'Destructive migrations locking busy tables in production',
        detail:
          'Adding NOT NULL columns with volatile defaults or dropping columns while old replicas still read them causes 500s; use expand-and-contract.',
      },
    ],
    cheatSheetExtra: [
      { term: 'select_related', meaning: 'SQL JOIN for single-valued ForeignKey/OneToOne relations.' },
      { term: 'prefetch_related', meaning: 'Separate batched IN query for ManyToMany and reverse ForeignKey relations.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Eliminate N+1 queries and lock rows safely',
        lang: 'python',
        code: 'from django.db import transaction\n\ndef recent_orders(org_id: int):\n    return (\n        Order.objects.filter(org_id=org_id)\n        .select_related("customer")\n        .prefetch_related("items")\n        .only("id", "total_cents", "customer__email")[:50]\n    )',
        note: 'Combines JOINs, batched prefetch, and column projection into 2 predictable SQL queries.',
      },
    ],
    productionChecklist: [
      'Audit hot endpoints with `assertNumQueries` in tests to catch N+1 regressions early.',
      'Keep `DEBUG = False`, `ALLOWED_HOSTS`, and secure cookie flags configured from environment config.',
      'Separate heavy background work into Celery/RQ tasks triggered via `transaction.on_commit()`.',
    ],
    relatedExtra: [{ toId: 'pytest', kind: 'pairs_with' }],
  },
  rails: {
    aliasesExtra: ['ror', 'active record'],
    whenNotExtra: [
      'Low-memory edge workers or CPU-bound numerical processing pipelines.',
    ],
    pitfallsExtra: [
      {
        title: 'Enqueueing Sidekiq jobs inside an uncommitted DB transaction',
        detail:
          'A fast worker picks up the job before Postgres commits and fails with RecordNotFound; use `after_commit` or transactional outbox.',
      },
    ],
    cheatSheetExtra: [
      { term: 'includes / strict_loading', meaning: 'Preloads associations and raises in dev/test on accidental N+1 loads.' },
      { term: 'after_commit', meaning: 'Fires background jobs only after the surrounding SQL transaction commits.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Preventing N+1 and outbox-safe job enqueue',
        lang: 'ruby',
        code: 'ActiveRecord::Base.transaction do\n  order.update!(status: "paid")\n  OrderReceiptJob.set(wait: 1.second).perform_later(order.id) if order.previous_changes.key?("status")\nend\n# Prefer Rails 7.2+ enqueue_after_transaction_commit = true',
        note: 'Ensures background workers always observe committed database state.',
      },
    ],
    productionChecklist: [
      'Enable `strict_loading` in development/test suites to fail fast on N+1 queries.',
      'Configure `enqueue_after_transaction_commit` so jobs never race uncommitted transactions.',
      'Use strong parameters (`params.require(...).permit(...)`) on every controller mutation.',
    ],
    relatedExtra: [{ toId: 'mysql', kind: 'pairs_with' }],
  },
  spring: {
    aliasesExtra: ['spring framework', 'spring web'],
    whenNotExtra: [
      'Ultra-lightweight Lambda cold-start paths unless compiled via Spring AOT / GraalVM native images.',
    ],
    pitfallsExtra: [
      {
        title: 'Leaving Spring Boot Actuator endpoints unauthenticated',
        detail:
          'Exposing `/actuator/env` or `/heapdump` publicly leaks credentials and memory; bind management port internally and require auth.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Constructor Injection', meaning: 'Immutable final fields allowing unit tests without Spring container startup.' },
      { term: 'Actuator (/actuator/health)', meaning: 'Built-in Kubernetes readiness/liveness and Prometheus metrics endpoints.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Constructor injection with explicit transactional service',
        lang: 'java',
        code: '@Service\npublic class BillingService {\n  private final LedgerRepo repo;\n  public BillingService(LedgerRepo repo) { this.repo = repo; }\n\n  @Transactional\n  public void recordCharge(ChargeCmd cmd) {\n    repo.insertIdempotent(cmd.idempotencyKey(), cmd.amount());\n  }\n}',
        note: 'Calling `@Transactional` across the bean boundary guarantees proxy interception and rollback.',
      },
    ],
    productionChecklist: [
      'Use constructor injection exclusively and verify `@Transactional` is called across bean proxies, never self-invoked.',
      'Lock down `/actuator/*` endpoints so only health probes are public and metrics/heapdumps stay internal.',
      'Configure HikariCP pool sizing and SQL statement timeouts explicitly.',
    ],
    relatedExtra: [
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'docker', kind: 'pairs_with' },
    ],
  },
  fastapi: {
    aliasesExtra: ['starlette', 'pydantic', 'uvicorn'],
    whenNotExtra: [
      'CPU-intensive synchronous endpoints mistakenly marked `async def` without threadpool offloading.',
    ],
    pitfallsExtra: [
      {
        title: 'Calling sync `requests.get()` or sync SQLAlchemy inside `async def` routes',
        detail:
          'A single blocking call stalls the entire Uvicorn event loop; use `def` routes (FastAPI runs them in AnyIO threadpool) or async `httpx`/`asyncpg`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'def vs async def', meaning: 'Sync `def` runs in a worker threadpool; `async def` awaits directly on the event loop.' },
      { term: 'Annotated[..., Depends()]', meaning: 'Composable typed dependency injection for auth, DB sessions, and limits.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Validated Pydantic body with auth dependency injection',
        lang: 'python',
        code: 'from typing import Annotated\nfrom fastapi import Depends, FastAPI\nfrom pydantic import BaseModel, Field\n\nclass CreateItem(BaseModel):\n    name: str = Field(min_length=1, max_length=80)\n\n@app.post("/items", status_code=201)\nasync def create(body: CreateItem, user: Annotated[User, Depends(current_user)]):\n    return {"owner": user.id, "name": body.name}',
        note: 'Pydantic enforces bounds before the handler runs and OpenAPI docs update automatically.',
      },
    ],
    productionChecklist: [
      'Never run blocking network or DB drivers inside `async def` handlers; use async drivers or plain `def`.',
      'Run Gunicorn + Uvicorn workers (or K8s replicas) with explicit `--timeout-keep-alive` aligned to your LB.',
      'Disable or protect `/docs` and `/openapi.json` if the API is strictly internal.',
    ],
    relatedExtra: [
      { toId: 'openapi', kind: 'pairs_with' },
      { toId: 'pytest', kind: 'pairs_with' },
    ],
  },
  flask: {
    aliasesExtra: ['werkzeug', 'jinja2'],
    whenNotExtra: [
      'High-concurrency async streaming or schemas-first APIs where FastAPI provides native ASGI and OpenAPI.',
    ],
    pitfallsExtra: [
      {
        title: 'Running Flask’s built-in development server in production',
        detail:
          'Werkzeug’s dev server is single-process and unhardened; always run behind Gunicorn/Waitress and Nginx.',
      },
    ],
    cheatSheetExtra: [
      { term: 'create_app()', meaning: 'Application factory isolating test vs production configuration.' },
      { term: 'flask.g', meaning: 'Request-local storage cleared automatically at end of each HTTP request.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Application factory with Blueprint and error JSON handler',
        lang: 'python',
        code: 'from flask import Blueprint, Flask, jsonify\n\napi = Blueprint("api", __name__, url_prefix="/api")\n\n@api.get("/health")\ndef health():\n    return jsonify(ok=True)\n\ndef create_app() -> Flask:\n    app = Flask(__name__)\n    app.register_blueprint(api)\n    return app',
        note: 'Supports isolated test instances without shared global module state.',
      },
    ],
    productionChecklist: [
      'Serve via Gunicorn/uWSGI behind a reverse proxy—never deploy Flask’s dev reloader.',
      'Validate JSON payloads explicitly (Pydantic/Marshmallow) and set `MAX_CONTENT_LENGTH`.',
      'Store per-request state in `flask.g`, never in module-level globals.',
    ],
    relatedExtra: [{ toId: 'pytest', kind: 'pairs_with' }],
  },
  express: {
    aliasesExtra: ['express 5', 'connect middleware'],
    whenNotExtra: [
      'Large multi-team TypeScript APIs wanting built-in validation, DI, and schema generation without assembling dozens of middleware packages.',
    ],
    pitfallsExtra: [
      {
        title: 'Missing express.json({ limit }) allowing memory DoS payloads',
        detail:
          'Unbounded body parsing or unhandled async rejections in Express 4 crash processes; cap body limits and wrap async handlers.',
      },
    ],
    cheatSheetExtra: [
      { term: 'express.json({ limit })', meaning: 'Caps incoming JSON payload size before buffering into memory.' },
      { term: '(err, req, res, next)', meaning: '4-parameter error middleware registered after all routes.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Bounded JSON parser, Zod validation, and centralized error middleware',
        lang: 'typescript',
        code: 'app.use(express.json({ limit: "64kb" }));\napp.post("/items", async (req, res, next) => {\n  try {\n    const data = ItemSchema.parse(req.body);\n    res.status(201).json(await createItem(data));\n  } catch (err) { next(err); }\n});\napp.use((err, _req, res, _next) => res.status(400).json({ error: "invalid request" }));',
        note: 'Guards memory against oversized payloads and keeps errors uniform without leaking stack traces.',
      },
    ],
    productionChecklist: [
      'Set explicit `limit` on `express.json()` / `express.urlencoded()` and configure `trust proxy` accurately.',
      'Apply Helmet security headers, strict CORS origins, and rate limiting before route handlers.',
      'Forward all rejected async promises to `next(err)` and sanitize 500 error responses.',
    ],
    relatedExtra: [
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'zod', kind: 'pairs_with' },
    ],
  },
  nestjs: {
    aliasesExtra: ['nestjs framework'],
    whenNotExtra: [
      'Serverless edge functions (Cloudflare Workers) where Nest’s reflection/DI startup footprint is excessive.',
    ],
    pitfallsExtra: [
      {
        title: 'Forgetting whitelist: true on global ValidationPipe',
        detail:
          'Without `whitelist: true` and `forbidNonWhitelisted`, clients can sneak extra unvalidated properties into DTOs.',
      },
    ],
    cheatSheetExtra: [
      { term: 'ValidationPipe({ whitelist: true })', meaning: 'Strips unexpected properties and validates DTOs globally.' },
      { term: '@UseGuards()', meaning: 'Executes authentication/RBAC checks prior to pipe/handler execution.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Guard + strict ValidationPipe boundary',
        lang: 'typescript',
        code: 'app.useGlobalPipes(new ValidationPipe({\n  whitelist: true,\n  forbidNonWhitelisted: true,\n  transform: true,\n}));',
        note: 'Rejects mass-assignment fields automatically across every controller.',
      },
    ],
    productionChecklist: [
      'Enable global `ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true`.',
      'Enforce authorization in Guards and object-ownership checks in Services—not only in DTOs.',
      'Enable `app.enableShutdownHooks()` for graceful container SIGTERM draining.',
    ],
    relatedExtra: [{ toId: 'jest', kind: 'pairs_with' }],
  },
  vite: {
    aliasesExtra: ['esbuild', 'rollup'],
    whenNotExtra: [
      'Full-stack SSR/RSC apps needing Next.js/SvelteKit server routing out of the box (though SSR frameworks use Vite under the hood).',
    ],
    pitfallsExtra: [
      {
        title: 'Namespace barrel imports defeating chunk splitting (`import * as Icons`)',
        detail:
          'Barrel re-exports or wildcard icon imports force Vite/Rollup to emit hundreds of tiny chunks or blow initial route budgets.',
      },
    ],
    cheatSheetExtra: [
      { term: 'import.meta.env.VITE_*', meaning: 'Only `VITE_`-prefixed vars expose to browser code—never put secrets here.' },
      { term: 'manualChunks', meaning: 'Rollup option grouping stable heavy libraries intentionally.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Route-level lazy chunk splitting with dynamic import()',
        lang: 'typescript',
        code: 'import { lazy } from "react";\n\nconst TechEncyclopediaPage = lazy(() =>\n  import("./TechEncyclopediaPage").then((m) => ({ default: m.TechEncyclopediaPage }))\n);',
        note: 'Keeps initial boot JavaScript tiny while loading secondary routes on demand.',
      },
    ],
    productionChecklist: [
      'Never prefix private API keys or database URLs with `VITE_`—they inline into public JS.',
      'Run `vite preview` and check initial + route chunk gzip budgets in CI.',
      'Avoid barrel `import *` patterns that defeat Rollup tree-shaking.',
    ],
    relatedExtra: [
      { toId: 'webpack', kind: 'alternative' },
      { toId: 'vitest', kind: 'pairs_with' },
      { toId: 'web-performance', kind: 'pairs_with' },
    ],
  },
  flutter: {
    aliasesExtra: ['flutter sdk', 'skia', 'impeller'],
    whenNotExtra: [
      'Lightweight web marketing pages where Flutter Web’s canvas download size hurts SEO and first paint.',
    ],
    pitfallsExtra: [
      {
        title: 'Instantiating controllers or Futures inside build()',
        detail:
          'Any async call triggered inside `build()` re-fires on every animation or keyboard frame; initialize in `initState` or a state notifier.',
      },
    ],
    cheatSheetExtra: [
      { term: 'const Widget', meaning: 'Skips subtree element diffing during parent rebuilds.' },
      { term: 'ListView.builder', meaning: 'Lazily builds only visible viewport items plus cache extent.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Virtualized ListView.builder with const items',
        lang: 'dart',
        code: 'ListView.builder(\n  itemCount: skills.length,\n  itemBuilder: (context, index) {\n    final skill = skills[index];\n    return ListTile(key: ValueKey(skill.id), title: Text(skill.name));\n  },\n);',
        note: 'Maintains O(viewport) widget allocation even for thousands of entries.',
      },
    ],
    productionChecklist: [
      'Profile frame build/raster timings in `--profile` mode on physical mid-tier devices—never benchmark in debug mode.',
      'Use `ListView.builder` with stable `ValueKey`s for all dynamic feeds.',
      'Keep network/JSON parsing out of `build()` and offload heavy work to `Isolate.run`.',
    ],
    relatedExtra: [
      { toId: 'android', kind: 'related' },
      { toId: 'ios', kind: 'related' },
    ],
  },
  'react-native': {
    aliasesExtra: ['expo', 'jsi', 'fabric'],
    whenNotExtra: [
      'High-frame-rate 3D games or metal/Vulkan custom shader pipelines.',
    ],
    pitfallsExtra: [
      {
        title: 'Missing keyboard/safe-area handling and unmemoized FlatList rows',
        detail:
          'Inline renderItem closures re-render visible list rows continuously; memoize row items and wrap inputs in SafeAreaView.',
      },
    ],
    cheatSheetExtra: [
      { term: 'FlatList / FlashList', meaning: 'Virtualizes mobile scroll items to keep memory flat.' },
      { term: 'Reanimated Worklet', meaning: 'Runs 60/120fps gesture animations directly on the native UI thread.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Memoized virtualized FlatList with stable keyExtractor',
        lang: 'tsx',
        code: '<FlatList\n  data={skills}\n  keyExtractor={(item) => item.id}\n  initialNumToRender={12}\n  renderItem={({ item }) => <SkillRow skill={item} />}\n/>',
        note: 'Keeps scroll memory bounded and avoids unmounting visible rows on updates.',
      },
    ],
    productionChecklist: [
      'Test scrolling, cold start, and memory on release builds (`--variant release`), not dev JS bundles.',
      'Virtualize long feeds with `FlatList` / `FlashList` and stable `keyExtractor` IDs.',
      'Handle `SafeAreaView`, keyboard avoidance, and screen-reader accessibility labels consistently.',
    ],
    relatedExtra: [
      { toId: 'ios', kind: 'related' },
      { toId: 'android', kind: 'related' },
    ],
  },
  pytorch: {
    aliasesExtra: ['torch', 'torch.compile'],
    whenNotExtra: [
      'Simple tabular classification/regression baselines where LightGBM/scikit-learn train faster on CPU with higher interpretability.',
    ],
    pitfallsExtra: [
      {
        title: 'Accumulating loss tensors across steps (`total_loss += loss`)',
        detail:
          'Retains the entire autograd computation graph in VRAM until OOM; always extract scalars with `loss.item()` or `loss.detach()`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'model.eval() + torch.inference_mode()', meaning: 'Freezes Dropout/BatchNorm and disables autograd graph overhead.' },
      { term: 'torch.amp.autocast', meaning: 'Mixed-precision fp16/bf16 compute cutting VRAM and speeding matrix ops.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Leak-free training and inference step',
        lang: 'python',
        code: 'optimizer.zero_grad(set_to_none=True)\nloss = criterion(model(x), y)\nloss.backward()\noptimizer.step()\n\nmodel.eval()\nwith torch.inference_mode():\n    preds = model(val_x)',
        note: 'set_to_none=True saves memory overhead and inference_mode() ensures fast, deterministic eval.',
      },
    ],
    productionChecklist: [
      'Call `model.eval()` AND `with torch.inference_mode():` on all validation and serving paths.',
      'Log `loss.item()` instead of retaining raw graph-attached loss tensors across batches.',
      'Pin random seeds, preprocessing transforms, and weight checksums for reproducible inference.',
    ],
    relatedExtra: [
      { toId: 'huggingface', kind: 'pairs_with' },
      { toId: 'numpy', kind: 'pairs_with' },
      { toId: 'llms', kind: 'pairs_with' },
    ],
  },
  tensorflow: {
    aliasesExtra: ['tf', 'keras', 'tflite'],
    whenNotExtra: [
      'Custom research architectures or open-weights LLM fine-tuning where PyTorch dominates community support.',
    ],
    pitfallsExtra: [
      {
        title: 'Python state side effects inside @tf.function',
        detail:
          'Python `print` or mutable globals run once at trace time, not per tensor execution; use `tf.print` and pure tensor ops.',
      },
    ],
    cheatSheetExtra: [
      { term: 'SavedModel', meaning: 'Self-contained graph + weights + signatures for TF Serving/TFLite.' },
      { term: 'tf.data.AUTOTUNE', meaning: 'Overlaps CPU data prefetching with GPU training steps.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Prefetched tf.data input pipeline',
        lang: 'python',
        code: 'ds = (\n    tf.data.Dataset.from_tensor_slices((x_train, y_train))\n    .shuffle(10_000)\n    .batch(64)\n    .prefetch(tf.data.AUTOTUNE)\n)',
        note: 'Eliminates GPU idle stalls waiting on CPU batch preparation.',
      },
    ],
    productionChecklist: [
      'Bundle preprocessing layers inside the SavedModel so train and serving features cannot skew.',
      'Pipeline input loading with `.prefetch(tf.data.AUTOTUNE)` to keep accelerators fed.',
      'Verify quantized TFLite models on representative edge test sets before shipping.',
    ],
    relatedExtra: [{ toId: 'huggingface', kind: 'related' }],
  },
};
