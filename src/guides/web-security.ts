import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'web-security',
  reviewed: '2026-12',
  scope: 'Browser security model, common server-side flaws, OWASP Top 10:2025',
  model:
    'Nearly every web vulnerability is one of two mistakes. Either data is treated as instructions: a comment becomes script, a search term becomes SQL, a URL becomes a request inside your network. Or one party acts with another’s authority: a foreign page uses your cookie, a user changes an ID and gets someone else’s invoice. So for any feature ask two questions. Where does untrusted input meet something that interprets it? And whose permission is being used at this moment?',
  concepts: [
    {
      id: 'same-origin-policy',
      title: 'The same-origin policy',
      level: 'core',
      gist: 'A page may send requests almost anywhere, but it may read only what comes from its own origin.',
      body: [
        'An **origin** is scheme, host and port together. `https://app.example.com` and `https://api.example.com` are different origins, and so are the `http` and `https` versions of one host. The browser keeps origins apart, so that a page you opened by accident cannot read your mail in another tab.',
        'What the policy limits is mostly **reading**. A script cannot see the response of a cross-origin request, the DOM of a cross-origin frame or another origin’s storage. **Sending** is largely allowed, because links, images and forms have always crossed origins. That gap is what cross-site request forgery uses.',
        'Embedding is allowed too. A page can include scripts, images and frames from elsewhere. An included script runs with the rights of **your** page, not of the site it came from.',
        'A **site** is a looser idea: the registrable domain plus the scheme. `app.example.com` and `blog.example.com` are the same site but not the same origin. The `SameSite` cookie rule uses site, so a weak subdomain counts as a friend.',
      ],
      table: {
        columns: ['Compared with `https://app.example.com`', 'Same origin', 'Same site'],
        rows: [
          ['`https://app.example.com/other`', 'Yes', 'Yes'],
          ['`https://app.example.com:8443`', 'No, the port differs', 'Yes'],
          ['`https://api.example.com`', 'No, the host differs', 'Yes'],
          ['`http://app.example.com`', 'No, the scheme differs', 'No'],
          ['`https://example.org`', 'No', 'No'],
        ],
      },
      trap: 'Thinking that the policy stops another site from calling your API. It stops that site from reading the answer. A request that changes something has done its work by then.',
      checks: [
        {
          id: 'send-versus-read',
          question:
            'A page on `evil.example` submits a form to your API on another origin. What does the same-origin policy prevent, and what not?',
          answer:
            'The request is sent, because cross-origin form posts are allowed, and it may carry the user’s cookies. The page cannot read the response. So the policy protects data from being read and does not protect you from unwanted actions. Those need cookie rules and a CSRF defence.',
          points: [
            'Cross-origin sending is allowed',
            'Reading the response is blocked',
            'Side effects on the server still happen',
          ],
        },
        {
          id: 'site-versus-origin',
          question:
            'What is the difference between same-origin and same-site, and when does it matter?',
          answer:
            'Origin is scheme, host and port. Site is the scheme and registrable domain, so all subdomains share it. It matters for cookies: `SameSite` treats a request from `blog.example.com` to `app.example.com` as friendly. One vulnerable or abandoned subdomain can then act against the main application.',
          points: [
            'Origin includes host and port',
            'Site is the registrable domain and scheme',
            'SameSite trusts sibling subdomains',
          ],
        },
      ],
    },
    {
      id: 'xss',
      title: 'Cross-site scripting and output encoding',
      level: 'core',
      gist: 'XSS is untrusted text that the browser runs as code in your origin, and the fix depends on where in the page the text lands.',
      body: [
        'Script that runs in your page can do anything your own code can: read what is on screen, call your API as the user, change the login form. **Stored** XSS comes from data you saved, such as a comment. **Reflected** XSS comes straight back from the request. **DOM-based** XSS never touches the server: your own JavaScript takes a value, often from the URL, and hands it to something that parses HTML.',
        'The fix is **output encoding**: turn characters with a meaning into harmless ones for the place where the value is inserted. Each place has its own rules. A value that is safe between two tags can be dangerous in an attribute without quotes, in a link or inside a script block.',
        'Template engines and frameworks encode for normal HTML text and quoted attributes. They do not help when you ask for raw HTML with `innerHTML` or `dangerouslySetInnerHTML`, and most do not judge a user-supplied link. React 19 blocks `javascript:` links, and you should still check the scheme yourself.',
        'If users may write formatted text, run it through a maintained **sanitizer** such as DOMPurify, which removes what can execute. Do not write one with regular expressions.',
      ],
      example: {
        title: 'The same value, a safe sink and an unsafe one',
        lang: 'js',
        code: `const name = new URLSearchParams(location.search).get('name') ?? '';

// Unsafe: the string is parsed as HTML
greeting.innerHTML = \`Hello \${name}\`;

// Safe: the string stays text
greeting.textContent = \`Hello \${name}\`;

// A user-supplied link: allow known schemes only
const url = new URL(profile.website, location.origin);
if (['https:', 'http:'].includes(url.protocol)) link.href = url.href;`,
        note: 'Nothing about the value changed, only the way it is inserted. Look for the places that parse, called sinks, rather than for suspicious input.',
      },
      trap: 'Cleaning input when it is saved and trusting it from then on. You cannot know then whether it will end up in HTML, a link, JSON or an email. Store what the user wrote, and encode when you output it.',
      checks: [
        {
          id: 'react-and-xss',
          question: 'React escapes values in JSX. How can a React application still have XSS?',
          answer:
            'Through the places where escaping does not apply: `dangerouslySetInnerHTML`, direct use of `innerHTML` through a ref, a third-party widget that writes HTML, data printed into a script tag on the server, or user-controlled URLs. A compromised dependency also runs in your origin. Review those sinks and sanitize any HTML you must accept.',
          points: [
            'Raw HTML escape hatches',
            'Direct DOM access and libraries',
            'URLs and inline script data',
            'Sanitize when HTML is required',
          ],
        },
        {
          id: 'validate-or-encode',
          question:
            'A colleague proposes to prevent XSS by rejecting input that contains `<` or `script`. What is your answer?',
          answer:
            'It blocks honest text and misses attacks, because many payloads use event attributes, links or encodings without those characters. The danger depends on where the value is inserted, so encode at output for that context. Input validation is still useful for form and length, but it is not the defence against XSS.',
          points: [
            'Block lists miss variants',
            'They break legitimate input',
            'Encode for the output context',
            'Validation is a separate concern',
          ],
        },
      ],
    },
    {
      id: 'injection',
      title: 'Injection into databases and shells',
      level: 'core',
      gist: 'Injection happens when input is glued into a command string, and it stops when structure and values travel separately.',
      body: [
        'If you build SQL by joining strings, a quote in the input can end the value and begin new syntax. The database cannot tell your part from the user’s part. Escaping by hand tries to repair that and is easy to get wrong.',
        '**Parameterized queries** remove the problem. The query text has placeholders and the values are sent beside it, so a value can never become syntax. This holds for every input, also for data that already sits in your database, because someone put it there.',
        'Placeholders work only for values. A column name, a table name or `ASC` and `DESC` cannot be a parameter. For those, map the input to a fixed list of names in your code.',
        'The same idea applies elsewhere. For system commands, call the program with a list of arguments and no shell. For NoSQL, check that a value is a string and not an object with operators. A prompt to a language model has the same weakness and **no** equivalent of parameters, so limit what the model is allowed to do.',
      ],
      example: {
        title: 'Values as parameters, names from a list',
        lang: 'js',
        code: `const SORT = { newest: 'created_at DESC', price: 'price ASC' };

export function searchProducts(db, term, sort) {
  const orderBy = Object.hasOwn(SORT, sort) ? SORT[sort] : SORT.newest;
  return db.query(
    \`SELECT id, name, price FROM products
     WHERE name ILIKE $1 ORDER BY \${orderBy} LIMIT 50\`,
    [\`%\${term}%\`],
  );
}`,
        note: 'The term is always sent as $1. The only text placed into the SQL comes from the SORT object, so the user picks a key and never writes the clause.',
      },
      trap: 'Trusting the ORM completely. Its normal methods use parameters, but every ORM has a raw query function, and that is exactly where people join strings again.',
      checks: [
        {
          id: 'dynamic-order-by',
          question:
            'The API accepts `?sort=price&dir=desc`. You use parameterized queries everywhere. How do you build the `ORDER BY` safely?',
          answer:
            'Placeholders cannot stand for identifiers or keywords, so parameters do not help here. Map the input to an allowed list in code: `price` to a known column, and the direction to `ASC` or `DESC`. Unknown values get a default or a 400 response. The user’s text never enters the SQL.',
          points: [
            'Parameters bind values only',
            'Allowlist for columns and direction',
            'Reject or default unknown keys',
          ],
        },
        {
          id: 'why-parameters-work',
          question:
            'Why is a parameterized query safe, when escaping quotes is not a good enough defence?',
          answer:
            'With parameters the database receives the query structure and the values separately, so input is never parsed as SQL. Escaping still sends one string and relies on covering every character set, quoting style and place, including numbers without quotes. Missing one spot is enough.',
          points: [
            'Structure and data are separate',
            'The value is never parsed as syntax',
            'Escaping depends on context and discipline',
          ],
        },
      ],
    },
    {
      id: 'cookies-and-sessions',
      title: 'Cookies, sessions and where the token lives',
      level: 'core',
      gist: 'A session cookie should be unreadable to scripts, sent only over HTTPS, limited across sites and bound to one host.',
      body: [
        'After login the browser holds something that proves who the user is. With a cookie, the browser attaches it by itself. `HttpOnly` hides it from JavaScript. `Secure` allows it only over HTTPS. `SameSite` limits when other sites cause it to be sent. The `__Host-` name prefix makes the browser insist on `Secure`, `Path=/` and no `Domain`, so a subdomain cannot plant one.',
        'A token in `localStorage` is readable by any script on the page, so one XSS flaw lets an attacker copy it and use it from anywhere. An `HttpOnly` cookie cannot be copied. The attacker can still act through the open page, so the cookie reduces the damage and does not fix XSS.',
        'Create a **new session ID at login** and whenever rights increase. Otherwise an attacker who managed to set the ID beforehand shares the session afterwards. This is called session fixation.',
        'A session ID points to state on the server, and deleting that state ends the session. A signed token such as a JWT is valid until it expires, whatever the server thinks. If you use one, keep it short-lived, and keep a refresh token that you can revoke.',
      ],
      example: {
        title: 'A session cookie',
        lang: 'http',
        code: `Set-Cookie: __Host-session=4f9c1e...; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800`,
        note: 'Lax still sends the cookie when the user follows a link to your site. With Strict they would seem to be logged out on arrival.',
      },
      trap: 'Setting `Domain=example.com` out of habit. The cookie is then sent to every subdomain, including the marketing site and the forgotten test server. Leave `Domain` out, and it stays on one host.',
      checks: [
        {
          id: 'cookie-or-local-storage',
          question:
            'Where do you store the session token of a single-page application, in `localStorage` or in a cookie?',
          answer:
            'In an `HttpOnly`, `Secure`, `SameSite` cookie. Scripts can read `localStorage`, so one XSS bug lets an attacker take the token away. A cookie cannot be read, but it is sent automatically, so you need CSRF protection. XSS remains serious in both cases.',
          points: [
            'localStorage is readable by any script',
            'HttpOnly prevents copying the token',
            'Cookies need CSRF protection',
            'Neither one fixes XSS',
          ],
        },
        {
          id: 'logout-with-jwt',
          question:
            'A user clicks "log out everywhere", and you use stateless JWTs that last 24 hours. What is the problem, and how do you solve it?',
          answer:
            'A signed token stays valid until it expires, so deleting it in one browser changes nothing for a copy. Make access tokens last minutes, and keep refresh tokens on the server so they can be revoked. For instant effect, check a session version or a deny list, which brings back some state.',
          points: [
            'Signature checks do not know about logout',
            'Short access tokens',
            'Revocable refresh tokens on the server',
            'Instant revocation needs state',
          ],
        },
      ],
    },
    {
      id: 'csrf',
      title: 'Cross-site request forgery',
      level: 'core',
      gist: 'In CSRF another site makes the browser send a request to yours, and the cookie that comes along makes it look intended.',
      body: [
        'Three conditions make it work. The request changes something. The server recognizes the user only by something the browser adds automatically, usually a cookie. And the attacker can predict all other parts of the request. Break any one of them and the attack fails.',
        'The classic defence is a **CSRF token**: an unguessable value that the page sends along with the request. Another site cannot read your page, so it cannot know the value. Most server frameworks have this built in.',
        'Browsers now also tell you where a request comes from. The `Sec-Fetch-Site` header says `same-origin`, `same-site`, `cross-site` or `none`, and a page cannot forge it. Rejecting cross-site requests that change state is a simple check. Compare the `Origin` header when it is missing.',
        '`SameSite=Lax` keeps the cookie out of most cross-site requests and is a good second layer. It still sends the cookie on top-level `GET` navigation, and it trusts sibling subdomains. So never change state on `GET`, and do not rely on it alone.',
      ],
      example: {
        title: 'Reject requests that come from elsewhere',
        lang: 'js',
        code: `const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

export function sameOriginOnly(req, res, next) {
  if (SAFE.has(req.method)) return next();
  const site = req.headers['sec-fetch-site'];
  const allowed = site
    ? site === 'same-origin'
    : req.headers.origin === 'https://app.example.com';
  if (!allowed) return res.status(403).end();
  next();
}`,
        note: 'The check fails closed: if neither header proves the origin, the request is refused. Clients that are not browsers should use a separate route with token authentication.',
      },
      trap: 'Believing that an API which accepts only JSON is safe. If the server parses the body without checking `Content-Type`, a form can send JSON-looking text as `text/plain` without a preflight. Enforce the type.',
      checks: [
        {
          id: 'is-samesite-enough',
          question:
            'All your session cookies are `SameSite=Lax`. Do you still need CSRF protection?',
          answer:
            'Yes, as a layer you control. Lax sends the cookie on top-level `GET` requests, so a state change on `GET` is open. It treats all subdomains as friendly, so one weak subdomain can attack. Add a token or check `Sec-Fetch-Site` and `Origin` on every request that changes something.',
          points: [
            'Top-level GET still carries the cookie',
            'Sibling subdomains are trusted',
            'Add a token or an origin check',
            'Never change state on GET',
          ],
        },
        {
          id: 'csrf-with-bearer-token',
          question:
            'An API authenticates with an `Authorization: Bearer` header that your JavaScript adds. Does it need CSRF protection?',
          answer:
            'No. CSRF depends on the browser adding the credential automatically, and it does not do that for this header. A foreign page would have to know the token, and a custom header also triggers a CORS preflight. The cost is that the token must be kept where scripts can reach it, so XSS matters more.',
          points: [
            'No automatically attached credential',
            'The attacker cannot add the header',
            'The risk moves to XSS and token storage',
          ],
        },
      ],
    },
    {
      id: 'cors',
      title: 'CORS opens a door, it does not close one',
      level: 'core',
      gist: 'CORS is how a server tells the browser which other origins may read its responses. It loosens the same-origin policy and protects nothing.',
      body: [
        'Without CORS headers, scripts from other origins cannot read your responses. With `Access-Control-Allow-Origin` you name an origin that may. The **browser** enforces this. A script on a server, `curl` or a mobile app ignores it, so CORS is no replacement for authentication.',
        'A request that a plain form could not send, for example one with JSON or a custom header, is announced first. The browser sends an `OPTIONS` **preflight** and continues only if the server agrees. Simple requests go out directly, and only their response is held back.',
        'Cookies need more: the page asks with `credentials: "include"`, and the server answers `Access-Control-Allow-Credentials: true` with one exact origin. The wildcard `*` is not accepted together with credentials.',
        'The dangerous mistake is copying whatever `Origin` arrives into the answer and allowing credentials. Any website can then read your users’ data as them. Compare with an exact list, and add `Vary: Origin` so that caches keep the answers apart.',
      ],
      example: {
        title: 'An exact list',
        lang: 'js',
        code: `const ALLOWED = new Set(['https://app.example.com', 'https://admin.example.com']);

export function cors(req, res, next) {
  const origin = req.headers.origin;
  res.vary('Origin');
  if (ALLOWED.has(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method !== 'OPTIONS') return next();
  res.set('Access-Control-Allow-Methods', 'GET, POST, DELETE');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.status(204).end();
}`,
        note: 'Tests such as origin.endsWith("example.com") also accept notexample.com, and startsWith accepts example.com.evil.test. An exact comparison has no such gaps.',
      },
      trap: 'Reading every "blocked by CORS policy" message as a CORS problem. If the server crashes, its error page often lacks the headers, and the browser reports that. Look at the status code of the request first.',
      checks: [
        {
          id: 'curl-works-browser-fails',
          question:
            'A request works in `curl` and fails in the browser with a CORS error. Explain, and say what you would not do.',
          answer:
            'Only browsers enforce CORS. The server either did not answer the preflight or did not name this origin, so the browser hides the response. Add the exact origin on the server, or call through your own backend. I would not reflect any origin, and I would not use `no-cors`, which only gives an unreadable response.',
          points: [
            'CORS is enforced by browsers only',
            'Preflight or allowed origin is missing',
            'Fix it on the server or through a proxy',
            'Do not reflect every origin',
          ],
        },
        {
          id: 'cors-as-protection',
          question:
            'Someone says "our API is protected by CORS, only our frontend can call it". What is wrong with that?',
          answer:
            'CORS decides which web pages may read responses in a browser. It does not stop scripts, servers or other tools, and simple cross-origin requests still reach the server and have effects. Restricting callers requires authentication, authorization on each request and rate limits.',
          points: [
            'Not enforced outside browsers',
            'Simple requests still arrive',
            'Authentication and authorization do the protecting',
          ],
        },
      ],
    },
    {
      id: 'access-control',
      title: 'Broken access control',
      level: 'core',
      gist: 'Being logged in says who you are, and every single request must also check whether you may touch this particular object.',
      body: [
        'This is first in the OWASP Top 10, and the usual form is simple. The API offers `/invoices/1041`, a user asks for `/invoices/1042`, and the server checks only that they are logged in. This is called **IDOR**, insecure direct object reference, or broken object-level authorization.',
        'The check belongs on the server, next to the data. A hidden button is not a rule. The most reliable form puts the owner into the query, so a missing check returns nothing in place of too much.',
        'There are other levels. **Function level**: can a normal user call the admin endpoint? **Field level**: if you copy the request body into the record, a user can add `role: "admin"`, which is called **mass assignment**. Accept only listed fields, and return only listed fields.',
        'Deny by default. A new endpoint without a policy should fail and not be open. Then test it: for each endpoint, call it as another user and as nobody. This finds more than reading code.',
      ],
      example: {
        title: 'Put the owner into the query',
        lang: 'js',
        code: `// Weak: any logged-in user can load any invoice
const weak = await db.query('SELECT * FROM invoices WHERE id = $1', [req.params.id]);

// Better: the condition is part of the lookup
const { rows } = await db.query(
  'SELECT id, total, status FROM invoices WHERE id = $1 AND org_id = $2',
  [req.params.id, req.session.orgId],
);
if (rows.length === 0) return res.status(404).end();`,
        note: 'The organization comes from the session, never from the request. A 404 for both cases does not reveal which invoice numbers exist.',
      },
      trap: 'Replacing numeric IDs with UUIDs and calling it fixed. Guessing gets harder, but IDs leak through links, logs and shared pages, and whoever has one still gets the data.',
      checks: [
        {
          id: 'uuid-instead-of-check',
          question:
            'After an IDOR report, a teammate switches the IDs to random UUIDs. Is the issue solved?',
          answer:
            'No. The missing check is still missing. UUIDs make guessing impractical, but IDs appear in URLs, emails, logs and other API responses, and anyone who has one gets in. Add an ownership check to every read and write, ideally inside the query, and a test that tries as another user.',
          points: [
            'Unguessable is not authorized',
            'IDs leak',
            'Check ownership on each request',
            'Add a test with a second user',
          ],
        },
        {
          id: 'mass-assignment',
          question:
            'An endpoint does `user.update(req.body)`. What can go wrong, and what do you change?',
          answer:
            'The caller chooses the fields. Adding `role`, `orgId` or `emailVerified` to the body may raise their rights or move data between tenants. Validate against a schema with only the allowed fields and pass that result on. Changes to sensitive fields get their own endpoint with their own permission.',
          points: [
            'The client controls which fields are written',
            'Privilege escalation through extra fields',
            'Allowlist fields with a schema',
          ],
        },
      ],
    },
    {
      id: 'content-security-policy',
      title: 'Content Security Policy',
      level: 'production',
      gist: 'A policy tells the browser which scripts may run, so an injected one is refused even if your encoding failed.',
      body: [
        'CSP is a response header and a **second** line of defence. It does not remove the injection. It limits what the injected markup can do.',
        'The strong form uses a **nonce**. For each response the server creates a random value, puts it in the header and on its own script tags. An injected script does not have it and is not run. Inline event handlers and `javascript:` links are blocked as well.',
        'The weak form is a list of allowed hosts. Such lists grow, and one entry that serves scripts anyone can influence, such as a public CDN with every npm package, makes the policy useless. `unsafe-inline` has the same effect, because inline script is what most injections produce.',
        '`strict-dynamic` lets a trusted script load more scripts, which tag managers and bundlers need. With static pages, use **hashes** of the scripts in place of nonces, and never let a shared cache store a page that contains a nonce.',
      ],
      example: {
        title: 'A strict policy, first as a report',
        lang: 'http',
        code: `Reporting-Endpoints: csp="https://example.com/csp-reports"
Content-Security-Policy-Report-Only: script-src 'nonce-r4nd0mPerResponse' 'strict-dynamic';
  object-src 'none'; base-uri 'none'; frame-ancestors 'self'; report-to csp`,
        note: 'Report-only sends violations and blocks nothing. Read the reports, fix your own inline handlers, then send the same policy as Content-Security-Policy. The header is wrapped here and is one line in practice.',
      },
      trap: 'Adding `unsafe-inline` to `script-src` because something broke, and keeping the header for the audit. The scanner is satisfied, and an injected inline script runs as before.',
      checks: [
        {
          id: 'nonce-over-allowlist',
          question: 'Why is a nonce-based policy preferred over a list of allowed script hosts?',
          answer:
            'A list trusts everything a host serves, and a public CDN or an old endpoint on it may serve script an attacker can choose. Lists also grow until they mean little. A nonce trusts single script tags that your server marked for this response, which an injected tag cannot copy without knowing the value.',
          points: [
            'Hosts serve more than you intended',
            'A nonce marks exact tags per response',
            'It must be random and never cached',
          ],
        },
        {
          id: 'csp-rollout',
          question:
            'How would you introduce a CSP on a ten-year-old application without breaking it?',
          answer:
            'Start with `Content-Security-Policy-Report-Only` and collect violations from real users. Move inline handlers into files, add nonces to the remaining script tags, and use `strict-dynamic` for tags that load others. Then enforce, starting with a few routes, and keep the reports on so you notice regressions.',
          points: [
            'Report-only first',
            'Refactor inline handlers and eval',
            'Enforce step by step',
            'Keep monitoring reports',
          ],
        },
      ],
    },
    {
      id: 'headers-and-framing',
      title: 'Security headers and clickjacking',
      level: 'production',
      gist: 'A few response headers switch on protections the browser already has, and each one answers one specific attack.',
      body: [
        '**Clickjacking** loads your page in an invisible frame above a harmless-looking one, so the user clicks your button without seeing it. The request is genuine, and a CSRF token does not help. Decide who may frame you with `frame-ancestors` in the CSP. The older `X-Frame-Options` does a simpler version of the same.',
        '**HSTS** makes the browser use only HTTPS for your host from the first secure visit on, and it removes the option to click past a certificate warning. Begin with a short `max-age`. You cannot take it back quickly, and with `includeSubDomains` it applies to every internal host under that name.',
        '`X-Content-Type-Options: nosniff` stops the browser from guessing types, so an uploaded text file is not treated as a page. `Referrer-Policy` controls how much of your URL is sent to other sites. Browsers already default to sending only the origin across origins. `Permissions-Policy` turns off features such as the camera, also for frames you embed.',
        'Set these in one place, the proxy or a shared middleware, so that error pages and static files have them too.',
      ],
      table: {
        columns: ['Header', 'Stops', 'Common value'],
        rows: [
          ['`Content-Security-Policy: frame-ancestors`', 'Clickjacking', "`'self'` or `'none'`"],
          [
            '`Strict-Transport-Security`',
            'Downgrade to HTTP',
            '`max-age=31536000; includeSubDomains`',
          ],
          ['`X-Content-Type-Options`', 'Type guessing', '`nosniff`'],
          ['`Referrer-Policy`', 'Leaking URLs', '`strict-origin-when-cross-origin`'],
          ['`X-XSS-Protection`', 'Nothing today, it is obsolete', 'Leave it out or set `0`'],
        ],
      },
      trap: "Expecting `default-src 'none'` to cover framing. `frame-ancestors` does not fall back to `default-src`, so without its own entry anyone can still embed your page.",
      checks: [
        {
          id: 'clickjacking-and-tokens',
          question:
            'Your forms have CSRF tokens. Why does clickjacking still work, and what stops it?',
          answer:
            'The framed page is your real page, with a real token and a real click by the user, so the server sees a valid request. The user was only misled about where they clicked. Forbid framing with `frame-ancestors`, and send the session cookie as `SameSite` so a foreign frame is not logged in.',
          points: [
            'The request is genuine, including the token',
            'Restrict framing with frame-ancestors',
            'SameSite cookies are absent in foreign frames',
          ],
        },
        {
          id: 'hsts-risk',
          question: 'What does HSTS protect against, and why should you roll it out carefully?',
          answer:
            'It prevents a first plain HTTP request from being intercepted, because the browser upgrades to HTTPS itself. The browser remembers it for `max-age`, so a host that cannot do HTTPS becomes unreachable, and with `includeSubDomains` that includes forgotten ones. Start with minutes, check all subdomains, then raise it to a year.',
          points: [
            'Forces HTTPS before any request leaves',
            'Remembered by the browser until it expires',
            'Subdomains without HTTPS break',
            'Increase max-age in steps',
          ],
        },
      ],
    },
    {
      id: 'ssrf',
      title: 'Server-side request forgery',
      level: 'production',
      gist: 'If your server fetches a URL that a user supplies, the user is making requests from inside your network.',
      body: [
        'Webhooks, link previews, image imports and PDF generators all fetch addresses for users. Your server can reach things the user cannot: internal services without login, a database admin page, the cloud provider’s metadata address `169.254.169.254`, which can hand out credentials.',
        'Checking the text of the URL is not enough. A name under the attacker’s control can point to an internal address. The same address can be written in several ways. A public page can answer with a redirect to an internal one. And DNS can give one answer for your check and another for the request, which is called **DNS rebinding**.',
        'If you know the partners, use an exact list of hosts. If any public address must work, check the **resolved IP address at the moment of connecting**, allow only `https`, and do not follow redirects without checking again.',
        'Then assume the check fails. Run the fetcher in its own network segment without access to internal services, and require session tokens for cloud metadata. Do not return raw responses or detailed errors to the user.',
      ],
      example: {
        title: 'Check the address that is really used',
        lang: 'js',
        code: `import { lookup } from 'node:dns';
import https from 'node:https';
import { BlockList, isIP, isIPv4 } from 'node:net';

const internal = new BlockList();
for (const range of ['0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8',
  '169.254.0.0/16', '172.16.0.0/12', '192.168.0.0/16', '::/127', 'fc00::/7', 'fe80::/10']) {
  const [net, bits] = range.split('/');
  internal.addSubnet(net, Number(bits), isIPv4(net) ? 'ipv4' : 'ipv6');
}

function publicLookup(host, options, done) {
  lookup(host, { ...options, all: true }, (err, found) => {
    if (err) return done(err);
    if (found.some((a) => internal.check(a.address, a.family === 4 ? 'ipv4' : 'ipv6'))) {
      return done(new Error('internal address'));
    }
    if (options.all) return done(null, found);
    done(null, found[0].address, found[0].family);
  });
}

export function getPublic(input) {
  const url = new URL(input);
  const host = url.hostname.replace(/^\\[|\\]$/g, '');
  if (url.protocol !== 'https:' || isIP(host)) throw new Error('URL not allowed');
  return https.get(url, { lookup: publicLookup, timeout: 5000 });
}`,
        note: 'The socket uses the address this lookup returned, so there is no second DNS answer to swap in. https.get does not follow redirects. The list is a sample; keep network rules as well.',
      },
      trap: 'Blocking the strings `localhost` and `127.0.0.1`. `https://2130706433/` is the same address written as a number, and any domain can have a DNS record that points to it.',
      checks: [
        {
          id: 'url-check-bypass',
          question:
            'You resolve the hostname, see a public address, and then fetch the URL. How can the request still end up inside your network?',
          answer:
            'Between the check and the request the name is resolved again, and the attacker’s DNS server can return an internal address the second time. A redirect can do the same. Connect to the address you checked, treat each redirect as a new URL, and block internal ranges in the network.',
          points: [
            'DNS rebinding between check and use',
            'Redirects to internal addresses',
            'Pin the checked address',
            'Egress rules as a second layer',
          ],
        },
        {
          id: 'design-webhooks',
          question: 'Customers can register webhook URLs. Which protections do you design in?',
          answer:
            'Accept only `https`, reject internal addresses at connection time, and do not follow redirects. Send from an isolated worker with no internal access, with timeouts, size limits and rate limits per customer. Show only the status, not the response body. Sign each payload, so the receiver can verify that it came from you.',
          points: [
            'Address check when connecting, no redirects',
            'Isolated egress',
            'Timeouts and rate limits',
            'Do not echo responses',
            'Sign the payload',
          ],
        },
      ],
    },
    {
      id: 'file-uploads',
      title: 'File uploads',
      level: 'production',
      gist: 'An upload is untrusted input that you store, process and serve, and each of the three steps has its own risk.',
      body: [
        '**Storing**: never use the client’s filename as a path, because it can contain `../` or overwrite something. Generate a name and keep the original only as text. Limit size and count before reading the whole body.',
        '**Processing**: the extension and the `Content-Type` are claims by the sender. Allow a short list of types and check the content itself. For images, decode and write a new file, which removes extra data and metadata such as location. Image and document libraries have had serious bugs, so run them in an isolated worker with limits on memory and time.',
        '**Serving**: a file with HTML or SVG opened on your origin can run script as your site. Serve uploads from a **separate domain** that has no cookies, with a fixed content type, `nosniff`, and `Content-Disposition: attachment` for everything you do not need to show.',
        'Uploads can go directly to object storage with a short-lived signed URL, so large files bypass your servers. Then treat the object as unchecked until a worker has looked at it, and check who may download it like any other data.',
      ],
      trap: 'Allowing SVG as "just an image". It is a document format that can contain script. Inside an `img` tag that script does not run, but opened by its own URL it does.',
      checks: [
        {
          id: 'svg-avatar',
          question:
            'Users can upload SVG logos, which are served from `app.example.com/uploads`. What is the risk, and what do you do?',
          answer:
            'An SVG can contain script. If a victim opens the file’s URL, it runs in the origin of the application and can act as that user. Convert to PNG or sanitize, serve uploads from a separate domain without cookies, and add `nosniff` and an attachment disposition.',
          points: [
            'SVG is active content',
            'It runs in the origin that serves it',
            'Separate domain for uploads',
            'Convert, sanitize or force a download',
          ],
        },
        {
          id: 'trust-content-type',
          question:
            'The upload endpoint checks that `Content-Type` starts with `image/`. Why is that not enough?',
          answer:
            'The client writes that header, so it proves nothing. Allow specific formats, check the file’s real content by decoding it, and write out a new file. Also limit the size, generate the filename, and serve it with a type you set yourself. Decoding belongs in an isolated process.',
          points: [
            'The header is set by the sender',
            'Decode and re-encode images',
            'Generated name and size limit',
            'Serve with your own content type',
          ],
        },
      ],
    },
    {
      id: 'secrets-in-the-client',
      title: 'Secrets, bundles and leaked keys',
      level: 'production',
      gist: 'Everything you send to a browser or a mobile app is public, so a secret is only a secret if it never leaves the server.',
      body: [
        'Minified code is still readable, and requests are visible in the browser’s tools. Build tools make mistakes easy: a variable that starts with `NEXT_PUBLIC_` or `VITE_` is copied into the bundle as text.',
        'Some keys are **meant** to be public: a payment provider’s publishable key, a map key, an analytics ID. They identify you and grant little. Limit them by domain and quota on the provider’s side. If a key can read or change private data, it belongs on the server, and the browser calls your endpoint, which checks the user first.',
        'If a secret ends up in Git, in a log or in a bundle, treat it as stolen. **Replace it first**, then look at how it was used, then clean up. Removing it in a new commit does nothing, because it stays in the history and in every clone.',
        'Reduce how much a leak is worth: one key per service and environment, the smallest rights, short lifetimes, and where possible no stored key at all, with workload identity in its place. Scan for secrets before the push.',
      ],
      trap: 'Hiding a key by splitting or encoding it in the frontend. The code that puts it together ships as well, and the finished key is in the request anyway.',
      checks: [
        {
          id: 'third-party-api-key',
          question:
            'The frontend needs data from a paid API that uses one secret key. How do you build it?',
          answer:
            'Keep the key on the server. The browser calls my endpoint, which checks the user, validates the parameters and calls the paid API. Add caching and a limit per user, or the endpoint becomes a free proxy. If the provider offers short-lived tokens for clients, the server can issue those.',
          points: [
            'The browser never sees the key',
            'Authenticate and validate in the backend',
            'Limits, so it is not an open proxy',
            'Short-lived client tokens if available',
          ],
        },
        {
          id: 'key-in-git',
          question:
            'You notice that a production key was pushed to a public repository an hour ago. What do you do, in order?',
          answer:
            'Revoke and replace the key at once, because bots find such keys quickly. Then check the provider’s logs for use, and widen the investigation if there was any. After that remove it from the history, tell the people affected, and add secret scanning before push. Deleting the commit first only loses time.',
          points: [
            'Rotate before anything else',
            'Check for misuse',
            'Cleaning the history does not undo the leak',
            'Prevent it with scanning',
          ],
        },
      ],
    },
    {
      id: 'supply-chain',
      title: 'Dependencies and third-party scripts',
      level: 'staff',
      gist: 'A package you install and a script you embed run with your rights, so their authors’ security is part of yours.',
      body: [
        'There are three moments of risk. At **install** time a package can run scripts on your laptop and on the build server, where the deploy keys are. At **build** time it can change the output. At **run** time it can read whatever your application reads. A direct dependency brings many others you never chose.',
        'Make builds repeatable: commit the lockfile and install with `npm ci`, which fails if the lockfile and manifest disagree. Block install scripts with `ignore-scripts` and allow the few that need them. Many malicious releases are found within days, so waiting avoids them: npm’s `min-release-age` skips versions younger than a number of days.',
        'Limit what a bad package could reach. The job that installs and tests should not hold the credentials that deploy. Prefer short-lived identity tokens over stored ones.',
        'A third-party tag on your page is the same problem in the browser. It runs in your origin and can read forms. For a fixed file, **Subresource Integrity** makes the browser refuse changed content. It cannot be used for scripts that change at will. Keep those off pages with passwords or payments, or put them in a sandboxed frame on another origin.',
      ],
      example: {
        title: 'A fixed file from another host',
        lang: 'html',
        code: `<script
  src="https://cdn.example.com/chart-4.2.1.min.js"
  integrity="sha384-REPLACE_WITH_THE_REAL_HASH"
  crossorigin="anonymous"></script>`,
        note: 'If the file on the CDN changes by one byte, the browser does not run it. crossorigin is required, because the browser must be allowed to read the file to hash it.',
      },
      trap: 'Treating `npm audit` as the whole answer. It reports known vulnerabilities, many of which your code never reaches, and it says nothing about a release that turned malicious this morning.',
      checks: [
        {
          id: 'compromised-package',
          question:
            'News breaks that a popular npm package had a malicious release for six hours. What do you check, and what would have limited the damage?',
          answer:
            'Search lockfiles and build logs for that version, on CI and on laptops. If it was installed, treat every secret on those machines as stolen and replace them, then rebuild. A lockfile with `npm ci`, blocked install scripts, a waiting period for new versions and CI jobs without deploy keys would have limited it.',
          points: [
            'Find where that version was installed',
            'Rotate secrets reachable from there',
            'Lockfile, ignore-scripts and minimum age',
            'Separate install from deploy credentials',
          ],
        },
        {
          id: 'tag-manager-risk',
          question:
            'Marketing wants a tag manager on every page, including checkout. How do you argue, and what do you offer?',
          answer:
            'Whoever can edit the tag manager can run code on our origin, with access to forms and sessions and without review. That makes a marketing login as powerful as a deploy. Offer it on content pages only, with few editors and strong login, and send checkout events from our server.',
          points: [
            'Third-party code has first-party rights',
            'It bypasses code review',
            'Keep it off sensitive pages',
            'Server-side events as the alternative',
          ],
        },
      ],
    },
    {
      id: 'threat-modelling',
      title: 'Threat modelling out loud',
      level: 'staff',
      gist: 'Draw what you are building, mark where trust changes, ask what can go wrong there, and spend effort on the worst few answers.',
      body: [
        'Four questions structure the work. What are we building? What can go wrong? What will we do about it? Did we do a good job? In an interview, saying them aloud shows a method in place of a list of attacks.',
        'Begin with **what is worth protecting**: money, personal data, the ability to act as someone. Draw the parts and the data that flows between them. Mark each **trust boundary**, a place where data moves from a less trusted to a more trusted part, such as browser to API or webhook to worker. Problems gather there.',
        'STRIDE helps you avoid forgetting a kind of threat. Go through its six words at each boundary. Then rank by likelihood and impact, because you cannot fix everything, and say which risk you accept.',
        'Good answers prefer to remove a risk over guarding it. Data you do not store cannot leak. After that come prevention, then detection and response. Say what you would log, and who would notice.',
      ],
      table: {
        columns: ['STRIDE', 'Question', 'In a password reset'],
        rows: [
          ['Spoofing', 'Can someone pose as another?', 'Guess or steal the reset link'],
          ['Tampering', 'Can data be changed?', 'Change the account ID in the request'],
          ['Repudiation', 'Can an action be denied?', 'No record of who reset it'],
          ['Information disclosure', 'Can data leak?', 'The reply reveals which emails exist'],
          ['Denial of service', 'Can it be made unusable?', 'Flood an inbox with reset mails'],
          ['Elevation of privilege', 'Can rights be gained?', 'Old sessions stay valid afterwards'],
        ],
      },
      trap: 'Listing twenty attacks with equal weight. The interviewer wants to see priorities. Name the two or three that would really hurt this system, explain why, and then mention that there are others.',
      checks: [
        {
          id: 'password-reset-review',
          question: 'Review a "forgot password" feature. What do you make sure of?',
          answer:
            'The token is long, random, single-use, short-lived and stored hashed. The reply and its timing are the same whether or not the account exists. The link uses a configured host, not the `Host` header. Requests are rate limited. After a reset, existing sessions end and the user is notified.',
          points: [
            'Strong single-use token that expires',
            'No account enumeration',
            'Do not build links from the Host header',
            'Rate limit',
            'End sessions and notify',
          ],
        },
        {
          id: 'threat-model-in-interview',
          question:
            'An interviewer says: "Here is our file-sharing feature. How would you secure it?" How do you start?',
          answer:
            'I clarify what is shared, with whom, and what would hurt most if it leaked. Then I draw the flow and mark the trust boundaries: upload, processing, link access. At each I ask what can go wrong, rank the results, and propose controls for the top ones: authorization on download, expiring links, isolated processing, an audit log.',
          points: [
            'Assets and users first',
            'Data flow and trust boundaries',
            'Rank before proposing controls',
            'Name the accepted risks',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Defaults beat vigilance',
      detail:
        'Teams that rarely have injection or XSS bugs are not more careful, they work in a framework where the safe way is the short way. Put effort into removing the unsafe option: a query helper that takes only parameters, a route that fails without a policy, a lint rule for raw HTML.',
    },
    {
      title: 'Most serious bugs are dull',
      detail:
        'Clever payloads get the attention, but real incidents are often a missing ownership check, a leaked key or an admin page left open. In a review, begin by calling each endpoint as a different user. It takes minutes and finds what scanners cannot understand.',
    },
    {
      title: 'Say what a control does not do',
      detail:
        'A strong answer names the limit along with the control: HttpOnly stops theft of the token but not use of the open page, CSP limits an injection but does not remove it. Knowing where one layer ends is why the next one exists, and interviewers listen for that.',
    },
  ],
};
