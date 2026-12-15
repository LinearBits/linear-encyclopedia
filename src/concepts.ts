import type { TechSkillDef } from './types.js';

export const CONCEPTS: readonly TechSkillDef[] = [
  {
    id: 'rest',
    name: 'REST',
    lexiconName: 'REST',
    kind: 'concept',
    categoryIds: ['api', 'concept'],
    aliases: ['restful', 'rest api'],
    summary: 'Resource-oriented HTTP APIs using standard methods and status codes.',
    description:
      'REST styles APIs around resources identified by URLs, manipulated with HTTP verbs (GET/POST/PUT/PATCH/DELETE) and communicated via representations (usually JSON). Good REST design emphasizes clear resources, idempotent methods where appropriate, and meaningful status codes.',
    whenToUse: [
      'Public or internal HTTP APIs that map cleanly to resources and CRUD-ish operations.',
      'When broad client support, caching, and simple tooling matter more than a custom RPC schema.',
    ],
    whenNot: [
      'High-chattiness service meshes needing typed contracts and streaming — consider gRPC.',
    ],
    pitfalls: [
      {
        title: 'RPC-over-HTTP pretending to be REST',
        detail: 'POST /doSomething everywhere loses caching, idempotency, and clarity.',
      },
      {
        title: 'Ignoring idempotency and status codes',
        detail: 'Clients cannot safely retry; 200-for-everything hides failures.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Is REST a protocol? What makes an API RESTful?',
        notes:
          'Architectural style: resources, uniform interface, representations, often HATEOAS in theory.',
      },
      {
        prompt: 'PUT vs PATCH vs POST — when do you use each?',
        notes: 'POST create/non-idempotent; PUT replace; PATCH partial update.',
      },
    ],
    cheatSheet: [
      { term: 'Resource', meaning: 'Noun-like entity addressed by a URL.' },
      {
        term: 'Idempotent',
        meaning: 'Repeating the request has the same effect (GET/PUT/DELETE).',
      },
      { term: 'Status code', meaning: '2xx success, 4xx client error, 5xx server error.' },
    ],
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/REST',
    reviewPoints: [
      {
        point: 'Uniform interface',
        detail: 'Use HTTP methods and status codes consistently across resources.',
      },
      {
        point: 'Versioning',
        detail: 'URL, header, or media-type versioning — pick and document a strategy.',
      },
      {
        point: 'Caching',
        detail: 'GET with ETag/Cache-Control can massively reduce load.',
      },
    ],
    related: [
      { toId: 'graphql', kind: 'alternative' },
      { toId: 'grpc', kind: 'alternative' },
      { toId: 'auth-oauth', kind: 'pairs_with' },
      { toId: 'websocket', kind: 'related' },
    ],
    icon: 'Webhook',
  },
  {
    id: 'grpc',
    name: 'gRPC',
    lexiconName: 'gRPC',
    kind: 'concept',
    categoryIds: ['api', 'concept'],
    aliases: ['grpc api'],
    summary: 'High-performance RPC framework using HTTP/2 and Protocol Buffers.',
    description:
      'gRPC defines service contracts in Protobuf and generates typed clients/servers. It runs over HTTP/2 with efficient binary framing and supports unary and streaming calls — popular for internal microservice communication.',
    whenToUse: [
      'Internal service-to-service APIs that need strong schemas, codegen, and low overhead.',
      'Bidirectional or server streaming between backends.',
    ],
    whenNot: ['Browser-first public APIs where plain JSON/REST or GraphQL is simpler for clients.'],
    pitfalls: [
      {
        title: 'Exposing gRPC naively to browsers',
        detail: 'Often needs grpc-web or a REST gateway; plan the edge carefully.',
      },
      {
        title: 'Proto breaking changes',
        detail: 'Field number reuse and removing fields break compatibility — evolve carefully.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why Protobuf + HTTP/2 instead of JSON over HTTP/1?',
        notes: 'Compact binary, codegen, multiplexed streams, formal contracts.',
      },
      {
        prompt: 'Unary vs streaming RPCs — give an example of each.',
        notes: 'Unary request/response; streaming for logs, feeds, large uploads.',
      },
    ],
    cheatSheet: [
      { term: 'Protobuf', meaning: 'Interface definition + binary serialization format.' },
      { term: 'Stub', meaning: 'Generated client/server code from a .proto service.' },
      { term: 'Deadline', meaning: 'Client-set timeout that propagates across RPC calls.' },
    ],
    docsUrl: 'https://grpc.io/docs/',
    reviewPoints: [
      {
        point: 'Contract-first',
        detail: '.proto files are the source of truth for APIs and codegen.',
      },
      {
        point: 'Streaming',
        detail: 'Client, server, and bidirectional streams are first-class.',
      },
      {
        point: 'Load balancing',
        detail: 'Often needs proxies/service mesh awareness of HTTP/2 connections.',
      },
    ],
    related: [
      { toId: 'rest', kind: 'alternative' },
      { toId: 'graphql', kind: 'alternative' },
      { toId: 'microservices', kind: 'pairs_with' },
      { toId: 'go', kind: 'pairs_with' },
    ],
    icon: 'Network',
  },
  {
    id: 'websocket',
    name: 'WebSocket',
    lexiconName: 'WebSocket',
    kind: 'concept',
    categoryIds: ['api', 'concept'],
    aliases: ['websockets', 'ws'],
    summary: 'Full-duplex persistent connections over a single TCP socket for real-time apps.',
    description:
      'WebSocket upgrades an HTTP connection to a long-lived bidirectional channel so servers can push events without polling. It powers chat, collaborative editing, live dashboards, and multiplayer-style updates.',
    whenToUse: [
      'Low-latency server push and frequent bidirectional messages (chat, collab, live feeds).',
      'When HTTP polling/SSE is too chatty or one-directional for the product.',
    ],
    whenNot: [
      'Simple request/response APIs — plain HTTP is simpler to cache, load-balance, and auth.',
    ],
    pitfalls: [
      {
        title: 'Sticky sessions and scale-out',
        detail: 'Connections are stateful; need sticky LBs or a pub/sub backplane.',
      },
      {
        title: 'Heartbeats and idle timeouts',
        detail: 'Proxies kill quiet connections; ping/pong and reconnect logic are mandatory.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'WebSocket vs SSE vs long polling?',
        notes: 'WS bidirectional; SSE server→client over HTTP; polling is simplest but wasteful.',
      },
      {
        prompt: 'How do you authenticate a WebSocket connection?',
        notes: 'Often cookie/token on upgrade; refresh/reconnect story matters.',
      },
    ],
    cheatSheet: [
      { term: 'Upgrade', meaning: 'HTTP handshake that switches the connection to WebSocket.' },
      { term: 'Frame', meaning: 'Unit of WS data (text/binary/control).' },
      { term: 'Backplane', meaning: 'Redis/Kafka/etc. to fan out events across WS servers.' },
    ],
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
    reviewPoints: [
      {
        point: 'Connection lifecycle',
        detail: 'Connect, heartbeat, reconnect with backoff, resume if needed.',
      },
      {
        point: 'Horizontal scale',
        detail: 'Pub/sub between nodes so any instance can push to a user.',
      },
      {
        point: 'Security',
        detail: 'wss://, origin checks, auth on upgrade, message validation.',
      },
    ],
    related: [
      { toId: 'rest', kind: 'related' },
      { toId: 'redis', kind: 'pairs_with' },
      { toId: 'nginx', kind: 'related' },
    ],
    icon: 'Radio',
  },
  {
    id: 'system-design',
    name: 'System Design',
    lexiconName: 'System Design',
    kind: 'concept',
    categoryIds: ['concept'],
    aliases: ['distributed systems design'],
    summary: 'Designing scalable, reliable software systems and the tradeoffs that shape them.',
    description:
      'System design is the practice of decomposing requirements into services, data stores, APIs, and operational concerns (scale, latency, consistency, cost). Interviews and real architecture both reward clear requirements, bottlenecks, and evolutionary design — not buzzword bingo.',
    whenToUse: [
      'Greenfield products, major rewrites, and capacity/reliability planning.',
      'Interview loops and design docs that must justify tradeoffs explicitly.',
    ],
    whenNot: ['Tiny features where an existing pattern already fits — over-designing wastes time.'],
    pitfalls: [
      {
        title: 'Skipping requirements',
        detail: 'Jumping to Kafka/k8s without QPS, consistency, or failure modes.',
      },
      {
        title: 'Ignoring operability',
        detail: 'No mention of monitoring, deploys, or multi-AZ failure is incomplete design.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Walk through designing a URL shortener.',
        notes: 'Estimate capacity, key generation, storage, redirects, cache, analytics.',
      },
      {
        prompt: 'How do you choose SQL vs NoSQL in a design interview?',
        notes: 'Access patterns, transactions, query flexibility, scale shape.',
      },
    ],
    cheatSheet: [
      {
        term: 'Bottleneck',
        meaning: 'The resource that limits throughput (CPU, disk, lock, network).',
      },
      {
        term: 'SLA/SLO',
        meaning: 'Availability/latency targets that drive redundancy and budgets.',
      },
      {
        term: 'CAP tradeoff',
        meaning: 'Under partition, choose consistency or availability for a system.',
      },
    ],
    reviewPoints: [
      {
        point: 'Clarify constraints',
        detail: 'Traffic, latency, consistency, and cost before picking tech.',
      },
      {
        point: 'Data model first',
        detail: 'Access patterns drive storage choice more than hype.',
      },
      {
        point: 'Failure modes',
        detail: 'Design for partial outages, retries, and backpressure.',
      },
    ],
    related: [
      { toId: 'caching', kind: 'related' },
      { toId: 'microservices', kind: 'related' },
      { toId: 'observability', kind: 'related' },
      { toId: 'kafka', kind: 'related' },
      { toId: 'postgresql', kind: 'related' },
    ],
    icon: 'LayoutDashboard',
  },
  {
    id: 'concurrency',
    name: 'Concurrency',
    lexiconName: 'Concurrency',
    kind: 'concept',
    categoryIds: ['concept'],
    aliases: ['parallelism', 'multithreading'],
    summary: 'Structuring programs to make progress on multiple tasks safely and efficiently.',
    description:
      'Concurrency overlaps waiting and work (threads, async, actors) so systems stay responsive under load. Correctness requires understanding shared state, races, locks, memory models, and when parallelism actually helps.',
    whenToUse: [
      'I/O-bound servers, parallel CPU work, and pipelines that overlap waiting with computation.',
      'When latency hides behind network/disk and you can handle more in-flight work.',
    ],
    whenNot: ['Simple sequential scripts where synchronization complexity buys nothing.'],
    pitfalls: [
      {
        title: 'Race conditions and shared mutable state',
        detail: 'Bugs appear under load; prefer immutability, message passing, or clear locking.',
      },
      {
        title: 'Confusing concurrency with parallelism',
        detail:
          'Async can overlap I/O without using multiple cores; CPU-bound needs real parallelism.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Mutex vs semaphore vs channel — when each?',
        notes:
          'Mutex exclusive critical section; semaphore counts; channels for ownership transfer.',
      },
      {
        prompt: 'How do you avoid deadlock?',
        notes: 'Lock ordering, timeouts, try-lock, or lock-free/message-passing designs.',
      },
    ],
    cheatSheet: [
      { term: 'Race', meaning: 'Outcome depends on timing of concurrent accesses.' },
      { term: 'Deadlock', meaning: 'Cycle of waits — no progress possible.' },
      { term: 'Async I/O', meaning: 'Overlap waits without blocking a thread per request.' },
    ],
    reviewPoints: [
      {
        point: 'Shared state',
        detail: 'Minimize it; document ownership and synchronization.',
      },
      {
        point: 'Backpressure',
        detail: 'Unbounded queues turn latency spikes into OOMs.',
      },
      {
        point: 'Language models',
        detail: 'Goroutines, async/await, threads, actors — know your runtime’s model.',
      },
    ],
    related: [
      { toId: 'go', kind: 'pairs_with' },
      { toId: 'rust', kind: 'pairs_with' },
      { toId: 'system-design', kind: 'related' },
      { toId: 'caching', kind: 'related' },
    ],
    icon: 'Layers',
  },
  {
    id: 'caching',
    name: 'Caching',
    lexiconName: 'Caching',
    kind: 'concept',
    categoryIds: ['concept', 'backend'],
    aliases: ['cache'],
    summary: 'Storing reusable results closer to the consumer to cut latency and load.',
    description:
      'Caching trades freshness for speed by keeping hot data in memory (or at the edge). Correct caches need clear keys, TTLs/invalidation, and strategies for stampedes and consistency with the source of truth.',
    whenToUse: [
      'Read-heavy paths with expensive computes or database queries and tolerable staleness.',
      'CDN/edge caching of static or semi-static responses.',
    ],
    whenNot: [
      'Every write must be immediately visible everywhere and cache invalidation would be harder than the win.',
    ],
    pitfalls: [
      {
        title: 'Cache stampede',
        detail:
          'Many clients miss at once and crush the origin — use locking/singleflight/soft TTL.',
      },
      {
        title: 'Stale or wrong keys',
        detail:
          'Incomplete invalidation serves ghosts; key design must include version dimensions.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Cache-aside vs write-through vs write-behind?',
        notes:
          'Aside is common; through keeps cache warm on write; behind batches writes asynchronously.',
      },
      {
        prompt: 'How do you invalidate after a write?',
        notes: 'Delete or update keys; version namespaces; short TTL as safety net.',
      },
    ],
    cheatSheet: [
      { term: 'TTL', meaning: 'Time-to-live before an entry expires.' },
      { term: 'Cache-aside', meaning: 'App reads cache; on miss loads DB and populates cache.' },
      {
        term: 'Hit ratio',
        meaning: 'Fraction of reads served from cache — key efficiency metric.',
      },
    ],
    reviewPoints: [
      {
        point: 'Key design',
        detail: 'Include tenant, version, and relevant dimensions; avoid huge keys.',
      },
      {
        point: 'Consistency',
        detail: 'Know your staleness budget and invalidation path.',
      },
      {
        point: 'Layers',
        detail: 'Browser, CDN, app memory, Redis, DB buffer pool — each has a role.',
      },
    ],
    related: [
      { toId: 'redis', kind: 'pairs_with' },
      { toId: 'system-design', kind: 'related' },
      { toId: 'postgresql', kind: 'related' },
    ],
    icon: 'Zap',
  },
  {
    id: 'auth-oauth',
    name: 'Auth & OAuth',
    lexiconName: 'OAuth',
    kind: 'concept',
    categoryIds: ['concept', 'backend'],
    aliases: ['oauth', 'oauth2', 'authentication', 'authorization', 'oidc'],
    summary: 'Authentication, authorization, and delegated access with OAuth 2 / OIDC.',
    description:
      'Auth covers proving identity (authentication) and deciding permissions (authorization). OAuth 2.0 delegates access with tokens; OpenID Connect adds identity. Modern apps prefer short-lived access tokens, refresh rotation, and least-privilege scopes.',
    whenToUse: [
      'User login, SSO, and third-party API access with delegated permissions.',
      'Protecting APIs with bearer tokens, sessions, or mTLS between services.',
    ],
    whenNot: [
      'Internal scripts talking to a private network with no identity boundary — still prefer least privilege, but full OAuth may be overkill.',
    ],
    pitfalls: [
      {
        title: 'Treating access tokens as identity forever',
        detail: 'Skip expiry/rotation and stolen tokens become long-lived keys.',
      },
      {
        title: 'Confusing authn and authz',
        detail: 'Logged-in does not mean allowed — enforce scopes/roles/policies on every action.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Authorization Code + PKCE vs implicit flow — why PKCE?',
        notes: 'Public clients need PKCE; implicit is legacy and leak-prone.',
      },
      {
        prompt: 'Where should you store tokens in a SPA?',
        notes: 'Prefer httpOnly secure cookies via BFF; avoid long-lived tokens in localStorage.',
      },
    ],
    cheatSheet: [
      { term: 'Authn vs authz', meaning: 'Who you are vs what you may do.' },
      { term: 'Access token', meaning: 'Short-lived credential for API calls.' },
      { term: 'Refresh token', meaning: 'Longer-lived credential used to mint new access tokens.' },
      { term: 'OIDC', meaning: 'Identity layer on OAuth — ID tokens and userinfo.' },
    ],
    docsUrl: 'https://oauth.net/2/',
    reviewPoints: [
      {
        point: 'Flows',
        detail: 'Know auth code + PKCE for apps; client credentials for machine-to-machine.',
      },
      {
        point: 'Least privilege',
        detail: 'Scopes/roles should be tight; validate on the resource server.',
      },
      {
        point: 'Session threats',
        detail: 'CSRF, XSS token theft, and redirect URI validation are classic bugs.',
      },
    ],
    related: [
      { toId: 'rest', kind: 'pairs_with' },
      { toId: 'microservices', kind: 'related' },
      { toId: 'system-design', kind: 'related' },
    ],
    icon: 'Shield',
  },
  {
    id: 'observability',
    name: 'Observability',
    lexiconName: 'Observability',
    kind: 'concept',
    categoryIds: ['concept', 'devops'],
    aliases: ['monitoring', 'o11y'],
    summary: 'Understanding system behavior from metrics, logs, and traces.',
    description:
      'Observability is the ability to ask new questions about production without shipping new code. Metrics, structured logs, and distributed traces (plus profiling) let teams detect, diagnose, and prevent failures — ideally tied to SLOs.',
    whenToUse: [
      'Any production service — instrument golden signals and critical user journeys.',
      'Debugging distributed failures where logs alone cannot show request paths.',
    ],
    whenNot: [
      'Skipping instrumentation until after launch — you will fly blind during the first outage.',
    ],
    pitfalls: [
      {
        title: 'Metrics without context',
        detail: 'Dashboards that do not map to user journeys waste on-call time.',
      },
      {
        title: 'High-cardinality everything',
        detail: 'Unbounded labels/fields explode cost and query latency.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Metrics vs logs vs traces — what is each best for?',
        notes: 'Metrics for aggregates/alerts; logs for events; traces for request path latency.',
      },
      {
        prompt: 'How do SLIs/SLOs relate to alerting?',
        notes: 'Alert on burn rate of error budgets, not every CPU blip.',
      },
    ],
    cheatSheet: [
      { term: 'SLI', meaning: 'Service level indicator — a measured signal (e.g. success rate).' },
      { term: 'SLO', meaning: 'Target for an SLI over a window (e.g. 99.9% availability).' },
      { term: 'Trace', meaning: 'End-to-end request spans across services.' },
    ],
    docsUrl: 'https://opentelemetry.io/docs/',
    reviewPoints: [
      {
        point: 'Three pillars',
        detail: 'Metrics, logs, and traces — correlate them during incidents.',
      },
      {
        point: 'Golden signals',
        detail: 'Latency, traffic, errors, saturation (RED/USE).',
      },
      {
        point: 'Cardinality control',
        detail: 'Instrument carefully; exemplars beat infinite labels.',
      },
    ],
    related: [
      { toId: 'prometheus', kind: 'pairs_with' },
      { toId: 'grafana', kind: 'pairs_with' },
      { toId: 'microservices', kind: 'related' },
      { toId: 'system-design', kind: 'related' },
    ],
    icon: 'Activity',
  },
  {
    id: 'microservices',
    name: 'Microservices',
    lexiconName: 'Microservices',
    kind: 'concept',
    categoryIds: ['concept', 'backend'],
    aliases: ['microservice', 'service oriented'],
    summary: 'Architecting a system as independently deployable services.',
    description:
      'Microservices split a product into services owned by teams, with independent deploys and scaled data stores. The benefits (autonomy, scale) come with distributed-systems costs: networking, consistency, observability, and operational complexity.',
    whenToUse: [
      'Large products with clear domain boundaries and teams that need independent deploy cadence.',
      'When different parts of the system need different scaling or technology choices.',
    ],
    whenNot: [
      'Small teams/products — a modular monolith is often faster and more reliable early on.',
    ],
    pitfalls: [
      {
        title: 'Distributed monolith',
        detail: 'Services that must deploy together and share a database lose the benefits.',
      },
      {
        title: 'Chatty sync calls',
        detail:
          'Deep synchronous chains amplify latency and failure; design for async and bulkheads.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'When would you choose a monolith instead?',
        notes: 'Early product, unclear boundaries, small team — optimize for speed of change.',
      },
      {
        prompt: 'How do you handle transactions across services?',
        notes: 'Sagas, outbox, idempotency — avoid 2PC when possible.',
      },
    ],
    cheatSheet: [
      { term: 'Bounded context', meaning: 'Domain boundary that owns its model and data.' },
      { term: 'Saga', meaning: 'Sequence of local transactions with compensations for failures.' },
      {
        term: 'Bulkhead',
        meaning: 'Isolate failure so one dependency cannot take down everything.',
      },
    ],
    reviewPoints: [
      {
        point: 'Independent deployability',
        detail: 'If you cannot deploy alone, it is not really a microservice.',
      },
      {
        point: 'Data ownership',
        detail: 'Each service owns its store; integrate via APIs/events.',
      },
      {
        point: 'Operability',
        detail: 'Tracing, SLOs, and CI/CD are mandatory tax — budget for them.',
      },
    ],
    related: [
      { toId: 'kafka', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'grpc', kind: 'pairs_with' },
      { toId: 'observability', kind: 'related' },
      { toId: 'system-design', kind: 'related' },
    ],
    icon: 'Boxes',
  },
  {
    id: 'big-o',
    name: 'Big-O',
    lexiconName: 'Big-O',
    kind: 'concept',
    categoryIds: ['concept'],
    aliases: ['big o', 'time complexity', 'asymptotic complexity'],
    summary: 'Asymptotic notation for describing how algorithms scale with input size.',
    description:
      'Big-O describes upper bounds on growth of time or space as input size grows. It is the shared language of algorithm interviews and performance reasoning — useful for comparing approaches before micro-optimizing constants.',
    whenToUse: [
      'Comparing algorithms and data structures for scalability before implementing.',
      'Interview problems and performance design reviews.',
    ],
    whenNot: [
      'Micro-optimizing hot loops without measuring — constants and hardware effects dominate small n.',
    ],
    pitfalls: [
      {
        title: 'Ignoring constants and real hardware',
        detail: 'O(n) with huge constants can lose to O(n log n) for practical n.',
      },
      {
        title: 'Average vs worst case confusion',
        detail: 'Hash maps are average O(1); adversarial inputs and load factor matter.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is the time and space complexity of your solution?',
        notes: 'State worst-case Big-O for time and extra memory clearly.',
      },
      {
        prompt: 'Why is binary search O(log n)?',
        notes: 'Each step halves the search space.',
      },
    ],
    cheatSheet: [
      { term: 'O(1)', meaning: 'Constant — does not grow with n.' },
      { term: 'O(log n)', meaning: 'Logarithmic — e.g. binary search, balanced tree height.' },
      { term: 'O(n)', meaning: 'Linear — touch each element a constant number of times.' },
      { term: 'O(n log n)', meaning: 'Common for efficient comparison sorts.' },
    ],
    reviewPoints: [
      {
        point: 'Upper bound',
        detail: 'Big-O is an upper bound on growth, not exact runtime.',
      },
      {
        point: 'Amortized analysis',
        detail: 'Dynamic arrays append amortized O(1) despite occasional resize.',
      },
      {
        point: 'Space tradeoffs',
        detail: 'Faster algorithms often use more memory — say both.',
      },
    ],
    related: [
      { toId: 'system-design', kind: 'related' },
      { toId: 'python', kind: 'related' },
      { toId: 'java', kind: 'related' },
    ],
    icon: 'Sigma',
  },
];
