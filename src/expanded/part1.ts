import type { TechSkillDef } from '../types.js';

export const EXPANDED_SKILL_BASE_PART1: readonly TechSkillDef[] = [
  {
    id: 'html',
    name: 'HTML',
    lexiconName: 'HTML',
    kind: 'language',
    categoryIds: ['frontend', 'language'],
    aliases: ['html5', 'semantic html'],
    summary:
      'Standard markup language for structuring web documents, landmarks, and accessible DOM trees.',
    description:
      'HTML (HyperText Markup Language) defines the structural semantics of the web. Modern HTML5 provides native landmarks, form controls, dialog elements, and accessibility primitives that screen readers, search engines, and browsers rely on.',
    whenToUse: [
      'Structuring semantic web pages, forms, dialogs, and interactive document landmarks',
      'Providing native keyboard navigation and ARIA-free accessibility defaults',
    ],
    whenNot: ['Encoding visual presentation or layout logic that belongs in CSS'],
    pitfalls: [
      {
        title: 'Div soup over native semantics',
        detail:
          'Replacing <button>, <nav>, or <dialog> with styled <div> elements breaks keyboard focus and screen readers.',
      },
      {
        title: 'Unlabeled form controls',
        detail:
          'A placeholder is not a label; use a connected <label> so the control has a stable accessible name.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do semantic HTML landmarks improve accessibility and SEO compared to generic divs?',
        notes:
          'Discuss Accessibility Tree generation, landmark navigation, and native focus behavior.',
      },
    ],
    cheatSheet: [
      {
        term: '<dialog>',
        meaning: 'Native modal/non-modal dialog element with focus trapping and ::backdrop',
      },
      {
        term: 'inert',
        meaning: 'Attribute that removes an element subtree from focus and assistive tech',
      },
    ],
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
    related: [
      { toId: 'css', kind: 'pairs_with' },
      { toId: 'javascript', kind: 'pairs_with' },
      { toId: 'react', kind: 'related' },
    ],
  },
  {
    id: 'css',
    name: 'CSS',
    lexiconName: 'CSS',
    kind: 'language',
    categoryIds: ['frontend', 'language'],
    aliases: ['css3', 'cascading style sheets'],
    summary:
      'Stylesheet language governing layout, typography, responsive design, and animations on the web.',
    description:
      'CSS (Cascading Style Sheets) controls visual layout and presentation across viewports. Modern CSS includes Grid, Flexbox, Custom Properties (variables), Container Queries, :has(), and View Transitions.',
    whenToUse: [
      'Building responsive, fluid layouts with Grid, Flexbox, and Container Queries',
      'Implementing design tokens with CSS custom properties and hardware-accelerated transitions',
    ],
    whenNot: [
      'Mutating layout geometries on every animation frame instead of using transform/opacity',
    ],
    pitfalls: [
      {
        title: 'Specificity wars and !important escalation',
        detail:
          'Deeply nested selectors make overrides brittle; use CSS layers (@layer), BEM, or scoped modules.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Explain the CSS cascade, specificity, and how Container Queries differ from Media Queries.',
        notes:
          'Cover origin/layer order, (id, class, type) specificity tuples, and component-level sizing.',
      },
    ],
    cheatSheet: [
      {
        term: '@container',
        meaning: 'Queries a parent container’s dimensions rather than the global viewport',
      },
      {
        term: 'isolation: isolate',
        meaning: 'Creates a new stacking context without needing z-index positioning',
      },
    ],
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
    related: [
      { toId: 'html', kind: 'pairs_with' },
      { toId: 'tailwind', kind: 'related' },
    ],
  },
  {
    id: 'redux',
    name: 'Redux',
    lexiconName: 'Redux',
    kind: 'library',
    categoryIds: ['frontend'],
    aliases: ['redux toolkit', 'rtk', 'rtk query'],
    summary:
      'Predictable state container for JavaScript apps built around unidirectional data flow and reducers.',
    description:
      'Redux centralizes complex client state in a single store updated via pure reducer functions. Modern Redux Toolkit (RTK) eliminates boilerplate with Immer-powered slices and RTK Query for server caching.',
    whenToUse: [
      'Complex client-side workflows shared across many distant UI subtrees with time-travel debugging needs',
      'Deterministic state machines where every state transition must be auditable',
    ],
    whenNot: [
      'Simple server-fetched CRUD state better handled by React Query/SWR or local component state',
    ],
    pitfalls: [
      {
        title: 'Mirroring all server and form state in global slices',
        detail:
          'Bloats reducers and triggers unnecessary re-renders when selectors are not memoized.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'When does a React application genuinely need Redux vs Context or server-cache libraries?',
        notes: 'Distinguish high-frequency cross-tree client state from async server cache.',
      },
    ],
    cheatSheet: [
      {
        term: 'createSlice',
        meaning: 'RTK helper generating action creators and Immer-backed reducers',
      },
      {
        term: 'createSelector',
        meaning: 'Memoized selector preventing derived-state recalculation',
      },
    ],
    docsUrl: 'https://redux-toolkit.js.org',
    related: [
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'typescript', kind: 'pairs_with' },
    ],
  },
  {
    id: 'webpack',
    name: 'Webpack',
    lexiconName: 'Webpack',
    kind: 'tool',
    categoryIds: ['frontend', 'devops'],
    aliases: ['webpack 5', 'module federation'],
    summary:
      'Battle-tested module bundler for JavaScript applications with code splitting and Module Federation.',
    description:
      'Webpack traverses dependency graphs to bundle scripts, styles, and assets for browser delivery. It pioneered loader/plugin pipelines, dynamic code-splitting chunks, and micro-frontend Module Federation.',
    whenToUse: [
      'Large enterprise web builds relying on Module Federation or custom loader pipelines',
      'Maintaining and optimizing established React/Angular build pipelines',
    ],
    whenNot: ['Greenfield projects where Vite or Rspack offer sub-second dev server startup'],
    pitfalls: [
      {
        title: 'Unbounded vendor chunks',
        detail:
          'Failing to configure splitChunks or barrel-file tree-shaking ships megabytes of unused code.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do tree-shaking, code splitting, and content-hashed filenames work in a bundler?',
        notes:
          'Discuss ESM static analysis, dynamic import() boundaries, and immutable CDN caching.',
      },
    ],
    cheatSheet: [
      {
        term: 'Loaders',
        meaning: 'Transform non-JS files (TS, CSS, SVG) into valid modules before bundling',
      },
      {
        term: 'Module Federation',
        meaning: 'Runtime sharing of separately deployed micro-frontend bundles',
      },
    ],
    docsUrl: 'https://webpack.js.org',
    related: [
      { toId: 'vite', kind: 'alternative' },
      { toId: 'javascript', kind: 'depends_on' },
    ],
  },
  {
    id: 'electron',
    name: 'Electron',
    lexiconName: 'Electron',
    kind: 'framework',
    categoryIds: ['frontend', 'backend'],
    aliases: ['electronjs'],
    summary:
      'Cross-platform desktop framework combining Chromium rendering with a Node.js main process.',
    description:
      'Electron powers desktop applications like VS Code, Slack, and Linear by pairing a privileged Node.js main process with sandboxed Chromium renderer windows communicating over typed IPC.',
    whenToUse: [
      'Cross-platform desktop apps sharing a web codebase that need native OS menus, file system, or tray access',
    ],
    whenNot: ['Ultra-lightweight utilities where bundling a full Chromium runtime is prohibitive'],
    pitfalls: [
      {
        title: 'Exposing nodeIntegration in renderer processes',
        detail:
          'Always enable contextIsolation and expose a minimal preload bridge via contextBridge.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you secure IPC communication between Electron’s main and renderer processes?',
        notes:
          'Discuss contextIsolation, sandbox: true, preload scripts, and validating IPC senders.',
      },
    ],
    cheatSheet: [
      {
        term: 'Main Process',
        meaning: 'Privileged Node.js entry point managing OS windows and native APIs',
      },
      {
        term: 'contextBridge',
        meaning: 'Safely exposes whitelisted APIs from preload to the renderer window',
      },
    ],
    docsUrl: 'https://www.electronjs.org/docs/latest',
    related: [
      { toId: 'nodejs', kind: 'depends_on' },
      { toId: 'typescript', kind: 'pairs_with' },
    ],
  },
  {
    id: 'laravel',
    name: 'Laravel',
    lexiconName: 'Laravel',
    kind: 'framework',
    categoryIds: ['backend'],
    aliases: ['eloquent', 'laravel framework'],
    summary:
      'Full-stack PHP web framework with Eloquent ORM, queues, broadcasting, and first-party cloud tooling.',
    description:
      'Laravel brings expressive syntax and batteries-included productivity to PHP: Eloquent ActiveRecord ORM, Horizon Redis queues, Sanctum/Passport auth, migrations, and clean dependency injection.',
    whenToUse: [
      'Rapidly shipping full-stack SaaS backends and APIs in the PHP ecosystem with built-in queues and auth',
    ],
    whenNot: ['Ultra-low-latency streaming services better suited to Go or Rust'],
    pitfalls: [
      {
        title: 'Lazy-loading Eloquent N+1 queries in Blade/JSON resources',
        detail:
          'Enable Model::preventLazyLoading() in non-production to catch missing with() eager loads.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does Laravel’s Service Container and Queue worker lifecycle operate in production?',
        notes: 'Cover contextual binding, long-lived queue daemons, and Eloquent eager loading.',
      },
    ],
    cheatSheet: [
      {
        term: 'Eloquent',
        meaning: 'ActiveRecord ORM mapping database tables to expressive PHP models',
      },
      {
        term: 'Horizon',
        meaning: 'Redis-backed queue supervisor and telemetry dashboard for Laravel',
      },
    ],
    docsUrl: 'https://laravel.com/docs',
    related: [
      { toId: 'php', kind: 'depends_on' },
      { toId: 'mysql', kind: 'pairs_with' },
      { toId: 'redis', kind: 'pairs_with' },
    ],
  },
  {
    id: 'android',
    name: 'Android',
    lexiconName: 'Android',
    kind: 'platform',
    categoryIds: ['mobile'],
    aliases: ['android sdk', 'jetpack compose', 'android development'],
    summary:
      'Google’s mobile operating system and native SDK built with Kotlin, Jetpack Compose, and Coroutines.',
    description:
      'Native Android development targets billions of devices using Kotlin, Jetpack Compose declarative UI, ViewModel lifecycle management, Room SQLite persistence, and WorkManager background execution.',
    whenToUse: [
      'First-class Android apps needing deep OS integration, background services, or hardware sensors',
    ],
    whenNot: [
      'Simple cross-platform CRUD apps with a small team where Flutter or React Native suffices',
    ],
    pitfalls: [
      {
        title: 'Leaking Activity/Context references across configuration changes',
        detail:
          'Hold state in lifecycle-aware ViewModels and collect Flows with repeatOnLifecycle.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do Jetpack Compose recomposition and Android Activity/Fragment lifecycles interact?',
        notes:
          'Explain state hoisting, remember/rememberSaveable, and structured concurrency in ViewModelScope.',
      },
    ],
    cheatSheet: [
      {
        term: 'Jetpack Compose',
        meaning: 'Modern declarative UI toolkit for native Android interfaces',
      },
      {
        term: 'WorkManager',
        meaning: 'Deferrable, guaranteed background work scheduler respecting Doze mode',
      },
    ],
    docsUrl: 'https://developer.android.com',
    related: [
      { toId: 'kotlin', kind: 'depends_on' },
      { toId: 'ios', kind: 'related' },
      { toId: 'flutter', kind: 'alternative' },
    ],
  },
  {
    id: 'ios',
    name: 'iOS',
    lexiconName: 'iOS',
    kind: 'platform',
    categoryIds: ['mobile'],
    aliases: ['ios sdk', 'uikit', 'swiftui'],
    summary: 'Apple’s mobile platform powered by Swift, SwiftUI, UIKit, and GCD/Swift Concurrency.',
    description:
      'Native iOS engineering combines Swift, declarative SwiftUI (and UIKit interoperability), ARC memory management, and structured async/await concurrency to deliver 120Hz ProMotion mobile experiences.',
    whenToUse: [
      'High-craft iPhone and iPad apps leveraging Apple Silicon frameworks (CoreData, Metal, WidgetKit, Live Activities)',
    ],
    whenNot: ['Simultaneous web + Android + iOS launches with a single web-only engineering team'],
    pitfalls: [
      {
        title: 'Retain cycles in escaping closures and delegates',
        detail:
          'Always capture [weak self] in long-lived closures and mark delegate protocols AnyObject + weak.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does Automatic Reference Counting (ARC) differ from garbage collection, and how do Actors prevent data races?',
        notes:
          'Cover strong/weak/unowned references, @MainActor UI isolation, and SwiftUI @State/@Observable.',
      },
    ],
    cheatSheet: [
      {
        term: 'ARC',
        meaning:
          'Compile-time reference counting that deterministically frees unreferenced objects',
      },
      {
        term: '@MainActor',
        meaning: 'Compile-time guarantee that UI mutations execute on the main thread',
      },
    ],
    docsUrl: 'https://developer.apple.com/ios/',
    related: [
      { toId: 'swift', kind: 'depends_on' },
      { toId: 'android', kind: 'related' },
      { toId: 'react-native', kind: 'alternative' },
    ],
  },
  {
    id: 'cassandra',
    name: 'Apache Cassandra',
    lexiconName: 'Cassandra',
    kind: 'database',
    categoryIds: ['database', 'data'],
    aliases: ['cassandra', 'cql', 'scylladb'],
    summary:
      'Masterless wide-column NoSQL store engineered for linear write scalability and multi-region availability.',
    description:
      'Apache Cassandra combines Dynamo-style consistent hashing with Bigtable LSM-tree storage. Every node is equal (no single primary), enabling continuous availability across data centers with tunable quorum consistency.',
    whenToUse: [
      'Write-heavy, petabyte-scale time-series, messaging, or audit workloads requiring multi-region active-active replication',
    ],
    whenNot: ['Ad-hoc relational joins, multi-table ACID transactions, or small datasets'],
    pitfalls: [
      {
        title: 'Unbounded partitions and tombstone accumulation',
        detail:
          'Designing partition keys with skewed cardinality or heavy deletes degrades read latencies via tombstone scans.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Explain Cassandra’s write path (Memtable, CommitLog, SSTable) and how tunable consistency (R + W > N) works.',
        notes:
          'Cover sequential append speed, compaction strategies, hinted handoffs, and read repair.',
      },
    ],
    cheatSheet: [
      {
        term: 'Partition Key',
        meaning: 'Hashed key determining which ring node replica set owns the row',
      },
      {
        term: 'LOCAL_QUORUM',
        meaning: 'Majority ack within the local datacenter for low-latency strong reads/writes',
      },
    ],
    docsUrl: 'https://cassandra.apache.org/doc/latest/',
    related: [
      { toId: 'dynamodb', kind: 'alternative' },
      { toId: 'postgresql', kind: 'related' },
    ],
  },
  {
    id: 'dynamodb',
    name: 'Amazon DynamoDB',
    lexiconName: 'DynamoDB',
    kind: 'database',
    categoryIds: ['database', 'cloud'],
    aliases: ['dynamodb', 'dynamo'],
    summary:
      'AWS managed serverless key-value and wide-column database delivering single-digit millisecond latency at any scale.',
    description:
      'DynamoDB partitions data by Partition Key (PK) and optional Sort Key (SK), supporting Global Tables, DynamoDB Streams, TTL, and single-table design patterns for predictable single-digit-ms performance.',
    whenToUse: [
      'High-throughput serverless or microservice workloads with well-known access patterns on AWS',
    ],
    whenNot: [
      'Analytical OLAP queries, arbitrary multi-column filtering, or complex relational joins',
    ],
    pitfalls: [
      {
        title: 'Hot partitions and Scan operations in production',
        detail:
          'Low-cardinality partition keys throttle a single storage partition; table Scans consume full RCUs.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you model a one-to-many relationship using DynamoDB single-table design and GSIs?',
        notes:
          'Discuss composite PK/SK overloading, Global vs Local Secondary Indexes, and eventual consistency.',
      },
    ],
    cheatSheet: [
      {
        term: 'PK + SK',
        meaning: 'Partition key routes to storage node; Sort key orders items within a partition',
      },
      {
        term: 'GSI',
        meaning: 'Global Secondary Index asynchronously projected with an alternate PK/SK',
      },
    ],
    docsUrl: 'https://docs.aws.amazon.com/dynamodb/',
    related: [
      { toId: 'aws', kind: 'depends_on' },
      { toId: 'cassandra', kind: 'alternative' },
    ],
  },
  {
    id: 'rabbitmq',
    name: 'RabbitMQ',
    lexiconName: 'RabbitMQ',
    kind: 'tool',
    categoryIds: ['data', 'backend', 'architecture'],
    aliases: ['amqp', 'rabbit mq'],
    summary:
      'Message broker implementing AMQP with flexible exchange routing, dead-letter queues, and per-message acks.',
    description:
      'RabbitMQ routes messages from publishers through exchanges (direct, topic, fanout, headers) into queues consumed by workers with fine-grained acknowledgments, retries, and dead-lettering.',
    whenToUse: [
      'Task queues, background job dispatch, and complex routing topologies with per-message delivery guarantees',
    ],
    whenNot: [
      'Long-retention event replay logs or multi-terabyte stream processing where Kafka excels',
    ],
    pitfalls: [
      {
        title: 'Unacked message buildup without prefetch limits',
        detail:
          'Omitting basic.qos prefetch floods a single consumer’s memory while other workers sit idle.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Compare RabbitMQ (smart broker, dumb consumer) with Apache Kafka (dumb broker, smart consumer).',
        notes:
          'Contrast exchange routing & destructive queue acks vs partitioned append logs & consumer offsets.',
      },
    ],
    cheatSheet: [
      {
        term: 'Exchange',
        meaning: 'Routes incoming messages to bound queues based on routing keys and type',
      },
      {
        term: 'DLX',
        meaning: 'Dead Letter Exchange capturing rejected or expired messages for inspection',
      },
    ],
    docsUrl: 'https://www.rabbitmq.com/docs',
    related: [
      { toId: 'kafka', kind: 'alternative' },
      { toId: 'microservices', kind: 'pairs_with' },
    ],
  },
  {
    id: 'bigquery',
    name: 'BigQuery',
    lexiconName: 'BigQuery',
    kind: 'database',
    categoryIds: ['data', 'cloud', 'database'],
    aliases: ['google bigquery', 'bq'],
    summary:
      'Google Cloud’s serverless, columnar enterprise data warehouse built on the Dremel execution engine.',
    description:
      'BigQuery separates compute slots (Dremel) from Colossus columnar storage over Jupiter petabit networking, enabling SQL analytics, federated queries, and BigQuery ML over petabytes without cluster sizing.',
    whenToUse: [
      'Serverless OLAP analytics, BI warehousing, and ELT pipelines with dbt on Google Cloud',
    ],
    whenNot: ['High-frequency transactional OLTP row updates or sub-50ms user-facing lookups'],
    pitfalls: [
      {
        title: 'SELECT * without partition or cluster pruning',
        detail:
          'In columnar storage, scanning all columns on unpartitioned tables multiplies bytes billed.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do partitioning and clustering work together in BigQuery to minimize bytes scanned?',
        notes: 'Explain date/ingestion-time partitions vs multi-column sort order within blocks.',
      },
    ],
    cheatSheet: [
      {
        term: 'Partitioning',
        meaning: 'Splits table segments by date/timestamp so queries prune entire date ranges',
      },
      {
        term: 'Clustering',
        meaning: 'Co-locates rows by up to 4 high-cardinality columns inside each partition',
      },
    ],
    docsUrl: 'https://cloud.google.com/bigquery/docs',
    related: [
      { toId: 'gcp', kind: 'depends_on' },
      { toId: 'snowflake', kind: 'alternative' },
      { toId: 'dbt', kind: 'pairs_with' },
    ],
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    lexiconName: 'SQLite',
    kind: 'database',
    categoryIds: ['database'],
    aliases: ['sqlite3', 'libsql', 'turso'],
    summary:
      'Embedded, zero-configuration, transactional SQL database engine stored in a single cross-platform file.',
    description:
      'SQLite is the most deployed database engine in the world. Running in-process without network hops, WAL-mode SQLite delivers microsecond reads and powers mobile apps, browsers, CLI tools, and edge replicas.',
    whenToUse: [
      'Mobile/desktop local persistence, local-first sync engines, embedded devices, and read-heavy single-node services',
    ],
    whenNot: ['Multi-node concurrent write clusters requiring distributed row-level locking'],
    pitfalls: [
      {
        title: 'Forgetting PRAGMA journal_mode=WAL and busy_timeout',
        detail:
          'Default rollback journal blocks concurrent readers during writes; WAL enables concurrent reads + single writer.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Why is SQLite in WAL mode so fast for read-heavy workloads compared to client-server databases?',
        notes:
          'Eliminates TCP/IPC serialization overhead—queries run in-process against page cache.',
      },
    ],
    cheatSheet: [
      {
        term: 'WAL Mode',
        meaning: 'Write-Ahead Logging allowing concurrent readers alongside an active writer',
      },
      {
        term: 'STRICT Tables',
        meaning: 'Enforces rigid column data types instead of SQLite’s historic type affinity',
      },
    ],
    docsUrl: 'https://www.sqlite.org/docs.html',
    related: [
      { toId: 'sql', kind: 'depends_on' },
      { toId: 'postgresql', kind: 'alternative' },
    ],
  },
  {
    id: 'clickhouse',
    name: 'ClickHouse',
    kind: 'database',
    categoryIds: ['database', 'data'],
    aliases: ['clickhouse db', 'mergetree'],
    summary:
      'High-performance columnar OLAP database engineered for real-time analytical queries over billions of rows.',
    description:
      'ClickHouse uses vectorized query execution, sparse primary indexes, and MergeTree storage engines with aggressive compression to aggregate billions of telemetry, log, or financial events in milliseconds.',
    whenToUse: [
      'Real-time customer-facing analytics dashboards, observability log/trace backends, and high-ingest event stores',
    ],
    whenNot: ['Point row updates/deletes (OLTP) or small transactional workloads'],
    pitfalls: [
      {
        title: 'High-frequency small single-row inserts',
        detail:
          'Each insert creates a storage part; batch inserts (10k–100k rows) or use async_insert to avoid "Too many parts".',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does ClickHouse’s sparse primary index (ORDER BY) differ from a PostgreSQL B-Tree index?',
        notes:
          'Indexes granules (every 8,192 rows) so the entire index fits in RAM for massive tables.',
      },
    ],
    cheatSheet: [
      {
        term: 'MergeTree',
        meaning: 'Core storage engine sorting data by primary key and merging parts in background',
      },
      {
        term: 'Materialized View',
        meaning: 'Insert-triggered incremental aggregation pipeline updating target tables',
      },
    ],
    docsUrl: 'https://clickhouse.com/docs',
    related: [
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'kafka', kind: 'pairs_with' },
    ],
  },
  {
    id: 'duckdb',
    name: 'DuckDB',
    kind: 'database',
    categoryIds: ['database', 'data'],
    aliases: ['duck db', 'motherduck'],
    summary:
      'In-process vectorized columnar SQL OLAP engine ("SQLite for analytics") querying Parquet, CSV, and Arrow directly.',
    description:
      'DuckDB embeds a state-of-the-art vectorized analytical SQL engine inside Python, Node, Go, or WASM processes, running complex aggregations over local Parquet/Arrow files or S3 buckets faster than distributed clusters on single-node datasets.',
    whenToUse: [
      'In-process data science pipelines, zero-copy Parquet/Arrow analytics, and browser WASM data apps',
    ],
    whenNot: ['High-concurrency transactional web backends with hundreds of simultaneous writers'],
    pitfalls: [
      {
        title: 'Materializing intermediate DataFrames instead of lazy relational queries',
        detail: 'Let DuckDB push down projections and filters directly into Parquet row groups.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why can in-process DuckDB outperform Spark on datasets under 100 GB?',
        notes:
          'Zero network shuffle, vectorized CPU cache locality, and direct Parquet predicate pushdown.',
      },
    ],
    cheatSheet: [
      {
        term: 'Vectorized Execution',
        meaning: 'Processes column chunks in CPU L1/L2 cache-sized vectors (~2048 values)',
      },
      {
        term: 'Zero-Copy Arrow',
        meaning: 'Queries Apache Arrow and Pandas memory buffers without serialization',
      },
    ],
    docsUrl: 'https://duckdb.org/docs/',
    related: [
      { toId: 'sqlite', kind: 'related' },
      { toId: 'pandas', kind: 'pairs_with' },
    ],
  },
  {
    id: 'jenkins',
    name: 'Jenkins',
    lexiconName: 'Jenkins',
    kind: 'tool',
    categoryIds: ['devops'],
    aliases: ['jenkinsfile', 'jenkins ci'],
    summary:
      'Self-hosted automation server for building, testing, and deploying software via declarative Groovy pipelines.',
    description:
      'Jenkins orchestrates CI/CD pipelines across distributed build agents using Jenkinsfiles and a vast plugin ecosystem, remaining a staple of enterprise on-prem and hybrid build infrastructure.',
    whenToUse: [
      'Self-hosted enterprise CI/CD requiring custom hardware runners, air-gapped networks, or complex matrix builds',
    ],
    whenNot: [
      'Cloud-native repositories where managed GitHub Actions or GitLab CI eliminate controller maintenance',
    ],
    pitfalls: [
      {
        title: 'Snowflake controller plugin sprawl',
        detail:
          'Unpinned plugins and UI-configured jobs drift rapidly; enforce declarative Jenkinsfiles and CasC.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you secure and scale a Jenkins controller with ephemeral Kubernetes build agents?',
        notes:
          'Never run builds on the controller node; use pod templates, credentials binding, and Shared Libraries.',
      },
    ],
    cheatSheet: [
      {
        term: 'Jenkinsfile',
        meaning: 'Version-controlled Declarative or Scripted Groovy pipeline definition',
      },
      { term: 'Agent / Node', meaning: 'Isolated worker environment executing pipeline stages' },
    ],
    docsUrl: 'https://www.jenkins.io/doc/',
    related: [
      { toId: 'ci-cd', kind: 'related' },
      { toId: 'github-actions', kind: 'alternative' },
    ],
  },
  {
    id: 'github-actions',
    name: 'GitHub Actions',
    lexiconName: 'GitHub Actions',
    kind: 'tool',
    categoryIds: ['devops'],
    aliases: ['gha', 'gh actions', 'github workflows'],
    summary:
      'Event-driven CI/CD and repository automation platform integrated natively into GitHub.',
    description:
      'GitHub Actions executes YAML workflows triggered by pushes, PRs, releases, or schedules across managed or self-hosted runners, supporting matrix builds, OIDC keyless cloud auth, and reusable workflows.',
    whenToUse: [
      'Automating tests, linting, container builds, and OIDC cloud deployments directly from GitHub repositories',
    ],
    whenNot: [
      'Complex multi-repo release DAGs requiring a dedicated GitOps controller like Argo CD',
    ],
    pitfalls: [
      {
        title: 'Using unpinned third-party actions and long-lived cloud secrets',
        detail:
          'Pin third-party actions to full commit SHAs and use OIDC federation instead of static AWS/GCP keys.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does OIDC federation in GitHub Actions eliminate static cloud deployment keys?',
        notes:
          'GitHub issues a short-lived signed JWT exchanged with AWS STS / GCP Workload Identity.',
      },
    ],
    cheatSheet: [
      {
        term: 'OIDC Token',
        meaning: 'Short-lived cryptographic identity assertion for keyless cloud deployments',
      },
      {
        term: 'Matrix Strategy',
        meaning: 'Fans out a job across multiple OS, language, or target combinations',
      },
    ],
    docsUrl: 'https://docs.github.com/en/actions',
    related: [
      { toId: 'ci-cd', kind: 'related' },
      { toId: 'git', kind: 'depends_on' },
      { toId: 'docker', kind: 'pairs_with' },
    ],
  },
  {
    id: 'helm',
    name: 'Helm',
    lexiconName: 'Helm',
    kind: 'tool',
    categoryIds: ['devops', 'cloud'],
    aliases: ['helm charts', 'helmfile'],
    summary:
      'Package manager for Kubernetes that templates, versions, and manages multi-resource application releases.',
    description:
      'Helm packages Kubernetes manifests into reusable Charts parameterized by values.yaml, handling atomic upgrades, rollbacks, dependency charts, and OCI registry distribution.',
    whenToUse: [
      'Packaging and deploying parameterized Kubernetes applications across dev, staging, and production clusters',
    ],
    whenNot: [
      'Simple environment overlays where plain Kustomize patches are clearer than Go templating',
    ],
    pitfalls: [
      {
        title: 'Over-templating YAML into unreadable Go template spaghetti',
        detail:
          'Keep templates declarative and validate rendered output in CI with helm template + kubeconform.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does Helm track release state inside a cluster, and how does helm rollback work?',
        notes:
          'Stored as versioned Kubernetes Secrets in the release namespace; rollback applies a prior revision.',
      },
    ],
    cheatSheet: [
      {
        term: 'values.yaml',
        meaning: 'Environment-specific configuration injected into Chart templates',
      },
      {
        term: 'helm upgrade --atomic',
        meaning: 'Automatically rolls back the release if pods fail readiness probes',
      },
    ],
    docsUrl: 'https://helm.sh/docs/',
    related: [
      { toId: 'kubernetes', kind: 'depends_on' },
      { toId: 'argocd', kind: 'pairs_with' },
    ],
  },
];
