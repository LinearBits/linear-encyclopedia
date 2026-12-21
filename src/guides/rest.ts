import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'rest',
  reviewed: '2026-12',
  scope: 'HTTP APIs with JSON, per RFC 9110 and RFC 9457',
  model:
    'A REST API gives every thing a client cares about an address, and lets the client read or change it with a small set of HTTP methods whose meaning is the same everywhere. Because the meaning is shared, software that knows nothing about your business can help: caches can store a GET, clients can repeat a PUT, proxies can read a status code. Good API design is mostly about keeping those promises, and most interview questions ask what happens when a request is repeated, delayed or sent twice at the same time.',
  concepts: [
    {
      id: 'resources',
      title: 'Resources and representations',
      level: 'core',
      gist: 'A resource is the thing an address names, and a representation is the JSON, HTML or image that describes its state in one response.',
      body: [
        'A URL such as `/orders/42` names a **resource**: order 42. What travels over the network is a **representation** of it, and one resource can have several. The `Accept` header says which formats the client can read, and `Content-Type` says what a message contains. Your database tables are neither. If the API copies them, every schema change becomes an API change.',
        'Name things, not actions. `POST /orders` and `GET /orders/42` say what they work on, and the method says what happens. An action that does not fit can often become a thing itself: a refund is `POST /payments/9/refunds`, which can then be read, listed and audited.',
        'Each request is **stateless**: it carries all that the server needs to understand it, including credentials. The server may store orders, but not "where this client is" in a conversation. Any instance can answer any request, which is why you can add servers behind a load balancer.',
        'In the strict definition of REST, responses also contain links that tell the client what it can do next (hypermedia). Most APIs that call themselves REST skip this and publish an OpenAPI document. Say so plainly if you are asked.',
      ],
      table: {
        columns: ['Instead of', 'Use', 'Because'],
        rows: [
          ['`POST /createOrder`', '`POST /orders`', 'The method already says "create"'],
          [
            '`GET /orders/42/cancel`',
            '`POST /orders/42/cancellation`',
            'A GET must not change anything',
          ],
          [
            '`GET /getUserOrders?id=7`',
            '`GET /users/7/orders`',
            'The address names the collection',
          ],
          [
            '`/users/7/orders/42/items/3`',
            '`/order-items/3`',
            'Deep paths tie clients to your structure',
          ],
        ],
      },
      trap: 'Exposing the database row as the response. Internal columns leak, a renamed column breaks clients, and you cannot change storage without a new API version. Define the representation separately and map to it.',
      checks: [
        {
          id: 'action-as-resource',
          question: 'How would you model "refund this payment" in a REST API?',
          answer:
            'As a resource: `POST /payments/9/refunds` creates a refund with its own ID, amount and status. It can be read, listed and retried with an idempotency key, and partial or multiple refunds fit without a change. A verb such as `/refundPayment` gives you none of that, and a status field hides when and why it happened.',
          points: [
            'Turn the action into a noun with its own identity',
            'It has a state that can be read and audited',
            'Several partial refunds fit',
            'Creation can be made safe to retry',
          ],
        },
        {
          id: 'stateless-meaning',
          question:
            'REST is stateless, but your API has logins and shopping carts. Is that a contradiction?',
          answer:
            'No. Stateless is about the conversation: each request carries what is needed to process it, such as a token and the cart’s address. The cart itself is resource state, stored on the server under a URL. What you avoid is a server that must remember this client’s previous request to understand the next one.',
          points: [
            'Resource state may live on the server',
            'Each request is understandable alone',
            'Any instance can answer, so scaling out is simple',
          ],
        },
      ],
    },
    {
      id: 'methods',
      title: 'What the methods promise',
      level: 'core',
      gist: 'Safe means the client asks for no change; idempotent means that sending the request several times has the same intended effect as sending it once.',
      body: [
        '`GET`, `HEAD` and `OPTIONS` are **safe**. The client is not asking for a change, so crawlers, prefetching and caches may send them freely. Writing a log line is fine. Deleting a record from a GET link is not, because a crawler will follow it.',
        '`PUT` and `DELETE`, together with the safe methods, are **idempotent**. The promise concerns the effect on the server, not the response. The first `DELETE` may return 204 and the second 404, and the method is still idempotent because the order is gone either way.',
        'This matters when a connection breaks and the client does not know whether the request arrived. It may repeat an idempotent request automatically. `POST` and `PATCH` make no such promise, so a retry can create a second order unless you add protection.',
        'A body in a `GET` has no defined meaning, and some servers and proxies reject it. For a search too large for a URL, teams have used `POST`, which loses caching and safe retries. **`QUERY`**, standardized as RFC 10008 in 2026, is a safe and idempotent method with a body. Check that your clients, gateway and framework pass it on before you depend on it.',
      ],
      table: {
        columns: ['Method', 'Safe', 'Idempotent', 'Typical use'],
        rows: [
          ['GET', 'Yes', 'Yes', 'Read'],
          ['QUERY', 'Yes', 'Yes', 'Read with a body'],
          ['PUT', 'No', 'Yes', 'Create or replace at a known URL'],
          ['DELETE', 'No', 'Yes', 'Remove'],
          ['POST', 'No', 'No', 'Create where the server picks the URL, or process something'],
          ['PATCH', 'No', 'No', 'Change part of a resource'],
        ],
      },
      trap: 'Assuming that the method makes your code idempotent. `PUT /counter` whose handler adds one to a value breaks the promise, and a proxy that retries it will corrupt your data. The method is a promise that your handler has to keep.',
      checks: [
        {
          id: 'delete-twice',
          question: 'The second `DELETE /orders/42` returns 404. Is DELETE still idempotent?',
          answer:
            'Yes. Idempotent describes the intended effect on the server, and after one or five calls the order is gone. The response may differ. Whether to return 404 or 204 the second time is a design choice: 204 is easier for clients that retry, 404 tells a person that the ID was wrong.',
          points: [
            'It is about server state, not equal responses',
            'State after one call equals state after many',
            '204 or 404 on a repeat is a choice',
          ],
        },
        {
          id: 'large-search',
          question:
            'A search has too many filters for a URL. Which method do you use, and what do you give up?',
          answer:
            '`POST /searches` works everywhere, but intermediaries must treat it as unsafe, so there is no automatic retry and in practice no caching. `QUERY` fits the meaning exactly, safe and idempotent with a body, but it is new and tools may not support it. A body in `GET` is not an option: its meaning is undefined and proxies may reject it.',
          points: [
            'POST is compatible but loses safe semantics',
            'QUERY is safe, idempotent and has a body',
            'GET with a body has no defined meaning',
            'Check support along the whole path',
          ],
        },
      ],
    },
    {
      id: 'status-codes',
      title: 'Status codes that clients act on',
      level: 'core',
      gist: 'The first digit tells any client whether it worked, whether to change the request, or whether to try again later.',
      body: [
        'Generic software reads only the status code. A **2xx** is a success. A **4xx** means the request has to change before it can work. A **5xx** means the server failed, and the same request may work later. If errors come back as 200 with `{ "ok": false }`, monitoring shows no errors, and a cache may store the failure.',
        'Three codes are confused all the time. **401** means "I do not know who you are" and must include a `WWW-Authenticate` header. **403** means "I know who you are, and no". **404** may be used in place of 403 when the existence of the resource is itself a secret.',
        'For bad input, **400** covers a request the server cannot read, and **422** one it can read but not accept, such as an end date before the start date. Many APIs use 400 for both. Pick one rule and keep it. **409** means the request conflicts with the current state, for example cancelling an order that has shipped.',
        'For creation, return **201** with a `Location` header. Use **202** when the work has only been accepted, and **204** when there is nothing to return. A client that does not know a code must treat it as the first code of its class, so an unknown 4xx is handled like 400.',
      ],
      table: {
        columns: ['Code', 'Meaning', 'What the client should do'],
        rows: [
          ['400 or 422', 'The input is wrong', 'Fix the request, do not retry'],
          ['401', 'Not authenticated', 'Sign in or refresh the token'],
          ['403', 'Not allowed', 'Stop, or ask for access'],
          ['409', 'Conflict with the current state', 'Read again, then decide'],
          ['412', 'A precondition such as `If-Match` failed', 'Read again, merge, retry'],
          ['429', 'Too many requests', 'Wait for `Retry-After`'],
          [
            '502, 503, 504',
            'A server or something behind it is failing',
            'Retry with backoff if it is safe',
          ],
        ],
      },
      trap: 'Returning 500 for bad input because an exception was not caught. Clients retry a 5xx, so one malformed request becomes five, and your error alert fires for something a user typed.',
      checks: [
        {
          id: '401-403-404',
          question:
            'A signed-in user opens an invoice that belongs to another company. 401, 403 or 404?',
          answer:
            'Not 401, because we know who the user is. 403 is accurate, but it confirms that this invoice number exists. If IDs can be guessed and existence is sensitive, return 404, exactly as for an ID that does not exist. Use the same rule everywhere, and log the real reason on the server.',
          points: [
            '401 is about missing or invalid credentials',
            '403 reveals that the resource exists',
            '404 may hide it, and the RFC allows that',
            'Be consistent, log the real reason',
          ],
        },
        {
          id: 'which-errors-to-retry',
          question: 'Which status codes should a client retry automatically?',
          answer:
            '429 and 503, after the `Retry-After` time if there is one, and 502 and 504 with exponential backoff. The other 4xx codes will fail again until the request changes. Even for a 5xx, retry only when the request is idempotent or carries an idempotency key, because a 504 does not tell you whether the work was done.',
          points: [
            '429 and 503 with Retry-After',
            '502 and 504 with backoff and jitter',
            'Other 4xx need a different request',
            'Only if repeating is safe',
          ],
        },
      ],
    },
    {
      id: 'error-format',
      title: 'Error responses clients can use',
      level: 'core',
      gist: 'An error needs a stable code for the program, a sentence for the person and an ID for whoever has to look it up in the logs.',
      body: [
        'Status codes are too coarse to act on. "422" does not say which field, and "409" does not say which conflict. So the body needs structure, and it has to be the **same structure for every error** in the API, including those produced by the gateway.',
        'RFC 9457 defines one, called **problem details**, with the media type `application/problem+json`. `type` is a URI that identifies the kind of problem, and it is what programs should compare. `title` is a short summary that stays the same for a type. `detail` explains this occurrence. `status` repeats the HTTP code and `instance` identifies the occurrence.',
        'You may add your own members, such as a list of invalid fields. Clients must ignore members they do not know, so you can add more later.',
        'Report all field errors in one response, or a user fixes a form one mistake at a time. Never include a stack trace, an SQL error or a host name. Return a request ID and keep the details in your logs.',
      ],
      example: {
        title: 'A validation error',
        lang: 'http',
        code: `HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.example.com/problems/invalid-booking",
  "title": "The booking is not valid",
  "status": 422,
  "detail": "2 fields need attention.",
  "instance": "/requests/01JF3Q9V",
  "errors": [
    { "pointer": "/endDate", "code": "before_start", "message": "Must be after the start" },
    { "pointer": "/guests", "code": "too_many", "message": "At most 4", "max": 4 }
  ]
}`,
        note: 'errors is an extension member, not part of the standard. Its codes are stable, so a client can show its own translated text and use max without reading the message.',
      },
      trap: 'Letting clients match on the message text because there is no code. The first time someone corrects a typo, an integration breaks. Text is for people and may change at any time.',
      checks: [
        {
          id: 'error-contract',
          question: 'What do you put in an error response, and what do you leave out?',
          answer:
            'A stable machine-readable type or code, a short message for a person, the fields concerned, and a request ID to find it in the logs. Leave out stack traces, SQL and internal names. Use one format for the whole API, for example problem details from RFC 9457, and the right HTTP status code.',
          points: [
            'A stable code that programs can compare',
            'All invalid fields at once',
            'A request ID, not internal details',
            'The same shape everywhere',
          ],
        },
      ],
    },
    {
      id: 'put-vs-patch',
      title: 'Replace or change part: PUT and PATCH',
      level: 'core',
      gist: 'PUT sends the complete new state, so a missing field means "remove it", and PATCH sends instructions for a change.',
      body: [
        '`PUT` replaces the resource with what you send. It is idempotent because the result does not depend on what was there before. It also works for creation when the client picks the address, such as `PUT /users/7/avatar`.',
        'The danger is an old client. It reads a resource, does not know the field you added last month, drops it, and sends the rest back. A strict `PUT` then erases that field.',
        '`PATCH` describes a change, and the media type says how. With **JSON Merge Patch** (`application/merge-patch+json`) you send the fields to change, and `null` removes one. It is easy to read, but it cannot set a value to null and it replaces arrays as a whole. **JSON Patch** (`application/json-patch+json`) is a list of operations, such as `add` or `remove` at a path, for finer changes.',
        'A `PATCH` must be applied completely or not at all. It is not idempotent in general: "append this item" is different the second time. A merge patch that only sets values has the same result when it is repeated.',
      ],
      example: {
        title: 'Merge patch: change, remove, keep',
        lang: 'http',
        code: `PATCH /users/7 HTTP/1.1
Content-Type: application/merge-patch+json
If-Match: "v12"

{
  "city": "Oslo",
  "phone": null,
  "tags": ["admin"]
}`,
        note: 'city changes, phone is removed, and tags becomes exactly ["admin"], whatever it held before. Fields that are not mentioned stay the same.',
      },
      trap: 'Reading "field is missing" and "field is null" as the same thing. After most JSON parsers map the body to a class, both look like null, and an update to the city silently deletes the phone number. Keep track of which fields were present.',
      checks: [
        {
          id: 'put-lost-field',
          question:
            'After you add a `timezone` field, some users keep losing it. The mobile app updates profiles with PUT. What is going on?',
          answer:
            'The old app does not know the field, so its `PUT` leaves it out, and a `PUT` means "this is the whole resource". The server removes it. Offer `PATCH` for partial updates. For old versions already in use, treat a missing field as unchanged and document that, or reject the request.',
          points: [
            'PUT is a complete replacement',
            'Old clients drop fields they do not know',
            'PATCH sends only what changed',
            'Keep unknown or missing fields for old clients',
          ],
        },
        {
          id: 'merge-patch-limits',
          question: 'When is JSON Merge Patch not good enough?',
          answer:
            'When null is a real value in your data, because null means "remove", and when you need to change one element of an array, because arrays are replaced whole. Two clients that each add a tag overwrite one another. Use JSON Patch, or make the elements resources with their own `POST` and `DELETE`.',
          points: [
            'null always means remove',
            'Arrays are replaced, not merged',
            'JSON Patch or a sub-resource instead',
          ],
        },
      ],
    },
    {
      id: 'collections',
      title: 'Lists: pagination, filtering and sorting',
      level: 'production',
      gist: 'Give every list a limit and an order from the first day, and continue from the last item seen, not from a row number.',
      body: [
        'With **offset** pagination the client asks for rows 101 to 120. The database still has to walk over the first 100, so deep pages get slower. If a row is inserted at the top in the meantime, everything moves down, and the client sees an item twice.',
        'With **cursor** pagination the client says "after this item". The server turns that into a condition on the sort columns, which an index answers directly at any depth. The order has to be unique, so add the ID after a column such as `created_at`, which can have equal values.',
        'Make the cursor **opaque**: encode it, and tell clients not to read or build one. You can then change what is inside. It should fail with a clear 400 if it is used with a different sort or filter. What you lose is jumping to page 37 and a cheap total count, which few interfaces need.',
        'Allow filtering and sorting only on named fields that have an index. A general filter language lets any client send you a query that scans the whole table. Set a maximum page size, and say in the documentation that the order of items with equal keys is fixed.',
      ],
      example: {
        title: 'The query behind a cursor',
        lang: 'sql',
        code: `-- GET /events?limit=20&cursor=eyJ0IjoiMjAyNi0xMi0wNVQwMDowMFoiLCJpZCI6NTc2MDB9
CREATE INDEX events_newest ON events (created_at DESC, id DESC);

SELECT id, created_at, name
FROM events
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 21;`,
        note: 'It asks for 21 rows to return 20: the extra row says whether there is a next page. In PostgreSQL with 200,000 rows this read 21 index entries, while OFFSET 100000 read 100,021.',
      },
      trap: 'Paging by `created_at` alone. If several items share a timestamp and the page ends between them, `<` skips the rest and `<=` repeats some. It appears after a bulk import, when thousands of rows have the same time.',
      checks: [
        {
          id: 'cursor-ties',
          question:
            'You page through events with `WHERE created_at < :last`. Users report missing events. Why?',
          answer:
            'Several events have the same timestamp. When a page ends in the middle of them, the condition skips the ones that were not shown. Make the order unique by adding the ID, and compare both: `(created_at, id) < (:t, :id)`, with an index on the same two columns.',
          points: [
            'Timestamps are not unique',
            'A tie at the page boundary loses rows',
            'Add the ID as a tie-breaker in order and condition',
            'The index must match',
          ],
        },
        {
          id: 'total-count',
          question:
            'The product team wants "page 3 of 5,214" on a list with millions of rows. What do you answer?',
          answer:
            'An exact count has to visit every matching row for each request, and it is out of date at once. Ask what people do with the number. Usually "next" and "previous" plus an estimate, or "more than 10,000", is enough. For real reports, compute the count separately and cache it.',
          points: [
            'Counting costs a scan of all matches',
            'Page numbers force offset pagination',
            'Offer has-more, an estimate or a capped count',
          ],
        },
      ],
    },
    {
      id: 'idempotency-keys',
      title: 'Idempotency keys',
      level: 'production',
      gist: 'The client sends the same unique key with every attempt of one operation, and the server stores that key together with the result.',
      body: [
        'A timeout on `POST /payments` leaves the client with two bad choices: give up and maybe lose a payment, or retry and maybe pay twice. An **idempotency key** removes the choice. The client creates a random key per operation, not per attempt, and sends it in an `Idempotency-Key` header.',
        'The server saves the key **in the same transaction as the effect**. If a key is saved first and the work fails, a retry returns nothing useful. If the work is saved first and the server crashes, the retry repeats it. One transaction removes both cases.',
        'Decide the edges in advance. The same key with a different body is a bug in the client, so reject it. A second request while the first is still running must not start the work again: wait, or answer 409. Keep keys for longer than any client will retry. Stripe’s v1 API, for example, may remove them after 24 hours.',
        'The header is common practice but not yet a standard. An IETF draft describes it, with 400 for a missing key, 422 for a reused key with another body, and 409 for a request still in progress.',
      ],
      example: {
        title: 'Key and effect in one transaction',
        lang: 'sql',
        code: `BEGIN;

INSERT INTO idempotency_keys (account_id, key, request_hash)
VALUES (7, 'k1', 'sha256-of-the-body')
ON CONFLICT DO NOTHING
RETURNING key;
-- No row returned: this is a repeat. Compare request_hash, return the saved response.

INSERT INTO orders (account_id, total) VALUES (7, 4200) RETURNING id;

UPDATE idempotency_keys SET status = 201, body = '{"id": 1}'
WHERE account_id = 7 AND key = 'k1';

COMMIT;`,
        note: 'The primary key is (account_id, key). In PostgreSQL a second request at the same time waits at its INSERT until the first commits, then gets no row and finds the saved response. Only one order exists.',
      },
      trap: 'Checking for the key with `SELECT` and then inserting it. Two attempts that arrive together both find nothing, and both create the order. Let a unique constraint decide who is first.',
      checks: [
        {
          id: 'key-external-call',
          question:
            'Your endpoint charges a card through another company’s API. Why is one database transaction not enough for idempotency?',
          answer:
            'The charge is outside the transaction. If the server crashes after charging and before committing, the key is gone and a retry charges again. Commit a record with status "pending" first, call the provider with an idempotency key derived from that record, then store the result. A job checks records that stay pending.',
          points: [
            'A database cannot roll back an external call',
            'Commit the intent before the call',
            'Pass a stable key to the provider',
            'Reconcile records stuck in pending',
          ],
        },
        {
          id: 'key-reuse',
          question:
            'The same idempotency key arrives with a different amount. What should the server do?',
          answer:
            'Reject it, for example with 422, and change nothing. A key stands for one operation, so another body means a bug in the client, such as a constant key. Returning the old response would hide it, and running the request would break the promise. Store a hash of the body with the key so that you can compare.',
          points: [
            'One key means one operation',
            'Compare a stored hash of the request',
            'Fail loudly, do not replay or execute',
          ],
        },
      ],
    },
    {
      id: 'concurrency',
      title: 'Lost updates and ETags',
      level: 'production',
      gist: 'An ETag names one version of a resource, and `If-Match` tells the server to apply a change only if that version is still current.',
      body: [
        'Two people open the same product. Anna changes the price and saves. Ben, who still sees the old price, corrects the title and saves. If the server simply takes the last request, Anna’s price is gone and nobody gets an error. This is a **lost update**.',
        'With an **ETag** the server labels each version. The client returns the label in `If-Match`. If the resource has changed since, the server answers **412** and changes nothing. The client reads the new version and decides what to do. This is optimistic locking: nobody holds a lock while a person is typing.',
        'The comparison must be atomic with the write. In a database it is one statement: `UPDATE products SET ..., version = version + 1 WHERE id = $1 AND version = $2`. If no row was updated, return 412. Reading the version first and writing later leaves a gap.',
        'The same mechanism has two more uses. `If-None-Match: *` on a `PUT` means "create this only if it does not exist". A server can also refuse writes that have no precondition with **428**, so that a client cannot forget it.',
      ],
      example: {
        title: 'Ben’s save is refused',
        lang: 'http',
        code: `GET /products/9 HTTP/1.1

HTTP/1.1 200 OK
ETag: "v7"

PUT /products/9 HTTP/1.1
If-Match: "v7"
Content-Type: application/json

{ "title": "Desk lamp", "price": 40 }

HTTP/1.1 412 Precondition Failed
Content-Type: application/problem+json

{ "title": "The product has changed since you opened it", "status": 412 }`,
        note: 'Anna’s save made the current version "v8", so "v7" no longer matches. Ben’s client can fetch v8, show the difference and send the title again.',
      },
      trap: 'Retrying automatically after a 412 with the new ETag and the old body. That is the lost update again with one more step. Merge the change into the fresh version, or ask the user.',
      checks: [
        {
          id: 'lost-update',
          question:
            'Two editors overwrite each other’s changes. How do you fix that in the API without locking records?',
          answer:
            'Optimistic concurrency. Return an `ETag` with each read and require `If-Match` on writes. The server updates only if the version still matches, in the same SQL statement, and otherwise returns 412. The client reloads and merges. Smaller `PATCH` requests also reduce conflicts, because changes to different fields do not collide.',
          points: [
            'A version travels with the read and comes back with the write',
            '412 when it no longer matches',
            'Check and write in one atomic statement',
            '428 can make the precondition mandatory',
          ],
        },
        {
          id: '409-vs-412',
          question: 'When do you return 409 and when 412?',
          answer:
            '412 when a precondition that the client sent, such as `If-Match`, is false: "your version is old". 409 when the request itself conflicts with the current state although no precondition was given, such as cancelling a shipped order or using a name that is taken. After both, the client has to look at the current state.',
          points: [
            '412 answers a condition in the request headers',
            '409 is a conflict with business state',
            'Neither is solved by sending the same request again',
          ],
        },
      ],
    },
    {
      id: 'caching',
      title: 'Caching responses safely',
      level: 'production',
      gist: '`Cache-Control` says who may store a response and for how long, and an ETag lets a client check cheaply whether its copy is still good.',
      body: [
        'Two questions decide the header. **Who may store it?** `private` allows only the user’s browser, `public` also allows shared caches such as a CDN. **For how long?** `max-age` in seconds. After that the copy is **stale** and has to be checked with the server.',
        'Checking is a **conditional request**. The client sends `If-None-Match` with its ETag. If nothing changed, the server answers **304** without a body. That saves bandwidth, and it saves work on the server only if you can compute the ETag without building the whole response.',
        '`no-cache` does not mean "do not store". It means "store it, but check before each use". `no-store` is the one that forbids storing. Use it for data that must not stay on a disk.',
        'A cache finds a stored response by method and URL. If the content also depends on a request header, name that header in **`Vary`**, or a French page may be served to an English reader. HTTP forbids shared caches to reuse responses to requests with an `Authorization` header unless you allow it. There is no such rule for cookies, so mark personal responses `private` yourself.',
      ],
      example: {
        title: 'Three kinds of response',
        lang: 'http',
        code: `# Same for everyone, may be a minute old
Cache-Control: public, max-age=60
ETag: "catalog-318"

# Personal, always check with the server first
Cache-Control: private, no-cache
ETag: "profile-7-v12"

# Must not be stored anywhere
Cache-Control: no-store`,
        note: 'The second one still saves time: the browser sends If-None-Match and usually receives a 304 with no body.',
      },
      trap: 'Leaving out `Cache-Control` and assuming that nothing is cached. HTTP allows a cache to estimate a lifetime for a 200 response without one, often from `Last-Modified`. Set the header on every response, including errors.',
      checks: [
        {
          id: 'no-cache-vs-no-store',
          question:
            'What is the difference between `no-cache` and `no-store`, and which one would you use for an account page?',
          answer:
            '`no-cache` allows storing but requires a check with the server before each use. `no-store` forbids storing at all. For an ordinary account page use `private, no-cache` with an ETag: always current, and cheap when nothing changed. For bank statements or medical data use `no-store`.',
          points: [
            'no-cache means revalidate every time',
            'no-store means keep no copy',
            'private keeps it out of shared caches',
          ],
        },
        {
          id: 'etag-saves-what',
          question: 'You add ETags to an endpoint, but the database load does not go down. Why?',
          answer:
            'The server probably loads the data, builds the JSON and hashes it, and only then answers 304. You save bandwidth, not work. Derive the ETag from something cheap, such as a version column or a last-changed timestamp, and compare it before the expensive query. Or add `max-age`, so that some requests never arrive.',
          points: [
            '304 avoids the body, not the computation',
            'Use a version you can read cheaply',
            'max-age avoids the request entirely',
          ],
        },
      ],
    },
    {
      id: 'auth-and-limits',
      title: 'Signalling identity and limits',
      level: 'production',
      gist: 'Send credentials in the `Authorization` header, check permission for each object, and tell clients about limits before they reach them.',
      body: [
        'Credentials belong in `Authorization: Bearer ...`, never in the URL. URLs end up in access logs, browser history and the `Referer` header. Without valid credentials the answer is 401, and `WWW-Authenticate` tells the client which scheme to use.',
        'The first item on OWASP’s list of API risks (2023) is a missing **object check**. The token is valid, the user is signed in, and `GET /invoices/1002` returns another customer’s invoice because nobody compared the owner. Do the check in the query itself, for example `WHERE id = $1 AND account_id = $2`, so that it cannot be forgotten.',
        'Rate limits protect the service, and a good limit is one a client can plan for. Return **429** with `Retry-After`. Many APIs also send the remaining quota with every response. The names differ between providers. An IETF draft defines `RateLimit` and `RateLimit-Policy`, but it is not yet a standard.',
        'Count per account or key, not per IP address, because a whole office can share one address. Decide what counts: a request that exports a year of data should cost more than reading one record.',
      ],
      example: {
        title: 'A limit the client can work with',
        lang: 'http',
        code: `HTTP/1.1 429 Too Many Requests
Retry-After: 20
Content-Type: application/problem+json

{
  "type": "https://api.example.com/problems/rate-limited",
  "title": "Too many requests",
  "status": 429,
  "detail": "100 requests per minute are allowed. Try again in 20 seconds."
}`,
        note: 'Retry-After may be a number of seconds or a date. A client that honours it stops guessing, and the wave of early retries does not happen.',
      },
      trap: 'Using random UUIDs as protection. An ID that is hard to guess still appears in links, logs and support tickets. It is a good second layer, but the permission check has to stand on its own.',
      checks: [
        {
          id: 'object-level-check',
          question:
            'Every endpoint requires a valid token, and still one customer could read another’s invoices. What was missing?',
          answer:
            'Authorization per object. The token proves who is calling, not that this invoice is theirs. Every read and write must check ownership or a role for that record, best in the data query by filtering on the account. Test it with two accounts, where each asks for the other’s IDs.',
          points: [
            'Authentication is not authorization',
            'Check each object, not only each endpoint',
            'Put the tenant filter in the query',
            'Test with a second account',
          ],
        },
      ],
    },
    {
      id: 'long-running-jobs',
      title: 'Work that takes longer than a request',
      level: 'production',
      gist: 'Accept the job, answer 202 with the address of a job resource, and let the client ask for its state or be told when it is done.',
      body: [
        'If a report takes two minutes, holding the connection open is fragile. A proxy closes it after its idle timeout, the client retries, and you calculate the report twice. The request should only **start** the work.',
        'Return **202 Accepted** with a `Location` that points to a job, for example `/exports/17`. Create the job in the database before you answer. If it exists only in memory, a restart loses work that you promised to do.',
        'A `GET` on the job returns its status, its progress if you know it, and a link to the result or a structured error at the end. `Retry-After` tells the client how often to ask. A failed job is still a successful `GET`: return 200 with `"status": "failed"`, because reading the job worked.',
        'For clients that are servers, a **webhook** avoids polling. Webhooks can arrive twice, late, out of order or not at all. So sign them, include an event ID to remove duplicates, retry with backoff, and keep the job endpoint so that the receiver can check.',
      ],
      example: {
        title: 'Start, ask, fetch',
        lang: 'http',
        code: `POST /exports HTTP/1.1
Idempotency-Key: 6f0c1f0e-6a52-4c0e-9f43-2d3a1f1b7c55

HTTP/1.1 202 Accepted
Location: /exports/17
Retry-After: 5

GET /exports/17 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": 17,
  "status": "done",
  "result": "/exports/17/file",
  "expiresAt": "2026-12-22T10:00:00Z"
}`,
        note: 'The idempotency key means that a repeated POST returns the same job. The job has its own address, so a page reload or another device can find it again.',
      },
      trap: 'Returning 200 as soon as the job is queued. The client believes that the work is done and reads old data. 202 makes no promise about the outcome, and that is exactly what you want to say.',
      checks: [
        {
          id: 'job-api-design',
          question: 'Design the API for an export that can take ten minutes.',
          answer:
            '`POST /exports` stores a job and returns 202 with its URL. An idempotency key prevents duplicates. `GET /exports/{id}` returns queued, running, done or failed, with `Retry-After` while it runs and an expiring download link at the end. Offer cancel, and a signed webhook for server clients. A worker takes jobs from the stored queue.',
          points: [
            '202 with a job resource',
            'The job is stored before you answer',
            'Status, error and result have an address',
            'Idempotent start, plus polling or webhook',
          ],
        },
        {
          id: 'webhook-delivery',
          question: 'What must the receiver of a webhook be ready for?',
          answer:
            'Duplicates, events out of order, delays and forged calls. Verify the signature over the raw body, store the event ID to skip repeats, answer 2xx quickly and process later. Treat the event as a hint, and read the current state from the API before doing something important.',
          points: [
            'Verify the signature on the raw body',
            'Remove duplicates by event ID',
            'Do not depend on the order',
            'Acknowledge fast, work in the background',
          ],
        },
      ],
    },
    {
      id: 'bulk',
      title: 'Bulk operations',
      level: 'staff',
      gist: 'A batch endpoint saves round trips, but you have to decide what happens when item 57 of 100 fails.',
      body: [
        'Clients with 5,000 records do not want 5,000 requests. HTTP/2 makes many small requests cheaper, so first check whether plain parallel requests are enough. A batch is worth it when each request has a high fixed cost, or when the items have to succeed together.',
        '**All or nothing** is easy to understand: one transaction, one status code. It works for small batches of related items. One bad row rejects everything, and a large transaction holds locks for a long time.',
        '**Partial success** fits imports. Each item gets its own result, so a single status code cannot describe the outcome. Common choices are 200 with a result per item, or 207 Multi-Status, which comes from WebDAV. Whichever you use, clients that look only at the status code must not believe that everything worked, so document it clearly.',
        'Give each item an ID chosen by the client. It connects a result to its input, and it makes a repeat of the whole batch safe, because items that were already applied are recognized. Limit the number of items and the size in bytes, and turn a very large batch into a job.',
      ],
      example: {
        title: 'One result per item',
        lang: 'json',
        code: `{
  "succeeded": 1,
  "failed": 1,
  "results": [
    { "clientId": "row-1", "status": 201, "id": 8812 },
    {
      "clientId": "row-2",
      "status": 422,
      "error": {
        "type": "https://api.example.com/problems/invalid-contact",
        "title": "The email address is not valid"
      }
    }
  ]
}`,
        note: 'The totals make a partial failure hard to overlook, and clientId lets the caller resend only the rows that failed.',
      },
      trap: 'Matching results to inputs by position. If the server skips, splits or reorders items, or the client sorts its list, errors are attached to the wrong rows. Use an ID in each item.',
      checks: [
        {
          id: 'partial-failure',
          question: 'A client sends 100 contacts and three are invalid. What does your API do?',
          answer:
            'That depends on whether the items belong together. For an import, apply the 97 and return a result per item with a client ID and an error, plus totals, so the client can fix and resend three. For items that only make sense together, such as the lines of a journal entry, reject all with 422. Document it, and never report plain success.',
          points: [
            'Choose atomic or partial by meaning',
            'A result for each item, matched by ID',
            'Totals so that failure is visible',
            'Resending must be safe',
          ],
        },
      ],
    },
    {
      id: 'evolution',
      title: 'Changing an API without breaking clients',
      level: 'staff',
      gist: 'Add, never take away: most changes can be made compatible, and a new version is the expensive exception.',
      body: [
        'You do not control when clients update. A mobile app from two years ago still calls you. So the useful question is not which version scheme to use but **what breaks a client**.',
        'Usually safe: a new endpoint, a new optional request field, a new response field. Not safe: removing or renaming a field, changing its type or meaning, making an optional field required, stricter validation, a smaller page size. A new value in a response enum is in between. It breaks clients whose code covers only the known values, so tell clients from the start to handle unknown ones.',
        'For a real change, expand and contract. Add the new field beside the old one and fill both. Move clients over and **measure** who still uses the old one, per API key. Remove it only when the number is close to zero. The `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594) announce this in a form that machines can read.',
        'Whether a version is in the path or in a header matters less. The path is easy to see, to route and to test. The real cost is keeping two behaviours alive. Keep one implementation and translate old versions at the edge.',
      ],
      example: {
        title: 'Announcing the end of a field or endpoint',
        lang: 'http',
        code: `HTTP/1.1 200 OK
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: <https://api.example.com/docs/migrate-orders>; rel="deprecation"
Content-Type: application/json

{ "id": 42, "total": 4200, "amount": { "value": 4200, "currency": "EUR" } }`,
        note: 'Deprecated from 1 January 2027, and gone after 1 July 2027. Until then total and amount are both filled, so old and new clients work with the same response.',
      },
      trap: 'Making validation stricter as a "bug fix". Requests that worked yesterday now fail, for the client exactly the same as removing an endpoint. Log what would be rejected first, contact the callers, then enforce.',
      checks: [
        {
          id: 'breaking-or-not',
          question:
            'You want to add the value "paused" to a `status` field in responses. Is that a breaking change?',
          answer:
            'It can be. Clients with a fixed enum or an exhaustive switch may crash or treat it as something else. If the documentation has always said that new values may appear, it is acceptable. Otherwise keep the old value, add a new field with the detail, or return the new value only to clients that opt in.',
          points: [
            'Typed clients may reject unknown values',
            'State the rule before the first release',
            'A new field or opt-in avoids the break',
          ],
        },
        {
          id: 'retire-endpoint',
          question: 'How do you remove an endpoint that partners still use?',
          answer:
            'Measure usage by client, publish the replacement and a migration guide, then announce a date with `Deprecation` and `Sunset` headers and direct contact. Watch the numbers fall. Shortly before the date, switch it off for short periods to find those who did not read the message. After it, answer 410 with a link.',
          points: [
            'Usage per client decides, not the calendar alone',
            'Announce in headers, documentation and personally',
            'Short planned outages find forgotten callers',
            '410 Gone afterwards',
          ],
        },
      ],
    },
    {
      id: 'when-not-rest',
      title: 'When REST is the wrong tool',
      level: 'staff',
      gist: 'REST is strong where resources are read by many unknown clients, and weaker for streams, for commands between your own services and for screens that need ten resources.',
      body: [
        'REST gives you caching, simple tools and clients in every language. It fits public APIs and data that is read more often than it is changed. Its costs show up in other shapes of problem.',
        '**Many resources per screen.** A mobile screen that needs a user, their orders and the products in them makes several round trips or gets far more than it shows. GraphQL lets the client ask for exactly the fields it needs. In return you handle query cost limits, per-field authorization and caching yourself. A backend for each frontend is a smaller step with much of the gain.',
        '**Calls between your own services.** gRPC gives you a schema, generated clients, streaming and a compact binary format over HTTP/2. Browsers cannot call it without a proxy such as gRPC-Web, and you cannot read the traffic with simple tools.',
        '**Data that is pushed.** For live updates use server-sent events or WebSocket. For work that must survive a restart, or has several consumers, use a queue or an event stream, not a chain of HTTP calls that all have to be up at the same time.',
      ],
      table: {
        columns: ['Need', 'Good first choice'],
        rows: [
          ['Public API, many unknown clients', 'REST with OpenAPI'],
          ['Many screens with different data needs', 'GraphQL, or a backend per frontend'],
          ['Low-latency calls between your own services', 'gRPC'],
          ['Live updates in a browser', 'Server-sent events or WebSocket'],
          ['Work that may wait and must not be lost', 'A queue or event stream'],
        ],
      },
      trap: 'Choosing one style for everything. Most mature systems use REST at the edge, something typed between services, and events for work in the background. The question is which boundary you are designing.',
      checks: [
        {
          id: 'rest-graphql-grpc',
          question:
            'REST, GraphQL or gRPC for a new product with a web app, a mobile app and partners?',
          answer:
            'REST for partners, because it is stable, cacheable and usable from any language. For our own apps, start with REST plus a backend for the frontend, and move to GraphQL if many screens need different shapes. gRPC between internal services if latency or typed contracts matter. I would start with one style and add the next when a real problem appears.',
          points: [
            'Decide per boundary, not once for all',
            'Partners need stability and simple tools',
            'GraphQL moves cost control to the server',
            'gRPC suits service-to-service calls',
          ],
        },
        {
          id: 'sync-chain',
          question:
            'Checkout calls inventory, payment, email and analytics over REST, one after another. What worries you?',
          answer:
            'Availability multiplies: if each is up 99.9% of the time, four in a row are up about 99.6%, and latency adds up. Email and analytics should not be able to fail an order. Keep the calls that decide the outcome synchronous, with timeouts, and publish an event for the rest, written in the same transaction as the order.',
          points: [
            'Failure and latency add up along the chain',
            'Separate what decides from what follows',
            'Publish an event for side effects',
            'An outbox keeps order and event consistent',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Design for the request whose answer got lost',
      detail:
        'Most API reviews discuss names and paths. The expensive bugs come from a timeout after the work was done. Ask of every write endpoint "what if this is sent again?" before it ships, because adding idempotency later means changing every client.',
    },
    {
      title: 'Whatever you return becomes a promise',
      detail:
        'Clients depend on things you never documented: the order of a list, an error text, a field that was always filled. Return as little as you can defend, because adding a field takes a day and removing one takes a year.',
    },
    {
      title: 'Consistency is worth more than being right',
      detail:
        'Whether bad input is a 400 or a 422 hardly matters. An API that does both forces every client to handle both. Write the rules down once, check them automatically against the OpenAPI file, and stop discussing them in each review.',
    },
  ],
};
