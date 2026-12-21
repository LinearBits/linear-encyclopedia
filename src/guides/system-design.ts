import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'system-design',
  reviewed: '2026-12',
  scope: 'Backend and product design interviews, for any stack or cloud',
  model:
    'A system design is a list of decisions, and each one gives something up: faster reads cost slower writes, and a second copy of the data costs work to keep the copies in step. The requirements say what you may give up, the numbers say where the load will hurt, and the diagram only records what you decided. Interviewers judge the reasoning that connects the three, so say it out loud.',
  concepts: [
    {
      id: 'scope-and-time',
      title: 'Scope and the 45 minutes',
      level: 'core',
      gist: 'Agree on what you are building, size it, draw the simplest thing that works, then spend most of the time on the one or two hard parts.',
      body: [
        'The prompt is vague on purpose. "Design a photo app" could be a week of work or ten years of it, and the first thing tested is whether you cut it down. Choose two or three **functional requirements**, which are things users can do, and say what you leave out. Then agree on the **non-functional** ones: how many users, how fast, how fresh, how available, and what must never be lost.',
        'A requirement is useful only if it can change the design. "It should be fast" cannot. "The feed loads in under 200 ms for 99% of requests" can, because it rules out building the feed from 500 queries. Turn each adjective into a number, and propose one yourself if the interviewer does not.',
        'Get a complete, plain design on the board before you go deep. A finished simple system can be improved for the rest of the hour, but a perfect queue with nothing around it cannot be judged. Then ask which part the interviewer wants to explore, or name the hardest part and go there.',
        'Check in after each step with one sentence, such as "I assume reads matter most, so I am optimizing for those." It takes five seconds and lets the interviewer correct you before you build on a wrong guess.',
      ],
      table: {
        columns: ['Minutes', 'What you do', 'What exists at the end'],
        rows: [
          [
            '0 to 5',
            'Requirements and scope',
            'Two or three features, a few numbers, a list of what is out',
          ],
          [
            '5 to 10',
            'Estimates',
            'Requests per second, storage, and the number that looks dangerous',
          ],
          [
            '10 to 20',
            'API, data model, simple design',
            'Every feature can be traced through the boxes',
          ],
          [
            '20 to 40',
            'Deep dives',
            'One or two hard parts, each with an alternative you rejected',
          ],
          ['40 to 45', 'Failures and next steps', 'What breaks first and how you would notice'],
        ],
      },
      trap: 'Drawing a load balancer, a cache and a queue in the first minute. No requirement asked for them yet, and each one invites a question you have no reason ready for.',
      checks: [
        {
          id: 'first-questions',
          question:
            'You are asked to design a photo-sharing app. What do you ask first, and how do you know whether a question is worth asking?',
          answer:
            'Which two or three features matter, how many people use it daily, whether it is mostly reads, how fresh the feed must be, and what must never be lost. A question is worth asking if different answers lead to different designs. If every answer gives the same boxes, I state an assumption and move on.',
          points: [
            'Cut the scope to two or three features',
            'Ask about scale, read and write mix, freshness and durability',
            'Ask only what can change the design',
            'State assumptions for the rest',
          ],
        },
        {
          id: 'vague-requirement',
          question:
            'The interviewer says the system should be "fast and highly available". What do you do with that?',
          answer:
            'I turn each word into a number and offer one if they have none: the feed loads in 200 ms for 99% of requests, and the service answers 99.9% of the time. Then I ask which wins when they conflict, for example a slightly old feed or an error page. Now the requirement can rule designs out.',
          points: [
            'Replace adjectives with measurable targets',
            'Propose numbers instead of waiting for them',
            'Ask which one wins when they conflict',
          ],
        },
      ],
    },
    {
      id: 'estimates',
      title: 'Back-of-the-envelope estimates',
      level: 'core',
      gist: 'An estimate is worth doing when its size decides something, such as whether you need one database or forty.',
      body: [
        'Work from people to requests to bytes. Daily active users times actions per user, divided by the 86,400 seconds in a day, gives the average rate. Round 86,400 to 100,000 and the division becomes moving a decimal point. The result is about 14% too low, which does not matter here.',
        'Traffic is not flat, so multiply the average by a **peak factor**. Pick a number such as three, and say that it is an assumption a real traffic graph would replace.',
        'Storage is items per day, times size, times days kept, times copies. Count large files and small rows separately, because they go to different places. In the example below the photos reach 730 TB a year before replication, while the rows that describe them reach 183 GB.',
        'End every estimate with a conclusion: "about 2,300 reads a second on average, perhaps 7,000 at peak, and 12 writes, so this is a read problem and one primary database can take the writes." A number with no "so" after it was not worth the minute.',
      ],
      example: {
        title: 'Sizing a photo app',
        lang: 'python',
        code: `DAY = 86_400                       # seconds; 100_000 is close enough by hand
users = 10_000_000                 # active each day
feed_loads = users * 20            # each person opens the feed 20 times
uploads = users // 10              # one person in ten posts a photo

print("reads/s ", round(feed_loads / DAY))
print("writes/s", round(uploads / DAY, 1))
print("ratio   ", feed_loads // uploads, "to 1")
print("photos  ", uploads * 2 / 1e6, "TB per day at 2 MB each")
print("metadata", uploads * 500 * 365 / 1e9, "GB per year at 500 bytes")`,
        note: 'Prints 2315 reads/s, 11.6 writes/s, 200 to 1, 2.0 TB a day and 182.5 GB a year. Three conclusions follow: optimize reads, keep the photos in object storage, and do not split the metadata over machines yet.',
      },
      trap: 'Spending ten minutes on exact arithmetic. The answer only has to separate "one machine", "several" and "hundreds". Round hard, say your assumptions, and stop when the decision is clear.',
      checks: [
        {
          id: 'chat-estimate',
          question:
            'A chat app has 50 million daily users who each send 40 messages of about 200 bytes. Estimate the write rate and one year of storage.',
          answer:
            '50 million times 40 is 2 billion messages a day. Divided by 86,400 that is about 23,000 writes a second on average, so roughly 70,000 at a peak factor of three. At 200 bytes each it is 400 GB a day, or 146 TB a year before copies and indexes. One machine will not hold that, so I plan partitions from the start.',
          points: [
            '2 billion messages a day',
            'About 23,000 writes per second on average, more at peak',
            '400 GB a day, about 146 TB a year',
            'Conclusion: partition the message store',
          ],
        },
        {
          id: 'estimate-purpose',
          question: 'When is an estimate a waste of interview time?',
          answer:
            'When no possible result would change the design. I calculate to decide something: whether one database can take the writes, whether files need object storage, whether a feed can be built on demand. If I cannot finish the sentence "so I will", I skip the number.',
          points: [
            'An estimate should decide something',
            'Round hard and state assumptions',
            'Finish with a conclusion',
          ],
        },
      ],
    },
    {
      id: 'api-and-data-model',
      title: 'API and data model first',
      level: 'core',
      gist: 'Write down the calls and the stored rows before the boxes, because they decide what each box has to do.',
      body: [
        'The API connects the requirements to the design. Four or five lines are enough: `POST /posts`, `GET /feed?cursor=...`, `PUT /users/{id}/follow`. Each feature you agreed on needs a call, and each call shows its inputs, the size of its result and whether it changes anything.',
        'Then list the entities and, more important, the **access patterns**: which lookups happen, by which key, in which order and how often. "The latest 20 posts of one author, newest first" tells you the key and the sort order. "A posts table" does not.',
        'Every list needs pages. With an **offset**, the database walks past all the rows it skips, so page 5,000 is slow, and a post added while the user scrolls shifts the pages and shows an item twice. A **cursor** carries the sort values of the last row, so the next page starts from that point in the index and new rows at the top do not disturb it. The cost is that nobody can jump straight to page 37.',
        'For any call that creates something or moves money, let the client send a unique key, so that a retry cannot do it twice. The distributed systems guide explains how that works.',
      ],
      example: {
        title: 'A page of posts by cursor',
        lang: 'sql',
        code: `CREATE INDEX posts_by_author ON posts (author_id, created_at DESC, id DESC);

-- GET /users/7/posts?limit=20&cursor=(2026-12-01T10:00:00Z, 981)
SELECT id, created_at, caption
FROM posts
WHERE author_id = 7
  AND (created_at, id) < ('2026-12-01T10:00:00Z', 981)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
        note: 'The ID breaks ties between posts made at the same moment. Without it, posts that share a timestamp can be skipped at a page boundary.',
      },
      trap: 'Designing tables from the nouns in the prompt and finding out in the last ten minutes that the main query needs data from every partition. Write the queries first, then the tables that answer them.',
      checks: [
        {
          id: 'offset-vs-cursor',
          question: 'How would you paginate an endless feed, and what is wrong with page numbers?',
          answer:
            'With a cursor that holds the sort values of the last item, so the database continues from that place in the index. With an offset it has to walk past every skipped row, which gets slower with depth, and new posts shift the pages so items repeat. The cost of a cursor is that users cannot jump to an arbitrary page.',
          points: [
            'Cursor holds the last row’s sort key plus a unique tiebreaker',
            'Offset cost grows with depth',
            'Inserts shift offset pages',
            'No jumping to a page number',
          ],
        },
        {
          id: 'api-before-boxes',
          question: 'Why write the API and the access patterns before drawing components?',
          answer:
            'They turn the requirements into something the design has to satisfy. Each call shows what is read or written, by which key and how much comes back. That picks the partition key, the indexes and the store. If I draw boxes first, I may pick a database that cannot answer the main query.',
          points: [
            'Every feature maps to a call',
            'Access patterns decide keys, indexes and storage',
            'Boxes drawn first are guesses',
          ],
        },
      ],
    },
    {
      id: 'stateless-services',
      title: 'Stateless services and scaling out',
      level: 'core',
      gist: 'If any copy of a server can answer any request, you scale by starting more copies and survive losing one.',
      body: [
        'A server is **stateless** when everything it needs is in the request or in a shared store. Adding capacity then means starting more copies, and losing a copy loses only the requests it was handling.',
        'State does not disappear, it moves. Sessions go to a shared store or into a signed token. Uploaded files go to object storage, best sent straight from the client with a short-lived signed URL, so your servers never carry the bytes. What is left in the database is the hard part, and most of the interview is about it.',
        'A signed token saves a lookup on every request but stays valid until it expires, so signing someone out everywhere needs short lifetimes or a list of revoked tokens. A session store can forget a user at once, and it has to be up for anyone to be signed in.',
        'Some servers cannot be stateless. A chat gateway holds open connections. Keep its state small and easy to rebuild: a shared registry says which gateway holds which user, messages are stored before they are delivered, and clients reconnect after a random delay and ask for what they missed.',
        'A bigger machine is also an answer. **Scaling up** needs no new code and keeps transactions simple, until you reach the largest machine on offer or have to survive its failure.',
      ],
      trap: 'Using sticky sessions to keep state inside a server. Users are tied to one copy, so a deploy or a crash signs them out, and a busy server cannot hand its users to a new one.',
      checks: [
        {
          id: 'token-vs-session',
          question: 'Signed tokens or a session store: how do you choose?',
          answer:
            'A signed token needs no lookup and works on any server, but it stays valid until it expires, so revoking it needs short lifetimes or a revocation list. A session store costs a lookup per request and must be up, but can sign a user out at once. I choose the store when immediate revocation matters.',
          points: [
            'Token: no lookup, hard to revoke',
            'Store: a lookup and a dependency, revocable at once',
            'Short token lifetimes are the usual middle way',
          ],
        },
        {
          id: 'websocket-scaling',
          question:
            'A chat server holds thousands of open WebSockets, so it is not stateless. How do you scale and deploy it?',
          answer:
            'Keep the state small and rebuildable. A shared registry maps each user to a gateway, so any service can route a message. Messages are stored before delivery. On a deploy, the gateway drains its connections, and clients reconnect elsewhere after a random delay and fetch what they missed since their last message.',
          points: [
            'A shared registry of user to gateway',
            'Store first, then deliver',
            'Reconnect with random delay',
            'Catch up from the last message seen',
          ],
        },
      ],
    },
    {
      id: 'load-balancing',
      title: 'Load balancing and health checks',
      level: 'core',
      gist: 'A load balancer spreads requests over healthy servers, and how it judges load and health decides what happens when one server misbehaves.',
      body: [
        'A **layer 4** balancer forwards connections without reading them, so it is cheap and works for any protocol. A **layer 7** balancer reads the HTTP request, so it can route by path, end TLS, retry and spread single requests. The difference shows with long-lived connections. HTTP/2 and gRPC send many requests over one connection, and a layer 4 balancer keeps all of them on one server.',
        'Round robin assumes that requests cost about the same. **Least connections** adapts when they do not: a slow server keeps its connections open longer and gets fewer new ones. When several balancers do not share their counts, a cheap method is to pick two servers at random and use the less loaded one.',
        'Health checks come in two depths. A shallow one asks whether the process answers. A deep one also tests the database, so a short database problem makes every server fail its check at once and leaves the balancer with nobody. Remove a server for its own faults, and report shared faults through monitoring.',
        'The balancer can fail too, so run more than one, behind a shared address or DNS.',
      ],
      example: {
        title: 'Random choice against two choices',
        lang: 'python',
        code: `import random

def busiest(pick, servers=100, requests=1000):
    load = [0] * servers
    for _ in range(requests):
        load[pick(load)] += 1
    return max(load)

def one(load):
    return random.randrange(len(load))

def two(load):
    a, b = random.sample(range(len(load)), 2)
    return a if load[a] <= load[b] else b

random.seed(1)
for name, pick in [("random", one), ("two choices", two)]:
    runs = [busiest(pick) for _ in range(200)]
    print(f"{name}: busiest server gets {sum(runs) / len(runs):.1f}")`,
        note: 'A perfect split gives each server 10. With random choice the busiest one gets 18.9 on average, and looking at just two servers brings it down to 11.9.',
      },
      trap: 'Adding a database query to the health check so that it is "more accurate". The first slow minute in the database now takes every server out of rotation, and a partial problem becomes a full outage.',
      checks: [
        {
          id: 'fast-failing-server',
          question:
            'One server starts returning errors in 2 ms. Why can a least-connections balancer make this worse, and what do you add?',
          answer:
            'The broken server finishes each request at once, so it always has the fewest open connections and attracts most of the traffic. One bad server then fails a large share of all requests. Count errors as well as connections, and take a server out when its error rate stands out from the others.',
          points: [
            'Failing fast looks like being idle',
            'It attracts traffic instead of losing it',
            'Eject servers by error rate',
          ],
        },
        {
          id: 'grpc-uneven-load',
          question:
            'You add servers behind a layer 4 balancer, but the old gRPC servers stay busy and the new ones idle. Why?',
          answer:
            'gRPC sends many requests over one long-lived HTTP/2 connection, and a layer 4 balancer only places connections. The existing connections stay where they are. Use a layer 7 balancer or client-side balancing, which spread single requests, or close connections from time to time so that they are placed again.',
          points: [
            'One connection carries many requests',
            'Layer 4 balances connections, not requests',
            'Use layer 7 or client-side balancing',
            'Limiting connection age also helps',
          ],
        },
      ],
    },
    {
      id: 'choosing-storage',
      title: 'Choosing storage by access pattern',
      level: 'core',
      gist: 'List the questions the data must answer, then pick the simplest store that answers them at your scale.',
      body: [
        'Start from the queries, not from a product name. Is a row found by key, by range, by text, by location or through a join? How much is read and written? What has to change together?',
        'A relational database is a good default. It has transactions, constraints and queries you did not plan for, and one primary with replicas is enough for many real products. Leave it for a reason you can state, such as more writes than one primary can take or more data than one machine can hold.',
        'Key-value and wide-column stores spread over many machines because every access names a partition key. In return you give up joins and flexible queries. You design tables from the list of queries and often store the same data twice.',
        'One product often needs several stores. Keep one **source of truth** for each fact. The search index, the cache and the warehouse are copies, fed from the change stream of the source, always a little behind, and possible to rebuild from it.',
      ],
      table: {
        columns: ['What you need', 'Good fit', 'What you give up'],
        rows: [
          [
            'Transactions over several rows, queries that change',
            'Relational database',
            'Easy write scaling past one primary',
          ],
          [
            'Lookups by one key at a very high rate',
            'Key-value store',
            'Joins and unplanned queries',
          ],
          [
            'Many appended rows, read by key and time range',
            'Wide-column store',
            'Flexible filters; you model per query',
          ],
          [
            'Full-text search and ranking',
            'Search index',
            'Being the source of truth; it lags behind',
          ],
          ['Images, video, backups', 'Object storage', 'Editing a file in place'],
          ['Sums over billions of rows', 'Columnar warehouse', 'Fast updates of single rows'],
        ],
      },
      trap: 'Choosing a key-value store "because it scales" and later needing a lookup by a second attribute. Without the partition key the query goes to every machine, or you maintain a second copy of the table sorted another way.',
      checks: [
        {
          id: 'justify-database',
          question:
            'You put a relational database in your design. The interviewer asks, "Will that scale?" What is a good answer?',
          answer:
            'Compare it with the estimate. If peak writes fit one primary and reads can go to replicas, it is enough, and I keep transactions and flexible queries. Then I say what would change my mind: writes beyond one primary or data beyond one machine. At that point I would partition by the key most queries already use.',
          points: [
            'Answer with the estimated load, not with a brand',
            'Name what you keep: transactions, constraints, queries',
            'State the limit at which it stops working',
            'State the next step',
          ],
        },
        {
          id: 'search-index-disagrees',
          question:
            'Products live in a relational database and in a search index. Which one is right when they disagree, and how do you keep them close?',
          answer:
            'The database is the source of truth and the index is a copy. Feed the index from the database’s change stream, expect it to lag, and be able to rebuild it from scratch. Use it to find products, and read the price and stock from the database before the user commits to buying.',
          points: [
            'One source of truth per fact',
            'Update the copy from a change stream',
            'It must be rebuildable',
            'Read the source when it matters',
          ],
        },
      ],
    },
    {
      id: 'partitioning',
      title: 'Partitioning and hot keys',
      level: 'production',
      gist: 'Partitioning gives each machine a part of the data, and the key you split by decides which queries stay cheap.',
      body: [
        '**Partitioning**, also called sharding, splits one dataset over machines. You need it when the writes or the size no longer fit one machine. Replicas do not solve that, because every replica has to apply every write.',
        'The **partition key** decides everything after it. A good key has many values, spreads load evenly and appears in your most common query, so that one request goes to one partition. A query without the key asks every partition and is as slow as the slowest one.',
        'Splitting by range keeps neighbors together, so time ranges are cheap, but if the key is a timestamp then all new rows go to the last partition. Splitting by hash spreads the writes and loses range scans. A compound key gives you both: hash the conversation ID, and sort its messages by time inside the partition.',
        'Evenly spread keys are not evenly spread load. One celebrity, one viral post or one huge customer is a **hot key**, and adding machines does not split it. Split it yourself: for a counter, add to one of N slots chosen at random and sum them on read. Give a huge customer a partition of its own.',
        'Transactions and unique constraints across partitions get hard, and so does changing the key later. Put partitioning off while a bigger machine, read replicas or archiving old rows still work.',
      ],
      example: {
        title: 'A like counter in 16 slots',
        lang: 'sql',
        code: `CREATE TABLE like_counts (
  post_id bigint,
  slot    smallint,                      -- 0 to 15
  likes   bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (post_id, slot)
);

-- Write: the application picks a slot at random, here 11.
INSERT INTO like_counts VALUES (981, 11, 1)
ON CONFLICT (post_id, slot) DO UPDATE SET likes = like_counts.likes + 1;

-- Read
SELECT sum(likes) FROM like_counts WHERE post_id = 981;`,
        note: 'Writers now queue for one of 16 row locks instead of all for the same one. Reads pay for it by adding up 16 rows. In a partitioned store, make the slot part of the partition key so that the rows land on different machines.',
      },
      trap: 'Partitioning events by date. The queries look tidy, and every write of the day goes to one partition while the others do nothing.',
      checks: [
        {
          id: 'chat-partition-key',
          question:
            'You store chat messages for millions of conversations. Do you partition by sender, by time or by conversation?',
          answer:
            'By conversation, with messages sorted by time inside it. The main query is "the latest messages of this conversation", and that then reads one partition. By sender, one conversation is spread over several partitions. By time, all current writes hit the same one. Very large channels can add a time bucket to the key.',
          points: [
            'The key should appear in the main query',
            'Conversation ID plus time order',
            'Time alone sends all writes to one partition',
            'Bucket very large conversations',
          ],
        },
        {
          id: 'hot-key-writes',
          question:
            'A post goes viral and its like counter becomes the slowest row in the database. More machines did not help. What do you do?',
          answer:
            'All writes go to one key, so more machines leave it where it is. Split the key: store the count in several slots, add each like to a random slot and sum them when reading. Or collect likes in a queue and apply them in batches, if the count may lag a little.',
          points: [
            'A hot key lives on one machine',
            'Split it into random slots and sum on read',
            'Batching writes also works if lag is acceptable',
            'Reads become a little more expensive',
          ],
        },
      ],
    },
    {
      id: 'async-work',
      title: 'Queues and slow work',
      level: 'production',
      gist: 'Accept slow work, store it and answer at once, and remember that a queue delays overload but does not remove it.',
      body: [
        'If the user does not need the result in order to continue, store the job and answer. An upload returns `202 Accepted` with a job ID, and a worker encodes the video. The page polls the job or gets a push. The request stays fast, a burst waits in the queue instead of breaking the workers, and a failed job can run again.',
        'A **work queue** gives each message to one worker and deletes it once the worker confirms. A **log** such as Kafka keeps messages for a set time, and each group of consumers remembers its own position. Use a queue for jobs. Use a log when several systems need the same events, or when you want to read old events again.',
        'If work arrives faster than it is done, the backlog only grows. Watch the **age of the oldest message**, because that is the delay users feel, and add workers based on it.',
        'Do the recovery arithmetic in the interview. The time to empty a backlog is its size divided by the spare capacity, and spare capacity is the processing rate minus the arrival rate.',
        'Most queues can deliver a message more than once, so a worker has to cope with repeats. After a few failed attempts, move a message to a **dead-letter queue** so that it does not hold up the rest, and alert on that queue.',
      ],
      trap: 'Putting a queue in front of something the user is waiting for. The work takes as long as before, the request now also waits in line, and there is no simple way to return an error.',
      checks: [
        {
          id: 'drain-backlog',
          question:
            'Workers process 500 jobs a second and 400 arrive. Processing stops for 30 minutes. How long after the restart until the queue is empty?',
          answer:
            'Two hours. In 1,800 seconds, 400 a second build up to 720,000 jobs. After the restart the spare capacity is 500 minus 400, so 100 a second, and 720,000 divided by 100 is 7,200 seconds. Dividing by 500 gives 24 minutes, which is wrong because new jobs keep arriving.',
          points: [
            'Backlog is 720,000 jobs',
            'Spare capacity is 100 a second, not 500',
            '7,200 seconds, or two hours',
            'Extra workers shorten it a lot',
          ],
        },
        {
          id: 'queue-vs-log',
          question:
            'Would you use a work queue or a log such as Kafka for sending emails, and for "order placed" events?',
          answer:
            'A work queue for emails: each job goes to one worker and disappears when it is done. A log for order events, because billing, search and analytics each read them at their own position, and a new system can start from old events. The log keeps the data, so it does not track single messages the way a queue does.',
          points: [
            'Queue: one worker per message, deleted on confirmation',
            'Log: kept for a time, each group has its own position',
            'Several readers or replay point to a log',
          ],
        },
      ],
    },
    {
      id: 'fan-out',
      title: 'Read-heavy, write-heavy and fan-out',
      level: 'production',
      gist: 'Somebody has to do the work of combining data, either the writer in advance or the reader on demand.',
      body: [
        'Which one should do it follows from the ratio of reads to writes. A home feed is the standard example, because both answers are reasonable and neither is enough alone.',
        '**Fan-out on read** stores each post once. Opening the feed fetches the recent posts of everyone you follow and merges them. Posting is cheap and visible at once, but each feed load turns into hundreds of lookups.',
        '**Fan-out on write** keeps a ready-made list forevery user. Publishing adds the post’s ID to the list of each follower, so opening the feed reads one list. The cost of a post is multiplied by the number of followers.',
        'Put numbers on it. One million posts a day with 200 followers each make 200 million inserts, about 2,300 a second, which is manageable. One account with 30 million followers makes 30 million inserts from a single post, and at 100,000 a second that takes five minutes, with everyone else’s posts waiting behind it.',
        'So the usual design is mixed. Push the posts of ordinary accounts, pull the posts of the few very large ones when the feed is opened, and merge. Skip the lists of people who have not opened the app for weeks, and rebuild them when they return.',
      ],
      table: {
        columns: ['', 'Fan-out on write', 'Fan-out on read'],
        rows: [
          ['Cost of posting', 'One insert per follower', 'One insert'],
          ['Cost of opening the feed', 'One list', 'One lookup per followed account'],
          ['Delay before followers see a post', 'Until the inserts are done', 'None'],
          [
            'Suits',
            'Many reads per post, ordinary follower counts',
            'Huge accounts and inactive readers',
          ],
        ],
      },
      trap: 'Copying whole posts into each feed list. An edit or a delete then has to find millions of copies. Store post IDs, and load the posts when the feed is read.',
      checks: [
        {
          id: 'fan-out-choice',
          question:
            'A feed is read 200 times forevery post. Do you build it when someone posts or when someone reads?',
          answer:
            'When someone posts. Reads are far more frequent, so I do the work once and make each read a single list lookup. The cost is one insert per follower and a short delay before everyone sees the post. For readers who rarely open the app I would build the list on demand instead.',
          points: [
            'Reads dominate, so prepare on write',
            'Reading becomes one lookup',
            'Cost: inserts per follower, and delay',
            'Do not prepare feeds nobody opens',
          ],
        },
        {
          id: 'celebrity-post',
          question:
            'An account with 30 million followers posts. What happens to a system that fans out on write, and how do you change it?',
          answer:
            'One post becomes 30 million inserts. At 100,000 a second that is five minutes, and posts by other people wait behind it. I treat very large accounts differently: store their posts once, fetch them when a feed is opened and merge them with the ready-made list. Few accounts are that big, so the extra reads stay small.',
          points: [
            '30 million inserts, about five minutes at 100,000 a second',
            'Other posts are delayed',
            'Pull large accounts at read time and merge',
          ],
        },
      ],
    },
    {
      id: 'redundancy',
      title: 'Availability and redundancy',
      level: 'production',
      gist: 'Parts that a request needs one after another multiply their failures, and only independent copies divide them.',
      body: [
        'If a request needs five services and each works 99.9% of the time, at best 99.5% of requests succeed, because 0.999 to the fifth power is 0.995. Copies that can replace each other work the other way: two independent copies at 99% are both down only 0.01% of the time.',
        'The word "independent" does the work in that sentence. Two copies in one data center, on one software version, with one bad setting pushed to both, fail together. Spread copies over zones, and roll changes out in stages, because a bad change can reach every copy and a broken disk cannot.',
        'Spare capacity has to exist before the failure. If you run in three zones and promise to survive losing one, two zones must carry the full peak. Each zone may then use at most two thirds of its capacity, and you pay for 150% of the peak.',
        'Compute is easy to duplicate and data is not. Ask two questions about each store. How much recent data may be lost when the primary dies? That is the **recovery point**. How long may it take to be back? That is the **recovery time**. Asynchronous copies risk the last moments of writes, and synchronous copies make every write wait.',
        'A replica is not a backup, because it repeats your mistaken `DELETE` within a moment. Keep backups that go back in time, and restore one regularly to prove that you can.',
      ],
      trap: 'Calling a system redundant because there are two of everything, without ever having switched over. The first real failover then finds the missing permission, the old password and the script nobody has run.',
      checks: [
        {
          id: 'series-availability',
          question:
            'A checkout calls five services in turn, each available 99.9% of the time. What is the best the checkout can offer, and how do you improve it?',
          answer:
            'About 99.5%, since 0.999 to the fifth power is 0.995. The best improvement is to need fewer of them: make email and recommendations asynchronous or optional, so their failure does not fail the checkout. For the ones it really needs, run independent copies and fail over between them.',
          points: [
            'Availabilities in series multiply, about 99.5%',
            'Remove hard dependencies first',
            'Add independent copies of what remains',
          ],
        },
        {
          id: 'zone-capacity',
          question:
            'You run in three zones and want to survive the loss of one at peak. How much capacity does each zone need?',
          answer:
            'Half of the peak each, so 150% in total. When one zone is gone, the other two carry everything. In normal operation each zone is then at most two thirds busy. Counting on new machines at that moment is risky, because everyone else in the failed zone asks for them too.',
          points: [
            'Two zones must carry the full peak',
            '50% of peak per zone, 150% in total',
            'At most two thirds busy in normal operation',
            'Do not depend on scaling up during the outage',
          ],
        },
      ],
    },
    {
      id: 'slos-and-degradation',
      title: 'SLOs and graceful degradation',
      level: 'production',
      gist: 'Decide how much failure is acceptable, measure it as users feel it, and plan what to switch off first.',
      body: [
        'An **SLI** is something you measure, such as the share of requests answered correctly within 300 ms. An **SLO** is the target for it. An **SLA** is a promise to customers with consequences for missing it, so it is usually set looser than the SLO.',
        'A target implies an allowance. Over 30 days, 99.9% leaves 43.2 minutes of failure and 99.99% leaves 4.3. This **error budget** settles arguments: while some is left you ship, and when it is spent the effort goes into reliability. In 4.3 minutes a person can hardly wake up and sign in, so 99.99% needs recovery without people.',
        'Measure latency in percentiles, because an average hides the slow requests and slow requests add up. If a page calls 100 servers and each is slow 1% of the time, 63% of pages contain at least one slow call.',
        'Decide in advance what to give up under stress. Rank the features: checkout stays, recommendations go, search uses a simpler ranking. Give each optional call a short timeout, a fallback such as an empty or saved result, and a switch that turns it off.',
        'Use the reduced mode regularly, for example in planned tests. Code that runs only during incidents often turns out to be broken in the incident.',
      ],
      trap: 'Promising 99.99% because it sounds professional. It allows ten times less failure than 99.9%, rules out most manual recovery, and cannot be met by a service that depends on something with a lower target.',
      checks: [
        {
          id: 'error-budget',
          question:
            'Your SLO is 99.9% over 30 days. How much failure is that, and what changes once it is used up?',
          answer:
            '43.2 minutes of full outage, or the same amount spread out as a share of failed requests. While budget is left, the team ships and takes risks. When it is gone, risky releases stop and the work goes into reliability until the service is back within target. It turns an opinion about risk into a number both sides agreed on.',
          points: [
            '43.2 minutes in 30 days',
            'Budget left means you can take risks',
            'Budget spent means reliability work first',
            'Agreed in advance by product and engineering',
          ],
        },
        {
          id: 'overload-what-to-drop',
          question:
            'Traffic is three times the forecast and you cannot add capacity for an hour. What do you do?',
          answer:
            'Give up features in the order we agreed beforehand. Switch off recommendations and other optional calls, serve saved or simpler results, pause background jobs, and turn away extra low-value traffic quickly. That keeps capacity for the main task, such as checkout. It works only if the switches exist and have been used before.',
          points: [
            'Protect the core user task',
            'Turn off optional work first',
            'Serve simpler or saved results',
            'Switches must exist and be tested',
          ],
        },
      ],
    },
    {
      id: 'consistency-per-feature',
      title: 'Consistency, feature by feature',
      level: 'staff',
      gist: 'Ask what a stale read or a conflicting write costs for each piece of data, and pay for strong consistency only where the answer hurts.',
      body: [
        '"Should it be strongly consistent?" is the wrong question for a whole product. Ask it for each piece of data: what does the user or the business lose if someone reads a value that is a few seconds old, or if two people write at once?',
        'Often the answer is nothing much. Like counts and follower lists can lag. Money, seats and permissions cannot, because a decision based on an old value is expensive or unsafe to undo.',
        'Check when you commit, not when you display. A product page may show the stock from a copy. The purchase has to change the real row under a condition, so the last item is sold once, whatever the page said.',
        'Sometimes the business prefers to accept a conflict and repair it. Overbooked flights and back-orders are examples: taking every order and sometimes apologizing can earn more than refusing whenever you are unsure. That is a product decision, so ask.',
        'What people notice most is their own change disappearing. Reading from the primary for a short time after a person writes removes most of these complaints at little cost.',
      ],
      example: {
        title: 'Selling the last item once',
        lang: 'sql',
        code: `UPDATE items
SET stock = stock - 1
WHERE id = 42 AND stock > 0;

-- 1 row changed: this buyer has it.
-- 0 rows changed: sold out.`,
        note: 'The database locks the row for the update, so two buyers go one after the other and only one of them changes a row. Reading the stock in one statement and writing it in another would let both succeed.',
      },
      table: {
        columns: ['Data in a marketplace', 'How old may it be?', 'Why'],
        rows: [
          ['Product description', 'Minutes', 'Nothing is lost if an old text is shown'],
          ['Stock on the product page', 'Seconds', 'It is checked again at purchase'],
          ['Stock at purchase', 'Not at all', 'Selling an item twice costs money'],
          ['Ratings', 'Minutes', 'Nobody depends on the latest one'],
          ['Revoked access', 'Not at all', 'A late check is a security hole'],
        ],
      },
      trap: 'Asking for strong consistency everywhere "to be safe". Every write then waits for coordination, the system refuses work when a part of it is unreachable, and the like counter gets the guarantees of a bank transfer.',
      checks: [
        {
          id: 'marketplace-consistency',
          question:
            'Which parts of an online marketplace need strong consistency, and which can lag?',
          answer:
            'Payment, the stock decrement at purchase and access rights need the current value, because a mistake there is costly or unsafe. Descriptions, ratings, search results and the stock shown on the page can lag by seconds or minutes, since the purchase checks the real stock again. I decide by what a stale value costs.',
          points: [
            'Decide per piece of data by the cost of being wrong',
            'Strong: payment, reservation, permissions',
            'Lagging: search, ratings, displayed stock',
            'Check again when committing',
          ],
        },
        {
          id: 'last-item',
          question:
            'Two people press "Buy" on the last item at the same moment. How do you make sure only one gets it?',
          answer:
            'Let one statement check and change the row: decrease the stock where the ID matches and the stock is above zero, then look at the number of changed rows. One buyer changes a row and the other changes none and sees "sold out". Reading first and writing later leaves a gap in which both see one item.',
          points: [
            'Check and change in one conditional update',
            'The affected row count decides',
            'Read-then-write has a gap',
          ],
        },
      ],
    },
    {
      id: 'evolving-a-live-system',
      title: 'Changing a live system',
      level: 'staff',
      gist: 'Run old and new side by side, make every step reversible, and remove the old part only when nothing uses it.',
      body: [
        'Many interviews end with "now it has to change while people use it". The principle is the same at every size: small steps, old and new together, and a way back from each one.',
        'For a schema this is called **expand and contract**. Add the new column, write to both, fill the old rows in small batches, switch the reads, and drop the old column in a later release. During a deploy two versions of the code run at once, so every step has to work with the version before it.',
        'For a whole database, load a snapshot into the new one and then apply the stream of changes. Compare answers from both in the background until they agree. Move the reads for 1% of users, then more, then move the writes. After that, copy changes back to the old one until you are sure you will not return.',
        'Writing to both databases from application code looks simpler, and the two drift apart, because sooner or later one of the two writes fails. Let one be the source and feed the other from its change log.',
        'To replace a large service, put a router in front of it and move one endpoint at a time.',
      ],
      example: {
        title: 'Renaming a column in five releases',
        lang: 'sql',
        code: `-- Release 1, expand: old code ignores the new column.
ALTER TABLE users ADD COLUMN full_name text;

-- Release 2: code writes both columns and reads the old one.
-- Backfill in batches until no rows change.
UPDATE users SET full_name = name
WHERE id IN (
  SELECT id FROM users
  WHERE full_name IS NULL AND name IS NOT NULL
  LIMIT 1000
);

-- Release 3: code reads full_name and still writes both.
-- Release 4: code stops using name.
-- Release 5, contract:
ALTER TABLE users DROP COLUMN name;`,
        note: 'You can go back from any release until the last one. In PostgreSQL adding a column without a default is quick even on a large table, but it needs an exclusive lock for a moment, so set a short `lock_timeout`.',
      },
      trap: 'Renaming or dropping a column in the same release as the code that needs it. For some minutes old and new servers run together, and one of the two versions fails on every query.',
      checks: [
        {
          id: 'rename-column',
          question: 'How do you rename a column in a busy table without downtime?',
          answer:
            'Never in one step, because old and new code run together during a deploy. Add the new column, write both, backfill the old rows in small batches, switch the reads, stop writing the old column, and drop it in a later release. Each step works with the previous version of the code, so I can go back.',
          points: [
            'Expand, then contract',
            'Write both, backfill in batches, switch reads',
            'Two versions of the code run at once',
            'Drop only in a later release',
          ],
        },
        {
          id: 'move-database',
          question:
            'You have to move a large table to a different database while it is in use. What is your plan?',
          answer:
            'Copy a snapshot, then apply the change stream so the new store stays current. Compare results from both in the background. Move reads for a small share of users and grow it, then move writes. Keep copying changes back to the old store until I trust the new one. I avoid writing to both from the application, because they drift apart.',
          points: [
            'Snapshot plus change stream',
            'Compare results before switching',
            'Shift reads gradually, then writes',
            'Keep a way back',
            'Avoid dual writes in application code',
          ],
        },
      ],
    },
    {
      id: 'trade-offs',
      title: 'Talking through trade-offs',
      level: 'staff',
      gist: 'Say what an option gives, what it costs, why the cost is acceptable here, and what would change your mind.',
      body: [
        'A complete trade-off has four parts. "I would prepare feeds when people post. Reads become one lookup. A post costs one insert per follower. We read 200 times for each post, so that is a good exchange." Leave out the last part and it sounds like a habit.',
        'Then name the option you rejected and the number at which you would switch. "With accounts of millions of followers I would fetch those at read time." This shows that you know where your design stops working, which says more than another component.',
        'Prefer the simplest design that meets the numbers you agreed on. If the estimate says 12 writes a second, one database is the right answer, and "I would partition by user when one primary is no longer enough" is the plan.',
        'Include the costs that are not on the diagram: who runs it at night, how long a new colleague needs to understand it, what it costs per month and how hard it is to leave. Comparing features is expected of everyone. Weighing these is what is expected of a staff engineer.',
      ],
      trap: 'Defending your first idea when the interviewer pushes on it. The push is often a hint, or a test of how you handle new information. Repeat the concern, say what it changes, and then adjust or explain why you would not.',
      checks: [
        {
          id: 'why-not-a-table',
          question:
            'You propose Kafka, and the interviewer asks, "Why not just a table in the database?" How do you answer?',
          answer:
            'Take the option seriously. A table commits together with the data, needs no new system, and is enough for one consumer at modest volume. Kafka earns its cost when several teams read the same events, when they need to replay them, or when the volume would load the main database. If our numbers show none of that, I would take the table.',
          points: [
            'Say what the simpler option does well',
            'Say what the bigger one adds and costs',
            'Tie it to the requirements and numbers',
            'Be willing to change your answer',
          ],
        },
        {
          id: 'senior-with-simple-design',
          question:
            'The numbers say one database is enough. How do you still show staff-level judgment?',
          answer:
            'Say plainly that it is enough and why, using the estimate. Then show the limits: which number breaks it, what I would do next, and which choice now, such as the key, keeps that step cheap. Add failure, backup, cost and who runs it. Extra components without a reason would show the opposite.',
          points: [
            'Justify the simple design with numbers',
            'Name the point where it breaks and the next step',
            'Cover operation, cost and failure',
            'Do not add parts to impress',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The data model is the part you cannot easily change',
      detail:
        'A cache or a queue can be added in a week. A new partition key means moving all the data while people use it. Spend your design time on keys and on who owns which data, and treat most other boxes as replaceable.',
    },
    {
      title: 'Your own changes break the system more often than hardware does',
      detail:
        'Google’s SRE book puts about 70% of outages down to changes in a live system. In an interview, a word about staged rollout and fast rollback covers more real risk than a third replica.',
    },
    {
      title: 'Interviewers can only grade what they hear',
      detail:
        'Two candidates can draw the same diagram and get different results, because one said why each box is there. When you go quiet to think, say what you are weighing.',
    },
  ],
};
