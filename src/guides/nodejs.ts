import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'nodejs',
  reviewed: '2026-12',
  scope: 'Node.js 24, servers and tooling',
  model:
    'Node.js runs your JavaScript on one thread and leaves the waiting to the operating system and a small pool of helper threads. A loop picks up whatever has finished and calls your callback, one at a time, each to the end. So a Node.js process is very good at having thousands of things in progress and very bad at one callback that takes a long time. Most Node.js questions ask who is doing the work, who is waiting, and what happens to everyone else meanwhile.',
  concepts: [
    {
      id: 'runtime-model',
      title: 'One JavaScript thread and what runs beside it',
      level: 'core',
      gist: 'V8 runs your code on one thread, the operating system waits on sockets, and libuv’s four pool threads do the work that has no non-blocking version.',
      body: [
        'Three parts do the work. **V8** compiles and runs JavaScript and collects garbage. **libuv** provides the event loop and the thread pool. The Node.js library in between turns calls such as `fs.readFile` into requests to libuv or the operating system.',
        'Network sockets need no thread each. libuv asks the operating system to report which sockets are ready (`epoll` on Linux, `kqueue` on macOS), so one thread can watch thousands of idle connections. The cost of a waiting request is some memory, not a thread.',
        'Some work has no such interface. File system calls, `dns.lookup`, compression in `zlib` and slow `crypto` functions such as `pbkdf2` and `scrypt` run on the **thread pool**. It has 4 threads by default and is shared by the whole process. `UV_THREADPOOL_SIZE` changes that. Set it in the environment before the process starts.',
        'This explains a strange symptom: many password hashes at once can slow down file reads and even outgoing HTTP calls, because an HTTP call starts with `dns.lookup`, which waits in the same queue.',
      ],
      example: {
        title: 'Six hashes, four threads',
        lang: 'js',
        code: `const { pbkdf2 } = require('node:crypto');

const start = Date.now();
for (let i = 1; i <= 6; i++) {
  pbkdf2('secret', 'salt', 2_000_000, 64, 'sha512', () => {
    console.log(i, Date.now() - start, 'ms');
  });
}`,
        note: 'On a 10-core laptop four hashes finished after about 1.5 s and the other two after about 2.7 s. With UV_THREADPOOL_SIZE=6 all six finished after about 1.3 s. The order inside a group varies.',
      },
      trap: 'Saying "Node.js uses the thread pool for all I/O". Network I/O does not use it. If you raise the pool size to fix a server that is slow on network calls, nothing changes unless DNS lookups were the queue.',
      checks: [
        {
          id: 'thread-pool-users',
          question:
            'During a burst of logins, file reads and outgoing HTTP calls slow down while the CPU still has idle cores. How are they connected?',
          answer:
            'They share libuv’s thread pool, which has four threads by default. Password hashing holds the threads, so file reads and `dns.lookup`, which runs before most outgoing connections, wait in the queue. Raise `UV_THREADPOOL_SIZE` toward the core count, limit concurrent hashes, or move hashing to its own process.',
          points: [
            'The pool has 4 threads by default, per process',
            'fs, dns.lookup, zlib and slow crypto use it',
            'Sockets do not, but name lookup before them does',
            'Resize the pool or limit the hashing',
          ],
        },
        {
          id: 'is-node-single-threaded',
          question: 'Is Node.js single-threaded?',
          answer:
            'Your JavaScript is, unless you start worker threads: one callback runs at a time, so ordinary code has no data races inside a callback. The process is not. libuv runs a thread pool, and V8 uses helper threads for garbage collection and compilation.',
          points: [
            'JavaScript runs on one thread by default',
            'libuv pool and V8 helper threads exist beside it',
            'State can still change between two awaits',
          ],
        },
      ],
    },
    {
      id: 'event-loop',
      title: 'The event loop and its phases',
      level: 'core',
      gist: 'The loop goes through fixed phases, each with its own queue of callbacks, and sleeps in the poll phase when there is nothing to run.',
      body: [
        'One turn of the loop visits its queues in order: callbacks for finished I/O (**poll**), `setImmediate` callbacks (**check**), some close events, then due **timers**. If nothing is ready, the loop waits in poll until I/O arrives or the next timer is due. When no handles or requests are left, the process exits.',
        'Since Node.js 20 timers run after poll in each turn. Before that they ran first. For most code the difference is invisible, but older diagrams put timers at the top.',
        'A timer delay is a **minimum**. `setTimeout(fn, 10)` means "not before 10 ms". If a callback holds the thread for 300 ms, the timer runs after 300 ms.',
        '`setImmediate` means "after the I/O callbacks of this turn". Inside an I/O callback it always runs before a `setTimeout` of 0. From the main script the order of those two is not guaranteed, because it depends on how long startup took.',
      ],
      example: {
        title: 'Immediate first, inside an I/O callback',
        lang: 'js',
        code: `const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});`,
        note: 'This always prints immediate, then timeout. The callback runs in the poll phase, and check comes next. Remove the readFile and the order is no longer guaranteed.',
      },
      table: {
        columns: ['Phase', 'What it runs'],
        rows: [
          ['pending callbacks', 'A few I/O callbacks put off from the previous turn'],
          ['poll', 'Waits for I/O, then runs its callbacks'],
          ['check', '`setImmediate` callbacks'],
          ['close callbacks', 'Some `close` events, such as a destroyed socket'],
          ['timers', '`setTimeout` and `setInterval` callbacks that are due'],
        ],
      },
      trap: 'Using `setInterval` as a clock. Ticks run late when the loop is busy and the delays add up, so take elapsed time from `performance.now()` instead of counting ticks.',
      checks: [
        {
          id: 'immediate-vs-timeout',
          question: 'Which runs first, `setTimeout(fn, 0)` or `setImmediate(fn)`?',
          answer:
            'It depends on where you call them. Inside an I/O callback `setImmediate` always wins, because the check phase follows poll and timers come later. From the main script there is no guarantee: it depends on whether the timer is already due when the loop starts.',
          points: [
            'Inside an I/O callback: immediate first',
            'From the main script: not guaranteed',
            'The reason is phase order, not priority',
          ],
        },
        {
          id: 'late-timer',
          question: 'A 10 ms timer fires after 300 ms. What does that tell you?',
          answer:
            'Something held the JavaScript thread for about 300 ms. A delay is a minimum: the callback runs when the loop reaches the timers after the time has passed, and the loop cannot move while a callback runs. That lateness is event loop delay, and it is the metric to watch in production.',
          points: [
            'The delay is a lower bound',
            'A long callback kept the loop from moving',
            'Event loop delay is measurable and worth an alert',
          ],
        },
      ],
    },
    {
      id: 'microtasks',
      title: 'nextTick, promises and what runs between callbacks',
      level: 'core',
      gist: 'After every callback Node.js empties the nextTick queue and the promise queue before the loop moves on, so both run sooner than any timer or I/O.',
      body: [
        'Promise reactions and the code after an `await` are **microtasks**. They do not belong to a phase. Each time a callback returns, Node.js runs everything in the `process.nextTick` queue, then every microtask, and repeats until both are empty.',
        'An `async` function runs synchronously up to its first `await`. Only the rest is put in the queue. Calling an async function therefore does not move its work anywhere: it starts at once, on the same thread.',
        'Because the queues are emptied completely, a function that keeps scheduling itself with `process.nextTick` or `Promise.resolve().then` keeps the loop from ever reaching timers and I/O. `setImmediate` lets one turn pass between steps, so it is the right choice for splitting up long work.',
        'In an ES module the top-level code itself runs as a microtask. Promises scheduled there run before `nextTick` callbacks, the reverse of a CommonJS file. New code rarely needs `nextTick`; `queueMicrotask` is the portable version.',
      ],
      example: {
        title: 'Predict the output (CommonJS)',
        lang: 'js',
        code: `setImmediate(() => {
  console.log('immediate 1');
  Promise.resolve().then(() => console.log('microtask'));
});
setImmediate(() => console.log('immediate 2'));

(async () => {
  console.log('async start');
  await null;
  console.log('after await');
})();

process.nextTick(() => console.log('tick'));
console.log('end');`,
        note: 'Prints async start, end, tick, after await, immediate 1, microtask, immediate 2. The microtask runs between two callbacks of the same phase. In a .mjs file, after await comes before tick.',
      },
      trap: 'Believing that `await` in a loop gives other requests a turn. Awaiting something that is already resolved only goes through the microtask queue, so the loop never reaches poll and other sockets wait.',
      checks: [
        {
          id: 'async-runs-sync',
          question: 'What runs synchronously when you call an `async` function?',
          answer:
            'Everything up to the first `await`, including the calls made there. The function then returns a promise, and the rest runs later as a microtask. Marking a function `async` does not move its work to another thread or make a heavy loop non-blocking.',
          points: [
            'Runs straight away until the first await',
            'The remainder is a microtask',
            'async does not mean parallel',
          ],
        },
        {
          id: 'starved-loop',
          question:
            'You split a long calculation with `await Promise.resolve()` every 1,000 items, but health checks still time out. Why?',
          answer:
            'A resolved promise continues in the microtask queue, and Node.js empties that queue before the loop moves on. No I/O is handled in between. Yield with `setImmediate`, which continues on the next turn after pending I/O has run, or move the work to a worker thread.',
          points: [
            'Microtasks are drained before the loop continues',
            'No I/O is polled in between',
            'Yield with setImmediate',
            'Real CPU work belongs in a worker',
          ],
        },
      ],
    },
    {
      id: 'modules',
      title: 'CommonJS and ES modules',
      level: 'core',
      gist: 'CommonJS loads and runs files on demand at each `require`; ES modules resolve all imports first and then run, and Node.js 24 lets each load the other.',
      body: [
        '`require` is a function call. It finds the file, runs it inside a wrapper function, stores `module.exports` in a cache and returns it. An `import` statement is a declaration. Node.js reads all files, links their exports, and only then runs any of them. That is why imports can be analyzed by tools and may use top-level `await`.',
        'The nearest `package.json` decides what a `.js` file is: `"type": "module"` for ES modules, `"commonjs"` for CommonJS. `.mjs` and `.cjs` override it. Relative imports in ES modules need the full file name with its extension, and `__dirname` becomes `import.meta.dirname`.',
        'Importing CommonJS from an ES module works: the default import is `module.exports`. The other direction works too in Node.js 24. `require()` can load an ES module and returns its namespace object, as long as nothing in its graph uses top-level `await`.',
        'Both systems cache by resolved file, so a module’s top-level code runs once and its state is shared by everyone who imports that file. The limit is important: two installed versions of a package are two files, and each worker thread or process has its own copy.',
      ],
      example: {
        title: 'Loading an ES module with require',
        lang: 'js',
        code: `// greet.mjs
export default function greet() { return 'hi'; }
export const version = 1;

// app.cjs
const mod = require('./greet.mjs');
console.log(mod.default(), mod.version);`,
        note: 'Prints hi 1. The default export is on .default, which is the usual surprise. If greet.mjs used top-level await, require would throw ERR_REQUIRE_ASYNC_MODULE and you would need import().',
      },
      trap: 'Relying on a module for "exactly one instance". After an update a second copy of the package can sit deeper in `node_modules`, and `instanceof` checks or a shared registry stop matching. `npm ls` shows the duplicate.',
      checks: [
        {
          id: 'cjs-esm-difference',
          question: 'Apart from syntax, what is different between CommonJS and ES modules?',
          answer:
            '`require` runs a file at the moment of the call and returns whatever object it exported. ES modules are linked before any code runs, so imports are static, can be analyzed for unused code, are live views of the exporter’s variables, and allow top-level `await`.',
          points: [
            'require is a runtime call; imports are linked first',
            'Static structure lets tools remove unused exports',
            'Only ES modules have top-level await',
            'ES imports are live bindings, not copies',
          ],
        },
        {
          id: 'circular-require',
          question:
            'Two CommonJS files require each other and one sees `undefined` for a function that exists. What happened?',
          answer:
            'When the second file requires the first, the first has not finished, so it gets the exports object as filled in so far. The function was not assigned yet. Move the shared part to a third module, or call `require` inside the function that needs it. The cycle itself is the thing to remove.',
          points: [
            'A cycle returns an unfinished exports object',
            'What you see depends on load order',
            'Extract the shared code into a third module',
          ],
        },
      ],
    },
    {
      id: 'errors',
      title: 'Errors in asynchronous code',
      level: 'core',
      gist: 'try/catch covers only the current call stack and the promises you await inside it; an error that nobody receives ends the process.',
      body: [
        'A `try` block cannot catch an error thrown later in a callback, because the block has already finished. With promises, `await` brings the rejection back into your stack, so `try`/`catch` works again, but only for the promise you await.',
        'Three styles exist side by side. Promises reject. Old callback APIs pass the error as the first argument. Event emitters and streams emit `error`, and an `error` event with no listener is thrown.',
        'A promise that rejects with no handler attached is an **unhandled rejection**. Since Node.js 15 the default is to raise it as an uncaught exception, which ends the process with code 1. That is a good default: the program is in a state nobody planned for.',
        '`process.on("uncaughtException")` is for a last log line, not for carrying on. The documentation says it is not safe to resume. Log, stop accepting work, exit, and let the process manager start a fresh one. Expected failures such as a timeout or bad input are different. Handle them where they happen.',
      ],
      example: {
        title: 'Caught too late',
        lang: 'js',
        code: `import { setTimeout as sleep } from 'node:timers/promises';

const loadUser = async () => {
  throw new Error('boom');
};

try {
  const user = loadUser();
  await sleep(10);
  await user;
} catch (err) {
  console.log('caught', err.message);
}`,
        note: 'The process crashes and never prints caught. The promise rejects while nothing is attached to it, 10 ms before the await. Start the two together with Promise.all instead.',
      },
      trap: 'Writing `return save()` inside `try` in an async function. The promise is returned, not awaited, so the `catch` below never sees its rejection. Write `return await save()` when you want to handle the error there.',
      checks: [
        {
          id: 'catch-misses-callback',
          question:
            'Why does `try`/`catch` around a `setTimeout` not catch an error thrown in its callback?',
          answer:
            'By the time the callback runs, the `try` block has finished and its stack is gone. The event loop calls the callback directly, so the error has no surrounding handler and becomes an uncaught exception. Put the `try` inside the callback, or use the promise version and `await` it.',
          points: [
            'try/catch protects the current stack only',
            'The callback has a new stack started by the loop',
            'Catch inside, or await a promise',
          ],
        },
        {
          id: 'promise-all-failure',
          question: 'One of three calls in `Promise.all` fails. What happens to the other two?',
          answer:
            'They keep running. `Promise.all` rejects at the first failure and ignores the other results, but it cannot cancel anything, so their side effects still happen. Pass a shared `AbortSignal` if you want to stop them, or use `Promise.allSettled` when you need every outcome.',
          points: [
            'Rejects on the first failure',
            'The other operations are not cancelled',
            'AbortSignal cancels, allSettled collects',
          ],
        },
        {
          id: 'uncaught-exception-continue',
          question: 'Why not keep the server running from an `uncaughtException` handler?',
          answer:
            'The error left some function halfway, so locks, transactions, sockets or in-memory state may be inconsistent, and you cannot know which. Record it, stop taking requests, exit with a non-zero code, and let the orchestrator restart a clean process. Run more than one instance so that users do not notice.',
          points: [
            'State after an unknown error cannot be trusted',
            'Log, then exit',
            'A supervisor restarts; several instances hide it',
          ],
        },
      ],
    },
    {
      id: 'blocking',
      title: 'Blocking the event loop',
      level: 'production',
      gist: 'Any synchronous work delays every other request in the process, so what counts is the longest single callback, not the average.',
      body: [
        'While a callback runs, nothing else does: no other request, no timer, no health check. One user asking for a huge report makes a thousand others wait. In a load test this looks like good average latency with a terrible p99.',
        'The usual causes are `JSON.parse` and `JSON.stringify` on large payloads, functions ending in `Sync` on a request path, sorting or mapping very large arrays, and regular expressions with nested repeats such as `(a+)+`, whose running time can grow exponentially with the input.',
        'To see it, record event loop delay with `monitorEventLoopDelay` from `node:perf_hooks`. To find the cause, take a CPU profile with `--cpu-prof` or the inspector and look for wide blocks of your own code.',
        'Then choose by size. Refuse input that is too large. Paginate or stream so that no step is big. Split the work into parts with `setImmediate` between them. If it is real computation, move it to a **worker thread** or another service.',
      ],
      example: {
        title: 'async does not help',
        lang: 'js',
        code: `const start = Date.now();
setTimeout(() => console.log('timer due at 10 ms ran at', Date.now() - start), 10);

async function report() {
  while (Date.now() - start < 300); // stands in for heavy synchronous work
}
report();
console.log('report done at', Date.now() - start);`,
        note: 'Prints report done at 300, then timer due at 10 ms ran at about 301. The function is async and still held the thread. Every request that arrived in that time would have waited too.',
      },
      trap: 'Adding more replicas to fix it. Each replica still freezes when it gets the heavy request, and the load balancer keeps sending it traffic in the meantime. Fix the callback first, then scale.',
      checks: [
        {
          id: 'regex-freeze',
          question:
            'One request with a 40-character string freezes the server at 100% CPU. What do you suspect?',
          answer:
            'A regular expression that backtracks, such as one with nested repeats. For an input that almost matches, the engine tries an exponential number of ways to split it, all on the event loop. Take a CPU profile to confirm, rewrite the pattern without overlapping repeats, and limit input length before matching.',
          points: [
            'Catastrophic backtracking, also called ReDoS',
            'Short input is enough',
            'Rewrite the pattern and cap the length',
            'Confirm with a CPU profile',
          ],
        },
        {
          id: 'measure-loop-delay',
          question:
            'How would you prove that the event loop is blocked, and not that the database is slow?',
          answer:
            'Compare event loop delay with the duration of the database calls. If the loop is blocked, delay rises, every endpoint gets slower at once, and one core is busy. If the database is slow, delay stays near zero and only requests that use it suffer. A CPU profile then names the function.',
          points: [
            'Event loop delay is the direct signal',
            'Blocking affects unrelated endpoints',
            'A slow dependency leaves the loop idle',
            'Profile to find the function',
          ],
        },
      ],
    },
    {
      id: 'streams',
      title: 'Streams, buffers and backpressure',
      level: 'production',
      gist: 'A stream handles data in chunks, and backpressure is the signal that makes a fast producer wait for a slow consumer.',
      body: [
        'Reading a 2 GB file into memory costs 2 GB per request. A stream costs about one chunk per stage. The chunks are **Buffers**: fixed-size byte arrays whose memory is outside the V8 heap. A chunk boundary can fall in the middle of a character, so decoding each chunk alone corrupts text. Use `setEncoding`, or a `TextDecoder` with `stream: true`.',
        'Every stream has a buffer with a threshold called `highWaterMark`: 64 KiB for bytes in Node.js 24 (16 KiB on Windows) and 16 items for objects. `write()` returns `false` when the threshold is reached. It still accepts the chunk. The return value is a request to stop until the `drain` event.',
        'If you ignore it, memory grows by the difference between the two speeds. `pipe` respects backpressure, but if the source fails it leaves the destination open. `pipeline` does both jobs: it waits, passes on errors and destroys every stage.',
        'Async generators work as stages in a pipeline, which is the most readable way to write a transform. A `for await` loop over a stream also applies backpressure, because the next chunk is not read until your loop body has finished.',
      ],
      example: {
        title: 'An export that uses constant memory',
        lang: 'js',
        code: `import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

async function* toCsv(orders) {
  yield 'id,total\\n';
  for await (const order of orders) yield \`\${order.id},\${order.total}\\n\`;
}

async function exportOrders(req, res) {
  res.setHeader('content-type', 'text/csv');
  res.setHeader('content-encoding', 'gzip');
  try {
    await pipeline(readOrders(), toCsv, createGzip(), res);
  } catch (err) {
    console.error('export stopped:', err.code);
  }
}`,
        note: 'readOrders is an async generator over a database cursor. A slow client slows the cursor down. If the client disconnects, pipeline rejects with ERR_STREAM_PREMATURE_CLOSE and the generator is closed.',
      },
      trap: 'Joining chunks with `text += chunk`. Each Buffer is decoded separately, so an accented letter or emoji split across two chunks turns into replacement characters. It appears only with real data and large bodies.',
      checks: [
        {
          id: 'write-returns-false',
          question:
            '`stream.write(chunk)` returned `false`. Was the chunk lost, and what should you do?',
          answer:
            'It was accepted and buffered in memory. `false` means the buffer has reached `highWaterMark`, so stop writing until `drain` fires. If you keep writing, nothing fails at first, but memory grows without a limit. `pipeline` or `for await` handles it for you.',
          points: [
            'The chunk is buffered, not dropped',
            'Wait for drain',
            'highWaterMark is a threshold, not a limit',
            'Ignoring it grows memory',
          ],
        },
        {
          id: 'pipe-vs-pipeline',
          question: 'Why prefer `pipeline` to `source.pipe(destination)`?',
          answer:
            '`pipe` handles backpressure but not failure. If the source errors, the destination stays open, which leaks a file descriptor or leaves a response hanging. `pipeline` reports an error from any stage in one place and destroys the others, and its promise version works with `await`.',
          points: [
            'pipe does not close the destination on a source error',
            'pipeline cleans up every stage',
            'One place to handle errors',
          ],
        },
      ],
    },
    {
      id: 'http-connections',
      title: 'HTTP timeouts and connection reuse',
      level: 'production',
      gist: 'Node.js limits how long a client may take to send a request, but not how long your handler or your outgoing calls may take.',
      body: [
        'The server protects itself from slow senders: `headersTimeout` is 60 s and `requestTimeout`, for the whole request, is 300 s. There is no limit on your handler. `server.timeout` is 0, so a handler that waits forever keeps its socket and memory forever.',
        'Idle connections stay open for reuse for `keepAliveTimeout`, 5 s by default. Behind a load balancer this has to be **longer** than the balancer’s idle timeout. Otherwise Node.js closes a connection at the moment the balancer sends a request on it, and the user sees a 502. An AWS Application Load Balancer waits 60 s by default.',
        'For outgoing calls, reuse saves a TCP and TLS handshake each time. The default agent has kept connections alive since Node.js 19, and the built-in `fetch` has its own pool. A new `Agent` that you create does not reuse connections unless you pass `keepAlive: true`.',
        'Every outgoing call needs a deadline. `fetch` waits up to 5 minutes for response headers by default. Pass `AbortSignal.timeout(ms)`, and pass the caller’s own signal too, so that work stops when the caller has gone.',
      ],
      example: {
        title: 'A deadline, and a stop when the client leaves',
        lang: 'js',
        code: `const server = http.createServer(async (req, res) => {
  const gone = new AbortController();
  res.on('close', () => gone.abort());
  try {
    const upstream = await fetch('https://prices.internal/latest', {
      signal: AbortSignal.any([gone.signal, AbortSignal.timeout(2_000)]),
    });
    res.end(await upstream.text());
  } catch (err) {
    if (gone.signal.aborted) return;
    res.statusCode = err.name === 'TimeoutError' ? 504 : 502;
    res.end();
  }
});
server.keepAliveTimeout = 65_000; // longer than the load balancer's 60 s`,
        note: 'The signal covers the whole exchange, including reading the body. A timeout becomes a 504 for the client instead of a request that never ends.',
      },
      trap: 'Creating `new https.Agent()` inside the request handler. Each request then starts with its own empty pool, no connection is ever reused, and every call pays for a new TCP and TLS handshake. Create one agent when the module loads.',
      checks: [
        {
          id: 'missing-deadline',
          question:
            'A dependency hangs without failing. What happens to a Node.js service that calls it without a timeout?',
          answer:
            'Requests pile up. Each waiting one holds a socket, a closure and its request data, so memory and open connections climb while the CPU stays idle. In the end unrelated endpoints fail too. Give each call a deadline with `AbortSignal.timeout`, and cap how many calls may be in flight.',
          points: [
            'Waiting is cheap but not free',
            'Memory and sockets accumulate with idle CPU',
            'A deadline on every outgoing call',
            'A limit on concurrent calls',
          ],
        },
        {
          id: 'keepalive-agent',
          question:
            'How do you check whether your service reuses its outgoing connections, and why does it matter?',
          answer:
            'Compare new connections per second with requests per second, in the metrics of the other side or with `ss`. If they are equal, nothing is reused. Without reuse each call pays for DNS, TCP and TLS before its first byte. Share one agent with `keepAlive`, or use the built-in `fetch`, which pools per origin.',
          points: [
            'Reuse skips the TCP and TLS handshakes',
            'One new connection per request is the symptom',
            'One shared agent per process',
          ],
        },
      ],
    },
    {
      id: 'graceful-shutdown',
      title: 'Graceful shutdown',
      level: 'production',
      gist: 'On SIGTERM, stop taking new work, finish what is in progress, close your resources, and exit before the orchestrator kills you.',
      body: [
        'A deployment stops processes all the time. Kubernetes sends SIGTERM, waits 30 s by default, then sends SIGKILL, which cannot be handled. Without a listener, SIGTERM ends Node.js at once and cuts every request in progress.',
        'The order matters. Stop accepting connections with `server.close()`, wait for active requests, then close database pools and flush logs. Closing the pool first makes the last requests fail. Add a timer that forces an exit, so one stuck request cannot use up the whole grace period.',
        'Traffic does not stop at the signal. Kubernetes starts removing the pod from its endpoints at the same time as it starts the shutdown, so some requests still arrive. Teams often wait a few seconds, in a `preStop` hook, before closing the listener.',
        'Check that the signal reaches you at all. The process started by the container’s command is PID 1. If that is `npm start`, npm receives the signal and your handler may never run. Start `node` directly.',
      ],
      example: {
        title: 'Drain, close, exit',
        lang: 'js',
        code: `let closing = false;

async function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(signal, 'draining');
  setTimeout(() => process.exit(1), 10_000).unref();
  await new Promise((resolve) => server.close(resolve));
  await db.close();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);`,
        note: 'There is no process.exit(0) at the end. When the server and the pool are closed nothing keeps the loop alive, so the process exits by itself with code 0. unref stops the safety timer from holding it open.',
      },
      trap: 'Calling `process.exit()` as soon as the signal arrives. It does not wait for responses, database writes or even pending output to `stdout`, so the last log lines disappear with the requests.',
      checks: [
        {
          id: 'close-takes-seconds',
          question:
            '`server.close()` was called and no request is running, but its callback fires seconds later. Why?',
          answer:
            'It waits for open connections, not only for requests. `close` drops connections that are idle at that moment. One that was busy then goes back to keep-alive after its response and stays until the keep-alive timeout. Send `Connection: close` while draining, or call `closeIdleConnections()` again.',
          points: [
            'The callback waits for all connections to end',
            'A connection that was busy becomes idle afterwards',
            'Send Connection: close during shutdown',
            'closeIdleConnections or a forced deadline',
          ],
        },
        {
          id: 'signal-never-arrives',
          question:
            'Your SIGTERM handler works locally, but in the container the process is always killed after 30 s. What do you check?',
          answer:
            'Whether the signal reaches Node.js. If the container starts `npm start` or a shell script, that process is PID 1 and may not pass the signal on. Start `node server.js` directly, using the array form of the command. If the handler does run, look for something that never closes, such as a WebSocket or a pool.',
          points: [
            'PID 1 receives the signal, and it may be npm or a shell',
            'Start node directly or use an init process',
            'Otherwise find the handle that stays open',
          ],
        },
      ],
    },
    {
      id: 'async-context',
      title: 'Request context with AsyncLocalStorage',
      level: 'production',
      gist: 'AsyncLocalStorage keeps a value for one chain of asynchronous calls, so deep code can read the request ID without having it passed in.',
      body: [
        'Servers that use a thread per request can keep request data in thread-local storage. In Node.js all requests share one thread, so a global variable would be overwritten by the next request during your first `await`.',
        '`AsyncLocalStorage` solves this. `run(store, fn)` calls `fn`, and everything started inside it, through promises, timers and callbacks, sees the same store. Two requests that overlap in time each see their own.',
        'Use it for data that belongs to the request but not to the business logic: request ID, trace, tenant for logging. Tracing libraries are built on it. Keep passing things a function needs to do its job as arguments, because a hidden dependency makes code hard to test.',
        'The context can get lost in libraries that keep their own queue of callbacks. The callback then runs in the context of whoever drains the queue. `AsyncLocalStorage.bind(fn)` ties a function to the context in which you called it.',
      ],
      example: {
        title: 'Two requests at the same time',
        lang: 'js',
        code: `import { AsyncLocalStorage } from 'node:async_hooks';

const context = new AsyncLocalStorage();
const log = (message) => console.log(context.getStore()?.requestId, message);

async function loadUser() {
  await new Promise((resolve) => setTimeout(resolve, 10));
  log('user loaded');
}

context.run({ requestId: 'a1' }, loadUser);
context.run({ requestId: 'b2' }, loadUser);
log('outside');`,
        note: 'Prints undefined outside, a1 user loaded, b2 user loaded. Nothing passed the ID to loadUser, and the calls did not mix.',
      },
      trap: 'Using `enterWith` in middleware because it needs no callback. It changes the context for the rest of the current synchronous run, so code outside your request can inherit it. Prefer `run`.',
      checks: [
        {
          id: 'global-current-user',
          question:
            'Someone stores the current user in a module-level variable at the start of each request. What goes wrong?',
          answer:
            'All requests share that variable. At the first `await` another request runs and overwrites it, so the first continues as the wrong user. It passes tests that send one request at a time and leaks data under load. Pass the user explicitly, or use `AsyncLocalStorage` for request-scoped data.',
          points: [
            'Module state is shared by all requests',
            'Requests interleave at every await',
            'It shows up only with concurrent traffic',
            'Pass it as an argument or use AsyncLocalStorage',
          ],
        },
        {
          id: 'lost-context',
          question:
            'Request IDs are missing from log lines written by one library. How do you find and fix it?',
          answer:
            'Log `getStore()` before and after calls to that library to see where it becomes `undefined`. Usually the library stores callbacks and runs them later from its own connection or batch, which has another context. Wrap the callback with `AsyncLocalStorage.bind`, or turn the API into a promise that you await.',
          points: [
            'Find the boundary where getStore changes',
            'Pooled or batched callbacks run in another context',
            'bind the callback or await a promise',
          ],
        },
      ],
    },
    {
      id: 'memory',
      title: 'Memory leaks and heap snapshots',
      level: 'production',
      gist: 'A leak in Node.js is almost always a live reference you forgot, and comparing two heap snapshots shows what is holding on.',
      body: [
        'The garbage collector frees what cannot be reached. A leak is therefore something still reachable from a long-lived object: a `Map` used as a cache with no limit, a listener added per request, a timer that never stops, a closure that keeps a large object.',
        'Look at the right number. `heapUsed` counts JavaScript objects. `external` and `arrayBuffers` count Buffers, which live outside the heap. `rss` is all the memory the process holds. Growing `rss` with a flat heap points to Buffers or native code, and a heap snapshot will not explain it.',
        'A saw-tooth is normal, because memory rises until the collector runs. A leak is when the low points keep rising under steady traffic. Take one snapshot after warm-up and another after some load, compare them, sort by growth, and read the **retainers**: the chain of references that keeps the object alive.',
        'V8 has its own heap limit. It has to be below the container’s limit, or the kernel may kill the process with SIGKILL before V8 collects hard or reports anything. Set `--max-old-space-size` and leave room for Buffers and stacks.',
      ],
      table: {
        columns: ['What you see', 'Likely cause', 'Next step'],
        rows: [
          [
            '`heapUsed` low points rise',
            'Objects kept by a cache, listener or closure',
            'Compare two heap snapshots',
          ],
          [
            '`arrayBuffers` rises',
            'Buffers collected or never consumed',
            'Check streams and backpressure',
          ],
          [
            '"JavaScript heap out of memory"',
            'V8 reached its own limit',
            'Look for a leak before raising it',
          ],
          [
            'Exit code 137, no message',
            'SIGKILL, often the container limit',
            'Lower the heap limit or raise the container’s',
          ],
        ],
      },
      trap: 'Taking a heap snapshot on the busiest production instance. It stops the event loop while it runs and needs about twice the heap in memory, so it can take down the process you are studying. Remove one instance from traffic first.',
      checks: [
        {
          id: 'leak-hunt',
          question:
            'Memory grows by 50 MB an hour until the pod restarts. Walk through how you find the leak.',
          answer:
            'First see which number grows: heap or Buffers. If it is the heap, take a snapshot after warm-up and another after steady load, on an instance out of rotation. Compare them, look at the type that grew, and follow its retainers to the reference in your code. Fix it and confirm that the low points stay flat.',
          points: [
            'Separate heap growth from external memory',
            'Two snapshots, compared',
            'Retainers show who holds the object',
            'Verify with the same load',
          ],
        },
        {
          id: 'max-listeners-warning',
          question:
            'The log shows "MaxListenersExceededWarning: 11 listeners added". Do you raise the limit?',
          answer:
            'Not first. The warning appears when one emitter has more than ten listeners for an event, and usually code adds one per request to a shared object and never removes it. Each closure keeps its request alive. Use `once`, remove it in a `finally`, or pass a signal. Raise the limit only if the count is meant to be high and is bounded.',
          points: [
            'It is a hint of a leak, not an error',
            'Often a per-request listener on a shared emitter',
            'Remove listeners or use once',
            'Raise the limit only for a known, fixed number',
          ],
        },
      ],
    },
    {
      id: 'parallelism',
      title: 'Workers, processes and replicas',
      level: 'staff',
      gist: 'Worker threads add CPU inside one process, processes and replicas add whole copies of the server, and each has its own price for sharing data.',
      body: [
        'A **worker thread** has its own V8 instance and event loop inside the same process. Messages are copied with the structured clone algorithm. An `ArrayBuffer` can be transferred instead, which moves it without a copy and empties it on the sending side. A `SharedArrayBuffer` is visible to both sides.',
        'Workers suit CPU-heavy JavaScript: parsing, image work, compression in pure JavaScript. They do not help with I/O, which is already asynchronous. Starting one is expensive, so keep a fixed pool of about as many workers as you have spare cores.',
        '**`cluster`** starts several copies of the server that share a port. On every platform except Windows the primary hands out connections in turn. The copies share no memory, so sessions, caches and rate limits have to move to a shared store. In containers, running more replicas gives the same result with better isolation, and the platform does the restarts.',
        'A **child process** is for running another program, or for isolating code that may crash or use too much memory. Prefer `execFile` or `spawn` with an argument list. `exec` starts a shell.',
      ],
      example: {
        title: 'Transfer instead of copy',
        lang: 'js',
        code: `import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

if (isMainThread) {
  const data = new Float64Array(1_000_000).fill(1);
  const worker = new Worker(new URL(import.meta.url), {
    workerData: data,
    transferList: [data.buffer],
  });
  console.log('left in main:', data.length);
  worker.on('message', (sum) => console.log('sum:', sum));
  worker.on('error', (err) => console.error(err));
} else {
  let sum = 0;
  for (const n of workerData) sum += n;
  parentPort.postMessage(sum);
}`,
        note: 'Prints left in main: 0, then sum: 1000000. The 8 MB moved to the worker, so the main thread can no longer read them.',
      },
      table: {
        columns: ['', 'Worker thread', 'Child process or cluster', 'More replicas'],
        rows: [
          [
            'Isolation',
            'Same process, separate heap',
            'Separate process',
            'Separate container or machine',
          ],
          [
            'Sharing data',
            'Clone, transfer or shared memory',
            'Messages, serialized',
            'Network or shared store',
          ],
          [
            'Good for',
            'CPU work beside a server',
            'Other programs, risky code',
            'Serving more traffic',
          ],
        ],
      },
      trap: 'Using a worker for each request. Starting it costs more than most tasks, and under load the number of threads grows without a limit. Use a pool with a queue, and refuse work when the queue is full.',
      checks: [
        {
          id: 'worker-got-slower',
          question:
            'You moved a data transformation to a worker thread and it got slower. What are the likely reasons?',
          answer:
            'The cost of moving data. Objects are copied when sent and again when returned, and the cloning runs on the main thread, so a large object can cost more than the work saved. Creating a worker per task adds startup time. Send less, transfer an `ArrayBuffer`, let the worker load the data itself, and reuse a pool.',
          points: [
            'Structured clone on both sides',
            'Cloning still blocks the main thread',
            'Worker startup is not free, so use a pool',
            'Transfer buffers or load the data in the worker',
          ],
        },
        {
          id: 'state-after-scaling',
          question:
            'After going from one process to four, users are logged out at random and rate limits are too generous. Why?',
          answer:
            'Sessions and counters live in the memory of one process, and requests now land on any of the four. A session created in one is unknown to the others, and each keeps its own count, so the limit is up to four times higher. Move that state to a shared store such as Redis, or use signed cookies for sessions.',
          points: [
            'Processes do not share memory',
            'Per-process counters multiply the limit',
            'Move shared state to an external store',
            'Sticky sessions only hide it',
          ],
        },
      ],
    },
    {
      id: 'supply-chain',
      title: 'Dependencies and untrusted input',
      level: 'staff',
      gist: 'Every package you install runs with all the rights of your process, and every string from a user can reach a shell, a path or a prototype.',
      body: [
        'Node.js trusts the code it runs. A dependency of a dependency can read your environment variables and open connections. Some packages also run **install scripts** on the developer’s machine and in CI, before any of your code has started.',
        'Make installs repeatable. Commit the lockfile and use `npm ci`, which fails if the lockfile and `package.json` disagree. Turn install scripts off with `--ignore-scripts` where you can. Waiting some days before taking a new release avoids many attacks, because malicious versions are often found quickly.',
        'The permission model (`node --permission`) limits file access, child processes, workers and addons. The documentation calls it a seat belt for trusted code and says it gives no guarantee against malicious code. For that you need isolation outside the process: a container with few rights, limited network access and short-lived credentials.',
        'For input, know three patterns. **Command injection**: user text in `exec`. **Path traversal**: `../` in a file name, so resolve the path and check that it is still inside the allowed folder. **Prototype pollution**: a recursive merge that copies a `__proto__` key and changes every object in the process.',
      ],
      example: {
        title: 'Why execFile',
        lang: 'js',
        code: `import { exec, execFile } from 'node:child_process';

const name = 'report.txt; echo INJECTED';

exec(\`echo \${name}\`, (_err, out) => {
  console.log('exec:', out.trim().split('\\n'));
});
execFile('echo', [name], (_err, out) => {
  console.log('execFile:', out.trim());
});`,
        note: 'exec prints two lines, report.txt and INJECTED, because a shell ran two commands. execFile passes the text as one argument and prints it unchanged.',
      },
      trap: 'Treating a clean `npm audit` as proof of safety. It lists known vulnerabilities in the versions you have. It says nothing about a package that was taken over this morning, or about whether a reported problem can be reached in your code.',
      checks: [
        {
          id: 'compromised-package',
          question:
            'A package deep in your dependency tree is reported as compromised. What do you do in the first hour?',
          answer:
            'Find out whether you installed the bad version: search the lockfiles and check when CI and developers last installed. If you did, assume that every secret those machines could read has leaked, and rotate them. Pin a safe version, rebuild from a clean cache, and check outgoing traffic. Then reduce what installs and builds may access.',
          points: [
            'Lockfiles tell you which version and when',
            'Rotate secrets that were readable',
            'Pin and rebuild clean',
            'Limit scripts, network and credentials afterwards',
          ],
        },
        {
          id: 'prototype-pollution',
          question: 'How can a JSON body turn every object in the process into an admin?',
          answer:
            'Through prototype pollution. `JSON.parse` creates an own key named `__proto__`, and a naive recursive merge follows it to `Object.prototype` and writes `admin: true` there. Every object then inherits it. Validate input against a schema, reject those keys, merge into `Object.create(null)` or a `Map`, and check rights with `Object.hasOwn`.',
          points: [
            'A recursive merge follows __proto__',
            'It writes to Object.prototype, shared by all objects',
            'Schema validation and Object.create(null)',
            'Object.hasOwn for security checks',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Look at the slowest callback, not the average',
      detail:
        'A service can use 20% CPU and still have a bad p99, because one endpoint holds the thread for 400 ms once a second. An event loop delay graph next to the latency graph settles in a minute what teams otherwise argue about for a day.',
    },
    {
      title: 'Unlimited concurrency is the usual cause of a crash',
      detail:
        '`await Promise.all(items.map(callApi))` is fine for ten items and an outage for fifty thousand. Starting work is so cheap in Node.js that nothing pushes back, so you have to add the limit yourself: a pool, a queue or a stream.',
    },
    {
      title: 'Most Node.js incidents happen at the edges of the process',
      detail:
        'Business logic rarely takes a service down. Missing deadlines, a signal that never arrived, a heap limit above the container limit and a keep-alive shorter than the load balancer’s do. Check these four before the first deploy.',
    },
  ],
};
