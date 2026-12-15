import type { TechSkillDef } from '../types.js';

export const FRAMEWORKS_PART2: readonly TechSkillDef[] = [
  {
    id: 'spring',
    name: 'Spring',
    lexiconName: 'Spring',
    kind: 'framework',
    categoryIds: ['backend'],
    aliases: ['spring boot'],
    summary: 'The dominant Java framework for enterprise backend services.',
    description:
      'Spring (and Spring Boot) provides dependency injection, web MVC, data access, and production-ready defaults for building Java microservices and enterprise backends. Boot auto-configuration and starters make common stacks (web, JPA, security) fast to assemble.',
    whenToUse: [
      'Enterprise Java/Kotlin services that need DI, security, and mature operational defaults.',
      'Organizations standardized on the JVM with Spring ecosystem libraries.',
    ],
    whenNot: [
      'Tiny scripts or ultra-minimal services where Boot’s footprint and magic are unnecessary.',
    ],
    pitfalls: [
      {
        title: 'Annotation magic opacity',
        detail: 'Know what auto-config did — debugging "why is this bean missing" is a core skill.',
      },
      {
        title: 'Transactional boundaries',
        detail: 'Self-invocation skips proxies; understand `@Transactional` propagation.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain dependency injection and why constructor injection is preferred.',
        notes: 'Explicit deps, easier tests, immutable collaborators, fails fast on missing beans.',
      },
      {
        prompt: 'What does Spring Boot auto-configuration do?',
        notes: 'Conditional beans based on classpath and properties; starters pull curated deps.',
      },
    ],
    cheatSheet: [
      {
        term: 'IoC container',
        meaning: 'Creates and wires beans according to config/annotations.',
      },
      { term: 'starter', meaning: 'Dependency set that enables a feature with auto-config.' },
      { term: '@Transactional', meaning: 'Declarative transaction boundary via AOP proxy.' },
    ],
    reviewPoints: [
      {
        point: 'Dependency injection',
        detail: 'The IoC container wires beans; prefer constructor injection.',
      },
      {
        point: 'Bean scopes',
        detail: 'Singleton by default; understand prototype/request/session scopes.',
      },
      {
        point: 'Spring Boot',
        detail: 'Auto-configuration + actuators for fast, production-shaped services.',
      },
    ],
    related: [
      { toId: 'java', kind: 'depends_on' },
      { toId: 'kotlin', kind: 'pairs_with' },
      { toId: 'microservices', kind: 'related' },
      { toId: 'kafka', kind: 'pairs_with' },
    ],
    docsUrl: 'https://spring.io/projects/spring-boot',
    usageExamples: [
      {
        title: 'RestController',
        lang: 'java',
        code: '@RestController\n@RequestMapping("/api/health")\nclass HealthController {\n  @GetMapping\n  Map<String, Boolean> health() {\n    return Map.of("ok", true);\n  }\n}',
      },
    ],
    icon: 'Sprout',
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    lexiconName: 'FastAPI',
    kind: 'framework',
    categoryIds: ['backend', 'api'],
    summary: 'Modern Python API framework with type hints, async support, and OpenAPI built in.',
    description:
      'FastAPI uses Python type hints for validation (Pydantic) and generates OpenAPI docs automatically. It supports async endpoints on ASGI (uvicorn) and is popular for ML model serving and JSON APIs. Dependency injection keeps shared resources clean.',
    whenToUse: [
      'Python JSON APIs and ML inference services that want async + automatic OpenAPI.',
      'Teams that already type-hint Python and want validation without a heavyweight framework.',
    ],
    whenNot: ['Full CMS/admin HTML apps where Django’s batteries are a better fit.'],
    pitfalls: [
      {
        title: 'Blocking calls in async routes',
        detail:
          'Sync ORM/CPU work blocks the event loop — use threadpools or sync routes deliberately.',
      },
      {
        title: 'Over-nested Pydantic models',
        detail: 'Keep schemas clear; validate at boundaries, not every internal layer.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How do type hints drive validation and docs in FastAPI?',
        notes: 'Pydantic models parse/validate; OpenAPI schema is generated from those types.',
      },
      {
        prompt: 'ASGI vs WSGI — why does FastAPI care?',
        notes: 'ASGI enables async concurrency; uvicorn/hypercorn are common servers.',
      },
    ],
    cheatSheet: [
      {
        term: 'Pydantic',
        meaning: 'Data validation/parsing library used for request/response models.',
      },
      { term: 'dependency', meaning: '`Depends()` injects shared resources per request.' },
      { term: 'ASGI', meaning: 'Async Python server protocol FastAPI runs on.' },
    ],
    reviewPoints: [
      {
        point: 'Type-driven APIs',
        detail: 'Annotations power validation, serialization, and OpenAPI.',
      },
      {
        point: 'Async endpoints',
        detail: 'Great for I/O-bound services; avoid blocking the loop.',
      },
      {
        point: 'Dependency injection',
        detail: 'Reusable auth/db session wiring via `Depends`.',
      },
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'flask', kind: 'alternative' },
      { toId: 'django', kind: 'alternative' },
      { toId: 'rest', kind: 'pairs_with' },
      { toId: 'machine-learning', kind: 'pairs_with' },
    ],
    docsUrl: 'https://fastapi.tiangolo.com/',
    usageExamples: [
      {
        title: 'Typed endpoint',
        lang: 'python',
        code: 'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/items/{item_id}")\ndef read_item(item_id: int, q: str | None = None):\n    return {"item_id": item_id, "q": q}',
      },
    ],
    icon: 'Server',
  },
  {
    id: 'flask',
    name: 'Flask',
    lexiconName: 'Flask',
    kind: 'framework',
    categoryIds: ['backend'],
    summary: 'Minimal Python WSGI microframework for APIs and small web apps.',
    description:
      'Flask gives you routing, requests, and Jinja templates with a small core — extensions add ORM, auth, and more. It is ideal when you want explicit control instead of Django’s batteries. Many legacy and teaching APIs still start here.',
    whenToUse: [
      'Small Python services and prototypes that should stay explicit and lightweight.',
      'Apps that need custom architecture without a full batteries-included framework.',
    ],
    whenNot: ['Large products that would reinvent admin/auth/migrations Django already provides.'],
    pitfalls: [
      {
        title: 'App/factory confusion',
        detail: 'Use an application factory + blueprints so tests and multiple configs stay clean.',
      },
      {
        title: 'Extension sprawl',
        detail: 'Flask is minimal until you bolt on ten extensions — document the stack.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Application factory pattern — why use it?',
        notes: 'Creates app instances per config/tests; avoids circular imports with blueprints.',
      },
      {
        prompt: 'Flask vs FastAPI for a new JSON API?',
        notes: 'FastAPI for async + OpenAPI/types; Flask for simple WSGI and existing ecosystems.',
      },
    ],
    cheatSheet: [
      { term: 'blueprint', meaning: 'Modular route grouping registered on the app.' },
      { term: 'WSGI', meaning: 'Sync Python web server interface Flask traditionally uses.' },
      { term: 'Jinja', meaning: 'Template engine commonly paired with Flask HTML views.' },
    ],
    reviewPoints: [
      {
        point: 'Microframework',
        detail: 'Small core; you choose ORM, auth, and structure.',
      },
      {
        point: 'Blueprints',
        detail: 'Split routes into modules for larger apps.',
      },
      {
        point: 'Explicit > magic',
        detail: 'Less auto-wiring than Django/FastAPI — clarity for small services.',
      },
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'fastapi', kind: 'alternative' },
      { toId: 'django', kind: 'alternative' },
      { toId: 'rest', kind: 'pairs_with' },
    ],
    docsUrl: 'https://flask.palletsprojects.com/',
    usageExamples: [
      {
        title: 'Minimal app',
        lang: 'python',
        code: 'from flask import Flask, jsonify\n\napp = Flask(__name__)\n\n@app.get("/health")\ndef health():\n    return jsonify(ok=True)',
      },
    ],
    icon: 'Server',
  },
  {
    id: 'express',
    name: 'Express',
    lexiconName: 'Express',
    kind: 'framework',
    categoryIds: ['backend'],
    aliases: ['expressjs', 'express.js'],
    summary: 'Minimal Node.js web framework — the long-time default for HTTP APIs.',
    description:
      'Express is a thin routing and middleware layer over Node’s HTTP stack. Middleware chains handle auth, parsing, and errors. It remains the lingua franca of Node tutorials and many production APIs, even as Nest/Fastify grow.',
    whenToUse: [
      'Simple Node HTTP APIs and gateways where middleware flexibility matters.',
      'Teams that want a minimal core and will assemble their own structure.',
    ],
    whenNot: ['Large typed codebases that benefit from Nest’s module/DI structure out of the box.'],
    pitfalls: [
      {
        title: 'Middleware order bugs',
        detail:
          'Order defines behavior — auth, parsers, and error handlers must be sequenced correctly.',
      },
      {
        title: 'Forgotten `next(err)`',
        detail: 'Async errors need careful handling or requests hang / crash.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Express middleware work?',
        notes: 'Functions `(req,res,next)` form a pipeline; error middleware has four args.',
      },
      {
        prompt: 'Express vs NestJS — when upgrade?',
        notes: 'Nest when you need structure/DI/testing conventions at scale.',
      },
    ],
    cheatSheet: [
      {
        term: 'middleware',
        meaning: 'Request pipeline function that can end the response or call next.',
      },
      { term: 'router', meaning: 'Mountable group of routes under a path prefix.' },
      { term: 'error handler', meaning: 'Four-arg middleware that centralizes failure responses.' },
    ],
    reviewPoints: [
      {
        point: 'Middleware pipeline',
        detail: 'Compose cross-cutting concerns without a heavy framework.',
      },
      {
        point: 'Unopinionated structure',
        detail: 'You choose folders, validation, and DI — freedom with responsibility.',
      },
      {
        point: 'Ecosystem glue',
        detail: 'Vast middleware for sessions, CORS, logging, and body parsing.',
      },
    ],
    related: [
      { toId: 'nodejs', kind: 'depends_on' },
      { toId: 'javascript', kind: 'depends_on' },
      { toId: 'nestjs', kind: 'alternative' },
      { toId: 'rest', kind: 'pairs_with' },
    ],
    docsUrl: 'https://expressjs.com/',
    usageExamples: [
      {
        title: 'JSON route',
        lang: 'javascript',
        code: 'import express from "express";\n\nconst app = express();\napp.get("/health", (_req, res) => res.json({ ok: true }));\napp.listen(3000);',
      },
    ],
    icon: 'Server',
  },
  {
    id: 'nestjs',
    name: 'NestJS',
    lexiconName: 'NestJS',
    kind: 'framework',
    categoryIds: ['backend'],
    aliases: ['nest'],
    summary:
      'Opinionated TypeScript Node framework with modules, DI, and Angular-inspired structure.',
    description:
      'NestJS brings modules, providers, and dependency injection to Node — familiar to Angular developers. It sits on Express or Fastify and supports REST, GraphQL, microservices, and websockets with decorators. Strong for large TypeScript backends that need structure.',
    whenToUse: [
      'Large TypeScript Node services that want modules, DI, and testable providers.',
      'Teams building GraphQL/microservices on Node with consistent patterns.',
    ],
    whenNot: ['Tiny scripts or single-file APIs where Express alone is clearer.'],
    pitfalls: [
      {
        title: 'Over-nesting modules',
        detail: 'Keep module boundaries aligned with domains — avoid a junk-drawer shared module.',
      },
      {
        title: 'Decorator opacity',
        detail: 'Know what guards/interceptors/pipes run in the request lifecycle.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Nest’s DI container differ from plain Express?',
        notes: 'Providers are constructed/injected; modules encapsulate exports/imports.',
      },
      {
        prompt: 'Guards vs interceptors vs pipes — responsibilities?',
        notes:
          'Guards authorize; pipes transform/validate; interceptors wrap before/after handlers.',
      },
    ],
    cheatSheet: [
      { term: 'module', meaning: 'Unit that groups controllers and providers.' },
      { term: 'provider', meaning: 'Injectable service registered in a module.' },
      { term: 'guard', meaning: 'Authorization/activation check before a route handler.' },
    ],
    reviewPoints: [
      {
        point: 'Modular architecture',
        detail: 'Feature modules export providers and keep boundaries explicit.',
      },
      {
        point: 'DI-first',
        detail: 'Constructor injection makes unit testing straightforward.',
      },
      {
        point: 'Transport flexibility',
        detail: 'Same structure for HTTP, GraphQL, and microservice transports.',
      },
    ],
    related: [
      { toId: 'nodejs', kind: 'depends_on' },
      { toId: 'typescript', kind: 'depends_on' },
      { toId: 'express', kind: 'related' },
      { toId: 'graphql', kind: 'pairs_with' },
      { toId: 'microservices', kind: 'related' },
    ],
    docsUrl: 'https://docs.nestjs.com/',
    usageExamples: [
      {
        title: 'Controller',
        lang: 'typescript',
        code: '@Controller("health")\nexport class HealthController {\n  @Get()\n  check() {\n    return { ok: true };\n  }\n}',
      },
    ],
    icon: 'Server',
  },
  {
    id: 'vite',
    name: 'Vite',
    lexiconName: 'Vite',
    kind: 'framework',
    categoryIds: ['frontend', 'devops'],
    aliases: ['vitejs'],
    summary:
      'Next-generation frontend build tool with instant dev server and Rollup production builds.',
    description:
      'Vite serves source via native ES modules in development for near-instant startup and HMR, then bundles with Rollup for production. It is the default tooling for Vue and common for React/Svelte apps. Plugin APIs extend framework support and asset handling.',
    whenToUse: [
      'Modern SPA/tooling setups that want fast HMR and simple config.',
      'Library and app builds in the JS ecosystem replacing slower webpack-era DX.',
    ],
    whenNot: [
      'Legacy webpack-only enterprise plugins that have not been ported — migration cost may dominate.',
    ],
    pitfalls: [
      {
        title: 'Dev/prod mismatch',
        detail: 'ESM in dev vs bundled prod can hide issues — test production builds.',
      },
      {
        title: 'Deep Node polyfills',
        detail:
          'Browser builds should not casually polyfill Node builtins — fix the dependency instead.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Why is Vite’s dev server faster than older bundler-centric setups?',
        notes: 'Native ESM + prebundled deps (esbuild) avoid bundling the whole app on each start.',
      },
      {
        prompt: 'What role does Rollup play in Vite?',
        notes: 'Production builds use Rollup for tree-shaking and optimized output.',
      },
    ],
    cheatSheet: [
      { term: 'HMR', meaning: 'Hot module replacement updates modules without full reload.' },
      { term: 'prebundling', meaning: 'esbuild converts deps to ESM for fast cold starts.' },
      { term: 'plugin', meaning: 'Hook into transform/resolve/build lifecycle.' },
    ],
    reviewPoints: [
      {
        point: 'Native ESM dev',
        detail: 'Dev server avoids bundling your whole app up front.',
      },
      {
        point: 'Rollup production',
        detail: 'Optimized bundles with tree-shaking for release.',
      },
      {
        point: 'Framework agnostic',
        detail: 'Official templates/plugins for React, Vue, Svelte, and more.',
      },
    ],
    related: [
      { toId: 'react', kind: 'pairs_with' },
      { toId: 'vue', kind: 'pairs_with' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'nodejs', kind: 'depends_on' },
    ],
    docsUrl: 'https://vite.dev/guide/',
    usageExamples: [
      {
        title: 'npm scripts',
        lang: 'json',
        code: '{\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview"\n  }\n}',
      },
    ],
    icon: 'Zap',
  },
  {
    id: 'flutter',
    name: 'Flutter',
    lexiconName: 'Flutter',
    kind: 'framework',
    categoryIds: ['mobile', 'frontend'],
    summary: 'UI toolkit for building natively compiled apps from one Dart codebase.',
    description:
      'Flutter renders with its own engine (Skia/Impeller) so UI looks consistent across iOS, Android, web, and desktop. Everything is a widget; state management patterns (Provider, Riverpod, Bloc) structure larger apps. Hot reload keeps UI iteration fast.',
    whenToUse: [
      'Cross-platform mobile (and often desktop/web) apps with custom UI from one team.',
      'Products that want pixel-consistent design rather than purely native look-and-feel.',
    ],
    whenNot: [
      'Apps that must be 100% platform-native UI/UX with deep OS integrations per platform.',
    ],
    pitfalls: [
      {
        title: 'Rebuild storms',
        detail: 'Rebuild only what must change — hoist state and use const widgets where possible.',
      },
      {
        title: 'Plugin gaps',
        detail: 'Some native APIs need platform channels or community plugins — verify early.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does Flutter’s rendering pipeline differ from React Native’s?',
        notes: 'Flutter draws with its engine; RN typically bridges to native UI widgets.',
      },
      {
        prompt: 'StatelessWidget vs StatefulWidget — when use each?',
        notes: 'Local mutable state needs StatefulWidget (or an external state solution).',
      },
    ],
    cheatSheet: [
      { term: 'widget', meaning: 'Immutable UI description; composition is the primary pattern.' },
      {
        term: 'BuildContext',
        meaning: 'Handle to location in the element tree for theme/inherited lookups.',
      },
      {
        term: 'platform channel',
        meaning: 'Bridge to native iOS/Android code when plugins do not suffice.',
      },
    ],
    reviewPoints: [
      {
        point: 'Everything is a widget',
        detail: 'Compose UI from small widgets; prefer composition over deep inheritance.',
      },
      {
        point: 'Hot reload',
        detail: 'Inject updated source into the running VM for fast UI iteration.',
      },
      {
        point: 'Single codebase',
        detail: 'Mobile/web/desktop targets share Dart UI code with platform adapters.',
      },
    ],
    related: [
      { toId: 'dart', kind: 'depends_on' },
      { toId: 'react-native', kind: 'alternative' },
      { toId: 'swift', kind: 'alternative' },
      { toId: 'kotlin', kind: 'alternative' },
    ],
    docsUrl: 'https://docs.flutter.dev/',
    usageExamples: [
      {
        title: 'Minimal widget',
        lang: 'dart',
        code: 'class Hello extends StatelessWidget {\n  const Hello({super.key});\n  @override\n  Widget build(BuildContext context) => const Text("Hello");\n}',
      },
    ],
    icon: 'Smartphone',
  },
  {
    id: 'react-native',
    name: 'React Native',
    lexiconName: 'React Native',
    kind: 'framework',
    categoryIds: ['mobile', 'frontend'],
    aliases: ['rn'],
    summary: 'Build mobile apps with React — native widgets driven by JavaScript/TypeScript.',
    description:
      'React Native lets you write React components that render to native UI primitives on iOS and Android. The New Architecture (JSI/Fabric/TurboModules) improves performance vs the older bridge. You share a lot of code with React web, but navigation, gestures, and native modules are mobile-specific.',
    whenToUse: [
      'Teams with strong React skills shipping iOS + Android with high code reuse.',
      'Products that already have a React web app and want shared UI logic/patterns.',
    ],
    whenNot: [
      'Graphics-heavy or highly platform-specific apps better done in Swift/Kotlin or Flutter.',
    ],
    pitfalls: [
      {
        title: 'Bridge/native module bottlenecks',
        detail: 'Chatty crossing into native code hurts FPS — batch and profile.',
      },
      {
        title: 'Assuming web React APIs',
        detail: 'No DOM; styling and navigation differ — do not copy-paste web components blindly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'How does React Native render UI differently from React DOM?',
        notes: 'Host components map to native views, not HTML; Yoga handles layout.',
      },
      {
        prompt: 'What problems does the New Architecture aim to solve?',
        notes:
          'Less async bridge overhead; synchronous access via JSI; better concurrent rendering.',
      },
    ],
    cheatSheet: [
      { term: 'host component', meaning: '`View`/`Text` map to native UI primitives.' },
      { term: 'bridge / JSI', meaning: 'JS↔native communication layers (legacy vs new).' },
      {
        term: 'Expo',
        meaning: 'Common toolchain that simplifies RN workflows and native modules.',
      },
    ],
    reviewPoints: [
      {
        point: 'React mental model',
        detail: 'Components, hooks, and state — applied to native views.',
      },
      {
        point: 'Platform APIs',
        detail: 'Permissions, navigation, and device features need mobile-specific libraries.',
      },
      {
        point: 'Performance profiling',
        detail: 'Use RN/Flipper/platform tools; watch JS thread vs UI thread work.',
      },
    ],
    related: [
      { toId: 'react', kind: 'depends_on' },
      { toId: 'typescript', kind: 'pairs_with' },
      { toId: 'flutter', kind: 'alternative' },
      { toId: 'javascript', kind: 'depends_on' },
    ],
    docsUrl: 'https://reactnative.dev/docs/getting-started',
    usageExamples: [
      {
        title: 'Core components',
        lang: 'tsx',
        code: 'import { Text, View } from "react-native";\n\nexport function Hello() {\n  return (\n    <View>\n      <Text>Hello</Text>\n    </View>\n  );\n}',
      },
    ],
    icon: 'Smartphone',
  },
  {
    id: 'pytorch',
    name: 'PyTorch',
    lexiconName: 'PyTorch',
    kind: 'framework',
    categoryIds: ['ai-ml'],
    summary: 'The dominant deep-learning framework in research and increasingly in production.',
    description:
      'PyTorch provides tensor compute with strong GPU acceleration and a define-by-run autograd system that feels like ordinary Python. The ecosystem covers training (Lightning), export (TorchScript/ONNX), and deployment (torchserve, torch.compile). It is the default for most new research code.',
    whenToUse: [
      'Training and researching neural nets with flexible, Pythonic debugging.',
      'Production ML that already standardizes on the PyTorch export/serving stack.',
    ],
    whenNot: [
      'Teams locked into TensorFlow/TFX pipelines or edge runtimes that require TF-only tooling.',
    ],
    pitfalls: [
      {
        title: 'Silent device mismatches',
        detail: 'Tensors on CPU vs CUDA must align — `.to(device)` consistently.',
      },
      {
        title: 'Train/eval mode bugs',
        detail:
          'Forget `model.eval()` / `torch.no_grad()` and dropout/BN behave wrong at inference.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'What does autograd compute and how do you use it in a training step?',
        notes: 'Reverse-mode AD; zero grads, forward, loss.backward(), optimizer.step().',
      },
      {
        prompt: 'Eager mode vs compiled graphs — tradeoffs?',
        notes: 'Eager for debug; compile/export for speed and deployment constraints.',
      },
    ],
    cheatSheet: [
      { term: 'tensor', meaning: 'N-dimensional array with device + dtype, core data structure.' },
      { term: 'autograd', meaning: 'Automatic differentiation for gradient-based training.' },
      { term: 'DataLoader', meaning: 'Iterable mini-batches with optional multiprocessing.' },
    ],
    reviewPoints: [
      {
        point: 'Tensors & devices',
        detail: 'Keep model and batch on the same device; profile GPU utilization.',
      },
      {
        point: 'Training loop',
        detail: 'forward → loss → backward → optimizer step; toggle train/eval correctly.',
      },
      {
        point: 'Ecosystem',
        detail: 'Hugging Face, Lightning, and torchvision cover common workflows.',
      },
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'tensorflow', kind: 'alternative' },
      { toId: 'machine-learning', kind: 'related' },
      { toId: 'computer-vision', kind: 'pairs_with' },
      { toId: 'nlp', kind: 'pairs_with' },
    ],
    docsUrl: 'https://pytorch.org/docs/stable/index.html',
    usageExamples: [
      {
        title: 'Tensor + autograd',
        lang: 'python',
        code: 'import torch\n\nx = torch.tensor([2.0], requires_grad=True)\ny = x * x + 3 * x\ny.backward()\nprint(x.grad)  # tensor([7.])',
      },
    ],
    icon: 'Flame',
  },
  {
    id: 'tensorflow',
    name: 'TensorFlow',
    lexiconName: 'TensorFlow',
    kind: 'framework',
    categoryIds: ['ai-ml'],
    summary: "Google's end-to-end deep-learning framework.",
    description:
      'TensorFlow covers training to deployment with Keras as the high-level API, plus TF Serving, TF Lite, and TF.js for production targets. It remains common in industry pipelines and edge/mobile inference. Modern TF is eager-first with optional graph compilation via tf.function.',
    whenToUse: [
      'Production ML stacks already invested in TF Serving, TFX, or TF Lite.',
      'Multi-platform deployment (mobile/web/server) under one Google-centric toolchain.',
    ],
    whenNot: ['Greenfield research where PyTorch ecosystem velocity is the deciding factor.'],
    pitfalls: [
      {
        title: 'Graph/eager confusion',
        detail: '`tf.function` tracing surprises (Python side effects run only at trace time).',
      },
      {
        title: 'Version/API churn',
        detail:
          'TF1 vs TF2 mental models still appear in older codebases — check which you are in.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Keras vs raw TensorFlow — how do teams usually structure models?',
        notes: 'Keras layers/models for most work; lower-level TF for custom training loops.',
      },
      {
        prompt: 'How would you deploy a TF model to mobile?',
        notes: 'Convert to TF Lite, quantize, and validate accuracy vs latency on device.',
      },
    ],
    cheatSheet: [
      { term: 'Keras', meaning: 'High-level neural network API bundled with TensorFlow.' },
      { term: 'tf.function', meaning: 'Traces Python into a graph for speed/export.' },
      { term: 'TF Lite', meaning: 'Runtime for on-device inference with smaller models.' },
    ],
    reviewPoints: [
      {
        point: 'Keras API',
        detail: 'Sequential/Functional/Subclassing models cover most architectures.',
      },
      {
        point: 'Deployment targets',
        detail: 'Serving, Lite, and JS extend beyond Python training boxes.',
      },
      {
        point: 'tf.data',
        detail: 'Input pipelines that prefetch and parallelize data loading.',
      },
    ],
    related: [
      { toId: 'python', kind: 'depends_on' },
      { toId: 'pytorch', kind: 'alternative' },
      { toId: 'machine-learning', kind: 'related' },
      { toId: 'computer-vision', kind: 'pairs_with' },
    ],
    docsUrl: 'https://www.tensorflow.org/learn',
    usageExamples: [
      {
        title: 'Keras sequential sketch',
        lang: 'python',
        code: 'import tensorflow as tf\n\nmodel = tf.keras.Sequential([\n    tf.keras.layers.Dense(128, activation="relu"),\n    tf.keras.layers.Dense(10),\n])\nmodel.compile(optimizer="adam", loss=tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True))',
      },
    ],
    icon: 'BrainCircuit',
  },
];
