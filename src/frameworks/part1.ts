import type { TechSkillDef } from '../types.js';

export const FRAMEWORKS_PART1: readonly TechSkillDef[] = [
  {
    id: 'react',
    name: 'React',
    lexiconName: 'React',
    kind: 'library',
    categoryIds: ['frontend'],
    aliases: ['reactjs', 'react.js'],
    summary: 'The most widely used JavaScript library for building component-based UIs.',
    description:
      'React builds UIs from composable components and a virtual DOM that diffs and re-renders efficiently. State and effects drive rendering; hooks (useState/useEffect) manage local state and side effects. It is unopinionated about routing and data fetching — ecosystems like Next.js fill those gaps.',
    whenToUse: [
      'Interactive web UIs with reusable components and a large hiring/ecosystem pool.',
      'Apps that need a flexible view layer and will choose their own router/data stack.',
    ],
    whenNot: [
      'Content sites that mostly need SSR/SSG with minimal client interactivity — a lighter stack may suffice.',
    ],
    pitfalls: [
      {
        title: 'Stale closures in effects',
        detail: 'Missing deps or over-memoizing causes bugs; follow the rules of hooks.',
      },
      {
        title: 'Prop drilling / state sprawl',
        detail: 'Lift state thoughtfully or use context/store — do not thread props endlessly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does reconciliation use keys in lists?',
        notes: 'Keys identify identity across renders so React can reorder instead of remount.',
      },
      {
        prompt: 'Explain the rules of hooks and why order matters.',
        notes: 'Hooks rely on call order; conditional hooks break the fiber state slots.',
      },
    ],
    cheatSheet: [
      {
        term: 'virtual DOM',
        meaning: 'In-memory tree React diffs to compute minimal DOM updates.',
      },
      { term: 'hook', meaning: 'Function API for state/effects in function components.' },
      {
        term: 'reconciliation',
        meaning: 'Diff algorithm that decides what to update in the host tree.',
      },
    ],
    reviewPoints: [
      {
        point: 'Reconciliation',
        detail: 'The virtual DOM diff decides the minimal real-DOM updates; keys stabilize lists.',
      },
      {
        point: 'Hooks rules',
        detail: 'Call hooks at the top level, in the same order, every render.',
      },
      {
        point: 'useEffect deps',
        detail:
          'The dependency array controls when effects re-run; stale closures are a common bug.',
      },
      { point: 'Lifting state', detail: 'Share state by moving it to the closest common parent.' },
    ],
    related: [
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'nextjs', kind: 'pairs_with' },
      { toId: 'vue', kind: 'alternative' },
      { toId: 'angular', kind: 'alternative' },
      { toId: 'react-native', kind: 'related' },
    ],
    docsUrl: 'https://react.dev/',
    usageExamples: [
      {
        title: 'Component with state',
        lang: 'tsx',
        code: 'function Counter() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}',
      },
    ],
    icon: 'Atom',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    lexiconName: 'Next.js',
    kind: 'framework',
    categoryIds: ['frontend', 'backend'],
    aliases: ['nextjs', 'next'],
    summary: 'React framework adding server rendering, routing, and full-stack capabilities.',
    description:
      'Next.js layers file-based routing, SSR/SSG/ISR, API routes (and Server Actions), and image/font optimizations on React. The App Router introduces React Server Components and nested layouts. It is a common default for production React apps that need SEO and server data loading.',
    whenToUse: [
      'React products that need SSR/SSG, file routing, and first-party full-stack patterns.',
      'Marketing + app hybrids where SEO and fast first paint matter.',
    ],
    whenNot: [
      'Pure SPAs or design systems where a bundler + React is enough and Next conventions get in the way.',
    ],
    pitfalls: [
      {
        title: 'Client/server boundary confusion',
        detail:
          'Do not pass non-serializable props across Server→Client; mark client islands carefully.',
      },
      {
        title: 'Over-fetching in layouts',
        detail: 'Waterfalls in nested layouts hurt TTFB — parallelize and cache deliberately.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'SSR vs SSG vs ISR — when choose each?',
        notes:
          'SSR for per-request data; SSG for static; ISR to revalidate static pages over time.',
      },
      {
        prompt: 'What are React Server Components good for?',
        notes: 'Fetch on the server, ship less JS, keep secrets off the client.',
      },
    ],
    cheatSheet: [
      {
        term: 'App Router',
        meaning: 'Filesystem routing with layouts, server components, and streaming.',
      },
      { term: 'SSR', meaning: 'Render HTML per request on the server.' },
      {
        term: 'Server Action',
        meaning: 'Server-side function callable from client components/forms.',
      },
    ],
    reviewPoints: [
      {
        point: 'Rendering modes',
        detail: 'SSR, SSG, ISR, and client rendering trade freshness, cacheability, and TTFB.',
      },
      {
        point: 'Server vs client components',
        detail: 'Default to server; opt into `"use client"` for interactivity and browser APIs.',
      },
      {
        point: 'Data caching',
        detail:
          'Understand fetch caching/revalidation defaults to avoid stale or over-hit backends.',
      },
    ],
    related: [
      { toId: 'react', kind: 'depends_on' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'nodejs', kind: 'depends_on' },
      { toId: 'vite', kind: 'alternative' },
    ],
    docsUrl: 'https://nextjs.org/docs',
    usageExamples: [
      {
        title: 'App Router page',
        lang: 'tsx',
        code: '// app/users/page.tsx\nexport default async function UsersPage() {\n  const users = await getUsers();\n  return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;\n}',
      },
    ],
    icon: 'Layers',
  },
  {
    id: 'vue',
    name: 'Vue',
    lexiconName: 'Vue',
    kind: 'framework',
    categoryIds: ['frontend'],
    aliases: ['vuejs', 'vue.js'],
    summary: 'Progressive JavaScript framework for building reactive web UIs.',
    description:
      'Vue is a progressive framework: use it as a sprinkle-on widget layer or as a full SPA with the ecosystem (Vue Router, Pinia, Nuxt). The Composition API and SFCs (single-file components) are the modern default. Its reactivity system tracks dependencies automatically.',
    whenToUse: [
      'Teams that want a gentle learning curve and clear SFC structure.',
      'Progressive enhancement or mid-size SPAs without React’s ecosystem lock-in.',
    ],
    whenNot: [
      'Orgs standardized on React/Angular where hiring and shared libraries dominate the choice.',
    ],
    pitfalls: [
      {
        title: 'Mutating props',
        detail:
          'Props are one-way; emit events or use v-model — do not mutate parent state via props.',
      },
      {
        title: 'Losing reactivity',
        detail: 'Destructuring refs without `toRefs`/`storeToRefs` drops tracking.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Composition API vs Options API — tradeoffs?',
        notes:
          'Composition groups logic by concern and shares better; Options is simpler for tiny components.',
      },
      {
        prompt: 'How does Vue’s reactivity tracking work at a high level?',
        notes: 'Proxies track property access during render; deps re-run when those props change.',
      },
    ],
    cheatSheet: [
      { term: 'SFC', meaning: 'Single-file component (`.vue`) with template/script/style.' },
      { term: 'ref/reactive', meaning: 'Composition API primitives that create tracked state.' },
      { term: 'v-model', meaning: 'Two-way binding sugar for value + update events.' },
    ],
    reviewPoints: [
      {
        point: 'Reactivity',
        detail: 'Dependency tracking re-renders only what used changed state.',
      },
      {
        point: 'SFC structure',
        detail: 'Template + script + scoped style colocate a component’s concerns.',
      },
      {
        point: 'Progressive adoption',
        detail: 'Can start as a CDN widget and grow into a full toolchain app.',
      },
    ],
    related: [
      { toId: 'react', kind: 'alternative' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'vite', kind: 'pairs_with' },
    ],
    docsUrl: 'https://vuejs.org/guide/introduction.html',
    usageExamples: [
      {
        title: 'Composition API counter',
        lang: 'vue',
        code: '<script setup>\nimport { ref } from "vue";\nconst n = ref(0);\n</script>\n\n<template>\n  <button @click="n++">{{ n }}</button>\n</template>',
      },
    ],
    icon: 'Atom',
  },
  {
    id: 'angular',
    name: 'Angular',
    lexiconName: 'Angular',
    kind: 'framework',
    categoryIds: ['frontend'],
    summary: "Google's batteries-included TypeScript framework for large web apps.",
    description:
      'Angular is an opinionated, TypeScript-first framework with DI, RxJS-powered reactivity, a router, forms, and a CLI. It suits large enterprise frontends that want structure and long-term maintainability over minimalism. Standalone components and signals are the modern direction.',
    whenToUse: [
      'Large enterprise SPAs that benefit from strong conventions and DI.',
      'Teams already standardized on TypeScript + Angular tooling and Component Dev Kit.',
    ],
    whenNot: [
      'Small marketing sites or highly bespoke UIs where Angular’s weight and ceremony do not pay off.',
    ],
    pitfalls: [
      {
        title: 'Subscription leaks',
        detail: 'Unsubscribe or use async pipe / takeUntilDestroyed for observables.',
      },
      {
        title: 'Over-nested modules (legacy)',
        detail: 'Prefer standalone components; avoid unnecessary NgModule graphs.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Angular dependency injection work?',
        notes:
          'Hierarchical injectors provide tokens; constructor injection is the common pattern.',
      },
      {
        prompt: 'Change detection: Zone.js vs signals — what’s shifting?',
        notes: 'Zone triggers CD broadly; signals enable more fine-grained updates.',
      },
    ],
    cheatSheet: [
      { term: 'DI', meaning: 'Injector provides services by token to constructors.' },
      { term: 'observable', meaning: 'RxJS stream for async events and HTTP.' },
      {
        term: 'standalone',
        meaning: 'Components that import dependencies directly without NgModules.',
      },
    ],
    reviewPoints: [
      {
        point: 'Dependency injection',
        detail: 'Services are provided and injected; hierarchy affects scopes.',
      },
      {
        point: 'RxJS',
        detail: 'Async pipelines and cancellation are first-class via observables.',
      },
      {
        point: 'Opinionated structure',
        detail: 'CLI, routing, forms, and testing patterns are built in.',
      },
    ],
    related: [
      { toId: 'react', kind: 'alternative' },
      { toId: 'typescript', kind: 'depends_on' },
      { toId: 'vue', kind: 'alternative' },
    ],
    docsUrl: 'https://angular.dev/',
    usageExamples: [
      {
        title: 'Standalone component sketch',
        lang: 'typescript',
        code: '@Component({\n  standalone: true,\n  selector: "app-hello",\n  template: `<h1>Hello, {{ name }}</h1>`,\n})\nexport class HelloComponent {\n  name = "Angular";\n}',
      },
    ],
    icon: 'Shield',
  },
  {
    id: 'svelte',
    name: 'Svelte',
    lexiconName: 'Svelte',
    kind: 'framework',
    categoryIds: ['frontend'],
    summary: 'Compiler-based UI framework that ships minimal runtime JavaScript.',
    description:
      'Svelte compiles components to efficient imperative DOM updates, avoiding a virtual DOM runtime. SvelteKit adds routing, SSR, and adapters for deployment. The mental model is small: reactive assignments, stores, and straightforward markup.',
    whenToUse: [
      'Apps that want tiny bundles and a simple reactivity model.',
      'Greenfield products open to SvelteKit instead of the React default.',
    ],
    whenNot: ['Enterprises that require React/Angular talent pools and component ecosystems.'],
    pitfalls: [
      {
        title: 'Reactivity gotchas',
        detail:
          'Assignments trigger updates; mutating nested fields without reassignment can miss updates (version-dependent).',
      },
      {
        title: 'Ecosystem size',
        detail:
          'Fewer off-the-shelf enterprise kits than React — budget for building more yourself.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Svelte differ from React’s virtual DOM approach?',
        notes: 'Compile-time generation of surgical DOM instructions vs runtime reconciliation.',
      },
      {
        prompt: 'What does SvelteKit add on top of Svelte?',
        notes: 'Routing, SSR/SSG adapters, load functions, and progressive enhancement patterns.',
      },
    ],
    cheatSheet: [
      {
        term: 'compile step',
        meaning: '`.svelte` becomes vanilla JS that updates the DOM directly.',
      },
      { term: 'store', meaning: 'Reactive shared state with subscribe/set/update.' },
      { term: 'SvelteKit', meaning: 'Meta-framework for routing, SSR, and deployment adapters.' },
    ],
    reviewPoints: [
      {
        point: 'Compiler approach',
        detail: 'Ships less runtime; reactivity is compiled into update code.',
      },
      {
        point: 'Less boilerplate',
        detail: 'No VDOM diffing mental model — assignments drive UI updates.',
      },
      {
        point: 'SvelteKit',
        detail: 'Production apps usually pair Svelte with Kit for routing and SSR.',
      },
    ],
    related: [
      { toId: 'react', kind: 'alternative' },
      { toId: 'vue', kind: 'alternative' },
      { toId: 'vite', kind: 'pairs_with' },
    ],
    docsUrl: 'https://svelte.dev/docs',
    usageExamples: [
      {
        title: 'Reactive counter',
        lang: 'svelte',
        code: '<script>\n  let n = 0;\n</script>\n\n<button on:click={() => n += 1}>{n}</button>',
      },
    ],
    icon: 'Flame',
  },
  {
    id: 'graphql',
    name: 'GraphQL',
    lexiconName: 'GraphQL',
    kind: 'concept',
    categoryIds: ['api', 'backend'],
    summary: 'Query language for APIs that lets clients ask for exactly the data they need.',
    description:
      'GraphQL exposes a typed schema; clients send queries/mutations selecting fields. It reduces over/under-fetching versus rigid REST endpoints, at the cost of server complexity (resolvers, auth, caching). Schema design and dataloader-style batching are the hard parts.',
    whenToUse: [
      'Clients with diverse data shapes (mobile + web) that would otherwise need many REST variants.',
      'Product graphs where a strongly typed schema and codegen improve client velocity.',
    ],
    whenNot: ['Simple CRUD APIs where REST + OpenAPI is clearer and HTTP caching is enough.'],
    pitfalls: [
      {
        title: 'N+1 resolvers',
        detail: 'Naive field resolvers hit the DB per parent row — batch with DataLoader patterns.',
      },
      {
        title: 'Unbounded queries',
        detail: 'Deep/nested queries can DoS the server — limit depth/complexity and paginate.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'GraphQL vs REST — when is each a better fit?',
        notes:
          'GraphQL for flexible client-driven reads; REST for simple resources and cacheable GETs.',
      },
      {
        prompt: 'How do you prevent GraphQL N+1 query problems?',
        notes:
          'Batch/cache per request with dataloaders; push joins into the data layer when possible.',
      },
    ],
    cheatSheet: [
      { term: 'schema', meaning: 'Types + fields that define the API contract.' },
      { term: 'resolver', meaning: 'Function that fetches a field’s value.' },
      { term: 'mutation', meaning: 'Write operation; queries should be side-effect free.' },
    ],
    reviewPoints: [
      {
        point: 'Over/under-fetching',
        detail: 'Clients request precise fields, avoiding REST round-trips.',
      },
      { point: 'N+1 resolvers', detail: 'Use dataloaders/batching to avoid per-field DB hits.' },
      {
        point: 'Schema as contract',
        detail: 'Versioning via additive changes; deprecate fields carefully.',
      },
    ],
    related: [
      { toId: 'rest', kind: 'alternative' },
      { toId: 'nodejs', kind: 'pairs_with' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'auth-oauth', kind: 'related' },
    ],
    docsUrl: 'https://graphql.org/learn/',
    usageExamples: [
      {
        title: 'Query with nested fields',
        lang: 'graphql',
        code: 'query UserPosts($id: ID!) {\n  user(id: $id) {\n    name\n    posts(first: 10) {\n      title\n    }\n  }\n}',
      },
    ],
    icon: 'Webhook',
  },
  {
    id: 'tailwind',
    name: 'Tailwind',
    lexiconName: 'Tailwind',
    kind: 'framework',
    categoryIds: ['frontend'],
    aliases: ['tailwindcss'],
    summary: 'Utility-first CSS framework for styling directly in markup.',
    description:
      'Tailwind provides low-level utility classes (`flex`, `p-4`, `text-sm`) so you compose designs in HTML/JSX without inventing class names for every rule. A build step purges unused CSS. Design tokens live in configuration for consistent spacing, color, and typography.',
    whenToUse: [
      'Product UIs where speed of iteration and design consistency via tokens matter.',
      'Component-driven apps (React/Vue/Svelte) that colocate markup and style.',
    ],
    whenNot: [
      'Teams that need strict separation of design systems as traditional CSS/SCSS modules only.',
    ],
    pitfalls: [
      {
        title: 'Class soup',
        detail:
          'Extract repeated patterns into components — do not copy 20-class strings everywhere.',
      },
      {
        title: 'Fighting specificity',
        detail: 'Prefer utilities + variants; deep custom CSS overrides get messy quickly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Utility-first vs BEM/CSS modules — tradeoffs?',
        notes:
          'Utilities speed UI iteration and purge well; semantic CSS can read cleaner for pure docs sites.',
      },
      {
        prompt: 'How does Tailwind keep CSS bundles small in production?',
        notes: 'Content scanning / purge keeps only classes referenced in source files.',
      },
    ],
    cheatSheet: [
      { term: 'utility class', meaning: 'Single-purpose class (e.g. `mt-4`) composed in markup.' },
      { term: 'design tokens', meaning: 'Configured scales for color, spacing, type, radii.' },
      { term: 'variant', meaning: 'Prefix like `hover:` / `md:` that applies under a condition.' },
    ],
    reviewPoints: [
      {
        point: 'Utility composition',
        detail: 'Build designs from primitives instead of one-off CSS files per component.',
      },
      {
        point: 'Purge/content scan',
        detail: 'Unused classes are dropped from production CSS.',
      },
      {
        point: 'Responsive variants',
        detail: '`sm:`/`md:` breakpoints encode mobile-first layouts in class names.',
      },
    ],
    related: [
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'nextjs', kind: 'pairs_with' },
      { toId: 'vue', kind: 'pairs_with' },
    ],
    docsUrl: 'https://tailwindcss.com/docs',
    usageExamples: [
      {
        title: 'Utility-styled button',
        lang: 'html',
        code: '<button class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">\n  Save\n</button>',
      },
    ],
    icon: 'Palette',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    lexiconName: 'Node.js',
    kind: 'platform',
    categoryIds: ['backend'],
    aliases: ['nodejs', 'node'],
    summary: 'JavaScript runtime for servers, CLIs, and tooling.',
    description:
      'Node.js runs JavaScript on the server with a non-blocking libuv event loop. It dominates web tooling (npm, bundlers) and powers APIs with Express, Nest, Fastify, and others. Prefer async I/O; offload CPU-heavy work to worker threads or other services.',
    whenToUse: [
      'JSON APIs, BFF layers, and realtime services when the team is already in JavaScript/TypeScript.',
      'Developer tooling, CLIs, and build pipelines in the npm ecosystem.',
    ],
    whenNot: ['CPU-bound services that would block the event loop without careful isolation.'],
    pitfalls: [
      {
        title: 'Blocking the event loop',
        detail: 'Sync fs, tight CPU loops, and giant JSON.parse calls stall all requests.',
      },
      {
        title: 'Unhandled promise rejections',
        detail: 'Always catch async errors or they become process-level failures.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does the Node event loop enable concurrency without threads per request?',
        notes: 'Non-blocking I/O callbacks/promises multiplex many connections on few threads.',
      },
      {
        prompt: 'Streams vs buffering entire payloads — when prefer streams?',
        notes: 'Large files/uploads; backpressure; constant memory vs O(n) buffers.',
      },
    ],
    cheatSheet: [
      { term: 'event loop', meaning: 'Core scheduler for timers, I/O, and microtasks.' },
      { term: 'libuv', meaning: 'C library providing the async I/O thread pool underneath Node.' },
      {
        term: 'worker_threads',
        meaning: 'Parallel JS for CPU work without blocking the main loop.',
      },
    ],
    reviewPoints: [
      {
        point: 'Non-blocking I/O',
        detail: 'Event-loop concurrency; avoid blocking the loop with CPU-bound work.',
      },
      {
        point: 'Streams',
        detail: 'Process data incrementally without buffering everything in memory.',
      },
      {
        point: 'npm ecosystem',
        detail: 'Package management and tooling are part of day-to-day Node work.',
      },
    ],
    related: [
      { toId: 'javascript', kind: 'depends_on' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'express', kind: 'pairs_with' },
      { toId: 'nestjs', kind: 'pairs_with' },
    ],
    docsUrl: 'https://nodejs.org/docs/latest/api/',
    usageExamples: [
      {
        title: 'HTTP server',
        lang: 'javascript',
        code: 'import http from "node:http";\n\nhttp.createServer((req, res) => {\n  res.writeHead(200, { "content-type": "text/plain" });\n  res.end("ok");\n}).listen(3000);',
      },
    ],
    icon: 'Hexagon',
  },
  {
    id: 'django',
    name: 'Django',
    lexiconName: 'Django',
    kind: 'framework',
    categoryIds: ['backend'],
    summary: "Python's batteries-included web framework with ORM and admin out of the box.",
    description:
      'Django follows MTV (model–template–view) with an ORM, migrations, auth, admin, and a strong security defaults story. It excels at content-heavy and CRUD apps that want structure. Django REST Framework is the common API layer on top.',
    whenToUse: [
      'Full-featured Python web apps that benefit from ORM, admin, and batteries-included auth.',
      'Content platforms and internal tools where productivity beats micro-framework minimalism.',
    ],
    whenNot: ['Tiny JSON microservices where FastAPI/Flask and a thinner stack are clearer.'],
    pitfalls: [
      {
        title: 'N+1 ORM queries',
        detail: 'Use `select_related` / `prefetch_related` — the ORM makes chatty SQL easy.',
      },
      {
        title: 'Fat models/views',
        detail: 'Keep domain logic organized; god models become untestable.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain Django’s request/response cycle and middleware.',
        notes: 'Middleware wraps requests; URLConf routes to views; ORM talks to the DB.',
      },
      {
        prompt: 'How do migrations work and what can go wrong in production?',
        notes: 'Expand/contract patterns; locking; data migrations vs schema migrations.',
      },
    ],
    cheatSheet: [
      { term: 'ORM', meaning: 'Object layer over SQL tables with QuerySets.' },
      { term: 'migration', meaning: 'Versioned schema change applied by Django.' },
      { term: 'MTV', meaning: 'Model–Template–View structure (Django’s MVC variant).' },
    ],
    reviewPoints: [
      {
        point: 'Batteries included',
        detail: 'Admin, auth, sessions, and forms ship with the framework.',
      },
      {
        point: 'ORM & migrations',
        detail: 'QuerySets + migration files are the default persistence workflow.',
      },
      {
        point: 'Security defaults',
        detail: 'CSRF, XSS escaping, and clickjacking protections are on by default.',
      },
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'fastapi', kind: 'alternative' },
      { toId: 'flask', kind: 'alternative' },
    ],
    docsUrl: 'https://docs.djangoproject.com/',
    usageExamples: [
      {
        title: 'Simple view',
        lang: 'python',
        code: 'from django.http import JsonResponse\n\ndef health(_request):\n    return JsonResponse({"ok": True})',
      },
    ],
    icon: 'Server',
  },
  {
    id: 'rails',
    name: 'Rails',
    lexiconName: 'Rails',
    kind: 'framework',
    categoryIds: ['backend'],
    aliases: ['ruby on rails'],
    summary: "Ruby's convention-over-configuration full-stack web framework.",
    description:
      'Rails popularized convention over configuration: scaffolds, Active Record, migrations, and a strong MVC defaults path. Hotwire/Turbo modernize the full-stack story without a heavy SPA. It remains a productivity powerhouse for CRUD products.',
    whenToUse: [
      'CRUD products and marketplaces where Rails conventions accelerate delivery.',
      'Teams that want server-rendered HTML with progressive enhancement (Hotwire).',
    ],
    whenNot: [
      'Polyglot microservice estates standardized on JVM/Go/Node with little Ruby ops support.',
    ],
    pitfalls: [
      {
        title: 'N+1 queries',
        detail: '`includes`/`preload` associations; bullet gem helps catch them in dev.',
      },
      {
        title: 'Callbacks spaghetti',
        detail:
          'ActiveRecord callbacks hide control flow — prefer explicit service objects for complex flows.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What does convention over configuration mean in Rails?',
        notes: 'Sensible defaults (naming, folders, AR mappings) reduce boilerplate decisions.',
      },
      {
        prompt: 'How do you scale a Rails monolith?',
        notes:
          'Caching, background jobs (Sidekiq), read replicas, extract services only when needed.',
      },
    ],
    cheatSheet: [
      {
        term: 'Active Record',
        meaning: 'ORM mapping tables to models with rich callbacks/validations.',
      },
      { term: 'migration', meaning: 'Schema change script versioned with the app.' },
      {
        term: 'Hotwire',
        meaning: 'Turbo/Stimulus approach for modern Rails UIs with less custom JS.',
      },
    ],
    reviewPoints: [
      {
        point: 'MVC + conventions',
        detail: 'Routes, controllers, models, and views follow predictable paths.',
      },
      {
        point: 'Active Record',
        detail: 'Productivity ORM — watch query count and callback complexity.',
      },
      {
        point: 'Background jobs',
        detail: 'Push slow work to queues; keep request paths short.',
      },
    ],
    related: [
      { toId: 'ruby', kind: 'depends_on' },
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'redis', kind: 'pairs_with' },
      { toId: 'django', kind: 'alternative' },
    ],
    docsUrl: 'https://guides.rubyonrails.org/',
    usageExamples: [
      {
        title: 'Controller action',
        lang: 'ruby',
        code: 'class UsersController < ApplicationController\n  def show\n    @user = User.find(params[:id])\n  end\nend',
      },
    ],
    icon: 'Server',
  },
];
