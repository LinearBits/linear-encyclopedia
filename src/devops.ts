import type { TechSkillDef } from './types.js';

export const DEVOPS_SKILLS: readonly TechSkillDef[] = [
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    lexiconName: 'Kubernetes',
    kind: 'platform',
    categoryIds: ['devops', 'cloud'],
    aliases: ['k8s', 'kube'],
    summary: 'Container orchestration standard for deploying and scaling services.',
    description:
      'Kubernetes automates deploying, scaling, and healing containerized workloads across a cluster. You declare desired state (Deployments, Services); controllers continuously reconcile actual state toward it.',
    whenToUse: [
      'Running many containerized services that need scheduling, scaling, and self-healing.',
      'Platform teams standardizing deploy/rollout patterns across environments.',
    ],
    whenNot: ['A single small app where a PaaS or one VM would be simpler and cheaper to operate.'],
    pitfalls: [
      {
        title: 'No resource requests/limits',
        detail: 'Without them the scheduler cannot pack pods safely and noisy neighbors win.',
      },
      {
        title: 'Config in images',
        detail:
          'Bake env-specific config into images instead of ConfigMaps/Secrets and you cannot promote builds.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Pods vs Deployments vs Services — what does each own?',
        notes: 'Pod = runtime unit; Deployment = replica lifecycle; Service = stable networking.',
      },
      {
        prompt: 'How do liveness and readiness probes differ?',
        notes: 'Liveness restarts broken pods; readiness removes them from Service endpoints.',
      },
    ],
    cheatSheet: [
      {
        term: 'Pod',
        meaning: 'Smallest schedulable unit — one or more containers sharing network/volume.',
      },
      {
        term: 'Deployment',
        meaning: 'Declarative controller for replica sets and rolling updates.',
      },
      { term: 'Service', meaning: 'Stable virtual IP/DNS over a set of pod endpoints.' },
    ],
    docsUrl: 'https://kubernetes.io/docs/',
    usageExamples: [
      {
        title: 'Deployment manifest',
        lang: 'yaml',
        code: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels: { app: web }\n  template:\n    metadata:\n      labels: { app: web }\n    spec:\n      containers:\n        - name: web\n          image: web:1.2.3',
        note: 'Declares 3 replicas; the controller keeps that many pods running.',
      },
    ],
    reviewPoints: [
      {
        point: 'Pods vs Deployments',
        detail: 'A Pod is the smallest unit; a Deployment manages replica sets of pods.',
      },
      {
        point: 'Services and networking',
        detail: 'ClusterIP/NodePort/LoadBalancer expose pods; DNS resolves service names.',
      },
      {
        point: 'Reconciliation loop',
        detail: 'Controllers drive actual state toward declared desired state continuously.',
      },
      {
        point: 'Probes and resources',
        detail: 'liveness/readiness probes + requests/limits govern scheduling and health.',
      },
    ],
    related: [
      { toId: 'docker', kind: 'depends_on' },
      { toId: 'terraform', kind: 'pairs_with' },
      { toId: 'aws', kind: 'pairs_with' },
      { toId: 'prometheus', kind: 'pairs_with' },
    ],
    icon: 'Ship',
  },
  {
    id: 'docker',
    name: 'Docker',
    lexiconName: 'Docker',
    kind: 'tool',
    categoryIds: ['devops'],
    aliases: ['containers'],
    summary: 'Container tooling that packages apps with their dependencies.',
    description:
      'Docker packages an app and its dependencies into a portable image that runs identically anywhere. Images are built from a Dockerfile in layers; containers are running instances of images.',
    whenToUse: [
      'Reproducible local/dev/prod runtimes and packaging services for Kubernetes or Compose.',
      'Isolating dependencies without a full VM per service.',
    ],
    whenNot: [
      'When you only need a language runtime on a single host and container overhead is pure cost.',
    ],
    pitfalls: [
      {
        title: 'Fat images and poor layer order',
        detail:
          'Copying source before installing deps busts cache; skip multi-stage and ship build tools.',
      },
      {
        title: 'Running as root with secrets in layers',
        detail: 'Secrets in ENV/build args can leak into image history.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Image vs container — what is the difference?',
        notes: 'Image is immutable template; container is a running instance with writable layer.',
      },
      {
        prompt: 'Why use multi-stage builds?',
        notes: 'Compile in a heavy stage; copy only artifacts into a slim runtime image.',
      },
    ],
    cheatSheet: [
      { term: 'Image', meaning: 'Immutable layered filesystem + metadata + default command.' },
      { term: 'Container', meaning: 'Running (or stopped) instance of an image.' },
      { term: 'Layer cache', meaning: 'Rebuild skips unchanged Dockerfile steps for speed.' },
    ],
    docsUrl: 'https://docs.docker.com/',
    usageExamples: [
      {
        title: 'Dockerfile',
        lang: 'dockerfile',
        code: 'FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD ["node", "server.js"]',
      },
    ],
    reviewPoints: [
      {
        point: 'Images vs containers',
        detail: 'An image is the immutable template; a container is a running instance.',
      },
      {
        point: 'Layer caching',
        detail: 'Order Dockerfile steps least- to most-changing to reuse cached layers.',
      },
      {
        point: 'Multi-stage builds',
        detail: 'Build in one stage, copy only artifacts into a slim final image.',
      },
    ],
    related: [
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'linux', kind: 'depends_on' },
      { toId: 'ci-cd', kind: 'pairs_with' },
    ],
    icon: 'Container',
  },
  {
    id: 'terraform',
    name: 'Terraform',
    lexiconName: 'Terraform',
    kind: 'tool',
    categoryIds: ['devops', 'cloud'],
    aliases: ['iac', 'tf'],
    summary: 'Infrastructure-as-code tool for declaratively provisioning cloud resources.',
    description:
      'Terraform describes cloud infrastructure as code and uses a plan/apply workflow against a state file. Providers cover AWS, GCP, Azure, Kubernetes, and many SaaS APIs so teams can review infra changes like application PRs.',
    whenToUse: [
      'Provisioning and changing cloud resources with reviewable, repeatable plans.',
      'Multi-environment infrastructure that should not be clicked together in consoles.',
    ],
    whenNot: [
      'One-off experiments where the state/ops overhead exceeds the benefit of a console change.',
    ],
    pitfalls: [
      {
        title: 'State mismanagement',
        detail: 'Local state, missing locks, or manual console edits cause drift and corruption.',
      },
      {
        title: 'Giant root modules',
        detail: 'Monoliths make blast radius huge; split by domain with clear interfaces.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What does terraform plan show, and why is state required?',
        notes: 'Diff of desired vs actual; state maps resources to real IDs.',
      },
      {
        prompt: 'How do you handle secrets in Terraform?',
        notes: 'Avoid plaintext in state; use secret managers and sensitive flags carefully.',
      },
    ],
    cheatSheet: [
      {
        term: 'State',
        meaning: 'JSON mapping of resource addresses to real cloud IDs/attributes.',
      },
      { term: 'Plan', meaning: 'Dry-run diff of create/update/destroy actions.' },
      { term: 'Provider', meaning: 'Plugin that talks to a cloud or API (aws, google, …).' },
    ],
    docsUrl: 'https://developer.hashicorp.com/terraform/docs',
    usageExamples: [
      {
        title: 'S3 bucket resource',
        lang: 'hcl',
        code: 'resource "aws_s3_bucket" "logs" {\n  bucket = "acme-app-logs"\n\n  tags = {\n    env = "prod"\n  }\n}',
      },
    ],
    reviewPoints: [
      {
        point: 'Declarative state',
        detail: 'The state file tracks real resources; plan/apply reconciles desired vs actual.',
      },
      { point: 'Idempotency', detail: 'Re-applying an unchanged config is a no-op.' },
      {
        point: 'Remote state and locking',
        detail: 'Use backend + lock (e.g. S3+DynamoDB) for team safety.',
      },
    ],
    related: [
      { toId: 'aws', kind: 'pairs_with' },
      { toId: 'gcp', kind: 'pairs_with' },
      { toId: 'azure', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'ansible', kind: 'related' },
    ],
    icon: 'Boxes',
  },
  {
    id: 'ci-cd',
    name: 'CI/CD',
    lexiconName: 'CI/CD',
    kind: 'concept',
    categoryIds: ['devops', 'concept'],
    aliases: ['cicd', 'continuous integration', 'continuous delivery'],
    summary: 'Continuous integration and delivery — automated build, test, and deploy pipelines.',
    description:
      'CI/CD automates verifying every change (build, test, lint, security checks) and releasing it to environments. Good pipelines make small, reversible deploys the default and catch regressions before users do.',
    whenToUse: [
      'Any team shipping software more than rarely — automate the path from commit to environment.',
      'When you need consistent quality gates (tests, lint, scans) on every change.',
    ],
    whenNot: ['One-person throwaway scripts with no regression risk — keep tooling proportional.'],
    pitfalls: [
      {
        title: 'Flaky tests blocking merges',
        detail: 'Unreliable gates train people to ignore or bypass the pipeline.',
      },
      {
        title: 'Deploy without rollback',
        detail: 'Pipelines that only go forward leave you stranded on bad releases.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is the difference between continuous delivery and continuous deployment?',
        notes: 'Delivery keeps release ready; deployment auto-ships to production.',
      },
      {
        prompt: 'How would you design a pipeline for a microservice?',
        notes:
          'Build → unit/integration → artifact → staged deploys with smoke tests and rollback.',
      },
    ],
    cheatSheet: [
      { term: 'CI', meaning: 'Merge + build + test on every change to mainline.' },
      { term: 'CD', meaning: 'Automated release path to environments (delivery or deployment).' },
      {
        term: 'Artifact',
        meaning: 'Immutable build output (image, package) promoted across stages.',
      },
    ],
    reviewPoints: [
      {
        point: 'CI vs CD',
        detail:
          'CI = merge + build + test on every change; CD = automated release to environments.',
      },
      {
        point: 'Pipeline gates',
        detail: 'Tests, linting, and checks block bad changes before deploy.',
      },
      {
        point: 'Fast feedback',
        detail: 'Keep critical path short; parallelize slow jobs; fail early.',
      },
    ],
    related: [
      { toId: 'git', kind: 'depends_on' },
      { toId: 'docker', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'pairs_with' },
    ],
    icon: 'GitBranch',
  },
  {
    id: 'git',
    name: 'Git',
    lexiconName: 'Git',
    kind: 'tool',
    categoryIds: ['devops'],
    summary: 'Distributed version control — the standard for tracking source code history.',
    description:
      'Git records snapshots of a project as commits on branches, enabling parallel work, code review, and safe rollback. Almost every modern engineering workflow (PRs, CI, releases) is built on Git history.',
    whenToUse: [
      'Any collaborative software project that needs history, branches, and reviewable changes.',
      'Release tagging, bisecting regressions, and auditing who changed what.',
    ],
    whenNot: [
      'Storing large binary datasets or secrets — use artifact stores and secret managers instead.',
    ],
    pitfalls: [
      {
        title: 'Rewriting shared history',
        detail: 'Force-pushing rewritten main/shared branches breaks collaborators and CI.',
      },
      {
        title: 'Giant commits and unclear messages',
        detail: 'Hard to review, revert, and bisect; prefer small intentional commits.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What is the difference between merge and rebase?',
        notes: 'Merge preserves history with a merge commit; rebase replays onto a new base.',
      },
      {
        prompt: 'How does git bisect help find a regression?',
        notes: 'Binary search across commits with a test to find the first bad change.',
      },
    ],
    cheatSheet: [
      { term: 'Commit', meaning: 'Snapshot of the tree plus metadata and parent pointer(s).' },
      { term: 'Branch', meaning: 'Movable pointer to a commit — cheap parallel line of work.' },
      { term: 'Remote', meaning: 'Named reference to another repository (e.g. origin).' },
    ],
    docsUrl: 'https://git-scm.com/doc',
    usageExamples: [
      {
        title: 'Feature branch workflow',
        lang: 'bash',
        code: 'git switch -c feature/add-cache\n# ... edit ...\ngit add -A && git commit -m "Add Redis cache for session lookups"\ngit push -u origin HEAD',
      },
    ],
    reviewPoints: [
      {
        point: 'Working tree vs index vs HEAD',
        detail: 'Understand staged vs unstaged vs committed state.',
      },
      {
        point: 'Branching models',
        detail: 'Trunk-based vs long-lived branches change review and CI risk.',
      },
      {
        point: 'Conflict resolution',
        detail: 'Merges/rebases require deliberate conflict fixing and tests.',
      },
    ],
    related: [
      { toId: 'ci-cd', kind: 'pairs_with' },
      { toId: 'linux', kind: 'related' },
    ],
    icon: 'GitBranch',
  },
  {
    id: 'linux',
    name: 'Linux',
    lexiconName: 'Linux',
    kind: 'tool',
    categoryIds: ['devops'],
    aliases: ['unix', 'bash'],
    summary: 'The dominant OS for servers, containers, and cloud VMs.',
    description:
      'Linux is the kernel and ecosystem behind most production servers and containers. Day-to-day engineering work means processes, filesystems, networking, permissions, and shell tooling that keep services healthy.',
    whenToUse: [
      'Operating servers, containers, CI runners, and almost any cloud VM workload.',
      'Debugging production issues with logs, processes, networking, and disk.',
    ],
    whenNot: [
      'Desktop-only roles with no server/container exposure — depth can wait until needed.',
    ],
    pitfalls: [
      {
        title: 'Permissions and ownership mistakes',
        detail: 'Wrong user/mode breaks deploys; running everything as root is a security smell.',
      },
      {
        title: 'Ignoring resource signals',
        detail:
          'OOM kills, disk full, and file descriptor limits look like app bugs if you skip OS metrics.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do you find which process is using a port?',
        notes: 'ss/lsof/netstat; then inspect the process and cgroup/container.',
      },
      {
        prompt: 'Explain signals like SIGTERM vs SIGKILL for graceful shutdown.',
        notes: 'TERM is catchable for cleanup; KILL cannot be caught.',
      },
    ],
    cheatSheet: [
      { term: 'Process', meaning: 'Running program instance with PID, fds, and memory.' },
      { term: 'systemd', meaning: 'Common init/service manager on modern distros.' },
      {
        term: 'Permissions',
        meaning: 'User/group/other + bits (rwx) and ownership control access.',
      },
    ],
    docsUrl: 'https://docs.kernel.org/',
    usageExamples: [
      {
        title: 'Inspect listening ports',
        lang: 'bash',
        code: 'ss -ltnp\n# or\nlsof -iTCP -sTCP:LISTEN -n -P',
      },
    ],
    reviewPoints: [
      {
        point: 'Processes and signals',
        detail: 'Know how to inspect, stop, and gracefully shut down services.',
      },
      {
        point: 'Filesystem and disk',
        detail: 'df/du, inodes, mounts — disk full is a classic outage.',
      },
      {
        point: 'Networking basics',
        detail: 'DNS, sockets, firewalls, and routing affect every distributed system.',
      },
    ],
    related: [
      { toId: 'docker', kind: 'pairs_with' },
      { toId: 'nginx', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'related' },
    ],
    icon: 'Terminal',
  },
  {
    id: 'nginx',
    name: 'Nginx',
    lexiconName: 'Nginx',
    kind: 'tool',
    categoryIds: ['devops', 'backend'],
    aliases: ['nginx reverse proxy'],
    summary: 'High-performance web server and reverse proxy.',
    description:
      'Nginx serves static content and terminates TLS, reverse-proxies to app servers, and load-balances traffic. It is a common edge component in front of Node, Go, Python, and containerized services.',
    whenToUse: [
      'TLS termination, reverse proxying, static assets, and simple L7 load balancing.',
      'Rate limiting, gzip, and request buffering in front of app processes.',
    ],
    whenNot: ['Complex service-mesh or API-gateway policies better handled by Envoy/API gateways.'],
    pitfalls: [
      {
        title: 'Misconfigured proxy headers',
        detail: 'Losing X-Forwarded-For/Proto breaks client IP and HTTPS redirects.',
      },
      {
        title: 'Buffering and timeouts',
        detail: 'Defaults can truncate long uploads/SSE/WebSocket unless tuned.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Nginx reverse-proxy to an upstream app?',
        notes: 'proxy_pass to upstream; preserve Host and forwarding headers.',
      },
      {
        prompt: 'When would you put Nginx in front of Kubernetes Ingress?',
        notes: 'Often Ingress controllers are Nginx-based; edge vs cluster ingress roles differ.',
      },
    ],
    cheatSheet: [
      { term: 'Upstream', meaning: 'Named pool of backend servers for proxy_pass.' },
      { term: 'location', meaning: 'URI-matching block that defines how a path is handled.' },
      {
        term: 'TLS termination',
        meaning: 'Decrypt HTTPS at the proxy; talk HTTP upstream (often).',
      },
    ],
    docsUrl: 'https://nginx.org/en/docs/',
    usageExamples: [
      {
        title: 'Reverse proxy location',
        lang: 'nginx',
        code: 'server {\n  listen 443 ssl;\n  server_name api.example.com;\n\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n  }\n}',
      },
    ],
    reviewPoints: [
      {
        point: 'Reverse proxy',
        detail: 'Terminate clients at Nginx; forward to app ports with correct headers.',
      },
      {
        point: 'Static vs dynamic',
        detail: 'Serve assets directly; proxy only dynamic API paths when possible.',
      },
      {
        point: 'Health and retries',
        detail: 'Upstream health and sensible timeouts prevent cascading failures.',
      },
    ],
    related: [
      { toId: 'linux', kind: 'depends_on' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'websocket', kind: 'related' },
    ],
    icon: 'Server',
  },
  {
    id: 'ansible',
    name: 'Ansible',
    lexiconName: 'Ansible',
    kind: 'tool',
    categoryIds: ['devops'],
    summary: 'Agentless automation for configuration management and app deployment.',
    description:
      'Ansible applies idempotent playbooks over SSH (or APIs) to configure servers and orchestrate operational tasks. It is popular for VM fleets, bootstrap, and hybrid environments where a full container platform is not the whole story.',
    whenToUse: [
      'Configuring fleets of VMs/bare metal without installing agents everywhere.',
      'Procedural ops tasks (patch, bootstrap, app rollout) expressed as playbooks.',
    ],
    whenNot: [
      'Cloud resource provisioning better owned by Terraform; keep Ansible for config/runtime.',
    ],
    pitfalls: [
      {
        title: 'Non-idempotent tasks',
        detail: 'Shell scripts that are not safe to re-run defeat Ansible’s model.',
      },
      {
        title: 'Inventory sprawl',
        detail: 'Unmaintained host lists and secrets in repos cause drift and leaks.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why is Ansible called agentless?',
        notes: 'Pushes over SSH/WinRM; no persistent agent on managed nodes.',
      },
      {
        prompt: 'How do you keep Terraform and Ansible responsibilities clear?',
        notes: 'Terraform creates infra; Ansible configures what runs on it.',
      },
    ],
    cheatSheet: [
      { term: 'Playbook', meaning: 'YAML list of plays mapping hosts to tasks.' },
      { term: 'Inventory', meaning: 'Hosts/groups Ansible targets.' },
      { term: 'Idempotent', meaning: 'Re-running converges to the same desired state.' },
    ],
    docsUrl: 'https://docs.ansible.com/',
    usageExamples: [
      {
        title: 'Install and start Nginx',
        lang: 'yaml',
        code: '- hosts: web\n  become: true\n  tasks:\n    - name: Install nginx\n      apt:\n        name: nginx\n        state: present\n    - name: Ensure nginx is running\n      service:\n        name: nginx\n        state: started\n        enabled: true',
      },
    ],
    reviewPoints: [
      {
        point: 'Push model',
        detail: 'Control node connects out; no long-running agents required.',
      },
      {
        point: 'Modules over raw shell',
        detail: 'Prefer apt/yum/copy/template modules for idempotency.',
      },
      {
        point: 'Roles',
        detail: 'Package reusable task sets; keep playbooks thin.',
      },
    ],
    related: [
      { toId: 'terraform', kind: 'related' },
      { toId: 'linux', kind: 'depends_on' },
      { toId: 'docker', kind: 'related' },
    ],
    icon: 'Settings',
  },
  {
    id: 'prometheus',
    name: 'Prometheus',
    lexiconName: 'Prometheus',
    kind: 'tool',
    categoryIds: ['devops'],
    summary: 'Open-source metrics collection and alerting toolkit.',
    description:
      'Prometheus scrapes time-series metrics from targets, stores them locally, and evaluates alert rules. It is the de facto metrics backbone in Kubernetes environments and pairs naturally with Grafana for dashboards.',
    whenToUse: [
      'Pull-based metrics and alerting for services, especially on Kubernetes.',
      'RED/USE style SLIs when you control exporters and scrape configs.',
    ],
    whenNot: [
      'Long-term cheap archival of high-cardinality logs — use log platforms; keep metrics focused.',
    ],
    pitfalls: [
      {
        title: 'High-cardinality labels',
        detail: 'User IDs/emails as labels explode series count and melt memory.',
      },
      {
        title: 'Alert noise',
        detail: 'Paging on raw symptoms without SLOs trains teams to ignore alerts.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Counter vs gauge vs histogram — when do you use each?',
        notes: 'Counters only increase; gauges go up/down; histograms for latency distributions.',
      },
      {
        prompt: 'How does PromQL rate() relate to counters?',
        notes: 'rate/irate compute per-second increase over a window for counters.',
      },
    ],
    usageExamples: [
      {
        title: 'Request rate PromQL',
        lang: 'promql',
        code: 'sum(rate(http_requests_total{job="api"}[5m])) by (status)',
      },
    ],
    cheatSheet: [
      { term: 'Scrape', meaning: 'Periodic HTTP pull of /metrics from a target.' },
      { term: 'PromQL', meaning: 'Query language for selecting and aggregating time series.' },
      { term: 'Exporter', meaning: 'Sidecar/process that exposes metrics in Prometheus format.' },
    ],
    docsUrl: 'https://prometheus.io/docs/',
    reviewPoints: [
      {
        point: 'Pull model',
        detail: 'Prometheus scrapes targets; service discovery finds them in k8s.',
      },
      {
        point: 'Label discipline',
        detail: 'Keep cardinality bounded; aggregate in queries, not in label soup.',
      },
      {
        point: 'Alertmanager',
        detail: 'Routes, groups, and silences alerts so pages are actionable.',
      },
    ],
    related: [
      { toId: 'grafana', kind: 'pairs_with' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'observability', kind: 'related' },
    ],
    icon: 'Activity',
  },
  {
    id: 'grafana',
    name: 'Grafana',
    lexiconName: 'Grafana',
    kind: 'tool',
    categoryIds: ['devops'],
    summary: 'Observability dashboards and visualization across metrics, logs, and traces.',
    description:
      'Grafana visualizes data from Prometheus, Loki, Tempo, cloud metrics, and many other sources. Teams use it for operational dashboards, SLO views, and on-call investigation workflows.',
    whenToUse: [
      'Building operational dashboards and correlating metrics (and often logs/traces) in one UI.',
      'Sharing SLO/error-budget views with engineering and on-call rotations.',
    ],
    whenNot: ['Ad-hoc one-off charts better done in a notebook when there is no ongoing ops need.'],
    pitfalls: [
      {
        title: 'Pretty but useless dashboards',
        detail:
          'Dashboards without actionable thresholds and links to runbooks waste on-call time.',
      },
      {
        title: 'Datasource sprawl',
        detail: 'Too many sources without ownership make graphs untrustworthy.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do you design a dashboard for a latency SLO?',
        notes: 'Show burn rate, p95/p99, error rate, and saturation — not vanity CPU only.',
      },
      {
        prompt: 'How does Grafana relate to Prometheus?',
        notes: 'Prometheus stores/scrapes; Grafana queries and visualizes (and can alert too).',
      },
    ],
    usageExamples: [
      {
        title: 'Panel query (PromQL via Grafana)',
        lang: 'promql',
        code: 'histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))',
        note: 'Typical p95 latency panel backed by a Prometheus datasource.',
      },
    ],
    cheatSheet: [
      { term: 'Datasource', meaning: 'Connection to Prometheus, Loki, CloudWatch, etc.' },
      { term: 'Panel', meaning: 'A single visualization on a dashboard.' },
      {
        term: 'Dashboard as code',
        meaning: 'Version JSON/YAML dashboards instead of click-ops only.',
      },
    ],
    docsUrl: 'https://grafana.com/docs/',
    reviewPoints: [
      {
        point: 'Signal correlation',
        detail: 'Jump from metrics to logs/traces during incidents.',
      },
      {
        point: 'Variables',
        detail: 'Templated dashboards by service/env reduce duplication.',
      },
      {
        point: 'Alerting',
        detail: 'Grafana alerting can complement or replace some Alertmanager flows.',
      },
    ],
    related: [
      { toId: 'prometheus', kind: 'pairs_with' },
      { toId: 'observability', kind: 'related' },
      { toId: 'kubernetes', kind: 'related' },
    ],
    icon: 'LineChart',
  },
];
