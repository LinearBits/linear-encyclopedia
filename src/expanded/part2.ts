import type { TechSkillDef } from '../types.js';

export const EXPANDED_SKILL_BASE_PART2: readonly TechSkillDef[] = [
  {
    id: 'lambda',
    name: 'AWS Lambda',
    lexiconName: 'Lambda',
    kind: 'cloud',
    categoryIds: ['cloud', 'backend'],
    aliases: ['lambda', 'aws lambda'],
    summary:
      'Event-driven serverless compute service on AWS that runs code in microVMs with automatic scaling to zero.',
    description:
      'AWS Lambda executes functions inside Firecracker microVMs in response to API Gateway, SQS, EventBridge, S3, or DynamoDB Streams events, billing per millisecond of execution.',
    whenToUse: [
      'Event-driven webhooks, async queue consumers, spiky APIs, and scheduled cloud automation',
    ],
    whenNot: ['Sustained high-CPU/GPU workloads or stateful long-lived WebSocket servers'],
    pitfalls: [
      {
        title: 'Cold-start latency and exhausting RDS connection pools',
        detail:
          'Initialize SDK clients outside the handler and use RDS Proxy or DynamoDB to prevent connection storms.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Explain the AWS Lambda execution environment lifecycle (Init, Invoke, Shutdown) and how to optimize cold starts.',
        notes:
          'Keep bundle sizes small, hoist DB/SDK initialization to global scope, or use Provisioned Concurrency / SnapStart.',
      },
    ],
    cheatSheet: [
      {
        term: 'Firecracker',
        meaning: 'KVM-based microVM technology isolating Lambda execution environments',
      },
      {
        term: 'Provisioned Concurrency',
        meaning: 'Pre-warms a fixed number of execution environments to eliminate cold starts',
      },
    ],
    docsUrl: 'https://docs.aws.amazon.com/lambda/',
    related: [
      { toId: 'aws', kind: 'depends_on' },
      { toId: 'serverless', kind: 'related' },
      { toId: 'dynamodb', kind: 'pairs_with' },
    ],
  },
  {
    id: 'serverless',
    name: 'Serverless Architecture',
    lexiconName: 'Serverless',
    kind: 'concept',
    categoryIds: ['cloud', 'architecture', 'concept'],
    aliases: ['faas', 'serverless computing'],
    summary:
      'Cloud execution model where infrastructure provisioning, scaling-to-zero, and patching are fully managed per request.',
    description:
      'Serverless encompasses Function-as-a-Service (AWS Lambda, Cloud Run, Cloudflare Workers) and managed data services (DynamoDB, Neon, Aurora Serverless) that scale elastically with consumption-based pricing.',
    whenToUse: [
      'Variable or bursty traffic workloads, rapid product launches, and event-driven integration pipelines',
    ],
    whenNot: [
      'Predictable 24/7 saturated compute where reserved instances or Kubernetes nodes cost significantly less',
    ],
    pitfalls: [
      {
        title: 'Distributed monoliths with synchronous function-to-function chains',
        detail:
          'Chaining synchronous FaaS calls compounds latency, cold starts, and double billing; decouple via queues.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'What are the architectural trade-offs between Serverless FaaS and container orchestration (Kubernetes)?',
        notes:
          'Compare operational overhead, cold starts, execution time limits, statefulness, and unit cost at scale.',
      },
    ],
    cheatSheet: [
      {
        term: 'Scale-to-Zero',
        meaning: 'Idles compute resources completely when no requests are active',
      },
      {
        term: 'Cold Start',
        meaning: 'Initial latency incurred when provisioning a new runtime container/microVM',
      },
    ],
    docsUrl: 'https://martinfowler.com/articles/serverless.html',
    related: [
      { toId: 'lambda', kind: 'related' },
      { toId: 'cloudflare', kind: 'related' },
    ],
  },
  {
    id: 'datadog',
    name: 'Datadog',
    lexiconName: 'Datadog',
    kind: 'platform',
    categoryIds: ['observability', 'devops'],
    aliases: ['datadog apm', 'dd-trace'],
    summary:
      'Unified cloud observability platform correlating distributed APM traces, infrastructure metrics, logs, and RUM.',
    description:
      'Datadog ingests metrics, distributed traces, logs, and Real User Monitoring (RUM) telemetry via the Datadog Agent or OpenTelemetry, providing SLO tracking, anomaly detection, and flame-graph profiling.',
    whenToUse: [
      'Correlating end-to-end latency across microservices, databases, and frontend sessions during incidents',
    ],
    whenNot: ['Unbounded high-cardinality custom metric tags without ingestion budgets'],
    pitfalls: [
      {
        title: 'High-cardinality custom metric tag explosion',
        detail:
          'Tagging custom metrics with user_id or request_id creates millions of billable time series.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do you correlate logs, metrics, and APM traces during a production latency spike?',
        notes:
          'Inject trace_id and span_id into structured JSON logs and pivot from p99 service latency to trace flame graphs.',
      },
    ],
    cheatSheet: [
      {
        term: 'APM Trace',
        meaning: 'End-to-end request waterfall spanning multiple services and DB queries',
      },
      {
        term: 'RED Metrics',
        meaning: 'Rate, Errors, and Duration—the core golden signals for request-driven services',
      },
    ],
    docsUrl: 'https://docs.datadoghq.com',
    related: [
      { toId: 'observability', kind: 'related' },
      { toId: 'opentelemetry', kind: 'pairs_with' },
      { toId: 'prometheus', kind: 'alternative' },
    ],
  },
  {
    id: 'bash',
    name: 'Bash & Shell Scripting',
    lexiconName: 'Bash',
    kind: 'language',
    categoryIds: ['devops', 'language'],
    aliases: ['shell scripting', 'sh', 'zsh', 'posix shell'],
    summary:
      'Unix command language and scripting shell for process composition, CI glue, and system automation.',
    description:
      'Bash (Bourne Again SHell) is the standard command interpreter across Linux and macOS systems, gluing together CLI streams (pipes, awk, sed, jq) and orchestrating deployment and build scripts.',
    whenToUse: [
      'Short, composable CLI automation, container entrypoints, and CI/CD pipeline steps',
    ],
    whenNot: [
      'Complex data structures, concurrent error handling, or scripts exceeding ~150 lines (use Python or Go)',
    ],
    pitfalls: [
      {
        title: 'Missing set -euo pipefail and unquoted variables',
        detail:
          'Without strict mode and "$var" quoting, silent command failures and word-splitting bugs corrupt state.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'What does set -euo pipefail do in a production Bash script, and how do stdout/stderr redirections work?',
        notes:
          'Explain -e (exit on error), -u (unset vars fail), -o pipefail (catch pipe stage failures), and 2>&1.',
      },
    ],
    cheatSheet: [
      {
        term: 'set -euo pipefail',
        meaning: 'Fail-fast strict mode for safe production shell scripts',
      },
      {
        term: 'trap cleanup EXIT',
        meaning: 'Guarantees temporary files/processes are cleaned up on script termination',
      },
    ],
    docsUrl: 'https://www.gnu.org/software/bash/manual/',
    related: [
      { toId: 'linux', kind: 'pairs_with' },
      { toId: 'git', kind: 'pairs_with' },
    ],
  },
  {
    id: 'pandas',
    name: 'Pandas',
    lexiconName: 'Pandas',
    kind: 'library',
    categoryIds: ['data', 'ai-ml'],
    aliases: ['dataframe', 'pandas dataframe'],
    summary:
      'Python’s foundational tabular data manipulation library built around indexed DataFrames and Series.',
    description:
      'Pandas provides expressive in-memory relational operations—group-by aggregations, time-series resampling, joins, pivoting, and missing-data imputation—backed by NumPy and Apache Arrow.',
    whenToUse: [
      'Exploratory data analysis, feature engineering, and cleaning structured datasets that fit in RAM',
    ],
    whenNot: [
      'Iterating row-by-row with .iterrows() or processing multi-hundred-GB datasets (use DuckDB, Polars, or Spark)',
    ],
    pitfalls: [
      {
        title: 'Python-level row loops (.iterrows / .apply) instead of vectorized operations',
        detail:
          'Row iteration drops into slow Python loops; always use vectorized column expressions or Arrow backends.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Why is vectorized Pandas/NumPy code 50–100x faster than df.iterrows(), and how do you avoid SettingWithCopyWarning?',
        notes:
          'Explain contiguous C/SIMD array operations vs boxed Python objects, and explicit .loc[] indexing.',
      },
    ],
    cheatSheet: [
      {
        term: 'df.loc[row, col]',
        meaning: 'Label-based indexing that avoids chained-indexing copy ambiguities',
      },
      {
        term: 'dtype_backend="pyarrow"',
        meaning: 'Uses Apache Arrow memory layout for faster strings and nullable types',
      },
    ],
    docsUrl: 'https://pandas.pydata.org/docs/',
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'numpy', kind: 'depends_on' },
      { toId: 'duckdb', kind: 'pairs_with' },
    ],
  },
  {
    id: 'numpy',
    name: 'NumPy',
    lexiconName: 'NumPy',
    kind: 'library',
    categoryIds: ['ai-ml', 'data'],
    aliases: ['ndarray'],
    summary:
      'Fundamental Python library for N-dimensional arrays, vectorized broadcasting, and linear algebra.',
    description:
      'NumPy provides the contiguous C/Fortran ndarray memory model and BLAS/LAPACK linear algebra kernels that underpin Pandas, scikit-learn, SciPy, and the entire scientific Python ecosystem.',
    whenToUse: [
      'Vectorized numerical computing, matrix algebra, signal processing, and custom ML math in Python',
    ],
    whenNot: [
      'GPU-accelerated automatic differentiation and deep neural network training (use PyTorch or JAX)',
    ],
    pitfalls: [
      {
        title: 'Unintended array broadcasting changing tensor shapes',
        detail:
          'Multiplying (N, 1) by (N,) silently broadcasts into an (N, N) matrix, blowing up memory.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do NumPy array strides, views vs copies, and broadcasting rules work under the hood?',
        notes:
          'Views share the underlying data buffer with modified strides/shape; broadcasting aligns trailing dimensions.',
      },
    ],
    cheatSheet: [
      { term: 'ndarray', meaning: 'Homogeneous, strided N-dimensional contiguous memory buffer' },
      {
        term: 'Broadcasting',
        meaning: 'Zero-copy expansion of size-1 dimensions during elementwise math',
      },
    ],
    docsUrl: 'https://numpy.org/doc/',
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'pandas', kind: 'pairs_with' },
      { toId: 'scikit-learn', kind: 'pairs_with' },
    ],
  },
  {
    id: 'scikit-learn',
    name: 'scikit-learn',
    lexiconName: 'scikit-learn',
    kind: 'library',
    categoryIds: ['ai-ml', 'data'],
    aliases: ['sklearn', 'scikit learn'],
    summary:
      'Industry-standard Python library for classical machine learning, pipelines, and model evaluation.',
    description:
      'scikit-learn provides a unified fit/transform/predict API across classification, regression, clustering, dimensionality reduction, preprocessing Pipelines, and stratified cross-validation.',
    whenToUse: [
      'Tabular machine learning baselines, regularized linear models, tree ensembles, and leak-free preprocessing Pipelines',
    ],
    whenNot: [
      'Deep learning on raw images, audio, or large transformer language models (use PyTorch)',
    ],
    pitfalls: [
      {
        title: 'Data leakage by fitting scalers/imputers before train-test split',
        detail:
          'Always wrap StandardScaler/ColumnTransformer inside an sklearn.pipeline.Pipeline so fit runs only on train folds.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does scikit-learn’s Pipeline prevent target/feature leakage during cross-validation?',
        notes:
          'Each fold fits transformers strictly on the training split and calls transform() on the validation split.',
      },
    ],
    cheatSheet: [
      {
        term: 'Pipeline',
        meaning:
          'Chains transformers and an estimator so cross-validation never leaks test statistics',
      },
      {
        term: 'ColumnTransformer',
        meaning:
          'Applies distinct preprocessing (e.g., OneHotEncoder vs StandardScaler) per column group',
      },
    ],
    docsUrl: 'https://scikit-learn.org/stable/',
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'machine-learning', kind: 'related' },
      { toId: 'numpy', kind: 'depends_on' },
    ],
  },
  {
    id: 'langchain',
    name: 'LangChain',
    lexiconName: 'LangChain',
    kind: 'framework',
    categoryIds: ['ai-ml', 'backend'],
    aliases: ['langgraph', 'langchain.js'],
    summary:
      'Orchestration framework for building LLM applications, tool-calling agents, and RAG pipelines.',
    description:
      'LangChain and LangGraph provide composable abstractions for prompt templates, structured output parsing, document chunking/retrievers, vector store integrations, and stateful cyclic agent graphs.',
    whenToUse: [
      'Prototyping multi-provider LLM chains, stateful LangGraph agent workflows, and document retrieval pipelines',
    ],
    whenNot: [
      'Single-prompt structured JSON calls where the native provider SDK is simpler and easier to debug',
    ],
    pitfalls: [
      {
        title: 'Opaque abstraction layers hiding prompt and token budgets',
        detail:
          'Inspect exact wire prompts and token counts; prefer explicit state graphs (LangGraph) over unconstrained agent loops.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'When should you use a deterministic state graph (LangGraph) vs a single LLM call or open-ended ReAct loop?',
        notes: 'Discuss bounded retries, schema validation, latency budgets, and observability.',
      },
    ],
    cheatSheet: [
      {
        term: 'LangGraph',
        meaning: 'Stateful graph runtime for controllable, cyclical multi-step LLM agents',
      },
      {
        term: 'Retriever',
        meaning: 'Interface returning top-K relevant document chunks for a user query',
      },
    ],
    docsUrl: 'https://python.langchain.com/docs/',
    related: [
      { toId: 'llms', kind: 'depends_on' },
      { toId: 'rag', kind: 'pairs_with' },
      { toId: 'openai', kind: 'pairs_with' },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI API',
    lexiconName: 'OpenAI',
    kind: 'platform',
    categoryIds: ['ai-ml', 'api'],
    aliases: ['openai sdk', 'gpt-4o', 'text-embedding-3'],
    summary:
      'Developer platform for frontier GPT/o-series reasoning models, structured outputs, tool calling, and embeddings.',
    description:
      'The OpenAI API defines the industry-standard chat/completions, responses, structured JSON schema outputs, function/tool calling, and text-embedding interfaces used across production AI engineering.',
    whenToUse: [
      'Structured JSON extraction, semantic embeddings, multimodal reasoning, and tool-using AI assistants',
    ],
    whenNot: ['Deterministic math or regex rules that do not require probabilistic inference'],
    pitfalls: [
      {
        title: 'Sending entire documents on every turn instead of Vector RAG + JSON patches',
        detail:
          'Full-document prompts inflate latency and token spend; retrieve top-K chunks and request compact structured diffs.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do Structured Outputs (strict JSON Schema) and Vector RAG work together to build reliable, low-token AI features?',
        notes:
          'Constrained decoding guarantees schema validity; chunk retrieval cuts input/output tokens by 60–80%.',
      },
    ],
    cheatSheet: [
      {
        term: 'Structured Outputs',
        meaning: 'Constrained token sampling guaranteeing 100% adherence to a JSON Schema',
      },
      {
        term: 'text-embedding-3-small',
        meaning: '1536-dim (or Matryoshka-sliced) dense vector model for semantic search',
      },
    ],
    docsUrl: 'https://platform.openai.com/docs',
    related: [
      { toId: 'llms', kind: 'related' },
      { toId: 'rag', kind: 'pairs_with' },
      { toId: 'vector-databases', kind: 'pairs_with' },
    ],
  },
  {
    id: 'rag',
    name: 'Retrieval-Augmented Generation (RAG)',
    kind: 'concept',
    categoryIds: ['ai-ml', 'architecture', 'concept'],
    aliases: ['retrieval augmented generation', 'vector rag', 'hybrid rag'],
    summary:
      'Architecture grounding LLM responses in retrieved domain chunks via vector + lexical search to cut hallucinations and token cost.',
    description:
      'RAG indexes documents into semantic chunks with embeddings, retrieves only the top-K relevant chunks at query time (often blending cosine similarity with BM25 lexical matching and reranking), and passes that compact context to the LLM.',
    whenToUse: [
      'Grounding LLMs in private/fresh user data (e.g., CVs, codebases, docs) while minimizing prompt token consumption',
    ],
    whenNot: [
      'Tasks requiring global aggregation across an entire corpus without structured metadata queries',
    ],
    pitfalls: [
      {
        title: 'Naive fixed-character chunking that splits semantic units',
        detail:
          'Chunk by logical structure (e.g., résumé sections/experience entries or markdown headings) and deduplicate via content hashes.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Walk through designing a production Hybrid RAG pipeline: chunking, embedding, retrieval, reranking, and evaluation.',
        notes:
          'Cover structure-aware chunking, hash deduplication, vector + BM25 RRF fusion, and citation grounding.',
      },
    ],
    cheatSheet: [
      {
        term: 'Hybrid Retrieval',
        meaning: 'Combines dense vector cosine similarity with sparse BM25 keyword matching',
      },
      {
        term: 'Content-Hash Dedupe',
        meaning: 'Preserves existing embeddings when chunk text is unchanged across edits',
      },
    ],
    docsUrl: 'https://arxiv.org/abs/2005.11401',
    related: [
      { toId: 'llms', kind: 'depends_on' },
      { toId: 'vector-databases', kind: 'pairs_with' },
      { toId: 'openai', kind: 'pairs_with' },
    ],
  },
  {
    id: 'vector-databases',
    name: 'Vector Databases',
    kind: 'database',
    categoryIds: ['database', 'ai-ml', 'data'],
    aliases: ['pgvector', 'pinecone', 'qdrant', 'weaviate', 'milvus', 'vector db'],
    summary:
      'Storage engines indexing high-dimensional embeddings with HNSW/IVF graphs for sub-millisecond semantic similarity search.',
    description:
      'Vector databases (including PostgreSQL pgvector, Qdrant, Pinecone, and Milvus) store dense and sparse embeddings alongside metadata filters, executing Approximate Nearest Neighbor (ANN) searches using cosine, dot-product, or L2 distance.',
    whenToUse: [
      'Semantic search, RAG chunk retrieval, recommendation engines, and deduplication over text or multimodal embeddings',
    ],
    whenNot: [
      'Exact primary-key lookups or relational joins without a vector similarity component',
    ],
    pitfalls: [
      {
        title: 'Mixing embeddings from different models or dimensions in the same index',
        detail:
          'Track embedding_model and embedding_dimensions per row and re-index when switching embedding providers.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How does an HNSW (Hierarchical Navigable Small World) index trade memory for query latency and recall?',
        notes:
          'Explain multi-layer proximity graphs, ef_construction, ef_search, and metadata pre-filtering vs post-filtering.',
      },
    ],
    cheatSheet: [
      {
        term: 'Cosine Similarity',
        meaning: 'Measures angle between L2-normalized vectors (-1 to 1, invariant to magnitude)',
      },
      {
        term: 'HNSW',
        meaning:
          'Multi-layer graph index delivering logarithmic-time approximate nearest neighbor search',
      },
    ],
    docsUrl: 'https://github.com/pgvector/pgvector',
    related: [
      { toId: 'postgresql', kind: 'pairs_with' },
      { toId: 'rag', kind: 'pairs_with' },
      { toId: 'llms', kind: 'pairs_with' },
    ],
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    kind: 'platform',
    categoryIds: ['ai-ml'],
    aliases: ['transformers', 'huggingface transformers', 'hf hub'],
    summary:
      'Open-source ML ecosystem hosting model weights, tokenizers, datasets, and the Transformers/PEFT libraries.',
    description:
      'Hugging Face provides the standard Python libraries (transformers, tokenizers, datasets, accelerate, peft) and model hub for downloading, fine-tuning (LoRA/QLoRA), quantizing, and serving open-weights models.',
    whenToUse: [
      'Fine-tuning open-weights LLMs/encoders (BERT, Llama, Qwen, Mistral) or running local embeddings and classifiers',
    ],
    whenNot: ['Zero-infra teams that only need a managed frontier API endpoint'],
    pitfalls: [
      {
        title: 'Tokenizer/model mismatch or unpinned Hub revisions',
        detail:
          'Always pin model commit revisions in production and pair the exact AutoTokenizer with its checkpoint.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does LoRA (Low-Rank Adaptation) reduce GPU memory during fine-tuning?',
        notes:
          'Freezes base weights and trains low-rank decomposition matrices A and B on attention projections.',
      },
    ],
    cheatSheet: [
      {
        term: 'AutoModel / AutoTokenizer',
        meaning: 'Loads architecture-appropriate weights and BPE/WordPiece tokenizers',
      },
      {
        term: 'safetensors',
        meaning:
          'Zero-copy, pickle-free tensor serialization format preventing arbitrary code execution',
      },
    ],
    docsUrl: 'https://huggingface.co/docs',
    related: [
      { toId: 'pytorch', kind: 'depends_on' },
      { toId: 'nlp', kind: 'related' },
      { toId: 'llms', kind: 'related' },
    ],
  },
  {
    id: 'jest',
    name: 'Jest',
    lexiconName: 'Jest',
    kind: 'tool',
    categoryIds: ['testing', 'frontend', 'backend'],
    aliases: ['jestjs'],
    summary:
      'JavaScript and TypeScript testing framework with built-in assertions, mocking, snapshots, and parallel workers.',
    description:
      'Jest provides an all-in-one test runner, expect() assertion library, module/timer mocking, and code coverage reporting widely used across React, Node.js, and TypeScript codebases.',
    whenToUse: [
      'Unit and component testing in JavaScript/TypeScript repositories using Jest or React Testing Library',
    ],
    whenNot: [
      'Real browser cross-engine E2E flows (use Playwright) or Vite-native repos where Vitest is faster',
    ],
    pitfalls: [
      {
        title: 'Over-mocking implementation details and brittle large snapshots',
        detail:
          'Assert user-visible behavior and public contracts rather than internal private method calls.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do module mocks, fake timers, and jsdom differ from running tests in a real browser?',
        notes:
          'jsdom simulates DOM APIs in Node but lacks real layout, painting, and navigation behavior.',
      },
    ],
    cheatSheet: [
      {
        term: 'jest.spyOn',
        meaning:
          'Tracks calls to an object method while optionally preserving its real implementation',
      },
      {
        term: 'jest.useFakeTimers()',
        meaning: 'Replaces setTimeout/Date with deterministic controllable virtual clocks',
      },
    ],
    docsUrl: 'https://jestjs.io/docs/getting-started',
    related: [
      { toId: 'vitest', kind: 'alternative' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'react', kind: 'pairs_with' },
    ],
  },
  {
    id: 'vitest',
    name: 'Vitest',
    kind: 'tool',
    categoryIds: ['testing', 'frontend'],
    aliases: ['vitest runner'],
    summary:
      'Blazing-fast Vite-native unit test framework with ESM, TypeScript, and Jest-compatible APIs out of the box.',
    description:
      'Vitest shares Vite’s transformation pipeline and module graph to deliver instant HMR watch mode, native ESM/TypeScript support, worker-thread isolation, and drop-in vi.fn()/expect() compatibility.',
    whenToUse: ['Unit, integration, and component testing in modern TypeScript and Vite projects'],
    whenNot: ['Full multi-tab cross-browser end-to-end user journeys better served by Playwright'],
    pitfalls: [
      {
        title: 'Leaking global singleton state between tests when isolate is disabled',
        detail: 'Reset module caches or state stores in afterEach hooks.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Why is Vitest significantly faster than legacy Jest setups on TypeScript + ESM projects?',
        notes:
          'Reuses Vite’s esbuild/Rollup transform pipeline without duplicate Babel/ts-jest compilation.',
      },
    ],
    cheatSheet: [
      {
        term: 'vi.mock()',
        meaning: 'Hoisted module mock intercepting imports across the test file',
      },
      {
        term: 'vi.waitFor()',
        meaning: 'Polls an assertion until async state settles or timeout expires',
      },
    ],
    docsUrl: 'https://vitest.dev',
    related: [
      { toId: 'vite', kind: 'depends_on' },
      { toId: 'jest', kind: 'alternative' },
    ],
  },
  {
    id: 'cypress',
    name: 'Cypress',
    lexiconName: 'Cypress',
    kind: 'tool',
    categoryIds: ['testing', 'frontend'],
    aliases: ['cypress.io', 'cypress e2e'],
    summary:
      'Browser-based E2E and component testing runner with interactive time-travel DOM snapshots and network stubbing.',
    description:
      'Cypress executes tests directly inside the browser run loop alongside the application, providing automatic waiting, cy.intercept() network control, and visual step-by-step DOM inspection.',
    whenToUse: [
      'Interactive frontend E2E and component tests with rich visual debugging and network fixture stubbing',
    ],
    whenNot: [
      'Multi-tab, multi-origin, or WebKit/Safari matrix automation where Playwright is stronger',
    ],
    pitfalls: [
      {
        title: 'Using arbitrary cy.wait(5000) instead of aliased route/DOM assertions',
        detail:
          'Fixed sleeps cause slow, flaky CI runs; await explicit cy.wait("@apiCall") aliases.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do you eliminate flakiness in browser E2E tests?',
        notes:
          'Use stable data-testid selectors, deterministic network/DB seeding, and auto-retrying assertions.',
      },
    ],
    cheatSheet: [
      {
        term: 'cy.intercept()',
        meaning: 'Spies on or stubs HTTP requests matching a URL/method pattern',
      },
      {
        term: 'Automatic Retry',
        meaning: 'Re-evaluates DOM queries and assertions until timeout before failing',
      },
    ],
    docsUrl: 'https://docs.cypress.io',
    related: [
      { toId: 'playwright', kind: 'alternative' },
      { toId: 'javascript', kind: 'depends_on' },
    ],
  },
  {
    id: 'playwright',
    name: 'Playwright',
    lexiconName: 'Playwright',
    kind: 'tool',
    categoryIds: ['testing', 'frontend'],
    aliases: ['playwright test', '@playwright/test'],
    summary:
      'Cross-browser end-to-end testing and automation framework driving Chromium, WebKit, and Firefox over DevTools protocols.',
    description:
      'Playwright communicates out-of-process over browser debugging protocols to automate Chromium, Firefox, and WebKit with isolated BrowserContexts, auto-waiting locators, trace viewers, and multi-tab/multi-user support.',
    whenToUse: [
      'Production-grade E2E testing across Chromium/Firefox/WebKit, trace-based CI debugging, and authenticated browser flows',
    ],
    whenNot: [
      'Pure function unit tests that run in milliseconds in Vitest/Jest without browser startup',
    ],
    pitfalls: [
      {
        title: 'Fragile CSS/XPath selectors instead of role-based Locators',
        detail:
          'Prefer page.getByRole() and page.getByLabel() which verify accessibility and resist styling refactors.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do Playwright BrowserContexts and Trace Viewer speed up parallel E2E test suites?',
        notes:
          'BrowserContexts provide incognito-like isolation in milliseconds within a single browser instance.',
      },
    ],
    cheatSheet: [
      {
        term: 'BrowserContext',
        meaning: 'Lightweight isolated session (cookies/storage) inside a shared browser process',
      },
      { term: 'getByRole()', meaning: 'Resilient locator querying the browser Accessibility Tree' },
    ],
    docsUrl: 'https://playwright.dev/docs/intro',
    related: [
      { toId: 'cypress', kind: 'alternative' },
      { toId: 'selenium', kind: 'alternative' },
      { toId: 'typescript', kind: 'pairs_with' },
    ],
  },
  {
    id: 'selenium',
    name: 'Selenium',
    lexiconName: 'Selenium',
    kind: 'tool',
    categoryIds: ['testing'],
    aliases: ['selenium webdriver', 'webdriver'],
    summary:
      'W3C WebDriver standard browser automation suite supporting Java, Python, C#, Ruby, and JavaScript.',
    description:
      'Selenium WebDriver standardizes cross-browser automation via the W3C WebDriver protocol and Selenium Grid, enabling large polyglot QA suites across desktop and mobile browsers.',
    whenToUse: [
      'Enterprise QA suites written in Java, C#, or Python requiring W3C WebDriver and Selenium Grid compatibility',
    ],
    whenNot: [
      'Greenfield TypeScript web apps where Playwright offers built-in auto-waiting and trace recording',
    ],
    pitfalls: [
      {
        title: 'StaleElementReferenceException from unguarded DOM mutations',
        detail:
          'Use explicit WebDriverWait conditions and Page Object patterns that re-query dynamic elements.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'Explain the difference between Implicit Wait, Explicit Wait, and Fluent Wait in Selenium WebDriver.',
        notes:
          'Explicit waits target specific expected conditions per element rather than globally delaying lookups.',
      },
    ],
    cheatSheet: [
      {
        term: 'WebDriver Protocol',
        meaning: 'W3C HTTP JSON standard translating test commands into native browser actions',
      },
      {
        term: 'Page Object Model',
        meaning: 'Encapsulates page locators and actions behind reusable classes',
      },
    ],
    docsUrl: 'https://www.selenium.dev/documentation/',
    related: [
      { toId: 'playwright', kind: 'alternative' },
      { toId: 'java', kind: 'pairs_with' },
      { toId: 'python', kind: 'pairs_with' },
    ],
  },
  {
    id: 'pytest',
    name: 'Pytest',
    lexiconName: 'Pytest',
    kind: 'tool',
    categoryIds: ['testing', 'backend'],
    aliases: ['py.test'],
    summary:
      'Python’s flagship testing framework featuring composable dependency-injected fixtures and parameterized tests.',
    description:
      'Pytest simplifies Python testing with plain assert introspection, modular scoped fixtures (function/module/session), @pytest.mark.parametrize table tests, and rich plugins (pytest-asyncio, pytest-cov).',
    whenToUse: [
      'All unit, integration, and API testing across Python backends, data pipelines, and ML codebases',
    ],
    whenNot: ['Non-Python runtimes'],
    pitfalls: [
      {
        title: 'Implicit autouse fixture webs in deeply nested conftest.py files',
        detail:
          'Keep fixtures explicit and narrow their scope unless genuinely shared across an entire suite.',
      },
    ],
    interviewAngles: [
      {
        prompt:
          'How do Pytest yield fixtures manage setup/teardown lifecycles and database transaction rollbacks?',
        notes:
          'Code before yield runs setup; code after yield runs guaranteed teardown even when assertions fail.',
      },
    ],
    cheatSheet: [
      {
        term: '@pytest.fixture',
        meaning: 'Declarative dependency injection for test setup and teardown',
      },
      {
        term: '@pytest.mark.parametrize',
        meaning: 'Runs the same test function across a table of input/expected tuples',
      },
    ],
    docsUrl: 'https://docs.pytest.org',
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'fastapi', kind: 'pairs_with' },
    ],
  },
];
