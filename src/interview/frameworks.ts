export const FRAMEWORK_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  react: [
    'A search box shows results for an older query after the user types quickly. How would you fix it?',
    'Responses may arrive out of order. Associate each request with its query and ignore stale completions or cancel obsolete requests; also handle loading and failure for the current query. Keep effect dependencies honest and clean up subscriptions. Debouncing reduces requests but does not by itself prevent races. Follow-up: what changes when the component unmounts?',
  ],
  nextjs: [
    'How do you decide which parts of a page belong on the server and which need a client boundary?',
    'Keep data access and secrets on the server; put event handlers and browser-only state behind a client boundary. Pass only serializable, authorized data across it. Explain rendering, hydration, and cache freshness separately, and verify behavior for the project version and router. Follow-up: how would you prevent personalized content from entering a shared cache?',
  ],
  vue: [
    'When would you use a computed value rather than a watcher?',
    'Use a computed value for derived state and a watcher for side effects such as fetching or synchronizing an external system. Keep computed evaluation free of side effects. Watch the intended reactive source and handle cleanup of asynchronous work. Avoid duplicated state that can drift. Follow-up: how would you prevent stale requests from replacing newer data?',
  ],
  angular: [
    'A component keeps receiving stream events after navigation. What is the lifecycle mistake?',
    'The subscription outlives its owner. Use lifecycle-aware teardown or template-managed subscriptions, and understand whether the observable completes itself. Prefer derived streams to nested subscriptions, with explicit loading and failure behavior. Do not use change-detection workarounds to hide a leaking subscription. Follow-up: how would you test teardown?',
  ],
  svelte: [
    'How would you avoid two parts of a Svelte UI disagreeing about the same value?',
    'Choose one owner for the state and derive dependent values rather than synchronizing duplicate copies with effects. Use the reactive primitives appropriate to the project version and separate derived computation from side effects. Clean up external subscriptions. Follow-up: when should state stay local instead of moving into a shared store?',
  ],
  graphql: [
    'A GraphQL endpoint makes hundreds of database calls for one request. How do you diagnose and constrain it?',
    'Trace resolver calls to identify N+1 loading, batch related reads, and scope memoization to the request and authorization context. Limit query depth or cost and paginate large collections. A single HTTP endpoint does not imply a single database query. Follow-up: where must authorization run to prevent cross-user cache leaks?',
  ],
  tailwind: [
    'A class assembled from API data works locally but disappears in a production build. What would you check?',
    'Utility generation depends on discoverable class names and the configured source scanning for the installed version. Prefer an explicit map of complete allowed classes or a documented inclusion mechanism. Do not interpolate arbitrary user input into styles. Keep repeated design choices in shared components or tokens. Follow-up: how would you verify all variants in the production artifact?',
  ],
  nodejs: [
    'Throughput collapses when one endpoint performs large synchronous JSON processing. Why?',
    'The event loop cannot serve other callbacks while synchronous work runs. Profile event-loop delay and CPU time, bound payload sizes, and move sufficiently expensive computation to workers or separate services. Streams can bound memory but do not remove CPU cost. Follow-up: how would you apply backpressure instead of buffering everything?',
  ],
  django: [
    'A list page becomes slower in direct proportion to its row count. What ORM behavior do you suspect?',
    'Inspect SQL counts for N+1 related-object access. Use select_related for suitable single-valued joins and prefetch_related for suitable collections, then verify queries and memory on realistic data. Paginate and select only needed fields. Follow-up: how do transaction boundaries and lazy query evaluation affect the result?',
  ],
  rails: [
    'How can a background job safely retry after it created a record but before it acknowledged completion?',
    'Design the operation around a stable idempotency key and enforce uniqueness in the database. Keep transaction boundaries explicit and enqueue reliably after the relevant commit or through an outbox. Application-level validation alone can race. Follow-up: how would you handle an external side effect that cannot join the database transaction?',
  ],
  spring: [
    'Why might a transaction annotation appear to do nothing when one method calls another on the same object?',
    'In proxy-based transaction management, self-invocation can bypass the proxy that starts the transaction. Confirm the configured interception mode, move the boundary to an invoked service or use an explicit transaction API, and test rollback behavior. Also inspect exception and propagation rules. Follow-up: what changes when work runs asynchronously?',
  ],
  fastapi: [
    'An async endpoint calls a blocking database client. Why are unrelated requests slowing down?',
    'Blocking work inside an async path can occupy the event-loop thread. Use a compatible asynchronous client or an appropriate bounded offload path, and measure connection-pool saturation. Request validation does not replace authorization or database constraints. Follow-up: how do timeouts and cancellation reach the database operation?',
  ],
  flask: [
    'Where should request-specific identity live, and why should it not be a module global?',
    'A global mutable identity can leak between concurrent requests or workers. Use request-scoped context, validate authentication at the boundary, and pass explicit identity to business logic. Deployment workers have separate memory, so globals are not a shared durable store. Follow-up: how would you test two users making overlapping requests?',
  ],
  express: [
    'What makes middleware order part of an Express security boundary?',
    'Middleware runs in registration order. Apply parsing limits, authentication, authorization, and route handling at deliberate boundaries; put error handling where it can receive failures. Check async error behavior for the installed Express version. Never treat client-provided identity as trusted. Follow-up: what happens if a handler sends a response and then continues?',
  ],
  nestjs: [
    'How would you separate validation, authorization, and business rules in a NestJS endpoint?',
    'Use validation at the input boundary, guards for access decisions, and services for business invariants and transaction work. Dependency injection makes ownership explicit but does not make provider state request-safe automatically. Choose provider scope deliberately. Follow-up: where would you test an owner-only update so another controller cannot bypass it?',
  ],
  vite: [
    'A browser module works in development but fails in the production bundle. What would you compare?',
    'Compare dependency resolution, environment variables, asset paths, dynamic imports, and code that assumes Node globals. Development serving and production bundling are different execution paths. Reproduce with a built preview and inspect the failing chunk and network response. Never place secrets in client-exposed environment variables. Follow-up: how would you test a deployment under a subpath?',
  ],
  flutter: [
    'A scrolling list drops frames. How do you distinguish expensive builds from expensive painting?',
    'Profile frame timing and rebuild behavior in a representative performance mode. Use lazy lists, stable identity, scoped state updates, and avoid expensive synchronous work on the UI isolate. Repaint boundaries and caching help particular bottlenecks, not every slow frame. Follow-up: what evidence would justify moving work to an isolate?',
  ],
  'react-native': [
    'A large feed feels smooth until new data arrives. What would you measure?',
    'Measure JavaScript work, native rendering, image decoding, and list virtualization separately. Keep item identity stable, limit unnecessary rerenders, and avoid heavy synchronous transformations during interaction. Test on a representative device in a release build. Follow-up: how do you preserve scroll position and accessible focus when items are inserted?',
  ],
  pytorch: [
    'Why might validation metrics change when you forget to switch a model to evaluation mode?',
    'Some layers, including dropout and batch normalization, behave differently during training and evaluation. Use evaluation mode and disable gradient recording for inference when appropriate; these are separate controls. Keep preprocessing and data splits consistent, and avoid leakage. Follow-up: why does disabling gradients alone not switch layer behavior?',
  ],
  tensorflow: [
    'A model trains well but gives different results when served. What contract would you audit?',
    'Compare feature order, preprocessing, dtypes, shapes, vocabulary, and training-versus-inference behavior. Export the preprocessing contract with the model where practical and test a fixed input end to end. Separate numerical variation from a broken input contract. Follow-up: how would you monitor distribution drift without assuming labels arrive immediately?',
  ],
};
