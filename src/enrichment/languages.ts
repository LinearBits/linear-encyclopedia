import type { SkillEnrichmentPatch } from './types.js';

export const LANGUAGE_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  typescript: {
    aliasesExtra: ['tsx', 'tsc'],
    whenNotExtra: [
      'Shipping uncompiled dynamic plugins or tiny one-off shell snippets where tsx/Node setup adds friction.',
    ],
    pitfallsExtra: [
      {
        title: 'Using non-null assertions (`!`) or unchecked `as` casts',
        detail:
          'Type assertions silence the compiler without runtime checks; model optionality and parse boundaries with Zod.',
      },
    ],
    cheatSheetExtra: [
      { term: 'satisfies', meaning: 'Validates a value matches a type without widening its literal inference.' },
      { term: 'discriminated union', meaning: 'Tagged union enabling exhaustive switch checks via `never`.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Exhaustive discriminated union reducer',
        lang: 'typescript',
        code: 'type Action = { type: "inc"; by: number } | { type: "reset" };\n\nfunction step(count: number, action: Action): number {\n  switch (action.type) {\n    case "inc": return count + action.by;\n    case "reset": return 0;\n    default: {\n      const _exhaustive: never = action;\n      return _exhaustive;\n    }\n  }\n}',
        note: 'Adding a new Action variant causes an immediate compile error wherever a switch misses it.',
      },
    ],
    productionChecklist: [
      'Validate external JSON payloads at runtime boundaries before asserting compile-time types.',
      'Enable strictNullChecks and noUncheckedIndexedAccess to catch out-of-bounds undefined reads.',
      'Use discriminated unions with exhaustive never switches instead of loose optional property bags.',
    ],
    relatedExtra: [
      { toId: 'zod', kind: 'pairs_with' },
      { toId: 'tanstack-query', kind: 'pairs_with' },
    ],
  },
  javascript: {
    aliasesExtra: ['mjs', 'cjs'],
    whenNotExtra: [
      'Multi-team enterprise codebases where lacking static types slows safe refactoring across modules.',
    ],
    pitfallsExtra: [
      {
        title: 'Blocking the event loop with synchronous CPU work or unbounded microtasks',
        detail:
          'Long JSON parses, regex backtracking, or recursive Promise.resolve chains starve UI frames and I/O timers.',
      },
    ],
    cheatSheetExtra: [
      { term: 'structuredClone', meaning: 'Built-in deep copy handling nested arrays, maps, sets, and dates.' },
      { term: 'AbortController', meaning: 'Standard signal mechanism for canceling in-flight fetches and timers.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Cancelable fetch with AbortSignal timeout',
        lang: 'javascript',
        code: 'async function fetchWithTimeout(url, ms = 3000) {\n  const ctrl = new AbortController();\n  const timer = setTimeout(() => ctrl.abort(), ms);\n  try {\n    const res = await fetch(url, { signal: ctrl.signal });\n    if (!res.ok) throw new Error(`HTTP ${res.status}`);\n    return await res.json();\n  } finally {\n    clearTimeout(timer);\n  }\n}',
        note: 'Prevents hung network calls from leaking open requests and stale UI callbacks.',
      },
    ],
    productionChecklist: [
      'Pass AbortSignal into every fetch/timer so unmounted views or canceled workflows clean up cleanly.',
      'Guard external JSON parsing and use strict equality (===) across boundary checks.',
      'Offload CPU-intensive parsing or image transforms to Web Workers or Worker Threads.',
    ],
    relatedExtra: [
      { toId: 'html', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'related' },
    ],
  },
  python: {
    aliasesExtra: ['python3', 'cpython'],
    whenNotExtra: [
      'Hard real-time, sub-millisecond tail-latency services or browser-side UI execution.',
    ],
    pitfallsExtra: [
      {
        title: 'O(n) list.pop(0) queues and unpinned virtualenv dependencies',
        detail:
          'Use collections.deque for FIFO queues and lockfile workflows (uv/pip-tools) for reproducible deployments.',
      },
    ],
    cheatSheetExtra: [
      { term: 'contextlib.contextmanager', meaning: 'Guarantees cleanup of locks, files, and sessions on exit.' },
      { term: 'collections.deque', meaning: 'Doubly-ended queue supporting O(1) appends and left pops.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Bounded async concurrency with asyncio.Semaphore',
        lang: 'python',
        code: 'import asyncio\n\nasync def fetch_all(urls: list[str], limit: int = 8) -> list[str]:\n    sem = asyncio.Semaphore(limit)\n    async def run(url: str) -> str:\n        async with sem:\n            return await fetch_one(url)\n    return await asyncio.gather(*(run(u) for u in urls))',
        note: 'Bounds outbound fan-out so thousands of URLs never exhaust sockets or upstream rate limits.',
      },
    ],
    productionChecklist: [
      'Use collections.deque for O(1) FIFO pops; list.pop(0) shifts every remaining element in O(n).',
      'Never use a mutable default argument (def fn(items=[]))—bind None and allocate inside the body.',
      'Offload CPU-bound parallelism to multiprocessing or native extensions rather than GIL-bound threads.',
    ],
    relatedExtra: [
      { toId: 'pytest', kind: 'pairs_with' },
      { toId: 'pandas', kind: 'pairs_with' },
    ],
  },
  go: {
    aliasesExtra: ['go1', 'gopher'],
    whenNotExtra: [
      'Rapid data-science exploration or deep GPU tensor training better served by Python/PyTorch.',
    ],
    pitfallsExtra: [
      {
        title: 'Concurrent map read/write panic and unbuffered channel deadlocks',
        detail:
          'Maps are not goroutine-safe; guard with sync.RWMutex and run `go test -race` in CI.',
      },
    ],
    cheatSheetExtra: [
      { term: 'errgroup.WithContext', meaning: 'Runs bounded sibling goroutines and cancels peers on first error.' },
      { term: 'go test -race', meaning: 'Dynamic race detector catching unsynchronized shared memory access.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Context-aware channel select preventing goroutine leaks',
        lang: 'go',
        code: 'func sendResult(ctx context.Context, out chan<- string, val string) error {\n  select {\n  case out <- val:\n    return nil\n  case <-ctx.Done():\n    return ctx.Err()\n  }\n}',
        note: 'Guarantees worker goroutines exit immediately if the caller cancels or times out.',
      },
    ],
    productionChecklist: [
      'Pass context.Context into every blocking goroutine or I/O call so canceled requests release goroutines.',
      'Pre-size slices with make([]T, 0, n) on hot paths to avoid repeated backing-array reallocations.',
      'Never read or write a shared map concurrently without a sync.RWMutex or single-owner channel.',
    ],
    relatedExtra: [
      { toId: 'temporal', kind: 'pairs_with' },
      { toId: 'consensus-raft', kind: 'related' },
    ],
  },
  rust: {
    aliasesExtra: ['rs', 'cargo', 'rustc'],
    whenNotExtra: [
      'Glue scripts or short-lived CRUD APIs where Go or TypeScript delivers far faster iteration.',
    ],
    pitfallsExtra: [
      {
        title: 'Holding a std::sync::MutexGuard across an async .await',
        detail:
          'Blocking mutexes held over await points deadlock Tokio worker threads; drop the guard before awaiting or use tokio::sync::Mutex.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Arc<RwLock<T>>', meaning: 'Thread-safe shared ownership with multiple readers or one writer.' },
      { term: 'clippy', meaning: 'Official Rust linter catching subtle allocation, safety, and idiom issues.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Propagating structured errors with Result and ?',
        lang: 'rust',
        code: 'use std::fs;\nuse std::io;\n\nfn read_port(path: &str) -> Result<u16, io::Error> {\n    let raw = fs::read_to_string(path)?;\n    raw.trim()\n        .parse::<u16>()\n        .map_err(|e| io::Error::new(io::ErrorKind::InvalidData, e))\n}',
        note: 'Explicit Result propagation keeps every fallible step visible without hidden exceptions.',
      },
    ],
    productionChecklist: [
      'Keep any `unsafe` block small, encapsulated, and paired with a written SAFETY invariant comment.',
      'Never hold a blocking std::sync::Mutex across an async .await boundary.',
      'Run `cargo clippy -- -D warnings` and `cargo test` in CI before releasing.',
    ],
    relatedExtra: [{ toId: 'c', kind: 'alternative' }],
  },
  java: {
    aliasesExtra: ['java21', 'spring java'],
    whenNotExtra: [
      'Short-lived CLI tools or scale-to-zero serverless lambdas sensitive to cold-start latency unless using GraalVM native images.',
    ],
    pitfallsExtra: [
      {
        title: 'Comparing boxed Integer/String with == instead of .equals()',
        detail:
          'Integer cache only covers -128..127; reference identity == passes in tests and breaks on larger IDs.',
      },
    ],
    cheatSheetExtra: [
      { term: 'record', meaning: 'Compact immutable data carrier auto-generating equals, hashCode, and accessors.' },
      { term: 'ArrayDeque', meaning: 'Cache-friendly double-ended queue replacing legacy Stack and LinkedList.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Atomic ConcurrentHashMap compute without read-then-write race',
        lang: 'java',
        code: 'ConcurrentMap<String, Integer> counts = new ConcurrentHashMap<>();\ncounts.merge(eventKey, 1, Integer::sum);',
        note: 'merge() updates the bucket atomically instead of racy get() followed by put().',
      },
    ],
    productionChecklist: [
      'Compare boxed Integer and String values with .equals() rather than == reference identity.',
      'Use ArrayDeque instead of legacy java.util.Stack or LinkedList for stack and queue hot paths.',
      'Size HashMap initial capacity when element count is known to avoid rehash pauses.',
    ],
    relatedExtra: [
      { toId: 'elasticsearch', kind: 'related' },
      { toId: 'selenium', kind: 'pairs_with' },
    ],
  },
  kotlin: {
    aliasesExtra: ['kt', 'kotlinx'],
    whenNotExtra: [
      'Native iOS-only UI codebases where Swift and SwiftUI avoid cross-runtime bridging.',
    ],
    pitfallsExtra: [
      {
        title: 'Swallowing CancellationException inside broad catch(Exception)',
        detail:
          'Catching generic Exception breaks structured coroutine cancellation; rethrow CancellationException explicitly.',
      },
    ],
    cheatSheetExtra: [
      { term: 'sealed interface', meaning: 'Closed type hierarchy enabling exhaustive `when` matching.' },
      { term: 'coroutineScope', meaning: 'Structured concurrency block waiting for all child jobs or canceling on failure.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Structured concurrent fetch with coroutineScope',
        lang: 'kotlin',
        code: 'suspend fun loadDashboard(userId: String): Dashboard = coroutineScope {\n  val profile = async { fetchProfile(userId) }\n  val orders = async { fetchOrders(userId) }\n  Dashboard(profile.await(), orders.await())\n}',
        note: 'Both calls run in parallel and cancel automatically if either fails or the caller leaves.',
      },
    ],
    productionChecklist: [
      'Never catch and swallow CancellationException inside coroutine try/catch blocks.',
      'Avoid GlobalScope; tie every coroutine launch to a lifecycle-aware or request-scoped CoroutineScope.',
      'Validate nullable Java interop return types immediately at module boundaries.',
    ],
    relatedExtra: [{ toId: 'android', kind: 'pairs_with' }],
  },
  swift: {
    aliasesExtra: ['swift6', 'swiftui'],
    whenNotExtra: [
      'Cross-platform server/CLI backends targeting Linux Windows ecosystems where Go or Rust have richer server tooling.',
    ],
    pitfallsExtra: [
      {
        title: 'UI updates dispatched off the main actor',
        detail:
          'Mutating UIKit or Observable UI state on background DispatchQueues causes undefined visual glitches and crashes; annotate view models @MainActor.',
      },
    ],
    cheatSheetExtra: [
      { term: 'actor', meaning: 'Reference type isolating mutable state against concurrent data races.' },
      { term: '@MainActor', meaning: 'Schedules view-state mutations safely on the main UI thread.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Cancelable Task with [weak self]',
        lang: 'swift',
        code: 'func refresh() {\n  loadTask?.cancel()\n  loadTask = Task { [weak self] in\n    let items = try await api.fetchItems()\n    guard !Task.isCancelled else { return }\n    await MainActor.run { self?.items = items }\n  }\n}',
        note: 'Cancels superseded requests and avoids strong retain cycles if the screen dismisses.',
      },
    ],
    productionChecklist: [
      'Capture [weak self] in long-lived closures and cancel pending Tasks in deinit / onDisappear.',
      'Isolate shared mutable caches with Swift `actor` types and UI updates with `@MainActor`.',
      'Replace force unwraps (`!`) and `try!` with typed error handling and `guard let`.',
    ],
    relatedExtra: [{ toId: 'ios', kind: 'pairs_with' }],
  },
  cpp: {
    aliasesExtra: ['c++', 'cpp20'],
    whenNotExtra: [
      'Internet-facing text/JSON parsers where memory-safe languages prevent entire classes of security exploits.',
    ],
    pitfallsExtra: [
      {
        title: 'Dangling string_view / iterator invalidation after vector reallocation',
        detail:
          'push_back on std::vector invalidates pointers, references, and views into its buffer when capacity grows.',
      },
    ],
    cheatSheetExtra: [
      { term: 'std::span / string_view', meaning: 'Non-owning slice view; caller guarantees underlying lifetime.' },
      { term: 'std::move', meaning: 'Casts to rvalue reference so move constructor transfers ownership.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Exception-safe mutex lock with std::scoped_lock',
        lang: 'cpp',
        code: '#include <mutex>\n\nvoid transfer(std::mutex& a, std::mutex& b) {\n  std::scoped_lock guard(a, b); // deadlock-free acquisition + RAII unlock\n  // critical section\n}',
        note: 'Acquires multiple locks without lock-order deadlock and unlocks automatically on any return or exception.',
      },
    ],
    productionChecklist: [
      'Run CI unit tests under AddressSanitizer (-fsanitize=address) and UndefinedBehaviorSanitizer.',
      'Manage heap memory and locks exclusively via RAII wrappers (unique_ptr, scoped_lock) rather than raw new/delete.',
      'Reserve std::vector capacity ahead of known inserts to prevent reallocation churn and iterator invalidation.',
    ],
    relatedExtra: [
      { toId: 'c', kind: 'related' },
      { toId: 'linux', kind: 'pairs_with' },
    ],
  },
  csharp: {
    aliasesExtra: ['c#', 'asp.net core'],
    whenNotExtra: [
      'Kernel/embedded targets without the .NET runtime or ultra-minimal static Linux single-purpose binaries.',
    ],
    pitfallsExtra: [
      {
        title: 'Blocking on async Tasks with .Result or .Wait()',
        detail:
          'Synchronous waits cause thread-pool starvation under ASP.NET Core load spikes; propagate async/await end-to-end.',
      },
    ],
    cheatSheetExtra: [
      { term: 'CancellationToken', meaning: 'Propagates cooperative request abort signals through EF Core and HttpClient.' },
      { term: 'IHttpClientFactory', meaning: 'Pools HttpMessageHandlers cleanly while honoring DNS TTL rotation.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Graceful CancellationToken propagation',
        lang: 'csharp',
        code: 'app.MapGet("/users/{id}", async (Guid id, UserRepo repo, CancellationToken ct) =>\n{\n    var user = await repo.FindAsync(id, ct);\n    return user is null ? Results.NotFound() : Results.Ok(user);\n});',
        note: 'Aborts expensive DB work automatically when the client disconnects.',
      },
    ],
    productionChecklist: [
      'Pass CancellationToken into all async I/O calls and never block with .Result or .Wait().',
      'Reuse HttpClient via IHttpClientFactory instead of instantiating `new HttpClient()` per request.',
      'Dispose streams and DB connections deterministically with `await using`.',
    ],
    relatedExtra: [{ toId: 'selenium', kind: 'pairs_with' }],
  },
  ruby: {
    aliasesExtra: ['rb', 'mri', 'bundler'],
    whenNotExtra: [
      'Compute-heavy ML training or high-fan-out multi-core pipelines constrained by GVL thread serialization.',
    ],
    pitfallsExtra: [
      {
        title: 'Symbol/string allocation churn and missing frozen_string_literal',
        detail:
          'Repeatedly mutating strings in tight loops spikes GC pause latency; add `# frozen_string_literal: true`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'frozen_string_literal', meaning: 'Magic pragma making string literals immutable to cut heap allocations.' },
      { term: 'Bundler (Gemfile.lock)', meaning: 'Locks exact transitive gem versions across dev and production.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Safe keyword-arg service object with Result pattern',
        lang: 'ruby',
        code: '# frozen_string_literal: true\n\nclass ApplyDiscount\n  def self.call(total_cents:, pct:)\n    raise ArgumentError, "invalid pct" unless (0..100).cover?(pct)\n    (total_cents * (100 - pct)) / 100\n  end\nend',
        note: 'Explicit keyword arguments prevent positional parameter mix-ups and isolate business rules.',
      },
    ],
    productionChecklist: [
      'Add `# frozen_string_literal: true` and RuboCop checks to curb unnecessary string allocations.',
      'Configure Puma worker count and database connection pool size to match container vCPU and Postgres max_connections.',
      'Avoid monkey-patching core Ruby classes; prefer explicit modules or refinements.',
    ],
    relatedExtra: [{ toId: 'redis', kind: 'pairs_with' }],
  },
  php: {
    aliasesExtra: ['php8', 'composer'],
    whenNotExtra: [
      'Real-time WebSocket hubs or persistent stateful game loops better suited to Go, Elixir, or Node.',
    ],
    pitfallsExtra: [
      {
        title: 'Unprepared SQL string interpolation',
        detail:
          'Interpolating variables directly into SQL opens trivial SQL injection; always bind parameters via PDO prepared statements.',
      },
    ],
    cheatSheetExtra: [
      { term: 'PDO Prepare/Execute', meaning: 'Parameterized SQL queries separating query structure from untrusted data.' },
      { term: 'OPcache', meaning: 'Shared-memory bytecode cache essential for PHP production throughput.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Parameterized PDO query with strict types',
        lang: 'php',
        code: '<?php\ndeclare(strict_types=1);\n\nfunction findUserByEmail(PDO $pdo, string $email): ?array {\n    $stmt = $pdo->prepare("SELECT id, name FROM users WHERE email = :email LIMIT 1");\n    $stmt->execute(["email" => $email]);\n    $row = $stmt->fetch(PDO::FETCH_ASSOC);\n    return $row === false ? null : $row;\n}',
        note: 'Enforces strict scalar types and parameterized SQL binding.',
      },
    ],
    productionChecklist: [
      'Enable OPcache in production and declare `strict_types=1` across domain modules.',
      'Use prepared statements (PDO/ORM bindings) for 100% of queries and escape HTML outputs.',
      'Offload slow emails, exports, and webhooks to durable background queue workers.',
    ],
    relatedExtra: [{ toId: 'laravel', kind: 'pairs_with' }],
  },
  scala: {
    aliasesExtra: ['scala3', 'zio', 'pekko'],
    whenNotExtra: [
      'Small teams prioritizing fast onboarding and minimal compile-time overhead over type-level expressiveness.',
    ],
    pitfallsExtra: [
      {
        title: 'Blocking I/O on the default global ExecutionContext',
        detail:
          'Starves CPU-bound Futures across the JVM; isolate blocking JDBC/file calls onto a dedicated bounded dispatcher.',
      },
    ],
    cheatSheetExtra: [
      { term: 'for-comprehension', meaning: 'Syntactic sugar chaining map/flatMap across Option, Either, and Future.' },
      { term: 'Either[E, A]', meaning: 'Typed error channel modeling recoverable failure explicitly without exceptions.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Composing typed Either errors without exceptions',
        lang: 'scala',
        code: 'def parsePort(raw: String): Either[String, Int] =\n  raw.toIntOption.toRight("not an int").filterOrElse(p => p > 0 && p < 65536, "out of range")',
        note: 'Keeps validation failures pure, composable, and visible in the return signature.',
      },
    ],
    productionChecklist: [
      'Isolate blocking JDBC/HTTP calls onto a dedicated bounded thread pool separate from compute Futures.',
      'Wrap Java null returns at boundaries in Option(...) immediately.',
      'Use immutable collections and explicit Either/Result error ADTs in domain APIs.',
    ],
    relatedExtra: [{ toId: 'bigquery', kind: 'related' }],
  },
  elixir: {
    aliasesExtra: ['ex', 'phoenix', 'otp'],
    whenNotExtra: [
      'Tight numerical SIMD/matrix loops where C++, Rust, or Python+NumPy/PyTorch run orders of magnitude faster.',
    ],
    pitfallsExtra: [
      {
        title: 'Single GenServer bottleneck serializing unrelated requests',
        detail:
          'One global named GenServer processes messages sequentially; shard by entity key via Registry/DynamicSupervisor or use ETS.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Supervisor', meaning: 'Monitors child processes with :one_for_one / :rest_for_one restart policies.' },
      { term: 'ETS', meaning: 'In-memory concurrent key-value table shared across BEAM processes.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Fault-tolerant GenServer state with explicit timeout',
        lang: 'elixir',
        code: 'defmodule RateBucket do\n  use GenServer\n\n  def init(limit), do: {:ok, %{limit: limit, count: 0}}\n\n  def handle_call(:allow, _from, %{limit: max, count: c} = state) when c < max do\n    {:reply, true, %{state | count: c + 1}}\n  end\n  def handle_call(:allow, _from, state), do: {:reply, false, state}\nend',
        note: 'Pattern matching on state keeps message handlers concise and isolated.',
      },
    ],
    productionChecklist: [
      'Ensure no single global GenServer serializes hot multi-tenant requests—shard per key or use ETS.',
      'Bound message mailbox growth with backpressure and synchronous `GenServer.call` timeouts.',
      'Persist durable state outside volatile process memory before acknowledging critical work.',
    ],
    relatedExtra: [{ toId: 'distributed-systems', kind: 'related' }],
  },
  sql: {
    aliasesExtra: ['ansi sql', 'ddl', 'dml'],
    whenNotExtra: [
      'Deep graph path traversals (5+ arbitrary hops) or unstructured full-text relevance ranking.',
    ],
    pitfallsExtra: [
      {
        title: 'Wrapping indexed columns in functions inside WHERE clauses',
        detail:
          'WHERE LOWER(email) = ... disables plain B-Tree index lookup unless you create an expression index.',
      },
    ],
    cheatSheetExtra: [
      { term: 'CTE (WITH ...)', meaning: 'Named temporary query block improving readability of multi-step joins.' },
      { term: 'ROW_NUMBER() OVER (...)', meaning: 'Ranks rows within each partition without collapsing duplicates.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Top-1 latest event per user with ROW_NUMBER window',
        lang: 'sql',
        code: 'with ranked as (\n  select user_id, event_type, created_at,\n         row_number() over (partition by user_id order by created_at desc) as rn\n  from user_events\n)\nselect user_id, event_type, created_at\nfrom ranked\nwhere rn = 1;',
        note: 'Cleanly extracts per-group top rows in a single relational pass.',
      },
    ],
    productionChecklist: [
      'Always parameterize user inputs via bind variables ($1 / ?)—never concatenate SQL strings.',
      'Use keyset pagination (WHERE id > $last_id) instead of large OFFSET scans on deep tables.',
      'Verify query plans on realistic row counts before deploying new filters or joins.',
    ],
    relatedExtra: [
      { toId: 'bigquery', kind: 'pairs_with' },
      { toId: 'clickhouse', kind: 'pairs_with' },
      { toId: 'duckdb', kind: 'pairs_with' },
      { toId: 'sqlite', kind: 'pairs_with' },
    ],
  },
  dart: {
    aliasesExtra: ['dart3', 'flutter dart'],
    whenNotExtra: [
      'Server-side systems infrastructure where Go, Rust, or JVM runtimes dominate tooling and libraries.',
    ],
    pitfallsExtra: [
      {
        title: 'Passing giant non-sendable graphs across Isolate.run',
        detail:
          'Cloning huge complex objects across isolate boundaries adds serialization pauses unless using TransferableTypedData.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Isolate.run', meaning: 'Executes heavy CPU parsing off the UI isolate cleanly with Dart 3.' },
      { term: 'sealed class', meaning: 'Enables exhaustive switch expressions over state variants.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Offloading JSON decode with Isolate.run',
        lang: 'dart',
        code: 'import \'dart:convert\';\nimport \'dart:isolate\';\n\nFuture<List<dynamic>> parseLargeJson(String raw) {\n  return Isolate.run(() => jsonDecode(raw) as List<dynamic>);\n}',
        note: 'Keeps the 60/120fps UI frame budget clear during multi-megabyte JSON parsing.',
      },
    ],
    productionChecklist: [
      'Offload heavy JSON decoding, crypto, or image parsing to `Isolate.run` so UI frames stay smooth.',
      'Check `mounted` before using `BuildContext` after `await` gaps.',
      'Keep `late` declarations minimal and validate external JSON explicitly at boundaries.',
    ],
    relatedExtra: [
      { toId: 'android', kind: 'related' },
      { toId: 'ios', kind: 'related' },
    ],
  },
};
