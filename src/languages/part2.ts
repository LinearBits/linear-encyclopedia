import type { TechSkillDef } from '../types.js';

export const LANGUAGES_PART2: readonly TechSkillDef[] = [
  {
    id: 'cpp',
    name: 'C++',
    lexiconName: 'C++',
    kind: 'language',
    categoryIds: ['language'],
    aliases: ['cplusplus'],
    summary: 'High-performance systems language for engines, trading, embedded, and OS work.',
    description:
      'C++ offers low-level control over memory and performance with zero-cost abstractions. Modern C++ (11–23) adds RAII, smart pointers, move semantics, and a stronger standard library. It remains the default for game engines, HFT, embedded, and performance-critical native code.',
    whenToUse: [
      'Latency-sensitive systems, engines, and native libraries where every cycle matters.',
      'Interfacing with OS/hardware APIs or extending codebases already written in C/C++.',
    ],
    whenNot: [
      'Typical web CRUD or application glue — memory safety and productivity costs are rarely worth it.',
    ],
    pitfalls: [
      {
        title: 'Manual memory mistakes',
        detail: 'Prefer RAII and smart pointers; raw `new`/`delete` is a smell in modern C++.',
      },
      {
        title: 'Undefined behavior',
        detail: 'Out-of-bounds, use-after-free, and data races can "work" until they do not.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain RAII and why it matters for resource safety.',
        notes: 'Acquire in constructors, release in destructors — exceptions still clean up.',
      },
      {
        prompt: 'Move semantics vs copy — what problem does `std::move` solve?',
        notes: 'Transfer ownership of resources without deep-copying expensive objects.',
      },
    ],
    cheatSheet: [
      { term: 'RAII', meaning: 'Resource lifetime tied to object lifetime via ctor/dtor.' },
      { term: 'smart pointer', meaning: '`unique_ptr`/`shared_ptr` automate ownership.' },
      {
        term: 'undefined behavior',
        meaning: 'The standard imposes no requirements — bugs can be silent.',
      },
    ],
    reviewPoints: [
      {
        point: 'RAII',
        detail:
          'Bind resource lifetime to object scope; prefer smart pointers over raw new/delete.',
      },
      {
        point: 'Move semantics',
        detail: 'Transfer ownership cheaply; understand lvalues vs rvalues.',
      },
      {
        point: 'Undefined behavior',
        detail: 'Memory errors and data races are UB — tools (ASan/TSan) catch many of them.',
      },
    ],
    related: [
      { toId: 'rust', kind: 'alternative' },
      { toId: 'concurrency', kind: 'related' },
      { toId: 'system-design', kind: 'related' },
    ],
    docsUrl: 'https://en.cppreference.com/',
    usageExamples: [
      {
        title: 'RAII unique_ptr',
        lang: 'cpp',
        code: '#include <memory>\n\nstd::unique_ptr<Widget> make_widget() {\n  return std::make_unique<Widget>("ok");\n}',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'csharp',
    name: 'C#',
    lexiconName: 'C#',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    aliases: ['csharp', 'dotnet', '.net'],
    summary: "Microsoft's language for .NET services, desktop apps, and Unity games.",
    description:
      'C# is a modern, strongly typed language on the .NET runtime. It powers ASP.NET web APIs, desktop apps, Unity games, and cloud services on Azure. Recent versions emphasize async/await, records, pattern matching, and high-performance spans.',
    whenToUse: [
      'ASP.NET backends, enterprise Windows/.NET shops, and Azure-centric services.',
      'Unity game logic or cross-platform .NET apps sharing domain code.',
    ],
    whenNot: ['Teams standardized on JVM/Node with no .NET ops or hiring pipeline.'],
    pitfalls: [
      {
        title: 'Async void',
        detail: 'Except event handlers, prefer `Task`/`ValueTask` so errors can be awaited.',
      },
      {
        title: 'IDisposable leaks',
        detail: 'Use `using`/`await using` for streams, clients, and other unmanaged resources.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does async/await work on the .NET thread pool?',
        notes: 'State machines + continuations; ConfigureAwait matters in library code.',
      },
      {
        prompt: 'Value types vs reference types in C#?',
        notes: 'structs vs classes; boxing; when records/readonly structs help.',
      },
    ],
    cheatSheet: [
      { term: 'async/await', meaning: 'Compiler-built state machines for non-blocking I/O.' },
      { term: 'LINQ', meaning: 'Composable query operators over sequences and IQueryable.' },
      { term: 'GC heap', meaning: 'Managed memory; finalizers/IDisposable for native resources.' },
    ],
    reviewPoints: [
      {
        point: 'async/await',
        detail:
          'Prefer Task-returning methods; avoid blocking `.Result`/`.Wait()` on UI/ASP.NET threads.',
      },
      {
        point: 'LINQ',
        detail: 'Deferred execution — materialize with ToList/ToArray when you need a snapshot.',
      },
      {
        point: 'IDisposable',
        detail: 'Deterministic cleanup for unmanaged resources via using declarations.',
      },
    ],
    related: [
      { toId: 'azure', kind: 'pairs_with' },
      { toId: 'java', kind: 'alternative' },
      { toId: 'microservices', kind: 'related' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
    usageExamples: [
      {
        title: 'Async HTTP call',
        lang: 'csharp',
        code: 'public async Task<string> FetchAsync(HttpClient http, string url)\n{\n    using var res = await http.GetAsync(url);\n    res.EnsureSuccessStatusCode();\n    return await res.Content.ReadAsStringAsync();\n}',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'ruby',
    name: 'Ruby',
    lexiconName: 'Ruby',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    summary: 'Dynamic language best known for the Rails web framework.',
    description:
      'Ruby emphasizes programmer happiness with expressive syntax and a strong object model (everything is an object). Rails made Ruby a web staple; the language still shines for DSLs, scripting, and convention-heavy CRUD apps. Blocks and metaprogramming are core idioms.',
    whenToUse: [
      'Rails web apps and internal tools where developer velocity is the priority.',
      'DSLs and scripting where expressive syntax improves clarity.',
    ],
    whenNot: [
      'CPU-bound or large-scale polyglot platforms where Ruby runtime/hiring constraints dominate.',
    ],
    pitfalls: [
      {
        title: 'Implicit monkey patches',
        detail:
          'Reopening core classes can create surprising global behavior — prefer refinements/wrappers.',
      },
      {
        title: 'N+1 in ORMs',
        detail: 'ActiveRecord convenience hides query cost — watch association loading.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What are blocks, procs, and lambdas — how do they differ?',
        notes:
          'Callable objects with different return/arity semantics; blocks are syntactic sugar.',
      },
      {
        prompt: 'How does Ruby metaprogramming show up in Rails?',
        notes:
          'method_missing, macros, and DSLs (has_many, validations) generate behavior at runtime.',
      },
    ],
    cheatSheet: [
      { term: 'block', meaning: 'Anonymous chunk of code passed to a method (`do…end` / `{}`).' },
      { term: 'symbol', meaning: 'Immutable identifier often used as hash keys (`:id`).' },
      { term: 'duck typing', meaning: 'Responds-to-methods matters more than class hierarchy.' },
    ],
    reviewPoints: [
      {
        point: 'Everything is an object',
        detail: 'Even integers and nil respond to methods; classes are open.',
      },
      {
        point: 'Blocks & enumerables',
        detail: '`each`/`map`/`select` with blocks are the everyday iteration model.',
      },
      {
        point: 'Metaprogramming',
        detail: 'Powerful for DSLs; easy to make code hard to follow — use judiciously.',
      },
    ],
    related: [
      { toId: 'rails', kind: 'pairs_with' },
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'python', kind: 'alternative' },
    ],
    docsUrl: 'https://www.ruby-lang.org/en/documentation/',
    usageExamples: [
      {
        title: 'Enumerable map',
        lang: 'ruby',
        code: 'names = users.select(&:active?).map(&:name)',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'php',
    name: 'PHP',
    lexiconName: 'PHP',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    summary: 'Server-side web language powering WordPress, Laravel, and much of the web.',
    description:
      'PHP is a server-side language designed for the web request lifecycle. Modern PHP (8+) has types, JIT, attributes, and strong frameworks like Laravel and Symfony. It still runs a huge share of CMS and e-commerce traffic worldwide.',
    whenToUse: [
      'WordPress/Laravel/Symfony apps and teams maintaining large PHP estates.',
      'Classic request/response web apps hosted on shared or PHP-FPM stacks.',
    ],
    whenNot: [
      'Long-running workers or greenfield services where the org standard is Node, Go, or JVM.',
    ],
    pitfalls: [
      {
        title: 'Loose comparisons',
        detail: '`==` coerces types; prefer `===` and strict types (`declare(strict_types=1)`).',
      },
      {
        title: 'Request lifecycle assumptions',
        detail: 'Shared-nothing per request is the default — do not stash unsafe global state.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What changed in modern PHP that matters for production apps?',
        notes: 'Typed properties, unions, attributes, enums, fibers, Composer/PSR ecosystems.',
      },
      {
        prompt: 'How does PHP-FPM relate to concurrency?',
        notes:
          'Process/worker pools handle requests; state does not persist across requests by default.',
      },
    ],
    cheatSheet: [
      { term: 'Composer', meaning: 'PHP dependency manager and autoloader standard.' },
      { term: 'strict_types', meaning: 'Disables coercive scalar typing at call sites.' },
      { term: 'PSR', meaning: 'PHP-FIG interoperability standards (HTTP, logging, autoloading).' },
    ],
    reviewPoints: [
      {
        point: 'Request lifecycle',
        detail: 'Typically shared-nothing per HTTP request via PHP-FPM or similar.',
      },
      {
        point: 'Typing',
        detail: 'Use scalar/return types and strict_types for safer APIs.',
      },
      {
        point: 'Composer & PSR',
        detail: 'Modern PHP apps are Composer packages following PSR interfaces.',
      },
    ],
    related: [
      { toId: 'mysql', kind: 'pairs_with' },
      { toId: 'nginx', kind: 'pairs_with' },
      { toId: 'rest', kind: 'pairs_with' },
    ],
    docsUrl: 'https://www.php.net/docs.php',
    usageExamples: [
      {
        title: 'Typed function',
        lang: 'php',
        code: '<?php\ndeclare(strict_types=1);\n\nfunction greet(string $name): string {\n    return "Hello, {$name}";\n}',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'scala',
    name: 'Scala',
    lexiconName: 'Scala',
    kind: 'language',
    categoryIds: ['language', 'data', 'backend'],
    summary: 'JVM language blending OO and functional styles; strong in data engineering (Spark).',
    description:
      'Scala combines object-oriented and functional programming on the JVM. It is the historic language of Apache Spark and remains common in data engineering and high-throughput services. Immutability, pattern matching, and a powerful type system are everyday tools.',
    whenToUse: [
      'Spark jobs and data platforms that already standardize on Scala APIs.',
      'JVM services that want stronger FP abstractions than typical Java style.',
    ],
    whenNot: [
      'Teams without Scala expertise — compile times and language complexity can slow delivery.',
    ],
    pitfalls: [
      {
        title: 'Implicit complexity',
        detail:
          'Implicits/givens are powerful and easy to overuse — keep them local and documented.',
      },
      {
        title: 'Java null interop',
        detail: 'Java APIs may return null; wrap boundaries in Option and validate early.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do case classes and pattern matching improve domain modeling?',
        notes: 'Algebraic data types, exhaustive matches, and immutable values.',
      },
      {
        prompt: 'Why is Scala historically paired with Spark?',
        notes: 'Spark was written in Scala; Dataset/DataFrame APIs expose Scala idioms.',
      },
    ],
    cheatSheet: [
      {
        term: 'case class',
        meaning: 'Immutable product type with auto equals/copy/pattern match.',
      },
      { term: 'Option', meaning: 'Explicit presence/absence instead of null.' },
      { term: 'Future', meaning: 'Async computation on an ExecutionContext.' },
    ],
    reviewPoints: [
      {
        point: 'FP + OO',
        detail: 'Compose with immutable values and traits while still using JVM objects.',
      },
      {
        point: 'Pattern matching',
        detail: 'Destructure ADTs safely; aim for exhaustive matches.',
      },
      {
        point: 'Spark affinity',
        detail: 'Strong ecosystem fit for large-scale data processing on the JVM.',
      },
    ],
    related: [
      { toId: 'spark', kind: 'pairs_with' },
      { toId: 'java', kind: 'related' },
      { toId: 'kafka', kind: 'pairs_with' },
    ],
    docsUrl: 'https://docs.scala-lang.org/',
    usageExamples: [
      {
        title: 'Case class + match',
        lang: 'scala',
        code: 'sealed trait Result\ncase class Ok(value: Int) extends Result\ncase class Err(msg: String) extends Result\n\ndef describe(r: Result): String = r match {\n  case Ok(v)  => s"ok=$v"\n  case Err(m) => s"err=$m"\n}',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'elixir',
    name: 'Elixir',
    lexiconName: 'Elixir',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    summary: 'Functional language on the Erlang VM for highly concurrent, fault-tolerant systems.',
    description:
      'Elixir runs on the BEAM (Erlang VM), giving lightweight processes, preemptive scheduling, and "let it crash" supervision trees. Phoenix makes it a strong web/real-time choice. Immutability and message passing replace shared-memory concurrency.',
    whenToUse: [
      'Soft-real-time systems, chat, IoT, and high-connection WebSocket services.',
      'Fault-tolerant backends where supervision trees and hot code patterns matter.',
    ],
    whenNot: ['Number-crunching or CPU-bound pipelines better served by native/JVM data stacks.'],
    pitfalls: [
      {
        title: 'Process mailbox growth',
        detail:
          'Unbounded message queues blow memory — backpressure and selective receives matter.',
      },
      {
        title: 'Thinking in shared memory',
        detail:
          'BEAM processes do not share mutable state; redesign around messages and ETS carefully.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is OTP and why do supervision trees matter?',
        notes:
          'Behaviors (GenServer) + supervisors restart failed processes with defined strategies.',
      },
      {
        prompt: 'How does Elixir concurrency differ from OS threads?',
        notes:
          'Millions of isolated light processes, scheduled by the BEAM, communicating by messages.',
      },
    ],
    cheatSheet: [
      { term: 'BEAM', meaning: 'Erlang VM that runs Elixir with preemptive process scheduling.' },
      { term: 'GenServer', meaning: 'OTP behavior for a process with call/cast state.' },
      { term: 'supervisor', meaning: 'Restarts child processes according to a strategy.' },
    ],
    reviewPoints: [
      {
        point: 'Actor-style processes',
        detail: 'Lightweight isolated processes communicate via message passing.',
      },
      {
        point: 'Supervision',
        detail: '"Let it crash" — supervisors restart failed children cleanly.',
      },
      {
        point: 'Immutability',
        detail: 'Data is immutable; transformation pipelines are the default style.',
      },
    ],
    related: [
      { toId: 'websocket', kind: 'pairs_with' },
      { toId: 'concurrency', kind: 'related' },
      { toId: 'microservices', kind: 'related' },
    ],
    docsUrl: 'https://elixir-lang.org/docs.html',
    usageExamples: [
      {
        title: 'Pipe pipeline',
        lang: 'elixir',
        code: 'users\n|> Enum.filter(& &1.active)\n|> Enum.map(& &1.name)',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'sql',
    name: 'SQL',
    lexiconName: 'SQL',
    kind: 'language',
    categoryIds: ['language', 'database', 'data'],
    summary: 'The query language for relational databases — near-universal in data-touching roles.',
    description:
      'SQL is the declarative language for querying and mutating relational data. You describe the result you want; the query planner decides how to fetch it. Core skills: joins, aggregation, indexing, and window functions. Dialect differences exist, but the mental model transfers.',
    whenToUse: [
      'Any relational data access — OLTP queries, reporting, and analytics transformations.',
      'Expressing set-oriented logic in the database instead of looping in application code.',
    ],
    whenNot: ['Document or graph workloads where the access pattern fights a relational model.'],
    pitfalls: [
      {
        title: 'N+1 queries',
        detail: 'Fetch in a loop instead of a join/IN list — kills latency under load.',
      },
      {
        title: 'SELECT * in hot paths',
        detail: 'Pulls unused columns, blocks covering indexes, and couples you to schema churn.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain INNER vs LEFT JOIN with an example.',
        notes: 'INNER keeps matches only; LEFT keeps all left rows with NULLs on miss.',
      },
      {
        prompt: 'How do indexes help and what do they cost?',
        notes: 'Faster predicates/sorts; extra write cost and storage; watch selectivity.',
      },
    ],
    cheatSheet: [
      { term: 'JOIN', meaning: 'Combine rows from tables based on a predicate.' },
      { term: 'window function', meaning: 'Compute across a partition without collapsing rows.' },
      { term: 'EXPLAIN', meaning: 'Show the planner’s chosen access path.' },
    ],
    reviewPoints: [
      {
        point: 'JOIN types',
        detail: 'INNER vs LEFT/RIGHT/FULL OUTER — which rows survive a non-match.',
      },
      {
        point: 'Indexes',
        detail: 'Speed reads, cost writes; watch for full scans on unindexed predicates.',
      },
      {
        point: 'Window functions',
        detail: '`over (partition by …)` computes across rows without collapsing them.',
      },
      { point: 'N+1 queries', detail: 'Batch/join instead of querying per row in a loop.' },
    ],
    related: [
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'mysql', kind: 'pairs_with' },
      { toId: 'dbt', kind: 'pairs_with' },
      { toId: 'snowflake', kind: 'pairs_with' },
    ],
    docsUrl: 'https://www.postgresql.org/docs/current/sql.html',
    usageExamples: [
      {
        title: 'Aggregate with GROUP BY',
        lang: 'sql',
        code: 'select country, count(*) as users\nfrom accounts\ngroup by country\norder by users desc;',
      },
    ],
    icon: 'Database',
  },
  {
    id: 'dart',
    name: 'Dart',
    lexiconName: 'Dart',
    kind: 'language',
    categoryIds: ['language', 'mobile', 'frontend'],
    aliases: ['dartlang'],
    summary: 'Client-optimized language behind Flutter for multi-platform UI apps.',
    description:
      'Dart is an object-oriented, garbage-collected language optimized for UI. With Flutter it compiles to native ARM/x64 and web, sharing one codebase across mobile, desktop, and browser. Sound null safety, async/await, and a fast JIT/AOT toolchain are core to the developer experience.',
    whenToUse: [
      'Flutter apps targeting iOS, Android, web, and desktop from one codebase.',
      'Highly custom UI where a reactive framework and single language beat dual native stacks.',
    ],
    whenNot: [
      'Projects that must be fully native Swift/Kotlin for platform-specific depth or team skills.',
    ],
    pitfalls: [
      {
        title: 'Blocking the UI isolate',
        detail: 'Heavy work on the main isolate janks frames — use compute/isolates for CPU work.',
      },
      {
        title: 'Ignoring null safety',
        detail: 'Late/`!` abuse recreates null crashes — model optionality explicitly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do Dart isolates differ from shared-memory threads?',
        notes: 'Isolates do not share memory; they communicate via messages — safer parallelism.',
      },
      {
        prompt: 'JIT vs AOT in the Flutter/Dart toolchain — why both?',
        notes: 'JIT for hot reload in dev; AOT for fast startup and steady-state in release.',
      },
    ],
    cheatSheet: [
      { term: 'isolate', meaning: 'Independent heap/worker; no shared mutable memory.' },
      { term: 'Future/Stream', meaning: 'Single async value vs sequence of async events.' },
      { term: 'null safety', meaning: 'Non-nullable by default; `T?` for absence.' },
    ],
    reviewPoints: [
      {
        point: 'Null safety',
        detail: 'Non-nullable types by default; migrate carefully at API boundaries.',
      },
      {
        point: 'Async model',
        detail: 'Futures and Streams with async/await — event-loop style concurrency.',
      },
      {
        point: 'Flutter pairing',
        detail: 'Dart is the language of Flutter widgets, rendering, and plugins.',
      },
    ],
    related: [
      { toId: 'flutter', kind: 'pairs_with' },
      { toId: 'react-native', kind: 'alternative' },
      { toId: 'swift', kind: 'alternative' },
      { toId: 'kotlin', kind: 'alternative' },
    ],
    docsUrl: 'https://dart.dev/guides',
    usageExamples: [
      {
        title: 'Async function',
        lang: 'dart',
        code: 'Future<String> loadName(int id) async {\n  final res = await fetchUser(id);\n  return res.name;\n}',
      },
    ],
    icon: 'FileCode',
  },
];
