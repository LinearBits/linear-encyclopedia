import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'distributed-systems',
  reviewed: '2026-12',
  scope: 'Networked services and replicated data, assuming nodes fail by stopping and not by lying',
  model:
    'A distributed system is several computers that share nothing but messages, and a message can be lost, delayed or repeated. No node can see the present state of another, only the last thing it heard. Every technique here follows from that: counters instead of clocks to order events, majorities to agree, and operations that are safe to repeat, because you will not always know whether the first attempt worked.',
  concepts: [
    {
      id: 'partial-failure',
      title: 'Partial failure and timeouts',
      level: 'core',
      gist: 'A timeout tells you that no answer came in time, not whether the work was done.',
      body: [
        'Inside one program a call returns, or the whole program is gone. Between computers, one side can fail while the other goes on. When no answer comes there are four explanations: the request was lost, the server crashed before doing the work, it did the work but the reply never arrived, or it is only slow. The caller cannot tell them apart.',
        'So a timeout leaves you with an unknown. After a read you can simply ask again. After a payment you need a way to ask "did this happen?", or a way to repeat the request that cannot charge twice.',
        'Choose the value from measurements. Decide how many good requests you are willing to cut off, for example 0.1%, and set the timeout near the matching percentile of the server’s latency, here the 99.9th. If it is too long, waiting calls use up your threads when the server stalls. If it is too short, a small slowdown turns into errors and retries.',
        'Pass a **deadline** down the chain instead of starting a new timeout at each hop. If the user gives up after 2 seconds, a service three hops down should not start work at 2.5. gRPC sends the remaining time with each call, and in Java and Go its libraries pass it on by default.',
      ],
      trap: 'Having no timeout at all. Go’s `http.Client` and Python’s `requests` wait forever unless you set one. One stalled dependency then collects your threads until you cannot answer anything.',
      checks: [
        {
          id: 'timeout-meaning',
          question:
            'A call to a payment service times out. What do you know now, and what do you do next?',
          answer:
            'Only that no answer came in time. The payment may not have started, may have completed with the reply lost, or may still be running. So I must not report a failure or blindly charge again. I repeat the request with the same idempotency key, or ask for the status of that payment by its ID.',
          points: [
            'The outcome is unknown, not failed',
            'The work may have been done',
            'Repeat with the same key or query the status',
          ],
        },
        {
          id: 'choose-timeout',
          question: 'How do you choose the timeout for a call to another service?',
          answer:
            'From its measured latency and from how long my caller will wait. If I accept cutting off 0.1% of good requests, I start at the 99.9th percentile. Then I cap it with the remaining deadline from upstream. Too long ties up threads in an outage, and too short turns a small slowdown into errors and retries.',
          points: [
            'Start from a latency percentile',
            'Never longer than the caller’s remaining deadline',
            'Too long uses up resources',
            'Too short causes false failures and retries',
          ],
        },
      ],
    },
    {
      id: 'time-and-order',
      title: 'Clocks and ordering',
      level: 'core',
      gist: 'Clocks on different machines disagree, so systems order events by which could have influenced which.',
      body: [
        'Every machine has its own clock, and clocks drift. Time servers correct them over a network with varying delay, so two machines differ by an amount you do not know, and a correction can move a clock backwards. Measure durations with the **monotonic** clock, which only moves forward, and never compare its values between machines.',
        'What you usually need is the order of cause and effect. Event A **happened before** B if both are on one node and A came first, if A sent a message that B received, or through a chain of such steps. If neither happened before the other, they are **concurrent**: neither can have influenced the other, whatever the clocks say.',
        'A **Lamport clock** is one counter per node. Add one for each event, send the counter with every message, and on receipt move yours above the larger of the two. If A happened before B, A has the smaller number. The reverse does not hold, so the numbers give one agreed order but cannot reveal that two events were concurrent.',
        'A **vector clock** keeps a counter forevery node, and it can tell. If each of two versions is ahead of the other somewhere, they were made without knowledge of each other, and there is a conflict to resolve.',
      ],
      example: {
        title: 'Detecting a conflict with vector clocks',
        lang: 'python',
        code: `def compare(a, b):
    nodes = a.keys() | b.keys()
    a_behind = any(a.get(n, 0) < b.get(n, 0) for n in nodes)
    b_behind = any(b.get(n, 0) < a.get(n, 0) for n in nodes)
    if a_behind and b_behind:
        return "concurrent"
    return "a before b" if a_behind else "b before a" if b_behind else "equal"

phone = {"phone": 2}                  # two edits made offline
laptop = {"phone": 1, "laptop": 1}    # saw the first edit, then made its own
merged = {"phone": 2, "laptop": 2}    # saw both, then saved the merge

print(compare(phone, laptop))
print(compare(phone, merged))`,
        note: 'Prints "concurrent", then "a before b". The phone and the laptop edited without seeing each other, so somebody has to merge. The merged version has seen both, so it can safely replace either.',
      },
      trap: 'Measuring a duration by subtracting two wall-clock readings. If the clock is corrected in between, the result can be negative or far too long. Use `performance.now()`, `time.monotonic()` or the equivalent in your language.',
      checks: [
        {
          id: 'lamport-limits',
          question:
            'Event A has Lamport time 5 on one node and event B has 9 on another. Did A happen before B?',
          answer:
            'You cannot tell. If A happened before B, its number would be smaller, but a smaller number does not prove it: the two may be concurrent. What you can say is that B did not happen before A. To detect concurrency you need a vector clock, which keeps one counter per node.',
          points: [
            'Happened-before implies a smaller number, not the reverse',
            'They may be concurrent',
            'B before A is ruled out',
            'Vector clocks can tell',
          ],
        },
        {
          id: 'offline-edits',
          question:
            'Two offline devices edited the same note. How does the server find out, without trusting the save times?',
          answer:
            'Give each version a vector clock with a counter per device. If one version has seen everything the other has, it replaces it. If each is ahead somewhere, the edits were concurrent, so the server keeps both and merges them or asks the user. Comparing save times would silently drop one edit, chosen by whichever clock runs fast.',
          points: [
            'One counter per device travels with each version',
            'Each ahead somewhere means a conflict',
            'Merge or ask instead of dropping one',
            'Timestamps lose data silently',
          ],
        },
      ],
    },
    {
      id: 'consistency-models',
      title: 'Consistency models',
      level: 'core',
      gist: 'A consistency model is a promise about which values a read may return after writes made elsewhere.',
      body: [
        '**Linearizable** is the strongest promise for a single object. The system behaves as if there were one copy and each operation took effect at one instant between its call and its reply. Once anybody has read the new value, nobody reads the old one.',
        '**Causal** consistency only keeps cause and effect in order: whoever sees a reply also sees the message it answers. Two unrelated writes may appear in different orders to different people. **Eventual** consistency promises only that the copies will agree at some point after the writes stop. It does not say when, or what you read until then.',
        'In between are promises to one user. **Read your writes** means you see your own changes. **Monotonic reads** means that after seeing a value you never see an older one. Send a user to the leader for a while after a write, or let a replica answer only once it has reached the position of that write. Keeping a user on one replica gives monotonic reads.',
        '**Serializable** belongs to another family. It is about transactions over many objects: the result equals running them one at a time in some order. That order need not match real time. A database that promises both is called **strict serializable**.',
      ],
      table: {
        columns: ['Model', 'What you may rely on', 'What it costs'],
        rows: [
          [
            'Linearizable',
            'Reads return the latest completed write',
            'Coordination on every operation',
          ],
          [
            'Causal',
            'Effects never appear before their causes',
            'Tracking what each write depended on',
          ],
          ['Read your writes', 'You see your own changes', 'Routing or waiting for that user'],
          [
            'Eventual',
            'Copies agree some time after writes stop',
            'Your code handles old values and conflicts',
          ],
        ],
      },
      trap: 'Hearing "eventually consistent" as "a few milliseconds behind". Nothing limits the delay. An overloaded replica can be minutes behind, and that is when code that assumed a short delay breaks.',
      checks: [
        {
          id: 'missing-comment',
          question:
            'A user posts a comment, reloads, and it is gone. A minute later it is back. Which guarantee was broken, and how do you fix it?',
          answer:
            'Read your writes. The write went to the leader, and the reload read from a replica that had not received it yet. Read from the leader for that user for a short time after a write, or remember the position of the write and use only replicas that have reached it. Making every read linearizable is not necessary.',
          points: [
            'Read-your-writes was violated by replica lag',
            'Read from the leader after a write',
            'Or wait until the replica reaches the write’s position',
            'The whole system need not be linearizable',
          ],
        },
        {
          id: 'linearizable-vs-serializable',
          question: 'What is the difference between linearizable and serializable?',
          answer:
            'Linearizable is about single objects and real time: once a write has completed, every later read sees it. Serializable is about transactions over several objects: the result equals some one-at-a-time order, which may differ from real time. A serializable database may still answer from an old snapshot. Strict serializable gives both.',
          points: [
            'Linearizable: one object, real-time order',
            'Serializable: transactions, some serial order',
            'Neither implies the other',
            'Strict serializable combines them',
          ],
        },
      ],
    },
    {
      id: 'cap-and-pacelc',
      title: 'CAP stated correctly, and PACELC',
      level: 'core',
      gist: 'When the network splits, a node must either answer without knowing the latest write or refuse to answer.',
      body: [
        'CAP describes one situation: nodes on two sides of a network split cannot reach each other, and a request arrives at one side. Either the node answers without knowing what the other side wrote, or it does not answer. The theorem says that when messages can be lost, no system can offer **linearizable** reads and writes and also a response to every request.',
        'The terms are narrow. Consistency means linearizable, not the C in ACID. Availability means that every node that has not failed answers every request; it is not a percentage of uptime. Partition tolerance is not a feature you pick. Networks do split, so the choice is what happens then.',
        'That is why "available" in CAP and "99.99% available" are different claims. A five-node consensus store refuses requests on the smaller side of a split, so it is not available in the CAP sense. Clients that can still reach the majority may hardly notice.',
        '**PACELC** adds the rest of the time: if there is a Partition, choose Availability or Consistency; Else, choose Latency or Consistency. With replicas in two regions 80 ms apart, a write that waits for the other region takes at least 80 ms every time, with nothing broken. That choice touches every request, so it often matters more than the rare split.',
      ],
      trap: 'Labeling a whole database "CP" or "AP". Many let you choose per request, and a leader with asynchronous replicas may offer neither guarantee in full. Say what happens to a read and to a write on each side of the split instead.',
      checks: [
        {
          id: 'minority-side',
          question:
            'A five-node consensus store is split three and two. Is it available? Answer for CAP and for practice.',
          answer:
            'Not in the CAP sense, because the two nodes on the smaller side work but refuse requests, and CAP wants every working node to answer. In practice the side with three goes on, so clients that can reach it see at most a short pause for an election. CAP availability is not the same as uptime.',
          points: [
            'The minority must refuse, so not CAP-available',
            'The majority side keeps working',
            'CAP availability is about every node, not uptime',
          ],
        },
        {
          id: 'latency-without-partition',
          question: 'What does CAP leave out that affects every single request?',
          answer:
            'The time without a partition. Even on a healthy network, keeping copies consistent means waiting for them. If the other region is 80 ms away, each synchronous write takes at least 80 ms. PACELC names this: else, choose latency or consistency. For most products that daily choice matters more than the rare split.',
          points: [
            'CAP only speaks about partitions',
            'Consistent replication costs latency all the time',
            'PACELC: else latency or consistency',
            'Distance between replicas sets the minimum',
          ],
        },
      ],
    },
    {
      id: 'retries-and-idempotency',
      title: 'Retries, backoff and idempotency',
      level: 'core',
      gist: 'Retries hide short failures and feed long ones, and they are safe only when doing the work twice changes nothing.',
      body: [
        'A service that fails because it is overloaded gets even more requests when its callers retry. The effect multiplies through layers. If three layers each try up to four times, one click can become 4 × 4 × 4 = 64 calls at the bottom.',
        'So retry in one layer only, limit the attempts, and limit retries to a small share of all requests, for example 10%. When the whole service is down, that share keeps the extra load near 10%, where three attempts forevery request would triple it.',
        'Wait longer after each failure, which is **backoff**, and make the wait random, which is **jitter**. Without jitter, clients that failed together come back together, wave after wave. Do not retry what cannot succeed, such as a validation error.',
        'An operation is **idempotent** if doing it twice has the same effect as doing it once. Setting a value is, and adding to one is not. For the rest, the client creates a unique **idempotency key** for each intended action and sends the same key with every attempt.',
        'The server saves the key with the result, in the same transaction as the change, and answers a repeat from the saved result. A unique constraint on the key stops two attempts that arrive together. If a known key comes with different parameters, refuse it, because that is a bug in the client.',
      ],
      example: {
        title: 'A retry that respects a deadline',
        lang: 'javascript',
        code: `async function withRetry(call, { attempts = 3, baseMs = 100, capMs = 2_000, deadline }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call({ timeoutMs: deadline - Date.now() });
    } catch (error) {
      const ceiling = Math.min(capMs, baseMs * 2 ** (attempt - 1));
      const wait = Math.random() * ceiling;
      const outOfTime = Date.now() + wait >= deadline;
      if (!error.retryable || attempt === attempts || outOfTime) throw error;
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}`,
        note: 'The wait is random between zero and a ceiling that doubles each time. Each call gets only the time that is left, and the function gives up early when the next wait would pass the deadline.',
      },
      trap: 'Creating the idempotency key inside the retry loop. Every attempt then carries a new key, and the server treats each one as a new payment.',
      checks: [
        {
          id: 'retry-multiplication',
          question:
            'Three services in a chain each make up to four attempts, and the database at the end is failing. What load does it see, and what do you change?',
          answer:
            'Up to 64 calls for one user request, because the attempts multiply: 4 times 4 times 4. That keeps an overloaded database down. Retry in one layer only, cap retries at a small share of traffic, wait with backoff and jitter, and let the other layers pass the error up.',
          points: [
            'Attempts multiply to 64',
            'Retry in a single layer',
            'Budget retries as a share of traffic',
            'Backoff with jitter',
          ],
        },
        {
          id: 'idempotency-key-design',
          question:
            'Design the idempotency key for "create payment". Who creates it, what is stored, and what if two copies arrive at once?',
          answer:
            'The client creates one random key per intended payment, before the first attempt, and reuses it for retries. The server stores the key with the result in the same transaction as the payment. A unique constraint lets only one of two simultaneous copies through, and the other gets the saved result. The same key with a different amount is an error.',
          points: [
            'Created by the client, once per intent',
            'Key and result commit with the change',
            'A unique constraint handles simultaneous copies',
            'Reject a reused key with other parameters',
          ],
        },
      ],
    },
    {
      id: 'replication',
      title: 'Replication and failover',
      level: 'production',
      gist: 'Where writes are accepted decides whether they conflict, and when they are confirmed decides whether they can be lost.',
      body: [
        'Copies keep data safe when a machine dies and bring it closer to readers. With a **single leader**, all writes go to one node, which sends its log to the followers. There is one order of writes, so there are no write conflicts.',
        'The question is when the leader says "done". With **asynchronous** replication it answers at once, so writes are fast, and they are lost if the leader dies before sending them. With **synchronous** replication it waits until a follower has stored the write, so the leader’s death loses nothing it confirmed, but a slow follower slows every write. Waiting for any one of several followers is a common middle way.',
        'Failover is where the difference shows. A follower is promoted, and whatever it had not received is gone. If the old leader returns and still believes it leads, both accept writes, which is called **split brain**. The old leader has to be shut out before the new one starts.',
        'With **multi-leader** replication several places accept writes, such as one leader per region or a copy on each offline device. Writes are fast everywhere and conflict when two places change the same thing. Give each record a home region to avoid that, or merge with a rule that fits the data.',
      ],
      table: {
        columns: ['', 'Single leader', 'Multi-leader', 'Leaderless'],
        rows: [
          ['Writes go to', 'One node', 'One node per region or device', 'Several replicas at once'],
          ['Write conflicts', 'No', 'Yes', 'Yes'],
          [
            'When a node dies',
            'Failover if it was the leader',
            'Other leaders continue',
            'Continues if enough replicas answer',
          ],
          [
            'Suits',
            'Most applications',
            'Distant regions, offline work',
            'Writes that must be accepted during failures',
          ],
        ],
      },
      trap: 'Promising "no data loss" with asynchronous followers because the lag is usually close to zero. Lag is largest when the leader is overloaded, and that is also when it is most likely to fail.',
      checks: [
        {
          id: 'lost-confirmed-order',
          question:
            'The leader crashed, a follower took over, and an order that was confirmed to the customer is missing. How did that happen, and what does preventing it cost?',
          answer:
            'Replication was asynchronous: the leader confirmed the order and died before sending it to a follower. To prevent it, confirm only after at least one follower has stored the write, and promote a follower that has it. The price is a network round trip on each write, and writes stop if no follower can answer.',
          points: [
            'Confirmed before it was copied',
            'Wait for at least one follower',
            'Promote a follower that has the write',
            'Costs write latency and some write availability',
          ],
        },
        {
          id: 'when-multi-leader',
          question: 'When is multi-leader replication worth its trouble?',
          answer:
            'When writes must be accepted in several places that cannot wait for each other, such as distant regions or devices that work offline. The trouble is conflicts: two places change the same record and neither knew. I would give each record a home region so conflicts are rare, or choose data with a clear merge rule. Otherwise a single leader is simpler.',
          points: [
            'Local writes in distant regions or offline',
            'Conflicts are the price',
            'Avoid them with a home region, or merge',
            'Default to a single leader',
          ],
        },
      ],
    },
    {
      id: 'quorums',
      title: 'Leaderless replication and quorums',
      level: 'production',
      gist: 'If the replicas you write to and the replicas you read from must overlap, a read meets at least one copy of the last write.',
      body: [
        'In a **leaderless** store, a write goes to all N replicas of a key and counts as done when W of them confirm. A read asks the replicas, waits for R answers and keeps the newest version. If W + R is greater than N, any read set shares at least one replica with any write set.',
        'With N = 3, W = 2 and R = 2, one replica can be down and both reads and writes still work. W = 3 with R = 1 makes reads cheap, but a single dead replica stops all writes.',
        'The overlap promises less than it seems to. While a write is in progress, one reader can meet the new value and a later reader can miss it. A write that reached only one replica is reported as failed but is not undone, and it may show up later. So overlapping quorums alone are not linearizable.',
        'Some stores let stand-in nodes take a write when the proper replicas are unreachable, which is a **sloppy quorum**. The stand-ins pass the data on later, which is **hinted handoff**. Writes keep working, and until the handoff a read can miss them, because the overlap is gone.',
        'Replicas that missed a write catch up when a read notices the difference, or through a comparison that runs in the background.',
      ],
      example: {
        title: 'Counting the overlap',
        lang: 'python',
        code: `from itertools import combinations

def overlap(n, w, r):
    """Smallest number of replicas shared by any write set and any read set."""
    return min(
        len(set(ws) & set(rs))
        for ws in combinations(range(n), w)
        for rs in combinations(range(n), r)
    )

for n, w, r in [(3, 2, 2), (3, 1, 1), (3, 3, 1), (5, 3, 3), (5, 2, 3)]:
    print(f"N={n} W={w} R={r}: shared replicas >= {overlap(n, w, r)}")`,
        note: 'The first, third and fourth print 1, and the others print 0. In each case that is W + R − N, or zero. A result of 0 means that a read can miss the last write completely.',
      },
      trap: 'Choosing W = 1 and R = 1 for speed and still expecting to read your own writes. With three replicas, the read can go to one of the two that do not have the write yet.',
      checks: [
        {
          id: 'quorum-for-five',
          question:
            'You have five replicas and want to survive two failures without losing the overlap. Which W and R do you choose?',
          answer:
            'W = 3 and R = 3. Their sum is 6, which is more than 5, so every read shares a replica with the last write, and three replicas are left when two fail. W = 4 with R = 2 also overlaps, but writes stop as soon as two replicas are down.',
          points: [
            'W + R must be greater than 5',
            'W and R must be at most 3 to survive two failures',
            'So 3 and 3',
          ],
        },
        {
          id: 'quorum-not-linearizable',
          question: 'N is 3, W is 2 and R is 2. Is this store linearizable?',
          answer:
            'Not by that alone. While a write is spreading, one reader can see the new value and a later reader can ask two replicas that do not have it yet. A write that failed on most replicas can also reappear. Overlap means a read meets the last completed write, not that all readers agree on one order.',
          points: [
            'Reads during a write can go new, then old',
            'Failed writes are not rolled back',
            'Sloppy quorums break the overlap',
            'Linearizable needs extra coordination or consensus',
          ],
        },
      ],
    },
    {
      id: 'consistent-hashing',
      title: 'Consistent hashing',
      level: 'production',
      gist: 'Place nodes and keys on one ring of hash values, and a new node takes over only a small share of the keys.',
      body: [
        'Something has to decide which node owns a key. `hash(key) % N` spreads keys evenly until N changes. Then almost every key gets a new owner. Going from 10 to 11 nodes moves about 91% of them. For a cache that means a wave of misses, and for a database it means copying nearly everything.',
        '**Consistent hashing** puts nodes and keys on the same ring of hash values. A key belongs to the first node after it on the ring. A new node takes only the stretch just before its own position, so about one key in N moves, and always to the new node.',
        'With a single point per node, the stretches are very uneven, and when a node dies its whole share lands on one neighbor. So each node gets many points, called **virtual nodes**. The shares even out, a dead node’s load spreads over all the others, and a bigger machine can have more points.',
        'Many systems use a fixed number of partitions instead, far more than there are nodes, and a table of which node holds which. Redis Cluster has 16,384 slots. Adding a node moves whole slots, and with a table you can also move a busy slot on purpose.',
      ],
      example: {
        title: 'Adding an eleventh node',
        lang: 'python',
        code: `import bisect, hashlib

def h(s):
    return int.from_bytes(hashlib.sha256(s.encode()).digest()[:8], "big")

def ring(nodes, points):
    return sorted((h(f"{n}#{i}"), n) for n in nodes for i in range(points))

def owner(ring, key):
    i = bisect.bisect(ring, (h(key),)) % len(ring)
    return ring[i][1]

keys = [f"user:{i}" for i in range(100_000)]
old, new = [f"n{i}" for i in range(10)], [f"n{i}" for i in range(11)]

moved = sum(h(k) % 10 != h(k) % 11 for k in keys)
print(f"hash % N: {moved / len(keys):.0%} of keys move")

a, b = ring(old, 200), ring(new, 200)
moved = sum(owner(a, k) != owner(b, k) for k in keys)
print(f"ring:     {moved / len(keys):.0%} of keys move")`,
        note: 'Prints 91% and 10%. The ideal for an eleventh node is 1/11, about 9%. With 1 point per node instead of 200, the busiest of the ten nodes held almost twice its fair share of these keys.',
      },
      trap: 'Expecting consistent hashing to fix a hot key. It spreads keys, not requests. The most popular key still lives on one node and its replicas.',
      checks: [
        {
          id: 'modulo-resharding',
          question:
            'Your cache picks a server with `hash(key) % N`. You go from 10 to 11 servers and the database falls over. Why?',
          answer:
            'Changing N gives almost every key a new server, about 91% here. All those keys miss at once and the reads go to the database. With consistent hashing or a fixed set of slots only about one key in eleven moves. Without them, add servers slowly or warm the new layout first.',
          points: [
            'Modulo reassigns nearly all keys',
            'A mass of misses hits the database',
            'A ring or fixed slots move about 1/N',
          ],
        },
        {
          id: 'virtual-nodes',
          question: 'What do virtual nodes add to consistent hashing?',
          answer:
            'With one point per node, some nodes own much longer stretches of the ring than others, and a dead node’s whole share goes to its neighbor. With hundreds of points per node the shares even out, the load of a dead node spreads over all the rest, and a stronger machine can be given more points.',
          points: [
            'Evens out the shares',
            'Spreads the load of a failed node',
            'Allows different machine sizes',
          ],
        },
      ],
    },
    {
      id: 'exactly-once',
      title: 'Exactly-once effects and the outbox',
      level: 'production',
      gist: 'Delivery can be at most once or at least once, and an effect that happens once comes from recording what you have handled.',
      body: [
        'A consumer does the work and then confirms the message. If it crashes in between, the broker sends the message again. If it confirms first and then crashes, the work is lost. So you choose **at least once** or **at most once**, and no order of the two steps removes the gap.',
        'What you can have is an effect that happens once. Save the message ID in the same transaction as the change. A repeat finds the ID there and does nothing. If the effect is in someone else’s system, send them an idempotency key.',
        '"Exactly once" in a product has a boundary. Kafka’s transactions cover reading from its topics, processing, and writing to its topics. An email or a payment sent by the same code is outside, and can happen again.',
        'The sender has the mirror problem. Saving an order and publishing "order placed" touch two systems, and a crash between them leaves one without the other. The **outbox** pattern writes the event to a table in the same transaction as the order. A separate process reads the table, or the database’s change log, and publishes. After a crash it may publish twice, so consumers still have to recognize repeats.',
      ],
      example: {
        title: 'Outbox on one side, message IDs on the other',
        lang: 'sql',
        code: `-- Producer: the order and its event commit together or not at all.
BEGIN;
INSERT INTO orders (id, total) VALUES ('ord_81', 50);
INSERT INTO outbox (id, topic, payload)
VALUES ('evt_3c', 'order.placed', '{"orderId": "ord_81", "total": 50}');
COMMIT;

-- Consumer: the message ID and its effect commit together.
BEGIN;
INSERT INTO processed (message_id) VALUES ('evt_3c') ON CONFLICT DO NOTHING;
-- Go on only if that inserted a row. Otherwise the message is a repeat.
UPDATE balances SET amount = amount + 50 WHERE account_id = 7;
COMMIT;`,
        note: 'If the consumer crashes before its commit, neither the ID nor the balance is saved, and the repeat does the work. If it crashes after the commit, the repeat inserts nothing and stops.',
      },
      trap: 'Publishing to the broker from inside the database transaction. If the commit then fails, the event is already out and describes an order that does not exist.',
      checks: [
        {
          id: 'crash-before-confirm',
          question:
            'A consumer charges a card and crashes before it confirms the message. What happens next, and how do you prevent a double charge?',
          answer:
            'The broker delivers the message again and the card is charged twice. Confirming first would only turn that into a lost charge. Send the payment provider an idempotency key derived from the message ID, so the repeat returns the first result. For effects in my own database, I save the message ID in the same transaction.',
          points: [
            'The message is delivered again',
            'Confirming first loses work instead',
            'Idempotency key for outside effects',
            'Message ID in the same transaction for my own data',
          ],
        },
        {
          id: 'dual-write',
          question:
            'You save an order and then publish an event. Sometimes the event is missing. Why, and what is the fix?',
          answer:
            'These are two systems without a shared transaction. A crash or broker error between the two steps leaves an order without an event. Write the event into an outbox table in the same transaction as the order, and let a separate process publish it. It can publish twice, so consumers skip IDs they have already handled.',
          points: [
            'Two writes, no common transaction',
            'Outbox row commits with the order',
            'A relay or change log publishes it',
            'Consumers must still handle repeats',
          ],
        },
      ],
    },
    {
      id: 'overload-protection',
      title: 'Circuit breakers, bulkheads and load shedding',
      level: 'production',
      gist: 'Stop a slow dependency from using up your resources, and stop your callers from using up yours.',
      body: [
        'A slow dependency is more dangerous than a dead one. A dead one fails at once. A slow one holds your threads, connections and memory while you wait, until you cannot serve requests that have nothing to do with it. Then your own callers start to wait for you.',
        'A **circuit breaker** watches the calls to one dependency. When too many fail it opens, and calls fail at once without being sent. After a pause it lets a few through and closes if they succeed. It frees the caller and gives the other side time to recover.',
        'A **bulkhead** gives each dependency a limited share, such as at most 20 calls to recommendations at a time. If they all hang, you lose 20 slots and not the whole pool.',
        '**Load shedding** is the server’s side. Near its limit it rejects extra requests at once with a `503` or `429` and finishes the ones it accepted. Without it, every request waits, clients give up, and the server spends its time on answers nobody is waiting for. Reject background work first and payments last.',
      ],
      table: {
        columns: ['Tool', 'Runs in', 'Limits', 'Acts when'],
        rows: [
          ['Timeout', 'The caller', 'How long one call can hurt', 'The call takes too long'],
          ['Bulkhead', 'The caller', 'How much one dependency can take', 'Its share is used up'],
          [
            'Circuit breaker',
            'The caller',
            'How long you keep trying',
            'Too many recent calls failed',
          ],
          [
            'Load shedding',
            'The server',
            'How much work is accepted',
            'The server nears its own limit',
          ],
        ],
      },
      trap: 'Adding a circuit breaker without deciding what happens when it is open. The user then gets a fast error instead of a slow one. Choose for each call: a saved value, a default, or a clear message.',
      checks: [
        {
          id: 'slow-worse-than-down',
          question: 'Why is a dependency that answers in 30 seconds worse than one that is down?',
          answer:
            'A dead one fails at once and I move on. A slow one keeps a thread, a connection and memory busy for each waiting request. Soon the pool is full and requests that never needed that dependency fail too, and then my callers get stuck in the same way. Short timeouts and a separate limit per dependency keep it contained.',
          points: [
            'Waiting holds threads, connections and memory',
            'Unrelated requests fail when the pool is empty',
            'The problem spreads upstream',
            'Timeout plus bulkhead',
          ],
        },
        {
          id: 'which-protection',
          question:
            'Your own service is flooded by its callers. Which helps: circuit breaker, bulkhead or load shedding?',
          answer:
            'Load shedding, because the limit has to be on my side. Near capacity I reject extra requests at once with a 503 or 429, starting with the least important, and finish the ones I accepted. Breakers and bulkheads run in callers and protect them from me. Good callers have them, but I cannot rely on that.',
          points: [
            'Shedding is the server’s own protection',
            'Reject early and cheaply, by importance',
            'Breakers and bulkheads protect callers',
          ],
        },
      ],
    },
    {
      id: 'consensus-and-raft',
      title: 'Consensus and what Raft guarantees',
      level: 'staff',
      gist: 'Consensus lets a group agree on one sequence of entries and never go back on it, as long as a majority is alive.',
      body: [
        'If several nodes agree on a log and each applies it in the same order, they hold identical copies. **Consensus** is the agreement: once an entry is decided, no crash changes it.',
        'Raft elects a leader for a numbered **term**. Each node has one vote per term and a candidate needs a majority, so a term has at most one leader, because any two majorities share a node. An entry from the leader’s own term is **committed** once a majority has stored it. A node refuses its vote to a candidate whose log is behind its own, so every new leader already has all committed entries.',
        'Raft needs timing to make progress, not to be correct. With very slow messages you may get election after election and no leader, but never two different committed entries at one position. A known result, FLP, says that no deterministic algorithm can always finish if messages may take any amount of time and even one node may crash.',
        'A group of 2f + 1 nodes survives f failures: three survive one, five survive two. Four also survive only one, because their majority is three. More nodes do not make writes faster, since the leader sends every entry to all of them.',
        'A leader can be replaced without knowing it, so reading from its own memory can return old data. Before it answers a linearizable read, it checks with a majority that it still leads. The alternative is a time-based lease, which makes correctness depend on clocks.',
      ],
      trap: 'Stretching one consensus group over distant regions and then wondering about write latency. Each commit waits for a majority, so with one node each in America, Europe and Asia, every write waits for a trip between continents.',
      checks: [
        {
          id: 'four-nodes',
          question: 'Why do consensus clusters have three or five nodes, and not four?',
          answer:
            'A majority must be alive. Three nodes need two and survive one failure. Four need three, so they also survive only one, with one more machine that can fail and one more copy to send. Five need three and survive two. An even number adds cost and no safety.',
          points: [
            '2f + 1 nodes survive f failures',
            'Four has a majority of three and survives one',
            'More nodes add replication work',
          ],
        },
        {
          id: 'isolated-leader',
          question:
            'A Raft leader is cut off from the other four nodes, but some clients still reach it. What happens to their writes and reads?',
          answer:
            'Writes are never committed, because it cannot reach a majority, so clients get no confirmation. The other four elect a new leader in a higher term. Reads are the danger: the old leader could answer with old data, unless it first confirms with a majority. When the network heals it sees the higher term, steps down and drops its uncommitted entries.',
          points: [
            'No majority, so no commits',
            'The others elect a leader in a higher term',
            'Unchecked reads can be stale',
            'It steps down and its uncommitted entries are replaced',
          ],
        },
      ],
    },
    {
      id: 'leases-and-fencing',
      title: 'Leader election, leases and fencing',
      level: 'staff',
      gist: 'A lock holder can lose its lock without noticing, so the resource itself has to reject the old holder.',
      body: [
        'Jobs such as nightly billing need one worker at a time. The holder of a plain lock can crash and keep it forever, so distributed locks are **leases**: they expire unless the holder renews them.',
        'Expiry creates the next problem. A worker takes a 30-second lease and then freezes for 40, because of garbage collection, a paused virtual machine or a slow disk. The lease runs out and another worker starts. The first one wakes in the middle of its code, does not know that time has passed, and writes. Checking the lease just before writing does not help, because the pause can come between the check and the write.',
        'So the resource has to say no. With every grant, the lock service hands out a higher number, the **fencing token**. The worker sends it with each write, and the storage rejects any token lower than the highest it has seen.',
        'Ask what the lock is for. If two workers at once only waste some effort, a simple lock in Redis is fine. If they would damage data, you need fencing or an operation that is safe to run twice, and a lock service built on consensus, such as etcd or ZooKeeper, to keep the numbers rising through failures.',
      ],
      example: {
        title: 'A lease and a token in one database',
        lang: 'sql',
        code: `-- Take the lease if it has expired. The token rises with each new holder.
UPDATE leases
SET holder = 'worker-b',
    token = token + 1,
    expires_at = now() + interval '30 seconds'
WHERE name = 'billing' AND expires_at < now()
RETURNING token;              -- 34, or no row if someone holds the lease

-- Every write carries the token. An older one changes nothing.
UPDATE invoice_runs
SET status = 'sent', last_token = 34
WHERE id = 12 AND last_token <= 34;`,
        note: 'Worker A comes back with token 33 after B has written. Its update matches no row, because `last_token` is already 34. A learns that it lost the lease from the row count, not from its own clock.',
      },
      trap: 'Making the lease longer to avoid the problem. A longer lease makes the overlap rarer and recovery after a crash slower. It does not make the overlap impossible.',
      checks: [
        {
          id: 'paused-lock-holder',
          question:
            'A worker holds a 30-second lock and pauses for 40 seconds. What goes wrong, and why doesn’t checking the lock before writing help?',
          answer:
            'The lock expires and a second worker starts. When the first wakes up it carries on and writes, so both have changed the data. A check does not help, because the pause can fall between the check and the write. Give each holder a rising fencing token and let the storage reject any token older than the newest it has seen.',
          points: [
            'The holder cannot notice its own pause',
            'Check and write are not one step',
            'A fencing token rises with each grant',
            'The storage enforces it',
          ],
        },
        {
          id: 'is-redis-lock-enough',
          question: 'Is a lock in Redis with an expiry good enough?',
          answer:
            'It depends on what happens when two workers hold it at once, because that will happen sometimes. If the result is duplicate work, such as rebuilding a report twice, it is fine. If the result is damaged data or two payments, use fencing tokens or make the operation safe to repeat, and take the lock from a consensus-based service.',
          points: [
            'Assume two holders will sometimes overlap',
            'Fine for saving effort',
            'Not enough for correctness alone',
            'Then add fencing or idempotency',
          ],
        },
      ],
    },
    {
      id: 'two-phase-commit-and-sagas',
      title: 'Transactions across services',
      level: 'staff',
      gist: 'Two-phase commit keeps atomicity and may block; a saga never blocks and shows its unfinished state to others.',
      body: [
        '**Two-phase commit** makes several databases commit together. A coordinator asks each participant to prepare. A yes is a promise: the participant has saved everything it needs and must be able to commit later, so it keeps its locks. If all say yes, the coordinator records the decision and tells them.',
        'The weak point is the coordinator. If it dies after the participants said yes and before they hear the result, they can neither commit nor abort. They keep their locks, and other transactions line up behind those rows. In PostgreSQL such a prepared transaction also keeps `VACUUM` from cleaning up old rows.',
        'A **saga** gives up isolation instead. It is a series of local transactions, each with a **compensation** that makes up for it: refund the payment, release the seat. Each step commits at once, so no locks are held between services. Others can see the states in between, so give those a name, such as "pending", and decide what is allowed in them.',
        'Put the step that is hardest to undo last. A compensation must be safe to repeat, and it is retried until it succeeds. Some will need a person, so the state of each saga has to be stored where you can look at it.',
        'First ask whether the data could live in one database. One local transaction is simpler than either.',
      ],
      table: {
        columns: ['', 'Two-phase commit', 'Saga'],
        rows: [
          ['Unfinished state visible to others', 'No', 'Yes'],
          ['Locks held across services', 'Yes, until the decision arrives', 'No'],
          [
            'If the coordinator dies',
            'Prepared participants wait',
            'It resumes from the stored state',
          ],
          ['Undo', 'Rollback', 'A new action you have to write'],
          [
            'Suits',
            'Databases you control, short transactions',
            'Long steps and other companies’ APIs',
          ],
        ],
      },
      trap: 'Thinking of a compensation as a rollback. The customer has seen the charge and the email has gone out. Compensation adds a refund and an apology; it does not turn back time.',
      checks: [
        {
          id: 'coordinator-crash',
          question:
            'In two-phase commit, the coordinator dies after everyone voted yes. What can the participants do?',
          answer:
            'Nothing on their own. Each promised to commit if told to, so it cannot abort, and it does not know whether the others were told to commit. They wait with their locks held until the coordinator returns or somebody decides by hand. Everything that needs those rows waits as well. This is why the protocol is called blocking.',
          points: [
            'After voting yes they cannot decide alone',
            'Locks stay held',
            'Other transactions queue behind them',
            'The coordinator must recover its decision log',
          ],
        },
        {
          id: 'saga-in-between',
          question:
            'What can other users see while a saga is running, and how do you design for it?',
          answer:
            'They see every step as soon as it commits, for example a reserved seat without a payment. Model that openly with a state such as "pending" and decide what is allowed in it. Reserve instead of selling, give the reservation an expiry, and put the step that is hardest to undo at the end.',
          points: [
            'No isolation between steps',
            'Explicit pending states',
            'Reservations that expire',
            'Hard-to-undo steps last',
          ],
        },
      ],
    },
    {
      id: 'failure-detection',
      title: 'Detecting failure',
      level: 'staff',
      gist: 'A silent node may be dead, slow or cut off, so detection is a guess and the system has to survive guessing wrong.',
      body: [
        'A crashed node, a cut cable, an overloaded node and one paused by garbage collection look the same from outside. No timeout is both quick and always right. A short one replaces healthy nodes, and a long one leaves users waiting.',
        'Better detectors use more evidence. A **phi accrual** detector learns the usual time between heartbeats and reports a level of suspicion that rises with the silence, so each action can have its own threshold. **SWIM** asks a few other members to try before it suspects a node, which rules out a bad link between just two machines. It then announces "suspected" before "failed", so a live node can object.',
        'Declaring a live node dead must not damage anything, which is why terms and fencing tokens exist. Reacting also has a price. Copying a large node’s data because of a 20-second pause can overload the nodes that are left. Limit how many replacements may happen at once.',
        'The hardest case is **gray failure**: the health check passes while real requests fail or crawl, because the check takes a different path. Judge a node by what its clients see, and compare its errors and latency with those of its peers.',
      ],
      trap: 'Shortening the heartbeat timeout after one slow failover. At the next peak the heartbeats arrive late, healthy leaders are replaced, writes stop during each election, and the peak turns into an outage.',
      checks: [
        {
          id: 'dead-or-slow',
          question: 'Why can’t a node know for certain that another node has crashed?',
          answer:
            'It only sees that messages stopped, and a crash, a cut link, an overload and a long pause all look like that. Waiting longer lowers the chance of a mistake and delays the reaction, so a timeout is a trade-off, not an answer. The system therefore has to stay correct when the "dead" node comes back, using terms or fencing tokens.',
          points: [
            'Silence has several causes',
            'Shorter timeouts mean more false alarms',
            'Longer ones mean slower recovery',
            'Correctness must not depend on the guess',
          ],
        },
        {
          id: 'gray-failure',
          question:
            'All health checks are green and customers report errors. How is that possible, and what do you change?',
          answer:
            'The check tests something other than what customers do. A node can answer a small ping while its disk is slow or its link to one dependency drops packets. Measure from the client’s side: error rate and latency of real requests for each node, compared with its peers, and take out the one that stands out.',
          points: [
            'The check uses a different path from real traffic',
            'Partial failures pass simple checks',
            'Use client-side errors and latency per node',
            'Compare a node with its peers',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Rare events are daily events at scale',
      detail:
        'Something that happens once in a million requests happens about every 100 seconds at 10,000 requests a second. "That will never happen" is an estimate, so do the division before you say it.',
    },
    {
      title: 'Most teams should use consensus and not write it',
      detail:
        'Keep leader election and small pieces of critical state in etcd, ZooKeeper or your database, and keep the bulk of the data out of it. In an interview, saying where you would rely on a proven system is a strength.',
    },
    {
      title: 'Ask what the system does when it does not know',
      detail:
        'Strong answers in this area name the unknown: the call timed out, the node is silent, the message may be a repeat. Say what the code does in that state, and most follow-up questions are already answered.',
    },
  ],
};
