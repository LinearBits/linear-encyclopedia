export const CONCEPT_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  'machine-learning': [
    'A model has excellent offline accuracy but performs poorly after launch. What would you investigate?',
    'Check train-serving feature parity, leakage, split strategy, label quality, class balance, and distribution shift. Compare against a meaningful baseline and business-relevant error costs, not accuracy alone. Preserve a held-out evaluation set. Follow-up: how would delayed labels affect monitoring and retraining decisions?',
  ],
  llms: [
    'How would you evaluate an LLM feature before trusting a fluent answer?',
    'Use representative tasks with explicit correctness and failure criteria, evaluate unsupported claims and instruction-following, and measure latency and cost. Separate deterministic checks from human judgment. A plausible answer is not evidence of factual correctness. Follow-up: when should the system abstain or request human review?',
  ],
  nlp: [
    'Why can a random split over text examples overstate model quality?',
    'Near duplicates, documents from the same source, or future information can leak across splits. Split at the right entity or time boundary, fit preprocessing only on training data, and inspect performance across language and domain slices. Follow-up: how would you evaluate rare but costly misclassifications?',
  ],
  'computer-vision': [
    'A vision model fails on a new camera despite strong test scores. What changed?',
    'Compare resolution, compression, lighting, viewpoint, preprocessing, and label distribution. Build representative held-out sets and inspect failure slices rather than relying on one aggregate score. Augmentation must preserve label meaning. Follow-up: how would you separate a data-pipeline bug from genuine domain shift?',
  ],
  rest: [
    'A client times out after creating an order. How can it retry without creating a duplicate?',
    'Define an idempotency contract using a stable operation key, persist the key and effect consistently, and return the prior result for an equivalent retry. Distinguish HTTP method semantics from business guarantees. Timeouts leave the outcome unknown. Follow-up: what should happen if the same key is reused with a different payload?',
  ],
  grpc: [
    'What happens if a caller retries an RPC after its deadline expires?',
    'The server may already have performed the operation even when the caller sees a deadline error. Propagate deadlines, support cancellation where possible, and retry only according to an explicit idempotency and backoff policy. Use protobuf field evolution rules to preserve compatibility. Follow-up: why does cancellation not necessarily roll back a committed write?',
  ],
  websocket: [
    'A client reconnects after losing a WebSocket connection. How does it recover missed updates?',
    'Define sequence identifiers or a resumable cursor and a snapshot or replay path. Heartbeats detect some dead connections, but reconnecting alone does not restore missed state. Bound buffers and handle slow consumers. Recheck authorization as needed. Follow-up: how would you handle an expired replay window?',
  ],
  'system-design': [
    'What should you establish before drawing services for a system-design interview?',
    'Clarify users, core operations, traffic shape, data size, latency, durability, and consistency requirements. State assumptions, sketch the simplest viable data flow, then identify bottlenecks and failure modes. Tie each component to a requirement. Follow-up: what design decision changes first if traffic or durability requirements increase by an order of magnitude?',
  ],
  concurrency: [
    'How can individually thread-safe operations still violate a business invariant?',
    'A compound read-check-write sequence may interleave with another operation. Define the shared invariant and make the necessary scope atomic with a lock, transaction, compare-and-swap loop, or ownership model. Visibility, atomicity, and ordering are different concerns. Follow-up: how would you test a race that rarely reproduces?',
  ],
  caching: [
    'How do you decide whether stale data is acceptable?',
    'Start with the data’s correctness and freshness requirements. Define the source of truth, cache key, invalidation or expiration policy, and behavior during failures. Prices, permissions, and public reference data may need different policies. Measure hit rate and backend pressure. Follow-up: what prevents a cache stampede when a popular key expires?',
  ],
  'auth-oauth': [
    'Why is OAuth authorization not the same as proving who a user is?',
    'OAuth delegates access to a resource; identity login typically adds an authentication protocol such as OpenID Connect. Validate the intended issuer, audience, redirect flow, and anti-forgery protections, and use appropriate PKCE support. Do not treat an arbitrary access token as an identity assertion. Follow-up: how do scopes differ from your application’s object-level authorization?',
  ],
  observability: [
    'How would you diagnose a latency regression across several services?',
    'Start with user-visible latency and error signals, correlate request traces across boundaries, and inspect dependency timing, saturation, and recent changes. Use logs for detailed events with safe identifiers. Sampling and missing context can hide evidence. Follow-up: what telemetry would distinguish time spent queued from time spent executing?',
  ],
  microservices: [
    'When would splitting a service make the system harder to operate?',
    'A split adds network failure modes, deployment coordination, distributed data ownership, and observability needs. Prefer a boundary with clear ownership and independent change requirements; a modular monolith may be simpler when those conditions are absent. Follow-up: how would you preserve an invariant that previously fit inside one database transaction?',
  ],
  'big-o': [
    'Two algorithms are O(n). Why can their real performance differ substantially?',
    'Big O describes asymptotic growth, not constant factors, memory locality, allocations, I/O, or input distribution. State whether the bound is worst-case, average, or amortized, and include space complexity. Benchmark representative sizes only after verifying correctness. Follow-up: when can an O(n log n) implementation beat an O(n) one for practical inputs?',
  ],
  jwt: [
    'A JWT decodes successfully. What still needs validation before accepting it?',
    'Decoding is not signature verification. Verify the allowed algorithm and trusted key, issuer, audience, expiration, and other required claims. Apply application authorization separately. Signed tokens are not necessarily encrypted, and revocation requires a defined strategy. Follow-up: how do key rotation and cached keys affect validation?',
  ],
  'event-driven': [
    'An event consumer receives the same event twice and another event out of order. What assumptions must change?',
    'Specify delivery, ordering, identity, and schema contracts explicitly. Make effects idempotent, detect duplicates where necessary, and use versions or sequence numbers when order matters. Persist events and state consistently, often with an outbox. Follow-up: what distinguishes a business event from a command that can be rejected?',
  ],
  'distributed-systems': [
    'A request times out between two services. Can the caller conclude that nothing happened?',
    'No: the operation may have completed while the response was lost. Use operation identifiers, status lookup, idempotent retries, and explicit consistency guarantees. Distinguish network uncertainty from a definitive application rejection. Follow-up: how would a partition affect a design that requires a quorum for writes?',
  ],
  'zero-trust': [
    'What changes when network location is no longer considered sufficient evidence of trust?',
    'Authenticate workloads and users, authorize each relevant resource access with least privilege, and evaluate context and credential lifetime. Segment access and collect useful audit evidence. Being on a private network does not replace identity or authorization checks. Follow-up: how would you contain a compromised service identity?',
  ],
  'scikit-learn': [
    'Why should scaling and feature selection be inside the cross-validation pipeline?',
    'Fitting transformations on the whole dataset lets validation information influence training and inflates scores. Fit each transformation only on the training fold through a pipeline, and use a split appropriate to time or grouped entities. Follow-up: when would you need nested cross-validation for hyperparameter selection?',
  ],
  langchain: [
    'When would you use an orchestration framework instead of calling a model API directly?',
    'Use it when its composition, integrations, or state abstractions reduce real complexity. Keep prompts, tool schemas, retries, tracing, and evaluation inspectable; avoid hiding a simple request behind unnecessary machinery. Persist workflow state deliberately. Follow-up: how would you prevent a retry from repeating a tool’s irreversible side effect?',
  ],
  openai: [
    'How would you make an application using a model API reliable when outputs or tool arguments are unexpected?',
    'Validate outputs against the application contract, enforce tool authorization server-side, and handle refusal, timeout, rate limits, and partial output explicitly. Evaluate representative tasks and set bounded retries, token budgets, and timeouts. Never let generated arguments bypass business validation. Follow-up: how would you safely replay a failed request that invoked a tool?',
  ],
  rag: [
    'A retrieval-augmented answer cites documents but is still wrong. Where do you investigate?',
    'Separate retrieval quality from answer grounding. Check chunk boundaries, query matching, ranking, freshness, permissions, and whether the cited passage supports the claim. Evaluate retrieval recall and answer faithfulness separately, and allow abstention. Follow-up: how would you stop one tenant’s documents from entering another tenant’s context?',
  ],
  'vector-databases': [
    'Why can the nearest embedding match still be an unsuitable search result?',
    'Similarity is not truth, authorization, freshness, or exact keyword matching. Evaluate the embedding model, distance metric, metadata filters, approximate-search recall, and hybrid retrieval where appropriate. Rebuild or version embeddings when the representation changes. Follow-up: how would you measure the latency-versus-recall trade-off?',
  ],
  huggingface: [
    'What should be versioned together when deploying a pretrained model?',
    'Keep model weights, configuration, tokenizer or processor, preprocessing, and inference code compatible and reproducible. Review the model’s intended use, license, and evaluation limits. Treat downloaded executable model code as code requiring review. Follow-up: how would you prove that local and deployed tokenization produce the same inputs?',
  ],
};
