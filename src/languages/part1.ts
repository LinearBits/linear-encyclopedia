import type { TechSkillDef } from '../types.js';

export const LANGUAGES_PART1: readonly TechSkillDef[] = [
  {
    id: 'typescript',
    name: 'TypeScript',
    lexiconName: 'TypeScript',
    kind: 'language',
    categoryIds: ['language', 'frontend'],
    aliases: ['ts'],
    summary:
      'Typed superset of JavaScript that compiles to plain JS — the default for large frontends.',
    description:
      'TypeScript adds static types on top of JavaScript, catching errors at compile time and powering editor tooling (autocomplete, refactors). It erases to plain JS, so it runs anywhere JS runs. Most modern React/Node codebases adopt it as the default.',
    whenToUse: [
      'Large frontend or Node codebases where refactor safety and editor tooling matter.',
      'Shared API contracts between client and server (typed DTOs, Zod/tRPC, OpenAPI codegen).',
    ],
    whenNot: [
      'Tiny scripts or throwaway prototypes where the type-layer overhead slows you more than it helps.',
    ],
    pitfalls: [
      {
        title: 'Overusing `any`',
        detail: '`any` disables checking; prefer `unknown` and narrow, or model the real shape.',
      },
      {
        title: 'Type-only safety',
        detail: 'Types erase at runtime — validate untrusted input (APIs, forms) separately.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain structural typing vs nominal typing.',
        notes: 'TS is structural: compatibility is by shape, not by declared name.',
      },
      {
        prompt: 'When would you choose `unknown` over `any`?',
        notes: '`unknown` forces a type guard before use; `any` opts out of the checker.',
      },
    ],
    cheatSheet: [
      { term: 'structural typing', meaning: 'Types match by shape (duck typing), not by name.' },
      { term: 'generics', meaning: 'Type parameters that keep APIs reusable and type-safe.' },
      {
        term: 'type narrowing',
        meaning: 'Control-flow analysis that refines a union to a safer type.',
      },
    ],
    reviewPoints: [
      {
        point: 'Structural typing',
        detail: 'Types are compatible by shape, not by name (duck typing).',
      },
      {
        point: 'any vs unknown',
        detail: '`unknown` forces a check before use; `any` disables type-checking.',
      },
      {
        point: 'Generics',
        detail: 'Reusable, type-safe functions/containers via type parameters.',
      },
    ],
    related: [
      { toId: 'javascript', kind: 'depends_on' },
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'nodejs', kind: 'pairs_with' },
    ],
    docsUrl: 'https://www.typescriptlang.org/docs/',
    usageExamples: [
      {
        title: 'Typed function',
        lang: 'typescript',
        code: 'function greet(name: string): string {\n  return `Hello, ${name}`;\n}',
        note: 'Types are checked at build time and erased at runtime.',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    lexiconName: 'JavaScript',
    kind: 'language',
    categoryIds: ['language', 'frontend'],
    aliases: ['js', 'es6', 'ecmascript'],
    summary: 'The language of the web — runs in every browser and, via Node.js, on servers.',
    description:
      'JavaScript is a dynamic, prototype-based language standardized as ECMAScript. It drives browser UIs, and with Node.js it also powers servers, CLIs, and build tooling. Modern JS centers on modules, async/await, and a rich standard library of collections and iterators.',
    whenToUse: [
      'Browser UI logic, DOM work, and any client code that must run without a compile step.',
      'Cross-platform scripting and Node services when the team already lives in the JS ecosystem.',
    ],
    whenNot: [
      'CPU-heavy numeric or systems work where a compiled language (Go, Rust, C++) is a better fit.',
    ],
    pitfalls: [
      {
        title: 'Truthy/falsy surprises',
        detail: '`0`, `""`, and `null`/`undefined` coerce differently — prefer explicit checks.',
      },
      {
        title: 'Async race conditions',
        detail:
          'Forgetting to await, or sharing mutable state across promises, causes subtle bugs.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does the event loop schedule macrotasks vs microtasks?',
        notes: 'Microtasks (promises) drain before the next macrotask (timers, I/O callbacks).',
      },
      {
        prompt: 'Explain closures and a practical use case.',
        notes:
          'Functions capture lexical scope — used for factories, private state, and callbacks.',
      },
    ],
    cheatSheet: [
      { term: 'event loop', meaning: 'Single-threaded runtime that drains task/microtask queues.' },
      { term: 'closure', meaning: 'A function that retains access to its defining scope.' },
      { term: 'prototype chain', meaning: 'How objects inherit properties when a lookup misses.' },
    ],
    reviewPoints: [
      { point: 'Event loop', detail: 'Single-threaded with an async task/microtask queue.' },
      { point: 'Closures', detail: 'Functions capture variables from their defining scope.' },
      { point: 'Prototypes', detail: 'Objects inherit via the prototype chain, not classes.' },
    ],
    related: [
      { toId: 'typescript', kind: 'related' },
      { toId: 'nodejs', kind: 'pairs_with' },
      { toId: 'react', kind: 'pairs_with' },
    ],
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    usageExamples: [
      {
        title: 'Async/await fetch',
        lang: 'javascript',
        code: 'async function loadUser(id) {\n  const res = await fetch(`/api/users/${id}`);\n  if (!res.ok) throw new Error(res.statusText);\n  return res.json();\n}',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'python',
    name: 'Python',
    lexiconName: 'Python',
    kind: 'language',
    categoryIds: ['language', 'backend', 'data', 'ai-ml'],
    aliases: ['py'],
    summary:
      'General-purpose language dominating data science, ML, scripting, and backend services.',
    description:
      'Python favors readability and a huge standard library and ecosystem. It is the default language for data science and ML (NumPy, pandas, PyTorch) and a strong choice for backends (Django, FastAPI) and scripting. Dynamic typing and batteries-included modules make it fast to prototype.',
    whenToUse: [
      'Data science, ML training/serving glue, ETL, and analytics notebooks.',
      'APIs and internal tools where developer speed outweighs raw runtime performance.',
    ],
    whenNot: [
      'Ultra-low-latency or multi-core CPU-bound services where the GIL and interpreter overhead hurt.',
    ],
    pitfalls: [
      {
        title: 'Mutable default arguments',
        detail: '`def f(x=[])` shares one list across calls — use `None` and create inside.',
      },
      {
        title: 'GIL misconceptions',
        detail:
          'Threads do not parallelize CPU work; use multiprocessing, native extensions, or async I/O.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is the GIL and how do you work around it?',
        notes: 'Multiprocessing, C extensions that release the GIL, or async for I/O-bound work.',
      },
      {
        prompt: 'List comprehension vs generator expression — when prefer each?',
        notes:
          'Lists materialize; generators are lazy and memory-friendly for large/streamed data.',
      },
    ],
    cheatSheet: [
      {
        term: 'GIL',
        meaning: 'Global Interpreter Lock — one bytecode thread at a time in CPython.',
      },
      { term: 'duck typing', meaning: 'Behavior matters more than declared type.' },
      { term: 'generator', meaning: '`yield` produces lazy iterators with low memory use.' },
    ],
    reviewPoints: [
      {
        point: 'GIL',
        detail:
          'The Global Interpreter Lock serializes bytecode — use multiprocessing/async for parallelism.',
      },
      { point: 'Duck typing', detail: '"If it walks like a duck…" — behavior over declared type.' },
      { point: 'Generators', detail: '`yield` produces lazy iterators with low memory.' },
    ],
    related: [
      { toId: 'machine-learning', kind: 'pairs_with' },
      { toId: 'django', kind: 'pairs_with' },
      { toId: 'fastapi', kind: 'pairs_with' },
      { toId: 'pytorch', kind: 'pairs_with' },
      { toId: 'spark', kind: 'pairs_with' },
    ],
    docsUrl: 'https://docs.python.org/3/',
    usageExamples: [
      {
        title: 'List comprehension',
        lang: 'python',
        code: 'squares = [n * n for n in range(10) if n % 2 == 0]',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'go',
    name: 'Go',
    lexiconName: 'Go',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    aliases: ['golang'],
    summary: "Google's compiled language for fast, concurrent backend services and cloud tooling.",
    description:
      'Go compiles to a single static binary, starts instantly, and makes concurrency ergonomic with goroutines and channels. It powers much of cloud infrastructure (Docker, Kubernetes, Terraform). The language is deliberately small: explicit errors, simple packages, and fast builds.',
    whenToUse: [
      'Network services, CLIs, and cloud-native tools that need simple deployable binaries.',
      'High-concurrency I/O services where goroutines beat heavyweight thread models.',
    ],
    whenNot: [
      'Rich generics-heavy domain models or GUI apps — Go favors simplicity over expressiveness.',
    ],
    pitfalls: [
      {
        title: 'Goroutine leaks',
        detail: 'Always provide cancellation (context) and ensure senders/receivers exit.',
      },
      {
        title: 'Ignoring errors',
        detail: 'Blank-identifying `err` hides failures; handle or wrap every error path.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do goroutines differ from OS threads?',
        notes:
          'Lightweight green threads multiplexed onto a smaller pool of OS threads by the runtime.',
      },
      {
        prompt: 'When prefer channels vs a mutex?',
        notes: 'Channels for ownership transfer/coordination; mutexes for protecting shared state.',
      },
    ],
    cheatSheet: [
      { term: 'goroutine', meaning: 'Cheap concurrent function managed by the Go runtime.' },
      { term: 'channel', meaning: 'Typed conduit for sending values between goroutines.' },
      { term: 'context', meaning: 'Carries deadlines/cancellation across API boundaries.' },
    ],
    reviewPoints: [
      {
        point: 'Goroutines vs threads',
        detail: 'Green threads multiplexed onto OS threads by the runtime.',
      },
      { point: 'Error handling', detail: 'Explicit `if err != nil` — no exceptions.' },
      { point: 'Interfaces', detail: 'Satisfied implicitly by method set (structural).' },
    ],
    related: [
      { toId: 'kubernetes', kind: 'related' },
      { toId: 'docker', kind: 'related' },
      { toId: 'concurrency', kind: 'related' },
      { toId: 'grpc', kind: 'pairs_with' },
    ],
    docsUrl: 'https://go.dev/doc/',
    usageExamples: [
      {
        title: 'Goroutine + channel',
        lang: 'go',
        code: 'ch := make(chan int)\ngo func() { ch <- compute() }()\nresult := <-ch',
        note: 'Goroutines are cheap; channels coordinate them.',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'rust',
    name: 'Rust',
    lexiconName: 'Rust',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    summary: 'Systems language focused on memory safety without garbage collection.',
    description:
      'Rust enforces memory safety at compile time via ownership, borrowing, and lifetimes — no GC pauses, no data races in safe code. It excels at performance-critical services, CLI tools, Wasm, and systems work where C/C++ would otherwise be chosen.',
    whenToUse: [
      'Performance-critical backends, parsers, or infra where you need C-like speed with safety.',
      'Shared libraries and Wasm modules that must be memory-safe without a runtime GC.',
    ],
    whenNot: [
      'Rapid CRUD prototypes or teams new to ownership — the learning curve is steep early on.',
    ],
    pitfalls: [
      {
        title: 'Fighting the borrow checker',
        detail: 'Clone/`Rc`/`RefCell` can paper over design issues; rethink ownership first.',
      },
      {
        title: 'Unsafe escape hatches',
        detail: '`unsafe` is powerful but must be minimized and carefully audited.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain ownership, borrowing, and lifetimes at a high level.',
        notes: 'One owner; borrows are checked; lifetimes prove references never outlive data.',
      },
      {
        prompt: 'What does Send/Sync mean for concurrency?',
        notes: 'Marker traits that encode thread-safety of transferring vs sharing values.',
      },
    ],
    cheatSheet: [
      {
        term: 'ownership',
        meaning: 'Each value has one owner; drop runs when the owner goes away.',
      },
      {
        term: 'borrow',
        meaning: 'Shared (`&T`) or exclusive (`&mut T`) references checked at compile time.',
      },
      {
        term: 'Result/Option',
        meaning: 'Explicit error and absence handling instead of null/exceptions.',
      },
    ],
    reviewPoints: [
      { point: 'Ownership & borrowing', detail: 'Compile-time memory safety without a GC.' },
      {
        point: 'Lifetimes',
        detail: 'The borrow checker proves references never outlive their data.',
      },
      {
        point: 'Fearless concurrency',
        detail: 'Send/Sync + ownership prevent data races in safe Rust.',
      },
    ],
    related: [
      { toId: 'cpp', kind: 'alternative' },
      { toId: 'go', kind: 'alternative' },
      { toId: 'concurrency', kind: 'related' },
      { toId: 'system-design', kind: 'related' },
    ],
    docsUrl: 'https://doc.rust-lang.org/book/',
    usageExamples: [
      {
        title: 'Ownership and borrow',
        lang: 'rust',
        code: 'fn len(s: &String) -> usize {\n    s.len()\n}\n\nfn main() {\n    let name = String::from("linear");\n    println!("{}", len(&name));\n    // name still usable — borrowed, not moved\n}',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'java',
    name: 'Java',
    lexiconName: 'Java',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    aliases: ['jdk', 'jvm'],
    summary: 'Long-standing enterprise language for backend services, Android, and big data.',
    description:
      'Java is a statically typed, object-oriented language that runs on the JVM ("write once, run anywhere"). It anchors enterprise backends (Spring), big-data engines (Spark, Kafka, Hadoop), and Android. Modern Java adds records, pattern matching, virtual threads, and strong tooling.',
    whenToUse: [
      'Large enterprise services, Spring ecosystems, and teams standardized on the JVM.',
      'Data platforms that integrate with Spark, Kafka, or other JVM-centric tooling.',
    ],
    whenNot: [
      'Lightweight scripts or tiny services where JVM startup and verbosity are unnecessary cost.',
    ],
    pitfalls: [
      {
        title: 'Equals/hashCode drift',
        detail: 'Override both together or collection lookups break silently.',
      },
      {
        title: 'Unchecked shared mutability',
        detail: 'Prefer immutability or java.util.concurrent primitives over ad-hoc locks.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does the JVM garbage collector affect latency-sensitive services?',
        notes: 'Discuss pause times, generational GC, and tuning vs allocation discipline.',
      },
      {
        prompt: 'Checked vs unchecked exceptions — when use each?',
        notes: 'Checked for recoverable API contracts; unchecked for programming errors.',
      },
    ],
    cheatSheet: [
      {
        term: 'JVM',
        meaning: 'Runtime that executes bytecode and provides GC, JIT, and portability.',
      },
      {
        term: 'checked exception',
        meaning: 'Must be handled or declared; part of the method signature.',
      },
      {
        term: 'virtual threads',
        meaning: 'Lightweight threads (Project Loom) for high-concurrency I/O.',
      },
    ],
    reviewPoints: [
      {
        point: 'JVM & GC',
        detail: 'Bytecode runs on the JVM; garbage collection reclaims memory automatically.',
      },
      { point: 'Checked exceptions', detail: 'Callers must handle or declare checked exceptions.' },
      {
        point: 'Equals/hashCode',
        detail: 'Override both together for correct collection behavior.',
      },
      {
        point: 'Concurrency',
        detail: 'Threads, `synchronized`, and `java.util.concurrent` (executors, concurrent maps).',
      },
    ],
    related: [
      { toId: 'spring', kind: 'pairs_with' },
      { toId: 'kotlin', kind: 'alternative' },
      { toId: 'scala', kind: 'related' },
      { toId: 'kafka', kind: 'pairs_with' },
    ],
    docsUrl: 'https://docs.oracle.com/en/java/',
    usageExamples: [
      {
        title: 'Stream pipeline',
        lang: 'java',
        code: 'List<String> names = users.stream()\n    .filter(u -> u.isActive())\n    .map(User::getName)\n    .toList();',
      },
    ],
    icon: 'Coffee',
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    lexiconName: 'Kotlin',
    kind: 'language',
    categoryIds: ['language', 'mobile', 'backend'],
    summary: 'Modern JVM language — the preferred language for Android development.',
    description:
      'Kotlin is a concise, null-safe language that interops seamlessly with Java. It is the default for Android and a strong option for JVM backends (Ktor, Spring). Coroutines make async code structured and readable without callback hell.',
    whenToUse: [
      'Android apps and multiplatform mobile/shared logic.',
      'JVM backends where you want Java interop with less boilerplate and safer null handling.',
    ],
    whenNot: ['Environments that forbid non-Java JVM languages or lack Kotlin tooling/support.'],
    pitfalls: [
      {
        title: 'Platform types from Java',
        detail: 'Java APIs can return platform types — annotate or wrap boundaries carefully.',
      },
      {
        title: 'Coroutine scope leaks',
        detail: 'Launch in a structured scope (viewModelScope/supervisor) so work cancels cleanly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Kotlin null safety work at the type level?',
        notes: '`T` vs `T?`; safe calls, Elvis, and smart casts after checks.',
      },
      {
        prompt: 'Coroutines vs threads — what problem do they solve?',
        notes: 'Lightweight concurrency with structured cancellation and fewer blocking threads.',
      },
    ],
    cheatSheet: [
      {
        term: 'null safety',
        meaning: 'Nullable (`T?`) vs non-null (`T`) enforced by the compiler.',
      },
      { term: 'data class', meaning: 'Auto equals/hashCode/copy for immutable value types.' },
      { term: 'coroutine', meaning: 'Suspendable computation with structured concurrency.' },
    ],
    reviewPoints: [
      {
        point: 'Null safety',
        detail: 'Nullable (`String?`) vs non-null types are enforced by the compiler.',
      },
      { point: 'Java interop', detail: 'Fully interoperable with existing Java libraries.' },
      {
        point: 'Coroutines',
        detail: 'Structured async with suspend functions, scopes, and cancellation.',
      },
    ],
    related: [
      { toId: 'java', kind: 'alternative' },
      { toId: 'spring', kind: 'pairs_with' },
      { toId: 'flutter', kind: 'alternative' },
    ],
    docsUrl: 'https://kotlinlang.org/docs/home.html',
    usageExamples: [
      {
        title: 'Null-safe call',
        lang: 'kotlin',
        code: 'fun greeting(name: String?): String =\n    name?.trim()?.takeIf { it.isNotEmpty() } ?: "guest"',
      },
    ],
    icon: 'FileCode',
  },
  {
    id: 'swift',
    name: 'Swift',
    lexiconName: 'Swift',
    kind: 'language',
    categoryIds: ['language', 'mobile'],
    summary: "Apple's language for iOS, iPadOS, and macOS apps.",
    description:
      'Swift is a modern, safe language for Apple platforms with value types, optionals, and a strong type system. Combined with SwiftUI or UIKit it is the standard for native iOS development. Protocol-oriented design and ARC memory management are core to everyday Swift.',
    whenToUse: [
      'Native iOS/macOS apps that need full platform APIs and best performance.',
      'Shared Apple-ecosystem libraries where Swift Package Manager is the distribution path.',
    ],
    whenNot: [
      'Cross-platform mobile MVPs where Flutter or React Native ship faster to both stores.',
    ],
    pitfalls: [
      {
        title: 'Retain cycles',
        detail: 'Closures capturing `self` strongly can leak — use `[weak self]` when needed.',
      },
      {
        title: 'Force unwrap habit',
        detail: '`!` crashes on nil; prefer `guard let` / `if let` and meaningful defaults.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Value types vs reference types in Swift — when choose each?',
        notes: 'Structs/enums copy (safer sharing); classes for identity and shared mutable state.',
      },
      {
        prompt: 'Explain ARC and a common retain-cycle scenario.',
        notes: 'Closures and delegates often need weak/unowned to break cycles.',
      },
    ],
    cheatSheet: [
      { term: 'optional', meaning: '`T?` — explicit absence; unwrap with guard/if let.' },
      {
        term: 'protocol',
        meaning: 'Interface that types conform to; basis of protocol-oriented design.',
      },
      { term: 'ARC', meaning: 'Automatic Reference Counting manages class instance lifetimes.' },
    ],
    reviewPoints: [
      {
        point: 'Optionals',
        detail: 'Absence is typed; force-unwrap is a last resort.',
      },
      {
        point: 'Value vs reference',
        detail: 'Structs copy; classes share identity — pick based on semantics.',
      },
      {
        point: 'Protocol-oriented design',
        detail: 'Compose behavior via protocols and extensions more than deep class hierarchies.',
      },
    ],
    related: [
      { toId: 'kotlin', kind: 'alternative' },
      { toId: 'react-native', kind: 'alternative' },
      { toId: 'flutter', kind: 'alternative' },
    ],
    docsUrl: 'https://developer.apple.com/documentation/swift',
    usageExamples: [
      {
        title: 'Guard unwrap',
        lang: 'swift',
        code: 'func title(for user: User?) -> String {\n  guard let name = user?.name, !name.isEmpty else {\n    return "Anonymous"\n  }\n  return name\n}',
      },
    ],
    icon: 'FileCode',
  },
];
