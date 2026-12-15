export const LANGUAGE_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  typescript: [
    'An API response is typed as User, but production crashes on user.name. What did the type checker miss?',
    'A type annotation or assertion does not validate JSON at runtime. Treat external data as unknown, validate its shape at the boundary, and narrow before using it. Model missing fields explicitly rather than hiding them with a non-null assertion. Test malformed and partial responses. Follow-up: how would you share a schema without coupling every client release to the server?',
  ],
  javascript: [
    'Why can a CPU-heavy callback freeze the UI even when it is declared async?',
    'Async functions run synchronously until they suspend; declaring one async does not move computation to another thread. Long tasks block rendering and input on the main thread. Measure the task, split work into bounded chunks or use a worker, and account for message-copying costs. Promises alone do not create parallelism. Follow-up: how can an unbounded microtask chain delay rendering?',
  ],
  python: [
    'A Python service needs to fetch many URLs and then run expensive calculations. How would you choose its concurrency model?',
    'Separate waiting from computation. Async I/O or a bounded thread pool can overlap network waits; CPU-bound Python work may need processes or native code that releases the GIL on conventional CPython builds. Account for serialization, memory, cancellation, and library support. Do not assume every Python runtime has the same threading constraints. Follow-up: what would you measure before adding workers?',
  ],
  go: [
    'Requests time out, but goroutine counts keep growing. What would you inspect?',
    'Look for goroutines blocked on sends, receives, locks, or I/O after their caller has returned. Propagate context cancellation, select on cancellation around blocking channel operations, and give each goroutine a clear lifetime. Bound fan-out and inspect goroutine profiles. A context does not automatically interrupt arbitrary code. Follow-up: who owns closing each channel?',
  ],
  rust: [
    'When should you use a borrowed reference, owned value, or Arc for shared state?',
    'Borrow when the owner outlives the use and ownership need not transfer. Move an owned value when responsibility transfers. Arc shares ownership across threads, but does not itself make mutation safe; interior mutation may need a Mutex or another synchronization strategy. Explain lifetimes as validity constraints rather than a way to extend storage. Follow-up: what happens when a lock is held across an await?',
  ],
  java: [
    'A shared HashMap occasionally loses updates. Would replacing it with ConcurrentHashMap fix every race?',
    'A concurrent map makes its supported operations thread-safe, but a separate read-then-write sequence can still race. Use atomic operations such as compute or merge when their semantics fit, or synchronize the larger invariant. Avoid assuming visibility implies atomicity. Test contended updates and inspect lock contention. Follow-up: what invariant spans more than one key?',
  ],
  kotlin: [
    'How would you ensure child coroutines stop when a screen or request goes away?',
    'Use structured concurrency with a scope owned by that lifecycle, propagate cancellation, and release resources in finally blocks. Cancellation is cooperative: blocking calls or CPU loops need appropriate handling. Do not swallow CancellationException as an ordinary recoverable failure. Choose supervision deliberately when sibling failures should be isolated. Follow-up: which work should survive the caller, and who owns it?',
  ],
  swift: [
    'A view model stays in memory after its screen closes. How do you reason about the leak?',
    'Draw the ownership graph and look for strong reference cycles, including closures captured by an object the view model owns. Use weak captures when the task should not keep the owner alive, and cancel work at the correct lifecycle boundary. Unowned references require a valid lifetime guarantee. Verify with memory tools rather than adding weak everywhere. Follow-up: how does asynchronous work change the lifetime?',
  ],
  cpp: [
    'An exception exits a function halfway through acquiring resources. How do you prevent leaks?',
    'Bind resources to RAII objects so destructors release them on scope exit. Prefer unique ownership by default; use shared ownership only when the lifetime is truly shared. Distinguish resource safety from a strong exception guarantee: a container or transaction may still need rollback to preserve its invariant. Follow-up: why should destructors generally avoid throwing?',
  ],
  csharp: [
    'Why can calling Result on a Task cause trouble, and how would you restructure the code?',
    'Blocking can deadlock in synchronization-context environments and can exhaust worker threads under server load. Prefer await through the call chain, propagate CancellationToken, and use async disposal where needed. Async does not make CPU work free or parallel. Explain the environment before claiming a deadlock is inevitable. Follow-up: how would you bound concurrent outbound requests?',
  ],
  ruby: [
    'A request allocates many temporary objects and latency spikes. What do you investigate before rewriting it?',
    'Profile allocation and garbage-collection behavior alongside database and network time. Reduce repeated parsing, unnecessary collection copies, and unbounded object retention where measurements justify it. In common MRI deployments, threads can overlap I/O but do not imply parallel Ruby CPU execution. Follow-up: what benchmark would distinguish allocation pressure from slow queries?',
  ],
  php: [
    'A PHP endpoint needs to return quickly while sending an email reliably. Where should the work live?',
    'Persist a durable job or outbox record and let a worker send the email with retries and idempotency. Do not rely on request lifetime or a successful HTTP response as proof the email was sent. Validate input and use parameterized database queries. Long-running workers also need explicit cleanup of per-job state. Follow-up: how do you avoid duplicate emails after a crash?',
  ],
  scala: [
    'Why can blocking work inside Futures degrade unrelated requests?',
    'Futures use an execution context, and blocking occupies its threads. Isolate blocking work on an appropriate bounded executor, keep asynchronous composition explicit, and apply timeouts at I/O boundaries. A failed Future is a value representing failure, not automatic retry or cancellation of other work. Follow-up: how would you bound a traversal over thousands of inputs?',
  ],
  elixir: [
    'What does a supervisor restart recover, and what does it not recover?',
    'Supervision restores a failed process according to its strategy; it does not automatically restore lost in-memory business state or undo external side effects. Choose restart boundaries, persist important state, and make repeated messages safe. Inspect mailbox growth and retry storms. Follow-up: how do you distinguish a transient crash from permanently invalid input?',
  ],
  sql: [
    'Two sessions both check that inventory is available and then decrement it. How can overselling occur?',
    'A check followed by a write can race. Use an atomic conditional update, suitable locking, or a transaction isolation strategy that protects the invariant. Inspect the affected-row count and handle contention or serialization retries. Transactions alone do not imply serial execution. Follow-up: how would you test this with two concurrent sessions?',
  ],
  dart: [
    'Why does awaiting a Future not prevent an expensive computation from freezing a Flutter screen?',
    'Await suspends until a result is available; it does not move synchronous computation off the current isolate. Use another isolate for sufficiently expensive CPU work and account for communication and transfer costs. Keep UI updates on the appropriate isolate and handle errors and cancellation at the task boundary. Follow-up: when would the isolate overhead outweigh the benefit?',
  ],
};
