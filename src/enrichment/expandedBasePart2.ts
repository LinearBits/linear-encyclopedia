import type { TechSkillEnrichment } from './types.js';

export const EXPANDED_ENRICHMENT_PART2: Readonly<Record<string, TechSkillEnrichment>> = {
  openai: {
    reviewPoints: [
      {
        point: 'Understand structured JSON schema outputs',
        detail:
          'Explain how structured outputs ensure data consistency and reduce post-processing overhead.',
      },
      {
        point: 'Explain the role of embeddings in AI applications',
        detail:
          'Discuss how embeddings enable semantic search and improve the relevance of AI-generated responses.',
      },
      {
        point: 'Differentiate between chat and completion endpoints',
        detail:
          'Be able to articulate the use cases and differences in interaction models between chat and completion APIs.',
      },
    ],
    whenToUseExtra:
      'An application needs model-generated responses or tool calls under explicit latency and spend limits.',
    pitfallExtra: {
      title: 'Mismanaging rate limits and API quotas',
      detail:
        'Monitor usage and implement backoff strategies to handle rate limits gracefully and avoid service interruptions.',
    },
    interviewAngleExtra: {
      prompt: 'What are the best practices for optimizing token usage with the OpenAI API?',
      notes:
        'Discuss strategies like prompt engineering, chunk retrieval, and using structured outputs to minimize token consumption.',
    },
    usageExample: {
      title: 'Tool-assisted support workflow',
      note: 'Send a scoped user request, allow only approved tools, and log token usage and latency for each response.',
    },
  },
  rag: {
    reviewPoints: [
      {
        point: 'Understand the chunking process',
        detail: 'Explain how logical chunking improves retrieval accuracy and reduces token usage.',
      },
      {
        point: 'Explain vector and lexical retrieval fusion',
        detail:
          'Discuss how combining vector embeddings with lexical matching enhances retrieval precision.',
      },
      {
        point: 'Differentiate between RAG and traditional LLM approaches',
        detail:
          'Be able to articulate the advantages of grounding LLM responses in retrieved data.',
      },
    ],
    whenToUseExtra:
      'Enhancing chatbots with domain-specific knowledge by grounding responses in up-to-date information.',
    pitfallExtra: {
      title: 'Overlooking the importance of reranking',
      detail:
        'Reranking retrieved chunks can significantly improve the relevance and accuracy of the generated responses.',
    },
    interviewAngleExtra: {
      prompt:
        'How does RAG improve the reliability of LLM outputs compared to traditional generation methods?',
      notes:
        'Discuss the reduction of hallucinations and token costs by grounding responses in retrieved data.',
    },
    usageExample: {
      title: 'Implementing a RAG Pipeline',
      note: 'Set up a RAG pipeline by indexing documents, retrieving relevant chunks, and generating grounded responses using an LLM.',
    },
  },
  'vector-databases': {
    reviewPoints: [
      {
        point: 'Understand the role of ANN search',
        detail:
          'Explain how Approximate Nearest Neighbor search balances speed and accuracy in vector databases.',
      },
      {
        point: 'Explain the importance of embedding dimensionality',
        detail: 'Discuss how embedding dimensions affect storage, retrieval speed, and accuracy.',
      },
      {
        point: 'Differentiate between HNSW and IVF indexing',
        detail:
          'Be able to articulate the trade-offs between memory usage and query latency for different indexing methods.',
      },
    ],
    whenToUseExtra:
      'Implementing real-time recommendation systems that require fast similarity searches over large datasets.',
    pitfallExtra: {
      title: 'Neglecting metadata filters in queries',
      detail:
        'Utilize metadata filters to narrow down search results and improve query relevance and performance.',
    },
    interviewAngleExtra: {
      prompt:
        'What considerations should be made when choosing between different vector similarity metrics?',
      notes:
        'Discuss the trade-offs between cosine similarity, dot-product, and L2 distance in terms of performance and application suitability.',
    },
    usageExample: {
      title: 'Setting Up a Vector Database for Semantic Search',
      note: 'Configure a vector database to store embeddings, apply metadata filters, and perform fast semantic searches.',
    },
  },
  huggingface: {
    reviewPoints: [
      {
        point: 'Understand the role of tokenizers',
        detail:
          'Explain how tokenizers preprocess text data and ensure compatibility with model architectures.',
      },
      {
        point: 'Explain the benefits of model fine-tuning',
        detail:
          'Discuss how fine-tuning pre-trained models on specific tasks improves performance and reduces training time.',
      },
      {
        point: 'Differentiate between different model architectures',
        detail:
          'Be able to articulate the strengths and use cases of various architectures like BERT, GPT, and T5.',
      },
    ],
    whenToUseExtra:
      'Deploying custom-trained models in production environments with optimized inference pipelines.',
    pitfallExtra: {
      title: 'Ignoring model compatibility with hardware',
      detail:
        'Ensure models are compatible with the target hardware for efficient inference, especially when using quantized models.',
    },
    interviewAngleExtra: {
      prompt:
        "How does Hugging Face's Transformers library facilitate model interoperability across different frameworks?",
      notes:
        'Discuss the use of standardized model interfaces and conversion tools to enable seamless integration.',
    },
    usageExample: {
      title: 'Fine-Tuning a Model with Hugging Face',
      note: 'This example demonstrates setting up a basic fine-tuning process for a sequence classification task.',
    },
  },
  jest: {
    reviewPoints: [
      {
        point: "Understand Jest's mocking capabilities",
        detail:
          'Jest provides powerful mocking features, including jest.mock() for module mocking and jest.spyOn() for spying on method calls.',
      },
      {
        point: "Utilize Jest's built-in assertions",
        detail:
          "Jest's expect() function offers a wide range of matchers for asserting test conditions, enhancing test readability and reliability.",
      },
      {
        point: "Leverage Jest's parallel test execution",
        detail:
          'Jest runs tests in parallel by default, speeding up test suites by utilizing multiple worker threads.',
      },
    ],
    whenToUseExtra: 'Testing asynchronous code with built-in fake timers and async matchers.',
    pitfallExtra: {
      title: 'Ignoring test isolation',
      detail:
        'Ensure each test runs independently by resetting state and mocks to avoid cross-test interference.',
    },
    interviewAngleExtra: {
      prompt: "What are the benefits of using Jest's snapshot testing?",
      notes:
        'Snapshot testing captures the rendered output of components, allowing for easy regression testing by comparing against stored snapshots.',
    },
    usageExample: {
      title: 'Basic Jest Test',
      lang: 'JavaScript',
      code: "test('adds 1 + 2 to equal 3', () => { expect(1 + 2).toBe(3); });",
      note: "This example demonstrates a simple unit test using Jest's expect() assertion.",
    },
  },
  vitest: {
    reviewPoints: [
      {
        point: "Understand Vitest's ESM support",
        detail:
          'Vitest natively supports ECMAScript Modules (ESM), allowing for modern JavaScript syntax and module loading.',
      },
      {
        point: "Utilize Vitest's worker-thread isolation",
        detail:
          'Vitest isolates tests in worker threads, preventing shared state issues and improving test reliability.',
      },
      {
        point: "Leverage Vitest's compatibility with Jest APIs",
        detail:
          "Vitest provides drop-in compatibility with Jest's APIs, making it easy to migrate existing Jest tests.",
      },
    ],
    whenToUseExtra: 'Testing Vite plugins and custom build configurations with integrated HMR.',
    pitfallExtra: {
      title: 'Misconfigured test environment',
      detail:
        'Ensure the test environment is correctly set up to match the production environment, especially when testing browser-specific features.',
    },
    interviewAngleExtra: {
      prompt: 'How does Vitest handle hot module replacement (HMR) during testing?',
      notes:
        "Vitest leverages Vite's HMR capabilities to provide instant feedback during test development, reducing the time between code changes and test results.",
    },
    usageExample: {
      title: 'Basic Vitest Test',
      lang: 'JavaScript',
      code: "import { describe, it, expect } from 'vitest'; describe('sum', () => { it('adds 1 + 2 to equal 3', () => { expect(1 + 2).toBe(3); }); });",
      note: "This example shows a simple test using Vitest's describe and it functions.",
    },
  },
  cypress: {
    reviewPoints: [
      {
        point: "Understand Cypress's automatic waiting",
        detail:
          'Cypress automatically waits for commands and assertions to pass, reducing the need for explicit waits.',
      },
      {
        point: "Utilize Cypress's time-travel debugging",
        detail:
          'Cypress provides a time-travel feature that allows developers to step through each command and inspect the DOM at each step.',
      },
      {
        point: "Leverage Cypress's network stubbing",
        detail:
          'Use cy.intercept() to stub network requests, allowing for controlled test environments and faster test execution.',
      },
    ],
    whenToUseExtra: 'Testing single-page applications (SPAs) with complex client-side logic.',
    pitfallExtra: {
      title: 'Over-reliance on UI interactions',
      detail:
        'Avoid excessive UI interactions in tests; instead, use direct API calls or stubs to set up test conditions.',
    },
    interviewAngleExtra: {
      prompt: 'What strategies can be used to improve the performance of Cypress tests?',
      notes:
        'Optimize test performance by reducing unnecessary page loads, using cy.intercept() for network stubbing, and parallelizing test execution.',
    },
    usageExample: {
      title: 'Basic Cypress Test',
      note: "Navigate to a page, perform an action, and assert the result using Cypress's interactive test runner.",
    },
  },
  playwright: {
    reviewPoints: [
      {
        point: "Understand Playwright's auto-waiting mechanism",
        detail:
          'Playwright automatically waits for elements to be ready before performing actions, reducing flakiness in tests.',
      },
      {
        point: "Utilize Playwright's trace viewer",
        detail:
          'The trace viewer provides detailed insights into test execution, helping diagnose failures and performance issues.',
      },
      {
        point: "Leverage Playwright's BrowserContext",
        detail:
          'BrowserContext allows for isolated sessions within a single browser instance, enabling parallel test execution.',
      },
    ],
    whenToUseExtra:
      'A web application needs browser-level checks across Chromium, Firefox, and WebKit.',
    pitfallExtra: {
      title: 'Complex test setup',
      detail:
        'Ensure proper setup and teardown of browser contexts and pages to avoid resource leaks and ensure test isolation.',
    },
    interviewAngleExtra: {
      prompt: "How does Playwright's multi-browser support enhance cross-browser testing?",
      notes:
        'Playwright supports Chromium, Firefox, and WebKit, allowing comprehensive cross-browser testing with a single API.',
    },
    usageExample: {
      title: 'Basic Playwright Test',
      note: 'This example demonstrates launching a browser, navigating to a page, taking a screenshot, and closing the browser.',
    },
  },
  selenium: {
    reviewPoints: [
      {
        point: "Understand Selenium's WebDriver architecture",
        detail:
          'Selenium WebDriver communicates with browsers using the W3C WebDriver protocol, enabling cross-browser automation.',
      },
      {
        point: "Utilize Selenium's Page Object Model",
        detail:
          'The Page Object Model promotes reusable and maintainable test code by encapsulating page interactions within classes.',
      },
      {
        point: "Leverage Selenium's wait strategies",
        detail:
          'Use implicit, explicit, and fluent waits to manage synchronization issues and ensure reliable test execution.',
      },
    ],
    whenToUseExtra:
      'Testing legacy web applications that require compatibility with older browser versions.',
    pitfallExtra: {
      title: 'Handling dynamic content',
      detail:
        'Use explicit waits to handle dynamic content that loads asynchronously, ensuring elements are available before interaction.',
    },
    interviewAngleExtra: {
      prompt: 'How does Selenium Grid facilitate distributed test execution?',
      notes:
        'Selenium Grid allows tests to be run across multiple machines and browsers, enabling parallel execution and reducing test time.',
    },
    usageExample: {
      title: 'Basic Selenium Test',
      note: 'This example demonstrates opening a browser, navigating to a page, asserting the title, and closing the browser.',
    },
  },
  pytest: {
    reviewPoints: [
      {
        point: "Understand Pytest's fixture system",
        detail:
          "Pytest's fixtures provide a powerful way to manage test setup and teardown, supporting dependency injection and scope control.",
      },
      {
        point: "Utilize Pytest's parameterization",
        detail:
          'Parameterization allows running the same test with different inputs, improving test coverage and reducing code duplication.',
      },
      {
        point: "Leverage Pytest's plugin ecosystem",
        detail:
          "Pytest's rich plugin ecosystem provides additional functionality, such as test coverage, async support, and more.",
      },
    ],
    whenToUseExtra:
      'Testing Python-based data processing pipelines with complex dependency management.',
    pitfallExtra: {
      title: 'Fixture scope mismanagement',
      detail:
        'Ensure fixtures have the appropriate scope to avoid unnecessary setup and teardown, which can slow down test execution.',
    },
    interviewAngleExtra: {
      prompt: 'How can Pytest plugins enhance testing capabilities?',
      notes:
        'Pytest plugins extend functionality, such as pytest-cov for coverage reporting and pytest-asyncio for async test support.',
    },
    usageExample: {
      title: 'Basic Pytest Test',
      lang: 'Python',
      code: 'def test_sum(): assert 1 + 2 == 3',
      note: "This example demonstrates a simple test using Pytest's assert statement.",
    },
  },
  prisma: {
    reviewPoints: [
      {
        point: 'Understand the role of schema.prisma',
        detail:
          'The schema.prisma file acts as the single source of truth for defining models, relations, and indexes, ensuring consistency across the application.',
      },
      {
        point: "Leverage Prisma's type-safe client",
        detail:
          'Prisma generates a fully type-safe client that validates nested includes, selects, and filters at compile time, preventing runtime errors.',
      },
      {
        point: "Utilize Prisma's migration tools",
        detail:
          "Prisma's migration tools, such as prisma migrate deploy, apply pending SQL migrations deterministically, which is crucial for CI/CD pipelines.",
      },
    ],
    whenToUseExtra:
      'A TypeScript service needs typed database queries and a migration workflow for a supported database.',
    pitfallExtra: {
      title: "Ignoring Prisma's introspection capabilities",
      detail:
        "Prisma's introspection can be used to generate a schema from an existing database, which helps in maintaining consistency between the database and the application.",
    },
    interviewAngleExtra: {
      prompt: 'How does Prisma handle database migrations compared to traditional ORM tools?',
      notes:
        'Prisma uses a declarative approach with schema.prisma, allowing for automated and deterministic migrations, reducing human error.',
    },
    usageExample: {
      title: 'Basic Prisma Client Query',
      note: 'This example demonstrates a simple query using Prisma Client to fetch users by email.',
    },
  },
  trpc: {
    reviewPoints: [
      {
        point: 'Understand the role of Zod in tRPC',
        detail:
          'Zod is used for runtime payload validation, ensuring that input data conforms to expected types and structures.',
      },
      {
        point: 'Leverage React Query integration',
        detail:
          'tRPC integrates seamlessly with React Query, allowing for efficient data fetching and caching in React applications.',
      },
      {
        point: 'Utilize type-safe server-client communication',
        detail:
          'tRPC allows TypeScript frontends to import backend router procedure types directly, ensuring type safety across the stack.',
      },
    ],
    whenToUseExtra:
      'A TypeScript client and server share procedure types and need validated request inputs.',
    pitfallExtra: {
      title: 'Neglecting Zod validation in procedures',
      detail:
        'Ensure all input data is validated using Zod schemas to prevent runtime errors and maintain type safety.',
    },
    interviewAngleExtra: {
      prompt: 'How does tRPC enhance developer productivity in a TypeScript monorepo?',
      notes:
        'tRPC eliminates the need for code generation and provides instant IDE autocomplete, streamlining the development process.',
    },
    usageExample: {
      title: 'Basic tRPC Procedure',
      note: 'This example shows a simple tRPC procedure for fetching a user by ID, demonstrating type-safe input and output.',
    },
  },
  zod: {
    reviewPoints: [
      {
        point: 'Understand the use of z.infer',
        detail:
          'z.infer<typeof Schema> extracts the compile-time TypeScript type from a runtime Zod schema, ensuring type consistency.',
      },
      {
        point: 'Utilize safeParse for error handling',
        detail:
          'safeParse returns a structured result without throwing exceptions, making it ideal for handling validation errors gracefully.',
      },
      {
        point: 'Leverage Zod for API payload validation',
        detail:
          'Zod is particularly useful for validating untrusted API payloads, ensuring data integrity and security at runtime.',
      },
    ],
    whenToUseExtra:
      'Defining and enforcing strict data validation rules in serverless functions to ensure data integrity and prevent runtime errors in TypeScript applications.',
    pitfallExtra: {
      title: 'Overusing complex schemas for simple validations',
      detail:
        'For simple validations, consider using basic Zod methods to avoid unnecessary complexity and improve performance.',
    },
    interviewAngleExtra: {
      prompt: 'How does Zod improve the reliability of TypeScript applications?',
      notes:
        'Zod provides runtime validation, ensuring that data conforms to expected types, which is crucial for handling untrusted inputs.',
    },
    usageExample: {
      title: 'Basic Zod Schema Validation',
      lang: 'typescript',
      code: "const userSchema = z.object({ name: z.string(), age: z.number() }); const result = userSchema.safeParse({ name: 'John', age: 30 });",
      note: 'This example demonstrates defining a Zod schema and using safeParse to validate an object.',
    },
  },
  salesforce: {
    reviewPoints: [
      {
        point: 'Understand Salesforce Governor Limits',
        detail:
          'Governor Limits impose strict caps on CPU, heap, and SOQL queries, requiring careful optimization of code and queries.',
      },
      {
        point: 'Leverage SOQL for data retrieval',
        detail:
          'SOQL is used to query Salesforce CRM records and relationships, providing powerful data retrieval capabilities.',
      },
      {
        point: 'Utilize Bulk API for large data operations',
        detail:
          'Bulk API 2.0 is designed for handling large volumes of data efficiently, making it ideal for batch processing and integrations.',
      },
    ],
    whenToUseExtra:
      'Automating complex sales workflows and customer engagement processes in large enterprises that require integration with multiple third-party services.',
    pitfallExtra: {
      title: 'Misconfiguring Salesforce security settings',
      detail:
        'Ensure that Salesforce security settings are properly configured to prevent unauthorized access and data breaches.',
    },
    interviewAngleExtra: {
      prompt: 'How can Salesforce be integrated with external systems for seamless data exchange?',
      notes:
        'Discuss the use of REST/Composite/Bulk APIs and Platform Events for efficient data synchronization and integration.',
    },
    usageExample: {
      title: 'Creating a Custom Object in Salesforce',
      note: 'Navigate to Setup > Object Manager > Create > Custom Object. Define fields, relationships, and permissions for the new object.',
    },
  },
  jira: {
    reviewPoints: [
      {
        point: 'Understand the role of JQL',
        detail:
          'JQL is a powerful query language for filtering issues by various criteria, enabling precise tracking and reporting.',
      },
      {
        point: 'Leverage Jira for sprint planning',
        detail:
          "Jira's sprint boards and backlog management tools facilitate effective sprint planning and execution.",
      },
      {
        point: 'Utilize Jira integrations with development tools',
        detail:
          'Jira integrates with Git branches and PR webhooks, streamlining the development workflow and issue tracking.',
      },
    ],
    whenToUseExtra:
      'Managing large-scale software development projects that require detailed tracking of dependencies, milestones, and resource allocation across multiple teams.',
    pitfallExtra: {
      title: 'Ignoring JQL for advanced issue filtering',
      detail:
        'Utilize JQL to create complex queries for filtering and reporting on issues, enhancing project management efficiency.',
    },
    interviewAngleExtra: {
      prompt: 'How can Jira be customized to support unique team workflows?',
      notes:
        'Discuss the use of custom fields, workflows, and automation rules to tailor Jira to specific project needs.',
    },
    usageExample: {
      title: 'Creating a Sprint in Jira',
      note: "Navigate to the backlog, select issues, and click 'Create Sprint'. Define sprint goals, duration, and start the sprint.",
    },
  },
  figma: {
    reviewPoints: [
      {
        point: 'Understand Auto Layout in Figma',
        detail:
          "Auto Layout is Figma's equivalent of CSS Flexbox, allowing for responsive and flexible design layouts.",
      },
      {
        point: 'Leverage Design Variables for consistency',
        detail:
          'Design Variables ensure consistency in colors, spacing, and themes across designs, aligning with CSS/Tailwind.',
      },
      {
        point: 'Utilize Figma for prototyping',
        detail:
          "Figma's prototyping tools enable interactive design testing, providing a realistic preview of user interactions.",
      },
    ],
    whenToUseExtra:
      'Collaborating on interactive prototypes and user testing sessions to gather feedback and iterate on design concepts before final implementation.',
    pitfallExtra: {
      title: 'Neglecting responsive design principles',
      detail:
        'Ensure that designs are responsive by using Auto Layout and Design Variables to adapt to different screen sizes and orientations.',
    },
    interviewAngleExtra: {
      prompt: 'How does Figma facilitate collaboration between design and development teams?',
      notes:
        "Figma's shared canvas and design tokens bridge the gap between design and code, ensuring consistency and collaboration.",
    },
    usageExample: {
      title: 'Creating a Responsive Button in Figma',
      note: 'Use Auto Layout to create a button that adjusts its size based on text length. Apply Design Variables for consistent styling.',
    },
  },
  devops: {
    reviewPoints: [
      {
        point: 'Continuous Integration (CI)',
        detail:
          'Ensure all code changes are automatically tested and integrated into the main branch to detect issues early.',
      },
      {
        point: 'Infrastructure as Code (IaC)',
        detail:
          'Use declarative configuration files to manage infrastructure, enabling consistent environments across development, testing, and production.',
      },
      {
        point: 'Automated Testing Gates',
        detail:
          'Implement automated tests at various stages of the pipeline to ensure code quality and functionality before deployment.',
      },
    ],
    whenToUseExtra:
      'Facilitating cross-functional collaboration between development and operations teams to enhance software quality and delivery speed.',
    pitfallExtra: {
      title: 'Neglecting cultural transformation',
      detail:
        'DevOps is not just about tools and processes; it requires a cultural shift towards shared responsibility and collaboration.',
    },
    interviewAngleExtra: {
      prompt: 'How does Infrastructure as Code (IaC) contribute to DevOps practices?',
      notes:
        'IaC enables version-controlled, repeatable infrastructure deployments, reducing manual errors and improving consistency.',
    },
  },
  sre: {
    reviewPoints: [
      {
        point: 'Service Level Indicators (SLIs)',
        detail:
          'Define metrics that accurately reflect user experience, such as latency and error rates, to guide reliability efforts.',
      },
      {
        point: 'Error Budgets',
        detail:
          'Use error budgets to balance new feature development with reliability work, ensuring service stability without stifling innovation.',
      },
      {
        point: 'Blameless Postmortems',
        detail:
          'Conduct post-incident reviews to identify root causes and implement improvements without assigning individual blame.',
      },
    ],
    whenToUseExtra:
      'Implementing automated incident response and recovery processes to minimize downtime and improve service reliability.',
    pitfallExtra: {
      title: 'Over-reliance on manual processes',
      detail:
        'Manual interventions increase toil and reduce reliability; automate repetitive tasks to focus on engineering improvements.',
    },
    interviewAngleExtra: {
      prompt: 'How do blameless postmortems contribute to continuous improvement in SRE?',
      notes:
        'Blameless postmortems focus on learning from incidents without assigning blame, fostering a culture of transparency and improvement.',
    },
  },
  opentelemetry: {
    reviewPoints: [
      {
        point: 'W3C TraceContext Propagation',
        detail:
          'Ensure trace context is consistently propagated across service boundaries to maintain trace continuity.',
      },
      {
        point: 'OTLP Wire Protocol',
        detail:
          'Use the OpenTelemetry Protocol (OTLP) for efficient, vendor-neutral telemetry data transmission.',
      },
      {
        point: 'Tail-Based Sampling',
        detail:
          'Implement tail-based sampling to retain high-value traces, such as errors or high-latency requests, for detailed analysis.',
      },
    ],
    whenToUseExtra:
      'Standardizing observability practices across diverse teams and technologies to ensure consistent monitoring and alerting.',
    pitfallExtra: {
      title: 'Inconsistent instrumentation across services',
      detail:
        'Ensure all services are consistently instrumented with OpenTelemetry to provide a complete view of system performance.',
    },
    interviewAngleExtra: {
      prompt: 'How does OpenTelemetry facilitate vendor-neutral observability?',
      notes:
        'OpenTelemetry decouples instrumentation from backend systems, allowing flexibility in choosing or switching observability tools.',
    },
    usageExample: {
      title: 'Basic OpenTelemetry Setup',
      note: 'This example demonstrates setting up a simple trace using OpenTelemetry in Python.',
    },
  },
  argocd: {
    reviewPoints: [
      {
        point: 'Declarative Configuration',
        detail:
          'Ensure all Kubernetes resources are defined declaratively in Git to enable automated reconciliation and rollback.',
      },
      {
        point: 'Progressive Rollouts',
        detail:
          "Use Argo CD's progressive rollout features to deploy changes gradually, reducing the risk of widespread failure.",
      },
      {
        point: 'Drift Detection',
        detail:
          'Continuously monitor for configuration drift and automatically reconcile discrepancies to maintain desired state.',
      },
    ],
    whenToUseExtra:
      'Managing complex Kubernetes deployments with multiple environments and promoting changes through a GitOps workflow.',
    pitfallExtra: {
      title: 'Ignoring drift detection alerts',
      detail:
        'Regularly monitor and address drift detection alerts to ensure cluster state aligns with the desired configuration in Git.',
    },
    interviewAngleExtra: {
      prompt: 'How does Argo CD handle multi-cluster deployments?',
      notes:
        'Argo CD can manage applications across multiple clusters by using ApplicationSets and cluster credentials stored securely.',
    },
    usageExample: {
      title: 'Deploying an Application with Argo CD',
      note: 'Create a Git repository with Kubernetes manifests, configure an Argo CD Application pointing to the repo, and watch as Argo CD syncs the cluster state with the desired configuration.',
    },
  },
  cloudflare: {
    reviewPoints: [
      {
        point: 'V8 Isolates',
        detail:
          'Leverage V8 isolates for fast, efficient execution of serverless functions with minimal cold start latency.',
      },
      {
        point: 'Durable Objects',
        detail:
          'Use Durable Objects for managing stateful interactions and real-time data synchronization across distributed systems.',
      },
      {
        point: 'Zero-Egress R2 Storage',
        detail:
          'Store and serve static assets with R2 storage, minimizing egress costs and improving data access speed.',
      },
    ],
    whenToUseExtra:
      'Deploying serverless functions globally for applications requiring rapid scaling and minimal latency.',
    pitfallExtra: {
      title: 'Overlooking data residency requirements',
      detail:
        'Ensure compliance with data residency laws by strategically placing Durable Objects and data storage in appropriate regions.',
    },
    interviewAngleExtra: {
      prompt: 'What are the benefits of using Durable Objects in Cloudflare Workers?',
      notes:
        'Durable Objects provide globally consistent state management, allowing for real-time collaboration and data synchronization.',
    },
    usageExample: {
      title: 'Deploying a Cloudflare Worker',
      note: 'Write a JavaScript function, deploy it as a Cloudflare Worker, and configure routing to handle requests at the edge.',
    },
  },
  supabase: {
    reviewPoints: [
      {
        point: 'Row-Level Security (RLS)',
        detail:
          'Implement RLS policies to enforce fine-grained access control directly within the database, ensuring data security.',
      },
      {
        point: 'pgvector Extension',
        detail:
          'Utilize the pgvector extension for efficient vector similarity searches, enhancing AI and machine learning capabilities.',
      },
      {
        point: 'GoTrue Authentication',
        detail:
          "Leverage GoTrue for seamless user authentication and authorization, integrating with Supabase's API and database security features.",
      },
    ],
    whenToUseExtra:
      'Building real-time applications with automatic API generation and subscription capabilities for rapid development.',
    pitfallExtra: {
      title: 'Ignoring database performance tuning',
      detail:
        'Regularly monitor and optimize database queries and indexes to maintain performance as application usage grows.',
    },
    interviewAngleExtra: {
      prompt: "How does Supabase's Realtime feature enhance application interactivity?",
      notes:
        "Supabase's Realtime feature uses PostgreSQL's logical replication to provide live updates to clients, enabling dynamic user experiences.",
    },
    usageExample: {
      title: 'Setting Up a Supabase Project',
      note: 'Create a new Supabase project, configure authentication and database schemas, and use the auto-generated API for data operations.',
    },
  },
  jwt: {
    reviewPoints: [
      {
        point: 'Understand JWT structure',
        detail:
          'A JWT is composed of three parts: Header, Payload, and Signature, each encoded in Base64URL.',
      },
      {
        point: 'Implement proper signature verification',
        detail:
          'Ensure that the JWT signature is verified using a trusted public key from a JWKS endpoint.',
      },
      {
        point: 'Use appropriate claims',
        detail:
          "Incorporate standard claims like 'iss', 'sub', 'aud', and 'exp' to define the token's issuer, subject, audience, and expiration.",
      },
    ],
    whenToUseExtra:
      'An API needs compact signed claims that it can verify without a database lookup on every request.',
    pitfallExtra: {
      title: 'Ignoring token expiration and refresh mechanisms',
      detail:
        'Failing to implement token expiration and refresh strategies can lead to unauthorized access if tokens are compromised. Always set short expiration times and use refresh tokens securely.',
    },
    interviewAngleExtra: {
      prompt: 'What are the security implications of using JWTs without proper validation?',
      notes:
        "Discuss the importance of validating claims like 'aud', 'iss', and 'exp', and the risks of using weak signing algorithms.",
    },
  },
  'event-driven': {
    reviewPoints: [
      {
        point: 'Understand decoupling benefits',
        detail:
          'Event-driven architecture allows producers and consumers to evolve independently, reducing system coupling.',
      },
      {
        point: 'Implement idempotent consumers',
        detail:
          'Ensure consumers can handle duplicate events without causing unintended side effects.',
      },
      {
        point: 'Use reliable event brokers',
        detail:
          'Select brokers like Kafka or RabbitMQ that support durability and at-least-once delivery guarantees.',
      },
    ],
    whenToUseExtra:
      'Implementing real-time data processing pipelines where events trigger immediate downstream processing.',
    pitfallExtra: {
      title: 'Event schema evolution issues',
      detail:
        'Changes to event schemas can break consumers if not managed properly. Use versioning and backward compatibility strategies.',
    },
    interviewAngleExtra: {
      prompt: 'How do you ensure reliable message delivery in an event-driven system?',
      notes:
        'Discuss the use of message brokers, idempotent consumers, and patterns like the Transactional Outbox to guarantee delivery.',
    },
  },
  'distributed-systems': {
    reviewPoints: [
      {
        point: 'Understand consistency models',
        detail:
          'Differentiate between strong and eventual consistency, and know when to apply each model.',
      },
      {
        point: 'Implement effective replication',
        detail:
          'Use leader-follower or quorum-based replication to ensure data availability and consistency.',
      },
      {
        point: 'Design for fault tolerance',
        detail:
          'Incorporate redundancy and failover mechanisms to maintain service availability during failures.',
      },
    ],
    whenToUseExtra:
      'Building resilient microservices architectures that require coordination across multiple services and regions.',
    pitfallExtra: {
      title: 'Inadequate partition tolerance',
      detail:
        'Failing to design for network partitions can lead to system unavailability. Ensure systems can handle partitions gracefully.',
    },
    interviewAngleExtra: {
      prompt: 'What strategies can be used to handle network partitions in distributed systems?',
      notes:
        'Discuss techniques like quorum-based replication, eventual consistency models, and partition-aware algorithms.',
    },
  },
  'zero-trust': {
    reviewPoints: [
      {
        point: 'Implement least-privilege access',
        detail:
          'Ensure users and services have only the permissions necessary to perform their tasks.',
      },
      {
        point: 'Use strong authentication methods',
        detail: 'Employ multi-factor authentication (MFA) and mTLS to verify identities robustly.',
      },
      {
        point: 'Continuously monitor and audit',
        detail:
          'Regularly review access logs and audit trails to detect and respond to unauthorized access attempts.',
      },
    ],
    whenToUseExtra:
      'A distributed workforce needs per-request identity checks and narrowly scoped access to internal services.',
    pitfallExtra: {
      title: 'Overlooking lateral movement risks',
      detail:
        'Without proper network segmentation and access controls, attackers can move laterally within the network. Use micro-segmentation and strict access policies.',
    },
    interviewAngleExtra: {
      prompt:
        'How does Zero-Trust Security differ from traditional perimeter-based security models?',
      notes:
        'Highlight the shift from trusting internal networks to verifying every request based on identity and context.',
    },
  },
};
