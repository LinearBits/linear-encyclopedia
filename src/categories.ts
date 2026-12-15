import type { TechSkillCategoryDef } from './types.js';

export const TECH_SKILL_CATEGORIES: readonly TechSkillCategoryDef[] = [
  {
    id: 'language',
    title: 'Languages',
    summary: 'Systems, application, query, and scripting programming languages.',
    icon: 'Code2',
  },
  {
    id: 'frontend',
    title: 'Frontend',
    summary: 'Browser UI frameworks, state libraries, build tooling, and web performance.',
    icon: 'MonitorSmartphone',
  },
  {
    id: 'backend',
    title: 'Backend',
    summary: 'Server runtimes, web frameworks, ORMs, durable workflows, and service patterns.',
    icon: 'Server',
  },
  {
    id: 'api',
    title: 'APIs',
    summary: 'REST, GraphQL, gRPC, WebSockets, OpenAPI contracts, and RPC transport.',
    icon: 'Webhook',
  },
  {
    id: 'database',
    title: 'Databases',
    summary: 'Relational, analytical, document, key-value, graph, and vector storage engines.',
    icon: 'Database',
  },
  {
    id: 'data',
    title: 'Data & Streaming',
    summary: 'Event logs, CDC, lakehouse table formats, distributed compute, and ELT.',
    icon: 'Waves',
  },
  {
    id: 'cloud',
    title: 'Cloud',
    summary: 'Hyperscale clouds, serverless platforms, edge runtimes, and managed infrastructure.',
    icon: 'Cloud',
  },
  {
    id: 'devops',
    title: 'DevOps & Infra',
    summary: 'Containers, orchestration, GitOps, IaC, CI/CD pipelines, and Linux foundations.',
    icon: 'Boxes',
  },
  {
    id: 'ai-ml',
    title: 'AI & ML',
    summary: 'Classical ML, deep learning frameworks, foundation models, and Hybrid RAG.',
    icon: 'BrainCircuit',
  },
  {
    id: 'mobile',
    title: 'Mobile',
    summary: 'Native iOS/Android platforms and cross-platform mobile UI toolkits.',
    icon: 'Smartphone',
  },
  {
    id: 'architecture',
    title: 'Architecture & Systems',
    summary: 'Distributed consensus, load balancing, rate limiting, caching, and resilience.',
    icon: 'Network',
  },
  {
    id: 'security',
    title: 'Security & Identity',
    summary: 'OAuth/OIDC, JWT, TLS/mTLS, secrets management, zero-trust, and OWASP defense.',
    icon: 'ShieldCheck',
  },
  {
    id: 'testing',
    title: 'Testing & Quality',
    summary: 'Unit, integration, cross-browser E2E testing, and runtime schema validation.',
    icon: 'CheckCircle2',
  },
  {
    id: 'observability',
    title: 'Observability & SRE',
    summary: 'Metrics, OpenTelemetry tracing, dashboards, SLO error budgets, and telemetry.',
    icon: 'Activity',
  },
  {
    id: 'concept',
    title: 'Concepts',
    summary: 'Cross-cutting engineering principles, complexity analysis, and trade-offs.',
    icon: 'Lightbulb',
  },
];
