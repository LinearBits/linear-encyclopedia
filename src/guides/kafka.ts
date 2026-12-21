import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'kafka',
  reviewed: '2026-12',
  scope: 'Apache Kafka 4 (defaults as of 4.4), which runs without ZooKeeper.',
  model:
    'Kafka is a set of logs. Producers append records to the end of a log, and each group of consumers remembers how far it has read. Reading removes nothing, so many teams can read the same data at their own speed and read it again. A topic is split into partitions, and the partition is the unit of almost everything: order, parallelism, replication and failure. Most Kafka questions become easy once you ask which partition a record is in and who has moved past it.',
  concepts: [
    {
      id: 'log-and-partitions',
      title: 'Topics, partitions and offsets',
      level: 'core',
      gist: 'A topic is split into partitions, each an append-only log, and an offset is a record’s fixed position in one of them.',
      body: [
        'A **partition** is an ordered log on a broker. New records go at the end and get the next number, the **offset**. A record never changes its offset, and nothing is inserted in the middle. A topic is a name for a set of partitions spread over the brokers.',
        'A record has a key, a value, headers and a timestamp. Kafka does not look inside the key or value. To the broker they are bytes, and the client serializes them.',
        'Reading does not delete. A consumer asks for records from an offset onward, and the group stores the offset it has reached. That is the difference from a classic queue, and it explains what Kafka is good at: **several independent readers**, and **replay** by moving the offset back.',
        'It also explains the speed. Writes are appended in order, producers and consumers work in batches, and the broker does not track which record each consumer has handled. It stores one number per group and partition.',
      ],
      table: {
        columns: ['Term', 'What it is', 'What it decides'],
        rows: [
          ['Topic', 'A named set of partitions', 'Who can find the data, how long it is kept'],
          ['Partition', 'One ordered log', 'Order, parallelism, which broker does the work'],
          ['Offset', 'Position in one partition', 'Where a reader continues'],
          ['Consumer group', 'Readers that share the work', 'Who has read how far'],
          ['Broker', 'A server that stores partitions', 'Capacity and failure'],
        ],
      },
      trap: 'Comparing offsets between partitions. Offset 500 in partition 0 may be older or newer than offset 20 in partition 1. Offsets have meaning only within one partition.',
      checks: [
        {
          id: 'read-does-not-delete',
          question: 'A consumer has processed a record. When does the record leave Kafka?',
          answer:
            'Not because it was read. The topic’s retention decides: by time, seven days by default, by size, or by compaction per key. A group only stores its offset. So billing and analytics can read the same topic as two groups, each at its own speed, and either can go back and read again while the data is retained.',
          points: [
            'Reading only moves an offset',
            'Retention removes records',
            'Other groups are unaffected',
            'Replay is possible within retention',
          ],
        },
      ],
    },
    {
      id: 'ordering-and-keys',
      title: 'Ordering and keys',
      level: 'core',
      gist: 'Kafka keeps order within a partition only, so records that must stay in order need the same key.',
      body: [
        'The producer picks the partition. With a key, it hashes the key and takes the remainder by the number of partitions, so **the same key always lands in the same partition**. Without a key, it fills a batch for one partition and then moves to another.',
        'So the key is a design decision. Ask which records must be handled in order. Usually it is everything about one entity: all events of one order, one account or one device. There is no order between different keys, and most systems do not need one.',
        'The key also decides **balance**. If one customer produces half of the events, the partition of that customer gets half of the load, and more partitions do not help. Choose a finer key, such as the order instead of the customer, if the order is all that has to be in sequence.',
        'The mapping depends on the number of partitions. When you add partitions, most keys move. Old records stay where they are, so for a while the records of one key sit in two partitions and can be processed out of order.',
      ],
      example: {
        title: 'What happens to keys when you add partitions',
        lang: 'text',
        code: `key        6 partitions   8 partitions   12 partitions
order-1    4              6              10
order-2    3              3              3
order-3    3              7              3
order-4    2              2              2
order-5    2              6              2
order-6    3              1              9
order-7    1              1              1

100,000 keys that change partition:
6 -> 8     75%
6 -> 12    50%`,
        note: 'Computed with the hash that the Java client uses for keys, murmur2. A client in another language may use a different default hash, so check that when two producers share a topic.',
      },
      trap: 'Promising "Kafka guarantees order" for a topic with many partitions. It guarantees the order of one partition, and your own code can break even that by handing records to a thread pool.',
      checks: [
        {
          id: 'global-order',
          question: 'A stakeholder wants all events in strict global order. What do you say?',
          answer:
            'That needs one partition, which means one active consumer per group and the throughput of one broker. Ask what must really be in order. It is almost always events of one entity, and then a key per entity gives the needed order with full parallelism. If a report needs a global order, sort by timestamp there.',
          points: [
            'Order exists only within a partition',
            'Global order means one partition',
            'Usually order per entity is enough',
            'Key by that entity',
          ],
        },
        {
          id: 'choose-the-key',
          question: 'How do you choose the key for an event topic?',
          answer:
            'Start from what must stay in order, and pick the narrowest entity that covers it, such as the order ID. Check that the values are many and evenly used, so that no partition gets most of the load. If the topic is compacted, the key also defines which records replace each other. Leave it empty if nothing needs order.',
          points: [
            'Order requirement comes first',
            'Many, evenly used values',
            'Compaction works per key',
            'No key if no order is needed',
          ],
        },
      ],
    },
    {
      id: 'producers',
      title: 'Producers: acks, batches and idempotence',
      level: 'core',
      gist: 'A send is asynchronous, so the settings decide who must confirm it and your code decides what happens when it fails.',
      body: [
        '`send()` puts the record in a buffer and returns at once. A background thread collects records into batches for each partition. `linger.ms`, 5 by default since version 4.0, is how long it may wait to fill a batch, and `batch.size` is the upper limit. Bigger batches and compression raise throughput for a small delay.',
        '`acks` sets what counts as success. With `0` the producer does not wait. With `1` the partition leader has written the record, and it is lost if the leader fails before a follower has it. With `all`, the default, every **in-sync** replica has it.',
        'If a reply gets lost, the producer sends the batch again, which could store it twice. The **idempotent producer**, on by default, prevents that: the broker knows the producer’s ID and a sequence number per partition and drops the repeat. It also keeps the order when several requests are in flight.',
        'That protects only the producer’s **own retries**. If your code catches an error and calls `send()` again, or the process restarts and repeats its work, those are new records. After `delivery.timeout.ms`, two minutes by default, the producer gives up, and the callback or future is the only place where you learn that.',
      ],
      example: {
        title: 'Settings and the callback that matters',
        lang: 'java',
        code: `Properties p = new Properties();
p.put("bootstrap.servers", "kafka:9092");
p.put("acks", "all");                 // the default, stated on purpose
p.put("enable.idempotence", "true");  // the default as well
p.put("linger.ms", "20");             // wait longer to build bigger batches
p.put("compression.type", "zstd");    // the default is none

var record = new ProducerRecord<>("orders", orderId, payload);
producer.send(record, (metadata, error) -> {
  if (error != null) {
    log.error("order event not stored: {}", orderId, error);
    failedSends.increment();
  }
});

// On shutdown: wait for everything that is still in the buffer.
producer.close();`,
        note: 'Without the callback, a failed send leaves no trace. Without close or flush, records that are still in the buffer are lost when the process exits.',
      },
      trap: 'Calling `send().get()` for each record to be safe. It waits for a full round trip each time and sends batches of one. Send many, keep the futures, and check them together.',
      checks: [
        {
          id: 'acks-all',
          question: 'What does `acks=all` guarantee, and what does it not?',
          answer:
            'The leader replies once all replicas that are currently in sync have the record. If the others have dropped out, "all" can mean the leader alone, so set `min.insync.replicas` to 2 with three replicas. It also does not mean the data was flushed to disk. Kafka relies on having copies on several brokers.',
          points: [
            'All in-sync replicas, not all replicas',
            'Combine it with min.insync.replicas',
            'Replication, not a disk flush per write',
          ],
        },
        {
          id: 'idempotent-producer-scope',
          question:
            'The producer is idempotent, yet a topic contains the same business event twice. How?',
          answer:
            'Idempotence removes duplicates caused by the producer’s internal retries, using its ID and sequence numbers. If the application calls `send()` twice, because of its own retry, a repeated HTTP request or a restart, Kafka sees two records. Put a stable event ID in the record and let consumers ignore repeats.',
          points: [
            'Covers internal retries only',
            'An application retry is a new record',
            'Use a stable event ID',
            'Deduplicate at the consumer',
          ],
        },
      ],
    },
    {
      id: 'consumer-groups',
      title: 'Consumer groups and rebalancing',
      level: 'core',
      gist: 'Each partition is read by one member of a group at a time, and a rebalance hands partitions over when members come and go.',
      body: [
        'Within a group, a partition belongs to exactly one consumer, and one consumer can have several partitions. So the number of partitions is the **maximum useful number of consumers**. With 6 partitions and 8 consumers, two are idle.',
        'When a member joins, leaves or is considered dead, the group **rebalances**. A member is dead if its heartbeats stop, 45 seconds by default, or if it does not call `poll()` within `max.poll.interval.ms`, 5 minutes by default. The second case is the usual surprise. A slow batch makes the member lose its partitions while it is still working, and another member processes the same records.',
        'The older, "eager" way of rebalancing stops every consumer until partitions are assigned again. Cooperative assignment moves only the partitions that change owner. Version 4.0 added a new **consumer protocol** in which the broker computes the assignment and members change step by step. You turn it on with `group.protocol=consumer`. The default is still `classic` in 4.4.',
        'To reduce rebalances during deploys, give each instance a fixed `group.instance.id`. A member that comes back within the session timeout gets its partitions back without a rebalance.',
      ],
      trap: 'Scaling a slow consumer group beyond the number of partitions. The extra instances do nothing. Make the handler faster, process keys in parallel inside the consumer, or add partitions with their effect on keys in mind.',
      checks: [
        {
          id: 'rebalance-loop',
          question:
            'A group rebalances every few minutes, and records are processed again and again. What is your first suspicion?',
          answer:
            'Processing a batch takes longer than `max.poll.interval.ms`. The member is removed, its commit fails, another member starts from the old offset and is too slow as well. Lower `max.poll.records`, make the handler faster, for example with batched writes and timeouts on calls, or raise the interval. Heartbeats alone do not prevent this.',
          points: [
            'poll() not called in time',
            'The commit fails after the partitions are lost',
            'Fewer records per poll or faster work',
            'Heartbeats come from another thread',
          ],
        },
        {
          id: 'more-consumers-than-partitions',
          question:
            'A topic has 6 partitions. You go from 6 to 12 consumers in the group. What changes?',
          answer:
            'Nothing gets faster. Each partition goes to one member, so six are idle and only serve as standby. To gain parallelism, add partitions, which changes where keys go, or let each consumer process different keys in parallel. For independent tasks without order, a share group allows more consumers than partitions.',
          points: [
            'One owner per partition within a group',
            'The extra members are idle',
            'Add partitions or parallelize by key',
            'Share groups lift the limit without ordering',
          ],
        },
      ],
    },
    {
      id: 'delivery-semantics',
      title: 'Commits and delivery semantics',
      level: 'core',
      gist: 'The order of processing and committing decides whether a crash loses records or repeats them.',
      body: [
        'A committed offset means "the group is done with everything before this". Commit **before** processing, and a crash in between loses the record: at most once. Commit **after**, and a crash in between repeats it: **at least once**. For most systems the second is right, together with a handler that can be repeated safely.',
        'By default the client commits automatically every five seconds as part of `poll()`. It commits what earlier polls returned. If you handle all records before you poll again, that is at least once. If you pass records to other threads and poll on, offsets can be committed for work that has not been done, and a crash loses it.',
        'Make the handler **idempotent**. The best way is a write that has the same result the second time, such as an upsert with a version. The general way is a table of processed event IDs, written in the same database transaction as the effect.',
        '`auto.offset.reset` applies only when the group has no valid offset. The default `latest` starts at the end, so a new group ignores existing records. An offset can also be missing because the group was empty for more than seven days, the default for `offsets.retention.minutes`.',
      ],
      example: {
        title: 'Process each event once in effect',
        lang: 'sql',
        code: `BEGIN;

INSERT INTO processed_events (consumer, event_id)
VALUES ('billing', '019b3f00-0000-7000-8000-000000000001')
ON CONFLICT DO NOTHING;
-- INSERT 0 1  the first time: go on
-- INSERT 0 0  a repeat: skip the next statement

UPDATE accounts SET balance = balance - 80 WHERE id = 1;

COMMIT;
-- Commit the Kafka offset only after this point.`,
        note: 'The marker and the effect commit together. If the process dies before the offset commit, the record arrives again and the insert reports 0 rows. For an external call, send the event ID as an idempotency key.',
      },
      trap: 'Catching an exception in the handler, logging it and continuing. The next commit moves past the failed record, and it is lost without anyone deciding so.',
      checks: [
        {
          id: 'crash-before-commit',
          question:
            'A consumer wrote to the database and crashed before it committed the offset. What happens next?',
          answer:
            'Another member gets the partition and starts from the last committed offset, so it reads those records again and writes a second time. That is at-least-once delivery working as designed. The write must therefore be repeatable: an upsert, or an event ID stored in the same transaction as the effect.',
          points: [
            'The group resumes from the last commit',
            'Records are delivered again',
            'The effect must be idempotent',
            'Store the event ID with the effect',
          ],
        },
        {
          id: 'new-group-reads-nothing',
          question:
            'You deploy a new consumer group on a topic full of data, and it receives nothing. Why?',
          answer:
            'A group with no committed offset follows `auto.offset.reset`, which is `latest` by default, so it waits for new records. Set `earliest` if it should start with what is there. The same can happen to an old group that was stopped for longer than the offset retention, and then records are skipped without an error.',
          points: [
            'No committed offset for the group',
            'latest starts at the end',
            'earliest reads what is retained',
            'Offsets of empty groups expire',
          ],
        },
      ],
    },
    {
      id: 'replication',
      title: 'Replication, ISR and the controller',
      level: 'production',
      gist: 'A record is safe once all in-sync replicas have it, and min.insync.replicas sets how few of them you accept.',
      body: [
        'Each partition has a **leader** that takes all writes and **followers** that copy it. The followers that keep up are the in-sync replicas, the ISR. One that does not catch up within 30 seconds by default is removed from the set. Consumers only see **committed** records, those that every in-sync replica has.',
        'The common setup is three replicas, `min.insync.replicas=2` and `acks=all`. With one broker down, writes continue. With two down, the producer gets an error instead of a success that rests on a single copy. The setting is checked only for `acks=all`. The defaults are weaker: one replica and a minimum of 1.',
        'If all in-sync replicas are gone, you can wait for one to return, or let an outdated replica take over and **lose** the records it lacks. The second is unclean leader election, and it is off by default.',
        'Cluster metadata, such as which broker leads which partition, is kept by **controllers** that use the KRaft protocol. Version 4.0 removed ZooKeeper completely. A cluster that still uses it has to migrate to KRaft on a 3.x release first, and 3.9 is the recommended step. Run three or five controllers. A majority must be alive, so three tolerate one failure and five tolerate two.',
      ],
      table: {
        columns: ['Replicas / minimum, `acks=all`', 'One replica down', 'Two replicas down'],
        rows: [
          ['3 / 1', 'Writes continue', 'Writes continue on one copy, loss is possible'],
          ['3 / 2', 'Writes continue', 'Writes fail, stored data is kept'],
          ['3 / 3', 'Writes fail', 'Writes fail'],
          ['2 / 2', 'Writes fail', 'The partition is offline'],
        ],
      },
      trap: 'Setting `min.insync.replicas` equal to the replication factor for "maximum safety". Then a normal rolling restart of one broker stops all writes.',
      checks: [
        {
          id: 'min-isr',
          question: 'Why three replicas with `min.insync.replicas=2` and not 1 or 3?',
          answer:
            'With 1, `acks=all` succeeds when only the leader is left, and losing it loses confirmed data. With 3, one broker being restarted blocks writes. With 2, one broker may fail while writes go on, and every confirmed record is on at least two brokers. Below that, producers get an error and can retry.',
          points: [
            '1 allows a single copy',
            '3 blocks writes on any restart',
            '2 tolerates one failure safely',
            'Applies only with acks=all',
          ],
        },
        {
          id: 'unclean-election',
          question: 'What is unclean leader election, and when would you allow it?',
          answer:
            'Making a replica that was not in sync the leader because no in-sync one is available. The partition is writable again, but records the replica had not copied are lost, and consumers may have read them already. Allow it only where being available matters more than being complete, such as metrics. It is off by default.',
          points: [
            'An out-of-date replica becomes leader',
            'Confirmed records can be lost',
            'Availability over consistency',
            'Off by default',
          ],
        },
        {
          id: 'kraft',
          question: 'What replaced ZooKeeper in Kafka, and what does that change for you?',
          answer:
            'KRaft: a small group of controllers keeps the cluster metadata in a replicated log of its own. Since 4.0 it is the only mode. You run and secure one system instead of two, and plan for a majority of three or five controllers. A cluster on ZooKeeper must migrate on a 3.x release, normally 3.9, before it can move to 4.',
          points: [
            'Metadata lives in a Raft-based log',
            'ZooKeeper support was removed in 4.0',
            'Three or five controllers with a majority',
            'Migrate to KRaft before upgrading to 4',
          ],
        },
      ],
    },
    {
      id: 'retention-and-compaction',
      title: 'Retention and compaction',
      level: 'production',
      gist: 'Deletion keeps recent records, and compaction keeps the latest record of each key.',
      body: [
        'With `cleanup.policy=delete`, the default, Kafka removes old data by age (`retention.ms`, seven days) or by size (`retention.bytes`, no limit by default and counted **per partition**). It deletes whole **segments**, the files a partition consists of, so records can stay somewhat longer than the limit. A segment is closed at 1 GiB or after seven days by default, which matters on quiet topics.',
        'With `cleanup.policy=compact`, a background job removes records that have a newer record with the **same key**. At least the latest value of each key stays. A new consumer can read the topic from the start and rebuild the current state, for example a cache or a lookup table. Kafka stores consumer offsets in a compacted topic too.',
        'To delete a key, write a record with that key and a null value, a **tombstone**. It stays for 24 hours by default so that consumers can see it, and then disappears as well.',
        'Compaction never touches the active segment and runs only when enough of the log is outdated. So a compacted topic can hold several values per key at any time. A consumer has to handle that: the last one wins. The two policies can be combined.',
      ],
      example: {
        title: 'A compacted topic for current state',
        lang: 'bash',
        code: `kafka-topics.sh --bootstrap-server kafka:9092 --create \\
  --topic customer-profile \\
  --partitions 12 --replication-factor 3 \\
  --config min.insync.replicas=2 \\
  --config cleanup.policy=compact

# Written over time:            After compaction:
# offset 0  c1  {"plan":"free"}
# offset 1  c2  {"plan":"pro"}   offset 1  c2  {"plan":"pro"}
# offset 2  c1  {"plan":"pro"}   offset 2  c1  {"plan":"pro"}
# offset 3  c3  {"plan":"free"}
# offset 4  c3  null             offset 4  c3  null (removed later)`,
        note: 'Offsets do not change, so there are gaps. A consumer that starts from the beginning gets the current plan of every customer without the full history.',
      },
      trap: 'Using compaction on a topic of events, such as "item added" and "item removed" keyed by cart. Compaction keeps only the last event, and the state can no longer be rebuilt. Compact topics where each record holds the **full** current value.',
      checks: [
        {
          id: 'when-compaction',
          question: 'When do you use a compacted topic, and what must be true of the records?',
          answer:
            'When consumers need the current value per key and not the history: profiles, configuration, change data from a table. Every record needs a key and must carry the full state, because older ones disappear. Deletes are written as tombstones. Consumers still see several values per key, and the last one wins.',
          points: [
            'Latest value per key',
            'Records carry full state, not changes',
            'Tombstones delete',
            'Older values may still be seen',
          ],
        },
        {
          id: 'retention-surprise',
          question:
            'You set `retention.ms` to one hour, but day-old records are still in the topic. Why?',
          answer:
            'Kafka deletes whole segments, and only once the **newest** record in the segment is past the limit. A quiet topic that gets a few records an hour keeps adding to the same segment, which closes at 1 GiB or after seven days by default. So old records stay with the new ones. Set `segment.ms` lower as well, and treat retention as a minimum.',
          points: [
            'Deletion works per segment',
            'The newest record in it decides',
            'Lower segment.ms on quiet topics',
            'Not a precise deletion tool',
          ],
        },
      ],
    },
    {
      id: 'consumer-lag',
      title: 'Consumer lag',
      level: 'production',
      gist: 'Lag is the distance between the end of a partition and the group’s offset, and its shape tells you the cause.',
      body: [
        'Lag counts records, but users feel **time**. A lag of 100,000 is nothing at 50,000 records per second and a disaster at 10. Alert on how old the oldest unprocessed record is, or on lag that keeps growing, not on a fixed number.',
        'Always look **per partition**. If lag grows on all of them, the group is too slow or too small, or a dependency such as the database is slow. If it grows on one, suspect a hot key, a record that fails and is retried forever, or one sick consumer. If lag jumps in a saw-tooth pattern with restarts in the logs, the group is rebalancing.',
        'Then compare rates. If records arrive at 5,000 per second and the group handles 4,000, it never catches up. After an outage you need spare capacity: at 6,000 per second, a backlog of one hour takes five hours to clear.',
        'Most slow consumers wait for I/O, one record at a time. Writing a whole batch in one database statement usually helps more than adding instances.',
      ],
      example: {
        title: 'Lag per partition',
        lang: 'bash',
        code: `kafka-consumer-groups.sh --bootstrap-server kafka:9092 \\
  --describe --group billing

# Shortened, numbers are illustrative:
# TOPIC   PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG     CONSUMER-ID
# orders  0          881204          881210          6       billing-0
# orders  1          879915          879921          6       billing-0
# orders  2          412030          880455          468425  billing-1
# orders  3          880102          880109          7       billing-1`,
        note: 'Partition 2 is stuck while its consumer keeps up on partition 3. That rules out a slow machine and points to the records in partition 2: a hot key, or one record that always fails.',
      },
      trap: 'Moving the group’s offset to the end to make the alert go away. Those records are skipped for good, and no one has a list of them. If you have to do it, write down the offset range first so that it can be replayed.',
      checks: [
        {
          id: 'lag-all-vs-one',
          question: 'What does it tell you if lag grows on every partition compared with only one?',
          answer:
            'On every partition, the group as a whole is too slow: traffic rose, a deploy made the handler slower, or a shared dependency is struggling. On one, the cause is tied to its records or its consumer: a hot key, a record that keeps failing, or a stuck instance. Adding consumers can help only in the first case.',
          points: [
            'All: capacity or a shared dependency',
            'One: hot key, poison record or a stuck member',
            'Scaling helps only the first',
          ],
        },
        {
          id: 'catch-up-time',
          question:
            'Traffic is 5,000 records per second, your group can do 6,000, and it was down for an hour. When is it current again?',
          answer:
            'The backlog is 18 million records. Only the spare 1,000 per second reduces it, so it takes 18,000 seconds, or five hours. If that is too slow, add consumers up to the partition count, write in larger batches, or skip less important work. Check that retention is longer than outage plus catch-up time.',
          points: [
            'Backlog divided by spare capacity',
            '18,000,000 / 1,000 = 5 hours',
            'Consumers are capped by partitions',
            'Retention must cover the gap',
          ],
        },
      ],
    },
    {
      id: 'poison-messages',
      title: 'Poison messages and dead-letter topics',
      level: 'production',
      gist: 'A record that always fails blocks its partition, so decide in advance how often to try and where to put it.',
      body: [
        'A consumer reads a partition in order. If one record cannot be processed and you do not move on, everything behind it waits. If you skip it, it is lost. A **dead-letter topic** (DLQ) is the way out: write the record there with the reason, commit, and continue.',
        'First tell two kinds of failure apart. A **permanent** one, such as invalid data, fails every time, so send it to the DLQ at once. A **temporary** one, such as a database that is down, affects every record. Sending those to the DLQ empties the whole topic into it. Pause and retry with growing delays instead.',
        'Retrying in place blocks the partition. For long waits, copy the record to a **retry topic** that is consumed later. That gives up order: newer records with the same key overtake it. If order matters, keep the key blocked, or have the handler compare versions and ignore older updates.',
        'A DLQ without an owner is a slow way to lose data. Keep the original topic, partition, offset, key and error in the headers, alert when something arrives, and have a tested way to replay. Kafka does not do this for normal consumer groups. Kafka Connect has it for sink connectors, and version 4.4 adds it for share groups.',
      ],
      example: {
        title: 'What to do with a failed record',
        lang: 'text',
        code: `failure
|
+- the record can never succeed (bad schema, unknown type, broken rule)
|    -> dead-letter topic with error and origin, then commit
|
+- a dependency is down (timeout, connection refused, 503)
|    -> do not commit, pause the partition, retry with backoff
|       alert on the age of the oldest record
|
+- unclear, or only this record fails again and again
     -> a few attempts with backoff
        order needed for this key?
          no   -> retry topic, later the dead-letter topic
          yes  -> hold back this key, or dead-letter it
                  and every later record of the same key`,
        note: 'While you wait, pause the partition and keep calling poll. Sleeping in the handler for longer than max.poll.interval.ms gets the consumer removed from the group.',
      },
      trap: 'Leaving deserialization out of the error handling. If the client fails while decoding inside `poll()`, your handler never sees the record, and the consumer fails at the same offset after every restart. Read bytes and decode in your own code, or use an error-handling deserializer.',
      checks: [
        {
          id: 'dlq-or-retry',
          question:
            'The payment provider has been down for ten minutes. Should the affected records go to the dead-letter topic?',
          answer:
            'No. The records are fine, and the dependency is not. Every record would fail, and the whole stream would end up in the DLQ. Stop consuming by pausing the partitions, keep polling so that the group stays stable, and retry with backoff until the provider is back. Lag grows, which is what the log is there for.',
          points: [
            'Temporary failure, not a bad record',
            'Pause and back off',
            'Keep calling poll',
            'Kafka holds the backlog',
          ],
        },
        {
          id: 'retry-topic-order',
          question: 'What do you lose when you move failed records to a retry topic?',
          answer:
            'Order for that key. While the record waits, later ones for the same entity are processed, and then the retry applies an older change on top. Either hold back all records of that key, or put a version in each event and ignore anything older than the stored state. If each record stands alone, there is no problem.',
          points: [
            'Later records of the same key overtake it',
            'An old update may overwrite a new one',
            'Version check in the handler',
            'Fine for independent records',
          ],
        },
      ],
    },
    {
      id: 'schema-evolution',
      title: 'Schema evolution',
      level: 'production',
      gist: 'Old records stay in the log and old consumers keep running, so each schema change must work for a reader or writer you do not control.',
      body: [
        'Brokers do not check the content of records. If a producer renames a field, every consumer that needs it breaks, and the bad records remain in the topic for as long as they are retained. A **schema registry** moves that failure to the build or the producer: a new schema that breaks the agreed rule is rejected.',
        'The rules are about who reads what. **Backward** compatible means that the new schema can read data written with the previous one, so upgrade **consumers first**. **Forward** compatible means that the previous schema can read data written with the new one, so upgrade **producers first**. **Full** is both, and then the order does not matter.',
        'Backward is the default in Confluent’s registry. It compares with the previous version only, while the `_TRANSITIVE` variants compare with all of them. Use those if consumers replay old data.',
        'In practice: add optional fields with a default, never reuse or change the meaning of a field, and remove a field only when nobody reads it. For a change that cannot be compatible, create a new topic, write to both for a time, move the consumers and retire the old one.',
      ],
      table: {
        columns: ['Mode', 'Allowed (Avro)', 'Upgrade first'],
        rows: [
          ['`BACKWARD`', 'Delete fields, add fields with a default', 'Consumers'],
          ['`FORWARD`', 'Add fields, delete fields that have a default', 'Producers'],
          ['`FULL`', 'Add or delete only fields with a default', 'Any order'],
          ['`NONE`', 'Anything', 'Everything at the same moment'],
        ],
      },
      trap: 'Publishing your database rows as events. Every internal column becomes a promise to other teams, and renaming one breaks them. Define an event with only the fields that others need.',
      checks: [
        {
          id: 'backward-vs-forward',
          question:
            'Backward or forward compatibility: what is the difference, and who deploys first?',
          answer:
            'Backward: a consumer with the new schema can read old records, so consumers are upgraded first. Forward: a consumer with the old schema can read new records, so producers go first. With many consuming teams you do not control, forward or full fits better, since you cannot wait for all of them.',
          points: [
            'Backward: new reader, old data',
            'Forward: old reader, new data',
            'Consumers first or producers first',
            'Full when you control neither',
          ],
        },
        {
          id: 'rename-field',
          question:
            'You need to rename `amount` to `amount_cents` and change its unit. How do you do it safely?',
          answer:
            'Do not change the field in place. Add `amount_cents` as an optional field and fill both. Move each consumer to the new field and confirm that they have switched. Then stop writing `amount` once nobody reads it. Old records in the topic still have only `amount`, so anything that replays has to handle both.',
          points: [
            'Add, write both, move readers, remove',
            'Never change the meaning in place',
            'Replays still see old records',
            'Otherwise a new topic',
          ],
        },
      ],
    },
    {
      id: 'partition-count',
      title: 'Choosing the number of partitions',
      level: 'staff',
      gist: 'Pick enough partitions for the consumers you will need at peak, because adding more later moves keys and removing them is impossible.',
      body: [
        'Work from the slower side, which is almost always the consumer. If one consumer handles 500 records per second and the peak is 4,000, you need 8, and more for growth and for catching up after an outage. Then choose a number that divides well among instances, such as 12 or 24.',
        'You **cannot reduce** the number afterwards. You can add partitions, but then keys map differently, old records stay where they were, and the order per key is broken during the change. For topics with keys, starting a little too high is cheaper than growing later.',
        'More is not free. Each partition is a set of open files on every replica, a leader that must be moved when a broker fails, and a separate batch in the producer. The same traffic over more partitions means smaller batches and worse compression.',
        'If a keyed topic has to grow, the clean way is a **new topic** with the new count. Copy or replay the data, let consumers finish the old one, then switch. Records without a key, or that need no order, can simply get more partitions.',
      ],
      trap: 'Relying on automatic topic creation. The broker defaults are one partition and one replica, so the first send to a mistyped or forgotten topic creates something with no parallelism and no second copy. Create topics on purpose and turn `auto.create.topics.enable` off.',
      checks: [
        {
          id: 'size-a-topic',
          question: 'How do you decide how many partitions a new topic gets?',
          answer:
            'Measure what one consumer can process, divide the expected peak by it, and add room for growth and catch-up. Check the number against producer throughput and against how many different keys exist, since fewer keys than partitions leaves some empty. Prefer a little too many for keyed topics, because changing it later breaks the mapping.',
          points: [
            'Peak rate divided by rate per consumer',
            'Room for growth and catch-up',
            'Enough different keys',
            'Hard to change for keyed topics',
          ],
        },
        {
          id: 'grow-keyed-topic',
          question:
            'A keyed topic needs to go from 6 to 24 partitions. What breaks, and how do you migrate?',
          answer:
            'Most keys hash to another partition, while their older records stay where they are. For a time two consumers handle the same key, so order is lost, and state held per partition is wrong. Safer: create a new topic with 24, switch the producers, let consumers finish the old topic, then start on the new one.',
          points: [
            'Keys move, old records do not',
            'Order and local state break',
            'New topic, drain the old, switch',
            'No issue if order does not matter',
          ],
        },
      ],
    },
    {
      id: 'transactions',
      title: 'Transactions and what exactly-once covers',
      level: 'staff',
      gist: 'A Kafka transaction makes output records and input offsets commit together, but only inside Kafka.',
      body: [
        'Consider a service that reads a topic, computes and writes to another topic. A crash after writing and before committing the offset repeats the output. A **transaction** joins the two: the output records and the consumed offsets become visible together or not at all.',
        'Three settings are needed. The producer has a stable `transactional.id`. The offsets are sent through the producer, with auto-commit off. And everyone who reads the output uses `isolation.level=read_committed`, because the default, `read_uncommitted`, also returns records of aborted transactions.',
        'The `transactional.id` also **fences** old instances. When a new producer starts with the same ID, the old one can no longer commit, which covers a process that was only paused and wakes up again.',
        'The guarantee ends at Kafka’s border. A database write, an email or an HTTP call inside the loop is not part of the transaction and can happen twice. There you need an idempotent write, or you store the offset in the same database transaction as the result. The price of transactions is latency: `read_committed` consumers wait for the end of the transaction, and one that hangs holds them up until its timeout, 60 seconds by default.',
      ],
      example: {
        title: 'Consume, transform, produce',
        lang: 'java',
        code: `// producer: transactional.id=enricher-0
// consumer: enable.auto.commit=false, isolation.level=read_committed
producer.initTransactions();

while (running) {
  var records = consumer.poll(Duration.ofMillis(200));
  if (records.isEmpty()) continue;

  producer.beginTransaction();
  try {
    for (var r : records) {
      producer.send(new ProducerRecord<>("orders-enriched", r.key(), enrich(r)));
    }
    producer.sendOffsetsToTransaction(records.nextOffsets(), consumer.groupMetadata());
    producer.commitTransaction();
  } catch (ProducerFencedException e) {
    throw e;                      // another instance took over: stop
  } catch (KafkaException e) {
    producer.abortTransaction();
    throw e;                      // restart from the last committed offsets
  }
}`,
        note: 'After an abort the consumer’s position is already past these records, so the simplest correct reaction is to recreate both clients. Kafka Streams does all of this with processing.guarantee=exactly_once_v2.',
      },
      trap: 'Saying "we use exactly-once, so we do not need idempotency" when the consumer writes to PostgreSQL. The Kafka transaction does not include PostgreSQL.',
      checks: [
        {
          id: 'exactly-once-scope',
          question: 'Is exactly-once delivery real? Explain what Kafka offers.',
          answer:
            'Within Kafka, yes in effect: read from topics, write to topics, and commit offsets in one transaction, read with `read_committed`. A step may run twice internally, but only one result becomes visible. As soon as the effect is outside, such as a database or an email, it is at least once, and the receiver has to remove duplicates.',
          points: [
            'Output and offsets commit together',
            'Consumers need read_committed',
            'Work may repeat, the result does not',
            'External effects need idempotency',
          ],
        },
        {
          id: 'transaction-visibility',
          question:
            'After you turned on transactions, downstream consumers see higher latency. Why?',
          answer:
            'With `read_committed`, a consumer reads only up to the first transaction that is still open. Records become visible when the producer commits, so the time between commits is added, and one hanging transaction blocks everything behind it in that partition. Commit more often, and lower `transaction.timeout.ms`, at the price of more overhead.',
          points: [
            'Reads stop at the first open transaction',
            'The commit interval adds latency',
            'A hanging transaction blocks the partition',
            'Shorter transactions cost more overhead',
          ],
        },
      ],
    },
    {
      id: 'outbox-and-cdc',
      title: 'Outbox and change data capture',
      level: 'staff',
      gist: 'A database and Kafka cannot commit together, so write the event into the database first and copy it to Kafka afterwards.',
      body: [
        'Saving an order and then sending an event is a **dual write**. If the process dies in between, the order exists and nobody hears of it. The other way round, an event announces an order that was rolled back. Retrying does not help, because the process that would retry is gone.',
        'With the **outbox** pattern, the event is a row in an `outbox` table, written in the same transaction as the order. A separate relay publishes the rows. If it crashes after sending and before remembering that, it sends again. So delivery is at least once, and consumers need the event ID to ignore repeats.',
        'The relay can **poll** the table or read the database’s log. **Change data capture** (CDC) tools such as Debezium do the second: they follow the write-ahead log, so they see every commit in commit order and add no queries to the table. In return you run another system, and in PostgreSQL its replication slot keeps the log on disk while the tool is down.',
        'You can also apply CDC directly to business tables, which needs no code in the service. But then the table layout is your public interface. The outbox lets you publish an event that you designed.',
      ],
      example: {
        title: 'The polling mistake that loses events',
        lang: 'sql',
        code: `-- The order and its event, in one transaction.
BEGIN;
INSERT INTO orders (id, customer_id, total) VALUES (42, 7, 99.00);
INSERT INTO outbox (aggregate_id, type, payload)
VALUES ('42', 'OrderPlaced', '{"orderId": 42, "total": 99.00}');
COMMIT;

-- WRONG relay: remembers the highest ID it has seen.
SELECT * FROM outbox WHERE id > 1 ORDER BY id;

-- Transaction A takes id 1 and is slow. B takes id 2 and commits.
-- The relay sees only id 2 and remembers 2. Then A commits id 1.
-- "id > 2" never finds it.

-- Better: one relay process that deletes what it has sent.
SELECT * FROM outbox ORDER BY id LIMIT 100;
-- send all, wait for the acks, then:
DELETE FROM outbox WHERE id = ANY ($1);`,
        note: 'IDs are assigned at insert, but rows appear at commit. Deleting sent rows does not depend on that order. Use aggregate_id as the record key, so that events of one order stay in sequence.',
      },
      trap: 'Sending to Kafka inside the database transaction and calling it atomic. If the commit then fails, the event is already out. And while Kafka is slow, the transaction stays open and holds its locks.',
      checks: [
        {
          id: 'dual-write',
          question:
            'Why not save to the database and then call `send()`, with a retry if it fails?',
          answer:
            'The process can die between the two, and then no code is left to retry. The order is stored and the event is lost, with no error anywhere. Sending first has the opposite problem. The outbox makes both a single database transaction, and a relay that can restart delivers the event at least once.',
          points: [
            'A crash between the writes loses the event',
            'Reversing the order announces false events',
            'The outbox row commits with the data',
            'The relay gives at-least-once',
          ],
        },
        {
          id: 'outbox-vs-cdc',
          question: 'Outbox table or CDC on the business tables: which do you prefer?',
          answer:
            'For events other teams use, an outbox: you define a stable event with business meaning, separate from the table layout. CDC on tables suits copying data to search or a warehouse, where the rows themselves are wanted and no service code should change. They combine well, with CDC reading the outbox table as the relay.',
          points: [
            'Outbox: a designed event contract',
            'Table CDC exposes the layout',
            'CDC suits replication of data',
            'CDC can serve as the outbox relay',
          ],
        },
      ],
    },
    {
      id: 'when-not-kafka',
      title: 'When not to use Kafka',
      level: 'staff',
      gist: 'Kafka pays off with high volume, several readers or replay, and is a heavy way to run background jobs.',
      body: [
        'Ask what you need. If one service hands **tasks** to workers, you want each task acknowledged, retried and delayed on its own. Classic consumer groups do not work that way, because an offset covers everything before it and one slow task holds up its partition. A queue such as SQS or RabbitMQ, or a table in the database you already have, does this with less effort.',
        'Kafka earns its cost when **several teams** read the same stream, when you need to **replay** history, when order per key matters at high volume, or when a stream processor builds on it. A request that needs an answer belongs in an HTTP or RPC call.',
        'The gap to queues has become smaller. **Share groups**, ready for production since version 4.2, let several consumers read one partition, acknowledge records one by one and count delivery attempts, 5 by default. They give up order. They make sense if you already run Kafka, and are not a reason to introduce it.',
        'Count the running cost honestly: brokers and controllers, upgrades, schemas, monitoring of lag, and people who understand rebalancing. A managed service removes part of that, but not the design work on keys, partitions and idempotency.',
      ],
      table: {
        columns: ['You need', 'Good fit'],
        rows: [
          ['Background jobs for one application', 'Database table with `SKIP LOCKED`, or a queue'],
          ['Delays, priorities or retries per task', 'SQS or RabbitMQ'],
          ['One event read by many teams, with replay', 'Kafka'],
          ['Ordered events per entity at high volume', 'Kafka'],
          ['An answer now', 'HTTP or RPC'],
          ['Queue-style work on an existing Kafka', 'Share groups'],
        ],
      },
      trap: 'Introducing Kafka to "decouple" two services that one team owns and deploys together. You get asynchronous failures and a cluster to run, and the services still depend on each other’s data.',
      checks: [
        {
          id: 'kafka-for-jobs',
          question: 'A team wants Kafka for sending 20,000 emails a day. What do you advise?',
          answer:
            'Not Kafka. That is about one email every four seconds, with a single consumer, and each task needs its own retry and delay. A job table in their database, filled in the same transaction as the data, or a managed queue does it with nothing new to operate. Revisit if other teams need the same events or replay.',
          points: [
            'Very low volume and one reader',
            'Tasks need individual retries',
            'A job table or managed queue is enough',
            'Name what would change the answer',
          ],
        },
        {
          id: 'share-groups',
          question:
            'What do share groups add, and what do you give up compared with a consumer group?',
          answer:
            'Several consumers can take records from the same partition, so you can have more consumers than partitions. Each record is locked for a time, then acknowledged, released or rejected, and delivery attempts are counted. You give up order within the partition. Use them for independent tasks, and a consumer group when order per key matters.',
          points: [
            'More consumers than partitions',
            'Acknowledgement per record',
            'Delivery attempts are counted',
            'No ordering',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Answer with the partition, not with the topic',
      detail:
        'Order, lag, hot spots, scaling limits and data loss are all properties of a partition. Candidates who say "this partition" when they describe a problem sound as if they have run Kafka, and they usually find the cause sooner.',
    },
    {
      title: 'Assume that everything arrives twice',
      detail:
        'Retries, rebalances, outbox relays and replays all produce repeats. A stable event ID and a handler that ignores repeats solve most of them at once, and cost far less than trying to prevent each one.',
    },
    {
      title: 'The defaults are safe for producers, not for topics',
      detail:
        'Since the 3.x releases a producer waits for all in-sync replicas and is idempotent by default. But a topic created with broker defaults still has one replica and a minimum of one. Check both sides before you say that no data can be lost.',
    },
  ],
};
