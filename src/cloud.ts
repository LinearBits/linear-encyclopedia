import type { TechSkillDef } from './types.js';

export const CLOUD_SKILLS: readonly TechSkillDef[] = [
  {
    id: 'aws',
    name: 'AWS',
    lexiconName: 'AWS',
    kind: 'cloud',
    categoryIds: ['cloud', 'devops'],
    aliases: ['amazon web services'],
    summary:
      'Amazon Web Services — the largest cloud platform (EC2, S3, Lambda, and 200+ services).',
    description:
      'AWS is the largest cloud provider, offering compute (EC2, Lambda, ECS/EKS), storage (S3), databases (RDS, DynamoDB, Aurora), messaging (SNS/SQS, EventBridge), and analytics (Glue, EMR, Redshift, Kinesis). Designing well means choosing the right building blocks and owning IAM, networking, and cost.',
    whenToUse: [
      'Building or operating production systems on Amazon’s managed infrastructure.',
      'When you need the broadest service catalog and the deepest ecosystem of tooling/talent.',
    ],
    whenNot: [
      'Teams already standardized on another cloud with no multi-cloud requirement — switching costs are high.',
    ],
    pitfalls: [
      {
        title: 'Over-permissive IAM',
        detail:
          'Wildcards and long-lived keys are a top breach pattern; prefer roles and least privilege.',
      },
      {
        title: 'Ignoring cost and blast radius',
        detail:
          'Unbounded autoscaling, forgotten resources, and single-AZ designs fail expensive interviews and outages.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain the shared responsibility model.',
        notes: 'AWS secures the cloud; you secure IAM, data, config, and app code.',
      },
      {
        prompt: 'EC2 vs Lambda vs containers — how do you choose?',
        notes:
          'VMs for control, Lambda for event-driven scale-to-zero, ECS/EKS for long-running services.',
      },
    ],
    cheatSheet: [
      { term: 'IAM', meaning: 'Identity and access management — users, roles, policies.' },
      { term: 'VPC', meaning: 'Virtual private cloud — your isolated network in a region.' },
      { term: 'S3', meaning: 'Object storage with extreme durability; foundation of data lakes.' },
      { term: 'AZ', meaning: 'Availability Zone — isolated datacenter within a region.' },
    ],
    docsUrl: 'https://docs.aws.amazon.com/',
    reviewPoints: [
      {
        point: 'Shared responsibility',
        detail: 'AWS secures the cloud; you secure what you run in it (IAM, encryption).',
      },
      {
        point: 'Compute options',
        detail: 'EC2 (VMs) vs containers (ECS/EKS/Fargate) vs serverless (Lambda).',
      },
      {
        point: 'S3 durability',
        detail: 'Object storage with 11 nines durability; the backbone of data lakes.',
      },
      {
        point: 'Managed messaging',
        detail: 'SQS (queues), SNS (pub/sub), EventBridge (event bus) for decoupling.',
      },
    ],
    related: [
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'terraform', kind: 'pairs_with' },
      { toId: 'gcp', kind: 'alternative' },
      { toId: 'azure', kind: 'alternative' },
    ],
    icon: 'Cloud',
  },
  {
    id: 'gcp',
    name: 'GCP',
    lexiconName: 'GCP',
    kind: 'cloud',
    categoryIds: ['cloud', 'devops'],
    aliases: ['google cloud', 'google cloud platform'],
    summary: 'Google Cloud Platform — compute, data, and ML services (BigQuery, GKE).',
    description:
      'GCP emphasizes data analytics and Kubernetes: BigQuery for warehouse SQL, GKE for containers, Cloud Run for serverless containers, and strong first-party ML/AI services. IAM, projects, and VPC design are the operational foundation.',
    whenToUse: [
      'Analytics-heavy platforms (BigQuery) or Kubernetes-first workloads on GKE.',
      'Teams investing in Google’s data/ML stack and global network.',
    ],
    whenNot: [
      'Organizations locked into Microsoft enterprise identity/Azure-only compliance footprints.',
    ],
    pitfalls: [
      {
        title: 'Project and IAM sprawl',
        detail: 'Too many projects without hierarchy/folders makes security reviews painful.',
      },
      {
        title: 'Underestimating networking',
        detail: 'Shared VPCs, Private Google Access, and egress costs surprise teams.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why is BigQuery often paired with GCP?',
        notes:
          'Serverless warehouse with separation of storage/compute and SQL analytics at scale.',
      },
      {
        prompt: 'GKE vs Cloud Run — when do you pick each?',
        notes: 'GKE for complex clusters; Cloud Run for request-driven container services.',
      },
    ],
    cheatSheet: [
      { term: 'Project', meaning: 'Billing and IAM boundary that owns resources.' },
      { term: 'GKE', meaning: 'Google Kubernetes Engine — managed Kubernetes.' },
      { term: 'BigQuery', meaning: 'Serverless analytical warehouse queried with SQL.' },
      { term: 'IAM', meaning: 'Roles and policies binding identities to permissions.' },
    ],
    docsUrl: 'https://cloud.google.com/docs',
    reviewPoints: [
      {
        point: 'Resource hierarchy',
        detail: 'Organization → folders → projects organizes policy and billing.',
      },
      {
        point: 'Data strengths',
        detail: 'BigQuery, Pub/Sub, Dataflow are common building blocks.',
      },
      {
        point: 'Identity',
        detail: 'Prefer service accounts with least privilege over user keys.',
      },
    ],
    related: [
      { toId: 'aws', kind: 'alternative' },
      { toId: 'azure', kind: 'alternative' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'terraform', kind: 'pairs_with' },
    ],
    icon: 'Cloud',
  },
  {
    id: 'azure',
    name: 'Azure',
    lexiconName: 'Azure',
    kind: 'cloud',
    categoryIds: ['cloud', 'devops'],
    aliases: ['microsoft azure'],
    summary: 'Microsoft’s cloud platform, strongest in enterprise and .NET shops.',
    description:
      'Azure integrates closely with Microsoft identity (Entra ID), Windows/.NET estates, and enterprise compliance. Core services include VMs, AKS, App Service, Functions, Blob Storage, SQL/Cosmos DB, and a large marketplace of PaaS offerings.',
    whenToUse: [
      'Enterprises standardized on Microsoft identity, Office 365, and .NET/SQL Server.',
      'Hybrid scenarios with Azure Arc, ExpressRoute, and on-prem Active Directory.',
    ],
    whenNot: [
      'Greenfield teams with no Microsoft footprint that already prefer AWS/GCP ecosystems.',
    ],
    pitfalls: [
      {
        title: 'Subscription and RBAC confusion',
        detail:
          'Management groups, subscriptions, and resource groups need a clear ownership model.',
      },
      {
        title: 'Mixing classic and modern auth patterns',
        detail: 'Prefer managed identities over secrets in app config.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do resource groups and subscriptions organize Azure resources?',
        notes: 'Subscription is billing/admin boundary; resource groups are deploy/lifetime units.',
      },
      {
        prompt: 'AKS vs App Service vs Functions — how do you choose?',
        notes: 'AKS for containers/k8s; App Service for web apps; Functions for event-driven code.',
      },
    ],
    cheatSheet: [
      {
        term: 'Resource group',
        meaning: 'Logical container for related resources with a shared lifecycle.',
      },
      { term: 'Entra ID', meaning: 'Microsoft identity platform (formerly Azure AD).' },
      { term: 'AKS', meaning: 'Azure Kubernetes Service — managed Kubernetes.' },
      { term: 'Managed identity', meaning: 'Azure-hosted identity so apps avoid stored secrets.' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/azure/',
    reviewPoints: [
      {
        point: 'Enterprise identity',
        detail: 'Entra ID integration is a major Azure advantage in corporate IT.',
      },
      {
        point: 'Paired regions',
        detail: 'Region pairs and availability zones underpin DR design.',
      },
      {
        point: 'IaC',
        detail: 'Bicep/ARM and Terraform are both common; know state and RBAC implications.',
      },
    ],
    related: [
      { toId: 'aws', kind: 'alternative' },
      { toId: 'gcp', kind: 'alternative' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'terraform', kind: 'pairs_with' },
      { toId: 'csharp', kind: 'pairs_with' },
    ],
    icon: 'Cloud',
  },
];
