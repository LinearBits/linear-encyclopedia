import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'postgresql',
  reviewed: '2026-12',
  scope: 'PostgreSQL 18, with what changed in PostgreSQL 19 noted. Examples ran on 18.',
  model:
    'PostgreSQL never changes a row in place. An update writes a new version, and each query decides from its snapshot which version it may see. Readers and writers therefore do not block each other, but old versions pile up until VACUUM removes them. Most PostgreSQL questions come back to three things: who can still see an old version, who is waiting for a lock, and how many pages the plan has to read.',
  concepts: [
    {
      id: 'mvcc',
      title: 'Row versions and snapshots',
      level: 'core',
      gist: 'Every update writes a new copy of the row, and a snapshot decides which copy each query sees.',
      body: [
        'Each stored row version carries two transaction IDs: `xmin`, which created it, and `xmax`, which deleted, replaced or locked it. A **snapshot** records which transactions had committed when it was taken. A query sees a version if its creator is committed in the snapshot and its deleter is not. This is multiversion concurrency control, or MVCC.',
        'An `UPDATE` therefore marks the old version and inserts a new one, even if you change a single integer. A `DELETE` only marks. An aborted transaction leaves its versions behind as garbage, so a rollback is quick and undoes nothing on disk.',
        'The benefit is that **readers do not block writers and writers do not block readers**. A report running for ten minutes keeps seeing the data as of its snapshot. Only two writers of the same row have to wait for each other.',
        'The cost is dead versions, called dead tuples. The indexes point at them too. They can be removed only when no snapshot anywhere can still see them, which is why one forgotten transaction affects the whole database.',
      ],
      example: {
        title: 'Watch a version change',
        lang: 'sql',
        code: `CREATE TABLE t (id int PRIMARY KEY, v text);
INSERT INTO t VALUES (1, 'a');
SELECT ctid, xmin, xmax, v FROM t;   -- (0,1) | 1342 |    0 | a

UPDATE t SET v = 'b' WHERE id = 1;
SELECT ctid, xmin, xmax, v FROM t;   -- (0,2) | 1343 |    0 | b

BEGIN; UPDATE t SET v = 'c' WHERE id = 1; ROLLBACK;
SELECT ctid, xmin, xmax, v FROM t;   -- (0,2) | 1343 | 1344 | b`,
        note: 'ctid is the physical position: page 0, slot 2 after the update. After the rollback the row still shows xmax 1344, but that transaction aborted, so the version stays visible.',
      },
      trap: 'Updating rows that do not change, as in `UPDATE users SET active = true` over the whole table. Every row gets a new version, new WAL and possibly new index entries. Add `WHERE active IS DISTINCT FROM true`.',
      checks: [
        {
          id: 'what-update-writes',
          question: 'You update one integer in a wide row. What does PostgreSQL write?',
          answer:
            'A whole new row version, with the old one marked by the updating transaction’s ID. Large values stored out of line in TOAST are reused if they did not change. Indexes get new entries too, unless it is a heap-only update. The change is logged in the WAL, and the old version waits for cleanup.',
          points: [
            'A new version, not an in-place edit',
            'The old version is marked with xmax',
            'New index entries unless the update is HOT',
            'Dead version cleaned up later',
          ],
        },
        {
          id: 'readers-and-writers',
          question: 'A long report reads a table that is being updated heavily. Who blocks whom?',
          answer:
            'Nobody. The report reads the versions its snapshot can see, and the writers add new ones. Only two writers of the same row wait for each other. The hidden cost is cleanup: versions that died after the report’s snapshot must be kept until it ends, so the table grows.',
          points: [
            'Reads use a snapshot and take no row locks',
            'Writers of the same row wait for each other',
            'The old snapshot holds back cleanup',
          ],
        },
      ],
    },
    {
      id: 'vacuum',
      title: 'VACUUM, bloat and wraparound',
      level: 'core',
      gist: 'VACUUM makes the space of dead rows reusable, keeps the visibility map current and freezes old rows before transaction IDs run out.',
      body: [
        'Plain `VACUUM` removes dead versions from the table and its indexes and marks the space as free **for that table**. It does not shrink the file, except when pages at the very end are empty. So after a large delete the disk usage stays the same and new rows fill the gaps. Space that dead rows and gaps take beyond the normal level is **bloat**.',
        'Autovacuum starts on a table when dead rows pass 50 plus 20% of the table by default, with an upper limit of 100 million rows since version 18. On large, busy tables 20% is far too late, so lower `autovacuum_vacuum_scale_factor` for those tables. Never turn autovacuum off.',
        'VACUUM cannot remove a version that some snapshot might still need. Four things hold that line back: a long transaction, a session that is **idle in transaction**, a forgotten prepared transaction, and a replication slot or a standby with `hot_standby_feedback` that needs old rows. If autovacuum keeps running and dead rows stay, look for one of these.',
        'Transaction IDs are 32 bits and are compared in a circle, so a row older than about two billion transactions would seem to come from the future. VACUUM **freezes** old rows to mark them as visible to everyone. If freezing falls too far behind, PostgreSQL refuses new write transactions rather than lose data.',
        'To give space back to the operating system you have to rewrite the table. `VACUUM FULL` does that while blocking all access. PostgreSQL 19 adds `REPACK (CONCURRENTLY)`, which needs the exclusive lock only for the final swap. Before 19, people use the `pg_repack` extension.',
      ],
      example: {
        title: 'An old snapshot stops cleanup',
        lang: 'sql',
        code: `-- Session A, left open:
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM other_table;

-- Session B:
UPDATE vv SET n = 1;       -- 1,000 rows
VACUUM (VERBOSE) vv;
-- tuples: 0 removed, 2000 remain, 1000 are dead but not yet removable

-- After session A commits:
VACUUM (VERBOSE) vv;
-- tuples: 1000 removed, 1000 remain, 0 are dead but not yet removable`,
        note: 'Session A never touched vv. Its snapshot is old enough to need the previous versions in theory, and that is enough to keep them.',
      },
      trap: 'Running `VACUUM FULL` on a production table to "fix bloat". It blocks reads as well as writes for as long as the rewrite takes, and the table bloats again if the cause is still there.',
      checks: [
        {
          id: 'delete-frees-nothing',
          question:
            'You deleted 80% of a table and ran `VACUUM`, but disk usage did not change. Why?',
          answer:
            'VACUUM makes the space reusable for new rows of that table. It returns space to the operating system only if the last pages are empty. To shrink the file, rewrite the table: `VACUUM FULL` with an outage, or `pg_repack` or `REPACK (CONCURRENTLY)` in version 19 with a short lock. If the table will grow again, leave it.',
          points: [
            'Space is reused, not returned',
            'Only empty pages at the end are cut off',
            'A rewrite is needed to shrink',
            'Often not worth doing',
          ],
        },
        {
          id: 'dead-rows-stay',
          question:
            'Autovacuum runs on a table again and again, yet the number of dead rows keeps rising. What do you check?',
          answer:
            'Something still holds an old snapshot. Check `pg_stat_activity` for the oldest `backend_xmin`, especially sessions idle in transaction, then `pg_prepared_xacts`, replication slots, and standbys with `hot_standby_feedback`. End the holder, and set `idle_in_transaction_session_timeout`. Tuning autovacuum does not help until that is gone.',
          points: [
            'VACUUM keeps rows any snapshot may need',
            'Long or idle transactions',
            'Prepared transactions and replication slots',
            'Remove the holder before tuning',
          ],
        },
        {
          id: 'wraparound',
          question: 'What is transaction ID wraparound, and what do you do if the warnings start?',
          answer:
            'IDs are 32 bits and compared in a circle, so rows must be frozen before they are about two billion transactions old. Otherwise PostgreSQL stops accepting writes to protect them. Find what blocks freezing, such as old transactions, prepared transactions or slots, remove it, then run a plain `VACUUM` on the oldest tables. Alert on `age(relfrozenxid)` long before that.',
          points: [
            '32-bit IDs in a circular space',
            'Freezing marks rows as visible to all',
            'Writes stop before data is lost',
            'Remove blockers, then plain VACUUM',
            'Monitor age(relfrozenxid)',
          ],
        },
      ],
    },
    {
      id: 'index-types',
      title: 'Index types and when each fits',
      level: 'core',
      gist: 'Choose the index by the question: order and ranges, values inside a value, overlap and distance, or a huge table in physical order.',
      body: [
        '**B-tree** is the default and covers equality, ranges and sorting. It is the right answer unless the operator you need is not one of those.',
        "**GIN** is an inverted index: it stores each element once with the list of rows that contain it. Use it for `jsonb` containment, arrays, full-text search and, with the `pg_trgm` extension, `LIKE '%text%'`. Reads are fast and writes are more expensive, because one row can add many entries.",
        '**GiST** handles data where "overlaps", "contains" or "nearest" is the question, such as ranges and geometry. It also backs exclusion constraints, which can say "no two bookings of one room may overlap".',
        '**BRIN** stores only a summary, such as the lowest and highest value, for each block range. It is tiny and works when the physical order of the table follows the column, as with timestamps in an append-only log. If rows are updated or inserted out of order, every range covers everything and the index is useless. **Hash** indexes only support equality, and a B-tree does that well too.',
      ],
      table: {
        columns: ['Query', 'Index', 'Note'],
        rows: [
          [
            '`status = $1 ORDER BY created_at`',
            'B-tree on `(status, created_at)`',
            'Finds and sorts in one step',
          ],
          [
            '`body @> \'{"type":"refund"}\'`',
            'GIN on the `jsonb` column',
            'Containment, not `->>` equality',
          ],
          ["`name ILIKE '%ann%'`", 'GIN with `gin_trgm_ops`', 'Needs the `pg_trgm` extension'],
          ['`during && $1`', 'GiST on a range column', 'Overlap, exclusion constraints'],
          [
            '`at BETWEEN $1 AND $2` on a huge log',
            'BRIN on `at`',
            'Only if rows are stored in time order',
          ],
        ],
      },
      trap: "Creating a GIN index on a `jsonb` column and querying it with `body->>'type' = 'refund'`. The default operator class supports `@>`, the key-exists operators and jsonpath matches, not `->>`, so the planner scans the table.",
      checks: [
        {
          id: 'substring-search',
          question:
            "`WHERE name ILIKE '%ann%'` scans the whole table despite a B-tree on `name`. What do you do?",
          answer:
            'A B-tree is sorted from the first character, so it cannot help when the start is unknown. Install `pg_trgm` and create a GIN index with `gin_trgm_ops`. It indexes three-character pieces and finds rows that contain them. For search by words with ranking, use full-text search instead.',
          points: [
            'B-tree needs a known prefix',
            'pg_trgm with a GIN index',
            'Full-text search for words and ranking',
          ],
        },
        {
          id: 'brin-vs-btree',
          question: 'When does a BRIN index beat a B-tree, and what makes it useless?',
          answer:
            'On a very large table whose rows are stored in the order of the column, like an append-only log by time. It keeps one summary per block range, so in a test with a million rows it took 24 kB against 21 MB for the B-tree. It is useless when values are scattered, because then every block range may match.',
          points: [
            'Large, append-only, physically ordered table',
            'Summaries per block range, so tiny',
            'Scattered values defeat it',
            'Poor for finding single rows',
          ],
        },
      ],
    },
    {
      id: 'btree-design',
      title: 'Composite, partial and covering indexes',
      level: 'core',
      gist: 'Order the columns by how the query uses them, index only the rows it needs, and add columns so that the table need not be read.',
      body: [
        'In a **composite** index, put the columns tested with `=` first, then one column for a range or for the sort. An equality on the leading columns plus a range on the next one is what limits the part of the index that is read. Conditions on later columns are only checked along the way.',
        'Since version 18 a B-tree can use a **skip scan**: with an index on `(region, created_at)` and a filter on `created_at` alone, it repeats the search for each region. That pays off when the skipped column has few distinct values. It saves a second index in some cases, but it does not replace choosing the right order.',
        'A **partial** index has a `WHERE` clause and contains only the matching rows. If 2% of a million events are open, the index over the open ones is small, cheap to maintain and quick to scan. The query’s condition has to imply the index’s condition, and the planner must be able to see that at planning time.',
        'A **covering** index adds columns with `INCLUDE` so that the query can be answered from the index alone, which is called an index-only scan. Included columns are not used for searching. They make the index bigger, so add only narrow ones for a query you know is hot.',
      ],
      example: {
        title: 'Three indexes, three reasons',
        lang: 'sql',
        code: `-- Equality first, then the sort column.
CREATE INDEX ON events (account_id, created_at);

-- Only the 2% of rows that are open: 456 kB.
-- The same index over all rows, (status, created_at), took 30 MB.
CREATE INDEX ON events (created_at) WHERE status = 'open';

-- Answers "status by account" without reading the table.
CREATE INDEX ON events (account_id) INCLUDE (status);

-- Uniqueness for part of the table: one active plan per account.
CREATE UNIQUE INDEX ON plans (account_id) WHERE cancelled_at IS NULL;`,
        note: 'Sizes are from a table with 1,000,000 rows. The last index is also a constraint: it allows any number of cancelled plans and one that is active.',
      },
      trap: 'Expecting a partial index to be used for `status = $1` in a prepared statement. If PostgreSQL uses a generic plan, it does not know the value is `open` and cannot prove that the index covers the rows. Write the constant in the query.',
      checks: [
        {
          id: 'partial-index-use',
          question:
            'A jobs table has 50 million finished rows and 2,000 pending ones. Which index do you create for the worker query, and what is the catch?',
          answer:
            "A partial index on the ordering column with `WHERE state = 'pending'`. It holds only 2,000 entries and finished rows never enter it. The query has to contain a condition that implies the predicate in a form the planner recognizes, so write `state = 'pending'` as a constant and not as a parameter.",
          points: [
            'Partial index over pending rows',
            'Small and cheap to maintain',
            'The query must imply the predicate',
            'Parameters in a generic plan do not match',
          ],
        },
        {
          id: 'include-vs-key',
          question:
            'What is the difference between a key column and an `INCLUDE` column in an index?',
          answer:
            'Key columns define the sort order, so they can limit the search, provide the `ORDER BY` and enforce uniqueness. `INCLUDE` columns are only stored in the entries so that an index-only scan can return them. Put a column in the key if you search or sort by it, and in `INCLUDE` if you only select it.',
          points: [
            'Keys define order and search',
            'INCLUDE is payload for index-only scans',
            'Uniqueness covers only the key columns',
          ],
        },
      ],
    },
    {
      id: 'explain',
      title: 'EXPLAIN and row estimates',
      level: 'core',
      gist: 'Compare estimated and actual rows at each node, because the planner’s choices are only as good as its estimates.',
      body: [
        '`EXPLAIN (ANALYZE, BUFFERS)` runs the query and shows, for each node, the rows it expected, the rows it got, the time and the 8 kB pages touched. `shared hit` pages were in PostgreSQL’s cache and `read` pages were not. Since version 18, `ANALYZE` includes the buffer numbers by default. Pages are steadier than time, since time depends on what is cached.',
        'Estimates come from statistics that `ANALYZE` gathers by sampling each column. The planner then assumes that conditions are **independent** and multiplies their probabilities. City and postcode are not independent, so the estimate comes out far too low. A low estimate makes a nested loop look cheap.',
        '`CREATE STATISTICS` tells the planner to measure the columns together. For a column with an uneven distribution, raise its statistics target. After a bulk load, run `ANALYZE` yourself instead of waiting for autovacuum.',
        'Look for memory too. `Sort Method: external merge Disk` means that a sort did not fit in `work_mem`, which is 4 MB by default. Raise it for that session or role. The limit applies to **each** sort or hash in each connection, so a large global value multiplied by many sessions can exhaust the server.',
      ],
      example: {
        title: 'Two correlated columns',
        lang: 'sql',
        code: `EXPLAIN ANALYZE SELECT * FROM addr
WHERE city = 'city7' AND zip = 'zip7';
-- Seq Scan on addr  (... rows=1 ...) (actual ... rows=100.00 loops=1)

CREATE STATISTICS addr_dep (dependencies) ON city, zip FROM addr;
ANALYZE addr;

EXPLAIN ANALYZE SELECT * FROM addr
WHERE city = 'city7' AND zip = 'zip7';
-- Seq Scan on addr  (... rows=99 ...) (actual ... rows=100.00 loops=1)`,
        note: 'The query is no faster by itself. But a join above this node is now planned for about 100 rows instead of 1, and that can change the join method.',
      },
      trap: 'Turning off nested loops with `enable_nestloop = off` to fix one query. It hides the bad estimate and hurts every other query in the session. Use it only as a test to see what the other plan would cost.',
      checks: [
        {
          id: 'estimate-off-by-1000',
          question:
            'A plan node estimates 1 row and returns 80,000. Why might that happen, and why does it matter?',
          answer:
            'Statistics are out of date, or the filter combines correlated columns that the planner treats as independent, or it uses an expression it has no statistics for. It matters because every node above is planned for 1 row, typically as a nested loop that then runs 80,000 times. Run `ANALYZE`, then add extended statistics.',
          points: [
            'Stale statistics',
            'Correlated columns treated as independent',
            'Wrong join method above the node',
            'ANALYZE, then CREATE STATISTICS',
          ],
        },
        {
          id: 'work-mem',
          question: 'A sort shows `external merge Disk: 150MB`. Do you raise `work_mem` globally?',
          answer:
            'No. The limit applies to each sort or hash operation in each connection, so 200 MB across hundreds of sessions can exhaust memory. Raise it for that role or transaction with `SET LOCAL`. First check whether an index could return the rows already sorted, or whether fewer columns or rows would do.',
          points: [
            'The sort spilled to disk',
            'work_mem is per operation, not per server',
            'Set it for one role or transaction',
            'An index may remove the sort',
          ],
        },
      ],
    },
    {
      id: 'hot-updates',
      title: 'HOT updates and the visibility map',
      level: 'production',
      gist: 'An update can skip every index if no indexed column changes and the page has room, and an index-only scan depends on VACUUM.',
      body: [
        'Normally a new row version needs a new entry in every index, even in indexes whose columns did not change. A **heap-only tuple** (HOT) update avoids that. It is possible when the update changes no indexed column (BRIN indexes do not count) and the new version fits on the same page. The old index entry then leads to the page, and a short chain leads to the current version. Dead versions in the chain can be removed without waiting for VACUUM.',
        'So one extra index can make a table slower in a surprising way. If you index `last_seen_at` and every request updates it, none of those updates can be HOT, and each one writes to all the indexes. A lower `fillfactor`, for example 90, leaves room on each page and makes HOT updates more likely.',
        'Indexes do not store visibility. An **index-only scan** first checks the **visibility map**, which marks pages where every row is visible to everyone. For other pages it has to fetch the row. VACUUM maintains that map, so on a table with heavy updates the plan can say "Index Only Scan" and still read the table. The plan shows this as `Heap Fetches`.',
      ],
      example: {
        title: 'One index ends HOT updates',
        lang: 'sql',
        code: `-- h has 1,000 rows, fillfactor 50 and an index on id only.
UPDATE h SET n = n + 1;
SELECT n_tup_upd, n_tup_hot_upd
FROM pg_stat_user_tables WHERE relname = 'h';   -- 1000 | 1000

CREATE INDEX ON h (n);
UPDATE h SET n = n + 1;
SELECT n_tup_upd, n_tup_hot_upd
FROM pg_stat_user_tables WHERE relname = 'h';   -- 2000 | 1000`,
        note: 'All of the first 1,000 updates were heap-only. After n was indexed, none of the next 1,000 were.',
      },
      trap: 'Adding an index on a column such as `updated_at` for a rare admin query. Every update of the table now pays for it in all indexes, in WAL and in cleanup.',
      checks: [
        {
          id: 'index-broke-hot',
          question:
            'After adding one index, write latency and WAL volume went up far more than one index should cost. Why?',
          answer:
            'The new index covers a column that is updated often. Updates that used to be heap-only now need new entries in every index, not only the new one. Compare `n_tup_hot_upd` with `n_tup_upd` before and after. Drop the index or make it partial, and consider a lower fillfactor.',
          points: [
            'HOT needs all indexed columns unchanged',
            'Losing it adds writes to every index',
            'Check n_tup_hot_upd',
            'Drop the index or lower the fillfactor',
          ],
        },
        {
          id: 'index-only-heap-fetches',
          question:
            'A plan says "Index Only Scan" but reports many heap fetches. What is going on?',
          answer:
            'Index entries do not say whether a row is visible. For pages that are not marked all-visible in the visibility map, the scan has to read the table. The marks are lost when a page changes, and VACUUM sets them again. Vacuum the table more often if this query matters.',
          points: [
            'Visibility is not stored in the index',
            'The visibility map lets the scan skip the table',
            'Updates clear it, VACUUM sets it',
            'More frequent autovacuum helps',
          ],
        },
      ],
    },
    {
      id: 'isolation',
      title: 'Isolation levels as PostgreSQL implements them',
      level: 'production',
      gist: 'Read Committed takes a new snapshot per statement, Repeatable Read keeps one per transaction, and Serializable also watches reads.',
      body: [
        '**Read Committed** is the default. Each statement gets its own snapshot, so two identical selects in one transaction can differ. When an `UPDATE` meets a row that another transaction has just changed, it waits, then checks its `WHERE` clause again on the **new** version. That is why `SET balance = balance - 80 WHERE balance >= 80` is safe under concurrency.',
        '**Repeatable Read** takes one snapshot at the first statement and keeps it. This is snapshot isolation, so it also prevents phantoms, which the SQL standard does not require at this level. If it tries to change a row that someone else changed after the snapshot, it fails with "could not serialize access due to concurrent update".',
        '**Serializable** works the same way and also tracks which data was read. If the outcome might not match any one-at-a-time order, it cancels a transaction. It does this without blocking readers. In return you must be ready to retry, and every transaction that takes part in the rule should run at this level.',
        'Read Uncommitted behaves like Read Committed: PostgreSQL never shows uncommitted data. Sequences are the exception to rollback. A number taken by an aborted transaction is not given back, so generated IDs have gaps.',
      ],
      table: {
        columns: ['Level', 'Snapshot', 'Conflicting write', 'Still possible'],
        rows: [
          [
            'Read Committed',
            'Per statement',
            'Waits, then re-checks the row',
            'Lost update in read-then-write code',
          ],
          ['Repeatable Read', 'Per transaction', 'Error, retry', 'Write skew'],
          [
            'Serializable',
            'Per transaction, reads tracked',
            'Error, retry',
            'Nothing among serializable transactions',
          ],
        ],
      },
      trap: 'Turning on Repeatable Read or Serializable without a retry loop. The database now reports conflicts it used to let through, and users see them as random 500 errors. Retry on SQLSTATE `40001` and `40P01`.',
      checks: [
        {
          id: 'update-recheck',
          question:
            'Two sessions run `UPDATE accounts SET balance = balance - 80 WHERE id = 1 AND balance >= 80` on a balance of 100. What happens at Read Committed?',
          answer:
            'The second waits for the first one’s row lock. After the commit it re-evaluates its `WHERE` clause on the new version, where the balance is 20, finds no match and updates 0 rows. The balance never goes negative. The application has to treat zero updated rows as "insufficient funds".',
          points: [
            'The second session waits on the row lock',
            'WHERE is checked again on the new version',
            'UPDATE 0, no overdraft',
            'The application checks the row count',
          ],
        },
        {
          id: 'repeatable-read-phantoms',
          question:
            'How does PostgreSQL’s Repeatable Read differ from what the SQL standard describes?',
          answer:
            'It is snapshot isolation. All statements see the data as of the first one, so phantoms do not appear, although the standard would allow them. A write to a row changed since then fails with a serialization error instead of waiting and continuing. Write skew is still possible, which is what Serializable adds.',
          points: [
            'One snapshot for the whole transaction',
            'No phantoms',
            'Concurrent update gives an error to retry',
            'Write skew remains',
          ],
        },
      ],
    },
    {
      id: 'locks-and-migrations',
      title: 'Locks and lock queues in migrations',
      level: 'production',
      gist: 'A migration that waits for its lock makes everyone behind it wait too, so set a timeout and split slow steps out of the lock.',
      body: [
        'A plain `SELECT` takes the weakest table lock, and only `ACCESS EXCLUSIVE` conflicts with it. Many forms of `ALTER TABLE` take exactly that lock. Holding it for a few milliseconds is fine. **Waiting** for it is the danger: lock requests queue, so an `ALTER` stuck behind one long report blocks every new query on the table that arrives after it.',
        "So run migrations with `SET lock_timeout = '2s'` and retry. It is better for the migration to fail than for the site to stop.",
        'Know which operations are slow under the lock. Adding a column with a constant default only changes metadata. A volatile default such as `gen_random_uuid()`, or a type change like `int` to `bigint`, rewrites the whole table. Constraints can be split: `ADD CONSTRAINT ... NOT VALID` checks only new rows and is quick, and `VALIDATE CONSTRAINT` scans the old rows later under a lock that lets reads and writes continue.',
        '`CREATE INDEX` blocks writes until it finishes. `CREATE INDEX CONCURRENTLY` does not, but it scans the table twice, waits for older transactions, cannot run inside a transaction block, and leaves an **invalid** index behind if it fails.',
      ],
      example: {
        title: 'Constraint and index changes on a busy table',
        lang: 'sql',
        code: `SET lock_timeout = '2s';

-- Quick: new rows are checked, old rows are not scanned.
ALTER TABLE orders
  ADD CONSTRAINT orders_customer_fk
  FOREIGN KEY (customer_id) REFERENCES customers NOT VALID;

-- Slow, but reads and writes continue.
ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_fk;

-- Run outside a transaction block.
CREATE INDEX CONCURRENTLY orders_customer_idx ON orders (customer_id);

-- If that failed, find what is left and drop or rebuild it.
SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid;`,
        note: 'Validation takes SHARE UPDATE EXCLUSIVE on orders, which conflicts with other schema changes and VACUUM but not with INSERT, UPDATE or DELETE.',
      },
      trap: 'Judging a migration by how fast the statement runs on an idle database. The statement may need 5 ms, but one transaction that has been open for ten minutes makes it, and all traffic behind it, wait ten minutes.',
      checks: [
        {
          id: 'add-foreign-key',
          question:
            'How do you add a foreign key to a 500-million-row table without blocking writes?',
          answer:
            'Set a short `lock_timeout`, then add the constraint as `NOT VALID`. That takes a brief lock and enforces new rows only. Then run `VALIDATE CONSTRAINT` in a separate transaction, which scans the old rows while reads and writes continue. Build an index on the referencing column concurrently, since PostgreSQL does not create it.',
          points: [
            'lock_timeout first',
            'ADD CONSTRAINT ... NOT VALID',
            'VALIDATE CONSTRAINT separately',
            'Index the referencing column concurrently',
          ],
        },
        {
          id: 'invalid-index',
          question:
            '`CREATE INDEX CONCURRENTLY` failed halfway. What state are you in, and what do you do?',
          answer:
            'An index marked invalid is left behind. Queries ignore it, but writes still maintain it, so it only costs. If it is unique it may still reject duplicates. Drop it with `DROP INDEX CONCURRENTLY` or rebuild it with `REINDEX INDEX CONCURRENTLY`, after fixing the cause, such as duplicate rows or a deadlock.',
          points: [
            'Leaves an invalid index',
            'Ignored by reads, maintained by writes',
            'Drop or reindex concurrently',
            'Fix the cause first',
          ],
        },
      ],
    },
    {
      id: 'job-queues',
      title: 'A job queue with SKIP LOCKED',
      level: 'production',
      gist: 'FOR UPDATE SKIP LOCKED lets many workers each take a different row without waiting, inside the database you already have.',
      body: [
        'If workers all run "take the oldest ready job", they compete for the same row. `FOR UPDATE` makes them wait in line. `FOR UPDATE SKIP LOCKED` makes each worker pass over rows that are locked and take the next free one.',
        'The strength of this design is the **shared transaction**. The job can be inserted in the same transaction as the order it belongs to, so there is never a job without an order or an order without a job. For moderate volume this removes the need for a separate queue.',
        'Decide what happens when a worker dies. If it holds the row lock for the whole job, the lock disappears with the connection and another worker retries, but long jobs mean long transactions, which hold back VACUUM. For anything longer than a moment, mark the row as running, commit, and let a sweeper return jobs whose lease has expired. Either way a job can run twice, so make it safe to repeat.',
        'Queue tables create dead rows quickly. Index only the ready rows with a partial index, make autovacuum more aggressive on that table, and delete or archive finished jobs.',
      ],
      example: {
        title: 'Claim one job',
        lang: 'sql',
        code: `CREATE INDEX job_ready ON job (run_at, id) WHERE state = 'ready';

UPDATE job
SET state = 'running', attempts = attempts + 1, locked_until = now() + interval '5 min'
WHERE id = (
  SELECT id FROM job
  WHERE state = 'ready' AND run_at <= now()
  ORDER BY run_at, id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING id, payload;`,
        note: 'Two workers running this at the same moment get jobs 1 and 2, and neither waits. A sweeper sets rows back to ready when locked_until has passed.',
      },
      trap: 'Using `SKIP LOCKED` for anything other than a queue. It leaves out rows without telling you, so a report or a balance check built on it is wrong whenever someone is writing.',
      checks: [
        {
          id: 'postgres-as-queue',
          question: 'Would you use PostgreSQL as a job queue? How, and when would you stop?',
          answer:
            'Yes, for moderate volume, mainly because jobs commit in the same transaction as the data. Claim with `FOR UPDATE SKIP LOCKED`, keep a lease and an attempt count, and make jobs safe to repeat. Move to a broker when many independent consumers need the events or when churn and VACUUM on the queue table start to hurt.',
          points: [
            'Enqueue in the same transaction as the data',
            'SKIP LOCKED gives each worker its own row',
            'Lease, attempts and idempotent jobs',
            'Leave when volume or fan-out grows',
          ],
        },
      ],
    },
    {
      id: 'connections',
      title: 'Connections and pooling',
      level: 'production',
      gist: 'Each connection is an operating system process, so put a small pool in front and let requests wait there instead of in the database.',
      body: [
        'PostgreSQL starts one server process per connection. Processes cost memory, and once there are more active queries than CPU cores and disks can serve, adding more only makes each one slower. The default `max_connections` is 100. A deploy that doubles the number of instances can use up the limit without any extra traffic.',
        'A **pool** keeps a small number of connections busy. An application pool helps one instance. With many instances or serverless functions, the pools add up, so put an external pooler such as PgBouncer in front of the database.',
        'In **session** mode the pooler gives a client one server connection until it disconnects. In **transaction** mode a connection is assigned only for the length of a transaction, so a few dozen can serve thousands of clients. The price is that state tied to a session breaks: `SET`, `LISTEN`, session-level advisory locks, SQL `PREPARE`, and temporary tables that outlive the transaction. PgBouncer can track prepared statements made at the protocol level, which is the kind many drivers use.',
        'Size a pool by what the database can run at once, not by how many clients there are. Start small, such as a few connections per core, measure, and set a timeout for waiting in the pool so that overload fails quickly.',
      ],
      trap: 'Raising `max_connections` to 2,000 when connections run out. The limit was protecting the server. More processes compete for the same cores, latency rises for everyone, and memory can run out.',
      checks: [
        {
          id: 'transaction-pooling',
          question:
            'You switch PgBouncer from session to transaction mode. What breaks, and why is it worth it?',
          answer:
            'Consecutive transactions of one client may use different server connections, so anything stored in the session is lost: `SET`, `LISTEN`, session-level advisory locks and SQL-level `PREPARE`. Use `SET LOCAL` and transaction-level locks. It is worth it because idle clients no longer hold a server connection, so few connections serve many clients.',
          points: [
            'Connection assigned per transaction',
            'Session state breaks',
            'Use SET LOCAL and transaction-level locks',
            'Many clients on few connections',
          ],
        },
        {
          id: 'pool-size',
          question: 'Why can a smaller connection pool make an application faster?',
          answer:
            'The database can only run about as many queries at once as it has cores and disk capacity. Extra active connections compete for CPU, locks and cache, and every query takes longer. With a small pool, requests wait briefly in the pool, then run at full speed. Measure throughput while lowering the size to find the point.',
          points: [
            'Throughput is limited by cores and I/O',
            'Extra active queries add contention',
            'Waiting in the pool is cheaper',
            'Find the size by measuring',
          ],
        },
      ],
    },
    {
      id: 'jsonb',
      title: 'JSONB or columns',
      level: 'production',
      gist: 'Use columns for what you filter, join or constrain, and jsonb for attributes whose shape you do not control.',
      body: [
        '`jsonb` stores a parsed form of the document. It drops whitespace and key order and keeps only the last of duplicate keys. The `json` type keeps the original text, which matters only if you have to return it exactly.',
        'Columns give you types, `NOT NULL`, foreign keys, and per-column statistics that the planner uses. A key inside a document has none of that: PostgreSQL falls back to a rough guess about how many rows match. A good compromise is a table with real columns for the core fields and one `jsonb` column for the variable rest.',
        "To search inside documents, use a GIN index for containment (`@>`), or a B-tree on an expression such as `(body->>'type')` when you always ask about one key. The expression index also gives the planner statistics for that expression.",
        'Updates are the hidden cost. A document is one value, so changing one key writes a new copy of all of it. Two requests that change different keys of the same document also block each other, because the lock is on the row.',
      ],
      example: {
        title: 'What a small change costs in a large document',
        lang: 'sql',
        code: `-- One row with a jsonb document of about 700 kB and a status column.
UPDATE j SET status = 'b';
-- WAL written: 168 bytes

UPDATE j SET body = jsonb_set(body, '{0}', '"z"');
-- WAL written: 781 kB`,
        note: 'The first update reuses the document, which is stored out of line. The second changes one element and has to store and log the whole document again.',
      },
      trap: 'Putting everything in one `jsonb` column "for flexibility". The fields are still a schema, but now it is checked nowhere, and each version of the code has to handle every shape that was ever written.',
      checks: [
        {
          id: 'jsonb-vs-columns',
          question:
            'How do you decide what goes into a `jsonb` column and what becomes a real column?',
          answer:
            'Anything you filter, join, sort or constrain becomes a column, because it gets types, constraints and planner statistics. Use `jsonb` for attributes that vary by customer or come from outside, and that are read as a whole. If a key starts to matter in queries, add an expression index or promote it to a column.',
          points: [
            'Columns for filters, joins and constraints',
            'jsonb for varying or external attributes',
            'Statistics and types favor columns',
            'Updates rewrite the whole document',
          ],
        },
      ],
    },
    {
      id: 'replication',
      title: 'WAL, replication and failover',
      level: 'staff',
      gist: 'Every change goes to the write-ahead log first, and a replica is a server that keeps replaying that log.',
      body: [
        'A commit is durable once its record in the **write-ahead log** (WAL) is flushed to disk. Data pages can be written later, because the log can recreate them after a crash. The same log feeds everything else: standbys replay it, archived WAL gives point-in-time recovery, and logical decoding turns it into row changes.',
        '**Physical** replication copies the whole cluster and serves for failover and read replicas. **Logical** replication sends row changes for chosen tables and works between major versions, which makes it useful for upgrades with little downtime. It does not replicate schema changes.',
        'Replication is asynchronous by default, so a failover can lose the last commits. With `synchronous_standby_names` set, a commit waits for the standby to flush, and if no standby answers, commits wait too. That is why you name more than one candidate. To read your own writes from a replica, send that user to the primary for a while or wait until the replica has replayed your position. PostgreSQL 19 adds `WAIT FOR LSN` for this.',
        'A **replication slot** makes the primary keep WAL until the consumer has read it. If the consumer is gone, WAL grows until the disk is full. Set `max_slot_wal_keep_size` and alert on slots that are inactive. PostgreSQL also does not detect failure or promote a standby by itself. That takes a tool such as Patroni or a managed service, and the old primary must be fenced so that two servers never accept writes.',
      ],
      table: {
        columns: ['`synchronous_commit`', 'Commit waits for', 'Risk on failover'],
        rows: [
          ['`off`', 'Nothing', 'The last commits can be lost even in a local crash'],
          ['`local`', 'Flush on the primary', 'The last commits can be missing'],
          ['`on` with a sync standby', 'Flush on the standby', 'Acknowledged commits are on both'],
          ['`remote_apply`', 'Replay on the standby', 'As `on`, and visible to reads there'],
        ],
      },
      trap: 'Treating a replica as a backup. A mistaken `DELETE` is replayed on it within moments. You also need base backups with archived WAL, and a restore that someone has actually tested.',
      checks: [
        {
          id: 'read-your-writes',
          question:
            'Users save a profile, reload, and see the old values. Reads go to a replica. What are your options?',
          answer:
            'The replica had not replayed the change yet. Send reads to the primary for a short time after a write, or remember the write’s log position and wait until the replica has reached it, which PostgreSQL 19 supports with `WAIT FOR LSN`. `remote_apply` also solves it, but it slows every commit.',
          points: [
            'Asynchronous replay lags behind',
            'Route recent writers to the primary',
            'Wait for the log position',
            'remote_apply trades commit latency',
          ],
        },
        {
          id: 'slot-fills-disk',
          question:
            'The primary’s disk is filling with WAL files. What is the most likely cause, and the fix?',
          answer:
            'A replication slot whose consumer is gone or slow, because the primary keeps all WAL after the slot’s position. Look at `pg_replication_slots` for inactive slots and their retained size. Bring the consumer back or drop the slot. Prevent it with `max_slot_wal_keep_size` and an alert. Failing archiving is the other suspect.',
          points: [
            'An inactive or slow replication slot',
            'Check pg_replication_slots',
            'Restore the consumer or drop the slot',
            'Limit with max_slot_wal_keep_size',
          ],
        },
        {
          id: 'failover-data-loss',
          question:
            'The primary dies and you promote a standby. Can you lose committed data? What else can go wrong?',
          answer:
            'With asynchronous replication, yes: commits that had not reached the standby are gone. Synchronous replication prevents that at the cost of commit latency, and it blocks writes when no standby is available. The other danger is split brain, if the old primary returns and accepts writes, so it must be fenced and rebuilt or rewound.',
          points: [
            'Async can lose the last commits',
            'Sync costs latency and availability',
            'Fence the old primary',
            'pg_rewind or rebuild it as a standby',
          ],
        },
      ],
    },
    {
      id: 'partitioning',
      title: 'Partitioning',
      level: 'staff',
      gist: 'Partitioning splits one table into many physical ones, mainly so that old data can be dropped instantly and maintenance stays small.',
      body: [
        'A partitioned table is an empty parent with real tables beneath it, divided by range, list or hash of a key. The clearest gain is **retention**. Deleting a month of rows creates millions of dead versions to clean up, while dropping that month’s partition is almost free. Indexes and VACUUM also work on one partition at a time.',
        'Queries get faster only through **pruning**: the planner skips partitions that cannot match. That needs a condition on the partition key. A query without one has to visit every partition, which is slower than one big table with one index.',
        'Constraints follow from there being no index across partitions. A primary key or unique constraint must include the partition key, so you cannot enforce a globally unique `email` on a table partitioned by date.',
        'Choose the key from your retention rule and your most common filter, usually time or tenant. Create future partitions ahead of time, because an insert with no matching partition fails. Run `ANALYZE` on the parent yourself, since autovacuum does not. A rule of thumb in the documentation is to consider partitioning when a table is larger than the server’s memory, and too many partitions cost planning time.',
      ],
      example: {
        title: 'Monthly partitions and instant retention',
        lang: 'sql',
        code: `CREATE TABLE metrics (
  tenant_id int NOT NULL,
  at timestamptz NOT NULL,
  value float8
) PARTITION BY RANGE (at);

CREATE TABLE metrics_2026_11 PARTITION OF metrics
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE metrics_2026_12 PARTITION OF metrics
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- Reads one partition. WHERE tenant_id = 7 alone would read all of them.
SELECT sum(value) FROM metrics
WHERE at >= '2026-12-10' AND at < '2026-12-11';

-- Retention without a DELETE.
ALTER TABLE metrics DETACH PARTITION metrics_2026_11 CONCURRENTLY;
DROP TABLE metrics_2026_11;`,
        note: 'The upper bound is exclusive. Inserting a row for February 2027 fails with `no partition of relation "metrics" found for row` until that partition exists.',
      },
      trap: 'Partitioning to fix a slow query that lacks an index. Without a filter on the partition key you have made it slower, and you now maintain hundreds of tables.',
      checks: [
        {
          id: 'when-to-partition',
          question: 'When would you partition a table, and when is it the wrong answer?',
          answer:
            'When data expires by time and deleting it is painful, or when one table is so large that VACUUM and index builds take too long, and most queries filter by the partition key. It is wrong for a query that needs an index, for tables that fit in memory, or when you need uniqueness that does not include the key.',
          points: [
            'Retention by dropping partitions',
            'Maintenance per partition',
            'Queries must filter by the key',
            'Not a substitute for an index',
          ],
        },
        {
          id: 'partition-unique',
          question:
            'You partition `users` by `created_at` and can no longer have a unique `email`. Why?',
          answer:
            'Each partition has its own index, and there is none across all of them. PostgreSQL can only guarantee uniqueness if equal values must land in the same partition, so the constraint has to include the partition key. Partition by hash of `email`, or keep emails in a separate unpartitioned table.',
          points: [
            'Indexes are per partition',
            'Unique constraints must include the partition key',
            'Choose another key or a side table',
          ],
        },
      ],
    },
    {
      id: 'slow-database',
      title: 'Diagnosing a slow database',
      level: 'staff',
      gist: 'First find out whether sessions are working or waiting, then find which query or which transaction is responsible.',
      body: [
        'Start with `pg_stat_activity`: what is each session doing right now? If the `wait_event_type` is `Lock`, the problem is a blocker, and `pg_blocking_pids` names it. If it is an I/O wait, queries read more than the cache holds. If sessions are active with no wait event, the CPU is busy. If many are `idle in transaction`, the application is holding transactions open while it does something else.',
        'Then use `pg_stat_statements` to rank normalized queries by **total** time. A 3 ms query that runs 5,000 times a second matters more than a report that takes 30 seconds once an hour. Compare with an earlier snapshot of the same view to see what changed.',
        'Take the worst query to `EXPLAIN (ANALYZE, BUFFERS)`. If the plan was good last week, suspect changed statistics or data size, bloat, or a generic plan for a prepared statement. Load the `auto_explain` module so that slow plans are logged when they happen, because the plan you get later may not be the one that hurt.',
        'In an incident, act in this order: stop the bleeding, then explain. Cancelling one blocker or stopping one batch job usually helps more than changing a setting.',
      ],
      example: {
        title: 'Who is waiting, and for whom',
        lang: 'sql',
        code: `SELECT pid, state,
       now() - xact_start AS xact_age,
       wait_event_type, wait_event,
       pg_blocking_pids(pid) AS blocked_by,
       left(query, 60) AS query
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY xact_start;

-- Try the gentle one first.
SELECT pg_cancel_backend(12345);      -- stops the current query
SELECT pg_terminate_backend(12345);   -- closes the connection

SELECT calls, total_exec_time, mean_exec_time, rows, query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;`,
        note: 'The first query is sorted so that the oldest transaction is on top. In a lock pile-up it is often idle in transaction, and everyone else is waiting behind it.',
      },
      trap: 'Restarting the database first. It clears the locks but also empties the cache and destroys the evidence, and the same blocker returns with the next deploy.',
      checks: [
        {
          id: 'first-ten-minutes',
          question:
            'All API endpoints that use PostgreSQL became slow five minutes ago. Walk through your first steps.',
          answer:
            'Look at `pg_stat_activity`, grouped by state and wait event. Lock waits lead to the blocker through `pg_blocking_pids`. I/O or CPU leads to `pg_stat_statements` for the query with the most total time. Check for a recent deploy, migration or batch job. Cancel the culprit to recover, save the evidence, then fix the cause.',
          points: [
            'Working or waiting: pg_stat_activity',
            'Find blockers with pg_blocking_pids',
            'Rank queries by total time',
            'Correlate with recent changes',
            'Mitigate first, keep evidence',
          ],
        },
        {
          id: 'idle-in-transaction',
          question:
            'You see dozens of sessions "idle in transaction". What does it mean, and why is it harmful?',
          answer:
            'The application opened a transaction and is not sending anything, often because it calls another service in between or forgot to commit after an error. Those sessions keep their locks, use up pooled connections and hold back VACUUM. Move slow work outside the transaction and set `idle_in_transaction_session_timeout` as a safety net.',
          points: [
            'Transaction open, no query running',
            'Holds locks and connections',
            'Prevents cleanup of dead rows',
            'Fix the code and set the timeout',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The oldest transaction explains more than the slowest query',
      detail:
        'Bloat, dead rows that will not go away, a migration that hangs and lock pile-ups often lead back to one session that opened a transaction and forgot it. Put the age of the oldest transaction on the first dashboard.',
    },
    {
      title: 'Lock time is decided by other people’s queries',
      detail:
        'A schema change that needs a millisecond waits for whatever is already running, and everything new waits behind it. Teams that never have a migration outage are the ones that use a lock timeout and a retry every time.',
    },
    {
      title: 'Say which version you mean',
      detail:
        'Answers change between releases. Skip scans arrived in 18. Version 19 can rebuild a table without blocking it, logs long lock waits by default and turns JIT off by default. "That depends on the version, and here is why" is a strong answer.',
    },
  ],
};
