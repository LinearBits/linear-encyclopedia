export const TOOL_INTERVIEW_DRILLS: Record<string, readonly [string, string]> = {
  html: [
    'Why prefer a native button over a clickable div for an action?',
    'A button provides keyboard interaction, focus behavior, and semantics that custom elements would need to recreate. Give it an accessible name and an explicit type when used inside a form. Semantic markup still needs correct labels and testing. Follow-up: how does a link’s purpose differ from a button’s?',
  ],
  css: [
    'A layout looks correct on desktop but overflows on a narrow screen. How would you debug it?',
    'Inspect intrinsic sizes, fixed widths, flex or grid minimums, long content, and overflow constraints. Test real content, text zoom, and keyboard focus rather than hiding overflow blindly. Use responsive layout rules that express the intended constraints. Follow-up: why can min-width: 0 matter for a flex child?',
  ],
  redux: [
    'Why store normalized entities instead of deeply nested copies of the same record?',
    'One canonical entity per ID reduces inconsistent updates and makes relationships explicit. Derive views with selectors, keep state updates immutable, and distinguish server cache from local UI state. Memoization helps only with appropriate stable inputs. Follow-up: when is a local component state simpler than global state?',
  ],
  webpack: [
    'A small source change invalidates every browser bundle. What would you inspect?',
    'Inspect chunk boundaries, runtime metadata, module identifiers, and content hashing. Separate stable vendor code only where it helps actual caching and loading behavior. Analyze the production bundle before changing split settings. Follow-up: how would you balance too many requests against one oversized initial bundle?',
  ],
  electron: [
    'Why should a renderer displaying remote content not receive unrestricted Node access?',
    'Renderer compromise could become filesystem or process access. Keep a narrow, validated IPC interface, isolate contexts, and restrict navigation and exposed capabilities. Treat messages as untrusted even when they come from your UI. Follow-up: how would you authorize a file operation in the main process?',
  ],
  laravel: [
    'An application checks uniqueness before inserting, yet duplicates appear. What is missing?',
    'Concurrent requests can pass the same application validation. Enforce the invariant with a database unique constraint and handle conflicts cleanly. Use transactions for related writes and keep queued side effects consistent with commit. Follow-up: how would you make a retried job safe after partial completion?',
  ],
  android: [
    'A screen reload loses user input after the operating system recreates it. Where should that state live?',
    'Separate transient view state, lifecycle-scoped state, saved restoration state, and durable storage. A ViewModel survives some configuration changes but is not permanent storage and does not alone survive process death. Restore only the necessary data and avoid leaking an Activity. Follow-up: what should happen after the account changes?',
  ],
  ios: [
    'A network request finishes after the user leaves a screen. How do you avoid updating stale UI?',
    'Tie task ownership and cancellation to the screen or model lifecycle, verify the response still belongs to the active request, and perform UI updates on the appropriate actor. Cancellation is cooperative and does not guarantee a remote operation was undone. Follow-up: how would you preserve useful work without retaining a dismissed screen?',
  ],
  jest: [
    'A test passes alone but fails when run with the suite. What shared state would you inspect?',
    'Look for mocks, timers, modules, globals, storage, or external fixtures that are not reset between tests. Await asynchronous work and isolate ownership rather than adding delays. Fake timers require deliberate advancement and cleanup. Follow-up: how would you verify an error path without mocking away the behavior being tested?',
  ],
  vitest: [
    'Why can over-mocking make a fast test suite miss real regressions?',
    'Mocks can replace the very contracts that fail in production. Keep pure logic tests focused, mock external boundaries deliberately, and add a small integration test for critical wiring. Await updates and restore shared test state. Follow-up: what browser behavior cannot be proven by a DOM emulator alone?',
  ],
  cypress: [
    'A browser test uses fixed sleeps and still flakes. What should it wait for instead?',
    'Wait for observable application state or a specific network operation and use stable, user-relevant selectors. Keep test data isolated and understand command queuing and retry behavior. A longer sleep can hide a race without proving readiness. Follow-up: how would you test a failure response deterministically?',
  ],
  playwright: [
    'Why use role-based locators and isolated browser contexts for end-to-end tests?',
    'Role-based locators exercise accessible semantics, while separate contexts prevent cookies and storage from leaking between tests. Use auto-waiting assertions for observable states and preserve traces on failure. Avoid relying on test order. Follow-up: how would you test two users without accidentally sharing authentication?',
  ],
  selenium: [
    'A Selenium test intermittently clicks an element before it is usable. How would you stabilize it?',
    'Use an explicit wait for the relevant state, reacquire elements after rerendering, and inspect overlays or navigation instead of relying on arbitrary sleeps. Keep locators meaningful and test data controlled. Follow-up: what causes a stale-element reference, and why is retrying the same reference insufficient?',
  ],
  pytest: [
    'How should fixture scope reflect test isolation?',
    'Use the narrowest scope that preserves useful performance and reset mutable resources explicitly. Fixtures should establish and tear down owned state even when a test fails. Parameterize behavior cases rather than copying tests. Follow-up: when could a session-scoped database fixture leak state between tests?',
  ],
  prisma: [
    'Why can a typed ORM query still violate a business invariant under concurrency?',
    'Generated types check query shape, not concurrent business behavior. Use database constraints and suitable transaction boundaries, handle conflicts and retries, and inspect generated queries for performance. Plan schema migrations for existing data. Follow-up: how would you roll out a new required field without breaking older application instances?',
  ],
  trpc: [
    'Does end-to-end TypeScript inference eliminate runtime input validation?',
    'No. Network requests can come from old clients or arbitrary callers, so validate inputs and enforce authentication and authorization on the server. Type inference improves developer feedback but is erased at runtime. Keep error contracts stable. Follow-up: how would independently deployed clients handle a changed procedure?',
  ],
  zod: [
    'What does parsing external data with a schema guarantee, and what does it not guarantee?',
    'Parsing checks the declared schema and returns validated output or a failure; transformations may change that output. It does not prove authorization, database uniqueness, or every business rule. Validate at trust boundaries and report safe errors. Follow-up: how would you handle optional, nullable, and missing values differently?',
  ],
  salesforce: [
    'An automation works for one record but fails for a bulk import. What would you inspect?',
    'Look for queries or writes inside loops, transaction governor limits, recursion, and inconsistent partial-failure handling. Design bulk operations over collections and test realistic batch sizes with sharing and field-access requirements. Follow-up: when would asynchronous processing help, and which limits or consistency expectations remain?',
  ],
  jira: [
    'How would you make a Jira workflow reflect delivery rather than simply moving tickets?',
    'Define clear state meanings, ownership, acceptance criteria, and completion evidence with the team. Keep transitions simple enough to use consistently and measure flow and blocked work. Ticket counts are not a direct measure of engineering value. Follow-up: how would you distinguish work waiting for review from work actively being implemented?',
  ],
  figma: [
    'What information must a design handoff include beyond a polished happy-path screen?',
    'Specify interaction states, loading and error behavior, responsive constraints, content extremes, focus order, and accessible semantics. Use shared components and tokens where they express real consistency. Validate the implemented behavior with the designer. Follow-up: how would the design adapt to long translations or increased text size?',
  ],
};
