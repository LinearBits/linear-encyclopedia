import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'http-networking',
  reviewed: '2026-12',
  scope: 'DNS, TCP, TLS 1.3 and HTTP/1.1 to HTTP/3',
  model:
    'A web request is a stack of conversations. DNS turns a name into an address, TCP or QUIC sets up a reliable connection, TLS proves who is at the other end and encrypts, and HTTP asks for something. Each layer costs round trips the first time and almost nothing when its result is reused. So slowness usually means a layer was set up again without need, and strange errors usually mean that two machines on the path disagree about whether a connection, a cached answer or a request is still valid.',
  concepts: [
    {
      id: 'url-journey',
      title: 'From a URL to the first byte',
      level: 'core',
      gist: 'A first visit pays for DNS, a TCP handshake, a TLS handshake and then the request; later requests skip all but the last.',
      body: [
        'The browser reads the URL and looks for a usable copy in its **cache**. If there is none, it needs an address, so it asks **DNS**. Then it opens a **TCP** connection (one round trip), sets up **TLS 1.3** (one more), and sends the HTTP request (one more until the first byte of the answer).',
        'A **round trip** is the time to the server and back, and it is set by distance, not by bandwidth. At 100 ms per round trip the first byte takes at least 300 ms plus DNS plus the server’s own work. This is why a CDN helps even for content it cannot cache: the handshakes end at a machine near the user.',
        'The address usually belongs to a CDN or load balancer, not to your application. That machine ends TLS, picks a backend, and sends the request over a connection it already has open.',
        'Then the browser parses the HTML, finds more URLs and repeats the process. For the same origin it reuses the connection. Every new domain starts again with DNS, which is what `preconnect` prepares in advance.',
      ],
      example: {
        title: 'Seeing each step with curl',
        lang: 'sh',
        code: `curl -s -o /dev/null https://example.com/ -w '
dns    %{time_namelookup}
tcp    %{time_connect}
tls    %{time_appconnect}
ttfb   %{time_starttransfer}
total  %{time_total}
'`,
        note: 'All values are seconds since the start, so subtract neighbours. One run gave 0.024, 0.041, 0.072, 0.109 and 0.109: about 24 ms for DNS, 18 for TCP, 30 for TLS and 37 for the request.',
      },
      trap: 'Reciting the steps without saying which ones are skipped. Interviewers follow up with "and the second request?". The answer is that DNS is cached and the connection is open, so it costs one round trip plus server time.',
      checks: [
        {
          id: 'first-vs-second-request',
          question:
            'The first request to an API takes 400 ms and the next ones 90 ms. Where did 310 ms go?',
          answer:
            'Into setup: the DNS lookup, one round trip for TCP and one for TLS 1.3. The later requests reuse the open connection and pay only for one round trip and the server’s work. Keep connections alive, open them early, or end TLS closer to the user. A cold cache or a cold process on the server can add to it.',
          points: [
            'DNS, TCP and TLS happen once per connection',
            'Each handshake costs a round trip',
            'Reuse or preconnect avoids it',
            'Measure with curl timings before blaming the server',
          ],
        },
        {
          id: 'cdn-uncacheable',
          question: 'Why can a CDN speed up API responses that must not be cached?',
          answer:
            'The user’s TCP and TLS handshakes end at a nearby edge server, so those round trips are short. The edge then uses a warm connection to your origin, already set up and past slow start. Only the request itself travels the long way, once.',
          points: [
            'Handshakes end near the user',
            'Warm, reused connections to the origin',
            'Distance sets the round-trip time',
          ],
        },
      ],
    },
    {
      id: 'dns',
      title: 'DNS and what TTL really means',
      level: 'core',
      gist: 'DNS is a distributed lookup whose answers are cached for their TTL, so a change takes effect when the old copies expire, not when you save it.',
      body: [
        'Your machine asks a **recursive resolver**, run by your provider, your company or a public service. If the resolver has no answer in its cache, it asks a root server, which points to the servers for `.com`, which point to the **authoritative** servers for the domain. Those hold the records.',
        'The records to know: `A` and `AAAA` give IPv4 and IPv6 addresses. `CNAME` says "this name is another name" and cannot stand beside other records, so it is not allowed at the top of a zone such as `example.com`. `MX` is for mail, `TXT` for verification texts, and `HTTPS` tells clients in advance which protocols a site supports.',
        'Each answer has a **TTL** in seconds, and caches keep it that long. Before you move a service, lower the TTL, wait for the old TTL to pass, then change the record. "Name does not exist" is cached too, for a time set by the zone’s `SOA` record. If you open a name before you create it, you may have to wait.',
        'A TTL controls new lookups only. A process with an open connection pool goes on using the old address until its connections close, and some runtimes keep answers longer than the TTL. That is the usual reason why traffic still reaches an old server hours later.',
      ],
      trap: 'Saying "DNS propagation takes 48 hours". Nothing is pushed out. Caches expire one by one, and the longest wait is the TTL the old record had. A change with a 60-second TTL is visible in about a minute wherever caches respect it.',
      checks: [
        {
          id: 'dns-failover-slow',
          question:
            'You switched a DNS record with a 60-second TTL to a new server, but an hour later some traffic still goes to the old one. Why?',
          answer:
            'TTL affects lookups, and clients with open connections do not look anything up. Connection pools keep using the old address. Some clients and runtimes also cache names longer than the TTL. Set a maximum lifetime for pooled connections, close connections on the old server gracefully, and keep it running until its traffic reaches zero.',
          points: [
            'Open connections never look up the name again',
            'Some runtimes ignore the TTL',
            'Limit the lifetime of pooled connections',
            'Drain the old server before you stop it',
          ],
        },
        {
          id: 'plan-dns-move',
          question:
            'How do you move a domain to a new IP address with as little disruption as possible?',
          answer:
            'Lower the TTL at least one old TTL before the move, so caches hold short-lived copies. Run old and new servers at the same time, change the record, and watch the traffic on both. When the old one is idle, stop it and raise the TTL again. Going back is quick, because the TTL is short.',
          points: [
            'Lower the TTL in advance, by at least the old TTL',
            'Both servers run during the change',
            'Watch real traffic, not a timer',
            'Short TTL makes the rollback fast',
          ],
        },
      ],
    },
    {
      id: 'tcp',
      title: 'TCP: a reliable stream that starts slowly',
      level: 'core',
      gist: 'TCP turns packets that may be lost into an ordered stream of bytes, and it begins with a small amount of data until it learns what the path can carry.',
      body: [
        'The **three-way handshake** (SYN, SYN-ACK, ACK) lets both sides agree on starting sequence numbers and keeps old, delayed packets from opening a connection. It takes one round trip before the client can send data.',
        'Every byte has a number. The receiver acknowledges what has arrived, and the sender repeats what was lost. Data is delivered **in order**, so one lost packet holds back everything behind it, even if it has already arrived. This is head-of-line blocking at the transport level.',
        'Two limits control the speed. **Flow control** protects the receiver: it says how much it has room for. **Congestion control** protects the network: the sender starts with about ten packets (some 14 KB), roughly doubles that each round trip, and slows down when packets are lost. This is called **slow start**, and it is why a fresh connection cannot use a fast line at once.',
        'The side that closes first keeps the connection in **TIME_WAIT** for a while, so that late packets cannot be mistaken for a new connection. A client that opens and closes thousands of connections per second can run out of local ports this way.',
      ],
      table: {
        columns: ['Error', 'What happened', 'Look at'],
        rows: [
          [
            'Connection refused',
            'The host answered, but nothing listens on that port',
            'Is the process up, on the right port and interface?',
          ],
          ['Connection timed out', 'No answer at all', 'Firewall, security group, wrong address'],
          [
            'Connection reset',
            'The other side ended it abruptly',
            'Crash, or a reused connection that was already closed',
          ],
        ],
      },
      trap: 'Treating TCP as a message protocol. It is a stream of bytes: one write can arrive in two reads, and two writes in one. Any protocol on top needs its own framing, such as a length in front or a separator.',
      checks: [
        {
          id: 'refused-vs-timeout',
          question:
            'What is the difference between "connection refused" and "connection timed out"?',
          answer:
            'Refused means that you reached the machine and it said no, usually because no process listens on that port. Timed out means that no answer came back: a firewall dropped the packets, the address is wrong or the host is down. The first points to the application, the second to the network path.',
          points: [
            'Refused is an active answer (RST)',
            'A timeout is silence, often a firewall',
            'They send you to different places',
          ],
        },
        {
          id: 'slow-start-effect',
          question: 'A 200 KB file takes several round trips on a very fast line. Why?',
          answer:
            'Slow start. A new connection sends about ten packets, some 14 KB, and waits for acknowledgements before it sends more, then roughly doubles each round trip. So 200 KB needs about four round trips whatever the bandwidth. Reuse warm connections, send less, or move the server closer.',
          points: [
            'The first window is about 14 KB',
            'It roughly doubles per round trip',
            'Latency, not bandwidth, decides for small files',
            'Warm connections have already grown',
          ],
        },
      ],
    },
    {
      id: 'tls',
      title: 'TLS 1.3: who is there, and a shared key',
      level: 'core',
      gist: 'In one round trip both sides create a shared key, and the server proves with a certificate that it owns the name you asked for.',
      body: [
        'TLS gives three things: nobody on the path can read the data (**confidentiality**), nobody can change it unnoticed (**integrity**), and you are talking to the right server (**authentication**).',
        'The client sends its half of a key exchange in the first message. The server answers with its half, and from then on both can compute the same key without ever sending it. Everything after that is encrypted, including the certificate. TLS 1.3 needs **one round trip**. TLS 1.2 needed two.',
        'The server sends its **certificate** and signs the handshake with the matching private key. The client checks that the name is in the certificate, that it has not expired, and that a chain of signatures leads to an authority it trusts. Most production failures are here: an expired certificate, a missing intermediate certificate, or a name that is not listed.',
        'The keys are new for each connection. If the server’s private key is stolen later, recorded traffic still cannot be read. This is **forward secrecy**. On a return visit the client can resume and send data at once (**0-RTT**), but an attacker can replay that data, so it is only for requests that are safe to repeat.',
      ],
      trap: 'Testing only in a browser. Browsers can often repair a missing intermediate certificate, and curl, Java or a mobile app cannot. "It works in Chrome" and "unable to get local issuer certificate" are then the same problem: the server does not send the full chain.',
      checks: [
        {
          id: 'tls-guarantees',
          question: 'What does the padlock in the browser prove, and what does it not prove?',
          answer:
            'That the connection is encrypted and that the server holds a certificate for this exact domain name. It does not prove that the company is honest or that the domain is the one you meant. A phishing site can have a valid certificate for its own name. It also says nothing about what happens to your data after the server.',
          points: [
            'Encryption and integrity in transit',
            'Control of that domain name',
            'Not the honesty of the owner',
            'Not what happens behind the server',
          ],
        },
        {
          id: 'zero-rtt-risk',
          question: 'TLS 1.3 allows 0-RTT data. Why not use it for every request?',
          answer:
            'Early data has no protection against replay between connections, and it lacks forward secrecy. Someone who records the first message can send it again, so a `POST` that moves money could run twice. Allow it only for safe requests, or have the server refuse early data elsewhere. The gain is one round trip on a resumed connection.',
          points: [
            'Early data can be replayed',
            'It has no forward secrecy',
            'Only for safe, repeatable requests',
          ],
        },
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and what "same site" means',
      level: 'core',
      gist: 'A cookie is a small value the server sets and the browser sends back by itself, and its attributes decide where, when and to whom.',
      body: [
        'HTTP has no memory between requests. A server that wants one sends `Set-Cookie`, and the browser returns the value with each matching request. "By itself" is both the benefit and the danger: the browser attaches the cookie even if another site caused the request.',
        '`HttpOnly` hides the cookie from JavaScript. `Secure` sends it only over HTTPS. Without `Domain` it goes only to the host that set it, and with `Domain=example.com` also to every subdomain. Without `Max-Age` or `Expires` it is a session cookie, which browsers may still restore after a restart.',
        '`SameSite` decides about requests from other sites. A **site** is the registrable domain, so `app.example.com` and `api.example.com` are the same site although they are different origins. Two customers of a public suffix such as `github.io` are not.',
        'Chromium-based browsers treat a cookie without `SameSite` as `Lax`. Firefox and Safari do not by default, so always write the attribute. A name that starts with `__Host-` makes the browser insist on `Secure`, `Path=/` and no `Domain`, which stops a subdomain from planting its own version.',
      ],
      example: {
        title: 'A session cookie with sensible settings',
        lang: 'http',
        code: `Set-Cookie: __Host-session=9f2c7a; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800`,
        note: 'Sent only over HTTPS and only to this exact host, not readable by JavaScript, not sent with POST requests from other sites, and gone after eight hours.',
      },
      table: {
        columns: ['SameSite', 'Link from another site', 'POST, fetch or image from another site'],
        rows: [
          ['`Strict`', 'Not sent', 'Not sent'],
          ['`Lax`', 'Sent', 'Not sent'],
          [
            '`None` (needs `Secure`)',
            'Sent',
            'Sent, unless the browser blocks third-party cookies',
          ],
        ],
      },
      trap: 'Storing a lot in cookies. They are sent with every request to that host, including each image, so 4 KB of cookies can be larger than everything else in the request. Store an ID and keep the data on the server.',
      checks: [
        {
          id: 'strict-logged-out',
          question:
            'Users who follow a link from an email to your app appear logged out, but a reload fixes it. What is the cause?',
          answer:
            'The session cookie is `SameSite=Strict`, so the browser leaves it out when the navigation starts on another site. The reload starts on your own site and sends it. Use `Lax`, which is sent with top-level links but not with cross-site `POST`. If sensitive actions need more, add a second `Strict` cookie for those.',
          points: [
            'Strict withholds the cookie on links from elsewhere',
            'A reload counts as same-site',
            'Lax is the usual choice for sessions',
          ],
        },
        {
          id: 'same-site-vs-origin',
          question:
            'Are `https://app.example.com` and `https://api.example.com` the same origin? The same site? Why does it matter?',
          answer:
            'Different origins, because the host differs, but the same site, because they share the registrable domain. So a `fetch` between them needs CORS, while `SameSite=Lax` or `Strict` cookies are still sent, if the cookie’s host and the credentials mode allow it. The two rules answer different questions.',
          points: [
            'Origin is scheme, host and port',
            'Site is the registrable domain, with the scheme',
            'CORS follows origins, SameSite follows sites',
          ],
        },
      ],
    },
    {
      id: 'http-versions',
      title: 'HTTP/1.1, HTTP/2 and HTTP/3',
      level: 'production',
      gist: 'The meaning of HTTP stayed the same; each version changed how requests share a connection and what one lost packet can hold up.',
      body: [
        'In **HTTP/1.1** a connection carries one response at a time. A slow response blocks the ones behind it, so browsers open about six connections per host. Pipelining was meant to help, but responses still had to come back in order, and browsers do not use it.',
        '**HTTP/2** splits messages into frames and gives each request a **stream** number. Many requests share one connection and their answers can mix. Headers are compressed. But everything runs over one TCP connection, so a lost packet stops all streams until it has been repeated. The blocking moved from HTTP down to TCP.',
        '**HTTP/3** runs over QUIC, which uses UDP and brings its own streams. A lost packet delays only the streams whose data it carried. QUIC combines the transport handshake with TLS 1.3, so a new connection needs one round trip in place of two. It can also survive a change of network, for example from Wi-Fi to mobile.',
        'Client and server agree on HTTP/2 during the TLS handshake, in a field called ALPN. A browser learns about HTTP/3 from an `Alt-Svc` header or an `HTTPS` DNS record, and goes back to TCP if UDP is blocked. Between your load balancer and your services, HTTP/1.1 with keep-alive is often fine.',
      ],
      table: {
        columns: ['', 'HTTP/1.1', 'HTTP/2', 'HTTP/3'],
        rows: [
          ['Transport', 'TCP', 'TCP', 'QUIC over UDP'],
          ['Requests at once per connection', 'One', 'Many streams', 'Many streams'],
          ['One lost packet delays', 'That connection', 'All streams', 'Only the streams affected'],
          ['Round trips before the first request, with TLS 1.3', '2', '2', '1'],
          ['Header compression', 'None', 'HPACK', 'QPACK'],
        ],
      },
      trap: 'Keeping HTTP/1.1 tricks after the move. Splitting assets over several domains forces extra DNS lookups and handshakes, and it prevents the sharing of one connection that HTTP/2 is built on.',
      checks: [
        {
          id: 'h2-slower-on-loss',
          question:
            'On a bad mobile network a page loads more slowly with HTTP/2 than with HTTP/1.1. How is that possible?',
          answer:
            'HTTP/2 puts all requests on one TCP connection. TCP delivers in order, so a single lost packet stops every stream until it is sent again. With HTTP/1.1 six connections fail independently, and five go on. HTTP/3 solves it, because QUIC repairs losses per stream.',
          points: [
            'One TCP connection means one point of blocking',
            'Six connections spread the loss',
            'QUIC streams recover independently',
          ],
        },
        {
          id: 'h3-no-gain',
          question:
            'You turned on HTTP/3 and the metrics barely moved. When would you expect that?',
          answer:
            'When users are close, on stable networks, and connections are long-lived. HTTP/3 saves a round trip at setup and limits the effect of loss, so without loss or many new connections there is little to gain. The time may also be in the server, or in heavy JavaScript. Look at slow percentiles and mobile users, not the median.',
          points: [
            'Gains come from loss, latency and new connections',
            'Good networks have little of these',
            'Look at p95 and mobile separately',
            'Server time is unchanged',
          ],
        },
      ],
    },
    {
      id: 'connection-reuse',
      title: 'Keep-alive and connection pools',
      level: 'production',
      gist: 'A pool keeps connections open for the next request, which saves handshakes and also limits how much work you send at the same time.',
      body: [
        'HTTP/1.1 connections stay open by default. A client library keeps finished ones in a **pool** and gives them to the next request. Without reuse each call pays for TCP and TLS again and starts with a small window.',
        'The size follows from **Little’s law**: connections in use equal requests per second times seconds per request. At 200 requests per second and 50 ms each, about 10 are busy on average. Add room for peaks. If the dependency slows to 500 ms, you suddenly need 100, the pool is empty, and requests wait in line.',
        'That wait is easy to miss. The dependency reports 50 ms and your caller measures 2 s, because the time was spent **waiting for a connection**. Measure it separately and give it its own, short timeout.',
        'Both ends close idle connections. If the server closes one at the moment the client sends on it, the client sees a reset. The rule is that the **sender’s idle timeout is shorter** than the receiver’s. AWS, for example, advises an application timeout longer than the load balancer’s 60 s. Set a maximum lifetime as well, so that connections move to new addresses.',
      ],
      example: {
        title: 'Is the connection reused?',
        lang: 'sh',
        code: `curl -s -o /dev/null -o /dev/null \\
  -w '%{num_connects} new, tls done at %{time_appconnect}, total %{time_total}\\n' \\
  https://example.com/ https://example.com/`,
        note: 'curl fetches both URLs in one process. The first line reports 1 new connection. The second reports 0 new and a TLS time of zero, because the connection was still open.',
      },
      trap: 'Answering a slow dependency with a bigger pool. More connections push more parallel work at something that is already struggling. The limit is a safety valve: when it is full, fail fast.',
      checks: [
        {
          id: 'pool-wait',
          question:
            'Your service sees 2 s for calls to a dependency whose own dashboard shows 50 ms. Where is the time?',
          answer:
            'Probably in your process, waiting for a free connection from the pool. The dependency starts its clock when the request arrives. Measure pool wait, connect time and time to first byte separately. Then find out why connections stay busy: responses that are never read to the end, a pool that is too small, or a burst.',
          points: [
            'Queueing before the request is sent',
            'The server cannot see it',
            'Measure pool wait by itself',
            'Unread responses hold connections',
          ],
        },
        {
          id: 'pool-size',
          question: 'How would you choose the size of a connection pool?',
          answer:
            'Start with Little’s law: requests per second times average duration gives the connections in use, for example 200 times 0.05 is 10. Add room for peaks and slow phases. Then check the other side: the limit times the number of instances must fit what the server allows. Set a short wait timeout and measure.',
          points: [
            'Concurrency equals rate times duration',
            'Room for bursts',
            'Multiply by the number of instances',
            'A full pool should fail fast',
          ],
        },
      ],
    },
    {
      id: 'http-caching',
      title: 'Caches between you and the user',
      level: 'production',
      gist: 'A response passes the browser cache and perhaps a CDN, and its headers tell each of them whether to keep it and when to ask again.',
      body: [
        'A browser cache serves one person. A CDN serves everybody from one copy, so a wrong header there is much worse. `private` keeps a response out of shared caches. `s-maxage` sets a lifetime for shared caches only, so you can let the CDN keep something for an hour while browsers ask every minute.',
        'You can clear your CDN, but **you cannot clear a browser**. So the safest pattern has two parts. Files with a content hash in the name, such as `app.3f9a1c.js`, get `max-age` of one year and `immutable`: a change creates a new name. The HTML that names them gets `no-cache`, so it is checked on every visit.',
        'The **cache key** is normally the method and the URL. `Vary: Accept-Encoding` adds a request header to it. `Vary: User-Agent` creates thousands of copies and almost no hits. If the response depends on something that is not in the key, one user gets another’s page.',
        'When a popular entry expires, all requests go to the origin at once. `stale-while-revalidate` lets the cache answer with the old copy and fetch a new one in the background, and many CDNs can combine identical requests into one.',
      ],
      example: {
        title: 'Headers for a single-page app',
        lang: 'http',
        code: `# /assets/app.3f9a1c.js  the name changes with the content
Cache-Control: public, max-age=31536000, immutable

# /index.html  small, checked on every visit
Cache-Control: no-cache
ETag: "build-5120"

# /api/me  personal
Cache-Control: private, no-store`,
        note: 'After a release the browser checks index.html, gets the new file names, and downloads only the files that changed.',
      },
      trap: 'Deleting old hashed files with each release. Someone who loaded the page an hour ago still has the old HTML, and the next lazy-loaded file is a 404. Keep files from earlier releases for some days.',
      checks: [
        {
          id: 'blank-page-after-deploy',
          question:
            'After each deployment some users get a blank page until they reload. What is happening?',
          answer:
            'They have old HTML that points to JavaScript files which no longer exist, either because the HTML was cached or because the tab was open during the release. Send the HTML with `no-cache`, give assets hashed names with a long lifetime, and keep old assets for several days. Handle a failed chunk load by reloading once.',
          points: [
            'HTML and assets are from different releases',
            'no-cache for HTML, long lifetime for hashed files',
            'Keep the previous assets available',
          ],
        },
        {
          id: 'cdn-leak',
          question:
            'A customer saw another customer’s name in the page header. The app has no such bug. Where do you look?',
          answer:
            'At shared caching. A personal response was stored under a URL that is the same for everyone. Check `Cache-Control` and the `Age` or CDN hit header on that URL. Purge it, then mark personal responses `private` or `no-store`, and load personal parts separately from the cached page.',
          points: [
            'A shared cache stored a personal response',
            'The cache key did not include the user',
            'Purge first, then fix the header',
            'Separate public and personal content',
          ],
        },
      ],
    },
    {
      id: 'cors',
      title: 'CORS and the preflight rules',
      level: 'production',
      gist: 'Browsers stop a page from reading responses of another origin; CORS headers are how that other origin says "this page may".',
      body: [
        'An **origin** is scheme, host and port. The same-origin policy lets a page send many cross-origin requests but not **read** the answers. CORS loosens this. It protects users of browsers, not your server: curl and other servers ignore it completely.',
        'A request is sent directly if three things hold. The method is `GET`, `HEAD` or `POST`. The headers set by code are only `Accept`, `Accept-Language`, `Content-Language`, `Content-Type` or a simple `Range`. And the `Content-Type` is `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`, which are the types an HTML form can send.',
        'Anything else first causes a **preflight**: an `OPTIONS` request that asks whether the real one is allowed. JSON bodies, an `Authorization` header, `PUT` and `DELETE` all do. So do two rare cases: a listener on `xhr.upload` and a `ReadableStream` as the body. The browser sends preflights **without cookies**, so a login check that runs before the CORS code answers 401 and everything fails.',
        'With credentials, wildcards stop working. `Access-Control-Allow-Origin` must be the exact origin, and `Access-Control-Allow-Credentials: true` must be there. `Authorization` always has to be named in `Allow-Headers`, never covered by `*`. If you return the caller’s origin from a list, add `Vary: Origin`, or a cache gives one site’s answer to another.',
      ],
      example: {
        title: 'A preflight and the real request',
        lang: 'http',
        code: `OPTIONS /orders/42 HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: authorization,content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, PUT, DELETE
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Max-Age: 7200
Vary: Origin

PUT /orders/42 HTTP/1.1
Origin: https://app.example.com
Authorization: Bearer ...

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
Vary: Origin`,
        note: 'The real response needs the allow-origin header as well. Without Max-Age the preflight is cached for only 5 seconds. Chromium keeps it for at most 2 hours and Firefox for at most 24.',
      },
      trap: 'Copying any `Origin` into `Access-Control-Allow-Origin` together with `Allow-Credentials: true`. Every website can then read your users’ data with their cookies. Compare with a fixed list.',
      checks: [
        {
          id: 'cors-post-executed',
          question:
            'The console says that CORS blocked a cross-origin POST. Did the server process it?',
          answer:
            'If it was a simple request, such as a form-encoded `POST`, yes: the browser sent it and only hid the response. If it needed a preflight and that failed, the real request was never sent. So CORS is no protection against forged requests. For that you need `SameSite` cookies or a CSRF token.',
          points: [
            'Simple requests are sent, only reading is blocked',
            'A failed preflight stops the real request',
            'CORS is not CSRF protection',
          ],
        },
        {
          id: 'preflight-401',
          question:
            'An API works in Postman, but in the browser every call fails with a CORS error and the log shows 401 on OPTIONS. Explain.',
          answer:
            'Postman does not enforce CORS and sends no preflight. The browser asks with `OPTIONS` first, and never includes credentials, so the authentication layer rejects it with 401. A preflight must get a success status. Handle CORS before authentication, and add the headers to error responses too, or real errors also look like CORS problems.',
          points: [
            'Preflights carry no cookies or tokens',
            'Answer OPTIONS before the login check',
            'Only browsers enforce CORS',
            'Error responses need the headers as well',
          ],
        },
        {
          id: 'which-trigger-preflight',
          question:
            'Which of these cause a preflight: a GET with an `Authorization` header, a POST with JSON, a POST with form data?',
          answer:
            'The first two. `Authorization` is not on the list of allowed headers, and `application/json` is not one of the three allowed content types. The form `POST` is sent directly, because an HTML form could always do that. The rule protects old servers from requests that pages could not make before CORS existed.',
          points: [
            'Authorization header: yes',
            'application/json: yes',
            'Form data: no',
            'The line is what a plain HTML form can send',
          ],
        },
      ],
    },
    {
      id: 'proxies',
      title: 'Load balancers, proxies and forwarded headers',
      level: 'production',
      gist: 'A proxy ends one connection and starts another, so your application sees the proxy’s address and has to be told about the real client.',
      body: [
        'A **layer 4** balancer distributes connections by address and port without reading them. A **layer 7** proxy reads HTTP, so it can route by path, end TLS, retry and add headers. The difference matters with HTTP/2 and gRPC. One long connection carries thousands of requests, and a layer 4 balancer sends all of them to one server.',
        'The proxy tells you about the client in headers. `X-Forwarded-For` holds a list, and each proxy **appends** the address it received the request from. `X-Forwarded-Proto` says whether the client used HTTPS. If your framework does not know about it, it builds `http://` links or redirects forever. RFC 7239 defines a standard `Forwarded` header, which is less common.',
        'The client can send these headers itself. Only the entries that your own proxies added are reliable, and those are at the **right** end. Count from the right by the number of proxies you run.',
        'Three codes come from the proxy. **502**: the backend sent something invalid or closed the connection. **503**: there is no healthy backend, or it is overloaded. **504**: the backend did not answer in time. Your application log may show nothing at all, which is itself a clue.',
      ],
      example: {
        title: 'The client’s real address',
        lang: 'js',
        code: `// X-Forwarded-For: 1.1.1.1, 203.0.113.7, 10.0.0.5
// The socket's address is the nearest proxy, 10.0.0.9.
function clientIp(header, socketAddress, trustedProxies) {
  const chain = [...header.split(',').map((ip) => ip.trim()), socketAddress];
  return chain[Math.max(0, chain.length - 1 - trustedProxies)];
}

clientIp('1.1.1.1, 203.0.113.7, 10.0.0.5', '10.0.0.9', 2);`,
        note: 'Returns 203.0.113.7. The two trusted proxies are 10.0.0.9 and 10.0.0.5. The client wrote 1.1.1.1 itself, and code that takes the first entry would believe it.',
      },
      trap: 'Taking the first address in `X-Forwarded-For` for rate limits or an allowlist. Anyone can send that header and pretend to be another address in each request.',
      checks: [
        {
          id: 'spoofed-forwarded-for',
          question:
            'An attacker gets around your rate limit per IP address by sending a random `X-Forwarded-For`. What is wrong in the code?',
          answer:
            'It trusts the left end of the list, which the client controls. Proxies append, so only the entries on the right, from your own proxies, are reliable. Configure how many proxies you trust and take the address just before them, or let the edge overwrite the header. Block direct access to the backend as well.',
          points: [
            'The client can send the header itself',
            'Proxies append on the right',
            'Count trusted hops from the right',
            'The backend must not be reachable directly',
          ],
        },
        {
          id: 'grpc-imbalance',
          question:
            'You add five more gRPC servers behind a load balancer, but the old ones stay hot. Why?',
          answer:
            'gRPC keeps one HTTP/2 connection open and sends all calls over it. A balancer that distributes connections made its choice when the connection was opened, so new servers get only new clients. Use a layer 7 balancer that distributes requests, balance in the client, or limit the age of connections so that they are opened again.',
          points: [
            'One long connection carries many requests',
            'Layer 4 balances connections, not requests',
            'Layer 7 or client-side balancing',
            'A maximum connection age spreads the load',
          ],
        },
      ],
    },
    {
      id: 'realtime',
      title: 'Polling, server-sent events and WebSocket',
      level: 'production',
      gist: 'Choose by direction: server-sent events for updates from the server, WebSocket when both sides talk often, polling when seconds of delay are fine.',
      body: [
        '**Polling** asks again every few seconds. It is easy to run and to cache, and it is often enough. **Long polling** holds the request open until there is news.',
        '**Server-sent events** (SSE) are one HTTP response that does not end. The server writes small text messages, and the browser’s `EventSource` reads them. It **reconnects by itself** and sends `Last-Event-ID`, so the server can continue where it stopped. It is ordinary HTTP, so cookies, proxies and compression work, but `EventSource` cannot send an `Authorization` header.',
        '**WebSocket** starts as an HTTP request with `Upgrade: websocket`. After a 101 answer the connection carries messages in both directions, as text or binary. You build the rest yourself: reconnecting, heartbeats, message IDs and what to do when a client reads too slowly.',
        'Both keep a connection open for each user, and that shapes operations. Proxies close connections that are silent, so send a heartbeat. A deployment disconnects everybody at once, so clients must reconnect with a random delay. And an event may arise on a server that the user is not connected to, so you need a channel between servers, such as Redis pub/sub.',
      ],
      example: {
        title: 'SSE that continues after a disconnect',
        lang: 'js',
        code: `http.createServer((req, res) => {
  res.writeHead(200, {
    'content-type': 'text/event-stream',
    'cache-control': 'no-store',
  });
  const lastSeen = Number(req.headers['last-event-id'] ?? 0);
  for (const { id, text } of history) {
    if (id > lastSeen) {
      res.write(\`id: \${id}\\ndata: \${JSON.stringify({ text })}\\n\\n\`);
    }
  }
  const heartbeat = setInterval(() => res.write(': keep-alive\\n\\n'), 15_000);
  res.on('close', () => clearInterval(heartbeat));
}).listen(4600);`,
        note: 'With three events in history and Last-Event-ID: 1, the client receives events 2 and 3. Lines that start with a colon are comments, which keep proxies from closing the connection.',
      },
      table: {
        columns: ['', 'Polling', 'SSE', 'WebSocket'],
        rows: [
          ['Direction', 'Client asks', 'Server to client', 'Both'],
          ['Reconnect', 'Not needed', 'Built in, with the last ID', 'Write it yourself'],
          ['Data', 'Anything', 'Text', 'Text and binary'],
          [
            'Fits',
            'Status that may be seconds old',
            'Notifications, progress, model output',
            'Chat, games, shared editing',
          ],
        ],
      },
      trap: 'Forgetting that WebSocket is not covered by CORS. A page may open a socket to any host, and the browser attaches the cookies that `SameSite` allows, so a foreign page may connect as your user. Check the `Origin` header during the handshake.',
      checks: [
        {
          id: 'sse-or-websocket',
          question: 'Live order status in a dashboard: SSE or WebSocket?',
          answer:
            'SSE. The updates go one way, it is plain HTTP, and the browser reconnects and says which event it saw last. User actions can be ordinary requests. WebSocket pays off when the client sends often too, or with binary data. With HTTP/1.1 browsers allow only about six connections per host, so serve SSE over HTTP/2.',
          points: [
            'One direction fits SSE',
            'Reconnection and resume are built in',
            'WebSocket for frequent traffic both ways',
            'Use HTTP/2 because of the connection limit',
          ],
        },
        {
          id: 'reconnect-storm',
          question:
            'A deployment drops 50,000 WebSocket connections. What happens next, and what do you prepare?',
          answer:
            'All clients reconnect within a second, and each one authenticates and loads its state, which can bring down the login service or the database. Reconnect with exponential backoff and a random delay, drain servers slowly rather than all at once, and let a client resume from its last message ID so that it does not load everything again.',
          points: [
            'Simultaneous reconnects are a self-made overload',
            'Backoff with jitter in the client',
            'Drain connections in stages',
            'Resume from the last ID',
          ],
        },
      ],
    },
    {
      id: 'timeouts-and-retries',
      title: 'Timeouts, retries and overload',
      level: 'staff',
      gist: 'A timeout frees you from waiting but leaves the result unknown, and a retry is extra load at the moment when the other side can bear it least.',
      body: [
        'One timeout is not enough. **Connect** should be short, because a healthy host answers within a few round trips. **Read** limits the silence between bytes. A **total deadline** limits everything, including retries, and it is the one the user feels. Choose values from measured latency: a limit at the p99.9 stops about one good call in a thousand.',
        'After a timeout you do not know whether the server did the work. So retry only what is **idempotent** or carries an idempotency key. Do not retry a 4xx, except 429 after its waiting time.',
        'Retries multiply. If five layers each make three attempts, one user action becomes 243 calls at the lowest layer. Retry in **one** layer, wait longer after each attempt, and add **jitter**, a random part, so that clients do not return in step. Limit retries to a share of the traffic, for example with a token bucket.',
        'Pass the remaining time down the chain. If the user’s deadline is over, nobody needs the result, so services should stop. When a dependency keeps failing, a **circuit breaker** stops calling it for a while. That protects both sides and makes the failure fast.',
      ],
      example: {
        title: 'Retry with jitter inside one deadline',
        lang: 'js',
        code: `async function getWithRetry(url, { attempts = 3, deadlineMs = 3_000 } = {}) {
  const deadline = AbortSignal.timeout(deadlineMs);
  for (let attempt = 1; ; attempt++) {
    try {
      const signal = AbortSignal.any([deadline, AbortSignal.timeout(1_000)]);
      const res = await fetch(url, { signal });
      if (res.status < 500 || attempt === attempts) return res;
      await res.body?.cancel();
    } catch (err) {
      if (deadline.aborted || attempt === attempts) throw err;
    }
    const cap = Math.min(2_000, 100 * 2 ** attempt);
    await sleep(Math.random() * cap, undefined, { signal: deadline });
  }
}`,
        note: 'sleep comes from node:timers/promises. Against a server that never answers, attempts: 5 still ends after 3 s, because each attempt and each pause counts against the same deadline.',
      },
      trap: 'Setting the client’s timeout longer than its caller’s. If the browser gives up after 10 s and your service waits 30 s, you do 20 s of work for nobody, and under load that is most of the work. Timeouts have to shrink toward the bottom.',
      checks: [
        {
          id: 'retry-storm',
          question:
            'A database was slow for 30 seconds, and the system stayed down for 20 minutes after it recovered. What kept it down?',
          answer:
            'Retries. Every layer repeated its failed calls, so the database received a multiple of the normal load and could not catch up, and most answers came after the caller had given up. Shed load to break the circle. Then retry in one layer only, with backoff, jitter and a retry budget, and add circuit breakers.',
          points: [
            'Retries multiply across layers',
            'Work for callers that already left',
            'Shed load to recover',
            'One retrying layer, with jitter and a budget',
          ],
        },
        {
          id: 'timeout-unknown-result',
          question: 'Your payment call timed out. Is it safe to send it again?',
          answer:
            'Not by itself. A timeout means the outcome is unknown: the request may have been lost, may still be running, or may have succeeded with the answer lost. Send it again only with the same idempotency key, or ask for the state first. If neither is possible, record it as unknown and let a reconciliation job settle it.',
          points: [
            'The outcome is unknown, not failed',
            'The same idempotency key makes it safe',
            'Or query the state first',
            'Reconcile what stays unclear',
          ],
        },
      ],
    },
    {
      id: 'debugging',
      title: 'Finding the broken layer',
      level: 'staff',
      gist: 'Test from the bottom up, one layer at a time and from the machine that has the problem, until something first fails.',
      body: [
        'Begin with the exact error and the place where it appears. "The site is down" can be a name that does not resolve, a blocked port, an expired certificate or a 502, and each belongs to another team. The first failing step tells you which.',
        '**Name**: `dig api.example.com` shows the answer and the remaining TTL. Ask a second resolver with `@1.1.1.1` to compare, and use `+trace` to follow the path from the root. **Port**: `nc -vz host 443` tells refused from timed out. **Certificate**: `openssl s_client -connect host:443 -servername host` shows the chain that is really sent. **HTTP**: `curl -v` shows the headers in both directions.',
        'To test one server behind a load balancer, use `curl --resolve`. It sets the address and keeps the host name, so TLS and routing work as in production. An entry in `/etc/hosts` would affect the whole machine and is easy to forget.',
        'Then compare. Does it fail from my laptop but not from the server? For one instance of ten? Only for large responses? Only after 60 seconds? A failure at a **round number** of seconds is almost always a timeout in someone’s configuration.',
      ],
      example: {
        title: 'From name to HTTP',
        lang: 'sh',
        code: `# Name: what do we get, and how long is it cached?
dig +noall +answer api.example.com
dig +short api.example.com @1.1.1.1

# Port: refused, or silence?
nc -vz api.example.com 443

# Certificate: which chain, which names, until when?
openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null

# One backend, with the real host name
curl -v --resolve api.example.com:443:10.0.3.17 https://api.example.com/health`,
        note: 'Each command tests one layer. The second column of the dig answer is the time left in that cache, so asking the same resolver again shows a smaller number.',
      },
      trap: 'Using `ping` to decide whether a service is up. Many networks block ICMP, so a healthy server may not answer, and a server that answers may have no process on port 443. Test the port and the protocol you need.',
      checks: [
        {
          id: 'one-in-ten-fails',
          question:
            'About one request in ten fails with a TLS error and the rest work. How do you find the cause?',
          answer:
            'A steady share points to one bad member of a group. List all addresses behind the name, then connect to each with `curl --resolve` or `openssl s_client` and the correct server name. Probably one instance has an old certificate or an incomplete chain. Remove it from rotation, fix it, and monitor certificates per instance.',
          points: [
            'A constant fraction suggests one instance',
            'Test every address directly with the real name',
            'Compare the certificates they send',
            'Monitor each instance, not only the balancer',
          ],
        },
        {
          id: 'sixty-seconds',
          question:
            'Large exports fail after exactly 60 seconds, but only in production. What do you think of first?',
          answer:
            'An idle or read timeout in something that only production has, such as a load balancer or nginx, where 60 s is a common default. Compare a request through the proxy with one sent directly to the backend. Raising the limit helps for now. Better is to stream data so that the connection is never silent, or to make the export a job.',
          points: [
            'Round numbers point to configured timeouts',
            'Bypass the proxy to confirm',
            'Send bytes regularly or use a background job',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Count round trips before you optimize code',
      detail:
        'For users far away, a page that needs six round trips in sequence cannot be fast, however quick the server is. Drawing the sequence and removing one dependency between requests usually wins more than a week of profiling.',
    },
    {
      title: 'Most intermittent errors are two timeouts in the wrong order',
      detail:
        'List every hop from the browser to the database and write its idle and request timeouts next to it. Idle timeouts should grow toward the server, and request timeouts should shrink. Teams that make this table once find errors they had accepted for years.',
    },
    {
      title: 'The log that shows nothing is evidence',
      detail:
        'If the user has a 502 and your application has no record of the request, it never arrived. The problem is then in front of your code, in the proxy, the pool or the network, and reading application logs more carefully will not find it.',
    },
  ],
};
