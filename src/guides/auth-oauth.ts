import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'auth-oauth',
  reviewed: '2026-12',
  scope: 'Web sign-in, OAuth 2.0 with RFC 9700, OpenID Connect and passkeys',
  model:
    'Every request has to answer two questions: who is this, and may they do this. Signing in answers the first once and hands out a credential, such as a session cookie or a token, that stands for the answer. From then on, whoever holds the credential is treated as that user. So most of this topic is about credentials: how they are issued to the right party, what exactly they allow, where they are kept, how long they live, and how you take them back.',
  concepts: [
    {
      id: 'authn-vs-authz',
      title: 'Authentication and authorization',
      level: 'core',
      gist: 'Authentication establishes who is calling; authorization decides, for each action and each object, whether that caller may do it.',
      body: [
        '**Authentication** happens rarely, at sign-in or when a token is checked. Its result is an identity. **Authorization** happens on every request, and its input is that identity, the action, and the object. A correct answer to the first question says nothing about the second.',
        'In HTTP, 401 means that authentication is missing or failed, and 403 means that the identity is known and the answer is no.',
        'Authentication rests on **factors**: something you know, something you have, something you are. Two passwords are still one factor. What matters most today is whether a method resists **phishing**. A code from an app can be typed into a fake page and passed on within seconds. A passkey cannot.',
        'Identity can also come from another party. With **single sign-on** an identity provider checks the user and gives your application a signed statement. You no longer store passwords, but you still decide what the user may do in your product.',
      ],
      trap: 'Checking permission only in the interface. Hiding the "Delete" button does not protect the endpoint behind it. Every rule has to be enforced on the server. The interface only avoids offering things that would fail.',
      checks: [
        {
          id: 'authn-authz-bug',
          question:
            'Give an example of a bug where authentication is correct and authorization is wrong.',
          answer:
            'A signed-in user changes the ID in `/api/invoices/1001` to 1002 and sees another company’s invoice. The token is genuine, but nobody checked that this invoice belongs to the caller. The check has to be made per object on the server, best as part of the query, and be tested with two accounts.',
          points: [
            'Identity was verified correctly',
            'Nobody asked whether this object is theirs',
            'Enforce it on the server, per object',
          ],
        },
        {
          id: 'mfa-phishing',
          question: 'Your users have two-factor codes and still get phished. How?',
          answer:
            'The fake page asks for the password and the code and passes both to the real site at once, or it proxies the whole sign-in and steals the session cookie. Codes prove that you have a device, not that you are on the right site. Passkeys and security keys sign for one specific domain, so a fake domain gets nothing useful.',
          points: [
            'One-time codes can be relayed in real time',
            'A proxy can also steal the finished session',
            'WebAuthn binds the proof to the domain',
          ],
        },
      ],
    },
    {
      id: 'password-storage',
      title: 'Storing passwords',
      level: 'core',
      gist: 'Store a slow, salted hash made for passwords, so that a stolen database does not give the attacker the passwords at once.',
      body: [
        'Plan for the day the table leaks. The attacker then guesses offline, as fast as the hardware allows. SHA-256 is built to be fast: one laptop core computes millions per second, and graphics cards far more. A **password hash** is slow on purpose and uses a lot of memory, which makes each guess expensive.',
        'A **salt** is a random value stored beside each hash. Equal passwords then have different hashes, so work spent on one account does not help with the next. It is not a secret. A **pepper** is a secret key kept outside the database, as an extra layer.',
        'OWASP recommends **Argon2id** with at least 19 MiB of memory, 2 iterations and 1 lane. scrypt is the alternative. bcrypt is for existing systems, and most versions of it ignore everything after 72 bytes. Store the parameters with the hash, so that you can raise them and hash again at the next sign-in.',
        'The rules for users have changed. NIST now asks for length (15 characters when the password is the only factor), a check against known leaked passwords, and at least 64 characters allowed. It forbids composition rules such as "one digit, one symbol", and regular forced changes.',
      ],
      example: {
        title: 'Hash and verify with scrypt in Node.js',
        lang: 'js',
        code: `const derive = promisify(scrypt);
const cost = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 32, cost);
  return \`scrypt$17$8$1$\${salt.toString('base64')}$\${key.toString('base64')}\`;
}

async function verifyPassword(password, stored) {
  const [, , , , salt, key] = stored.split('$');
  const expected = Buffer.from(key, 'base64');
  const actual = await derive(password, Buffer.from(salt, 'base64'), expected.length, cost);
  return timingSafeEqual(actual, expected);
}`,
        note: 'One hash took about 160 ms on a laptop, while the same machine computed two million SHA-256 hashes per second. The algorithm and cost are stored in the string, so they can be changed later.',
      },
      trap: 'Encrypting passwords instead of hashing them. Encryption can be reversed, and the key is usually on the server that was broken into. You never need the password back, only the answer to "is it the same?".',
      checks: [
        {
          id: 'salt-purpose',
          question: 'If the salt is stored next to the hash, what is it good for?',
          answer:
            'It does not have to be secret. It makes every hash unique, so equal passwords look different, tables computed in advance are useless, and each account has to be attacked by itself. It does not slow down an attack on a single account. That is the job of the slow hash function.',
          points: [
            'Unique per user, not secret',
            'Defeats precomputed tables and shared work',
            'The slow function protects a single hash',
          ],
        },
        {
          id: 'upgrade-hashes',
          question:
            'You inherit a table of unsalted MD5 password hashes. How do you move to Argon2id?',
          answer:
            'You cannot recover the passwords, so wrap them: compute Argon2id over the existing MD5 value for every row now and delete the MD5. When a user signs in, verify through both steps, then store Argon2id of the real password. Mark the format in each row. After some months, reset the accounts that never came back.',
          points: [
            'Protect all rows immediately by wrapping',
            'Replace with a direct hash at the next sign-in',
            'Store the algorithm with the hash',
            'Force a reset for inactive accounts',
          ],
        },
      ],
    },
    {
      id: 'sessions',
      title: 'Sessions, cookies and forged requests',
      level: 'core',
      gist: 'A session is a random ID in a cookie that points to a record on your server, which makes it easy to end and possible to misuse from another site.',
      body: [
        'After sign-in the server stores a record (user, time, device) under a long random ID and sends the ID in a cookie. The ID means nothing by itself. Deleting the record ends the session at once, and that is the great advantage over a token that carries its own proof.',
        'Protect the ID. Create it with a cryptographic random generator. Send it `HttpOnly`, `Secure` and with `SameSite`. Create a **new ID at sign-in** and whenever rights increase. Set two limits on the server: one for inactivity and one for the total age.',
        'The browser attaches cookies by itself, and so another site can make it send a request in the user’s name. This is **cross-site request forgery** (CSRF). The attacker cannot read the answer but does not need to: the transfer has been made. Tokens in an `Authorization` header do not have this problem, because the browser never adds them itself.',
        'Use several defences. `SameSite=Lax` stops cross-site `POST` requests. Never change state on `GET`, because `Lax` cookies are sent with links. Then check `Sec-Fetch-Site` or `Origin`, or use a CSRF token. Remember that other subdomains count as the same site.',
      ],
      example: {
        title: 'Refusing writes from other sites',
        lang: 'js',
        code: `const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
const APP_ORIGIN = 'https://app.example.com';

function isForgedWrite(method, headers) {
  if (SAFE.has(method)) return false;
  const site = headers['sec-fetch-site'];
  if (site) return site !== 'same-origin' && site !== 'none';
  return headers.origin !== undefined && headers.origin !== APP_ORIGIN;
}

isForgedWrite('POST', { 'sec-fetch-site': 'cross-site' });
isForgedWrite('POST', { 'sec-fetch-site': 'same-site' });
isForgedWrite('POST', { 'sec-fetch-site': 'same-origin' });`,
        note: 'Returns true, true, false. The browser sets Sec-Fetch-Site and scripts cannot change it. Refusing same-site too protects you from a taken-over subdomain. Origin is the fallback for old browsers.',
      },
      trap: 'Keeping the same session ID through sign-in. An attacker who can plant an ID in the victim’s browser waits until the victim signs in and then uses the same ID. This is session fixation, and a new ID at sign-in ends it.',
      checks: [
        {
          id: 'csrf-token-api',
          question: 'Does an API that uses `Authorization: Bearer` need CSRF protection?',
          answer:
            'Not if that header is the only way to authenticate. CSRF works because the browser adds cookies by itself, and it never adds a bearer token. If the same API also accepts a session cookie, it is exposed again. The price is that JavaScript holds the token, so cross-site scripting is the bigger danger.',
          points: [
            'CSRF depends on credentials sent automatically',
            'Bearer headers are added by code',
            'Accepting cookies too brings the risk back',
            'The risk moves to XSS',
          ],
        },
        {
          id: 'session-fixation',
          question: 'Why should the session ID change at the moment of sign-in?',
          answer:
            'Because the ID used before sign-in may be known to someone else, for example planted through a subdomain or a link. If it stays the same, it becomes a signed-in session for both. Create a new ID, copy what you need, and delete the old record. Do the same when a user gains rights.',
          points: [
            'An anonymous ID may be known to an attacker',
            'Sign-in raises its value',
            'Issue a new ID and invalidate the old one',
          ],
        },
      ],
    },
    {
      id: 'oauth-roles',
      title: 'What OAuth is for',
      level: 'core',
      gist: 'OAuth lets a user give one application limited access to their data in another, without giving it their password.',
      body: [
        'Before OAuth, a printing service that wanted your photos asked for your password. It could then do everything, forever, and the only way to stop it was to change the password. OAuth replaces the password with an **access token** that is limited in rights and time and can be withdrawn.',
        'There are four roles. The **resource owner** is the user. The **client** is the application that wants access. The **authorization server** signs the user in, asks for consent and issues tokens. The **resource server** is the API that accepts them.',
        'The words are used from the point of view of OAuth: your backend can be the client. A client that can keep a secret, such as a server, is **confidential**. A mobile app or a page in the browser is **public**, because anyone can take the program apart and read a secret in it.',
        'The way a client gets a token is called a **grant**. Today there are three to know: **authorization code** when a user is present, **client credentials** for one service calling another, and **refresh token** to get a new access token. The implicit grant and the password grant are obsolete. RFC 9700 says that the password grant must not be used.',
      ],
      table: {
        columns: ['Role', 'In "Sign in to PrintShop with your PhotoBox account"'],
        rows: [
          ['Resource owner', 'You'],
          ['Client', 'PrintShop'],
          ['Authorization server', 'PhotoBox’s login and consent page'],
          ['Resource server', 'PhotoBox’s photo API'],
        ],
      },
      trap: 'Putting a client secret into a mobile app or a single-page app. Everyone who downloads it has the secret, so it proves nothing. Register the app as a public client and use PKCE.',
      checks: [
        {
          id: 'why-not-password',
          question: 'What do you gain with OAuth compared with giving an app your password?',
          answer:
            'The app gets a token with chosen rights, not your whole account. It expires, can be withdrawn for this app only, and never reveals the password. You sign in only on the provider’s own page, so extra factors and passkeys still work, and the provider can see which app did what.',
          points: [
            'Limited scope and lifetime',
            'Revoked per app, without a password change',
            'The app never sees the password',
            'MFA stays with the provider',
          ],
        },
        {
          id: 'public-vs-confidential',
          question:
            'Is a server-rendered web app a public or a confidential client? And a React app without a backend?',
          answer:
            'The server-rendered app is confidential: its secret stays on the server, and it can authenticate at the token endpoint. The React app is public, because all its code is delivered to the user. A public client has only PKCE to protect the code exchange, so its tokens should be weaker: short-lived, with rotating refresh tokens.',
          points: [
            'The test is whether it can keep a secret',
            'Anything shipped to a device is public',
            'PKCE for both, client authentication where possible',
          ],
        },
      ],
    },
    {
      id: 'code-flow-pkce',
      title: 'Authorization code with PKCE, step by step',
      level: 'core',
      gist: 'The browser carries only a one-time code; the tokens come from a direct call that proves it was made by the same client that started.',
      body: [
        '**1.** The client creates a random `code_verifier`, keeps it, and sends the browser to the authorization server with the SHA-256 hash of it, the `code_challenge`. **2.** The user signs in there and agrees. **3.** The browser comes back to the `redirect_uri` with a short-lived **code**. **4.** The client sends the code and the `code_verifier` in a direct `POST` to the token endpoint. **5.** The server hashes the verifier, compares it with the challenge, and returns the tokens.',
        'Why the detour through a code? What passes through the browser can end up in the history, in logs, in a `Referer` header or in another app that registered the same link scheme. A code found there is useless without the verifier. It also works only once and expires quickly. The RFC recommends at most ten minutes.',
        'The `redirect_uri` decides who receives the code. The server has to compare it **exactly** with the registered ones. A wildcard or prefix match, together with an open redirect on your site, sends the code to an attacker.',
        'RFC 9700 requires PKCE for public clients and recommends it for confidential ones. A secret proves which application is calling. PKCE proves that it is the same attempt that began in this browser. Use `S256`, not `plain`.',
      ],
      example: {
        title: 'The three messages that matter',
        lang: 'http',
        code: `GET /authorize?response_type=code&client_id=printshop
  &redirect_uri=https%3A%2F%2Fprint.example%2Fcallback&scope=photos.read
  &state=Zk3v9Q&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
  &code_challenge_method=S256 HTTP/1.1
Host: login.photobox.example

HTTP/1.1 302 Found
Location: https://print.example/callback?code=c0de7Hq&state=Zk3v9Q

POST /token HTTP/1.1
Host: login.photobox.example
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=c0de7Hq&client_id=printshop
&redirect_uri=https%3A%2F%2Fprint.example%2Fcallback
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`,
        note: 'Lines are wrapped for reading. The verifier and challenge are the test values from RFC 7636: BASE64URL(SHA256(verifier)) gives the challenge. The verifier never passed through the browser’s address bar.',
      },
      trap: 'Allowing `https://*.example.com/*` as redirect address because preview deployments need it. Any page on any subdomain that forwards visitors then becomes a way to steal codes. Register each address, or use a separate test client.',
      checks: [
        {
          id: 'stolen-code',
          question:
            'An attacker reads an authorization code from a proxy log. What can they do with it?',
          answer:
            'With PKCE, nothing: the token endpoint asks for the `code_verifier`, which never left the client, and a confidential client also has to authenticate. Without these the attacker could exchange it, if it has not been used or expired. If a code is used twice, the server must refuse it and should revoke the tokens issued for it.',
          points: [
            'The verifier is missing, so the exchange fails',
            'Codes are single-use and short-lived',
            'Reuse is a sign of an attack',
            'Client authentication is a second barrier',
          ],
        },
        {
          id: 'why-code-not-token',
          question:
            'Why does the authorization server not simply return the access token in the redirect?',
          answer:
            'That was the implicit flow. A token in a URL ends up in history, logs and scripts on the page, and whoever finds it can use it at once. It also cannot be bound to the client that asked. The code is worthless alone, and the token travels in a direct response to a client that proves itself.',
          points: [
            'URLs leak',
            'A bearer token works for anyone who has it',
            'The code needs a verifier or a secret',
            'RFC 9700 advises against the implicit grant',
          ],
        },
      ],
    },
    {
      id: 'state-and-nonce',
      title: 'state, nonce and binding the callback',
      level: 'production',
      gist: 'The callback is a public URL that anyone can open, so the client has to check that the response belongs to a sign-in that this browser started.',
      body: [
        'Imagine that the attacker starts a sign-in with **their own** account, stops before the callback, and sends the finished callback link to you. If your browser completes it, you are signed in as the attacker. A card or document that you then add goes into their account. This is **login CSRF**.',
        '`state` prevents it. The client creates a random value, stores it in the browser’s session, sends it along, and compares it when the user returns. A link from another browser does not match. `state` can also refer to the page the user wanted, but store that address on your side and never redirect to an address from the URL.',
        '`nonce` belongs to OpenID Connect. The client sends it, and the provider puts it into the signed ID token. The client compares it, so an ID token from another sign-in cannot be inserted.',
        'PKCE covers part of the same ground, because a foreign code does not match your verifier. RFC 9700 lets clients rely on it when the server supports it. If your client works with **several** providers, also check the `iss` parameter in the response (RFC 9207), or a malicious provider can make you send it a code from an honest one.',
      ],
      table: {
        columns: ['Value', 'Kept by', 'Checked by', 'Protects against'],
        rows: [
          [
            '`state`',
            'Client, in the browser’s session',
            'Client, at the callback',
            'A callback this browser did not start',
          ],
          [
            '`nonce`',
            'Client, in the browser’s session',
            'Client, in the ID token',
            'A replayed or inserted ID token',
          ],
          ['`code_verifier`', 'Client', 'Authorization server', 'A stolen or inserted code'],
          ['`iss`', 'Client, per provider', 'Client, at the callback', 'Mix-up between providers'],
        ],
      },
      trap: 'Using a constant `state`, or creating one and never comparing it. Everything works in every test, because a missing check never makes a sign-in fail. Write a test that expects a wrong `state` to be rejected.',
      checks: [
        {
          id: 'login-csrf',
          question: 'What can an attacker gain by signing you in to the attacker’s account?',
          answer:
            'You do not notice, and what you do lands in their account: a payment card, uploaded documents, your search history. Worse, if your app links accounts at the callback, their external identity may be attached to your profile, and they can sign in as you later. Checking `state` against the browser’s session stops it.',
          points: [
            'The victim’s data goes to the attacker’s account',
            'Account linking can give access to the victim’s account',
            'state must be tied to this browser',
          ],
        },
        {
          id: 'pkce-replaces-state',
          question: 'If you use PKCE, do you still need `state` and `nonce`?',
          answer:
            'For CSRF, RFC 9700 allows relying on PKCE if you know that the server supports it, since a foreign code fails at the token endpoint. Many teams keep `state` because it stops earlier, does not depend on the server, and carries the return page. `nonce` still protects the ID token, and libraries send all three at almost no cost.',
          points: [
            'PKCE also blocks an inserted code',
            'Only if the server really enforces it',
            'state fails earlier and carries app state',
            'nonce is about the ID token',
          ],
        },
      ],
    },
    {
      id: 'openid-connect',
      title: 'OpenID Connect: ID token and access token',
      level: 'production',
      gist: 'OAuth gives a client access to an API; OpenID Connect adds an ID token that tells the client who signed in, and the two tokens have different readers.',
      body: [
        'OAuth alone does not say who the user is. **OpenID Connect** (OIDC) is a thin layer on top. If the request contains the scope `openid`, the token response also has an **ID token**: a signed JWT with the issuer (`iss`), the user’s ID (`sub`), the client it was made for (`aud`), and times.',
        'Think about who reads each one. The **ID token** is for the client. Its `aud` is the client’s ID, and the client reads it once to start its own session. The **access token** is for the API. The client should treat it as an opaque string, even if it looks like a JWT.',
        'Mixing them opens a hole. If your backend accepts any valid access token from a provider as proof of identity, a malicious app can take a token that a user gave **to it** and use it to sign in to you. An ID token prevents this, because its audience names one client.',
        'Identify users by **`iss` plus `sub`**. This pair is the only identifier the specification guarantees. Email addresses change, can be given to another person, and may not be verified. If you link accounts by email, accept it only when `email_verified` is true and you trust that provider for that domain.',
      ],
      table: {
        columns: ['', 'ID token', 'Access token'],
        rows: [
          ['Answers', 'Who signed in, when and how', 'What the holder may do'],
          ['Read by', 'The client', 'The API'],
          ['`aud`', 'The client’s ID', 'The API'],
          ['Format', 'Always a JWT', 'JWT or opaque'],
          ['Sent to APIs', 'No', 'Yes'],
        ],
      },
      trap: 'Sending the ID token to your API as a bearer token because it "is a JWT with the user in it". Its audience is the client, it carries no permissions, and an API that accepts it must have skipped the audience check.',
      checks: [
        {
          id: 'access-token-as-login',
          question:
            'A mobile app sends your backend a provider’s access token, and the backend calls the provider’s profile endpoint to sign the user in. What is wrong?',
          answer:
            'The token proves that someone allowed some app to read a profile, not that they are signing in to you. Another app with a token for the same user could send it to your backend and be let in. Use an ID token and check issuer, audience, signature and nonce, or run the code flow on the backend.',
          points: [
            'A profile response does not say who the token was for',
            'Token substitution by another app',
            'The audience of an ID token closes the gap',
          ],
        },
        {
          id: 'email-as-key',
          question: 'Why is email a poor key for matching users from an identity provider?',
          answer:
            'It can change, it can be given to someone else, and some providers let users enter one that was never verified. An attacker could register your customer’s address there and be matched to the account. Store `iss` and `sub`, treat email as an attribute, and link accounts only after the user has proved control of both.',
          points: [
            'iss and sub are the stable pair',
            'Emails are changed and reassigned',
            'Unverified addresses allow account takeover',
            'Link only with proof of both accounts',
          ],
        },
      ],
    },
    {
      id: 'jwt-validation',
      title: 'Reading and validating a JWT',
      level: 'production',
      gist: 'A JWT is signed, not hidden: anyone can read it, and it means nothing until you have checked signature, issuer, audience and expiry.',
      body: [
        'A signed JWT has three parts in base64url: a header (algorithm, key ID, type), the claims, and a signature over both. Paste one into a decoder and you can read everything. So **never put secrets in it**.',
        'Validation is a list, and each step stops a known attack. Allow only the **algorithm you expect**, never the one the token names. Choose the key by `kid`, but only from the issuer’s published key set. Verify the signature. Then compare `iss`, `aud` and `exp`, with a small allowance for clocks. Check the type, so that an ID token cannot serve as an access token.',
        'Two old attacks are still asked about. With **`alg: none`** the token claims to need no signature, and a careless library agrees. With **algorithm confusion** the server expects RS256, and the attacker signs with HS256, using the public key as the shared secret. Fixing the algorithm in your code stops both.',
        'Use a maintained library and write tests that must fail: wrong audience, expired, changed payload, `none`. Fetch signing keys from the issuer’s JWKS address, cache them, and load them again when an unknown `kid` appears, but not more often than every few minutes.',
      ],
      example: {
        title: 'What a library does for you',
        lang: 'js',
        code: `function verifyAccessToken(token, { issuer, audience, now = Date.now() / 1000 }) {
  const [head, body, signature] = token.split('.');
  const { alg, typ, kid } = JSON.parse(Buffer.from(head, 'base64url'));
  if (alg !== 'EdDSA' || typ !== 'at+jwt') throw new Error('unexpected token type');

  const key = keys.get(kid); // from the issuer's key set
  const signed = Buffer.from(\`\${head}.\${body}\`);
  if (!key || !verify(null, signed, key, Buffer.from(signature, 'base64url'))) {
    throw new Error('bad signature');
  }

  const claims = JSON.parse(Buffer.from(body, 'base64url'));
  if (claims.iss !== issuer) throw new Error('wrong issuer');
  if (![claims.aud].flat().includes(audience)) throw new Error('wrong audience');
  if (!(claims.exp > now)) throw new Error('expired');
  return claims;
}`,
        note: 'For learning, not for production. aud may be a string or a list. The last check is written so that a token without exp is refused too, because undefined > now is false.',
      },
      trap: 'Calling `decode` where you meant `verify`. Most libraries offer both, both return the claims, and with honest tokens both work. Anyone can then write `"role": "admin"` into the payload.',
      checks: [
        {
          id: 'missing-aud-check',
          question:
            'Two of your APIs use the same identity provider. Service A does not check `aud`. What can go wrong?',
          answer:
            'A token issued for service B is accepted by A, because the signature and issuer are right. So a leaked token, or a partner with access to the less important B, also opens A. Each API needs its own audience value and has to refuse every other. Narrow scopes limit the damage further.',
          points: [
            'A valid signature does not mean "for me"',
            'A token for one API works on another',
            'One audience per API',
          ],
        },
        {
          id: 'key-rotation-outage',
          question:
            'The identity provider rotated its signing keys and your API rejected all tokens for an hour. What should have happened?',
          answer:
            'The new token names an unknown `kid`. The API should then load the key set again and try once more, with a limit so that made-up IDs cannot flood the provider. The provider should publish the new key before using it and keep the old one until its last token has expired. An hour points to a fixed cache time.',
          points: [
            'Refresh the key set on an unknown kid',
            'Limit how often you refresh',
            'Publish new keys before use, keep old ones',
          ],
        },
      ],
    },
    {
      id: 'refresh-tokens',
      title: 'Short access tokens and refresh rotation',
      level: 'production',
      gist: 'A short access token limits the damage of a leak, and a refresh token gets the next one from a place where the server can still say no.',
      body: [
        'An API that checks a JWT by itself cannot know that the user was blocked a minute ago. So access tokens live only for minutes. The client uses a **refresh token**, sent only to the authorization server, to get a new one. Each refresh is a chance to check whether the user is still active.',
        'A refresh token is therefore the valuable one. For public clients RFC 9700 requires that it is either bound to a key of the client or **rotated**: every use returns a new refresh token and makes the old one invalid.',
        'Rotation also shows theft. If an old token appears again, two parties have a copy: the user and a thief. The server cannot tell which is which, so it revokes the **whole family** of tokens, and the user has to sign in again.',
        'The practical problem is concurrency. Two tabs, or a retry after a lost response, may use the same refresh token within a second and look like a theft. Let only one refresh run at a time per client, and allow a few seconds in which the old token is still accepted.',
      ],
      example: {
        title: 'One refresh at a time',
        lang: 'js',
        code: `let refreshing = null;

function refreshOnce() {
  refreshing ??= requestNewTokens().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function callApi(url, retried = false) {
  const res = await fetch(url, { headers: { Authorization: \`Bearer \${tokens.access}\` } });
  if (res.status !== 401 || retried) return res;
  tokens = await refreshOnce();
  return callApi(url, true);
}`,
        note: 'Ten calls that fail together share one refresh. retried stops an endless loop when the new token is refused as well. Several tabs need a shared lock too, for example navigator.locks.',
      },
      trap: 'Making the access token valid for 24 hours so that you need no refresh. A stolen token then works for a day, and blocking a user takes effect tomorrow. If refreshing is too much trouble, a server session is the simpler design.',
      checks: [
        {
          id: 'multi-tab-logout',
          question:
            'After you turn on refresh token rotation, users with several tabs open are signed out at random. Why?',
          answer:
            'Two tabs notice the expiry together and both use the same refresh token. The second use looks like theft, so the server revokes the whole family. Coordinate the tabs with a lock so that one refreshes and the others wait, and accept the previous token for a few seconds. A backend that holds the tokens removes the problem.',
          points: [
            'Concurrent refresh looks like reuse',
            'Reuse detection revokes the family',
            'One refresh at a time, across tabs',
            'A short grace period',
          ],
        },
        {
          id: 'reuse-detection',
          question: 'How does refresh token rotation detect a stolen token?',
          answer:
            'Each token works once. If a thief uses it first, the real client later presents the used token. If the client is first, the thief does. In both cases the server sees an old token again, knows that two copies exist, and revokes all tokens from that sign-in. It does not prevent the theft, but it limits how long it is useful.',
          points: [
            'Every refresh token is single-use',
            'A repeat proves that there are two holders',
            'Revoke the whole family, not one token',
            'It detects, it does not prevent',
          ],
        },
      ],
    },
    {
      id: 'tokens-in-browsers',
      title: 'Where a browser app keeps its tokens',
      level: 'production',
      gist: 'JavaScript cannot hide a token from other JavaScript on the page, so the strongest design keeps tokens on a server and gives the browser only a cookie.',
      body: [
        'The threat is **cross-site scripting** (XSS): foreign code that runs in your page, perhaps through a dependency. It can read `localStorage`, `sessionStorage` and variables it can reach. The places differ in how long a token lies there, not in whether hostile code can get it.',
        'With a **backend for frontend** (BFF), a small server of yours is the OAuth client. It keeps the tokens and gives the browser an `HttpOnly` session cookie. The page calls the BFF, which adds the access token and passes the request on. RFC 10017, the current best practice for browser apps, strongly recommends this for business and sensitive applications.',
        'Be exact about what this achieves. Injected code can still send requests through the BFF while the page is open. What it cannot do is **take the token away** and use it for hours from elsewhere. Because cookies are back, the BFF needs CSRF protection. A required custom header is enough if CORS is strict.',
        'If there is no backend, keep the access token in memory, keep it short-lived, and rotate refresh tokens. A strict Content Security Policy and few third-party scripts matter more than the storage place.',
      ],
      table: {
        columns: ['Place', 'After a reload', 'Can injected script take the token?'],
        rows: [
          ['`localStorage`', 'Still there, in all tabs', 'Yes, at any time'],
          ['`sessionStorage`', 'Still there, in this tab', 'Yes, while the tab is open'],
          ['Variable in memory', 'Gone', 'Often, and it can start a new sign-in flow'],
          [
            'BFF with `HttpOnly` cookie',
            'Session continues',
            'No, but it can send requests as the user',
          ],
        ],
      },
      trap: 'Believing that an `HttpOnly` cookie solves XSS. The script does not need to read the cookie. It calls your API from inside the page and the browser adds the cookie. It limits theft. Preventing the injection is still the main job.',
      checks: [
        {
          id: 'bff-benefit',
          question: 'XSS can call the BFF just as the page does. So what does a BFF improve?',
          answer:
            'The attacker cannot take the credentials away. With tokens in the browser, one injected line sends the refresh token to another machine, and access goes on for days. With a BFF the attack ends when the page closes, all requests pass through your server, where you can limit and log them, and you can end the session at once.',
          points: [
            'Tokens never reach the browser',
            'The attack lasts only as long as the page',
            'Central place to revoke, limit and log',
            'It needs CSRF protection because of cookies',
          ],
        },
        {
          id: 'localstorage-argument',
          question:
            'A colleague says: "Tokens in memory are safe, localStorage is not." Do you agree?',
          answer:
            'Only in part. Memory leaves less behind: nothing survives a reload, and other tabs do not share it. But code running in the page can intercept `fetch`, or start a silent sign-in to get its own tokens. So memory is better, not safe. For sensitive apps keep tokens on the server and work on preventing XSS.',
          points: [
            'Memory shortens the exposure',
            'Injected code can still hook calls or get new tokens',
            'The real boundary is the server',
          ],
        },
      ],
    },
    {
      id: 'machine-clients',
      title: 'Services calling services',
      level: 'production',
      gist: 'With client credentials a service gets a token for itself, which is simple and also means that the user is no longer in the picture.',
      body: [
        'In the **client credentials** grant there is no browser and no user. The service authenticates at the token endpoint and receives an access token with its own rights. There is no refresh token, because it can simply ask again. Cache the token until shortly before it expires, or the authorization server gets one request for every call you make.',
        'How the service proves itself matters more than the flow. A shared secret can leak from a repository or a log. Signing a short JWT with a private key (`private_key_jwt`) or mutual TLS sends no secret, and RFC 9700 recommends such asymmetric methods. Platforms such as Kubernetes and the large clouds can give each workload an identity, so that nobody has to store a secret.',
        'When service A calls B because of a user’s request, B sees only A. If A may read all orders, a mistake in A lets any user read any order. A powerful service that is tricked into acting for someone without that right is called a **confused deputy**.',
        'So pass the user along. Token exchange (RFC 8693) turns the user’s token into one for B that names both the user and A. B can then check what the user may do and also which service is asking. Forwarding the original token is easier but gives every service a token that works everywhere.',
      ],
      example: {
        title: 'A cached service token',
        lang: 'js',
        code: `let cached = { token: null, expiresAt: 0 };

async function serviceToken() {
  if (Date.now() < cached.expiresAt - 30_000) return cached.token;
  const res = await fetch('https://login.example.com/token', {
    method: 'POST',
    headers: { Authorization: \`Basic \${btoa(\`\${CLIENT_ID}:\${CLIENT_SECRET}\`)}\` },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'orders.read' }),
  });
  if (!res.ok) throw new Error(\`token endpoint answered \${res.status}\`);
  const { access_token, expires_in } = await res.json();
  cached = { token: access_token, expiresAt: Date.now() + expires_in * 1000 };
  return access_token;
}`,
        note: 'The token is renewed 30 s early, so it does not expire while a request is on its way. fetch sets the form content type because the body is URLSearchParams.',
      },
      trap: 'One client ID for all services because it was easier to set up. The logs then cannot tell them apart, every service has the sum of all rights, and rotating a leaked secret stops everything at once.',
      checks: [
        {
          id: 'confused-deputy',
          question:
            'Your reporting service has a token that may read every tenant’s data. A user changes a tenant ID in the request and gets someone else’s report. What failed?',
          answer:
            'The service acted with its own wide rights for a user who has narrow ones, a confused deputy. The data API saw only the service and could not object. Pass the user’s identity along, for example with token exchange, and check it at the data. The tenant must come from the verified token, never from a parameter.',
          points: [
            'Service rights replaced user rights',
            'Downstream could not see the user',
            'Propagate the user in the token',
            'Take the tenant from the token, not from input',
          ],
        },
        {
          id: 'secret-vs-key',
          question: 'What is better about `private_key_jwt` or mutual TLS than a client secret?',
          answer:
            'A shared secret is sent with every token request, and both sides store it, so it can leak in several places. With a key pair the private key never leaves the service, and the server knows only the public key. Rotation is simple, because two public keys can be valid at once. A platform-issued workload identity is better still: nothing to store.',
          points: [
            'The secret itself is never transmitted',
            'The server cannot leak what it does not have',
            'Overlapping keys allow rotation without downtime',
            'Workload identity avoids stored secrets',
          ],
        },
      ],
    },
    {
      id: 'passkeys',
      title: 'Passkeys and WebAuthn',
      level: 'production',
      gist: 'A passkey is a key pair per site: the device signs a random challenge, and the site stores only a public key that is worth nothing to a thief.',
      body: [
        'At **registration** the device creates a new key pair for this site and sends the public key. At **sign-in** the server sends a random challenge. The user unlocks the device with a fingerprint, a face or a PIN, and the device signs the challenge together with the site’s origin. The server checks the signature with the stored public key.',
        'It resists phishing because the **browser**, not the user, decides which site is asking. A passkey for `bank.example` is not even offered on `bank-login.example`. And a leaked database holds only public keys, so there is nothing to crack and nothing to reuse elsewhere.',
        'The fingerprint never leaves the device. It only unlocks the key, so one gesture covers two factors: having the device and being the person who can unlock it.',
        '**Synced** passkeys are copied to a user’s other devices by a platform account or password manager, which solves the lost phone. **Device-bound** ones stay on a single authenticator, such as a security key. NIST does not allow synced passkeys at its highest assurance level. For most products synced is the right choice.',
      ],
      example: {
        title: 'Signing in with a passkey',
        lang: 'js',
        code: `const { challenge } = await postJson('/passkeys/options');

const credential = await navigator.credentials.get({
  publicKey: {
    challenge: Uint8Array.fromBase64(challenge, { alphabet: 'base64url' }),
    rpId: 'example.com',
    userVerification: 'required',
  },
});

await postJson('/passkeys/verify', credential.toJSON());`,
        note: 'No user name is sent: without allowCredentials the browser shows the accounts it has for this site. The server must check the challenge, the origin, the rpId hash, the signature and the user-verified flag, and accept each challenge only once.',
      },
      trap: 'Adding passkeys and leaving "reset by email" as it was. The attacker takes the weakest door. If an email link is enough to register a new passkey, the account is as safe as the mailbox. Recovery needs the same care as sign-in.',
      checks: [
        {
          id: 'passkey-phishing',
          question: 'Why can a passkey not be phished, when a one-time code can?',
          answer:
            'A code is something the user can read and type anywhere. A passkey is bound to the site’s domain, and the browser checks that. On a fake domain it finds no matching key, and the signed data contains the real origin and a fresh challenge. So there is nothing to pass on, even if the user is completely fooled.',
          points: [
            'The browser enforces the domain, not the user',
            'The signature covers origin and challenge',
            'No secret that the user could reveal',
          ],
        },
        {
          id: 'passkey-rollout',
          question: 'How would you introduce passkeys in a product that has only passwords?',
          answer:
            'Offer one right after a successful sign-in, as an addition. Use the browser’s autofill so that users with a passkey see it in the normal form. Encourage two, or a synced one, and design recovery before you remove anything. Measure sign-in success. Only then let users delete the password, because until that point it is still the weak way in.',
          points: [
            'Add after sign-in, do not force',
            'Autofill keeps one form for all',
            'Recovery and a second passkey first',
            'The gain comes when the password is gone',
          ],
        },
      ],
    },
    {
      id: 'authorization-models',
      title: 'Scopes, roles and policies',
      level: 'staff',
      gist: 'A scope limits what an application may do for a user, a role or policy says what the user may do, and an action is allowed only if both agree.',
      body: [
        'A **scope** such as `orders.read` is part of the agreement between user, client and authorization server. It never gives a user new rights. If a normal user approves `users.delete` for an app, that app still may not delete users. The effective right is the **overlap** of the scope and the user’s own permissions.',
        '**RBAC** gives permissions to roles and roles to users. It is easy to explain and to audit, and it is right for most products. Check **permissions** in code (`can("invoice.approve")`), not role names, or each new role means a search through the code.',
        '**ABAC** decides from attributes: the department, the amount, the time, the owner. It can say "managers approve invoices up to 10,000 in their own region". **ReBAC** follows relationships, such as "can edit because she is in a team that owns the folder". Google Docs-style sharing needs that.',
        'Architecture matters more than the letters. Decide in **one place** in the code, deny by default, and take the tenant from the session. Do not put long lists of permissions in tokens: they become large and are out of date until the token expires. Store who allowed what, because you will be asked.',
      ],
      table: {
        columns: ['Model', 'Decides by', 'Good for', 'Becomes difficult when'],
        rows: [
          [
            'RBAC',
            'Role of the user',
            'Admin, editor, viewer',
            'Every exception becomes a new role',
          ],
          [
            'ABAC',
            'Attributes of user, object and situation',
            'Limits, regions, time',
            'Nobody can say who has access to what',
          ],
          [
            'ReBAC',
            'Path from user to object',
            'Shared folders, nested teams',
            'You need it for only one feature',
          ],
        ],
      },
      trap: 'Putting roles into the access token and checking only them. A removed admin stays admin until the token expires, and a role is usually valid per tenant, not everywhere. Use the token for identity and look up sensitive rights when you need them.',
      checks: [
        {
          id: 'scope-vs-role',
          question: 'A token has the scope `documents.write`. May the caller edit document 17?',
          answer:
            'Not decided yet. The scope says that the application may write documents for this user. Now the API must check whether the user may edit document 17, by role, ownership or sharing. Both must be true. An API that checks only scopes lets every user with that app edit every document.',
          points: [
            'Scope limits the client',
            'The user’s right on the object is separate',
            'The result is the overlap of both',
          ],
        },
        {
          id: 'role-explosion',
          question: 'A B2B product has grown to 140 roles. What went wrong, and what do you do?',
          answer:
            'Exceptions were built as roles: one per region, customer and limit. Separate the three things. Roles stay few and mean a job. Attributes such as region or amount become conditions in a policy. Sharing becomes a relationship. Check permissions in code, let customers combine their own roles from them, and log decisions to migrate safely.',
          points: [
            'Roles encoded attributes and exceptions',
            'Code should check permissions, not role names',
            'Conditions belong in policies',
            'Compare old and new decisions before switching',
          ],
        },
      ],
    },
    {
      id: 'logout-and-revocation',
      title: 'Logout, revocation and blocked users',
      level: 'staff',
      gist: 'Logout has several layers, and a token that proves itself stays valid until it expires unless you keep some state that says otherwise.',
      body: [
        'With single sign-on there are at least three sessions: yours, the one at the identity provider, and those of other applications. If you end only yours, the next click on "Sign in" brings the user back without a password. On a shared computer that is a real problem.',
        'OpenID Connect has a way to send the user to the provider to end that session too. For the other direction there is **back-channel logout**: the provider sends each application a signed logout token, server to server, and the application deletes its session. It works even if the user’s browser is closed.',
        'A self-contained access token cannot be recalled. You have three choices. Keep it short and accept a delay of some minutes. Keep a small list of revoked session IDs that the APIs check. Or use opaque tokens and ask the authorization server about each one (**introspection**, RFC 7662), which is current but adds a call that you will want to cache.',
        'Say the requirement as a number: "a blocked employee loses access within five minutes". That sets the token lifetime and tells you which systems need events. Do not forget what lives longer than a session: API keys, personal tokens, open WebSockets and approved OAuth apps.',
      ],
      table: {
        columns: ['Approach', 'Takes effect', 'Cost'],
        rows: [
          ['Short-lived JWT', 'When it expires', 'More refreshes'],
          [
            'JWT plus a list of revoked sessions',
            'As fast as the list spreads',
            'A lookup per request, a small shared store',
          ],
          [
            'Introspection of opaque tokens',
            'At once, or after the cache time',
            'A call to the authorization server',
          ],
          ['Server session', 'At once', 'A session lookup per request'],
        ],
      },
      trap: 'Treating "delete the token in the browser" as logout. Whoever copied it can go on using it. Logout must also do something on the server: end the session and revoke the refresh token.',
      checks: [
        {
          id: 'fired-employee',
          question:
            'An employee is dismissed at 10:00. At 10:20 they still download files. Trace the possible reasons.',
          answer:
            'Disabling the account at the identity provider stops new sign-ins. Your app may have its own session, an access token may still be valid, a refresh may not check the user’s status, and there may be API keys or OAuth apps. Shorten tokens, check status at refresh, receive logout or deprovisioning events, and list every kind of long-lived credential.',
          points: [
            'Blocking sign-in does not end sessions',
            'Self-contained tokens live until expiry',
            'Refresh must check the user again',
            'API keys and connected apps count too',
          ],
        },
        {
          id: 'logout-comes-back',
          question:
            'Users click "Log out", then "Sign in", and are in again without a password. Bug or feature?',
          answer:
            'It is how single sign-on works: your session ended, the provider’s did not. For a normal office app it may be fine. On shared devices or for sensitive data, also end the session at the provider, or ask for a fresh sign-in with `prompt=login` or `max_age` and check `auth_time`. Say in the interface what was ended.',
          points: [
            'Two sessions, only one was ended',
            'Provider logout ends the second',
            'max_age and auth_time force a fresh sign-in',
            'Depends on the risk of the product',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Ask what happens after the credential leaks',
      detail:
        'Every design keeps honest users out of trouble. They differ in what a thief gets: for how long, for which API, from which machine, and whether anyone notices. Compare session, JWT and BFF by that question and the choice is usually clear.',
    },
    {
      title: 'Security checks fail silently',
      detail:
        'If you forget to compare the state or the audience, every sign-in still works and every test is green. The only tests with value here are the ones that must be refused: a wrong audience, an old code, another user’s ID. Write those first.',
    },
    {
      title: 'The recovery flow is the real sign-in',
      detail:
        'Attackers do not break Argon2id or passkeys. They ask the support desk, take over a phone number or use the reset link. Review "I lost my device" with the same care as the sign-in page, because it gives the same access.',
    },
  ],
};
