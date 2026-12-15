export const PLATFORM_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  aws: [
    'A service must survive the loss of one availability zone. What would you verify?',
    'Distribute compute and dependent capacity across zones, inspect load-balancer health and database failover, and test the entire request path. Multi-zone placement alone does not guarantee sufficient surviving capacity or zero data loss. State explicit recovery-time and recovery-point objectives. Follow-up: which dependencies are still regional or shared single points of failure?',
  ],
  gcp: [
    'A workload can access far more cloud resources than it needs. How would you reduce its permissions?',
    'Identify its service identity and actual API operations, grant narrowly scoped roles, and separate human from workload access. Prefer short-lived workload credentials over embedded keys where supported. Verify effective permissions and audit denied operations during rollout. Follow-up: how would you prevent one environment from impersonating another environment’s identity?',
  ],
  azure: [
    'How would you let an application access a secret without placing a long-lived credential in its configuration?',
    'Use an appropriate managed identity and grant only the necessary access to the secret store. Separate identity authentication from resource authorization, verify tenant and environment boundaries, and define rotation and outage behavior. Follow-up: how would local development authenticate without copying production credentials?',
  ],
  kubernetes: [
    'A deployment repeatedly restarts healthy but slow-starting pods. What could be wrong with its probes?',
    'Liveness failures trigger restarts; readiness determines traffic eligibility; a startup probe can protect a slow startup phase. Check probe timeouts, resource limits, and dependency coupling. A liveness check should not turn a brief downstream outage into a restart storm. Follow-up: how would you test a rolling update with limited spare capacity?',
  ],
  docker: [
    'A container works on one developer’s machine but fails in deployment. What makes the image reproducible?',
    'Pin appropriate base and dependency inputs, use a controlled build context, and separate build-time from runtime configuration. Check architecture, filesystem permissions, entrypoint, and required runtime libraries. An image packages userspace, not an independent host kernel. Follow-up: why should secrets stay out of image layers even if deleted in a later layer?',
  ],
  terraform: [
    'A plan proposes replacing a production resource unexpectedly. What should happen before apply?',
    'Inspect the changed attribute, provider behavior, state, and any out-of-band drift. Verify workspace and target account, understand replacement ordering and dependencies, and use review and state locking. State may contain sensitive values and requires protected storage. Follow-up: how would you adopt an existing resource without accidentally recreating it?',
  ],
  'ci-cd': [
    'A deployment succeeds technically but breaks users. What should a delivery pipeline verify?',
    'Build and test a reproducible artifact, check migration compatibility and runtime health, and validate a representative user flow after rollout. Separate deployment from feature exposure where useful. Define rollback or roll-forward procedures for both code and data. Follow-up: what evidence would stop a progressive rollout before all users are affected?',
  ],
  git: [
    'When would you revert a shared commit instead of resetting the branch?',
    'A revert records an inverse change while preserving shared history; resetting and force-pushing rewrite what collaborators may already depend on. Inspect dependencies and test the resulting state, especially for merge commits. Neither operation reverses an external deployment or database change by itself. Follow-up: how would you recover a local commit that no branch currently references?',
  ],
  linux: [
    'A Linux service is slow but CPU usage is low. What do you inspect next?',
    'Look at I/O wait, memory pressure, page faults, disk latency, network waits, file-descriptor limits, and lock contention. Correlate process-level evidence with request latency rather than guessing from one system metric. Load average is not simply CPU percentage. Follow-up: how would you distinguish a resource limit from an upstream timeout?',
  ],
  nginx: [
    'Clients see gateway errors during a rolling deployment. What proxy behavior would you inspect?',
    'Check upstream health, connection reuse, graceful shutdown, DNS or endpoint changes, and timeout alignment. Preserve request identifiers and forwarding headers only across trusted proxies. Retrying an unsafe request can duplicate effects. Follow-up: what makes retrying a GET different from retrying a payment POST?',
  ],
  ansible: [
    'What makes an Ansible task idempotent, and how would you verify it?',
    'Describe the desired state and use modules that converge to it rather than running an unconditional shell command. A second run should report no change when the target already matches. Check mode is useful but not a universal proof. Follow-up: how would handlers and partial failure affect a rolling service update?',
  ],
  prometheus: [
    'Why can adding user IDs as metric labels destabilize monitoring?',
    'Every distinct label combination creates another time series, so unbounded dimensions can explode memory and storage. Use bounded labels for metrics and logs or traces for individual-request detail. Choose counters, gauges, and histograms according to the question. Follow-up: why should you calculate a rate for a monotonically increasing request counter?',
  ],
  grafana: [
    'A dashboard’s average latency looks healthy while users complain. What would you change?',
    'Inspect latency distributions, tail percentiles, error rate, traffic, and segmentation by meaningful bounded dimensions. Confirm time ranges, units, aggregation, and missing data. A dashboard is a view over data sources, not evidence that instrumentation is correct. Follow-up: why can averaging percentiles across instances misrepresent overall latency?',
  ],
  jenkins: [
    'How would you prevent a build job from leaking credentials or contaminating the next build?',
    'Use isolated agents, scoped credential binding, protected logs, and controlled workspace cleanup. Treat pull-request code as untrusted and keep privileged publishing steps behind an appropriate trust boundary. Pin build inputs and preserve artifact provenance. Follow-up: which credentials should never be available to a forked pull request?',
  ],
  'github-actions': [
    'What security boundary matters when a workflow runs on pull-request code?',
    'Distinguish untrusted contribution code from trusted release automation. Minimize token permissions, avoid exposing secrets to untrusted steps, and pin third-party actions appropriately. Review event context and checkout behavior before combining privileged events with pull-request code. Follow-up: how would you publish an artifact without trusting a contributor-controlled script with release credentials?',
  ],
  helm: [
    'A Helm upgrade renders valid YAML but the application fails. What else needs validation?',
    'Validate values, rendered resources, API compatibility, configuration, and application health. Kubernetes accepting manifests does not prove the workload is ready or its data migration is safe. Understand hooks and rollback limitations. Follow-up: how would you test a chart against both a fresh install and an upgrade with existing state?',
  ],
  lambda: [
    'A retried function invocation duplicates a business operation. How do you design for it?',
    'Understand the trigger’s delivery and retry contract, use a stable operation key, and make side effects idempotent. Bound concurrency to protect downstream systems and inspect timeout and partial-failure handling. Warm execution state may be reused but is not durable storage. Follow-up: where would you store deduplication state and how long must it live?',
  ],
  serverless: [
    'When can serverless reduce operations work but increase architectural complexity?',
    'Managed execution removes some server management while introducing event contracts, concurrency limits, cold starts, and distributed failure handling. Compare latency, runtime duration, traffic shape, cost, and observability needs. Serverless does not mean no servers or no operational ownership. Follow-up: what workload would you keep on a long-running service instead?',
  ],
  datadog: [
    'How would you connect a production error to the deployment that introduced it?',
    'Carry service, environment, version, and trace context consistently across telemetry. Correlate error-rate and latency changes with deployment markers, then inspect representative traces and logs. Control sensitive fields, retention, sampling, and high-cardinality cost. Follow-up: what evidence would distinguish correlation from a causal regression?',
  ],
  bash: [
    'Why does a shell script fail on filenames containing spaces or wildcard characters?',
    'Unquoted expansion can split words and expand patterns. Quote variable expansions, use arrays for argument lists, and handle exit statuses deliberately. Avoid parsing human-oriented command output when a structured interface exists. Follow-up: why can piping to a loop change where variable updates are visible?',
  ],
  devops: [
    'What would you improve first if releases are infrequent and incident recovery is slow?',
    'Map the delivery path and find the measured bottleneck: manual handoffs, unreliable tests, risky batches, or missing observability. Reduce batch size and make builds, deployment, and recovery repeatable. Track both delivery speed and failure or recovery outcomes. Follow-up: how would you avoid optimizing deployment count while making customer reliability worse?',
  ],
  sre: [
    'An error budget is nearly exhausted. How should that influence release decisions?',
    'Use a user-relevant SLI and agreed SLO to quantify reliability, then apply the team’s error-budget policy to prioritize risk reduction. Investigate burn rate over useful windows and improve recovery rather than treating every alert equally. Follow-up: why can a service with high uptime still violate a latency SLO?',
  ],
  opentelemetry: [
    'A trace stops at a queue boundary. What must be propagated?',
    'Carry appropriate trace context through the message and extract it in the consumer, representing asynchronous work with parentage or links as appropriate. Preserve semantic meaning, sampling decisions, and privacy boundaries. OpenTelemetry instruments and transports telemetry; a backend stores and analyzes it. Follow-up: what happens when a batch contains messages from several traces?',
  ],
  argocd: [
    'Someone hot-fixes a Kubernetes resource, but the change disappears. Why?',
    'A GitOps reconciler compares live state with desired state and may undo drift when configured to self-heal. Make durable changes in the declared source and understand sync, pruning, and ownership rules. Emergency changes need an explicit reconciliation plan. Follow-up: why does reverting Git not necessarily reverse a database migration?',
  ],
  cloudflare: [
    'How could an edge cache accidentally expose one user’s response to another?',
    'A cache key or cache rule may ignore identity-dependent variation. Keep personalized responses out of shared caching unless the key and authorization contract explicitly support them. Inspect cache headers, cookies, query parameters, and edge rules. Follow-up: how do you invalidate a cached response after a permissions change?',
  ],
  supabase: [
    'A browser client can query the database directly. Where must user isolation be enforced?',
    'Enforce authorization in database policies and server boundaries, not merely in frontend filters. Test row-level security with different users and unauthenticated requests, and keep privileged service credentials off the client. Authentication establishes identity; policies determine allowed rows and actions. Follow-up: what happens if a privileged backend bypasses row-level security?',
  ],
};
