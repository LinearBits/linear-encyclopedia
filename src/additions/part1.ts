import type { TechSkillDef } from '../types.js';

export const ADDITION_SKILLS_PART1: readonly TechSkillDef[] = [
  {
    id: 'c',
    name: 'C',
    lexiconName: 'C',
    kind: 'language',
    categoryIds: ['language', 'backend'],
    aliases: ['c99', 'c11', 'ansi c'],
    summary:
      'Foundational systems programming language giving deterministic memory layout, zero-overhead abstractions, and direct OS/hardware ABI access.',
    description:
      'C underpins operating system kernels, database engines, language runtimes, and embedded firmware. With manual heap management (malloc/free), explicit pointers, predictable struct layouts, and the universal C ABI, understanding C illuminates how stacks, heaps, syscalls, and FFI boundaries actually execute on hardware.',
    whenToUse: [
      'Operating system kernels, embedded firmware, device drivers, and ultra-constrained runtime targets.',
      'Shared native libraries and FFI boundaries consumed by Python, Go, Rust, or Node.js.',
      'Low-level database storage engines and performance-critical parsers with deterministic memory control.',
    ],
    whenNot: [
      'Application backends or web services where memory-safety bugs (buffer overflows, UAF) create unacceptable CVE risk.',
      'Projects that benefit from algebraic types, slices, and package ecosystems in Rust or Go.',
    ],
    pitfalls: [
      {
        title: 'Buffer overflows and out-of-bounds pointer arithmetic',
        detail:
          'Unbounded strcpy/sprintf or unchecked array indices corrupt adjacent stack/heap memory; use bounded snprintf and explicit length parameters.',
      },
      {
        title: 'Use-after-free and double-free lifetime bugs',
        detail:
          'Dereferencing freed heap pointers causes security vulnerabilities and non-deterministic crashes; null pointers on free and centralize ownership.',
      },
      {
        title: 'Ignoring undefined behavior (UB)',
        detail:
          'Signed integer overflow, unaligned dereferences, and strict-aliasing violations allow optimizing compilers to elide safety checks.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain stack vs heap allocation in C and what causes a dangling pointer.',
        notes:
          'Stack frames automatically unwind on return (fast, LIFO, bounded); heap memory persists across calls until free(). Returning the address of a stack local creates a dangling pointer.',
      },
      {
        prompt: 'Why is the C ABI the universal foreign-function interface across programming languages?',
        notes:
          'Predictable struct padding, unmangled symbol names, and standard calling conventions let Python ctypes, Rust extern "C", and cgo interoperate cleanly.',
      },
    ],
    cheatSheet: [
      { term: 'sizeof(T)', meaning: 'Compile-time byte size of a type or expression including struct padding.' },
      { term: 'malloc / calloc / free', meaning: 'Explicit heap allocation, zero-initialized allocation, and deallocation.' },
      { term: 'const T * vs T * const', meaning: 'Pointer to immutable data vs immutable pointer address.' },
      { term: 'valgrind / ASan', meaning: 'Runtime sanitizers detecting leaks, use-after-free, and out-of-bounds reads.' },
    ],
    docsUrl: 'https://en.cppreference.com/w/c',
    usageExamples: [
      {
        title: 'Bounds-checked dynamic buffer growth',
        lang: 'c',
        code: '#include <stdlib.h>\n#include <string.h>\n\nchar *dup_bounded(const char *src, size_t max_len) {\n  size_t len = strnlen(src, max_len);\n  char *out = malloc(len + 1);\n  if (!out) return NULL;\n  memcpy(out, src, len);\n  out[len] = \'\\0\';\n  return out;\n}',
        note: 'Uses strnlen + explicit allocation check instead of unbounded strcpy.',
      },
      {
        title: 'Arena-style cleanup via single exit label',
        lang: 'c',
        code: 'int process_file(const char *path) {\n  int rc = -1;\n  FILE *fp = fopen(path, "rb");\n  char *buf = NULL;\n  if (!fp) goto cleanup;\n  buf = malloc(4096);\n  if (!buf) goto cleanup;\n  rc = fread(buf, 1, 4096, fp) > 0 ? 0 : -1;\ncleanup:\n  free(buf);\n  if (fp) fclose(fp);\n  return rc;\n}',
        note: 'Idiomatic single-exit cleanup prevents resource leaks across multiple error paths.',
      },
    ],
    reviewPoints: [
      {
        point: 'Pointer & memory model',
        detail: 'Distinguish stack frames, heap blocks, static data, and pointer lifetimes explicitly.',
      },
      {
        point: 'Undefined behavior discipline',
        detail: 'Signed overflow, null dereference, and use-after-free invalidate compiler assumptions.',
      },
      {
        point: 'C ABI & struct layout',
        detail: 'Alignment padding and calling conventions enable cross-language FFI.',
      },
      {
        point: 'Sanitizer-driven testing',
        detail: 'Compile tests with -fsanitize=address,undefined to catch memory bugs early.',
      },
    ],
    productionChecklist: [
      'Compile CI targets with -Wall -Wextra -Werror and run AddressSanitizer + UBSan in test suites.',
      'Check every malloc/calloc/realloc return for NULL and pass explicit buffer capacities into string/memory functions.',
      'Pair every resource acquisition with a single cleanup path so error returns cannot leak descriptors or heap blocks.',
    ],
    related: [
      { toId: 'cpp', kind: 'related' },
      { toId: 'rust', kind: 'alternative' },
      { toId: 'linux', kind: 'pairs_with' },
      { toId: 'sqlite', kind: 'related' },
    ],
    icon: 'FileCode',
  },
  {
    id: 'http-networking',
    name: 'HTTP, DNS & TCP/IP',
    lexiconName: 'HTTP & Networking',
    kind: 'concept',
    categoryIds: ['api', 'backend', 'architecture', 'security'],
    aliases: ['http/2', 'http/3', 'dns', 'tcp/ip', 'cors'],
    summary:
      'Foundational web transport protocols governing DNS resolution, TCP/QUIC connections, HTTP semantics, headers, and caching.',
    description:
      'Every API call, browser load, and microservice hop traverses DNS resolution, TCP or QUIC transport, TLS negotiation, and HTTP framing. Understanding HTTP/1.1 vs HTTP/2 multiplexing vs HTTP/3 QUIC, connection pooling, Cache-Control/ETag, and CORS prevents mysterious latency and security bugs.',
    whenToUse: [
      'Designing resilient service clients, CDN caching strategies, reverse proxies, and low-latency web APIs.',
      'Debugging connection resets, DNS failover lag, head-of-line blocking, or browser CORS preflight failures.',
    ],
    whenNot: [
      'Treating the network as zero-latency or reliable by omitting timeouts, keep-alive limits, and retries.',
      'Fixing CORS preflight errors with Access-Control-Allow-Origin: * alongside credentialed requests.',
    ],
    pitfalls: [
      {
        title: 'TCP head-of-line blocking and unpooled connections',
        detail:
          'Opening a fresh TCP+TLS handshake per request adds 2–3 RTTs; keep-alive pools and HTTP/2/3 reuse connections.',
      },
      {
        title: 'Caching private responses in shared CDNs',
        detail:
          'Missing Cache-Control: private, no-store or Vary: Authorization headers can leak user data across CDN edges.',
      },
      {
        title: 'Confusing HTTP timeouts with server cancellation',
        detail:
          'Closing a client socket on timeout stops reading the response, not necessarily the server work already in flight.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Compare HTTP/1.1, HTTP/2, and HTTP/3 (QUIC) on latency and head-of-line blocking.',
        notes:
          'HTTP/1.1 opens multiple TCP sockets; HTTP/2 multiplexes streams over one TCP connection (still suffers TCP packet-loss HOL); HTTP/3 uses UDP/QUIC with independent stream recovery and 0/1-RTT handshakes.',
      },
      {
        prompt: 'Walk through what happens in the network stack from typing a URL to receiving the first byte.',
        notes:
          'Cover DNS lookup (resolver, TTL), TCP 3-way handshake, TLS 1.3 negotiation, HTTP request, and reverse-proxy upstream routing.',
      },
    ],
    cheatSheet: [
      { term: 'HTTP/2 vs HTTP/3', meaning: 'TCP multiplexed streams vs QUIC/UDP independent streams without TCP HOL.' },
      { term: 'Cache-Control / ETag', meaning: 'Freshness lifetimes (max-age, s-maxage) and conditional 304 validation.' },
      { term: 'CORS Preflight', meaning: 'Browser OPTIONS check verifying allowed origin, methods, and custom headers.' },
      { term: 'Keep-Alive / Idle Timeout', meaning: 'Reusing TCP sockets; client idle timeout must stay shorter than server/LB timeout.' },
    ],
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
    usageExamples: [
      {
        title: 'Safe cache & security response headers',
        lang: 'http',
        code: 'HTTP/1.1 200 OK\nContent-Type: application/json\nCache-Control: private, max-age=0, must-revalidate\nVary: Accept-Encoding, Authorization\nStrict-Transport-Security: max-age=31536000; includeSubDomains',
        note: 'Prevents shared proxies from caching authenticated JSON payloads while enforcing HTTPS.',
      },
      {
        title: 'Inspect DNS, TLS, and TTFB timings with curl',
        lang: 'bash',
        code: 'curl -sS -o /dev/null -w \\\n  "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n" \\\n  https://api.example.com/health',
        note: 'Pinpoints whether latency comes from DNS, TCP handshake, TLS negotiation, or upstream processing.',
      },
    ],
    reviewPoints: [
      {
        point: 'Protocol evolution',
        detail: 'HTTP/1.1 keep-alive → HTTP/2 header compression & multiplexing → HTTP/3 QUIC.',
      },
      {
        point: 'DNS & TTL caching',
        detail: 'Stale DNS caches in JVM/Node clients can pin traffic to terminated instances.',
      },
      {
        point: 'Conditional caching',
        detail: 'ETag + If-None-Match save bandwidth while preserving freshness checks.',
      },
      {
        point: 'Browser CORS boundary',
        detail: 'CORS is enforced by browsers, not curl/server clients; never treat it as server auth.',
      },
    ],
    productionChecklist: [
      'Set explicit connect, TLS handshake, and response-header timeouts on every outbound HTTP client.',
      'Keep client keep-alive idle timeouts shorter than upstream load-balancer idle timeouts to avoid 502 races.',
      'Mark authenticated or personalized responses Cache-Control: no-store or private so CDNs never cache them.',
    ],
    related: [
      { toId: 'rest', kind: 'prerequisite' },
      { toId: 'tls-pki', kind: 'pairs_with' },
      { toId: 'load-balancing', kind: 'pairs_with' },
      { toId: 'nginx', kind: 'pairs_with' },
    ],
    icon: 'Network',
  },
  {
    id: 'tls-pki',
    name: 'TLS & PKI',
    lexiconName: 'TLS & PKI',
    kind: 'concept',
    categoryIds: ['security', 'architecture', 'devops'],
    aliases: ['tls', 'ssl', 'mtls', 'x509', 'https'],
    summary:
      'Transport Layer Security and Public Key Infrastructure providing encryption, integrity, and cryptographic identity over untrusted networks.',
    description:
      'TLS combines asymmetric cryptography (ECDHE key exchange + certificate signature verification) during the handshake with fast AEAD symmetric ciphers (AES-GCM, ChaCha20-Poly1305) for bulk traffic. Mutual TLS (mTLS) authenticates both server and client identities across zero-trust service meshes.',
    whenToUse: [
      'Securing every public HTTPS endpoint, database connection, and east-west internal service link.',
      'Authenticating workload-to-workload traffic with short-lived mTLS X.509 certificates.',
    ],
    whenNot: [
      'Disabling certificate verification (InsecureSkipVerify / rejectUnauthorized: false) even in staging.',
      'Managing long-lived static certificates manually instead of automated ACME/SPIFFE rotation.',
    ],
    pitfalls: [
      {
        title: 'Expired leaf or missing intermediate certificates',
        detail:
          'Omitting intermediate CA chains passes browsers with cached intermediates while breaking curl and backend SDKs.',
      },
      {
        title: 'Disabling hostname or chain validation',
        detail:
          'Skipping verification allows trivial active man-in-the-middle interception.',
      },
      {
        title: 'Confusing TLS termination with end-to-end encryption',
        detail:
          'Terminating TLS at an edge LB leaves cleartext inside the cluster unless re-encrypted to upstream workloads.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Walk through a TLS 1.3 handshake and why it saves round trips over TLS 1.2.',
        notes:
          'ClientHello sends key share + supported ciphers up front; server responds with ServerHello, encrypted Certificate, Finished in 1-RTT while deriving ephemeral forward-secret keys via ECDHE.',
      },
      {
        prompt: 'How does mutual TLS (mTLS) authenticate microservices without static API keys?',
        notes:
          'Both sides present X.509 certificates signed by an internal CA (e.g., SPIFFE/SPIRE or cert-manager) carrying SAN workload identities verified during the handshake.',
      },
    ],
    cheatSheet: [
      { term: 'ECDHE', meaning: 'Ephemeral key exchange providing Perfect Forward Secrecy (PFS).' },
      { term: 'SAN (Subject Alternative Name)', meaning: 'DNS/URI identity field verified against the requested host or SPIFFE ID.' },
      { term: 'mTLS', meaning: 'Mutual TLS where client and server both verify X.509 certificates.' },
      { term: 'HSTS', meaning: 'Strict-Transport-Security header forcing browsers onto HTTPS without downgrade.' },
    ],
    docsUrl: 'https://datatracker.ietf.org/doc/html/rfc8446',
    usageExamples: [
      {
        title: 'Enforce TLS 1.2+ and verify client certs in Go',
        lang: 'go',
        code: 'tlsCfg := &tls.Config{\n  MinVersion: tls.VersionTLS13,\n  ClientAuth: tls.RequireAndVerifyClientCert,\n  ClientCAs:  internalCAPool,\n}',
        note: 'Requires TLS 1.3 and cryptographic client identity verification against the trusted CA pool.',
      },
      {
        title: 'Inspect live certificate chain and expiry',
        lang: 'bash',
        code: 'openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null 2>/dev/null \\\n  | openssl x509 -noout -subject -issuer -dates',
        note: 'Verifies SNI routing, full issuer chain, and expiration timestamps from the shell.',
      },
    ],
    reviewPoints: [
      {
        point: 'Asymmetric handshake, symmetric data',
        detail: 'PKI verifies identity and negotiates keys; AEAD encrypts the payload stream.',
      },
      {
        point: 'Forward secrecy',
        detail: 'Ephemeral ECDHE keys ensure past traffic cannot be decrypted if a private key leaks.',
      },
      {
        point: 'Automated rotation',
        detail: 'Use ACME / cert-manager with short lifetimes instead of annual manual renewals.',
      },
      {
        point: 'SNI & ALPN',
        detail: 'Server Name Indication selects the certificate; ALPN negotiates HTTP/2 or h2c.',
      },
    ],
    productionChecklist: [
      'Disable TLS 1.0/1.1 and weak ciphers; enforce TLS 1.2+ (preferring TLS 1.3) everywhere.',
      'Automate certificate issuance and monitor expiry alerts at least 30 days ahead of expiration.',
      'Ensure full intermediate chains are served and hostname verification is never disabled in client SDKs.',
    ],
    related: [
      { toId: 'zero-trust', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'pairs_with' },
      { toId: 'nginx', kind: 'pairs_with' },
      { toId: 'secrets-management', kind: 'related' },
    ],
    icon: 'ShieldCheck',
  },
  {
    id: 'web-security',
    name: 'Web & API Security (OWASP)',
    lexiconName: 'Web Security',
    kind: 'concept',
    categoryIds: ['security', 'frontend', 'backend'],
    aliases: ['owasp', 'owasp top 10', 'appsec', 'xss', 'csrf', 'ssrf'],
    summary:
      'Application security defenses protecting web UIs and APIs from XSS, CSRF, SSRF, injection, and broken object authorization.',
    description:
      'Modern application security layers browser defenses (Content Security Policy, HttpOnly/SameSite cookies, safe HTML sanitization) with server-side invariants (parameterized SQL, strict BOLA/IDOR ownership checks, SSRF egress filtering, and rate limiting). Security fails when controls rely on client validation or obscurity.',
    whenToUse: [
      'Reviewing any endpoint, upload handler, webhook consumer, or rich-text/HTML renderer before shipping.',
      'Hardening session cookies, authentication flows, and multi-tenant data access layers.',
    ],
    whenNot: [
      'Relying on client-side checks, regex blacklists, or CORS alone as an authorization boundary.',
      'Rendering raw HTML/SVG from untrusted users via dangerouslySetInnerHTML without a strict allowlist sanitizer.',
    ],
    pitfalls: [
      {
        title: 'Broken Object Level Authorization (BOLA / IDOR)',
        detail:
          'Validating a session token without verifying row ownership lets users read/mutate other tenants by swapping IDs.',
      },
      {
        title: 'Server-Side Request Forgery (SSRF) on user-supplied URLs',
        detail:
          'Fetching arbitrary webhook or avatar URLs without blocking link-local/RFC1918 IPs exposes cloud instance metadata (169.254.169.254).',
      },
      {
        title: 'Stored XSS via unsanitized SVG or markdown uploads',
        detail:
          'Inline SVGs execute embedded <script> and onload handlers unless sanitized or served with Content-Security-Policy sandbox headers.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain XSS vs CSRF and how HttpOnly cookies, SameSite, and CSP interact to prevent them.',
        notes:
          'XSS runs attacker JS in the origin (stealing DOM/localStorage; mitigated by output encoding, sanitization, and CSP). CSRF abuses ambient cookies on cross-site requests (mitigated by SameSite=Lax/Strict, CSRF tokens, and Origin checks).',
      },
      {
        prompt: 'How do you safely fetch user-provided URLs (webhooks, link previews) without exposing SSRF?',
        notes:
          'Allow only https/http, resolve DNS first, block loopback/private/link-local CIDRs after resolution, disable HTTP redirects or revalidate each hop, and isolate egress through a dedicated proxy.',
      },
    ],
    cheatSheet: [
      { term: 'XSS', meaning: 'Injecting executable script into trusted DOM; mitigate via escaping, sanitization, and CSP.' },
      { term: 'CSRF', meaning: 'Forging state-changing requests via victim cookies; mitigate via SameSite + anti-CSRF tokens.' },
      { term: 'SSRF', meaning: 'Tricking the backend into calling internal metadata or private VPC endpoints.' },
      { term: 'BOLA / IDOR', meaning: 'Missing per-object ownership check on authenticated API routes.' },
    ],
    docsUrl: 'https://owasp.org/www-project-top-ten/',
    usageExamples: [
      {
        title: 'Tenant-scoped SQL query (stops BOLA & SQLi)',
        lang: 'sql',
        code: '-- Bind BOTH resource id and authenticated tenant/owner id\nUPDATE documents\nSET title = $1, updated_at = now()\nWHERE id = $2 AND owner_id = $3\nRETURNING id, title;',
        note: 'Parameterized query prevents SQL injection while the owner_id predicate enforces object-level authorization atomically.',
      },
      {
        title: 'Strict Content Security Policy & cookie flags',
        lang: 'http',
        code: 'Set-Cookie: sid=...; Path=/; HttpOnly; Secure; SameSite=Lax\nContent-Security-Policy: default-src \'self\'; script-src \'self\'; object-src \'none\'; frame-ancestors \'none\'',
        note: 'Keeps session tokens unreadable from JavaScript while blocking clickjacking and inline script injection.',
      },
    ],
    reviewPoints: [
      {
        point: 'Defense in depth',
        detail: 'Combine input validation, parameterized queries, output escaping, CSP, and least privilege.',
      },
      {
        point: 'Per-record authorization',
        detail: 'Every read/write must verify both authentication and resource ownership.',
      },
      {
        point: 'Trust boundaries',
        detail: 'Treat URLs, webhooks, filenames, headers, and HTML uploads as untrusted attacker input.',
      },
      {
        point: 'Safe defaults',
        detail: 'Default-deny CORS, HttpOnly/Secure cookies, and allowlist sanitizers beat ad-hoc blocklists.',
      },
    ],
    productionChecklist: [
      'Enforce owner/tenant authorization predicates in every repository query or PostgreSQL RLS policy.',
      'Configure HttpOnly, Secure, SameSite cookies and a restrictive Content-Security-Policy on web responses.',
      'Validate and block private/metadata IP ranges (after DNS resolution) for any outbound URL fetcher.',
    ],
    related: [
      { toId: 'zero-trust', kind: 'pairs_with' },
      { toId: 'auth-oauth', kind: 'pairs_with' },
      { toId: 'jwt', kind: 'related' },
      { toId: 'tls-pki', kind: 'pairs_with' },
    ],
    icon: 'ShieldCheck',
  },
  {
    id: 'secrets-management',
    name: 'Secrets Management & KMS',
    lexiconName: 'Secrets Management',
    kind: 'concept',
    categoryIds: ['security', 'cloud', 'devops'],
    aliases: ['kms', 'vault', 'envelope encryption', 'secret rotation'],
    summary:
      'Managing API keys, database credentials, and encryption keys securely via KMS envelope encryption, short-lived leases, and secret rotation.',
    description:
      'Production systems separate application artifacts from runtime credentials using secret managers (AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault), Cloud KMS envelope encryption, and identity-based workload federation (OIDC/IAM roles) so static secrets never enter Git history, container images, or logs.',
    whenToUse: [
      'Storing encrypted user tokens, webhook secrets, DB passwords, and signing keys across environments.',
      'Replacing long-lived static credentials with short-lived dynamic DB leases or OIDC federation.',
    ],
    whenNot: [
      'Committing .env files, unencrypted private keys, or credentials inside Docker build args.',
      'Logging full environment dumps or request authorization headers during error reporting.',
    ],
    pitfalls: [
      {
        title: 'Using a single unrotatable key without key versioning',
        detail:
          'Prefix ciphertext with a key_id/version so new writes use the active KMS key while old rows decrypt cleanly during rotation.',
      },
      {
        title: 'Passing secrets as CLI flags or build-time Docker ENV',
        detail:
          'Process lists (ps) and image layer histories expose build-time/CLI secrets to other users and registries.',
      },
      {
        title: 'Key-swap lockout without dual-key transition',
        detail:
          'Rotating a signing or DB password abruptly without supporting both current and previous keys drops live traffic.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Explain envelope encryption with a KMS and why you do not send large payloads directly to KMS.',
        notes:
          'Generate a local Data Encryption Key (DEK) per record/object, encrypt the payload locally with AEAD (AES-GCM), encrypt only the small DEK using the KMS Key Encryption Key (KEK), and store ciphertext + wrapped DEK together.',
      },
      {
        prompt: 'How do you rotate an encryption key or JWT signing key in production with zero downtime?',
        notes:
          'Support overlapping verification/decryption keys tagged by kid/version: publish new public/KEK key first, sign/encrypt new writes with it, re-encrypt historical rows asynchronously, then retire the old key.',
      },
    ],
    cheatSheet: [
      { term: 'Envelope Encryption', meaning: 'Encrypt data with a local DEK, then wrap the DEK with a KMS KEK.' },
      { term: 'AEAD (AES-256-GCM)', meaning: 'Authenticated encryption ensuring both confidentiality and tamper detection.' },
      { term: 'OIDC Workload Identity', meaning: 'Exchanges short-lived platform identity tokens for cloud access with zero static keys.' },
      { term: 'Key Version / kid', meaning: 'Metadata tag enabling zero-downtime key rotation and multi-key decryption.' },
    ],
    docsUrl: 'https://developer.hashicorp.com/vault/docs',
    usageExamples: [
      {
        title: 'Envelope-encrypted payload format (conceptual Go)',
        lang: 'go',
        code: 'type EncryptedBlob struct {\n  KeyID      string `json:"kid"`\n  WrappedDEK []byte `json:"dek"`\n  Nonce      []byte `json:"nonce"`\n  Ciphertext []byte `json:"ct"` // AES-256-GCM with AAD\n}',
        note: 'KeyID and wrapped DEK travel beside the AEAD ciphertext so rotation never invalidates existing records.',
      },
      {
        title: 'GitHub Actions keyless OIDC secret-free AWS auth',
        lang: 'yaml',
        code: 'permissions:\n  id-token: write\n  contents: read\nsteps:\n  - uses: aws-actions/configure-aws-credentials@v4\n    with:\n      role-to-assume: arn:aws:iam::123456789012:role/deploy-role\n      aws-region: us-east-1',
        note: 'Mints temporary STS credentials per workflow run instead of storing static IAM access keys.',
      },
    ],
    reviewPoints: [
      {
        point: 'Envelope encryption',
        detail: 'Keep bulk crypto fast and local while protecting master KEKs inside HSM/KMS.',
      },
      {
        point: 'Zero static secrets where OIDC works',
        detail: 'Prefer IAM roles, Workload Identity, and dynamic Vault leases over long-lived passwords.',
      },
      {
        point: 'Redaction & auditability',
        detail: 'Scrub secrets from logs, crash dumps, and error pages; audit KMS decrypt calls.',
      },
      {
        point: 'Graceful key rotation',
        detail: 'Always version keys and support overlapping validity windows during rollover.',
      },
    ],
    productionChecklist: [
      'Enable secret-scanning pre-commit/CI checks and ban raw secrets in Dockerfiles or client bundles.',
      'Tag every encrypted blob or JWT with a key version/kid and test key rotation end-to-end.',
      'Redact Authorization, Cookie, and token fields from structured logs and Sentry/telemetry payloads.',
    ],
    related: [
      { toId: 'zero-trust', kind: 'pairs_with' },
      { toId: 'tls-pki', kind: 'pairs_with' },
      { toId: 'aws', kind: 'pairs_with' },
      { toId: 'gcp', kind: 'pairs_with' },
    ],
    icon: 'Shield',
  },
  {
    id: 'openapi',
    name: 'OpenAPI & API Contracts',
    lexiconName: 'OpenAPI',
    kind: 'tool',
    categoryIds: ['api', 'backend', 'testing'],
    aliases: ['swagger', 'openapi 3.1', 'contract testing'],
    summary:
      'Machine-readable YAML/JSON specification for HTTP REST APIs powering docs, type codegen, validation, and contract tests.',
    description:
      'OpenAPI (formerly Swagger) standardizes HTTP paths, query parameters, JSON Schemas, security schemes, and RFC 9457 error responses in a single contract. Teams use it for schema-first design reviews, client/server SDK generation, gateway validation, and backward-compatibility CI checks.',
    whenToUse: [
      'Public, partner, or polyglot HTTP APIs consumed by web, mobile, and external integrations.',
      'Enforcing breaking-change detection in CI and generating typed client SDKs across languages.',
    ],
    whenNot: [
      'Internal high-throughput streaming RPCs where Protocol Buffers + gRPC fit better.',
      'Single-repo TypeScript-only apps where tRPC or shared Zod schemas give zero-codegen safety.',
    ],
    pitfalls: [
      {
        title: 'Hand-edited OpenAPI specs drifting from runtime handlers',
        detail:
          'Generate the spec from typed route metadata or validate live requests/responses against the spec in CI.',
      },
      {
        title: 'Silent breaking changes in deployed APIs',
        detail:
          'Renaming fields, tightening validation, or changing enum semantics breaks older mobile clients; run oasdiff in PR checks.',
      },
      {
        title: 'Untyped error responses',
        detail:
          'Document structured error schemas (e.g., application/problem+json) so clients handle 4xx/5xx uniformly.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Schema-first vs code-first OpenAPI workflows — what are the trade-offs?',
        notes:
          'Schema-first enables parallel frontend/backend work and API review gates; code-first (e.g., FastAPI/Pydantic) avoids spec-code drift when one team owns the service.',
      },
      {
        prompt: 'What constitutes a breaking OpenAPI change vs a backward-compatible additive change?',
        notes:
          'Additive optional response fields and new endpoints are safe; removing fields, adding required request fields, or narrowing enums breaks existing clients.',
      },
    ],
    cheatSheet: [
      { term: 'OpenAPI 3.1', meaning: 'Aligns fully with modern JSON Schema Draft 2020-12.' },
      { term: 'components/schemas', meaning: 'Reusable DTO models referenced via $ref across endpoints.' },
      { term: 'application/problem+json', meaning: 'RFC 9457 standard machine-readable HTTP error body.' },
      { term: 'oasdiff', meaning: 'CLI tool detecting breaking API contract changes in CI.' },
    ],
    docsUrl: 'https://spec.openapis.org/oas/latest.html',
    usageExamples: [
      {
        title: 'OpenAPI 3.1 endpoint with Problem Details error',
        lang: 'yaml',
        code: 'openapi: 3.1.0\npaths:\n  /api/orders/{id}:\n    get:\n      parameters:\n        - name: id\n          in: path\n          required: true\n          schema: { type: string, format: uuid }\n      responses:\n        "200":\n          description: Order found\n          content:\n            application/json:\n              schema: { $ref: "#/components/schemas/Order" }\n        "404":\n          description: Not found\n          content:\n            application/problem+json:\n              schema: { $ref: "#/components/schemas/Problem" }',
        note: 'Documents path parameter constraints, canonical success model, and RFC 9457 problem response.',
      },
      {
        title: 'Generate TypeScript client types from spec',
        lang: 'bash',
        code: 'npx openapi-typescript ./openapi.yaml -o ./src/api/schema.d.ts',
        note: 'Produces zero-runtime TypeScript definitions directly from the canonical API contract.',
      },
    ],
    reviewPoints: [
      {
        point: 'Single source of truth',
        detail: 'Either generate specs from typed handlers or validate runtime traffic against the spec.',
      },
      {
        point: 'Backward compatibility',
        detail: 'Treat API contracts as additive; deprecate before removing across client release windows.',
      },
      {
        point: 'Consistent error contract',
        detail: 'Standardize error codes, messages, and correlation IDs across endpoints.',
      },
      {
        point: 'Security scheme clarity',
        detail: 'Explicitly declare bearerAuth, OAuth scopes, or cookie auth per operation.',
      },
    ],
    productionChecklist: [
      'Run automated OpenAPI validation and breaking-change diffing (oasdiff) on every pull request.',
      'Verify generated SDKs/types stay in sync with the committed API spec via CI check scripts.',
      'Document rate limits, idempotency headers, and error schemas on every mutating endpoint.',
    ],
    related: [
      { toId: 'rest', kind: 'pairs_with' },
      { toId: 'fastapi', kind: 'pairs_with' },
      { toId: 'trpc', kind: 'alternative' },
      { toId: 'zod', kind: 'related' },
      { toId: 'salesforce', kind: 'related' },
    ],
    icon: 'Webhook',
  },
  {
    id: 'load-balancing',
    name: 'Load Balancing & Traffic Routing',
    lexiconName: 'Load Balancing',
    kind: 'concept',
    categoryIds: ['architecture', 'devops', 'cloud'],
    aliases: ['load balancer', 'l4 vs l7', 'reverse proxy', 'consistent hashing'],
    summary:
      'Distributing client connections and requests across healthy backend pools using L4/L7 routing, health checks, and graceful draining.',
    description:
      'Load balancers decouple client endpoints from changing backend topologies across L4 (TCP/UDP packet forwarding) and L7 (HTTP/gRPC-aware routing, TLS termination, canary weights). Production reliability hinges on active/passive health checks, least-requests or EWMA balancing, and graceful connection draining during deploys.',
    whenToUse: [
      'Scaling stateless web services horizontally across multiple instances and availability zones.',
      'Executing zero-downtime rolling deploys, canary traffic splits, and TLS termination at the edge.',
    ],
    whenNot: [
      'Relying on sticky sessions for correctness instead of externalizing session state into Redis/DB.',
      'Forwarding long-lived HTTP/2 or gRPC connections through L4-only balancers without client-side load awareness.',
    ],
    pitfalls: [
      {
        title: 'Health check passes while dependencies are broken (or vice versa)',
        detail:
          'Coupling liveness to downstream DBs turns a brief DB blip into total fleet eviction; separate readiness from liveness.',
      },
      {
        title: 'Dropping in-flight requests during rolling shutdown',
        detail:
          'Fail readiness first, wait for LB propagation/draining, then wait for active requests before closing the server.',
      },
      {
        title: 'gRPC / HTTP/2 pinning on L4 load balancers',
        detail:
          'One multiplexed HTTP/2 TCP socket stays pinned to one backend pod unless using L7 HTTP/2 balancing or client-side round-robin.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Compare L4 (Transport) vs L7 (Application) load balancing and when you need each.',
        notes:
          'L4 routes TCP packets by 5-tuple with ultra-low overhead and preserves client TCP; L7 inspects HTTP headers, paths, cookies, terminates TLS, and balances individual multiplexed HTTP/2 or gRPC calls.',
      },
      {
        prompt: 'How do you achieve zero-downtime deployments behind a load balancer?',
        notes:
          'Wait on preStop/readiness failure so the LB stops sending new traffic, drain in-flight HTTP requests within terminationGracePeriodSeconds, and align keep-alive timeouts.',
      },
    ],
    cheatSheet: [
      { term: 'L4 vs L7', meaning: 'Connection-level packet routing vs HTTP/gRPC request-level routing.' },
      { term: 'Least Connections / EWMA', meaning: 'Routes to backends with fewest active or fastest recent requests.' },
      { term: 'Consistent Hashing', meaning: 'Maps affinity keys (shard/cache key) stably across nodes with minimal churn.' },
      { term: 'Connection Draining', meaning: 'Stops new routing while letting active requests finish cleanly.' },
    ],
    docsUrl: 'https://nginx.org/en/docs/http/load_balancing.html',
    usageExamples: [
      {
        title: 'Nginx least-connections upstream with passive health check',
        lang: 'nginx',
        code: 'upstream app_pool {\n  least_conn;\n  server 10.0.1.10:8080 max_fails=3 fail_timeout=15s;\n  server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;\n  keepalive 64;\n}',
        note: 'Distributes uneven request durations by active connection count and maintains persistent upstream sockets.',
      },
      {
        title: 'Graceful HTTP server drain on SIGTERM (Go)',
        lang: 'go',
        code: 'ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, syscall.SIGINT)\ndefer stop()\n<-ctx.Done()\nmarkUnready() // readiness probe fails immediately\ntime.Sleep(5 * time.Second) // allow LB endpoints to deregister\nshutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)\ndefer cancel()\n_ = srv.Shutdown(shutdownCtx)',
        note: 'Allows load balancers to remove the instance before draining active requests.',
      },
    ],
    reviewPoints: [
      {
        point: 'Algorithm selection',
        detail: 'Round-robin assumes uniform work; least-connections or P2C/EWMA handles variance better.',
      },
      {
        point: 'L7 awareness for HTTP/2 & gRPC',
        detail: 'Multiplexed long-lived connections defeat naive L4 connection balancing.',
      },
      {
        point: 'Readiness & draining order',
        detail: 'Deregister from LB endpoints before closing listener sockets to avoid 502 spikes.',
      },
      {
        point: 'Multi-AZ spreading',
        detail: 'Distribute targets evenly across zones and fail open if zone-local capacity drops.',
      },
    ],
    productionChecklist: [
      'Separate lightweight /healthz (process alive) from /readyz (traffic ready) and test drain behavior under load.',
      'Ensure upstream keep-alive timeouts exceed the load balancer idle timeout to eliminate 502 Bad Gateway races.',
      'Verify multi-AZ target balancing and circuit-breaking/outlier detection on backend pools.',
    ],
    related: [
      { toId: 'nginx', kind: 'pairs_with' },
      { toId: 'http-networking', kind: 'prerequisite' },
      { toId: 'kubernetes', kind: 'pairs_with' },
      { toId: 'system-design', kind: 'related' },
    ],
    icon: 'Network',
  },
  {
    id: 'rate-limiting',
    name: 'Rate Limiting & Backpressure',
    lexiconName: 'Rate Limiting',
    kind: 'concept',
    categoryIds: ['architecture', 'backend', 'security'],
    aliases: ['throttling', 'token bucket', 'sliding window', 'backpressure', 'circuit breaker'],
    summary:
      'Protecting services and downstream stores from bursts, abuse, and cascading overload using token buckets, load shedding, and bounded queues.',
    description:
      'Rate limiting caps request rates per tenant, IP, or API key (via Token Bucket, Leaky Bucket, or Sliding Window algorithms), while backpressure and load shedding signal callers early (HTTP 429 / 503 + Retry-After) instead of letting unbounded queues exhaust memory and cause tail-latency collapse.',
    whenToUse: [
      'Shielding public APIs, auth endpoints, AI/LLM quotas, and expensive database endpoints from abuse or noisy neighbors.',
      'Applying bounded worker pools and circuit breakers across microservice dependency graphs.',
    ],
    whenNot: [
      'Using local in-memory counters for strict multi-instance billing/quota enforcement without shared Redis/store.',
      'Failing open/closed blindly without differentiating critical idempotent reads from brute-force login endpoints.',
    ],
    pitfalls: [
      {
        title: 'Fixed-window boundary spike (2x burst)',
        detail:
          '100 requests at :59s and 100 at :01s double the intended limit; use token bucket or sliding-window counters.',
      },
      {
        title: 'Non-atomic Redis GET-then-INCR race conditions',
        detail:
          'Concurrent requests bypass limits without an atomic Lua script or single Redis pipeline/INCR+EXPIRE.',
      },
      {
        title: 'Unbounded retry queues amplifying outages',
        detail:
          'Clients retrying 429/503 immediately without respecting Retry-After + jitter create thundering herds.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Compare Token Bucket vs Fixed Window vs Sliding Window Log for distributed rate limiting.',
        notes:
          'Token bucket allows controlled bursts and smooth steady rates with O(1) memory; Fixed window is simple but suffers 2x boundary bursts; Sliding window log is exact but O(N) memory per user.',
      },
      {
        prompt: 'How do backpressure and load shedding prevent Little’s Law queue collapse?',
        notes:
          'Bounding concurrency and rejecting excess work fast with 429/503 keeps active request latency low instead of letting every request time out.',
      },
    ],
    cheatSheet: [
      { term: 'Token Bucket', meaning: 'Refills tokens at rate r up to capacity b; absorbs controlled bursts.' },
      { term: '429 Too Many Requests', meaning: 'HTTP rate-limit status paired with Retry-After and RateLimit-* headers.' },
      { term: 'Little’s Law (L = λW)', meaning: 'Queue depth grows linearly with arrival rate × latency; bound concurrency.' },
      { term: 'Circuit Breaker', meaning: 'Fails fast when downstream error rate exceeds threshold to allow recovery.' },
    ],
    docsUrl: 'https://redis.io/glossary/rate-limiting/',
    usageExamples: [
      {
        title: 'Atomic Redis Lua token-bucket / fixed-window check',
        lang: 'lua',
        code: '-- KEYS[1] = limiter key, ARGV[1] = limit, ARGV[2] = window_sec\nlocal count = redis.call("INCR", KEYS[1])\nif count == 1 then\n  redis.call("EXPIRE", KEYS[1], tonumber(ARGV[2]))\nend\nif count > tonumber(ARGV[1]) then\n  return {0, redis.call("TTL", KEYS[1])}\nend\nreturn {1, tonumber(ARGV[1]) - count}',
        note: 'Executes atomically inside Redis so concurrent requests across replicas never race TTL setup.',
      },
      {
        title: 'Standard 429 response headers',
        lang: 'http',
        code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 12\nRateLimit-Limit: 60\nRateLimit-Remaining: 0\nRateLimit-Reset: 12\nContent-Type: application/problem+json',
        note: 'Gives well-behaved SDKs exact wait durations so they back off cleanly.',
      },
    ],
    reviewPoints: [
      {
        point: 'Algorithm vs state cost',
        detail: 'Token bucket and sliding-window counters balance burst smoothness with O(1) per-key storage.',
      },
      {
        point: 'Key granularity',
        detail: 'Key by authenticated tenant/user + route tier; avoid NAT IP-only limits for logged-in traffic.',
      },
      {
        point: 'Fail-open vs fail-closed',
        detail: 'Choose intentionally per route (fail-closed on auth/billing, fail-open on read APIs if Redis dips).',
      },
      {
        point: 'Bounded concurrency',
        detail: 'Semaphores and queue caps shed excess load before OOM or thread starvation hits.',
      },
    ],
    productionChecklist: [
      'Make distributed rate-limit increments atomic (Redis Lua or DB atomic UPSERT) so concurrent pods cannot race.',
      'Return HTTP 429 with Retry-After and enforce strict request body size limits before parsing.',
      'Define explicit fail-open vs fail-closed policy when the rate-limit store is unreachable.',
    ],
    related: [
      { toId: 'redis', kind: 'pairs_with' },
      { toId: 'distributed-systems', kind: 'related' },
      { toId: 'load-balancing', kind: 'pairs_with' },
      { toId: 'web-security', kind: 'pairs_with' },
    ],
    icon: 'Zap',
  },
];
