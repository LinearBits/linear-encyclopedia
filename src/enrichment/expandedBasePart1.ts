import type { TechSkillEnrichment } from './types.js';

export const EXPANDED_ENRICHMENT_PART1: Readonly<Record<string, TechSkillEnrichment>> = {
  html: {
    reviewPoints: [
      {
        point: 'Semantic Elements',
        detail:
          'Ensure use of semantic elements like <header>, <footer>, <article> to improve document structure and accessibility.',
      },
      {
        point: 'Form Accessibility',
        detail:
          'Use <label> elements correctly to associate labels with form controls for better accessibility.',
      },
      {
        point: 'Native Dialogs',
        detail:
          'Utilize the <dialog> element for modals to leverage native focus management and accessibility features.',
      },
    ],
    interviewAngleExtra: {
      prompt:
        'What are the benefits of using HTML5 native form controls over custom JavaScript solutions?',
      notes: 'Discuss built-in validation, accessibility, and reduced need for custom scripts.',
    },
    usageExample: {
      title: 'Basic HTML Structure',
      lang: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Document</title>\n</head>\n<body>\n  <header>\n    <h1>Welcome to My Website</h1>\n  </header>\n  <main>\n    <article>\n      <h2>Article Title</h2>\n      <p>This is a paragraph in an article.</p>\n    </article>\n  </main>\n  <footer>\n    <p>Contact us at email@example.com</p>\n  </footer>\n</body>\n</html>',
      note: 'A simple HTML document structure using semantic elements.',
    },
  },
  css: {
    reviewPoints: [
      {
        point: 'Responsive Design',
        detail:
          'Utilize media queries and container queries to adapt layouts to different screen sizes.',
      },
      {
        point: 'CSS Variables',
        detail:
          'Implement design tokens using CSS custom properties for consistent theming and easier maintenance.',
      },
      {
        point: 'Animation Performance',
        detail:
          'Use transform and opacity for animations to leverage hardware acceleration and improve performance.',
      },
    ],
    pitfallExtra: {
      title: 'Overusing Global Styles',
      detail:
        'Avoid applying styles globally without scoping, as it can lead to unexpected overrides and conflicts.',
    },
    interviewAngleExtra: {
      prompt: 'How do CSS Grid and Flexbox complement each other in responsive design?',
      notes:
        'Discuss use cases for each layout model and how they can be combined for complex layouts.',
    },
    usageExample: {
      title: 'Responsive Grid Layout',
      lang: 'css',
      code: '.container {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));\n  gap: 16px;\n}\n.item {\n  background-color: #f0f0f0;\n  padding: 20px;\n  border-radius: 8px;\n}',
      note: 'A responsive grid layout using CSS Grid with auto-fill and minmax for flexible item sizing.',
    },
  },
  redux: {
    reviewPoints: [
      {
        point: 'State Normalization',
        detail:
          'Normalize state shape to avoid nested structures and simplify updates and retrievals.',
      },
      {
        point: 'Selector Memoization',
        detail: 'Use createSelector to memoize selectors and prevent unnecessary re-renders.',
      },
      {
        point: 'Middleware Usage',
        detail:
          'Leverage middleware like redux-thunk or redux-saga for handling asynchronous actions.',
      },
    ],
    pitfallExtra: {
      title: 'Overcomplicating State Management',
      detail:
        'Avoid using Redux for simple state needs that could be managed with local component state or Context API.',
    },
    interviewAngleExtra: {
      prompt: 'What are the advantages of using Redux Toolkit over traditional Redux setup?',
      notes:
        'Discuss reduced boilerplate, built-in middleware, and enhanced developer experience with Redux Toolkit.',
    },
    usageExample: {
      title: 'Basic Redux Store Setup',
      lang: 'javascript',
      code: "import { configureStore } from '@reduxjs/toolkit';\nimport rootReducer from './reducers';\n\nconst store = configureStore({\n  reducer: rootReducer\n});\n\nexport default store;",
      note: 'Setting up a Redux store using Redux Toolkit for simplified configuration.',
    },
  },
  webpack: {
    reviewPoints: [
      {
        point: 'Code Splitting',
        detail:
          'Implement dynamic imports to split code into smaller chunks for improved load times.',
      },
      {
        point: 'Asset Management',
        detail:
          'Use loaders to handle static assets like images and fonts, ensuring they are optimized for the web.',
      },
      {
        point: 'Development Server',
        detail:
          'Utilize Webpack Dev Server for hot module replacement and faster development feedback loops.',
      },
    ],
    pitfallExtra: {
      title: 'Complex Configuration',
      detail:
        'Webpack configurations can become overly complex; use presets and plugins to manage complexity.',
    },
    interviewAngleExtra: {
      prompt: "How does Webpack's Module Federation facilitate micro-frontend architectures?",
      notes:
        'Discuss dynamic module loading, shared dependencies, and independent deployment of micro-frontends.',
    },
    usageExample: {
      title: 'Basic Webpack Configuration',
      lang: 'javascript',
      code: "const path = require('path');\n\nmodule.exports = {\n  entry: './src/index.js',\n  output: {\n    filename: 'bundle.js',\n    path: path.resolve(__dirname, 'dist')\n  },\n  module: {\n    rules: [\n      {\n        test: /\\.css$/,\n        use: ['style-loader', 'css-loader']\n      }\n    ]\n  }\n};",
      note: 'A simple Webpack configuration for bundling JavaScript and CSS files.',
    },
  },
  electron: {
    reviewPoints: [
      {
        point: 'IPC Security',
        detail:
          'Ensure secure communication between main and renderer processes using contextBridge and validate all IPC messages.',
      },
      {
        point: 'Performance Optimization',
        detail:
          'Optimize Electron apps by lazy-loading modules and minimizing the use of heavy libraries.',
      },
      {
        point: 'Native Integration',
        detail:
          "Utilize Electron's APIs for accessing native OS features like file dialogs and notifications.",
      },
    ],
    whenToUseExtra:
      'A desktop app needs OS menus, file access, and a web-based renderer across macOS, Windows, and Linux.',
    pitfallExtra: {
      title: 'Large Application Size',
      detail:
        'Electron apps can be large due to bundling Chromium; optimize assets and code to reduce size.',
    },
    interviewAngleExtra: {
      prompt: 'What are the security considerations when developing an Electron application?',
      notes:
        'Discuss contextIsolation, secure IPC, and minimizing nodeIntegration to protect against vulnerabilities.',
    },
    usageExample: {
      title: 'Creating a Basic Electron App',
      note: 'Initialize a new Electron app with a main process script and a renderer HTML file to create a simple desktop application.',
    },
  },
  laravel: {
    reviewPoints: [
      {
        point: 'Route Caching',
        detail:
          'Use route caching to improve performance in production by reducing route registration overhead.',
      },
      {
        point: 'Middleware Usage',
        detail:
          'Implement middleware for cross-cutting concerns like authentication and logging to keep controllers clean.',
      },
      {
        point: 'Queue Management',
        detail:
          "Utilize Laravel's queue system for handling time-consuming tasks asynchronously, improving request response times.",
      },
    ],
    whenToUseExtra:
      'A PHP application needs routing, authorization, queue workers, and database-backed models in one framework.',
    pitfallExtra: {
      title: 'Over-reliance on Eloquent',
      detail:
        'While Eloquent is powerful, complex queries may benefit from raw SQL or query builder for performance.',
    },
    interviewAngleExtra: {
      prompt: "How does Laravel's Eloquent ORM handle relationships and eager loading?",
      notes:
        'Discuss relationship methods, lazy vs eager loading, and optimizing database queries with Eloquent.',
    },
    usageExample: {
      title: 'Basic Laravel Route Definition',
      lang: 'php',
      code: "Route::get('/users', [UserController::class, 'index']);",
      note: 'Defining a simple route in Laravel that maps a URL to a controller action.',
    },
  },
  android: {
    reviewPoints: [
      {
        point: 'Jetpack Compose integration',
        detail:
          'Ensure UI components are efficiently recomposed by leveraging state management and remember functions.',
      },
      {
        point: 'ViewModel lifecycle management',
        detail:
          'Utilize ViewModel to handle UI-related data in a lifecycle-conscious way, preventing memory leaks.',
      },
      {
        point: 'Room persistence',
        detail:
          'Implement Room for local data storage with proper entity relationships and LiveData/Flow for observing changes.',
      },
    ],
    whenToUseExtra:
      'Applications requiring advanced UI animations and transitions using Jetpack Compose.',
    pitfallExtra: {
      title: 'Inefficient use of Coroutines in background tasks',
      detail:
        'Misusing CoroutineScopes can lead to memory leaks or unnecessary resource consumption. Use structured concurrency and lifecycle-aware scopes.',
    },
    interviewAngleExtra: {
      prompt:
        'What are the benefits and challenges of using Kotlin Coroutines for asynchronous programming in Android?',
      notes:
        'Discuss structured concurrency, CoroutineScope management, and handling exceptions in coroutines.',
    },
    usageExample: {
      title: 'Basic Jetpack Compose UI',
      lang: 'Kotlin',
      code: 'setContent { Text(text = "Hello, Android!") }',
      note: 'Demonstrates a simple text display using Jetpack Compose.',
    },
  },
  ios: {
    reviewPoints: [
      {
        point: 'SwiftUI declarative syntax',
        detail:
          "Leverage SwiftUI's declarative approach for building dynamic interfaces with less boilerplate.",
      },
      {
        point: 'Async/await concurrency',
        detail:
          'Utilize async/await for handling asynchronous tasks, ensuring smooth UI updates and data fetching.',
      },
      {
        point: 'ARC memory management',
        detail:
          "Understand ARC's role in managing memory, avoiding retain cycles with weak/unowned references.",
      },
    ],
    whenToUseExtra:
      'Apps requiring seamless integration with Apple Watch or other Apple ecosystem devices.',
    pitfallExtra: {
      title: 'Mismanagement of SwiftUI state',
      detail:
        'Improper use of @State and @Binding can lead to unexpected UI behavior. Ensure state is correctly managed and updated.',
    },
    interviewAngleExtra: {
      prompt: 'How do SwiftUI and UIKit coexist in a single application?',
      notes:
        'Discuss interoperability strategies, including UIViewRepresentable and UIHostingController.',
    },
    usageExample: {
      title: 'Simple SwiftUI View',
      lang: 'Swift',
      code: 'struct ContentView: View { var body: some View { Text("Hello, iOS!") } }',
      note: 'Illustrates a basic SwiftUI view displaying a text label.',
    },
  },
  cassandra: {
    reviewPoints: [
      {
        point: 'Partition key design',
        detail:
          'Design partition keys to evenly distribute data and avoid hotspots, ensuring balanced load across nodes.',
      },
      {
        point: 'Tunable consistency',
        detail:
          'Understand the trade-offs between consistency and availability, and configure R + W > N for desired consistency.',
      },
      {
        point: 'Compaction strategies',
        detail:
          'Implement appropriate compaction strategies to manage SSTable size and read performance.',
      },
    ],
    whenToUseExtra:
      'Applications requiring high write throughput with predictable latency across distributed nodes.',
    pitfallExtra: {
      title: 'Inadequate data modeling',
      detail:
        'Poorly designed data models can lead to inefficient queries and increased latency. Focus on query-driven design.',
    },
    interviewAngleExtra: {
      prompt: 'How does Cassandra handle multi-region replication and consistency?',
      notes:
        'Discuss replication strategies, consistency levels, and the impact on latency and availability.',
    },
    usageExample: {
      title: 'When to use Apache Cassandra',
      note: 'Write-heavy, petabyte-scale time-series, messaging, or audit workloads requiring multi-region active-active replication',
    },
  },
  dynamodb: {
    reviewPoints: [
      {
        point: 'Partition key selection',
        detail:
          'Choose partition keys that distribute workload evenly to avoid hot partitions and ensure scalability.',
      },
      {
        point: 'Single-table design',
        detail:
          'Leverage single-table design to reduce complexity and improve query efficiency by overloading PK/SK.',
      },
      {
        point: 'DynamoDB Streams',
        detail:
          'Utilize DynamoDB Streams for real-time data processing and integration with other AWS services.',
      },
    ],
    whenToUseExtra:
      'Applications requiring seamless integration with other AWS services like Lambda and API Gateway.',
    pitfallExtra: {
      title: 'Improper use of Global Secondary Indexes (GSIs)',
      detail:
        'Overusing GSIs can lead to increased costs and complexity. Carefully design indexes based on access patterns.',
    },
    interviewAngleExtra: {
      prompt: 'What are the best practices for designing a DynamoDB schema for scalability?',
      notes: 'Discuss single-table design, partition key selection, and the use of GSIs and LSIs.',
    },
    usageExample: {
      title: 'When to use Amazon DynamoDB',
      note: 'High-throughput serverless or microservice workloads with well-known access patterns on AWS',
    },
  },
  rabbitmq: {
    reviewPoints: [
      {
        point: 'Exchange configuration',
        detail:
          'Select appropriate exchange types based on routing needs to ensure efficient message delivery.',
      },
      {
        point: 'Prefetch settings',
        detail:
          'Configure prefetch limits to balance load across consumers and prevent memory overload.',
      },
      {
        point: 'Dead-letter queues',
        detail:
          'Implement dead-letter queues to handle message failures and retries systematically.',
      },
    ],
    whenToUseExtra:
      'Systems requiring reliable message delivery with complex routing and transformation logic.',
    pitfallExtra: {
      title: 'Improper exchange type selection',
      detail:
        'Choosing the wrong exchange type can lead to inefficient routing. Understand the use cases for direct, topic, fanout, and headers exchanges.',
    },
    interviewAngleExtra: {
      prompt: 'How do you ensure message durability and reliability in RabbitMQ?',
      notes:
        'Discuss persistent messages, durable queues, and the use of acknowledgments and dead-letter exchanges.',
    },
    usageExample: {
      title: 'Basic RabbitMQ Workflow',
      note: 'Set up a direct exchange, bind it to a queue, and publish messages for reliable task distribution.',
    },
  },
  bigquery: {
    reviewPoints: [
      {
        point: 'SQL query optimization',
        detail:
          "Write efficient SQL queries by leveraging BigQuery's partitioning and clustering features to reduce data scanned.",
      },
      {
        point: 'Federated queries',
        detail:
          'Use federated queries to analyze data across multiple sources without data movement, optimizing for cost and speed.',
      },
      {
        point: 'BigQuery ML',
        detail:
          'Implement machine learning models directly within BigQuery to leverage existing data and infrastructure.',
      },
    ],
    whenToUseExtra:
      "Data lakes requiring integration with Google Cloud's AI and machine learning services.",
    pitfallExtra: {
      title: 'Excessive data transfer costs',
      detail:
        'Unoptimized queries can lead to high data transfer costs. Use partitioning and clustering to minimize scanned data.',
    },
    interviewAngleExtra: {
      prompt: 'How do you optimize BigQuery performance for large datasets?',
      notes:
        'Discuss partitioning, clustering, and the use of materialized views to improve query efficiency.',
    },
    usageExample: {
      title: 'When to use BigQuery',
      note: 'Serverless OLAP analytics, BI warehousing, and ELT pipelines with dbt on Google Cloud',
    },
  },
  sqlite: {
    reviewPoints: [
      {
        point: 'Understand WAL Mode',
        detail:
          'Ensure you know how Write-Ahead Logging allows concurrent reads and a single writer, improving performance for read-heavy workloads.',
      },
      {
        point: 'Leverage STRICT Tables',
        detail:
          'Use STRICT tables to enforce rigid column data types, preventing type affinity issues.',
      },
      {
        point: 'Optimize for Local Storage',
        detail:
          "Recognize SQLite's strength in embedded systems and mobile apps where local storage is crucial.",
      },
    ],
    whenToUseExtra:
      'Creating lightweight, portable applications that require a self-contained database solution without the need for a separate server process.',
    pitfallExtra: {
      title: "Ignoring SQLite's Type Affinity",
      detail:
        'SQLite uses dynamic typing, which can lead to unexpected behavior if column types are not enforced using STRICT tables.',
    },
    interviewAngleExtra: {
      prompt: 'What are the benefits and limitations of using SQLite for mobile app development?',
      notes:
        'Discuss the advantages of local data storage and the challenges of handling concurrent writes in a single-node environment.',
    },
    usageExample: {
      title: 'Basic SQLite Table Creation',
      lang: 'SQL',
      code: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE);',
      note: 'This example demonstrates creating a simple table with a primary key and unique constraint.',
    },
  },
  clickhouse: {
    reviewPoints: [
      {
        point: 'Understand Sparse Primary Index',
        detail:
          "Learn how ClickHouse's sparse primary index allows efficient data retrieval by indexing granules.",
      },
      {
        point: 'Optimize Batch Inserts',
        detail:
          'Use batch inserts to minimize the creation of storage parts and improve write performance.',
      },
      {
        point: 'Leverage Materialized Views',
        detail:
          'Utilize materialized views for incremental aggregation to optimize query performance.',
      },
    ],
    whenToUseExtra:
      'Implementing a high-performance data warehouse solution for storing and analyzing large volumes of time-series data, such as IoT sensor readings.',
    pitfallExtra: {
      title: 'Misconfiguring MergeTree Settings',
      detail:
        'Improper configuration of MergeTree settings can lead to inefficient data merging and increased storage usage.',
    },
    interviewAngleExtra: {
      prompt:
        "What are the advantages of ClickHouse's columnar storage format for analytical queries?",
      notes:
        'Discuss how columnar storage optimizes read performance and compression for analytical workloads.',
    },
    usageExample: {
      title: 'Creating a MergeTree Table',
      lang: 'SQL',
      code: 'CREATE TABLE events (event_date Date, event_id UInt32) ENGINE = MergeTree() PARTITION BY toYYYYMM(event_date) ORDER BY (event_date, event_id);',
      note: 'This example shows how to create a MergeTree table with partitioning and ordering.',
    },
  },
  duckdb: {
    reviewPoints: [
      {
        point: 'Utilize Vectorized Execution',
        detail:
          'Understand how processing data in vectors improves CPU cache efficiency and query performance.',
      },
      {
        point: 'Leverage Zero-Copy Arrow',
        detail:
          'Take advantage of zero-copy querying of Arrow and Pandas data structures for efficient data processing.',
      },
      {
        point: 'Optimize for In-Process Analytics',
        detail:
          "Recognize DuckDB's strengths in running complex analytics within local environments without network overhead.",
      },
    ],
    whenToUseExtra:
      'Performing ad-hoc data analysis and exploration directly within a Jupyter Notebook environment, leveraging its ability to handle large datasets efficiently on a single machine.',
    pitfallExtra: {
      title: 'Overlooking Parquet Predicate Pushdown',
      detail:
        'Failing to utilize predicate pushdown can result in inefficient query execution and increased data scanning.',
    },
    interviewAngleExtra: {
      prompt: "How does DuckDB's vectorized execution model enhance performance?",
      notes:
        'Discuss the benefits of processing data in CPU cache-sized vectors for improved performance.',
    },
    usageExample: {
      title: 'Querying a Parquet File',
      lang: 'SQL',
      code: "SELECT * FROM 'data.parquet' WHERE value > 100;",
      note: 'This example demonstrates querying a Parquet file directly using DuckDB.',
    },
  },
  jenkins: {
    reviewPoints: [
      {
        point: 'Implement Declarative Pipelines',
        detail:
          'Use Jenkinsfiles to define pipelines declaratively, ensuring version control and reproducibility.',
      },
      {
        point: 'Secure Jenkins Controller',
        detail:
          'Ensure the Jenkins controller is secured with proper access controls and isolated from build agents.',
      },
      {
        point: 'Utilize Shared Libraries',
        detail:
          'Leverage shared libraries to promote code reuse and maintainability across Jenkins pipelines.',
      },
    ],
    whenToUseExtra:
      'Managing complex build pipelines that require integration with legacy systems or custom scripts not easily supported by cloud-native CI/CD solutions.',
    pitfallExtra: {
      title: 'Neglecting Jenkinsfile Best Practices',
      detail:
        'Failing to adhere to best practices in Jenkinsfile can lead to brittle pipelines and maintenance challenges.',
    },
    interviewAngleExtra: {
      prompt: 'What strategies can be employed to manage Jenkins plugin dependencies effectively?',
      notes:
        'Discuss the importance of pinning plugin versions and using Configuration as Code (CasC) for consistency.',
    },
    usageExample: {
      title: 'Creating a Simple Jenkins Pipeline',
      note: 'Define a Jenkinsfile with stages for building, testing, and deploying an application using declarative syntax.',
    },
  },
  'github-actions': {
    reviewPoints: [
      {
        point: 'Pin Third-Party Actions',
        detail:
          'Always pin third-party actions to specific commit SHAs to ensure reliability and security.',
      },
      {
        point: 'Leverage OIDC for Cloud Auth',
        detail:
          'Use OIDC federation for secure, keyless authentication to cloud providers, reducing the risk of credential leaks.',
      },
      {
        point: 'Optimize Workflow Performance',
        detail:
          'Utilize caching and parallel jobs to reduce build times and improve workflow efficiency.',
      },
    ],
    whenToUseExtra:
      'A GitHub repository needs repeatable build and test workflows for pull requests and releases.',
    pitfallExtra: {
      title: 'Ignoring Workflow Reusability',
      detail:
        'Failing to create reusable workflows can lead to duplicated effort and maintenance challenges across repositories.',
    },
    interviewAngleExtra: {
      prompt:
        'How can GitHub Actions be used to implement a CI/CD pipeline for a microservices architecture?',
      notes:
        'Explore the use of matrix builds and reusable workflows to manage multiple services efficiently.',
    },
    usageExample: {
      title: 'Pull-request build check',
      note: 'Run dependencies, a build, and tests on a pull request; pin third-party actions to trusted versions.',
    },
  },
  helm: {
    reviewPoints: [
      {
        point: 'Understand Chart Structure',
        detail:
          'Familiarize yourself with the structure of Helm charts, including templates, values, and dependencies.',
      },
      {
        point: 'Use Helm for Atomic Upgrades',
        detail:
          "Leverage Helm's atomic upgrade feature to ensure safe application updates with automatic rollback on failure.",
      },
      {
        point: 'Validate Templates in CI',
        detail:
          'Incorporate helm template and kubeconform in CI pipelines to validate rendered templates before deployment.',
      },
    ],
    whenToUseExtra:
      'Standardizing the deployment of microservices across multiple Kubernetes clusters, ensuring consistent configuration and versioning through Helm Charts.',
    pitfallExtra: {
      title: 'Mismanaging Chart Dependencies',
      detail:
        'Improper handling of chart dependencies can lead to version conflicts and deployment failures.',
    },
    interviewAngleExtra: {
      prompt: 'What are the benefits of using Helm for managing Kubernetes applications?',
      notes:
        'Discuss how Helm simplifies application deployment, versioning, and rollback in Kubernetes environments.',
    },
    usageExample: {
      title: 'Deploying an Application with Helm',
      note: 'Package your application into a Helm chart and deploy it to a Kubernetes cluster using helm install.',
    },
  },
  lambda: {
    reviewPoints: [
      {
        point: 'Understand the billing model',
        detail:
          'AWS Lambda charges based on the number of requests and the duration of execution, measured in milliseconds.',
      },
      {
        point: 'Optimize function memory allocation',
        detail:
          'Memory allocation affects both performance and cost; higher memory can reduce execution time but increase cost.',
      },
      {
        point: 'Leverage environment variables',
        detail:
          'Use environment variables to manage configuration settings and secrets securely within Lambda functions.',
      },
    ],
    whenToUseExtra: 'Real-time file processing and transformation in response to S3 upload events.',
    pitfallExtra: {
      title: 'Limited execution time',
      detail:
        'AWS Lambda functions have a maximum execution time of 15 minutes, which can be a constraint for long-running tasks.',
    },
    interviewAngleExtra: {
      prompt:
        'Discuss the security implications of using AWS Lambda in a multi-tenant environment.',
      notes:
        'Consider the isolation provided by Firecracker microVMs and the importance of IAM roles and policies.',
    },
  },
  serverless: {
    reviewPoints: [
      {
        point: 'Evaluate cost-effectiveness',
        detail:
          'Serverless can be cost-effective for bursty workloads but may become expensive for high-throughput applications.',
      },
      {
        point: 'Consider latency implications',
        detail:
          'Cold starts can introduce latency, particularly in latency-sensitive applications; consider using provisioned concurrency.',
      },
      {
        point: 'Assess integration capabilities',
        detail:
          'Ensure that the serverless platform supports the necessary integrations with other services and APIs required by the application.',
      },
    ],
    whenToUseExtra:
      'Prototyping new applications quickly without worrying about infrastructure management.',
    pitfallExtra: {
      title: 'Vendor lock-in',
      detail:
        "Relying heavily on a specific cloud provider's serverless offerings can make it difficult to migrate to another provider.",
    },
    interviewAngleExtra: {
      prompt: 'How do you ensure observability and monitoring in a serverless architecture?',
      notes:
        'Discuss the use of distributed tracing, logging, and metrics aggregation to monitor serverless applications.',
    },
  },
  datadog: {
    reviewPoints: [
      {
        point: 'Understand the integration process',
        detail:
          'Datadog integrates with a wide range of services and platforms; ensure proper setup for comprehensive observability.',
      },
      {
        point: 'Utilize dashboards effectively',
        detail:
          'Create custom dashboards to visualize key metrics and gain insights into system performance and health.',
      },
      {
        point: 'Leverage alerting capabilities',
        detail:
          'Set up alerts based on thresholds and anomalies to proactively address potential issues before they impact users.',
      },
    ],
    whenToUseExtra:
      'Monitoring the performance of serverless applications and microservices architectures.',
    pitfallExtra: {
      title: 'Complex pricing model',
      detail:
        "Datadog's pricing can be complex, with costs based on the number of hosts, custom metrics, and additional features.",
    },
    interviewAngleExtra: {
      prompt: "Explain how Datadog's anomaly detection works and its use cases.",
      notes:
        'Discuss the algorithms used for anomaly detection and how they can be applied to identify unusual patterns in metrics.',
    },
    usageExample: {
      title: 'Setting up a Datadog dashboard for monitoring',
      note: 'Create a dashboard to visualize key metrics such as CPU usage, memory consumption, and request latency.',
    },
  },
  bash: {
    reviewPoints: [
      {
        point: 'Master basic shell commands',
        detail:
          'Familiarize yourself with essential commands like grep, awk, sed, and find to manipulate text and files efficiently.',
      },
      {
        point: 'Use functions for modular scripts',
        detail:
          'Encapsulate repetitive logic in functions to improve readability and maintainability of Bash scripts.',
      },
      {
        point: 'Implement input validation',
        detail:
          'Validate user inputs and command-line arguments to prevent errors and ensure script robustness.',
      },
    ],
    whenToUseExtra:
      'A short local script must combine file operations, process exit checks, and existing command-line tools.',
    pitfallExtra: {
      title: 'Portability issues across different Unix-like systems',
      detail:
        'Bash scripts may not be portable across different systems due to variations in shell features and utilities.',
    },
    interviewAngleExtra: {
      prompt: 'How do you handle errors and logging in a Bash script?',
      notes:
        'Discuss the use of error handling techniques, logging best practices, and the importance of exit codes.',
    },
    usageExample: {
      title: 'Checked local backup',
      note: 'Copy a source directory to a dated destination, stop on command errors, and verify the copied file count.',
    },
  },
  pandas: {
    reviewPoints: [
      {
        point: 'Understand DataFrame operations',
        detail:
          'Master operations like filtering, grouping, and merging to manipulate data efficiently in Pandas.',
      },
      {
        point: 'Optimize performance with vectorization',
        detail:
          "Use vectorized operations instead of loops to leverage Pandas' performance benefits and reduce execution time.",
      },
      {
        point: 'Handle time-series data effectively',
        detail:
          "Utilize Pandas' time-series capabilities for resampling, rolling windows, and time zone conversions.",
      },
    ],
    whenToUseExtra: 'Performing data wrangling and transformation tasks in data science projects.',
    pitfallExtra: {
      title: 'Memory inefficiency with large datasets',
      detail:
        'Pandas can consume a lot of memory when handling large datasets; consider using chunking or alternative libraries.',
    },
    interviewAngleExtra: {
      prompt:
        'How do you handle missing data in Pandas, and what are the trade-offs of different methods?',
      notes:
        'Discuss methods like fillna(), dropna(), and interpolation, and their impact on data analysis.',
    },
    usageExample: {
      title: 'Basic DataFrame manipulation',
      lang: 'python',
      code: "import pandas as pd\ndata = {'A': [1, 2, 3], 'B': [4, 5, 6]}\ndf = pd.DataFrame(data)\ndf['C'] = df['A'] + df['B']",
      note: 'This example demonstrates creating a DataFrame and performing a simple column-wise operation.',
    },
  },
  numpy: {
    reviewPoints: [
      {
        point: 'Understand ndarray properties',
        detail:
          'Familiarize yourself with ndarray attributes like shape, dtype, and strides to manipulate arrays effectively.',
      },
      {
        point: 'Leverage broadcasting for efficiency',
        detail:
          'Use broadcasting to perform operations on arrays of different shapes without creating unnecessary copies.',
      },
      {
        point: 'Utilize ufuncs for element-wise operations',
        detail:
          "Apply universal functions (ufuncs) for fast, element-wise operations on arrays, leveraging NumPy's C backend.",
      },
    ],
    whenToUseExtra:
      'Performing element-wise operations on large datasets for scientific computing.',
    pitfallExtra: {
      title: 'Precision issues with floating-point arithmetic',
      detail:
        'Floating-point operations in NumPy can lead to precision errors; consider using higher precision data types if necessary.',
    },
    interviewAngleExtra: {
      prompt:
        'How do you optimize NumPy code for performance, and what tools can assist in profiling?',
      notes:
        'Discuss techniques like using Cython, Numba, and profiling tools like line_profiler to enhance performance.',
    },
    usageExample: {
      title: 'Basic array operations',
      lang: 'python',
      code: 'import numpy as np\narray = np.array([1, 2, 3])\nresult = array * 2',
      note: 'This example demonstrates creating a NumPy array and performing a simple element-wise multiplication.',
    },
  },
  'scikit-learn': {
    reviewPoints: [
      {
        point: 'Understand the fit/transform/predict paradigm',
        detail:
          "Ensure that you can explain how scikit-learn's unified API simplifies model training and evaluation.",
      },
      {
        point: 'Explain the role of Pipelines in preprocessing',
        detail:
          'Demonstrate how Pipelines automate preprocessing steps to prevent data leakage and ensure reproducibility.',
      },
      {
        point: 'Differentiate between model evaluation metrics',
        detail:
          'Be able to choose appropriate metrics for classification (e.g., accuracy, F1-score) and regression (e.g., RMSE, MAE) tasks.',
      },
    ],
    whenToUseExtra:
      'Implementing stratified cross-validation to ensure balanced class distributions across folds.',
    pitfallExtra: {
      title: 'Ignoring feature scaling for distance-based algorithms',
      detail:
        'Algorithms like KNN and SVM are sensitive to feature scales. Always apply StandardScaler or MinMaxScaler within a Pipeline.',
    },
    interviewAngleExtra: {
      prompt:
        "What are the benefits of using scikit-learn's GridSearchCV for hyperparameter tuning?",
      notes:
        'Discuss cross-validation, parallel processing, and the ability to search over multiple parameter combinations efficiently.',
    },
    usageExample: {
      title: 'Basic Classification with scikit-learn',
      note: 'This example demonstrates setting up a simple SVM classification pipeline with scaling.',
    },
  },
  langchain: {
    reviewPoints: [
      {
        point: 'Understand the role of prompt templates',
        detail:
          'Explain how prompt templates standardize input formatting and improve consistency across LLM calls.',
      },
      {
        point: 'Explain document chunking strategies',
        detail:
          'Discuss how effective chunking can optimize retrieval and reduce token usage in RAG pipelines.',
      },
      {
        point: 'Differentiate between LangGraph and ReAct loops',
        detail:
          'Be able to articulate when to use deterministic state graphs versus open-ended agent loops for specific tasks.',
      },
    ],
    whenToUseExtra:
      'Integrating multiple LLM providers to compare performance and cost-effectiveness in a unified workflow.',
    pitfallExtra: {
      title: 'Over-reliance on default configurations',
      detail:
        'Default settings may not suit all use cases. Customize prompt templates and agent logic to fit specific application needs.',
    },
    interviewAngleExtra: {
      prompt:
        'How can LangChain facilitate the integration of external APIs within an LLM workflow?',
      notes:
        'Discuss the use of tool-calling agents and how they can be orchestrated within LangChain to enhance LLM capabilities.',
    },
    usageExample: {
      title: 'Creating a LangChain Workflow',
      note: 'Set up a LangChain workflow by defining prompt templates, configuring retrievers, and orchestrating agents using LangGraph.',
    },
  },
};
