import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'caching',
  reviewed: '2026-12',
  scope: 'Application, HTTP and CDN caches (RFC 9111), with Redis 8 for the details',
  model:
    'A cache is a second copy of data, kept closer to whoever reads it, and it pays off because the same things are read again and again. The copy can be old, missing or lost at any moment. So every caching question is one of three: how often does a read find the copy, how wrong may the copy be, and what happens to the original when the copy is gone.',
  concepts: [
    {
      id: 'locality-and-hit-ratio',
      title: 'Locality and the hit ratio',
      level: 'core',
      gist: 'A small cache can answer most reads because reads repeat, and the misses decide what the database feels.',
      body: [
        'Reads are not spread evenly. Something read a moment ago is likely to be read again soon, which is called **temporal locality**, and a few items get most of the traffic. That is why a cache that holds a small part of the data can answer most of the reads.',
        'The **hit ratio** is the share of reads that find their copy. The average latency is the cost of a cache lookup plus the share of misses times the cost of a miss. With a 1 ms cache in front of a 50 ms query, a 90% hit ratio gives 1 + 0.1 × 50 = 6 ms.',
        'For the database, look at the misses. Going from 99% to 98% sounds like nothing, but it doubles the misses and so doubles the database’s reads. At high hit ratios, watch the **miss ratio**.',
        'The average gets better and the slowest requests do not. With a 90% hit ratio, one request in ten still runs the query, and the lookup that found nothing comes on top. The 99th percentile stays at the speed of a miss.',
      ],
      example: {
        title: 'What one percent does',
        lang: 'python',
        code: `def cache(hit_ratio, hit_ms=1, miss_ms=50, reads_per_s=10_000):
    average = hit_ms + (1 - hit_ratio) * miss_ms
    to_db = (1 - hit_ratio) * reads_per_s
    return f"{hit_ratio:.0%}: {average:.1f} ms, {to_db:.0f} reads/s reach the database"

for ratio in (0.90, 0.98, 0.99):
    print(cache(ratio))`,
        note: 'Prints 6.0 ms and 1000 reads, 2.0 ms and 200 reads, 1.5 ms and 100 reads. From 99% to 98% the user loses half a millisecond and the database gets twice the work.',
      },
      trap: 'Announcing a faster average and overlooking the misses. People who open a less popular page wait as long as before. If a query is too slow, somebody always has to run it once, so make the query faster too.',
      checks: [
        {
          id: 'one-percent-drop',
          question:
            'The hit ratio falls from 99% to 97% and users notice nothing. Why is the database team alarmed?',
          answer:
            'Because the database sees only the misses, and those went from 1% to 3%. That is three times the reads. At 10,000 reads a second it goes from 100 to 300. The average latency hardly moves because almost everything is still a hit. Close to 100%, the miss ratio is the number to watch.',
          points: [
            'The database sees misses, not hits',
            '1% to 3% is three times the load',
            'Average latency hides it',
          ],
        },
        {
          id: 'p99-unchanged',
          question:
            'After adding a cache with a 90% hit ratio, the average falls from 50 ms to 6 ms and the p99 does not improve. Why?',
          answer:
            'One request in ten still misses and runs the 50 ms query, plus the lookup that found nothing. The slowest 1% are all misses, so the p99 is the speed of a miss. To improve it, make the query itself faster or load the data before anybody asks for it.',
          points: [
            '10% of requests take the slow path',
            'The p99 falls inside that 10%',
            'Speed up the miss or load ahead of time',
          ],
        },
      ],
    },
    {
      id: 'where-caches-sit',
      title: 'Where caches sit',
      level: 'core',
      gist: 'The closer a copy is to the user, the faster the hit, and the harder it is to take the copy back.',
      body: [
        'A read can meet a cache at every step: the browser, a CDN location, memory in the application process, a shared store such as Redis, and the database’s own page cache. A hit near the user is fast, and the request never reaches your servers.',
        'Being close costs control. You can delete a key in Redis in a moment, but you cannot reach into a browser. If you told it to keep something for a day, it may use that copy all day. So the further out a copy lives, the shorter its lifetime, or the more certain you must be that it can be old.',
        'It also changes who shares the copy. A browser cache serves one person, process memory serves one server, and a CDN serves everybody. Public content that is the same for all belongs far out. Personal data belongs in the browser, or in a store behind your own access checks.',
        'The database already caches the pages it used recently. A slow query is often missing an index and not a cache.',
      ],
      table: {
        columns: ['Layer', 'Shared by', 'How to remove a copy', 'Good for'],
        rows: [
          ['Browser', 'One person', 'Wait, or use a new URL', 'Versioned files, personal pages'],
          [
            'CDN location',
            'Everyone nearby',
            'Purge through its API, or wait',
            'Public pages, images, downloads',
          ],
          [
            'Process memory',
            'One server',
            'Expire, or tell every server',
            'Small data read on every request',
          ],
          ['Redis or Memcached', 'All servers', 'Delete the key', 'Query results, sessions'],
          [
            'Database page cache',
            'All queries',
            'Not needed, it is never wrong',
            'Everything the database reads',
          ],
        ],
      },
      trap: 'Fixing one slow page by caching it in three layers at once. When it shows an old value, nobody can say which layer it came from. Add one layer, measure, and add the next only if you still need it.',
      checks: [
        {
          id: 'choose-a-layer',
          question:
            'Where would you cache a product image, a signed-in user’s order list, and a feature-flag table that every request reads?',
          answer:
            'The image at the CDN and in the browser, because it is public and the same foreveryone. The order list in Redis under a key that contains the user, or not at all, because it is personal and changes. The flags in process memory for a few seconds, because they are small and read on every request.',
          points: [
            'Public and identical: CDN and browser',
            'Personal: a private store, with the user in the key',
            'Small and constantly read: process memory',
            'Lifetime depends on how old it may be',
          ],
        },
        {
          id: 'closer-is-harder',
          question: 'Why not cache everything in the browser for as long as possible?',
          answer:
            'Because you cannot take it back. A key in Redis can be deleted, but a browser keeps using its copy until the lifetime you gave it runs out. A mistake then stays for that long, for each user separately. Long browser lifetimes are safe only for files whose URL changes with their content.',
          points: [
            'No way to purge a browser',
            'Errors last for the whole lifetime',
            'Safe when the URL changes with the content',
          ],
        },
      ],
    },
    {
      id: 'read-and-write-patterns',
      title: 'Cache-aside, read-through, write-through, write-behind',
      level: 'core',
      gist: 'The patterns differ in who fills the cache and in whether a write is safe before or after it is confirmed.',
      body: [
        'In **cache-aside** the application looks in the cache, reads the database on a miss and stores the result. Only what was asked for gets cached, and if the cache is down the application can still read the database. In **read-through** the cache loads missing data itself, so that code exists in one place.',
        '**Write-through** updates the cache and the database as part of every write. A read after a write is then a hit. Writes get slower, and the cache fills with things nobody may read.',
        '**Write-behind** stores the write in the cache, confirms it, and saves it to the database later. Writes are very fast, and a hundred updates to one counter become one. Whatever has not been saved is lost if the cache node dies, and anyone reading the database directly sees old data.',
        'The usual combination is cache-aside for reads, and on writes update the database and delete the key. Use the others when you can say what you need them for.',
      ],
      table: {
        columns: ['Pattern', 'Who fills the cache', 'If the cache fails', 'Typical use'],
        rows: [
          ['Cache-aside', 'The application, on a miss', 'Reads go to the database', 'The default'],
          [
            'Read-through',
            'The cache, on a miss',
            'Reads fail unless you add a way around',
            'One loader shared by many callers',
          ],
          [
            'Write-through',
            'Every write',
            'Writes fail or skip the cache',
            'Data read right after it is written',
          ],
          [
            'Write-behind',
            'Every write, saved later',
            'Recent writes are lost',
            'Counters, view statistics',
          ],
        ],
      },
      trap: 'Using write-behind for orders or payments. The customer has a confirmation for something that so far exists only in memory.',
      checks: [
        {
          id: 'write-behind-loss',
          question: 'When is write-behind a good choice, and what are you risking?',
          answer:
            'When writes are very frequent and losing the last few seconds does not hurt, such as view counts. Many updates become one database write. The risk is everything that was confirmed and not yet saved: if the cache node dies, it is gone. Reports that read the database directly also see old numbers.',
          points: [
            'Absorbs very frequent writes',
            'Confirmed writes can be lost',
            'The database lags behind',
            'Never for money or orders',
          ],
        },
        {
          id: 'cache-goes-down',
          question: 'Redis goes down. Compare what happens with cache-aside and with write-behind.',
          answer:
            'With cache-aside no data is lost. Reads go to the database, so they get slower, and the database has to survive the extra load. With write-behind, writes that were confirmed but not yet saved are gone, and there is nowhere to put new ones. The first is a capacity problem, the second is data loss.',
          points: [
            'Cache-aside: no loss, but much more database load',
            'Write-behind: unsaved writes are lost',
            'Plan database capacity for the first',
          ],
        },
      ],
    },
    {
      id: 'invalidation-and-ttl',
      title: 'Invalidation and expiry',
      level: 'core',
      gist: 'Delete the copy when the data changes, and give it a lifetime for the times when the delete does not happen.',
      body: [
        'A copy stops being old in two ways: its **time to live** (TTL) runs out, or somebody deletes it when the data changes. Use both. Deleting keeps it fresh, and the TTL limits the damage when a delete is missed. One will be, because a message is lost or a colleague edits the database by hand.',
        'Choose the TTL by asking how long it may be wrong, not how rarely it changes. A price may be wrong for 30 seconds, and a list of countries for a day.',
        'On a write, **delete** the key instead of setting the new value. Two writers can reach the database in one order and the cache in the other, and the cache then keeps the older value. Deletes give the same result in any order, and you do not compute values that nobody reads again.',
        'The hard part is knowing which keys to delete. One product appears on its own page, in category lists and in search results. Keep lists short-lived, or store only IDs in lists and cache each product once.',
        'Or put a **version** in the key, as in `catalog:v42:page:3`. Raising the version makes all pages of version 42 unreachable in one step, and they disappear when their TTL ends.',
      ],
      trap: 'Finding the keys to delete with `KEYS product:*`. It walks through every key in the database, and Redis runs commands one at a time, so all other clients wait. Keep a version or a set of related keys instead.',
      checks: [
        {
          id: 'delete-not-update',
          question:
            'After a write, why delete the cached value instead of replacing it with the new one?',
          answer:
            'Because two writers can update the database in one order and the cache in the other. The cache then holds the older value until it expires. A delete has the same result in any order, and the next read loads the current row. It also avoids computing a value that nobody may ask for.',
          points: [
            'Concurrent sets can arrive in the wrong order',
            'Deletes are safe in any order',
            'The next read loads the current value',
            'No work for keys nobody reads',
          ],
        },
        {
          id: 'choose-a-ttl',
          question:
            'How do you choose a TTL, and why have one if you already delete keys on every change?',
          answer:
            'I ask how long the business can live with a wrong value: seconds for a price, a day for a list of countries. I keep a TTL even with deletes, because sooner or later one is missed through a lost message, a bug or a manual change in the database. The TTL turns "wrong forever" into "wrong for a while".',
          points: [
            'Based on acceptable error, not on how often data changes',
            'Deletes get missed',
            'The TTL limits the damage',
          ],
        },
      ],
    },
    {
      id: 'eviction',
      title: 'Eviction: LRU, LFU and scans',
      level: 'core',
      gist: 'When memory is full the cache must drop something still valid, and the policy is a guess about what will be read next.',
      body: [
        'Expiry removes entries that are too old. **Eviction** removes entries that are still good because there is no room. Many evictions mean that the cache is too small or holds the wrong things.',
        '**LRU** drops what was used longest ago, on the guess that recent use predicts the next one. A map and a linked list are enough to do that in constant time. **LFU** drops what was used least often, so it keeps steady favorites, and it has to let old counts fade, or last week’s hit would stay forever.',
        'The weakness of LRU is a **scan**. One pass over many cold items, such as a nightly export, makes each of them the most recent and pushes everything useful out. A defense is to make new entries prove themselves. MySQL’s InnoDB inserts a page 3/8 from the end of its list and moves it to the front only if it is used again.',
        'Redis looks at a few random keys and evicts the best candidate among them, which behaves much like LRU and needs less memory. With the policy `noeviction` it does not evict, and writes fail once memory is full. For a pure cache use `allkeys-lru` or `allkeys-lfu`.',
      ],
      example: {
        title: 'One export empties an LRU cache',
        lang: 'python',
        code: `from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.capacity, self.items = capacity, OrderedDict()

    def read(self, key):
        hit = key in self.items
        self.items[key] = True
        self.items.move_to_end(key)            # the most recent goes last
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)     # drop the least recent
        return hit

hot = [f"hot{i}" for i in range(80)]
cache = LRU(100)
for key in hot: cache.read(key)                # warm up

print("before scan:", sum(cache.read(k) for k in hot), "of 80 hit")
for i in range(1000): cache.read(f"export{i}")  # one pass over cold rows
print("after scan: ", sum(cache.read(k) for k in hot), "of 80 hit")`,
        note: 'Prints 80 of 80, then 0 of 80. The export read each row once, and that was enough to push out everything that is read all day.',
      },
      trap: 'Keeping sessions and cached pages in one Redis with `allkeys-lru`. When pages fill the memory, Redis evicts sessions as well, and people are signed out for no visible reason. Use a separate instance for data that must not vanish.',
      checks: [
        {
          id: 'nightly-export',
          question:
            'Every night at 2:00 the hit ratio collapses and takes an hour to recover. A large export runs at that time. What is the link, and what are your options?',
          answer:
            'The export reads each row once, and with LRU each of those rows becomes the most recent entry and pushes out the popular ones. Let the export skip the cache, which is the simplest fix. Otherwise use a policy that resists scans, such as LFU or one where new entries must be used twice before they count as popular.',
          points: [
            'A scan fills an LRU cache with one-time items',
            'Bypass the cache for bulk reads',
            'Use LFU or a scan-resistant policy',
          ],
        },
        {
          id: 'lru-vs-lfu',
          question: 'When does LFU beat LRU, and when does it do worse?',
          answer:
            'LFU wins when popularity is steady and one-time reads are common, because a single read does not push out a favorite. It does worse when popularity shifts quickly: new items start with a low count and old favorites linger until their counts fade. LRU adapts at once and is a good default when you know little about the traffic.',
          points: [
            'LFU protects steady favorites from one-time reads',
            'It needs decay to forget old favorites',
            'LRU adapts faster to change',
          ],
        },
      ],
    },
    {
      id: 'http-caching',
      title: 'HTTP caching headers',
      level: 'production',
      gist: '`Cache-Control` tells browsers and CDNs who may store a response, how long it is fresh, and when to ask again.',
      body: [
        '`max-age=60` means that a stored copy is **fresh** for 60 seconds and may be used without asking. `s-maxage` replaces it for shared caches such as a CDN. `private` keeps a response out of shared caches, and `no-store` keeps it out of all of them.',
        'The names mislead people. `no-cache` allows storing and demands a check with the server before each use. `no-store` is the one that forbids storing. If you send no header, the response is not automatically uncached: a cache may guess a lifetime, typically a tenth of the time since the last modification.',
        'When a copy is no longer fresh, the cache can **revalidate** it. It sends the stored `ETag` in `If-None-Match`, and if nothing changed the server answers `304 Not Modified` without a body. That saves the download, not the round trip.',
        'So a website needs two rules. Files with a hash in their name never change and get a year: `max-age=31536000, immutable`. The HTML that names them gets `no-cache`. After a deploy, the next visit fetches the new HTML, and the new names bring the new files. Keep the old files for some days, because open tabs still ask for them.',
      ],
      example: {
        title: 'Three responses, three rules',
        lang: 'http',
        code: `GET /assets/app.4f2a.js
Cache-Control: public, max-age=31536000, immutable

GET /
Cache-Control: no-cache
ETag: "r812"

GET /account
Cache-Control: no-store`,
        note: 'The script is used for a year without asking. The home page is checked on every visit and usually costs a small 304. The account page is not kept anywhere.',
      },
      trap: 'Sending `no-cache` for a page with private data and believing that nothing is stored. The copy may be on the disk of a shared computer. Use `no-store` for that.',
      checks: [
        {
          id: 'no-cache-vs-no-store',
          question: 'What is the difference between `no-cache` and `no-store`?',
          answer:
            '`no-cache` lets the cache keep the response but makes it ask the server before every use, and a 304 answers that cheaply. `no-store` forbids keeping it at all. I use `no-cache` for HTML that must be current, and `no-store` for pages with sensitive data.',
          points: [
            'no-cache: store, but validate before each use',
            'no-store: do not keep it',
            'An ETag makes validation cheap',
          ],
        },
        {
          id: 'blank-page-after-deploy',
          question:
            'After each deploy some users see a blank page, because their HTML asks for a script that no longer exists. What is wrong, and what is the fix?',
          answer:
            'The HTML was cached with a lifetime, so it still names files from the last release, and those were deleted. Send the HTML with `no-cache` so it is checked on every visit, give the hashed files a long lifetime, and keep old files on the server for some days for tabs that are still open.',
          points: [
            'The HTML must be revalidated',
            'Hashed files can be cached for a year',
            'Do not delete old files at once',
          ],
        },
      ],
    },
    {
      id: 'cdn-and-stale',
      title: 'CDNs, shared keys and serving stale',
      level: 'production',
      gist: 'A CDN is one cache shared by strangers, so its key must separate what differs, and nothing more.',
      body: [
        'A CDN has many locations, and each starts empty, so one page can miss once in every location. An **origin shield** is a further cache between them and you. The misses of all locations meet there, and you see one request instead of a hundred.',
        'A shared cache has to know when two requests may get the same answer. The key is the URL plus any request headers listed in `Vary`. Leave out something the response depends on, and people receive each other’s pages. Include too much, such as tracking parameters or the full `User-Agent`, and almost every request has a key of its own.',
        '**stale-while-revalidate** adds a grace period. With `max-age=60, stale-while-revalidate=300`, a copy that is 100 seconds old is served at once while the cache fetches a new one in the background. After 360 seconds a request has to wait. `stale-if-error` does the same for failures, so that visitors get an old page during an outage.',
        'If content changes at unknown times, combine a long `s-maxage` with a **purge** when it changes. A purge does not reach browsers, so keep `max-age` short, for example 60 seconds. The CDN then answers nearly all requests, and a change shows up within a minute.',
      ],
      trap: 'Assuming that a shared cache skips a response with a cookie in it. The HTTP standard says that `Set-Cookie` does not prevent caching, and products differ in what they do. If such a response is stored, one visitor’s session can be handed to the next. Mark it `private` or `no-store`.',
      checks: [
        {
          id: 'swr-timeline',
          question:
            'A response has `max-age=60, stale-while-revalidate=300`. What does a request get when the copy is 40, 100 and 500 seconds old?',
          answer:
            'At 40 seconds it is fresh and comes from the cache. At 100 it is stale but inside the grace period, so the old copy is served at once and the cache refreshes it in the background. At 500 the 360 seconds are over, so the request waits for the origin.',
          points: [
            '40: fresh hit',
            '100: old copy now, refresh in the background',
            '500: past 360 seconds, so it waits',
          ],
        },
        {
          id: 'low-cdn-hit-ratio',
          question: 'A public page has a hit ratio of 15% at the CDN. Where do you look?',
          answer:
            'First at the key: tracking parameters in the URL, or a `Vary` on a header with many values, give each visitor a separate copy. Then at the headers, for a very short lifetime or a `private` that does not belong there. If traffic is thin and spread over many locations, an origin shield collects the misses.',
          points: [
            'Too much in the key: query parameters, Vary',
            'Short lifetime or private responses',
            'Many locations with little traffic each',
            'Origin shield',
          ],
        },
      ],
    },
    {
      id: 'stampedes',
      title: 'Stampedes and request coalescing',
      level: 'production',
      gist: 'When a popular key expires, let one request rebuild it and give the others the old value or that same result.',
      body: [
        'A popular key expires. Until somebody has rebuilt it, every request misses and runs the same query. At 2,000 requests a second and a 500 ms query, that is about 1,000 identical queries. They slow the database, which makes the gap longer.',
        '**Request coalescing** fixes this inside one process: the first miss starts the load, and the others wait for the same promise. With 40 servers you get at most 40 queries at once instead of 1,000, which is often enough.',
        'To get down to one, let the cache decide who loads. The first to miss gets a short lock or **lease** on the key, and the others wait a moment or use the old value. Facebook reported on this for memcached: on a set of keys prone to stampedes, peak database queries fell from 17,000 a second to 1,300.',
        'Better still, refresh before the key expires, so that nobody misses. Store the value for longer than you call it fresh, and rebuild it in the background. Or let each request decide at random to refresh early, with a chance that grows as the end comes closer.',
        'Keys that were created together also expire together, for example after an import. Add a random amount to each TTL.',
      ],
      example: {
        title: 'A thousand callers, one query',
        lang: 'javascript',
        code: `const inFlight = new Map();

function coalesce(key, load) {
  const pending = inFlight.get(key);
  if (pending) return pending;
  const promise = load().finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
}

let queries = 0;
const loadHome = async () => {
  queries++;
  await new Promise((resolve) => setTimeout(resolve, 50));
  return 'home page';
};

await Promise.all(Array.from({ length: 1000 }, () => coalesce('home', loadHome)));
console.log(queries);`,
        note: 'Prints 1. The entry is removed when the load ends, also after an error, so a failure is not kept and the next caller tries again.',
      },
      trap: 'Taking a lock to rebuild a key and forgetting that the holder can die. Everyone then waits for a value that never comes. Give the lock an expiry, limit the wait, and serve the old value meanwhile.',
      checks: [
        {
          id: 'stampede-size',
          question:
            'A key is read 2,000 times a second and takes 500 ms to rebuild. What happens when it expires, and how do you prevent it?',
          answer:
            'About 1,000 requests miss before the first rebuild finishes, and each runs the same query. The database slows down and the number grows. Coalesce requests in each process, let one server hold a short lease on the key, and refresh popular keys in the background before they expire, so that readers never see the gap.',
          points: [
            'About 1,000 duplicate queries',
            'Slower queries make the gap longer',
            'Coalesce or lease',
            'Refresh before expiry, serve the old value',
          ],
        },
        {
          id: 'coalescing-scope',
          question:
            'You added request coalescing in the application, which runs on 40 servers. How many queries can one expiry still cause, and when do you go further?',
          answer:
            'Up to 40 at the same time, one per server, because the map of running loads lives in one process. That is usually fine. If the query is very expensive, use a lease in the shared cache so only one server loads, or refresh in the background. Both add moving parts, so I would check that 40 is a problem first.',
          points: [
            'Coalescing works per process',
            'At most one query per server',
            'A shared lease brings it to one',
            'Often not needed',
          ],
        },
      ],
    },
    {
      id: 'negative-caching',
      title: 'Caching "not found"',
      level: 'production',
      gist: 'If you cache only what exists, every request for something missing goes to the database.',
      body: [
        'Most code stores what it finds and forgets what it does not. A lookup for a user who does not exist then misses every time. A bot that tries random IDs, or a link to a deleted product, goes past the cache to the database on each request.',
        '**Negative caching** stores the absence too, with a marker that differs from "not in the cache". Keep its TTL short, seconds up to a minute, because the thing may be created at any moment. Delete the marker when you create it.',
        'Keep "it does not exist" apart from "I could not find out". A timeout or a 500 is not an answer. If you store it like one, a two-second problem in the database turns into minutes of wrong answers.',
        'Random IDs have another effect: each creates a new entry, so an attacker can fill the cache with nothing. Reject impossible IDs first and limit requests per client. A **Bloom filter** of all valid IDs also helps. It needs little memory and answers "certainly not" or "perhaps", and a "certainly not" needs no lookup.',
        'HTTP caches do the same. A 404 without caching headers may be stored, so choose its lifetime on purpose.',
      ],
      example: {
        title: 'Three outcomes, not two',
        lang: 'typescript',
        code: `const ABSENT = '__absent__';

async function getUser(id: string): Promise<User | null> {
  const cached = await redis.get(\`user:\${id}\`);
  if (cached === ABSENT) return null;
  if (cached !== null) return JSON.parse(cached);

  const user = await db.findUser(id); // throws if the database is down
  const value = user ? JSON.stringify(user) : ABSENT;
  await redis.set(\`user:\${id}\`, value, { EX: user ? 3600 : 30 });
  return user;
}`,
        note: 'A known user is kept for an hour and a missing one for 30 seconds. An error leaves the function before the cache write, so it is never stored.',
      },
      trap: 'Forgetting the marker when the thing is created. Somebody opens a profile link a moment before sign-up is finished, the absence is stored, and the new user sees "not found" until it expires.',
      checks: [
        {
          id: 'random-id-traffic',
          question:
            'Somebody requests random product IDs that do not exist, and your database is overloaded despite a good cache. Why, and what do you do?',
          answer:
            'Missing products are never stored, so each request misses and reaches the database. Cache the absence for a short time. Since random IDs rarely repeat, that is not enough here, so also reject malformed IDs, limit requests per client, and check a Bloom filter of valid IDs before looking anything up.',
          points: [
            'Absence is not cached by default',
            'Store a marker with a short TTL',
            'Random IDs do not repeat',
            'Validate, limit, or use a Bloom filter',
          ],
        },
        {
          id: 'cached-error',
          question:
            'The database failed for two seconds, and some pages show "not found" for five minutes. What did the code do?',
          answer:
            'It treated an error like an empty result and stored it with the normal lifetime. A failed query means "I do not know", not "it does not exist". Let errors pass without touching the cache, store only a confirmed absence, and give that a short TTL. Serving the old value during the failure would be better still.',
          points: [
            'An error is not an absence',
            'Do not store failures as results',
            'Short TTL for a real absence',
          ],
        },
      ],
    },
    {
      id: 'hot-keys',
      title: 'Hot keys and big keys',
      level: 'production',
      gist: 'A cache cluster spreads keys over nodes, not requests, so one very popular key can fill one node.',
      body: [
        'In a cache cluster each key lives on one node. Thousands of ordinary keys spread well. One key with 100,000 reads a second puts all of them on one node, while the others have nothing to do. More nodes do not help, because the key still lives on one.',
        'The best fix is to answer closer to the reader. If each application server keeps the value in its own memory for one second, 40 servers send about 40 reads a second instead of 100,000. The price is a value up to a second old, and servers that differ for a moment.',
        'If it has to stay in the shared cache, store copies under several keys, `home:0` to `home:9`, and read a random one. If they land on different nodes, each serves about a tenth. Every write now has to change ten keys. Reading from replicas of the node works in a similar way.',
        'A **big** key looks similar and is a different problem. A 5 MB value read 200 times a second is 1 GB a second from one node. Split it, or store only the part the page needs.',
        'The first sign is one node far busier than the rest. To find the key, count keys in the client, or run `redis-cli --hotkeys`, which works only with an LFU eviction policy.',
      ],
      trap: 'Making ten copies of every key to be safe. The same memory then holds a tenth of the distinct data, and the hit ratio falls foreverything. Copy only the few keys that need it.',
      checks: [
        {
          id: 'one-busy-node',
          question:
            'One Redis node is at 100% CPU and the others are at 10%. What is going on, and does adding nodes help?',
          answer:
            'Most likely one very popular key, or one very large one, lives there. Adding nodes does not help, because a key lives on one node. I find the key by counting in the client, then keep it in each server’s memory for a second, or store copies under several names. If it is a big value, I split it.',
          points: [
            'A key lives on a single node',
            'More nodes do not split it',
            'Local copies or several copies of the key',
            'Check for a big value too',
          ],
        },
        {
          id: 'local-copy-effect',
          question:
            'A key gets 100,000 reads a second from 40 servers. What does a one-second copy in each server’s memory change?',
          answer:
            'Each server asks the shared cache about once a second, so 100,000 reads become about 40. The price is that a change can take up to a second to appear, and during that second two servers can give different answers. For a home page that is fine. For an account balance it is not.',
          points: [
            'About one read per server per second',
            '100,000 becomes about 40',
            'Up to a second old',
            'Servers can disagree for a moment',
          ],
        },
      ],
    },
    {
      id: 'cache-database-races',
      title: 'Races between the cache and the database',
      level: 'production',
      gist: 'The two systems share no transaction, so some order of steps leaves an old value behind; make that rare and short.',
      body: [
        'Order comes first. If you delete the key **before** the database write, a reader can miss, load the old row and store it again, and then your write lands. So write, commit, and then delete.',
        'A narrow case remains. A reader misses and loads the old row. Before it stores the value, a writer commits and deletes the key. Then the reader stores the old value, which stays until its TTL ends. It takes a slow reader at a bad moment, so it shows up under heavy traffic, as "sometimes a change does not appear".',
        'There are three answers, from cheap to thorough. Keep a TTL, so the error ends by itself. Or store a version number with the value, let writers store the new version instead of deleting, and never replace a newer version with an older one. Or use a lease: a miss gives the reader a token, a delete cancels it, and the cache refuses a store with a canceled token.',
        'A crash between the commit and the delete also leaves the old value. If you send the deletes from the database’s change log, they follow every committed write, whoever made it.',
      ],
      example: {
        title: 'The old value comes back',
        lang: 'javascript',
        code: `const db = new Map([['price', 10]]);
const cache = new Map();
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function read() {
  if (cache.has('price')) return cache.get('price');
  const value = db.get('price');
  await pause(20); // a slow network before the cache write
  cache.set('price', value);
  return value;
}

async function write(value) {
  db.set('price', value);
  cache.delete('price');
}

const reader = read(); // misses and loads 10
await write(12); // updates the database and deletes the key
await reader; // now stores the old 10
console.log(db.get('price'), await read());`,
        note: 'Prints `12 10`. The writer did everything in the right order, and the cache still ends up with the old price. Without a TTL it would stay that way.',
      },
      trap: 'Deleting the key inside the transaction, before the commit. Another request misses, still sees the old row, and stores it again. Then the transaction commits, and nobody deletes the key a second time.',
      checks: [
        {
          id: 'delete-before-write',
          question:
            'What goes wrong if you delete the cache key first and then update the database?',
          answer:
            'Between the two steps a reader misses, loads the old row and puts it back into the cache. Then the update lands, and the cache keeps the old value until its TTL ends. On a busy key this happens often, because the gap is as long as the database write. Write and commit first, then delete.',
          points: [
            'A reader refills the cache with the old row',
            'The gap is as long as the write',
            'Commit first, then delete',
          ],
        },
        {
          id: 'stale-after-delete',
          question:
            'You commit and then delete the key, and once in a while the cache still holds the old value. Give the sequence and two ways to prevent it.',
          answer:
            'A reader missed and loaded the old row, the writer committed and deleted the key, and then the reader stored what it had. Prevent it with versions, so an older one never replaces a newer one, or with a lease that the delete cancels. A TTL does not prevent it but limits how long it lasts.',
          points: [
            'Read old, commit, delete, store old',
            'Compare versions when storing',
            'Leases canceled by the delete',
            'The TTL is the safety net',
          ],
        },
      ],
    },
    {
      id: 'measuring',
      title: 'Measuring a cache',
      level: 'production',
      gist: 'Measure per kind of key, read misses together with evictions and expiries, and check how often the cache is wrong.',
      body: [
        'One overall hit ratio hides more than it shows. Sessions at 99.9% can cover a search cache at 20% that costs more than it saves. For each kind of key, record hits, misses, the time to rebuild and the size.',
        'Read the counters together. Many misses with many **evictions** mean too little memory. Many misses with many **expiries** mean the TTL is short. Many misses with neither mean that the keys are new each time, because they are too specific or the data does not repeat.',
        'At a CDN, count bytes as well as requests. With 900 hits on 10 KB pages and 100 misses on 10 MB videos, 90% of the requests are hits, but less than 1% of the bytes.',
        'Then look at what you wanted: fewer database reads, faster pages, a smaller bill. And measure being wrong. Compare a small sample of cached values with the database in the background, and you know how often the cache is out of date.',
      ],
      table: {
        columns: ['What you see', 'Likely cause', 'First step'],
        rows: [
          [
            'Misses and many evictions',
            'Not enough memory, or large values',
            'Look at size per kind of key',
          ],
          ['Misses and many expiries', 'TTL too short', 'Ask how old the data may be'],
          [
            'Misses, few evictions or expiries',
            'Keys do not repeat',
            'Look at real keys for IDs and timestamps',
          ],
          [
            'Good hit ratio, slow pages',
            'Large values or many lookups per page',
            'Count lookups and bytes per request',
          ],
        ],
      },
      trap: 'Making the hit ratio itself the goal. You can raise it by doubling every TTL or by caching things that were already cheap. Neither helps a user, and the first shows more old data.',
      checks: [
        {
          id: 'diagnose-low-hit-ratio',
          question: 'A cache has a hit ratio of 40%. Which numbers do you look at to find out why?',
          answer:
            'I split it by kind of key, then compare misses with evictions and expiries. Many evictions: too little memory or values that are too big. Many expiries: the TTL is short. Neither: the keys do not repeat, often because they contain a timestamp or a user ID that is not needed. Each case has a different fix.',
          points: [
            'Break it down per kind of key',
            'Evictions point to memory',
            'Expiries point to the TTL',
            'Neither points to the keys themselves',
          ],
        },
        {
          id: 'request-vs-byte-hits',
          question:
            'The CDN reports a 90% hit ratio, but the bandwidth bill for your origin has not changed. How can that be?',
          answer:
            'The 90% counts requests. If the hits are small pages and the misses are large videos, most bytes still come from the origin. A hundred misses of 10 MB weigh far more than 900 hits of 10 KB. Look at the hit ratio by bytes, and make the large files cacheable.',
          points: [
            'Request ratio and byte ratio differ',
            'Large misses dominate the traffic',
            'Fix the large files first',
          ],
        },
      ],
    },
    {
      id: 'several-levels',
      title: 'Several levels, and what users notice',
      level: 'staff',
      gist: 'Each level adds its own delay, and people notice their own change vanishing or a value going back in time.',
      body: [
        'With a copy in each process (L1) and one in Redis (L2), lifetimes add up. An L1 copy that lives 10 seconds can be made from an L2 copy in the last second of its 60, so a reader can see data that is almost 70 seconds old.',
        'People do not notice every old value. They notice when a change of their own disappears. They also notice a value that goes **back in time**: with an L1 cache in each of 20 servers, one reload shows the new price and the next shows the old one.',
        'Fix each of them by itself. After somebody writes, skip the cache for that person for a short time, or return the new value with the response. Against going back in time, keep L1 lifetimes at a second or two, or send invalidation messages to all servers.',
        'Those messages can get lost. A server that was disconnected for five seconds does not know what it missed. Redis advises clients that keep local copies to empty them when the invalidation connection breaks, and to give every copy a maximum lifetime.',
        'Do not take decisions from a cache if they must be right: whether access was revoked, or how much money is left. Read those from the source at the moment you need them.',
      ],
      trap: 'Keeping permissions in process memory for ten minutes. A dismissed administrator still has access, on some servers and not on others, and nobody can reproduce it.',
      checks: [
        {
          id: 'flapping-price',
          question:
            'A user reloads a page several times, and the price switches between old and new. What is happening, and how do you fix it?',
          answer:
            'Each server has its own copy in memory, and they expire at different times, so the answer depends on which server handles the request. Shorten the local lifetime to a second or two, or send an invalidation to all servers when the price changes. Reading the shared cache for this value removes the problem at the cost of a network call.',
          points: [
            'Local copies expire independently',
            'Requests land on different servers',
            'Very short local TTL or broadcast invalidation',
            'Or skip the local level for this data',
          ],
        },
        {
          id: 'lost-invalidations',
          question:
            'Your servers keep local copies and learn about changes through Redis messages. One server loses its connection for ten seconds. What must it do?',
          answer:
            'Empty its local cache. It cannot know which messages it missed, so any copy may be old. It should also check the connection regularly, because a dead one can look silent. And each local copy needs a maximum lifetime, so that a missed message is a short problem and not a lasting one.',
          points: [
            'Missed messages are unknown, so flush',
            'Check that the connection is alive',
            'A maximum lifetime as a safety net',
          ],
        },
      ],
    },
    {
      id: 'when-not-to-cache',
      title: 'When not to cache, and when you cannot stop',
      level: 'staff',
      gist: 'A cache that rarely hits makes things slower, and one that always hits becomes capacity you cannot lose.',
      body: [
        'A cache is one more system to run, one more way to be wrong, and a hidden state that makes bugs hard to repeat. Look for the direct fix first: an index, a better query, fewer calls, a summary table. If the original is then fast enough, you are done.',
        'Some data does not suit it: data written as often as it is read, data that each person reads once, and data that must be exact when it is used. With few hits a cache is slower than none, because every miss pays for both. A 3 ms lookup in front of a 5 ms query needs a hit ratio above 60% to win at all, since 3 + 0.4 × 5 = 5.',
        'The opposite problem comes later. After a year at 95%, the database has only ever seen a twentieth of the reads. The cache is now **capacity**. If it is lost, 20,000 reads a second arrive where there used to be 1,000.',
        'Plan for that day. Know how much the database can take without the cache. After a restart, let traffic in gradually, limit how many loads run at once, turn the rest away and serve old copies where you can. Restart cache nodes one at a time. Then test it on purpose, at a quiet hour.',
      ],
      trap: 'Writing "if Redis is down, read from the database" and calling it a fallback. At a 95% hit ratio that sends twenty times the usual reads to the database. The fallback brings down the part that was still working.',
      checks: [
        {
          id: 'break-even-hit-ratio',
          question:
            'A cache lookup takes 3 ms and the query behind it 5 ms. From which hit ratio does the cache help latency?',
          answer:
            'Above 60%. Every read pays 3 ms, and misses pay 5 ms more, so the average is 3 plus the miss ratio times 5. That equals 5 ms at a miss ratio of 40%. Below that the cache makes reads slower on average. It could still be worth it to take load off the database.',
          points: [
            'Average is 3 + miss ratio × 5',
            'Break-even at 60% hits',
            'Every miss pays for both',
            'Reducing database load is a separate reason',
          ],
        },
        {
          id: 'cold-cache-at-peak',
          question:
            'The whole cache restarts empty at peak time. The hit ratio was 95%. What happens, and how do you survive it?',
          answer:
            'The database suddenly gets about twenty times its usual reads, slows down, and refilling takes even longer. Limit how many loads run at once, coalesce equal ones, turn away the rest or serve old copies, and raise traffic step by step. Before that day, know the database’s limit without the cache and restart nodes one at a time.',
          points: [
            'From 5% to 100% of reads, twenty times more',
            'Limit concurrent loads and shed the rest',
            'Warm up gradually',
            'Rolling restarts and a rehearsal',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Bugs that heal themselves are often cache bugs',
      detail:
        'When a report says "it was wrong, but now it is fine", ask how long it took. If it was about five minutes, look for a five-minute TTL. The length of the problem often names the layer.',
    },
    {
      title: 'Ask how wrong it may be before you ask how fast',
      detail:
        '"May this price be 30 seconds old?" gets a clear answer from a product owner. "What TTL do you want?" does not. That answer decides the layer, the lifetime and whether you need invalidation at all.',
    },
    {
      title: 'The key is where most of the design is',
      detail:
        'Too little in the key shows one person’s data to another, and too much means nothing is ever found twice. Write down what the response depends on, and make the key exactly that list.',
    },
  ],
};
