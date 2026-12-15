import type { SkillEnrichmentPatch } from './types.js';

export const EXPANDED_PART2_ENRICHMENTS_PART2: Readonly<Record<string, SkillEnrichmentPatch>> = {
  pytest: {
    aliasesExtra: ['pytest fixtures', 'parametrize', 'conftest'],
    whenToUseExtra: [
      'Testing any Python service, ML pipeline, FastAPI backend, or CLI tool with composable fixtures and parameterized tables.',
      'Enforcing isolated temporary filesystems (`tmp_path`), clock stubs, and async HTTP integration tests (`httpx.AsyncClient`).',
    ],
    whenNotExtra: [
      'Cross-browser UI/CSS interaction tests where Playwright shines (though Playwright also provides a Python binding).',
      'Sharing mutable session-scoped state fixtures without resetting rows or caches between tests.',
    ],
    pitfallsExtra: [
      {
        title: 'Using `unittest.mock.patch` string paths that rot silently',
        detail: 'Patching dotted string module paths without `autospec=True` lets renamed signatures pass mocked calls without failing. Fix: Pass `autospec=True` or use `monkeypatch.setattr(module_obj, "attr", fake)` with explicit protocol objects.',
      },
      {
        title: 'Async tests hanging or silently skipping without `pytest-asyncio`',
        detail: 'Defining `async def test_...` without `asyncio_mode = "auto"` or `@pytest.mark.asyncio` warns and skips execution. Fix: Configure `asyncio_mode = "auto"` in `pyproject.toml` and keep an `anyio`/`asyncio` event loop fixture explicitly tested.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Readable `@pytest.mark.parametrize` case IDs',
        detail: 'Add `ids=` or descriptive tuple names so failing CI output prints `"empty_payload"` instead of `"case3"`.',
      },
      {
        point: 'Deterministic transactional rollback or isolated DB schemas',
        detail: 'Check that integration fixtures either roll back transactions or truncate cleanly between tests.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Parametrize', meaning: '`@pytest.mark.parametrize("input,want", [...], ids=["zero", "max"])`' },
      { term: 'Exceptions', meaning: '`with pytest.raises(ValueError, match="negative"): fn(-1)`' },
      { term: 'Monkeypatch', meaning: '`monkeypatch.setenv("API_KEY", "test")` auto-reverts per test' },
      { term: 'Targeted Run', meaning: '`pytest -k expr -x --tb=short` fails fast on first error' },
    ],
    usageExamplesExtra: [
      {
        title: 'Table-driven parametrize test with exception matching and tmp_path',
        lang: 'python',
        code: `from pathlib import Path
import pytest

@pytest.mark.parametrize(
    ("raw", "expected"),
    [("  hello ", "hello"), ("A\\nB", "a b")],
    ids=["strips_whitespace", "folds_newlines_and_case"],
)
def test_normalize_slug_text(raw: str, expected: str, tmp_path: Path) -> None:
    target = tmp_path / "input.txt"
    target.write_text(raw, encoding="utf-8")
    assert normalize_file(target) == expected

def test_normalize_rejects_empty_file(tmp_path: Path) -> None:
    empty = tmp_path / "empty.txt"
    empty.write_text("", encoding="utf-8")
    with pytest.raises(ValueError, match="empty input"):
        normalize_file(empty)`,
        note: '`tmp_path` gives every test a fresh temporary directory without manual cleanup.',
      },
      {
        title: 'Isolated FastAPI async fixture with dependency override cleanup',
        lang: 'python',
        code: `import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app, get_repo

@pytest.fixture
async def client(fake_repo):
    app.dependency_overrides[get_repo] = lambda: fake_repo
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()`,
        note: 'Clearing `app.dependency_overrides` after `yield` stops leaked overrides from breaking subsequent tests.',
      },
    ],
    productionChecklist: [
      'Enable `--strict-markers` and `--strict-config` in `pyproject.toml` so typos fail fast.',
      'Mark slow/integration suites with explicit markers (`@pytest.mark.integration`) so local unit runs stay sub-second.',
      'Isolate database and temp-directory fixtures per test (`tmp_path`, clean transaction rollback) to permit `pytest-xdist -n auto`.',
    ],
    relatedExtra: [
      { toId: 'playwright', kind: 'pairs_with' },
    ],
    icon: 'CheckCircle2',
  },
  prisma: {
    aliasesExtra: ['Prisma ORM', 'Prisma Client', 'Prisma Migrate'],
    whenToUseExtra: [
      'Rapidly iterating on CRUD/OLTP TypeScript applications where generated types and declarative `schema.prisma` migrations prevent schema drift.',
      'Needing readable nested relation queries and `$transaction` support across PostgreSQL or SQLite.',
    ],
    whenNotExtra: [
      'Analytical reports, complex CTE window functions, bulk upserts/merges, or strict plan optimization (write parameterized SQL via `$queryRaw` or Drizzle/pg).',
      'Using `prisma db push` in staging/production instead of versioned `prisma migrate deploy`.',
    ],
    pitfallsExtra: [
      {
        title: 'Multiple `new PrismaClient()` instances exhausting DB connections',
        detail: 'Instantiating `PrismaClient` per request or hot-reload opens separate connection pools until PostgreSQL hits `max_connections`. Fix: Keep a single singleton instance (attached cleanly to `globalThis` in dev) and size `connection_limit` per worker.',
      },
      {
        title: 'Implicit N+1 queries or over-fetching entire tables via `include`',
        detail: 'Looping `findUnique` outside DataLoader/batching or nesting `include` without `select` pulls excessive columns and rows. Fix: Prefer tight `select` projections, batch via `findMany({ where: { id: { in: ids } } })`, and verify SQL with `log: ["query"]`.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Versioned `prisma/migrations` reviewed for table locks',
        detail: 'Inspect generated migration SQL before deploy—creating indexes on big tables may need `CREATE INDEX CONCURRENTLY` outside Prisma default DDL.',
      },
      {
        point: 'Tagged template `$queryRaw` only—never `$queryRawUnsafe`',
        detail: 'Ensure raw fallbacks strictly use parameterized tagged templates (`Prisma.sql` / `` $queryRaw`...` ``).',
      },
    ],
    cheatSheetExtra: [
      { term: 'Select Tight', meaning: 'Use `select: { id: true, name: true }` instead of broad `include`' },
      { term: 'Prod Migrate', meaning: '`npx prisma migrate deploy` (never `migrate dev` or `db push` in prod)' },
      { term: 'Safe Raw SQL', meaning: 'Tagged template ``prisma.$queryRaw`SELECT ... WHERE id = ${id}` ``' },
      { term: 'Interactive Tx', meaning: '`await prisma.$transaction(async (tx) => { ... }, { timeout: 5000 })`' },
    ],
    usageExamplesExtra: [
      {
        title: 'Interactive Prisma transaction preventing negative balance race',
        lang: 'typescript',
        code: `await prisma.$transaction(async (tx) => {
  const updated = await tx.wallet.updateMany({
    where: { userId, balanceCents: { gte: amountCents } },
    data: { balanceCents: { decrement: amountCents } },
  });
  if (updated.count === 0) {
    throw new InsufficientFundsError(userId);
  }
  await tx.ledgerEntry.create({
    data: { userId, deltaCents: -amountCents, referenceId },
  });
});`,
        note: 'Using an atomic conditional `updateMany` inside `$transaction` prevents check-then-act lost updates.',
      },
      {
        title: 'Parameterized raw SQL report alongside typed Prisma models',
        lang: 'typescript',
        code: `import { Prisma } from '@prisma/client';

type DailyTotal = { day: Date; revenue_cents: bigint };

export async function getDailyRevenue(since: Date): Promise<DailyTotal[]> {
  return prisma.$queryRaw<DailyTotal[]>(
    Prisma.sql\`
      SELECT date_trunc('day', created_at) AS day, SUM(amount_cents)::bigint AS revenue_cents
      FROM invoices
      WHERE status = 'paid' AND created_at >= \${since}
      GROUP BY 1
      ORDER BY 1 ASC
    \`,
  );
}`,
        note: 'Keep analytical CTEs/aggregations in parameterized `Prisma.sql` queries rather than fetching raw rows into Node memory.',
      },
    ],
    productionChecklist: [
      'Share a single `PrismaClient` singleton per Node process and size `connection_limit` for total container replica count.',
      'Apply migrations strictly with `prisma migrate deploy` and audit generated DDL for locks on hot tables.',
      'Enable slow-query logging and replace wide `include` graphs with focused `select` projections.',
    ],
    relatedExtra: [
      { toId: 'zod', kind: 'pairs_with' },
      { toId: 'supabase', kind: 'pairs_with' },
    ],
    icon: 'Database',
  },
  trpc: {
    aliasesExtra: ['tRPC v11', 'Type-safe RPC'],
    whenToUseExtra: [
      'Full-stack TypeScript monorepos (Next.js, React + Node/Fastify) where frontend and backend share runtime Zod schemas and instant type safety without OpenAPI codegen.',
      'Rapidly iterating internal application RPCs powered by TanStack Query caching and invalidation.',
    ],
    whenNotExtra: [
      'Public third-party APIs or polyglot mobile/Go/Python consumers needing language-agnostic OpenAPI/JSON-Schema or gRPC contracts.',
      'Streaming large binary files or multipart uploads better handled by signed S3 URLs or standard HTTP endpoints.',
    ],
    pitfallsExtra: [
      {
        title: 'Trusting `publicProcedure` on sensitive mutations',
        detail: 'Forgetting to swap `publicProcedure` for `protectedProcedure` exposes admin or tenant mutations without auth. Fix: Create explicit `protectedProcedure` / `adminProcedure` middlewares enforcing session + role checks in `ctx`.',
      },
      {
        title: 'Returning internal Drizzle/Prisma errors or bloated ORM objects directly',
        detail: 'Unfiltered ORM outputs accidentally leak secret/hashed fields or trigger circular serialization errors. Fix: Define explicit output shapes or Zod `.output(...)` schemas on sensitive procedures and map domain errors via `TRPCError`.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Auth & tenant ownership verified inside procedure context/middleware',
        detail: 'Ensure `ctx.user` or tenant membership checks cannot be bypassed by caller-supplied `userId` inputs.',
      },
      {
        point: 'Import `import type { AppRouter }` only on frontend clients',
        detail: 'Confirm client bundles never import server runtime code—only `import type` references.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Type Import', meaning: '`import type { AppRouter } from "@repo/api"` avoids bundling server code' },
      { term: 'Middleware Auth', meaning: '`const protectedProcedure = t.procedure.use(requireSession)`' },
      { term: 'Input Validation', meaning: 'Chain `.input(zodSchema)` on every query and mutation' },
      { term: 'Domain Error', meaning: '`throw new TRPCError({ code: "FORBIDDEN", message: "..." })`' },
    ],
    usageExamplesExtra: [
      {
        title: 'Authenticated tRPC router with Zod validation and tenant check',
        lang: 'typescript',
        code: `import { TRPCError, initTRPC } from '@trpc/server';
import { z } from 'zod';

const t = initTRPC.context<{ user: { id: string } | null; db: Db }>().create();

const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export const taskRouter = t.router({
  byId: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const task = await ctx.db.findTask(input.id, ctx.user.id);
      if (!task) throw new TRPCError({ code: 'NOT_FOUND' });
      return { id: task.id, title: task.title, done: task.done };
    }),
});`,
        note: 'Middleware narrows `ctx.user` statically from nullable to non-null while returning minimal typed fields.',
      },
      {
        title: 'Optimistic invalidation using tRPC + TanStack Query utils',
        lang: 'typescript',
        code: `const utils = trpc.useUtils();
const createTask = trpc.task.create.useMutation({
  onSuccess: async () => {
    await utils.task.list.invalidate();
  },
});`,
        note: 'Type-safe `utils.<router>.<procedure>.invalidate()` removes brittle string query keys.',
      },
    ],
    productionChecklist: [
      'Audit all routers to confirm non-public operations use `protectedProcedure` or role-gated middleware.',
      'Use `import type { AppRouter }` across web clients and enforce a bundle check ensuring no DB imports leak into client builds.',
      'Configure HTTP `errorFormatter` to omit raw stack traces and SQL details in production.',
    ],
    relatedExtra: [
      { toId: 'tanstack-query', kind: 'pairs_with' },
      { toId: 'openapi', kind: 'alternative' },
    ],
    icon: 'Code2',
  },
  zod: {
    aliasesExtra: ['Zod Schema', 'Runtime Type Validation'],
    whenToUseExtra: [
      'Validating untrusted JSON at API boundaries, environment configs (`process.env`), URL search params, and form payloads with zero type drift via `z.infer`.',
      'Parsing LLM JSON outputs or webhook bodies safely before passing data into business logic.',
    ],
    whenNotExtra: [
      'Inner tight loops parsing hundreds of thousands of trusted internal objects per second where hot-path allocation dominates.',
      'Cross-language API specifications shared with Go, Python, or Rust teams (consider JSON Schema / OpenAPI or Protobuf alongside).',
    ],
    pitfallsExtra: [
      {
        title: 'Using `.parse()` instead of `.safeParse()` on user requests',
        detail: 'Uncaught `ZodError` exceptions leak detailed internal schema structure or crash workers if no error boundary catches them. Fix: Use `.safeParse()` at request handlers and return structured HTTP 400 validation errors with sanitized messages.',
      },
      {
        title: 'Forgetting `.strict()` or `.passthrough()` behavior on updates',
        detail: 'Default Zod objects silently strip unknown fields—either masking typos in PATCH requests or breaking forward compatibility when unexpected. Fix: Use `.strict()` on security-critical configs/mutations and `.safeParse` intentionally.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Single `z.infer<typeof Schema>` source of truth',
        detail: 'Check that duplicated hand-written TypeScript `interface` definitions do not drift from the runtime Zod schema.',
      },
      {
        point: 'Bounds (`min`, `max`, `.trim()`) on strings and arrays',
        detail: 'Ensure public endpoints validate `.max(...)` lengths on strings and arrays to curb oversized payload abuse.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Type Derivation', meaning: '`type Payload = z.infer<typeof PayloadSchema>`' },
      { term: 'Safe Validate', meaning: '`const res = Schema.safeParse(raw); if (!res.success) return 400`' },
      { term: 'Discriminated Union', meaning: '`z.discriminatedUnion("kind", [...])` gives O(1) dispatch & crisp errors' },
      { term: 'Strict Object', meaning: '`Schema.strict()` rejects unexpected/typoed payload properties' },
    ],
    usageExamplesExtra: [
      {
        title: 'Discriminated union webhook parser with bounds and `z.infer`',
        lang: 'typescript',
        code: `import { z } from 'zod';

const WebhookEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('invoice.paid'),
    invoiceId: z.string().min(1).max(64),
    amountCents: z.number().int().nonnegative(),
  }).strict(),
  z.object({
    type: z.literal('subscription.canceled'),
    subscriptionId: z.string().min(1).max(64),
    canceledAt: z.string().datetime(),
  }).strict(),
]);

export type WebhookEvent = z.infer<typeof WebhookEventSchema>;

export function parseWebhook(raw: unknown): WebhookEvent | null {
  const result = WebhookEventSchema.safeParse(raw);
  return result.success ? result.data : null;
}`,
        note: '`z.discriminatedUnion` switches directly on `type`, making failure messages crisp and fast.',
      },
      {
        title: 'Fail-fast startup validation of server environment variables',
        lang: 'typescript',
        code: `import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  DATABASE_URL: z.string().url(),
});

export const env = EnvSchema.parse(process.env);`,
        note: 'Failing loudly at boot via `.parse(process.env)` prevents deploying misconfigured containers.',
      },
    ],
    productionChecklist: [
      'Enforce explicit `.max()` limits on all public API string, array, and record schemas.',
      'Validate startup environment variables once at boot before opening HTTP traffic.',
      'Handle `.safeParse` failures consistently with HTTP 400 / 422 problem details without exposing internal stack traces.',
    ],
    relatedExtra: [
      { toId: 'openapi', kind: 'pairs_with' },
    ],
    icon: 'ShieldCheck',
  },
  salesforce: {
    aliasesExtra: ['SFDC', 'Apex', 'SOQL', 'Bulk API 2.0'],
    whenToUseExtra: [
      'Integrating enterprise B2B billing, entitlement provisioning, or lead/case pipelines cleanly with an organization’s Salesforce CRM.',
      'Automating nightly Bulk API 2.0 warehouse syncs or idempotent Connected App REST upserts.',
    ],
    whenNotExtra: [
      'Using Salesforce as a high-frequency application database or low-latency user auth store—respect daily org API call quotas.',
      'Writing SOQL queries or DML statements inside Apex `for` loops (governor limit failure waiting to happen).',
    ],
    pitfallsExtra: [
      {
        title: 'Governor limits triggered by unbulkified Apex loops',
        detail: 'Salesforce caps synchronous SOQL queries (100) and DML statements (150) per transaction; looping per record fails batch imports of 200 rows. Fix: Collect IDs into `Set<Id>`, query once outside loops, mutate `List<SObject>`, and commit in bulk.',
      },
      {
        title: 'Ignoring external IDs during integration retries',
        detail: 'Retrying failed `POST /sobjects/Account` calls creates duplicate CRM accounts. Fix: Define a unique `External_Id__c` field and call `PATCH /sobjects/Account/External_Id__c/{value}` for idempotent upserts.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Apex SOQL injection and Sharing (`with sharing`) audit',
        detail: 'Ensure classes enforce `with sharing` and bind `:vars` in SOQL rather than string concatenation.',
      },
      {
        point: 'Connected App OAuth scopes & JWT Bearer auth',
        detail: 'Verify server-to-server integrations use OAuth 2.0 Client Credentials or JWT Bearer flow instead of static user passwords + security tokens.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Apex Golden Rule', meaning: 'Zero SOQL queries or DML calls inside loops; bulkify over `Trigger.new`' },
      { term: 'Idempotent Upsert', meaning: '`PATCH /services/data/v61.0/sobjects/Account/ExtId__c/{key}`' },
      { term: 'Bulk Sync', meaning: 'Use Bulk API 2.0 jobs above ~2,000 rows to protect REST org call quotas' },
      { term: 'Quota Header', meaning: 'Monitor `Sforce-Limit-Info: api-usage=...` on every API response' },
    ],
    usageExamplesExtra: [
      {
        title: 'Bulkified Apex trigger helper avoiding governor limits',
        lang: 'java',
        code: `public with sharing class AccountSyncHandler {
    public static void markPrimaryContact(List<Account> accounts) {
        Set<Id> accountIds = new Set<Id>();
        for (Account acc : accounts) {
            if (acc.Id != null) accountIds.add(acc.Id);
        }
        Map<Id, Contact> contactsByAcct = new Map<Id, Contact>();
        for (Contact c : [SELECT Id, AccountId, Email FROM Contact WHERE AccountId IN :accountIds AND Is_Primary__c = true]) {
            contactsByAcct.put(c.AccountId, c);
        }
        for (Account acc : accounts) {
            Contact primary = contactsByAcct.get(acc.Id);
            if (primary != null) acc.Primary_Email__c = primary.Email;
        }
    }
}`,
        note: 'One bound SOQL query serves all 200 trigger records regardless of batch size.',
      },
      {
        title: 'Idempotent REST upsert via External ID field',
        lang: 'python',
        code: `import httpx

def upsert_account(instance_url: str, token: str, org_uuid: str, name: str) -> None:
    url = f"{instance_url}/services/data/v61.0/sobjects/Account/External_Org_Id__c/{org_uuid}"
    resp = httpx.patch(
        url,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        json={"Name": name},
        timeout=15.0,
    )
    resp.raise_for_status()`,
        note: 'Using an External ID key turns retried webhook/queue deliveries into safe idempotent upserts.',
      },
    ],
    productionChecklist: [
      'Use OAuth 2.0 JWT Bearer / Client Credentials with scoped Connected Apps and rotate certificates cleanly.',
      'Track `Sforce-Limit-Info` headers and route large (>2,000 record) syncs through Bulk API 2.0.',
      'Enforce `with sharing`, bound SOQL variables, and external ID upserts across all integrations.',
    ],
    relatedExtra: [
      { toId: 'openapi', kind: 'pairs_with' },
    ],
    icon: 'Layers',
  },
  jira: {
    aliasesExtra: ['Atlassian Jira', 'JQL', 'Jira REST v3'],
    whenToUseExtra: [
      'Coordinating engineering sprints, audit-tracked incident postmortems, and cross-team release dependencies tied to PRs and CI commits.',
      'Automating issue transitions, release notes, and SLA breach alerts cleanly via Jira REST v3 + webhooks.',
    ],
    whenNotExtra: [
      'Replacing technical architecture specs or ADRs—link short design docs rather than burying architectural decisions inside ticket comments.',
      'Synchronously blocking CI deploys or app user requests on Atlassian Cloud API latency.',
    ],
    pitfallsExtra: [
      {
        title: 'Workflow complexity hiding blocked work in endless statuses',
        detail: '20 custom workflow statuses and mandatory fields force engineers to game ticket states or stop updating Jira. Fix: Keep board columns minimal (Backlog, Ready, In Progress, Review, Done) and automate PR-to-issue transitions via commit/branch keys.',
      },
      {
        title: 'Unbounded JQL polling triggering rate limits (`429`)',
        detail: 'Polling `/rest/api/3/search/jql` every few seconds without `updated >= -5m` or webhooks hits tenant API caps. Fix: Subscribe to Jira webhooks for live events and use incremental `updated` windows with `Retry-After` backoff.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Smart commits and PR checks link back to issue keys cleanly',
        detail: 'Verify PR titles/branches map cleanly to issue keys for traceability during incident audits without tedious manual updates.',
      },
      {
        point: 'Webhook signature / shared secret verification',
        detail: 'Ensure custom webhook receivers verify Jira signatures/tokens before mutating CI pipelines or customer state.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Incremental JQL', meaning: '`project = CORE AND updated >= -15m ORDER BY updated DESC`' },
      { term: 'ADF Payload', meaning: 'Jira Cloud REST v3 descriptions expect Atlassian Document Format JSON' },
      { term: 'Rate Limit', meaning: 'Honor `429 Retry-After` headers and cache project/field ID mappings' },
      { term: 'Traceability', meaning: 'Include `KEY-123` in branch/PR title for automatic CI/release linking' },
    ],
    usageExamplesExtra: [
      {
        title: 'Scoped incremental JQL query over Jira REST v3',
        lang: 'bash',
        code: `curl -sS -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \\
  -G "https://acme.atlassian.net/rest/api/3/search/jql" \\
  --data-urlencode 'jql=project = ENG AND statusCategory != Done AND updated >= -24h' \\
  --data-urlencode 'fields=summary,status,assignee,priority' \\
  --data-urlencode 'maxResults=50'`,
        note: 'Passing explicit `fields=` shrinks payload size dramatically by omitting full ADF histories and comments.',
      },
      {
        title: 'Idempotent ticket creation from an alerting pipeline (ADF body)',
        lang: 'typescript',
        code: `export async function createIncidentTicket(summary: string, runbookUrl: string) {
  const res = await fetch(\`\${process.env.JIRA_BASE_URL}/rest/api/3/issue\`, {
    method: 'POST',
    headers: {
      Authorization: \`Basic \${Buffer.from(\`\${process.env.JIRA_EMAIL}:\${process.env.JIRA_TOKEN}\`).toString('base64')}\`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        project: { key: 'SRE' },
        issuetype: { name: 'Bug' },
        summary,
        description: {
          type: 'doc',
          version: 1,
          content: [{ type: 'paragraph', content: [{ type: 'text', text: \`Runbook: \${runbookUrl}\` }] }],
        },
      },
    }),
  });
  if (!res.ok) throw new Error(\`Jira API \${res.status}\`);
  return res.json();
}`,
        note: 'Jira REST API v3 rejects plain strings for `description` unless formatted as Atlassian Document Format (`doc`).',
      },
    ],
    productionChecklist: [
      'Store Jira API tokens / OAuth secrets in a secret manager with least-privilege project scopes.',
      'Project only required `fields=` in JQL requests and respect `Retry-After` headers on `429` responses.',
      'Verify webhook authenticity and make ticket automation idempotent via external alert keys.',
    ],
    relatedExtra: [
      { toId: 'github-actions', kind: 'pairs_with' },
    ],
    icon: 'LayoutDashboard',
  },
  figma: {
    aliasesExtra: ['Figma Tokens', 'Auto Layout', 'Code Connect'],
    whenToUseExtra: [
      'Aligning product engineering and design on semantic design tokens (color, spacing, typography), responsive Auto Layout constraints, and interactive states.',
      'Syncing component APIs between Figma variants and React/mobile code via Variables and REST/Token pipelines.',
    ],
    whenNotExtra: [
      'Blindly copying raw absolute pixel CSS generated from vector mockups into responsive production layouts.',
      'Treating static happy-path frames as complete specs without loading, empty, error, long-text truncation, and keyboard focus states.',
    ],
    pitfallsExtra: [
      {
        title: 'Hardcoded hex values in Figma diverging from CSS tokens',
        detail: 'When designers detach color styles or inspect raw hex `#3B82F6`, dark mode and accessible theme overrides break immediately. Fix: Bind every Figma color/spacing/radius value to Figma Variables aligned 1:1 with semantic CSS custom properties.',
      },
      {
        title: 'Designing only happy-path 1440px viewports',
        detail: 'Components without min/max width rules, wrapping rules, or skeleton/error variants break during engineering implementation. Fix: Use Figma Auto Layout (`Fill container` / `Hug`) and require error, empty, overflow, and mobile frames in design handoff.',
      },
    ],
    reviewPointsExtra: [
      {
        point: '1:1 parity between Figma component props and code props',
        detail: 'Ensure Figma variant names (`variant`, `size`, `disabled`) match the frontend React/SwiftUI/RN component interface.',
      },
      {
        point: 'WCAG AA contrast and keyboard focus ring visibility checked upfront',
        detail: 'Confirm text/icon contrast >= 4.5:1 (or 3:1 large text) and focus indicators are designed explicitly across light and dark modes.',
      },
    ],
    cheatSheetExtra: [
      { term: 'Auto Layout', meaning: 'Maps directly to CSS Flexbox (`gap`, `padding`, `flex-1` = Fill container)' },
      { term: 'Variables -> CSS', meaning: 'Export Figma semantic collections (`surface.card`, `text.muted`) to CSS vars' },
      { term: 'States Required', meaning: 'Default, Hover, Focus-Visible, Disabled, Loading, Empty, Error' },
      { term: 'Assets', meaning: 'Export icons cleanly as optimized SVG (`currentColor`) with explicit viewBox' },
    ],
    usageExamplesExtra: [
      {
        title: 'Transforming exported Figma Variables JSON into CSS custom properties',
        lang: 'typescript',
        code: `type TokenMap = Record<string, Record<string, string>>;

export function toCssVariables(themeName: string, tokens: TokenMap): string {
  const lines = Object.entries(tokens).flatMap(([group, entries]) =>
    Object.entries(entries).map(([key, value]) => \`  --\${group}-\${key}: \${value};\`),
  );
  return \`[data-theme="\${themeName}"] {\\n\${lines.join('\\n')}\\n}\`;
}`,
        note: 'Automated token generation keeps Figma Variables and `tokens.css` synchronized without manual hex edits.',
      },
      {
        title: 'Fetching scoped Figma Variables via REST API',
        lang: 'bash',
        code: `curl -sS -H "X-Figma-Token: $FIGMA_PAT" \\
  "https://api.figma.com/v1/files/$FIGMA_FILE_KEY/variables/local" \\
  | jq '.meta.variables | keys'`,
        note: 'Read-only personal access tokens scoped to token sync pipelines automate CI drift checks against `design-tokens.json`.',
      },
    ],
    productionChecklist: [
      'Bind UI colors, radii, and spacing to semantic Figma Variables matched to production CSS/native tokens.',
      'Automate SVG icon optimization (`currentColor` + clean `viewBox`) instead of exporting bitmaps for UI icons.',
      'Audit contrast ratios and keyboard focus states across both light and dark themes before handoff.',
    ],
    relatedExtra: [
      { toId: 'web-performance', kind: 'pairs_with' },
    ],
    icon: 'Palette',
  },
  devops: {
    aliasesExtra: ['Platform Engineering', 'DORA Metrics', 'GitOps CI/CD'],
    whenToUseExtra: [
      'Reducing lead time from commit to safe production deployment through automated CI/CD, IaC, ephemeral previews, and fast rollbacks.',
      'Building self-service paved roads (golden templates, preview environments, policy checks) that eliminate manual release tickets.',
    ],
    whenNotExtra: [
      'Treating "DevOps" as a siloed ops ticket queue that still manually clicks cloud consoles or deploys untested artifacts.',
      'Chasing deploy frequency without investing in automated rollback gates, canary checks, and blameless postmortems.',
    ],
    pitfallsExtra: [
      {
        title: 'Snowflake production environments drifting from staging',
        detail: 'Manual SSH hotfixes or console edits make staging tests pass while production explodes. Fix: Build immutable container/VM artifacts once, promote the exact digest across environments, and manage infra strictly as IaC.',
      },
      {
        title: 'Long-lived release branches creating big-bang merge freezes',
        detail: 'Batching weeks of changes increases Change Failure Rate and turns rollback into a multi-hour emergency. Fix: Merge small PRs behind feature flags, ship continuously with expand/contract DB migrations, and revert fast.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'Build once, deploy immutable digests everywhere',
        detail: 'Verify CD pipelines promote signed/pinned SHA digests across environments instead of re-compiling unpinned tags per stage.',
      },
      {
        point: 'Expand-and-contract schema migrations decouple deploy order',
        detail: 'Confirm N-1 running application pods continue working seamlessly during and after any database migration.',
      },
    ],
    cheatSheetExtra: [
      { term: 'DORA Speed', meaning: 'Deployment Frequency + Lead Time for Changes' },
      { term: 'DORA Stability', meaning: 'Change Failure Rate + Failed Deployment Recovery Time' },
      { term: 'Artifact Rule', meaning: 'Build immutable `@sha256` image once; only swap env config & secrets' },
      { term: 'DB Rollouts', meaning: 'Expand schema -> Dual write/backfill -> Switch reads -> Contract old cols' },
    ],
    usageExamplesExtra: [
      {
        title: 'Multi-stage build + immutable digest promotion pipeline snippet',
        lang: 'yaml',
        code: `jobs:
  build-and-promote:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - id: build
        run: |
          IMAGE="ghcr.io/org/api:\${GITHUB_SHA}"
          docker build -t "$IMAGE" .
          docker push "$IMAGE"
          DIGEST=$(docker inspect --format='{{index .RepoDigests 0}}' "$IMAGE")
          echo "digest=$DIGEST" >> "$GITHUB_OUTPUT"
      - name: Deploy staging using exact digest
        run: kubectl set image deployment/api api="\${{ steps.build.outputs.digest }}" -n staging`,
        note: 'Pinning `@sha256:...` prevents mutable tag mismatches between build verification and rollout.',
      },
      {
        title: 'Measuring DORA lead time cleanly from Git + deploy tags',
        lang: 'bash',
        code: `# Show commits merged since previous production tag before cutting release
git log --oneline --no-merges prod-previous..HEAD`,
        note: 'Tracking exact commits between immutable deploy markers speeds root-cause bisects when metrics shift.',
      },
    ],
    productionChecklist: [
      'Promote immutable SHA-pinned artifacts across environments with zero environment-specific rebuilds.',
      'Rehearse automated rollback and expand/contract DB migrations routinely in staging.',
      'Track all four DORA metrics continuously rather than vanity velocity numbers alone.',
    ],
    relatedExtra: [
      { toId: 'argocd', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'pairs_with' },
    ],
    icon: 'Workflow',
  },
  sre: {
    aliasesExtra: ['Site Reliability Engineering', 'SLO', 'Error Budget'],
    whenToUseExtra: [
      'Balancing feature velocity against reliability objectively using user-centric SLIs, realistic SLO targets, and shared error budgets.',
      'Replacing reactive 3 AM heroics with automated remediation, capacity testing, and blameless postmortems.',
    ],
    whenNotExtra: [
      'Aiming for 99.999% uptime on non-critical internal tools where cost and friction dwarf actual user impact.',
      'Paging on-call engineers on noisy CPU/memory spikes that do not affect any user SLI.',
    ],
    pitfallsExtra: [
      {
        title: 'Alerting on causes instead of user symptoms',
        detail: 'Paging at 70% CPU wakes engineers at night even when p99 latency and error rates are green, driving alert fatigue. Fix: Page exclusively on multi-window error-budget burn rate and customer-facing SLI violations; route resource trends to tickets.',
      },
      {
        title: 'Treating 100% reliability as the goal',
        detail: 'Zero-risk policies freeze releases and push changes into terrifying big-bang batches. Fix: Spend healthy error budgets intentionally on controlled releases, game days, and planned maintenance.',
      },
    ],
    reviewPointsExtra: [
      {
        point: 'SLIs measure user success (availability, latency, freshness)',
        detail: 'Verify SLIs exclude synthetic noise and client mistakes (`4xx` vs `5xx`) at the load balancer or client boundary.',
      },
      {
        point: 'Every page links directly to an executable runbook and rollback step',
        detail: 'Check that high-urgency alerts contain dashboard links, recent deploys, and single-command mitigation steps.',
      },
    ],
    cheatSheetExtra: [
      { term: '99.9% Monthly', meaning: '43m 49s error budget per 30 days' },
      { term: '99.95% Monthly', meaning: '21m 54s error budget per 30 days' },
      { term: '99.99% Monthly', meaning: '4m 22s error budget per 30 days (expensive multi-region HA)' },
      { term: 'Burn Rate Page', meaning: 'Fast burn (2% budget in 1h) AND short window check prevents flapping' },
    ],
    usageExamplesExtra: [
      {
        title: 'Multi-window error-budget burn-rate alert in PromQL',
        lang: 'yaml',
        code: `- alert: ApiHighErrorBudgetBurn
  expr: |
    (
      sum(rate(http_requests_total{job="api",status=~"5.."}[1h]))
      / sum(rate(http_requests_total{job="api"}[1h])) > (14.4 * 0.001)
    )
    and
    (
      sum(rate(http_requests_total{job="api",status=~"5.."}[5m]))
      / sum(rate(http_requests_total{job="api"}[5m])) > (14.4 * 0.001)
    )
  for: 2m
  labels:
    severity: page
  annotations:
    summary: "99.9% SLO error budget burning >14.4x"`,
        note: 'Requiring both 1h and 5m windows to exceed 14.4x for a 99.9% SLO (`0.001`) catches outages fast and resets immediately after fix.',
      },
      {
        title: 'Programmatic error budget calculation helper',
        lang: 'python',
        code: `def remaining_budget_seconds(slo: float, window_days: int, bad_requests: int, total_requests: int) -> float:
    if total_requests <= 0:
        return window_days * 86400 * (1.0 - slo)
    allowed_error_rate = 1.0 - slo
    observed_error_rate = bad_requests / total_requests
    consumed_fraction = observed_error_rate / allowed_error_rate
    return window_days * 86400 * allowed_error_rate * max(0.0, 1.0 - consumed_fraction)`,
        note: 'Quantifying remaining budget seconds turns release freeze discussions from opinion into objective math.',
      },
    ],
    productionChecklist: [
      'Define SLIs and written SLOs with explicit error-budget policies signed off by both product and engineering.',
      'Replace noisy threshold pages with multi-window burn-rate alerts backed by runbooks.',
      'Hold blameless postmortems tracking concrete preventive action items to completion.',
    ],
    relatedExtra: [
      { toId: 'opentelemetry', kind: 'pairs_with' },
      { toId: 'load-balancing', kind: 'pairs_with' },
    ],
    icon: 'Activity',
  },
};
