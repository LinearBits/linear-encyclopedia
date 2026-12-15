import type { SkillEnrichmentPatch } from './types.js';

export const EXPANDED_PART1_ENRICHMENTS: Readonly<Record<string, SkillEnrichmentPatch>> = {
  html: {
    whenNotExtra: [
      'Building custom clickable `<div onClick>` controls instead of native `<button>` or `<a href>` interactive elements.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `<a>` without `href` or nested interactive controls',
        detail:
          'Putting a `<button>` inside an `<a>` or omitting `href` breaks Tab navigation and screen reader semantics.',
      },
    ],
    cheatSheetExtra: [
      { term: '<main> / <nav> / <header>', meaning: 'Landmark regions enabling single-key screen reader navigation.' },
      { term: 'aria-live="polite"', meaning: 'Announces dynamic status updates (toast, count) without stealing focus.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Accessible native modal dialog & form label',
        lang: 'html',
        code: '<dialog id="confirm-modal" aria-labelledby="modal-title">\n  <form method="dialog">\n    <h2 id="modal-title">Delete key?</h2>\n    <label for="reason">Reason</label>\n    <input id="reason" name="reason" required />\n    <button type="submit">Confirm</button>\n  </form>\n</dialog>',
        note: 'Native <dialog> handles Escape key closing, focus restoration, and top-layer stacking automatically.',
      },
    ],
    productionChecklist: [
      'Ensure every interactive control uses native `<button>`, `<a>`, `<input>`, or `<select>` with an accessible label.',
      'Declare explicit `width` and `height` attributes on `<img>` elements to eliminate layout shifts.',
      'Maintain a single semantic heading hierarchy (`<h1>` → `<h2>` → `<h3>`) and valid landmark regions.',
    ],
    icon: 'Code2',
  },
  css: {
    whenNotExtra: [
      'Driving JavaScript DOM animations via `top`/`left`/`width` instead of compositor-friendly `transform` and `opacity`.',
    ],
    pitfallsExtra: [
      {
        title: 'Flexbox children overflowing containers without `min-width: 0`',
        detail:
          'Flex items default to `min-width: auto`, preventing long code/URL strings from shrinking or truncating cleanly inside narrow columns.',
      },
    ],
    cheatSheetExtra: [
      { term: '@layer', meaning: 'Explicitly orders cascade specificity between reset, base tokens, and components.' },
      { term: 'min-width: 0', meaning: 'Allows flex/grid items to shrink below intrinsic content width cleanly.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Container query component card with cascade layers',
        lang: 'css',
        code: '@layer components {\n  .card-wrap { container-type: inline-size; }\n  .card { display: grid; gap: 0.75rem; }\n  @container (min-width: 30rem) {\n    .card { grid-template-columns: 1fr auto; align-items: center; }\n  }\n}',
        note: 'Adapts component layout to its container slot width regardless of viewport media queries.',
      },
    ],
    productionChecklist: [
      'Verify responsive wrapping at 320px width and 200% zoom without horizontal overflow (`min-width: 0`).',
      'Respect `prefers-reduced-motion: reduce` by disabling non-essential transitions and scroll animations.',
      'Verify WCAG AA contrast (4.5:1 text, 3:1 UI borders/icons) across both light and dark color schemes.',
    ],
    relatedExtra: [
      { toId: 'web-performance', kind: 'related' },
      { toId: 'figma', kind: 'pairs_with' },
    ],
    icon: 'Palette',
  },
  redux: {
    whenNotExtra: [
      'Storing raw form typing inputs locally owned by one component or duplicating server responses managed by TanStack Query.',
    ],
    pitfallsExtra: [
      {
        title: 'Non-serializable values (Promises, Dates, class instances) stored inside Redux state',
        detail:
          'Breaks DevTools time-travel, persistence, and RTK serializability checks; keep state strictly plain JSON data.',
      },
    ],
    cheatSheetExtra: [
      { term: 'createEntityAdapter', meaning: 'Normalizes `{ ids, entities }` collections with O(1) ID lookups.' },
      { term: 'RTK Query', meaning: 'Built-in Redux Toolkit server-cache slice replacing manual fetch thunks.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Typed Redux Toolkit slice + memoized selector',
        lang: 'typescript',
        code: 'const cartSlice = createSlice({\n  name: "cart",\n  initialState: { ids: [] as string[], byId: {} as Record<string, number> },\n  reducers: {\n    addItem(state, action: PayloadAction<string>) {\n      const id = action.payload;\n      if (!(id in state.byId)) state.ids.push(id);\n      state.byId[id] = (state.byId[id] ?? 0) + 1;\n    },\n  },\n});',
        note: 'Immer lets reducers write clear mutable-looking code while emitting pure immutable updates.',
      },
    ],
    productionChecklist: [
      'Normalize multi-item collections (`ids` + `entities` map) and memoize derived lists with `createSelector`.',
      'Keep Redux state strictly JSON-serializable (no functions, Maps, or DOM nodes).',
      'Offload remote API caching to RTK Query or TanStack Query rather than handwritten loading flags.',
    ],
    relatedExtra: [{ toId: 'tanstack-query', kind: 'alternative' }],
    icon: 'Layers',
  },
  webpack: {
    whenNotExtra: [
      'Simple static scripts or small Vite-compatible libraries where minimal bundling configuration saves hours.',
    ],
    pitfallsExtra: [
      {
        title: 'Using barrel `index.ts` re-exports without `sideEffects: false` breaking tree-shaking',
        detail:
          'Webpack keeps unreferenced sibling exports if any module could have import-time side effects.',
      },
    ],
    cheatSheetExtra: [
      { term: 'splitChunks', meaning: 'Extracts shared vendor/runtime modules into long-lived cached chunks.' },
      { term: '[contenthash]', meaning: 'Cache-busting filename hash changing only when chunk bytes change.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Long-term vendor chunk splitting with contenthash',
        lang: 'javascript',
        code: 'module.exports = {\n  output: { filename: "[name].[contenthash:8].js", clean: true },\n  optimization: {\n    runtimeChunk: "single",\n    splitChunks: { chunks: "all" },\n  },\n};',
        note: 'Extracts shared vendor deps and isolates runtime hashes so app edits preserve CDN cache hits.',
      },
    ],
    productionChecklist: [
      'Set `"sideEffects": false` on pure library packages and audit bundle sizes with `webpack-bundle-analyzer`.',
      'Emit `[contenthash]` filenames with `runtimeChunk: "single"` for deterministic CDN caching.',
      'Ensure production builds disable inline source maps or serve hidden source maps to error trackers only.',
    ],
    relatedExtra: [
      { toId: 'web-performance', kind: 'related' },
      { toId: 'typescript', kind: 'pairs_with' },
    ],
    icon: 'Boxes',
  },
  electron: {
    whenNotExtra: [
      'Thin single-screen tools where a progressive web app or lighter Tauri WebView binary cuts 100+ MB footprint.',
    ],
    pitfallsExtra: [
      {
        title: 'Allowing arbitrary `shell.openExternal(url)` or `<webview>` navigation without URL allowlists',
        detail:
          'An XSS bug combined with unvalidated `openExternal` (`file://` / `smb://`) turns into remote command execution; validate `https:` scheme first.',
      },
    ],
    cheatSheetExtra: [
      { term: 'contextIsolation: true', meaning: 'Separates preload script globals from untrusted renderer page scripts.' },
      { term: 'ipcMain.handle / ipcRenderer.invoke', meaning: 'Typed async request/response IPC channel across process boundary.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Hardened BrowserWindow + strict preload contextBridge',
        lang: 'typescript',
        code: '// main.ts\nconst win = new BrowserWindow({\n  webPreferences: {\n    contextIsolation: true,\n    nodeIntegration: false,\n    sandbox: true,\n    preload: path.join(__dirname, "preload.js"),\n  },\n});',
        note: 'Enforces Chromium sandboxing and blocks raw Node/Electron globals inside the renderer.',
      },
      {
        title: 'Validated IPC handler in main process',
        lang: 'typescript',
        code: '// preload.ts -> contextBridge.exposeInMainWorld("appApi", { openDoc: (id: string) => ipcRenderer.invoke("doc:open", id) });\nipcMain.handle("doc:open", async (event, id: unknown) => {\n  if (!isAllowedSender(event.senderFrame)) throw new Error("Untrusted frame");\n  if (typeof id !== "string" || !/^[a-z0-9-]+$/.test(id)) throw new Error("Invalid ID");\n  return readSafeDoc(id);\n});',
        note: 'Validates both IPC sender origin and payload schema inside the privileged main process.',
      },
    ],
    productionChecklist: [
      'Enforce `sandbox: true`, `contextIsolation: true`, and `nodeIntegration: false` on every `BrowserWindow`.',
      'Validate IPC sender URLs and payload types in `ipcMain.handle` before touching files or OS APIs.',
      'Intercept `will-navigate` and `setWindowOpenHandler` to restrict external links strictly to `https:`.',
    ],
    relatedExtra: [{ toId: 'web-security', kind: 'pairs_with' }],
    icon: 'MonitorSmartphone',
  },
  laravel: {
    whenNotExtra: [
      'Real-time bidirectional stateful game/collab servers better handled by persistent Go, Elixir, or Node WebSocket workers.',
    ],
    pitfallsExtra: [
      {
        title: 'Running long-lived Queue workers without memory limits or DB reconnect checks',
        detail:
          'Laravel queue workers stay booted across jobs; stale globals leak memory and dropped DB sockets fail jobs unless managed by Horizon/Supervisor.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Model::preventLazyLoading()', meaning: 'Throws immediately in dev/test on missing `with()` eager loads.' },
      { term: 'DB::afterCommit()', meaning: 'Dispatches queued jobs and webhooks only after SQL transaction commit.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Eager-loaded Eloquent query with post-commit job dispatch',
        lang: 'php',
        code: 'DB::transaction(function () use ($order): void {\n    $order->update(["status" => "confirmed"]);\n    SendReceiptJob::dispatch($order->id)->afterCommit();\n});\n$orders = Order::with(["customer:id,email", "items"])->paginate(25);',
        note: 'Eliminates N+1 queries and ensures workers never read uncommitted order state.',
      },
    ],
    productionChecklist: [
      'Enable `Model::shouldBeStrict(!app()->isProduction())` to catch N+1 lazy loads and silently discarded attributes.',
      'Run `php artisan config:cache`, `route:cache`, and `view:cache` during container image startup.',
      'Dispatch queued jobs with `->afterCommit()` and supervise Horizon workers with `--max-jobs` / `--max-time`.',
    ],
    relatedExtra: [{ toId: 'nginx', kind: 'pairs_with' }],
    icon: 'Server',
  },
  android: {
    whenNotExtra: [
      'Simple companion apps targeting iOS and Android simultaneously on a tight single-team React/Dart budget.',
    ],
    pitfallsExtra: [
      {
        title: 'Holding ViewModels without SavedStateHandle across OS process death',
        detail:
          'Backgrounded Android apps get killed under memory pressure; ViewModel survives rotation, not process death—persist drafts in SavedStateHandle or Room.',
      },
    ],
    cheatSheetExtra: [
      { term: 'repeatOnLifecycle(STARTED)', meaning: 'Stops upstream Flow collection cleanly when UI moves to background.' },
      { term: 'SavedStateHandle', meaning: 'Restores navigation args and transient UI state across OS process death.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Lifecycle-safe ViewModel StateFlow + Compose collection',
        lang: 'kotlin',
        code: '@Composable\nfun SkillScreen(vm: SkillViewModel) {\n  val state by vm.uiState.collectAsStateWithLifecycle()\n  LazyColumn {\n    items(state.items, key = { it.id }) { item -> SkillRow(item) }\n  }\n}',
        note: 'Stops Flow collection when backgrounded and stabilizes Compose diffing via `key = { it.id }`.',
      },
    ],
    productionChecklist: [
      'Collect Flows in Compose with `collectAsStateWithLifecycle()` so backgrounded screens stop work.',
      'Store critical screen arguments and unsaved drafts in `SavedStateHandle` or Room to survive process death.',
      'Run R8/ProGuard shrinking on release builds and test Baseline Profiles + StrictMode in CI.',
    ],
    relatedExtra: [{ toId: 'sqlite', kind: 'pairs_with' }],
    icon: 'Smartphone',
  },
  ios: {
    whenNotExtra: [
      'Android-first enterprise utilities or web-centric admin tools where native App Store review cycles add friction.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `ObservableObject` heavy properties causing whole-screen SwiftUI redraws',
        detail:
          'Prefer `@Observable` (iOS 17+) and split view structs into fine-grained subviews so unrelated state updates skip unchanged subtrees.',
      },
    ],
    cheatSheetExtra: [
      { term: '.task(id: ...)', meaning: 'SwiftUI modifier launching async Tasks tied automatically to view lifecycle and ID.' },
      { term: 'Keychain Services', meaning: 'Hardware-backed encrypted store for tokens and secrets (never UserDefaults).' },
    ],
    usageExamplesExtra: [
      {
        title: 'Lifecycle-canceled SwiftUI async load with .task(id:)',
        lang: 'swift',
        code: 'struct SkillDetailView: View {\n  let skillId: String\n  @State private var skill: Skill?\n\n  var body: some View {\n    ContentView(skill: skill)\n      .task(id: skillId) {\n        skill = try? await api.fetchSkill(id: skillId)\n      }\n  }\n}',
        note: 'Automatically cancels the previous fetch if `skillId` changes or the user pops the view.',
      },
    ],
    productionChecklist: [
      'Store auth tokens and cryptographic credentials in Keychain—never in `UserDefaults` or plists.',
      'Tie async loads to SwiftUI `.task(id:)` or cancel stored `Task` handles in `deinit`.',
      'Profile retention graphs and main-thread hangs with Xcode Instruments (Leaks & Time Profiler).',
    ],
    relatedExtra: [{ toId: 'sqlite', kind: 'pairs_with' }],
    icon: 'Smartphone',
  },
  cassandra: {
    whenNotExtra: [
      'Workloads needing flexible ad-hoc secondary indexes, multi-row ACID updates, or unbounded partition growth.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `ALLOW FILTERING` or large `BATCH` statements across distinct partitions',
        detail:
          'Cross-partition `BATCH` puts heavy coordinator coordination overhead on one node; `ALLOW FILTERING` scans the whole cluster.',
      },
    ],
    cheatSheetExtra: [
      { term: 'R + W > N', meaning: 'Strong quorum condition ensuring reads always intersect the newest write replica.' },
      { term: 'Time-Bucketed PK', meaning: 'Composite partition key `((tenant_id, day), ts)` preventing multi-GB unbounded partitions.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Time-bucketed CQL schema bounding partition growth',
        lang: 'sql',
        code: 'CREATE TABLE metrics_by_day (\n  tenant_id uuid,\n  day_bucket date,\n  ts timestamp,\n  metric_name text,\n  value double,\n  PRIMARY KEY ((tenant_id, day_bucket), ts, metric_name)\n) WITH CLUSTERING ORDER BY (ts DESC);',
        note: 'Splits infinite time-series streams into bounded daily partitions with fast newest-first scans.',
      },
      {
        title: 'Quorum read/write consistency guarantee',
        lang: 'sql',
        code: '-- With Replication Factor RF = 3:\nCONSISTENCY LOCAL_QUORUM;\nINSERT INTO metrics_by_day (tenant_id, day_bucket, ts, metric_name, value)\nVALUES (?, \'2026-11-29\', toTimestamp(now()), \'latency_ms\', 18.4) USING TTL 2592000;',
        note: 'Uses LOCAL_QUORUM (2/3 replicas) and TTL auto-expiration to avoid manual delete tombstones.',
      },
    ],
    productionChecklist: [
      'Bound every partition below ~100 MB (e.g., via date/hash buckets) and never run `ALLOW FILTERING` in prod.',
      'Run scheduled `nodetool repair` within `gc_grace_seconds` to avoid resurrected ("zombie") deleted data.',
      'Use TTL expirations for time-series data rather than mass `DELETE` statements that pile up tombstones.',
    ],
    relatedExtra: [
      { toId: 'distributed-systems', kind: 'related' },
      { toId: 'kafka', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  dynamodb: {
    whenNotExtra: [
      'Complex reporting joins, fuzzy text search, or rapidly shifting ad-hoc query dimensions.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `ConditionExpression`-less overwrites on concurrent balances or quotas',
        detail:
          'Unconditional `PutItem` silently clobbers concurrent updates; enforce optimistic concurrency with `attribute_not_exists` or `version = :expected`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'ConditionExpression', meaning: 'Atomic server-side precondition enforcing uniqueness or optimistic locking.' },
      { term: 'DynamoDB Streams + TTL', meaning: 'Captures item changes and expires old rows automatically without write units.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Single-table item model + conditional idempotent put',
        lang: 'typescript',
        code: 'await ddb.send(new PutItemCommand({\n  TableName: "app_main",\n  Item: {\n    PK: { S: `USER#${userId}` },\n    SK: { S: `ORDER#${orderId}` },\n    status: { S: "PENDING" },\n  },\n  ConditionExpression: "attribute_not_exists(PK)",\n}));',
        note: 'Colocates a user’s orders in one partition and blocks duplicate creations atomically.',
      },
      {
        title: 'Optimistic concurrency update using version attribute',
        lang: 'typescript',
        code: 'await ddb.send(new UpdateItemCommand({\n  TableName: "app_main",\n  Key: { PK: { S: `ACCT#${id}` }, SK: { S: "META" } },\n  UpdateExpression: "SET balance = balance - :amt, ver = ver + :one",\n  ConditionExpression: "ver = :expected AND balance >= :amt",\n  ExpressionAttributeValues: { ":amt": { N: "50" }, ":one": { N: "1" }, ":expected": { N: String(v) } },\n}));',
        note: 'Prevents negative balances and lost-update races across concurrent invocations.',
      },
    ],
    productionChecklist: [
      'Design partition keys for high cardinality (never put all writes under a single hot `PK`) and ban `Scan` in hot paths.',
      'Enable Point-in-Time Recovery (PITR) and DynamoDB TTL for ephemeral session/idempotency records.',
      'Guard concurrent mutations with `ConditionExpression` optimistic version checks.',
    ],
    relatedExtra: [
      { toId: 'lambda', kind: 'pairs_with' },
      { toId: 'serverless', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  rabbitmq: {
    whenNotExtra: [
      'Multi-consumer independent historical replay from arbitrary past offsets (Kafka’s immutable log wins there).',
    ],
    pitfallsExtra: [
      {
        title: 'Infinite immediate requeue (`basic.nack(requeue=true)`) on poison messages',
        detail:
          'A crashing payload loops at 100% CPU forever; reject without requeue (`requeue=false`) into a Dead-Letter Exchange with bounded TTL retry queues.',
      },
    ],
    cheatSheetExtra: [
      { term: 'basic.qos(prefetch=N)', meaning: 'Limits unacked deliveries per worker so fast workers do not starve.' },
      { term: 'Quorum Queues', meaning: 'Raft-replicated durable queues replacing deprecated classic mirrored queues.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Bounded prefetch + dead-letter queue topology (Node amqplib)',
        lang: 'javascript',
        code: 'await ch.assertExchange("orders.dlx", "direct", { durable: true });\nawait ch.assertQueue("orders.dlq", { durable: true });\nawait ch.bindQueue("orders.dlq", "orders.dlx", "orders");\nawait ch.assertQueue("orders.work", {\n  durable: true,\n  arguments: { "x-queue-type": "quorum", "x-dead-letter-exchange": "orders.dlx" },\n});\nawait ch.prefetch(16);',
        note: 'Configures Raft-backed quorum durability, bounded worker prefetch, and automatic dead-letter routing.',
      },
      {
        title: 'Safe consumer ack / dead-letter nack flow',
        lang: 'javascript',
        code: 'ch.consume("orders.work", async (msg) => {\n  try {\n    await handleOrder(JSON.parse(msg.content.toString()));\n    ch.ack(msg);\n  } catch (err) {\n    // Route poison/failed payload to DLX instead of infinite requeue loop\n    ch.nack(msg, false, false);\n  }\n});',
        note: 'Prevents toxic payloads from infinitely spinning worker CPUs.',
      },
    ],
    productionChecklist: [
      'Always set `channel.prefetch(N)` (never unbounded 0) and use Quorum Queues for durable production workloads.',
      'Attach Dead-Letter Exchanges (`x-dead-letter-exchange`) and never blindly loop `nack(..., requeue=true)`.',
      'Enable Publisher Confirms (`confirmChannel`) before reporting durable enqueue success.',
    ],
    relatedExtra: [
      { toId: 'event-driven', kind: 'pairs_with' },
      { toId: 'nodejs', kind: 'pairs_with' },
    ],
    icon: 'Radio',
  },
  bigquery: {
    whenNotExtra: [
      'Sub-100ms user-facing API point lookups or high-frequency single-row mutations.',
    ],
    pitfallsExtra: [
      {
        title: 'Putting non-partition functions around partition filters (`DATE(created_at) = ...`)',
        detail:
          'Wrapping a `TIMESTAMP` partition column in a transform or ignoring `require_partition_filter` can defeat partition pruning and scan full multi-TB tables.',
      },
    ],
    cheatSheetExtra: [
      { term: 'require_partition_filter', meaning: 'Rejects accidental full-table analytical queries lacking a partition predicate.' },
      { term: 'BI Engine / Materialized Views', meaning: 'Sub-second cached/pre-aggregated acceleration for repeated dashboard queries.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Partitioned + clustered DDL preventing full-table scans',
        lang: 'sql',
        code: 'CREATE TABLE analytics.events (\n  event_id   STRING NOT NULL,\n  tenant_id  STRING NOT NULL,\n  event_ts   TIMESTAMP NOT NULL,\n  event_name STRING\n)\nPARTITION BY DATE(event_ts)\nCLUSTER BY tenant_id, event_name\nOPTIONS (require_partition_filter = true);',
        note: 'Forces every query to supply a partition bound while clustering fast per-tenant filters inside partitions.',
      },
      {
        title: 'Cost-checked partitioned + clustered query',
        lang: 'sql',
        code: 'SELECT event_name, COUNT(*) AS hits\nFROM analytics.events\nWHERE event_ts >= TIMESTAMP("2026-11-22") AND tenant_id = "acme"\nGROUP BY event_name;',
        note: 'Projects only needed columns and prunes both date partitions and tenant cluster blocks.',
      },
    ],
    productionChecklist: [
      'Set `require_partition_filter = true` on large multi-terabyte fact tables and cluster by top filter columns.',
      'Project explicit columns (never `SELECT *`) and run dry-run byte estimates on automated reports.',
      'Configure project/user custom byte-billed quotas and slot reservations to guard against runaway BI queries.',
    ],
    relatedExtra: [
      { toId: 'sql', kind: 'depends_on' },
      { toId: 'iceberg', kind: 'related' },
    ],
    icon: 'Database',
  },
  sqlite: {
    whenNotExtra: [
      'Multi-server horizontally scaled API fleets writing simultaneously over a shared NFS network filesystem (NFS file locking corrupts SQLite).',
    ],
    pitfallsExtra: [
      {
        title: 'Putting SQLite databases on NFS/EFS network mounts across pods',
        detail:
          'POSIX advisory locks on network filesystems are unreliable; run SQLite on local block disk or replicated edge layers (Litestream/LiteFS/Turso).',
      },
    ],
    cheatSheetExtra: [
      { term: 'PRAGMA busy_timeout = 5000', meaning: 'Waits cleanly up to 5s on write lock contention instead of failing immediately with SQLITE_BUSY.' },
      { term: 'VACUUM INTO / .backup', meaning: 'Creates an atomic, consistent live hot backup without stopping readers.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Production SQLite WAL + foreign-key initialization pragmas',
        lang: 'sql',
        code: 'PRAGMA journal_mode = WAL;\nPRAGMA synchronous = NORMAL;\nPRAGMA busy_timeout = 5000;\nPRAGMA foreign_keys = ON;\nPRAGMA temp_store = MEMORY;',
        note: 'Enables concurrent readers alongside one writer, enforces FK constraints, and eliminates immediate busy errors.',
      },
    ],
    productionChecklist: [
      'Enable `journal_mode=WAL`, `synchronous=NORMAL`, `busy_timeout=5000`, and `foreign_keys=ON` on every connection.',
      'Use separate read-only connection pool + single serialized writer connection to avoid `SQLITE_BUSY`.',
      'Stream continuous backups using `VACUUM INTO` or Litestream—never copy raw `.db` files without `.wal` coordination.',
    ],
    relatedExtra: [
      { toId: 'duckdb', kind: 'related' },
      { toId: 'c', kind: 'related' },
    ],
    icon: 'Database',
  },
  clickhouse: {
    lexiconName: 'ClickHouse',
    whenNotExtra: [
      'Frequent single-row ACID `UPDATE`/`DELETE` mutations or distributed cross-row foreign-key constraints.',
    ],
    pitfallsExtra: [
      {
        title: 'Selecting a non-monotonic or low-filter first column in `ORDER BY` primary key',
        detail:
          'ClickHouse’s sparse index scans ranges efficiently ONLY on prefixes of the `ORDER BY` key; put low-to-medium cardinality tenant/event filters ahead of timestamps.',
      },
    ],
    cheatSheetExtra: [
      { term: 'ReplacingMergeTree', meaning: 'Deduplicates rows sharing the same sorting key asynchronously during background merges.' },
      { term: 'LowCardinality(String)', meaning: 'Dictionary-encodes repeated string columns for huge RAM and scan savings.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Fast telemetry table with LowCardinality + TTL retention',
        lang: 'sql',
        code: 'CREATE TABLE logs (\n  service    LowCardinality(String),\n  level      LowCardinality(String),\n  ts         DateTime64(3),\n  trace_id   String,\n  message    String\n) ENGINE = MergeTree\nPARTITION BY toYYYYMM(ts)\nORDER BY (service, level, ts)\nTTL toDateTime(ts) + INTERVAL 30 DAY;',
        note: 'Dictionary-encodes repeated service/level strings and aligns sparse primary index with common filters.',
      },
    ],
    productionChecklist: [
      'Batch inserts (10k+ rows per batch or `async_insert=1`) so MergeTree part counts never trigger `Too many parts`.',
      'Align `ORDER BY` key prefix with your highest-frequency `WHERE` filter columns.',
      'Pair `LowCardinality(String)` with TTL partition drops instead of expensive row-by-row `ALTER TABLE DELETE`.',
    ],
    relatedExtra: [
      { toId: 'observability', kind: 'pairs_with' },
      { toId: 'sql', kind: 'depends_on' },
    ],
    icon: 'Database',
  },
  duckdb: {
    lexiconName: 'DuckDB',
    whenNotExtra: [
      'Multi-tenant shared transactional OLTP backends with hundreds of concurrent internet writes.',
    ],
    pitfallsExtra: [
      {
        title: 'Running out of RAM on unspilled joins without setting `memory_limit` / `temp_directory`',
        detail:
          'Configure `SET memory_limit` and `temp_directory` when querying datasets larger than RAM so DuckDB spills smoothly to disk.',
      },
    ],
    cheatSheetExtra: [
      { term: 'read_parquet("s3://.../dt=*/")', meaning: 'Queries partitioned remote/local Parquet directly with predicate & column pushdown.' },
      { term: 'COPY (...) TO ... (FORMAT PARQUET)', meaning: 'Exports compressed columnar Parquet files directly from SQL queries.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Zero-copy analytical query over partitioned Parquet + Pandas',
        lang: 'python',
        code: 'import duckdb\n\ncon = duckdb.connect()\ncon.execute("SET memory_limit = \'4GB\';")\ntop = con.sql("""\n  SELECT country, COUNT(*) AS orders, SUM(amount) AS revenue\n  FROM read_parquet(\'data/orders/*.parquet\')\n  WHERE order_date >= DATE \'2026-11-01\'\n  GROUP BY country\n  ORDER BY revenue DESC\n""").df()',
        note: 'Pushes filters and column projections directly into Parquet row groups before building the result DataFrame.',
      },
    ],
    productionChecklist: [
      'Set explicit `memory_limit` and `temp_directory` for out-of-core execution on large datasets.',
      'Push filters and column projections into `read_parquet()` / Iceberg scans rather than loading whole files into Python.',
      'Use one writer process (or read-only mode `read_only=True` for concurrent readers) on persisted `.duckdb` files.',
    ],
    relatedExtra: [
      { toId: 'iceberg', kind: 'pairs_with' },
      { toId: 'dbt', kind: 'pairs_with' },
      { toId: 'sql', kind: 'depends_on' },
    ],
    icon: 'Database',
  },
  jenkins: {
    whenNotExtra: [
      'Modern GitHub/GitLab repositories wanting ephemeral zero-maintenance SaaS runners instead of patching a controller.',
    ],
    pitfallsExtra: [
      {
        title: 'Running contributor pull requests on static shared agents with access to deploy credentials',
        detail:
          'Never grant forked/untrusted PR jobs access to prod secrets or persistent mutable workspaces.',
      },
    ],
    cheatSheetExtra: [
      { term: 'JCasC', meaning: 'Jenkins Configuration as Code—version-controls controller setup cleanly in YAML.' },
      { term: 'withCredentials', meaning: 'Binds secrets strictly to scoped blocks and masks them in console logs.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Declarative Jenkinsfile with ephemeral container agent & test gate',
        lang: 'groovy',
        code: 'pipeline {\n  agent { docker { image "node:24.19.0-alpine" } }\n  options { timeout(time: 15, unit: "MINUTES"); disableConcurrentBuilds() }\n  stages {\n    stage("Test") { steps { sh "npm ci && npm test" } }\n  }\n  post { always { cleanWs() } }\n}',
        note: 'Runs each build inside an isolated container, bounds runtime, and cleans workspace artifacts afterward.',
      },
      {
        title: 'Scoped secret binding without leaking env in logs',
        lang: 'groovy',
        code: 'withCredentials([string(credentialsId: "registry-token", variable: "REG_TOKEN")]) {\n  sh "echo $REG_TOKEN | docker login ghcr.io -u bot --password-stdin"\n}',
        note: 'Masks credential output automatically and scopes the variable strictly inside the block.',
      },
    ],
    productionChecklist: [
      'Disable builds on the Jenkins controller node (`numExecutors: 0`) and run ephemeral container/K8s agents.',
      'Manage plugins and controller config via Jenkins Configuration as Code (JCasC) with locked plugin versions.',
      'Enforce `disableConcurrentBuilds()`, timeouts, and `cleanWs()` so stale artifacts never poison subsequent builds.',
    ],
    relatedExtra: [
      { toId: 'docker', kind: 'pairs_with' },
      { toId: 'git', kind: 'depends_on' },
    ],
    icon: 'Workflow',
  },
  'github-actions': {
    whenNotExtra: [
      'Long-running heavy GPU training jobs or proprietary hardware-in-the-loop rigs better run on dedicated self-hosted build fleets.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `pull_request_target` with `actions/checkout` on untrusted PR head ref',
        detail:
          'Executes attacker PR code with repository write permissions and secrets (`pwn request`); always use `pull_request` for untrusted code.',
      },
    ],
    cheatSheetExtra: [
      { term: 'concurrency:', meaning: 'Cancels superseded CI runs automatically on rapid PR pushes.' },
      { term: 'SHA-pinned uses:', meaning: 'Pins `uses: owner/action@<40-char-sha>` against upstream tag hijacking.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Least-privilege CI workflow with concurrency cancellation',
        lang: 'yaml',
        code: 'name: CI\non: [push, pull_request]\npermissions:\n  contents: read\nconcurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true\njobs:\n  test:\n    runs-on: ubuntu-latest\n    timeout-minutes: 15\n    steps:\n      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2\n      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4.4.0\n        with: { node-version-file: ".nvmrc", cache: "npm" }\n      - run: npm ci && npm test',
        note: 'Sets read-only `GITHUB_TOKEN`, cancels redundant PR pushes, pins action SHAs, and enforces a timeout.',
      },
      {
        title: 'Keyless OIDC cloud deploy step gated on protected environment',
        lang: 'yaml',
        code: 'deploy:\n  needs: test\n  environment: production\n  permissions: { id-token: write, contents: read }\n  runs-on: ubuntu-latest\n  steps:\n    - uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502\n      with: { role-to-assume: "${{ vars.DEPLOY_ROLE_ARN }}", aws-region: us-east-1 }',
        note: 'Obtains short-lived STS credentials only after protected environment approval and tests pass.',
      },
    ],
    productionChecklist: [
      'Set explicit least-privilege `permissions:` on every workflow and never mix `pull_request_target` with PR code checkout.',
      'Pin third-party actions to full 40-character commit SHAs and replace static cloud keys with OIDC federation.',
      'Configure `concurrency.cancel-in-progress` on PR branches and `timeout-minutes` on every job.',
    ],
    relatedExtra: [
      { toId: 'secrets-management', kind: 'pairs_with' },
      { toId: 'jenkins', kind: 'alternative' },
    ],
    icon: 'GitBranch',
  },
  helm: {
    whenNotExtra: [
      'One-off simple manifests or minor per-env flag overrides where plain Kustomize keeps diffs obvious without template magic.',
    ],
    pitfallsExtra: [
      {
        title: 'Omitting `helm diff` / schema validation before `helm upgrade`',
        detail:
          'Unquoted YAML strings (like `"no"` parsed as `false` or version numbers turned into floats) break pods at apply time; validate with `values.schema.json` and `kubeconform`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'values.schema.json', meaning: 'JSON Schema validating required types/enums before rendering templates.' },
      { term: 'helm rollback <rel> <rev>', meaning: 'Reverts Kubernetes resources cleanly to a previous release revision.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Safe atomic Helm upgrade with rendered lint check',
        lang: 'bash',
        code: 'helm lint ./charts/api -f values-prod.yaml\nhelm template api ./charts/api -f values-prod.yaml | kubeconform -strict\nhelm upgrade --install api ./charts/api \\\n  --namespace prod --atomic --timeout 5m -f values-prod.yaml',
        note: 'Validates templates against Kubernetes OpenAPI schemas locally before executing an atomic rollout.',
      },
      {
        title: 'Pre-upgrade DB migration hook Job manifest',
        lang: 'yaml',
        code: 'apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: "{{ include \"api.fullname\" . }}-migrate"\n  annotations:\n    "helm.sh/hook": pre-upgrade,pre-install\n    "helm.sh/hook-delete-policy": before-hook-creation',
        note: 'Runs schema migrations deterministically before updating Deployment pods.',
      },
    ],
    productionChecklist: [
      'Render and validate manifests in CI (`helm lint` + `helm template | kubeconform`) on every PR.',
      'Pass `--atomic` (or Argo CD sync waves) so failed readiness probes automatically halt or roll back.',
      'Define `values.schema.json` and never store unencrypted secrets inside committed `values.yaml` files.',
    ],
    relatedExtra: [{ toId: 'ci-cd', kind: 'pairs_with' }],
    icon: 'Boxes',
  },
  lambda: {
    whenNotExtra: [
      'Sustained steady-state high-RPS microservices or workloads exceeding 15-minute execution caps (ECS/Fargate/GKE cost far less).',
    ],
    pitfallsExtra: [
      {
        title: 'Opening new Postgres connections inside the handler on every Lambda burst',
        detail:
          'Concurrent Lambda invocations exhaust Postgres `max_connections` in seconds; route through RDS Proxy or HTTP-pooled serverless DBs.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Init Phase Reuse', meaning: 'Clients instantiated outside `handler()` persist across warm invocations.' },
      { term: 'Reserved Concurrency', meaning: 'Caps max parallel instances for a function to protect downstream DBs.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Warm-reused client + idempotent SQS partial batch failure',
        lang: 'typescript',
        code: 'const ddb = new DynamoDBClient({}); // initialized once per microVM cold start\n\nexport const handler = async (event: SQSEvent): Promise<SQSBatchResponse> => {\n  const batchItemFailures: SQSBatchResponse["batchItemFailures"] = [];\n  for (const record of event.Records) {\n    try { await processIdempotently(ddb, record); }\n    catch { batchItemFailures.push({ itemIdentifier: record.messageId }); }\n  }\n  return { batchItemFailures };\n};',
        note: 'Reuses TCP/TLS pools across warm calls and retries only failed SQS items instead of the entire batch.',
      },
      {
        title: 'Reserved concurrency + DLQ SAM/Terraform safeguard',
        lang: 'yaml',
        code: 'MyWorker:\n  Type: AWS::Serverless::Function\n  Properties:\n    Timeout: 30\n    MemorySize: 512\n    ReservedConcurrentExecutions: 25\n    DeadLetterQueue: { Type: SQS, TargetArn: !GetAtt WorkerDLQ.Arn }',
        note: 'Caps downstream fan-out to 25 concurrent workers and preserves poison events in a DLQ.',
      },
    ],
    productionChecklist: [
      'Hoist SDK, HTTP, and pooled DB clients outside the handler and route relational DB traffic through RDS Proxy.',
      'Configure `ReservedConcurrentExecutions` and SQS `ReportBatchItemFailures` + Dead-Letter Queues.',
      'Set timeouts matching downstream SLA and tree-shake bundles tightly to keep cold starts low.',
    ],
    relatedExtra: [
      { toId: 'nodejs', kind: 'pairs_with' },
      { toId: 'rate-limiting', kind: 'related' },
    ],
    icon: 'Zap',
  },
  serverless: {
    whenNotExtra: [
      'Stateful low-latency in-memory caches, long-lived TCP brokers, or predictable high-utilization batch clusters.',
    ],
    pitfallsExtra: [
      {
        title: 'Over-chaining synchronous FaaS → API Gateway → FaaS pipelines',
        detail:
          'Compounds cold starts, double-bills idle waiting time, and amplifies cascading timeout failures; orchestrate async with queues or Step Functions/Temporal.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Scale-to-Zero vs Provisioned', meaning: 'Trades zero idle cost against cold-start tail latency budgets.' },
      { term: 'Event-Driven Fan-out', meaning: 'Decouples producers from spiky downstream serverless consumers.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Async outbox/queue decoupling instead of synchronous FaaS chains',
        lang: 'text',
        code: 'Client -> API Function (validate + store order + enqueue SQS, ~25ms) -> 202 Accepted\n       -> Worker Function (process receipt/inventory idempotently with DLQ)',
        note: 'Keeps user-facing function latency low and isolates downstream retry delays.',
      },
      {
        title: 'Serverless Cloud Run container manifest with min-scale guard',
        lang: 'yaml',
        code: 'apiVersion: serving.knative.dev/v1\nkind: Service\nmetadata:\n  name: api-edge\n  annotations:\n    autoscaling.knative.dev/minScale: "1"\n    autoscaling.knative.dev/maxScale: "50"',
        note: 'Maintains 1 warm instance for latency-sensitive endpoints while retaining elastic burst scaling.',
      },
    ],
    productionChecklist: [
      'Compare steady-state unit economics vs container/VM clusters once baseline utilization passes ~40–50%.',
      'Enforce idempotency keys, max concurrency limits, and DLQs on every async event trigger.',
      'Set billing anomaly alarms so infinite retry loops or DDoS bursts cannot produce surprise cloud bills.',
    ],
    relatedExtra: [
      { toId: 'temporal', kind: 'pairs_with' },
      { toId: 'event-driven', kind: 'pairs_with' },
    ],
    icon: 'Cloud',
  },
  datadog: {
    whenNotExtra: [
      'Teams on tight infra budgets where Prometheus + Grafana + OpenTelemetry (Loki/Tempo) avoid high per-host/custom-metric SaaS spend.',
    ],
    pitfallsExtra: [
      {
        title: 'Shipping unmasked sensitive headers or unfiltered debug logs at peak traffic',
        detail:
          'Configure Datadog Agent/pipeline scrubbing rules for tokens/PII and log exclusion filters for noisy 200 healthchecks.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Unified Service Tagging', meaning: 'Consistent `env`, `service`, and `version` tags linking deploys across APM, logs, and RUM.' },
      { term: 'Log Exclusion Filter', meaning: 'Drops high-volume health-check noise before indexing while keeping metrics.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Inject trace_id + Unified Service Tagging into structured logs',
        lang: 'typescript',
        code: 'import tracer from "dd-trace";\ntracer.init({ logInjection: true, env: process.env.DD_ENV, service: "checkout", version: process.env.GIT_SHA });',
        note: 'Correlates APM flame graphs, runtime profiles, and JSON logs under exact deploy versions.',
      },
      {
        title: 'Terraform Datadog SLO burn-rate monitor',
        lang: 'hcl',
        code: 'resource "datadog_monitor" "api_slo_burn" {\n  name    = "[checkout] Error budget burn > 5x"\n  type    = "slo alert"\n  query   = "burn_rate(\"slo_abc123\").over(\"1h\").long_window(\"1h\").short_window(\"5m\") > 5"\n}',
        note: 'Pages on-call engineers based on real error-budget burn rate across short and long windows.',
      },
    ],
    productionChecklist: [
      'Tag every service identically with `env`, `service`, and `version` (git SHA) across APM, logs, and RUM.',
      'Scrub secrets/PII in Agent pipelines and configure log exclusion filters + custom-metric cardinality caps.',
      'Alert on SLO burn-rate monitors rather than noisy raw host CPU thresholds.',
    ],
    relatedExtra: [{ toId: 'sre', kind: 'pairs_with' }],
    icon: 'Activity',
  },
  bash: {
    whenNotExtra: [
      'Parsing nested JSON, maintaining state maps, or concurrent network calls—write Python or Go once scripts pass ~100 lines.',
    ],
    pitfallsExtra: [
      {
        title: 'Iterating over `$(ls)` or unquoted `$var` with spaces/globs',
        detail:
          'Filenames with spaces or `*` split and glob-expand disastrously; iterate `for f in ./*.log; do ... "$f" ...; done` cleanly.',
      },
    ],
    cheatSheetExtra: [
      { term: '"${var}"', meaning: 'Always double-quote expansions so spaces and empty strings never split arguments.' },
      { term: 'shellcheck', meaning: 'Static analyzer catching quoting, subshell, and POSIX traps before production.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Production fail-fast script with temp dir trap cleanup',
        lang: 'bash',
        code: '#!/usr/bin/env bash\nset -euo pipefail\n\nworkdir="$(mktemp -d)"\ncleanup() { rm -rf "$workdir"; }\ntrap cleanup EXIT\n\nfor file in "$@"; do\n  printf "Processing: %s\\n" "$file"\ndone',
        note: 'Handles spaces in filenames safely and deletes temporary directories even on failure.',
      },
      {
        title: 'Safe newline-delimited iteration without word splitting',
        lang: 'bash',
        code: 'while IFS= read -r -d \'\' path; do\n  echo "Found SQL: $path"\ndone < <(find ./db/migrations -name "*.sql" -print0)',
        note: 'NUL-delimited `-print0` + `read -r -d ""` works even on filenames containing spaces or newlines.',
      },
    ],
    productionChecklist: [
      'Begin production Bash scripts with `#!/usr/bin/env bash` and `set -euo pipefail` + `trap cleanup EXIT`.',
      'Pass all shell scripts through `shellcheck` in CI and double-quote every `"$variable"` expansion.',
      'Use `jq` or Python for structured JSON/YAML edits instead of brittle `sed`/`awk` regex scraping.',
    ],
    relatedExtra: [
      { toId: 'docker', kind: 'related' },
      { toId: 'ci-cd', kind: 'pairs_with' },
    ],
    icon: 'Terminal',
  },
  pandas: {
    whenNotExtra: [
      'Distributed multi-TB ETL pipelines or low-memory microservices where DuckDB, Polars, or Spark avoid OOM.',
    ],
    pitfallsExtra: [
      {
        title: 'Silent many-to-many row multiplication in `pd.merge()`',
        detail:
          'Pass `validate="one_to_one"` or `"many_to_one"` to `pd.merge()` so duplicate join keys fail loudly instead of inflating metrics.',
      },
    ],
    cheatSheetExtra: [
      { term: 'merge(..., validate=)', meaning: 'Asserts key uniqueness assumptions during joins to catch fan-out bugs.' },
      { term: 'method chaining (.assign)', meaning: 'Builds readable immutable transformation pipelines without copy warnings.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Validated merge + vectorized aggregation with PyArrow backend',
        lang: 'python',
        code: 'orders = pd.read_parquet("orders.parquet", dtype_backend="pyarrow")\nusers = pd.read_parquet("users.parquet", dtype_backend="pyarrow")\njoined = orders.merge(users[["id", "country"]], left_on="user_id", right_on="id", how="left", validate="many_to_one")\nsummary = joined.groupby("country", as_index=False)["amount"].sum()',
        note: 'Enforces join cardinality (`many_to_one`) and avoids slow boxed Python string columns.',
      },
    ],
    productionChecklist: [
      'Specify `validate=` on every `pd.merge()` call and assert expected row counts after joins.',
      'Replace `.iterrows()` / row `.apply()` loops with vectorized column expressions or DuckDB SQL.',
      'Prefer Parquet/Arrow storage over CSV to preserve dtypes and shrink memory by 3–10x.',
    ],
    relatedExtra: [
      { toId: 'machine-learning', kind: 'pairs_with' },
      { toId: 'scikit-learn', kind: 'pairs_with' },
    ],
    icon: 'Waves',
  },
  numpy: {
    whenNotExtra: [
      'Labeled relational joins and heterogeneous string/timestamp tables where Pandas or DuckDB fit far more naturally.',
    ],
    pitfallsExtra: [
      {
        title: 'Silent integer overflow or precision loss in fixed-width dtypes (`uint8`, `float16`)',
        detail:
          'Summing large `int32`/`uint8` arrays overflows quietly unless cast via `dtype=np.float64` or `np.int64`.',
      },
    ],
    cheatSheetExtra: [
      { term: 'arr.copy() vs view', meaning: 'Slices share memory buffers; call `.copy()` before mutating slices independently.' },
      { term: 'np.vectorize vs ufunc', meaning: '`np.vectorize` is a Python loop wrapper—use native ufuncs/einsum for real C speed.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Vectorized pairwise cosine similarity via matrix multiplication',
        lang: 'python',
        code: 'import numpy as np\n\ndef batch_cosine(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    A_norm = A / np.linalg.norm(A, axis=1, keepdims=True)\n    B_norm = B / np.linalg.norm(B, axis=1, keepdims=True)\n    return A_norm @ B_norm.T',
        note: 'Replaces nested Python loops with BLAS-accelerated matrix multiplication.',
      },
    ],
    productionChecklist: [
      'Assert expected `.shape` and `.dtype` at function boundaries to catch accidental `(N,) * (N, 1)` broadcasting bugs.',
      'Use `np.random.default_rng(seed)` isolated generators instead of legacy global `np.random.seed()`.',
      'Copy sliced arrays explicitly (`.copy()`) before in-place mutations if caller owns the source buffer.',
    ],
    relatedExtra: [
      { toId: 'pytorch', kind: 'related' },
      { toId: 'machine-learning', kind: 'pairs_with' },
    ],
    icon: 'Sigma',
  },
  'scikit-learn': {
    whenNotExtra: [
      'Unstructured deep learning on vision/audio/text tokens where PyTorch or Transformers are needed.',
    ],
    pitfallsExtra: [
      {
        title: 'Optimizing accuracy on 99:1 imbalanced fraud/churn datasets',
        detail:
          'Predicting the majority class scores 99% accuracy while catching zero positives; tune thresholds using PR-AUC, F1, or business cost matrices.',
      },
    ],
    cheatSheetExtra: [
      { term: 'StratifiedKFold', meaning: 'Preserves class balance across every cross-validation fold.' },
      { term: 'HistGradientBoostingClassifier', meaning: 'Built-in fast LightGBM-style histogram tree booster for large tabular data.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Leak-free ColumnTransformer + Pipeline for mixed tabular data',
        lang: 'python',
        code: 'from sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.ensemble import HistGradientBoostingClassifier\n\npre = ColumnTransformer([\n    ("num", Pipeline([("imp", SimpleImputer()), ("sc", StandardScaler())]), ["age", "tenure"]),\n    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan"]),\n])\nclf = Pipeline([("pre", pre), ("model", HistGradientBoostingClassifier(random_state=42))])',
        note: 'Prevents validation fold leakage and handles unseen category levels gracefully in production.',
      },
      {
        title: 'Nested/grouped cross-validation preventing entity leakage',
        lang: 'python',
        code: 'from sklearn.model_selection import GroupKFold, cross_val_score\nscores = cross_val_score(clf, X, y, groups=user_ids, cv=GroupKFold(n_splits=5), scoring="average_precision")',
        note: 'Keeps all rows from the same user strictly in train OR validation so identity cannot leak.',
      },
    ],
    productionChecklist: [
      'Wrap all imputers, scalers, and encoders inside a single `Pipeline` / `ColumnTransformer` before cross-validation.',
      'Use `GroupKFold` or `TimeSeriesSplit` whenever rows repeat per user or carry temporal order.',
      'Record exact scikit-learn version and feature schema metadata alongside serialized artifacts.',
    ],
    relatedExtra: [
      { toId: 'pandas', kind: 'pairs_with' },
      { toId: 'pytest', kind: 'related' },
    ],
    icon: 'BrainCircuit',
  },
  langchain: {
    whenNotExtra: [
      'Simple 1-step structured extraction or classification where calling the provider SDK + Zod/Pydantic directly eliminates abstraction overhead.',
    ],
    pitfallsExtra: [
      {
        title: 'Allowing unbounded recursive ReAct agent loops without max_iterations or budget caps',
        detail:
          'A confused model can spin through dozens of expensive tool calls; enforce strict step limits, timeouts, and human approval for destructive tools.',
      },
    ],
    cheatSheetExtra: [
      { term: 'with_structured_output', meaning: 'Binds a Zod/Pydantic schema directly to constrained model JSON output.' },
      { term: 'Checkpointer (LangGraph)', meaning: 'Persists agent graph state per thread so workflows resume or pause for human approval.' },
    ],
    usageExamplesExtra: [
      {
        title: 'Bounded structured-output chain with schema validation',
        lang: 'python',
        code: 'from pydantic import BaseModel\nfrom langchain_openai import ChatOpenAI\n\nclass TicketTriage(BaseModel):\n    severity: str\n    team: str\n\nllm = ChatOpenAI(model="gpt-4.1-mini", timeout=15).with_structured_output(TicketTriage)\nresult = llm.invoke(f"Classify ticket: {safe_text}")',
        note: 'Constrains output directly to a typed Pydantic contract with an explicit HTTP timeout.',
      },
      {
        title: 'LangGraph bounded agent loop with recursion_limit',
        lang: 'python',
        code: 'from langgraph.graph import StateGraph, END\n\n# Compile stateful workflow and cap maximum state transitions cleanly\napp = graph_builder.compile(checkpointer=postgres_saver)\nout = app.invoke({"query": user_q}, config={"recursion_limit": 8, "configurable": {"thread_id": tid}})',
        note: 'Persists state across turns while guaranteeing the agent halts within 8 graph transitions.',
      },
    ],
    productionChecklist: [
      'Cap agent `recursion_limit` / max tool hops and log raw rendered prompts + token counts per step.',
      'Authorize every tool call on the server using the authenticated user context—never trust LLM arguments.',
      'Pin LangChain/LangGraph versions and verify regression golden sets before upgrading packages.',
    ],
    relatedExtra: [
      { toId: 'python', kind: 'pairs_with' },
      { toId: 'vector-databases', kind: 'pairs_with' },
    ],
    icon: 'Workflow',
  },
};
