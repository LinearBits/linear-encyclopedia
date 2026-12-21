import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'redis',
  reviewed: '2026-12',
  scope: 'Redis Open Source 8. Examples ran on 8.6, and newer commands name their version.',
  model:
    'Redis is a server that keeps data structures in memory and runs commands on them one at a time. One at a time makes every command atomic, and it also means that one slow command makes everybody wait. Memory is the limit on size, and copying to disk and to replicas happens after the reply. Most Redis questions are about those three facts: what blocks the line, what happens when memory is full, and what is lost when a server dies.',
  concepts: [
    {
      id: 'one-at-a-time',
      title: 'One command at a time',
      level: 'core',
      gist: 'Commands run one after another on a single thread, so each is atomic and a slow one delays every client.',
      body: [
        'The main thread takes a command, runs it to the end and takes the next. No locks are needed, because nothing else touches the data in between. That is why `INCR` from a hundred clients never loses a count. Speed comes from working in memory with short commands, not from parallelism.',
        '"Single-threaded" is about **running commands**. Other threads free memory in the background and flush files. Optional I/O threads can read requests and write replies in parallel, but by default `io-threads` is 1, and execution stays on the main thread either way.',
        'The cost of a command is therefore paid by everyone. Learn the complexity of what you call: `GET` is O(1), `HGETALL`, `SMEMBERS` and `LRANGE 0 -1` grow with the size of the value, and `KEYS` walks the whole database. Use `SCAN` instead, which does a little work per call.',
        'For one client the network usually costs more than the command. **Pipelining** sends many commands without waiting for each reply, which saves round trips. It is not a transaction, because commands of other clients can run in between.',
      ],
      table: {
        columns: [
          'One command on 1,000,000 keys or members',
          'Everyone waits, typical run on a laptop',
        ],
        rows: [
          ['`KEYS nomatch*`', 'About 30 ms'],
          ['`DEL` of a set', 'About 50 ms'],
          ['`UNLINK` of the same set', 'Under 0.1 ms, freed by another thread'],
        ],
      },
      trap: 'Looking at average CPU and deciding that Redis has room. On an 8-core machine, one full core shows up as about 12% and is all that command execution can use.',
      checks: [
        {
          id: 'keys-in-production',
          question: 'Why is `KEYS user:*` dangerous in production, and what do you use instead?',
          answer:
            'It walks every key in one command, and no other command runs until it ends. With a million keys that was about 30 ms on a laptop, and it grows with every key. Use `SCAN` with a cursor, which returns small batches and lets others run in between. Better still, keep a set of the IDs you need, so that no search is necessary.',
          points: [
            'O(N) over the whole database',
            'Blocks all clients while it runs',
            'SCAN works in small steps',
            'Or maintain an explicit index set',
          ],
        },
        {
          id: 'pipeline-vs-transaction',
          question: 'What is the difference between a pipeline and a `MULTI` transaction?',
          answer:
            'A pipeline is a network optimization: commands are sent together and replies are read together, but other clients’ commands can run between them. `MULTI` and `EXEC` run the queued commands as one uninterrupted block. You can send a transaction inside a pipeline to get both.',
          points: [
            'Pipeline saves round trips',
            'Pipeline gives no isolation',
            'MULTI/EXEC runs without interruption',
            'They can be combined',
          ],
        },
      ],
    },
    {
      id: 'data-structures',
      title: 'Choosing a data structure',
      level: 'core',
      gist: 'Pick the structure whose native command answers your question, so the server does the work instead of your application.',
      body: [
        'The value of Redis over a plain key-value cache is that you can change a structure on the server. If you store a leaderboard as one JSON string, each score means reading, parsing, changing and writing all of it, and two writers overwrite each other. With a **sorted set** it is one `ZADD`.',
        'A sorted set keeps members ordered by a numeric score. That covers leaderboards, delayed jobs with the due time as score, and "events in the last minute". A **hash** holds the fields of one object and can change a single field. Since version 7.4 a field can have its own expiry. A **set** answers membership and intersections.',
        'When an exact answer is not needed, probabilistic structures save memory. A HyperLogLog estimates the number of distinct visitors in at most 12 kB with a standard error of 0.81%.',
        'Small collections are stored in a compact form that uses much less memory. A hash switches to a real hash table once it has more than 512 fields or a value longer than 64 bytes, by default. One long value is enough to change the whole key.',
      ],
      table: {
        columns: ['You need', 'Use', 'Cost'],
        rows: [
          ['A cached blob or a counter', 'String: `SET`, `INCR`', 'O(1)'],
          ['Fields of one object', 'Hash: `HSET`, `HGET`', 'O(1) per field'],
          [
            'Ranking or a time window',
            'Sorted set: `ZADD`, `ZRANGE`',
            'O(log N), plus the rows returned',
          ],
          ['Is it in the group?', 'Set: `SADD`, `SISMEMBER`', 'O(1)'],
          ['A simple queue', 'List: `LPUSH`, `BRPOP`', 'O(1) at the ends'],
          ['A log with consumer groups', 'Stream: `XADD`, `XREADGROUP`', 'O(1) to append'],
          ['Roughly how many distinct?', 'HyperLogLog: `PFADD`, `PFCOUNT`', 'O(1), at most 12 kB'],
        ],
      },
      trap: 'Storing every field of an object as its own key, like `user:1:name`. Each key has its own overhead, you cannot expire or read them together, and in a cluster they land on different nodes.',
      checks: [
        {
          id: 'leaderboard',
          question: 'Design a leaderboard with a top 10 and "my rank" for 5 million players.',
          answer:
            'One sorted set with the player ID as member and the score as score. `ZADD` or `ZINCRBY` updates in O(log N), `ZRANGE ... REV` returns the top 10, and `ZREVRANK` gives one player’s position. Ties sort by member name, so encode a tie-breaker in the score if time matters. Use one key per season and let old ones expire.',
          points: [
            'Sorted set: member and score',
            'O(log N) update and rank',
            'ZRANGE REV for the top, ZREVRANK for me',
            'Decide what happens on ties',
          ],
        },
        {
          id: 'hash-vs-json-string',
          question: 'Session object: one JSON string or a hash?',
          answer:
            'A hash if you read or change single fields, since `HSET` updates one field atomically and two requests cannot overwrite each other’s changes. A JSON string if you always read and write the whole object, because it is simple and one `GET`. Do not use one key per field.',
          points: [
            'Hash for partial, atomic updates',
            'String when used as a whole',
            'Read-modify-write on a string loses updates',
          ],
        },
      ],
    },
    {
      id: 'expiry-and-eviction',
      title: 'Expiry and eviction',
      level: 'core',
      gist: 'Expiry removes keys when their time is up, and eviction removes keys that are still valid because memory is full.',
      body: [
        'Redis does not keep a timer for each key. An expired key is deleted when someone reads it, and a background task repeatedly samples keys that have a TTL and removes the expired ones. So expired keys can hold memory for a while, but clients never see them.',
        'A TTL belongs to the key and is easy to lose. `SET` replaces the value **and removes the TTL** unless you add `KEEPTTL` or a new expiry. Commands that change the value in place, such as `INCR` or `HSET`, keep it.',
        '**Eviction** starts when used memory passes `maxmemory`. The default policy is `noeviction`: writes fail with an error while reads still work, which is right for data you must not lose and wrong for a cache. For a cache choose `allkeys-lru`, or `allkeys-lfu` when a few items stay popular for long. The LRU is approximate. Redis samples 5 keys by default and evicts the best candidate.',
        'The `volatile-*` policies consider only keys with a TTL. If there are none, they behave like `noeviction`. Mixing a cache with data that must stay in one instance depends on every developer setting TTLs correctly, so run two instances instead.',
      ],
      example: {
        title: 'A TTL that disappears',
        lang: 'text',
        code: `> SET page:home v1 EX 100
OK
> TTL page:home
(integer) 100
> SET page:home v2
OK
> TTL page:home
(integer) -1
> SET page:home v3 EX 100
OK
> SET page:home v4 KEEPTTL
OK
> TTL page:home
(integer) 100`,
        note: 'A TTL of -1 means the key never expires. One code path that writes without an expiry turns a cache entry into a permanent one.',
      },
      trap: 'Running a cache with no `maxmemory`. On a 64-bit system the default is no limit, so Redis grows until the operating system swaps or kills it. Set a limit below the machine’s memory and leave room for buffers and for the copy made while saving.',
      checks: [
        {
          id: 'oom-with-volatile-lru',
          question:
            'Writes fail with "OOM command not allowed when used memory > maxmemory", although the policy is `volatile-lru`. Why?',
          answer:
            '`volatile-lru` may only evict keys that have a TTL, and there are none left, or never were. Then it behaves like `noeviction` and refuses writes. For a pure cache use `allkeys-lru`. If the instance also holds data that must stay, move that data to its own instance.',
          points: [
            'volatile-* only touches keys with a TTL',
            'With no candidates, writes are refused',
            'allkeys-lru for a cache',
            'Separate cache from data that must stay',
          ],
        },
        {
          id: 'lost-ttl',
          question:
            'Cache memory grows for weeks, and `TTL` on many keys returns -1. How did that happen?',
          answer:
            'Something writes them without an expiry. A plain `SET` on an existing key removes its TTL, and a counter created by `INCR` has none until someone sets it. Always write the value and expiry in one command, such as `SET key value EX 300`, and use `KEEPTTL` when only the value changes.',
          points: [
            '-1 means no expiry',
            'SET without EX clears the TTL',
            'Set value and expiry in one command',
            'KEEPTTL keeps the old one',
          ],
        },
      ],
    },
    {
      id: 'cache-aside',
      title: 'Cache-aside and invalidation',
      level: 'core',
      gist: 'The application fills the cache on a miss and deletes the entry after a write, and a TTL limits the damage when that goes wrong.',
      body: [
        '**Cache-aside** is the usual pattern. Read from Redis. On a miss, read the database, store the result with a TTL and return it. On a write, change the database first, and after the commit **delete** the cache key. The next reader loads the new value.',
        'Delete instead of updating, for two reasons. The cached value is often computed from several rows, so the writer does not have it. And two writers can update the cache in the opposite order from the database, which leaves the old value there. A delete has no order to get wrong.',
        'A small race remains. A reader misses and loads the old row. Then a writer commits and deletes the key. Then the reader stores the old value. The TTL limits how long that lasts. If it matters, store a version with the value and refuse to replace a newer one, or invalidate from the database’s change log.',
        'With **write-through** the write path updates cache and database together, which keeps reads warm but stores data that no one may read. With **write-behind** the cache accepts the write and saves it later, which is fast and loses data if Redis dies first.',
      ],
      example: {
        title: 'Read and write paths',
        lang: 'ts',
        code: `async function getProduct(id: string): Promise<Product> {
  const key = \`product:v2:\${id}\`;
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);

  const product = await db.loadProduct(id);
  await redis.set(key, JSON.stringify(product), 'EX', 300);
  return product;
}

async function renameProduct(id: string, name: string) {
  await db.updateProductName(id, name); // commits first
  await redis.del(\`product:v2:\${id}\`);
}`,
        note: 'The v2 in the key is the version of the stored shape. When a release changes the shape, bump it, and old and new servers stop reading each other’s entries. The calls are those of ioredis.',
      },
      trap: 'Deleting the cache key before the database commit. A reader in between loads the old row and caches it again, and nothing deletes it afterwards.',
      checks: [
        {
          id: 'delete-vs-update',
          question:
            'After a write, why delete the cache key instead of writing the new value into it?',
          answer:
            'Two concurrent writers can reach the cache in a different order than the database, which leaves the older value cached. Deleting has no such order, and the next read loads the current row. The cached value is also often built from more data than the writer has. The cost is one extra miss.',
          points: [
            'Concurrent updates can arrive out of order',
            'A delete is safe to repeat and reorder',
            'The next reader loads the truth',
            'Costs one miss',
          ],
        },
        {
          id: 'stale-after-invalidation',
          question:
            'You delete the key after each commit, yet users sometimes see old data until the TTL ends. How is that possible?',
          answer:
            'A reader missed and read the old row before the commit, then stored it after the delete. Reading from a database replica that lags has the same effect. Keep the TTL short enough to accept it, or compare versions when storing, or invalidate from the change log a moment later as well.',
          points: [
            'Race between a slow fill and the delete',
            'A lagging replica can refill old data',
            'The TTL bounds the staleness',
            'Version check or change-log invalidation',
          ],
        },
      ],
    },
    {
      id: 'atomicity',
      title: 'Transactions, scripts and atomic commands',
      level: 'core',
      gist: 'One command is atomic, and several commands need MULTI, a script or a conditional command to act as one.',
      body: [
        'The common bug is read, decide, write from the client. Between `GET` and `SET` another client can act. First look for a single command that does it: `INCRBY`, `SET ... NX`, `ZADD ... GT`.',
        '`MULTI` queues commands and `EXEC` runs them without interruption. There is **no rollback**. If one of them fails while running, the others still apply. And since commands are only queued, you cannot use the result of one to decide the next.',
        '`WATCH` adds optimistic locking: if a watched key changes before `EXEC`, nothing runs and the client tries again. It works well when conflicts are rare.',
        'A **Lua script** runs on the server as one step, so it can read, decide and write. That is the general solution, but nothing else runs meanwhile, so keep it short. After 5 seconds by default, Redis answers other clients with a `BUSY` error. Since version 7, **functions** are scripts stored in the server and replicated with the data. Since 8.4, `SET ... IFEQ` and `DELEX ... IFEQ` cover the most common script, "change it only if it still has this value".',
      ],
      example: {
        title: 'A failed command does not undo the others',
        lang: 'text',
        code: `> SET s hello
OK
> MULTI
OK
> INCR n
QUEUED
> INCR s
QUEUED
> INCR n
QUEUED
> EXEC
1) (integer) 1
2) (error) ERR value is not an integer or out of range
3) (integer) 2
> GET n
"2"`,
        note: 'Both increments of n were kept. A command that is wrong on its face, such as an unknown name, is different: it is rejected while queuing, and EXEC then refuses to run at all.',
      },
      trap: 'Calling `MULTI`/`EXEC` a transaction in the SQL sense. It gives isolation from other clients, but no rollback, and durability depends on the persistence settings.',
      checks: [
        {
          id: 'multi-vs-lua',
          question: 'When is `MULTI` not enough, so that you need a Lua script?',
          answer:
            'When a later step depends on an earlier result, as in "decrement stock only if it is above zero". Commands in `MULTI` are queued, so you see no result until all have run. `WATCH` with a retry also works but repeats often under contention. A script reads, decides and writes in one uninterrupted step.',
          points: [
            'MULTI cannot branch on results',
            'WATCH retries under contention',
            'A script runs as one step',
            'Keep it short, since it blocks everyone',
          ],
        },
        {
          id: 'redis-rollback',
          question:
            'The third of five commands in `MULTI`/`EXEC` fails at runtime. What is the state afterwards?',
          answer:
            'The other four were applied. Redis does not roll back, and `EXEC` returns an array with an error in the third place, which your code has to check. Runtime errors are usually bugs, such as `INCR` on text. A syntax error is caught earlier, and then the whole transaction is refused.',
          points: [
            'The other commands still apply',
            'No rollback',
            'Check each reply',
            'Queuing errors abort the whole EXEC',
          ],
        },
      ],
    },
    {
      id: 'cache-failure-modes',
      title: 'Stampedes, missing keys and mass expiry',
      level: 'production',
      gist: 'A cache fails when many requests miss at once, so limit who may load, remember what does not exist and spread expiry times.',
      body: [
        'A **stampede** happens when one popular key expires and every request that misses loads it from the database at the same moment. Let one caller do the work. Inside a process, share the pending promise. Across processes, take a short lock with `SET key:lock token NX EX 10`, and let the others wait briefly or serve the old value.',
        'Serving old data is often the best answer. Store the value with a **soft** expiry inside it and a longer TTL on the key. Past the soft expiry, one caller refreshes in the background while everybody else gets the old value at once.',
        '**Penetration** is a flood of requests for things that do not exist. They miss every time and always reach the database. Cache the "not found" result for a short time, and reject malformed IDs early. For a very large key space, a Bloom filter can say "certainly not there" without a lookup.',
        'An **avalanche** is many keys expiring together, for example because a job filled them all at once with the same TTL, or Redis itself going away. Add a random extra to each TTL. For the outage, make sure that the database survives without the cache: limit concurrent loads and shed the rest.',
      ],
      example: {
        title: 'One load per key and process, with a spread TTL',
        lang: 'ts',
        code: `const inFlight = new Map<string, Promise<string>>();

async function cached(key: string, ttl: number, load: () => Promise<string>) {
  const hit = await redis.get(key);
  if (hit !== null) return hit;

  const running = inFlight.get(key);
  if (running) return running;

  const work = (async () => {
    const value = await load();
    const spread = Math.floor(Math.random() * ttl * 0.1);
    await redis.set(key, value, 'EX', ttl + spread);
    return value;
  })().finally(() => inFlight.delete(key));

  inFlight.set(key, work);
  return work;
}`,
        note: 'A hundred simultaneous misses in one process cause one load. With 20 processes the database sees at most 20, which is often enough without a distributed lock.',
      },
      trap: 'Adding a lock around the reload with no plan for the ones who lose. If they all wait in a loop, the web servers run out of workers and the outage moves up one level.',
      checks: [
        {
          id: 'hot-key-expires',
          question:
            'Every five minutes, database CPU jumps for two seconds. A popular key has a TTL of 300. What do you change?',
          answer:
            'Each expiry sends all concurrent requests to the database. Let one request reload: share the pending promise per process, and add a short lock if there are many processes. Better, keep the old value past a soft expiry and refresh it in the background, so that no user ever waits for the reload.',
          points: [
            'Concurrent misses on one key',
            'Single load per key',
            'Serve stale while refreshing',
            'Losers must not wait forever',
          ],
        },
        {
          id: 'negative-caching',
          question:
            'A bot requests random product IDs. The cache hit rate falls and the database is busy. What helps?',
          answer:
            'Those IDs do not exist, so nothing is ever cached and each request reaches the database. Cache the "not found" result with a short TTL, validate the ID format first and rate limit the client. With truly random IDs negative entries also fill memory, so a Bloom filter of existing IDs is the better guard.',
          points: [
            'Missing rows are never cached',
            'Cache "not found" briefly',
            'Validate and rate limit',
            'Bloom filter for a large key space',
          ],
        },
      ],
    },
    {
      id: 'persistence',
      title: 'Persistence: RDB and AOF',
      level: 'production',
      gist: 'RDB saves a snapshot from time to time, and AOF logs each write, so they differ in how much you lose and how fast you restart.',
      body: [
        'An **RDB** snapshot is a compact file of the whole dataset at one moment. It is good for backups and restarts quickly. If the server dies, you lose everything since the last snapshot, usually minutes.',
        'The **append-only file** (AOF) records every write and replays them on restart. `appendfsync everysec`, the default once AOF is on, flushes once a second, so a crash loses about one second of writes. `always` flushes before replying and is much slower. The log is rewritten in the background to keep it short. For data you care about, the documentation recommends using both.',
        'Snapshots and rewrites **fork** the process. The child writes the file while parent and child share memory pages, and a page is copied only when the parent changes it. So a write-heavy instance can need up to twice its memory during a save. The fork itself pauses Redis, longer for larger datasets.',
        'For a pure cache, turning persistence off is reasonable, but plan for the cold start. After a restart every request misses, and the database takes all the load at once.',
      ],
      table: {
        columns: ['', 'RDB', 'AOF, `everysec`'],
        rows: [
          ['Lost in a crash', 'Minutes, back to the last snapshot', 'About one second'],
          ['Restart with large data', 'Faster', 'Slower'],
          ['Ongoing cost', 'A fork at each snapshot', 'A flush each second and a fork per rewrite'],
          [
            'Good for',
            'Backups, caches that should start warm',
            'Data that should survive a crash',
          ],
        ],
      },
      trap: 'Sizing the machine for the dataset only. An instance that fills 90% of memory runs fine until a snapshot starts under heavy writes, and then the operating system kills it.',
      checks: [
        {
          id: 'memory-spike-on-save',
          question:
            'Redis uses 20 GB of a 32 GB machine and is killed for lack of memory during backups. Why?',
          answer:
            'A snapshot forks the process, and every page written during the save is copied. Under heavy writes, usage can approach double, which is more than 32 GB. Leave headroom, save on a replica or at quiet times, and check that transparent huge pages are off, because they make each copy much larger.',
          points: [
            'Fork with copy-on-write',
            'Extra memory grows with writes during the save',
            'Leave headroom or save on a replica',
            'Disable transparent huge pages',
          ],
        },
        {
          id: 'aof-everysec-loss',
          question:
            'With AOF and `appendfsync everysec`, a client got `OK` for a write. Can that write be lost?',
          answer:
            'Yes. `OK` means that it was applied in memory. The log is flushed about once a second, so a power loss can drop the last second. A failover can also lose it, because replication is asynchronous. `appendfsync always` or `WAITAOF` narrows the gap, at the price of latency.',
          points: [
            'OK means applied in memory',
            'About one second can be lost',
            'Failover can lose it as well',
            'always or WAITAOF for stronger guarantees',
          ],
        },
      ],
    },
    {
      id: 'rate-limiting',
      title: 'Rate limiting',
      level: 'production',
      gist: 'Counting is easy because INCR is atomic, and the work is in choosing the window and setting the expiry in the same step.',
      body: [
        'The simplest limiter is a **fixed window**: `INCR` a key that contains the user and the current minute, and refuse above the limit. It needs one small key per user. Its flaw is the border. With 100 per minute, a client can send 100 at 11:59:59 and 100 more at 12:00:00.',
        'A **sliding log** keeps the time of each request in a sorted set, removes the old ones and counts the rest. It is exact, but stores every request. A **sliding window counter** estimates by weighting the previous window’s count and needs only two counters. A **token bucket** refills at a steady rate up to a maximum, so it allows short bursts and still limits the average.',
        'Whatever you choose, checking and updating has to be one atomic step. `INCR` followed by a separate `EXPIRE` has a gap: if the client dies in between, the key never expires and the user stays blocked. Use a short script. Redis 8.8 adds `INCREX`, which increments up to a bound and sets the expiry in one command.',
        'Decide what happens when Redis is unreachable. Failing open keeps the product running and suits fairness limits. Failing closed is right for login attempts. Take the time from Redis, not from many application servers whose clocks differ.',
      ],
      example: {
        title: 'Token bucket as a script',
        lang: 'lua',
        code: `-- KEYS[1] bucket, ARGV[1] tokens per second, ARGV[2] burst size
local now = redis.call('TIME')
local ms = now[1] * 1000 + math.floor(now[2] / 1000)
local rate, burst = tonumber(ARGV[1]), tonumber(ARGV[2])

local b = redis.call('HMGET', KEYS[1], 'tokens', 'at')
local tokens, at = tonumber(b[1]) or burst, tonumber(b[2]) or ms
tokens = math.min(burst, tokens + (ms - at) * rate / 1000)

local ok = tokens >= 1
if ok then tokens = tokens - 1 end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'at', ms)
redis.call('PEXPIRE', KEYS[1], math.ceil(burst / rate * 1000))
return ok and 1 or 0`,
        note: 'With 2 per second and a burst of 3, five quick calls return 1 1 1 0 0. One second later, three calls return 1 1 0. The key expires once the bucket would be full again.',
      },
      trap: 'Forgetting that the limiter is a dependency on the path of every request. Give the call a short timeout and decide in advance whether an error means allow or refuse.',
      checks: [
        {
          id: 'incr-expire-gap',
          question:
            'A limiter runs `INCR key`, and if the result is 1 it runs `EXPIRE key 60`. What can go wrong?',
          answer:
            'If the process dies or the connection drops between the two commands, the key has no TTL. The count never resets, and once it passes the limit that user is blocked for good. Do both in one script, or create the key with `SET key 0 EX 60 NX` before the `INCR`, or use `INCREX` on 8.8 or later.',
          points: [
            'Two commands are not atomic',
            'A key without TTL never resets',
            'The user stays blocked',
            'One script or one command',
          ],
        },
        {
          id: 'fixed-window-burst',
          question: 'Fixed window, sliding window or token bucket: how do you choose?',
          answer:
            'A fixed window is one counter and cheap, but allows double the limit around the border. A sliding log is exact but stores each request, so keep it for low limits. A sliding counter is a good approximation with two numbers. A token bucket allows short bursts at a steady average, which suits public APIs.',
          points: [
            'Fixed window: cheap, double at the border',
            'Sliding log: exact, more memory',
            'Token bucket: bursts with a steady average',
            'Match it to what the limit protects',
          ],
        },
      ],
    },
    {
      id: 'pubsub-and-streams',
      title: 'Pub/Sub, lists and streams',
      level: 'production',
      gist: 'Pub/Sub delivers to whoever is connected right now, and a stream stores messages and tracks who has processed them.',
      body: [
        '`PUBLISH` sends a message to the current subscribers and forgets it. A subscriber that is restarting, or too slow, misses it for good. That is **at most once**. It fits hints whose loss does no harm, such as "refresh your cache" or presence in a chat.',
        'A **list** with `LPUSH` and `BRPOP` is a simple queue. The message leaves Redis when it is popped, so a worker that crashes takes it along.',
        'A **stream** is an append-only log. A consumer group gives each message to one consumer and keeps it in a **pending** list until that consumer sends `XACK`. If a consumer dies, `XAUTOCLAIM` hands its old pending messages to another. So delivery is at least once, and handlers must be safe to repeat. The delivery counter lets you move a message that keeps failing to a dead-letter stream.',
        'A stream lives in one key, so it is limited by the memory and speed of one node. Trim it with `MAXLEN` or `MINID`. Several consumers in a group also do not keep order between them. If you need long retention, many partitions or replay for many teams, that is what Kafka is built for.',
      ],
      example: {
        title: 'A worker crashes, and another takes over',
        lang: 'text',
        code: `> XGROUP CREATE jobs mailers 0 MKSTREAM
> XADD jobs MAXLEN ~ 100000 * order 42
"1797860425964-0"

# Worker w1 receives the message and then crashes.
> XREADGROUP GROUP mailers w1 COUNT 1 STREAMS jobs >

# Later, w2 takes messages that were idle for more than 60 seconds.
> XAUTOCLAIM jobs mailers w2 60000 0
> XACK jobs mailers 1797860425964-0
(integer) 1`,
        note: 'The symbol > in XREADGROUP means "messages never given to this group". XACK removes the message from the pending list, but it stays in the stream until trimmed.',
      },
      trap: 'Building order processing on Pub/Sub because it was quick to set up. Every deploy restarts the subscribers, and the messages published in those seconds are gone without an error.',
      checks: [
        {
          id: 'pubsub-or-stream',
          question: 'Pub/Sub or a stream: how do you decide?',
          answer:
            'Ask what happens if a message is missed. If nothing bad, as with live typing indicators, Pub/Sub is simpler. If it has to be processed, use a stream with a consumer group: messages are stored, acknowledged one by one, and claimed by another worker after a crash. The price is memory, trimming and handling duplicates.',
          points: [
            'Pub/Sub is at most once with no storage',
            'Streams store and track pending messages',
            'At least once, so make handlers idempotent',
            'Streams need trimming',
          ],
        },
        {
          id: 'stream-consumer-crash',
          question: 'A stream consumer dies after reading ten messages. What happens to them?',
          answer:
            'They stay in the group’s pending list under that consumer’s name, because no `XACK` arrived. Nobody gets them automatically. Another worker has to claim those idle for too long with `XAUTOCLAIM`. Some may already have been processed, so the handler must be idempotent. Watch the delivery counter for messages that always fail.',
          points: [
            'They remain pending',
            'Another worker must claim them',
            'Possible double processing',
            'Delivery count reveals poison messages',
          ],
        },
      ],
    },
    {
      id: 'distributed-locks',
      title: 'Distributed locks and their limits',
      level: 'production',
      gist: 'A Redis lock is a key with an expiry, so it can end while you still think you hold it.',
      body: [
        'Take the lock with `SET lock:order:7 <random token> NX PX 30000`. `NX` lets only one client succeed. The expiry frees the lock if that client dies. The **random token** proves ownership at release: delete the key only if it still holds your token, in one atomic step.',
        'The expiry is also the weakness. If your process stops for longer than the TTL, because of garbage collection, a slow call or a suspended machine, the lock expires and someone else takes it. When you wake up, two workers act at once. Extending the lock from a background timer makes this rarer but not impossible.',
        'Failover adds another hole. Replication is asynchronous, so a new primary may never have seen the lock. **Redlock** takes the lock on a majority of independent Redis servers to survive that, but it still depends on time limits.',
        'So separate two uses. If the lock only avoids **duplicate work**, one Redis key is fine. If a double run **corrupts data**, the thing you are changing has to refuse the late writer. Give each holder an increasing number, a **fencing token**, and let the database reject writes with a lower number than it has seen. Often a unique constraint or a row lock in that database makes the Redis lock unnecessary.',
      ],
      example: {
        title: 'Acquire with a number, release, and fence',
        lang: 'lua',
        code: `-- Acquire: returns the fencing number, or 0 if the lock is taken.
-- KEYS: lock:{order:7}, fence:{order:7}    ARGV: random token, TTL in ms
if redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2]) then
  return redis.call('INCR', KEYS[2])
end
return 0

-- Release: only the owner may delete.
-- On Redis 8.4 or later: DELEX lock:{order:7} IFEQ <token>
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0

-- Write, in the database, for the holder with number 12:
-- UPDATE orders SET status = 'shipped', fence = 12
-- WHERE id = 7 AND fence <= 12;`,
        note: 'These are two scripts and one statement. If holder 12 wakes up after holder 13 has written, its update matches no row. The number is taken in the same step as the lock, so a holder cannot fall asleep between the two.',
      },
      trap: 'Releasing the lock with a plain `DEL`. If your lock had expired, you delete the lock of the client that took it after you, and a third client gets in.',
      checks: [
        {
          id: 'lock-random-token',
          question:
            'Why does a Redis lock store a random value, and why is release not just `DEL`?',
          answer:
            'The value shows who owns the lock. If my lock expired while I was working and another client took it, a plain `DEL` would remove theirs. Compare the value and delete in one atomic step, with a short script or `DELEX ... IFEQ` on Redis 8.4 or later. A separate `GET` and `DEL` has the same race.',
          points: [
            'The token identifies the owner',
            'My lock may have expired',
            'Compare and delete atomically',
          ],
        },
        {
          id: 'fencing-token',
          question:
            'What is a fencing token, and which problem does it solve that a longer TTL does not?',
          answer:
            'A number that grows with each lock holder and is sent along with every write. The storage rejects a number lower than one it has already seen. However long the TTL is, a process can pause longer, wake up and write as if it still had the lock. Fencing makes that late write fail.',
          points: [
            'An increasing number per holder',
            'Checked by the resource itself',
            'A paused holder can outlive any TTL',
            'Late writes are rejected',
          ],
        },
      ],
    },
    {
      id: 'hot-and-big-keys',
      title: 'Hot keys and big keys',
      level: 'production',
      gist: 'A key lives on one node and is handled by one thread, so one very popular or very large key limits the whole system.',
      body: [
        'Adding nodes spreads **keys**, not requests for one key. If a celebrity’s profile receives half of the traffic, its node is at 100% while the others are idle.',
        'For a hot key that is mostly read, put a small cache in the application’s memory for a second or two, which removes most of the traffic. Redis can tell clients when to drop such entries, a feature called client-side caching. You can also store several copies, `profile:7:0` to `profile:7:9`, and read a random one, or read from replicas if slightly old data is fine. For a hot **counter**, split it into shards and add them up when reading.',
        'A **big key** is a value with many elements or megabytes of data. Reading all of it blocks other clients and fills the network. Deleting it with `DEL` blocks too, so use `UNLINK`. Moving it between cluster nodes is slow. Split it by time or by a hash of the member, and put a limit on everything that can grow.',
        'Find them before they hurt. `redis-cli --bigkeys` and `--memkeys` walk the keyspace with `SCAN` and report the largest. `redis-cli --hotkeys` needs an LFU eviction policy. Redis 8.6 adds a `HOTKEYS` command that tracks CPU time and network bytes per key.',
      ],
      trap: 'Answering a hot key with "add more shards". The key hashes to exactly one slot, so it moves to another node with the same load.',
      checks: [
        {
          id: 'hot-key-in-cluster',
          question:
            'One node of a six-node cluster is at 100% CPU and the rest are at 10%. What do you do?',
          answer:
            'Suspect a hot key, or a hash tag that puts too many keys into one slot. Confirm with hot key tracking or client metrics. For a read-heavy key, cache it in the application for a second or keep several copies. For a hot counter, split it into shards and sum them. Adding nodes does not help one key.',
          points: [
            'One key lives on one node',
            'Identify the key first',
            'Local cache or several copies for reads',
            'Sharded counters for writes',
          ],
        },
        {
          id: 'big-key',
          question: 'How does one hash with two million fields hurt unrelated requests?',
          answer:
            '`HGETALL` or `DEL` on it takes long on the only thread that runs commands, so everyone waits. The reply also fills buffers and the network. Read parts with `HSCAN` or `HMGET`, delete with `UNLINK`, and split it into many smaller hashes by a hash of the field.',
          points: [
            'Long commands block all clients',
            'Large replies fill buffers and network',
            'HSCAN and UNLINK',
            'Split into bounded keys',
          ],
        },
      ],
    },
    {
      id: 'latency',
      title: 'Debugging latency',
      level: 'production',
      gist: 'Work out whether the time goes into a slow command, a pause of the whole process, or the path between client and server.',
      body: [
        'Measure from both sides. If the application sees 80 ms and `SLOWLOG` is empty, no single command was slow. The slow log records only **execution** time. It leaves out the time a command waited in line behind others and the time on the network.',
        '**Slow commands** come first. `SLOWLOG GET` lists them with arguments, above 10 ms by default. `INFO commandstats` shows calls and average time per command. The usual finds are `KEYS`, `SMEMBERS` or `HGETALL` on a large key, a long script, and `DEL` of something big.',
        '**Pauses** affect every command for a moment. A fork for a snapshot or AOF rewrite is one, and `latest_fork_usec` in `INFO` shows how long it took. Others are a slow disk during AOF flushes, swapping, transparent huge pages, and many keys expiring in the same second. Turn on the latency monitor with `latency-monitor-threshold` and read `LATENCY DOCTOR`.',
        'Then look **outside**. `redis-cli --latency` from the application’s host shows the round trip. `redis-cli --intrinsic-latency 100` on the server shows how much the machine itself stalls. Many short commands in a row also add up, and pipelining fixes that. So does a connection pool that is too small, where requests wait before they ever reach Redis.',
      ],
      trap: 'Reading an empty `SLOWLOG` as proof that Redis is fine. A thousand clients queuing behind one 9 ms command every 10 ms will not appear in it at the default threshold.',
      checks: [
        {
          id: 'slowlog-empty',
          question:
            'The application reports slow Redis calls, but `SLOWLOG` is empty. Where do you look next?',
          answer:
            'The slow log measures execution only. Check time spent waiting: fork time, AOF and disk stalls, swapping, or a mass expiry, using `LATENCY DOCTOR` and `INFO`. Then check the path: `redis-cli --latency` from the client’s host, connection pool waits, and many sequential calls that should be pipelined. Lower the slow log threshold as well.',
          points: [
            'Slow log excludes waiting and network',
            'Fork, disk, swap, mass expiry',
            'Client pool and round trips',
            'Lower the threshold and use the latency monitor',
          ],
        },
      ],
    },
    {
      id: 'replication-and-failover',
      title: 'Replication and failover',
      level: 'staff',
      gist: 'The primary replies before its replicas have the write, so a failover can lose writes that clients were told had succeeded.',
      body: [
        'A primary sends its stream of writes to replicas **asynchronously**. After a short disconnect a replica asks only for the part it missed, kept in the replication backlog. If the backlog has moved on, it needs a full copy, and that means a fork and a large transfer from the primary. On a busy instance, make the backlog larger than the 1 MB default.',
        '**Sentinel** watches one primary and its replicas and promotes a replica when the primary fails. Run at least three Sentinels on independent machines. The quorum is how many must agree that the primary is down, but a **majority** of all Sentinels has to authorize the failover, so the side of a network split without a majority never promotes.',
        'Lost writes come from two places. Some had not reached the promoted replica. Others went to an old primary that was cut off and later became a replica, which discards its own data. `min-replicas-to-write` with `min-replicas-max-lag` makes a primary refuse writes when no replica keeps up, which limits the second case.',
        '`WAIT` blocks until a number of replicas have a write. It lowers the risk, but the documentation is clear that it does not make Redis strongly consistent. If a lost write is unacceptable, keep the truth in a database and use Redis as a copy.',
      ],
      trap: 'Running a primary with persistence off and automatic restart. If it restarts empty before anyone notices, the replicas copy the empty dataset and everything is gone.',
      checks: [
        {
          id: 'acknowledged-write-lost',
          question:
            'A client got `OK`, then a failover happened and the write is missing. Explain it.',
          answer:
            'The primary replies as soon as it has applied the write and sends it to replicas afterwards. It died in between, and the promoted replica never had it. `WAIT` and `min-replicas-to-write` make this rarer, but they do not rule it out. Data that must not be lost belongs in a database that commits to a quorum or to disk.',
          points: [
            'Replication is asynchronous',
            'The reply comes before the copy',
            'WAIT reduces the risk only',
            'Keep the truth elsewhere',
          ],
        },
        {
          id: 'sentinel-quorum',
          question:
            'Why do you need three Sentinels, and what does the quorum setting really control?',
          answer:
            'The quorum is only the number of Sentinels that must agree the primary is unreachable. The failover itself needs a vote from the majority of all Sentinels. With two, losing one machine leaves no majority, so nothing is promoted. Three on independent machines survive one failure and prevent both sides of a split from promoting.',
          points: [
            'Quorum detects the failure',
            'A majority authorizes the failover',
            'Two Sentinels cannot survive one loss',
            'Place them on independent machines',
          ],
        },
      ],
    },
    {
      id: 'cluster',
      title: 'Redis Cluster and hash slots',
      level: 'staff',
      gist: 'A cluster divides 16,384 hash slots among its primaries, and commands on several keys work only when the keys share a slot.',
      body: [
        'The slot of a key is `CRC16(key) mod 16384`, and each primary owns a set of slots. There is no proxy. The client keeps a map of slots to nodes and talks to the right one. If it asks the wrong node, it gets `MOVED` with the correct address and updates its map. `ASK` is the temporary version while a slot is being moved.',
        'A command, transaction or script that touches several keys needs all of them in **one slot**. Otherwise you get `CROSSSLOT`. A **hash tag** forces it: only the part inside braces is hashed, so `cart:{42}` and `order:{42}` are together. Use the smallest natural unit, such as a user ID. Tagging everything with the tenant puts a large tenant on one node.',
        'Each primary has replicas, and the primaries vote for a failover, so you need at least three. Writes can be lost here for the same reason as with Sentinel. If a primary fails with no replica to take over, by default the whole cluster stops accepting queries for keys, until `cluster-require-full-coverage` is turned off.',
        'Choose a cluster when the data does not fit one machine or writes exceed one thread. If you only need a second server in case the first one fails, a primary with replicas and Sentinel is simpler and keeps commands on several keys working.',
      ],
      example: {
        title: 'Hash tags',
        lang: 'text',
        code: `> CLUSTER KEYSLOT user:1
(integer) 10778
> CLUSTER KEYSLOT user:2
(integer) 6777
> MSET user:1 a user:2 b
(error) CROSSSLOT Keys in request don't hash to the same slot

> CLUSTER KEYSLOT cart:{42}
(integer) 8000
> CLUSTER KEYSLOT order:{42}
(integer) 8000
> MSET cart:{42} a order:{42} b
OK`,
        note: 'The error appears even when one node owns both slots, because the rule is about slots and not about nodes.',
      },
      trap: 'Moving an application to a cluster late. Every `MGET`, `MULTI`, script and rename on unrelated keys fails, and key names are hard to change with live data. If you may need a cluster, design the hash tags now.',
      checks: [
        {
          id: 'crossslot',
          question:
            'After moving to Redis Cluster, `MGET` fails with `CROSSSLOT`. Why, and what are the options?',
          answer:
            'The keys hash to different slots, and a command must stay within one slot. If the keys belong together, give them a shared hash tag such as `{user42}`. If not, group the keys by slot and send one pipelined request per node, which many clients do for you. Do not put everything under one tag.',
          points: [
            'Multi-key commands need one slot',
            'Hash tags put related keys together',
            'Split by slot and pipeline otherwise',
            'One big tag creates a hot node',
          ],
        },
        {
          id: 'cluster-or-sentinel',
          question: 'When do you choose Redis Cluster over a primary with replicas and Sentinel?',
          answer:
            'When the dataset outgrows one machine’s memory or the write rate outgrows one main thread, since the cluster shards both. Sentinel gives automatic failover for one dataset and nothing more, which is simpler and keeps commands across all keys working. Reads alone can often be solved with replicas or local caching.',
          points: [
            'Cluster for size or write throughput',
            'Sentinel for availability only',
            'Cluster restricts multi-key commands',
            'Both replicate asynchronously',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Decide what happens when Redis is gone before you add it',
      detail:
        'Teams call Redis "just a cache" until it restarts empty and the database falls over within a minute. If the system cannot run without it, it is a primary dependency and needs the same care as the database.',
    },
    {
      title: 'Most lock questions are really database questions',
      detail:
        'When someone asks for a distributed lock, ask what would break if two workers ran at once. Usually it is one row, and a unique constraint or a conditional update on that row protects it better than any lock service.',
    },
    {
      title: 'Know which Redis you are talking to',
      detail:
        'Valkey is a BSD-licensed fork of Redis 7.2.4, run under the Linux Foundation since 2024. Redis 7.4 moved to source-available licenses, and Redis 8 added the AGPLv3 as an option. Many managed services offer one or the other, and commands added after the split, such as `INCREX` and `DELEX`, may be missing.',
    },
  ],
};
