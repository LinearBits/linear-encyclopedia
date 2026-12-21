import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'sql',
  reviewed: '2026-12',
  scope: 'Standard SQL, with every example run on PostgreSQL 18',
  model:
    'A SQL query describes a set of rows, and each clause turns one set of rows into another. If you can say what one row stands for after every clause, you can predict the result. The database is free to compute that result any way it likes, so correctness questions are about rows and performance questions are about how many rows and pages it had to read to get there.',
  concepts: [
    {
      id: 'logical-order',
      title: 'Logical query order',
      level: 'core',
      gist: 'A query is defined as FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT, and that order decides what each clause can see.',
      body: [
        'SQL is written in one order and defined in another. The result has to be as if the database ran `FROM` and its joins first, then `WHERE`, `GROUP BY`, `HAVING`, the `SELECT` list with its window functions, `DISTINCT`, `ORDER BY` and finally `LIMIT`. Each step sees only what the steps before it produced.',
        'That explains most "column does not exist" errors. `WHERE` cannot use an alias from the `SELECT` list because the list has not been computed yet. `ORDER BY` can, because it runs later. For the same reason `WHERE` cannot contain an aggregate or a window function.',
        '`WHERE` removes rows before they are grouped. `HAVING` removes groups after they are computed. A condition about a single row belongs in `WHERE`: fewer rows reach the grouping step, and an index can help find them.',
        'The order is **logical, not physical**. The planner may reorder joins and apply filters early as long as the result is the same. It also promises nothing about row order unless you ask for one with `ORDER BY`.',
      ],
      example: {
        title: 'The clauses, numbered in logical order',
        lang: 'sql',
        code: `SELECT customer_id, sum(total) AS spent   -- 5
FROM orders                               -- 1
WHERE created_at >= '2026-01-01'          -- 2
GROUP BY customer_id                      -- 3
HAVING sum(total) > 100                   -- 4
ORDER BY spent DESC                       -- 6
LIMIT 10;                                 -- 7`,
        note: 'The alias spent works in ORDER BY, which is step 6. Writing HAVING spent > 100 fails in PostgreSQL, because step 4 runs before the alias exists.',
      },
      trap: 'Using `LIMIT` without `ORDER BY`, or trusting rows to come back in insertion order. It often looks stable in development, then changes when the plan, the table or the version changes.',
      checks: [
        {
          id: 'alias-in-where',
          question:
            'Why can `ORDER BY` use a column alias when `WHERE` cannot, and how do you filter on a computed value?',
          answer:
            'Logically, `WHERE` runs before the `SELECT` list is computed and `ORDER BY` runs after it, so only `ORDER BY` can see the alias. To filter on the value, repeat the expression in `WHERE`, or compute it in a subquery or CTE and filter outside.',
          points: [
            'WHERE runs before SELECT',
            'ORDER BY runs after SELECT',
            'Repeat the expression or wrap the query',
          ],
        },
      ],
    },
    {
      id: 'joins',
      title: 'Joins and row multiplication',
      level: 'core',
      gist: 'A join produces one row for every matching pair, so joining to the "many" side repeats the "one" side.',
      body: [
        'A join pairs each row on the left with **every** row on the right that satisfies the condition. An order with three items becomes three rows, and the order total is now present three times. `INNER JOIN` drops rows with no match. `LEFT JOIN` keeps them and fills the right side with NULL. `FULL JOIN` keeps unmatched rows from both sides.',
        'Multiplication is harmless when you want one row per item and wrong when you sum a column from the order. Joining an order to two different "many" tables is worse: three items and two payments give six rows.',
        'The fix is to bring each "many" side down to one row per key **before** joining, with an aggregate in a subquery or CTE. If you only need to know that a match exists, use `EXISTS`, which never adds rows. `sum(DISTINCT total)` is not a fix, because two different orders can have the same total.',
        'In a `LEFT JOIN`, the place of a condition matters. In `ON` it decides which right rows match. In `WHERE` it runs after the join, sees NULL for unmatched rows, and removes them, so the query quietly becomes an inner join.',
      ],
      example: {
        title: 'The same revenue, counted twice',
        lang: 'sql',
        code: `-- Customer 1 has two orders: 100 with three items, and 50 with one item.
SELECT sum(o.total)
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE o.customer_id = 1;                 -- 350, wrong

SELECT sum(o.total), sum(i.items)
FROM orders o
JOIN (
  SELECT order_id, count(*) AS items
  FROM order_items
  GROUP BY order_id
) i ON i.order_id = o.id
WHERE o.customer_id = 1;                 -- 150 and 4, right`,
        note: 'In the first query the order of 100 appears three times. In the second, the items are reduced to one row per order before the join.',
      },
      trap: 'Adding `DISTINCT` to make duplicates go away. It hides the fan-out for the rows you looked at, costs a sort or a hash, and leaves every `sum` and `count` over the joined rows wrong.',
      checks: [
        {
          id: 'double-counted-sum',
          question:
            'Revenue went up after someone joined `payments` into a report that already joined `order_items`. What happened and how do you fix it?',
          answer:
            'Each order now appears once per combination of item and payment, so its total is added several times. Aggregate items and payments separately to one row per order, then join those results. If a table was joined only as a filter, use `EXISTS` instead.',
          points: [
            'A join returns every matching pair',
            'Two one-to-many joins multiply each other',
            'Aggregate to one row per key before joining',
            'DISTINCT inside sum is not a fix',
          ],
        },
        {
          id: 'left-join-where',
          question:
            'You `LEFT JOIN` orders and add `WHERE o.total > 60`. Customers without orders disappear. Why?',
          answer:
            'The left join gives those customers NULL for `o.total`. `WHERE` runs after the join, `NULL > 60` is not true, and the row is dropped. Move the condition into `ON`, so that it decides which orders match instead of which customers survive.',
          points: [
            'Unmatched rows carry NULLs',
            'WHERE runs after the join and keeps only true',
            'Put the condition in ON',
          ],
        },
      ],
    },
    {
      id: 'null-logic',
      title: 'NULL and three-valued logic',
      level: 'core',
      gist: 'NULL means unknown, comparing with it gives unknown, and WHERE keeps only rows whose condition is true.',
      body: [
        "A condition in SQL is **true, false or unknown**. NULL stands for a missing value, so `country <> 'PT'` is unknown when the country is NULL. `WHERE` keeps only true, so that row is left out, and `NULL = NULL` does not match either. Test with `IS NULL`, or compare with `IS DISTINCT FROM`, which treats NULL as an ordinary value.",
        'Unknown is not contagious everywhere. `unknown OR true` is true and `unknown AND false` is false, because the missing value could not change the answer.',
        'Aggregates skip NULL inputs. `count(*)` counts rows, `count(country)` counts rows where the country is known, and `avg` divides by the number of known values. Over zero rows `count` returns 0, but `sum`, `avg`, `min` and `max` return NULL. Wrap them in `coalesce` when a report needs a zero.',
        'Constraints have their own rules. A `CHECK` passes unless the result is false, so `CHECK (price > 0)` accepts a NULL price. A `UNIQUE` constraint normally allows many NULLs. PostgreSQL 15 and later can forbid that with `UNIQUE NULLS NOT DISTINCT`. `GROUP BY` and `DISTINCT` do the opposite and put all NULLs in one group.',
      ],
      table: {
        columns: ['Expression', 'Result', 'Why'],
        rows: [
          ['`NULL = NULL`', 'unknown', 'Neither value is known'],
          ['`NULL IS DISTINCT FROM 1`', 'true', 'NULL is treated as a value'],
          ['`NULL OR true`', 'true', 'True whatever the value is'],
          ['`1 IN (2, NULL)`', 'unknown', 'The NULL might be 1'],
          ['`sum(x)` over no rows', 'NULL', 'Only `count` returns 0'],
        ],
      },
      trap: "Filtering with `status <> 'done'` and assuming you got everything else. Rows with no status are missing from both `= 'done'` and `<> 'done'`, so the two counts do not add up to the total.",
      checks: [
        {
          id: 'not-equal-drops-rows',
          question:
            "A table has 3 customers: PT, SE and NULL. How many rows does `WHERE country <> 'PT'` return, and how do you include the NULL?",
          answer:
            "One, the SE row. For the NULL row the comparison is unknown, and `WHERE` keeps only true. Use `country IS DISTINCT FROM 'PT'`, which returns two rows, or add `OR country IS NULL`.",
          points: [
            'Returns one row',
            'Comparison with NULL is unknown',
            'WHERE keeps only true',
            'IS DISTINCT FROM or an explicit IS NULL',
          ],
        },
        {
          id: 'count-variants',
          question:
            'What is the difference between `count(*)`, `count(col)` and `count(DISTINCT col)`, and what does `sum(col)` return when no row matches?',
          answer:
            '`count(*)` counts rows, `count(col)` counts rows where the column is not NULL, and `count(DISTINCT col)` counts different known values. With no matching rows every `count` is 0, but `sum` returns NULL, so use `coalesce(sum(col), 0)` if the caller expects a number.',
          points: [
            'count(*) counts rows, count(col) skips NULLs',
            'DISTINCT counts different non-NULL values',
            'sum over zero rows is NULL',
          ],
        },
      ],
    },
    {
      id: 'aggregation',
      title: 'Aggregation and reporting queries',
      level: 'core',
      gist: 'GROUP BY turns all rows with the same key into one row, so every selected column must be part of the key or inside an aggregate.',
      body: [
        'After `GROUP BY customer_id`, one row stands for one customer. A bare `total` has no single value for that row, so PostgreSQL rejects it. Add it to the key, which changes what a row means, or aggregate it.',
        'You can compute several counts in one pass with **conditional aggregation**: `count(*) FILTER (WHERE total >= 70)`. Where `FILTER` is not supported, `sum(CASE WHEN total >= 70 THEN 1 ELSE 0 END)` does the same. This replaces several queries, or several self-joins, with one scan.',
        '`GROUP BY` can only return groups that have rows. A day with no orders is absent, not zero, and a chart drawn from the result skips it. Start from a complete list of days or customers and `LEFT JOIN` the facts to it.',
        'Check ratios twice. Dividing two integers gives an integer in PostgreSQL, so `1/2` is 0 until you cast. And an average of daily averages is not the overall average, because small days weigh as much as large ones.',
      ],
      example: {
        title: 'A daily report with no missing days',
        lang: 'sql',
        code: `SELECT d::date AS day,
       count(o.id) AS orders,
       count(*) FILTER (WHERE o.total >= 70) AS large,
       coalesce(sum(o.total), 0) AS revenue
FROM generate_series('2026-12-01'::date, '2026-12-04'::date, interval '1 day') AS d
LEFT JOIN orders o
  ON o.created_at >= d AND o.created_at < d + interval '1 day'
GROUP BY d
ORDER BY d;
--     day     | orders | large | revenue
--  2026-12-01 |      1 |     1 |     100
--  2026-12-02 |      1 |     0 |      50
--  2026-12-03 |      0 |     0 |       0
--  2026-12-04 |      1 |     1 |      70`,
        note: 'count(o.id) is 0 on 3 December because the joined row is all NULL. count(*) would return 1 there.',
      },
      trap: 'Using `count(*)` after a `LEFT JOIN` to count matches. The unmatched left row still exists, so every empty group reports 1.',
      checks: [
        {
          id: 'missing-days',
          question: 'A daily orders chart skips days with no orders. How do you fix the query?',
          answer:
            '`GROUP BY` only returns groups that have rows. Generate the full list of days, from `generate_series` or a calendar table, `LEFT JOIN` the orders to it, and count a column from orders so that empty days give 0. Wrap sums in `coalesce`.',
          points: [
            'Empty groups produce no row',
            'Start from a complete list of days',
            'count(o.id), not count(*)',
            'coalesce for sums',
          ],
        },
        {
          id: 'several-counts-one-query',
          question:
            'You need total, paid and refunded order counts per customer. How do you do it without three queries?',
          answer:
            "Group once by customer and use conditional aggregates: `count(*)`, `count(*) FILTER (WHERE status = 'paid')` and the same for refunded, or `sum(CASE ...)` where `FILTER` is missing. One scan produces all three, and they come from the same snapshot of the data.",
          points: [
            'Conditional aggregation in one GROUP BY',
            'FILTER, or CASE inside an aggregate',
            'One scan and consistent numbers',
          ],
        },
      ],
    },
    {
      id: 'subqueries',
      title: 'Subqueries, EXISTS and anti-joins',
      level: 'core',
      gist: 'EXISTS asks whether a match exists without adding rows, and NOT EXISTS is the safe way to ask for rows with no match.',
      body: [
        'A subquery can return one value, a list for `IN`, or a table in `FROM`. A **correlated** subquery refers to the outer row, so it is defined once per outer row, although the planner often rewrites it as a join.',
        '`EXISTS` is a **semi-join**: it keeps an outer row if at least one match exists, and it can stop at the first. Two matches do not give two rows, which makes it the right tool for "customers who bought X". PostgreSQL plans `IN (subquery)` and `EXISTS` the same way in the common cases, so choose the one that says what you mean.',
        'An **anti-join** keeps rows with no match. Write `NOT EXISTS`, or `LEFT JOIN` and test a right-side column for NULL. That column has to be one that is never NULL in a real row, such as the primary key. `NOT IN` breaks when the subquery returns a NULL, since no row can then be proven absent.',
        'A subquery in `FROM` normally cannot see the tables beside it. `LATERAL` lifts that limit, so for each customer you can run a small query such as "their three newest orders". With an index on `(customer_id, created_at)`, each run reads only a few rows.',
      ],
      example: {
        title: 'No match, and the newest match',
        lang: 'sql',
        code: `-- Customers who never ordered.
SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
);

-- Every customer with their newest order, if any.
SELECT c.name, latest.id, latest.total
FROM customers c
LEFT JOIN LATERAL (
  SELECT o.id, o.total
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC, o.id DESC
  LIMIT 1
) latest ON true;`,
        note: 'LEFT JOIN LATERAL ... ON true keeps customers without orders. A plain JOIN LATERAL would drop them.',
      },
      trap: 'Joining a table only to filter by it. "Customers who bought a book" written as a join returns a customer once per book, and the `DISTINCT` added to repair it does extra work that `EXISTS` avoids.',
      checks: [
        {
          id: 'exists-vs-join',
          question: 'When do you use `EXISTS` instead of a `JOIN`?',
          answer:
            'When you need to know that a match exists but need no columns from it. `EXISTS` keeps each outer row at most once and can stop at the first match. A join returns a row per match, so it multiplies rows and needs a `DISTINCT` to undo it.',
          points: [
            'Existence only, no columns needed',
            'Never multiplies rows',
            'Can stop at the first match',
            'Join when you need columns from the other table',
          ],
        },
        {
          id: 'customers-without-orders',
          question:
            'Write "customers with no orders" two ways. In the `LEFT JOIN` version, which column do you test for NULL?',
          answer:
            'Use `NOT EXISTS` with a subquery on `customer_id`, or `LEFT JOIN orders` and keep rows where `orders.id IS NULL`. Test a column that is never NULL in a real order, such as the primary key. Testing a nullable column would also return customers whose order has that field empty.',
          points: [
            'NOT EXISTS with a correlated condition',
            'LEFT JOIN plus IS NULL',
            'Test the primary key or another NOT NULL column',
          ],
        },
      ],
    },
    {
      id: 'window-functions',
      title: 'Window functions',
      level: 'core',
      gist: 'A window function computes over a set of related rows but keeps every row, which GROUP BY cannot do.',
      body: [
        '`OVER (PARTITION BY ... ORDER BY ...)` says which rows each row can look at and in what order. `PARTITION BY` restarts the calculation for each group. Ranking, running totals, share of total and "compared with the previous row" are all this shape.',
        'The three ranking functions differ only on ties. Pick `row_number` when you need exactly one row per position, and add a unique column to its `ORDER BY`, or the winner of a tie can change between runs. Pick `rank` or `dense_rank` when tied rows should share a place.',
        'Aggregates over a window also have a **frame**. With an `ORDER BY` and no frame, the default is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, and in `RANGE` mode "current row" includes every row that ties with it. Write `ROWS UNBOUNDED PRECEDING` for a total that grows row by row.',
        'Windows are computed after `WHERE`, `GROUP BY` and `HAVING`, so none of those clauses can use the result. Put the window in a subquery or CTE and filter outside, as in `WHERE rn = 1` for the newest row per customer.',
      ],
      example: {
        title: 'The default frame and ties',
        lang: 'sql',
        code: `SELECT d, amount,
       sum(amount) OVER (ORDER BY d) AS default_frame,
       sum(amount) OVER (ORDER BY d ROWS UNBOUNDED PRECEDING) AS rows_frame
FROM pay;
--      d      | amount | default_frame | rows_frame
--  2026-12-01 |     10 |            10 |         10
--  2026-12-02 |     20 |            60 |         30
--  2026-12-02 |     30 |            60 |         60
--  2026-12-03 |      5 |            65 |         65`,
        note: 'Both rows of 2 December show 60 with the default frame, because rows that tie on the ORDER BY enter the total together.',
      },
      table: {
        columns: ['Points', '`row_number`', '`rank`', '`dense_rank`'],
        rows: [
          ['90', '1', '1', '1'],
          ['80', '2', '2', '2'],
          ['80', '3', '2', '2'],
          ['70', '4', '4', '3'],
        ],
      },
      trap: 'Calling `last_value` with an `ORDER BY` and expecting the last row of the partition. The default frame ends at the current row, so you get the current value. Extend the frame to `UNBOUNDED FOLLOWING`, or sort the other way and use `first_value`.',
      checks: [
        {
          id: 'rank-variants',
          question:
            'Scores are 90, 80, 80 and 70. What do `row_number`, `rank` and `dense_rank` give, and which one returns "everyone in the top three scores"?',
          answer:
            '`row_number` gives 1, 2, 3, 4. `rank` gives 1, 2, 2, 4 and leaves a gap. `dense_rank` gives 1, 2, 2, 3 with no gap, so `dense_rank <= 3` returns everyone who has one of the three highest scores.',
          points: [
            'row_number is unique per row',
            'rank shares places and leaves gaps',
            'dense_rank shares places without gaps',
            'dense_rank for the top distinct scores',
          ],
        },
        {
          id: 'running-total-ties',
          question:
            'A running total by date shows the same number on two rows of the same day. Is that a bug, and how do you change it?',
          answer:
            'It is the default frame. With `ORDER BY` and no frame, SQL uses `RANGE` up to the current row, which includes all rows that tie with it. Use `ROWS UNBOUNDED PRECEDING`, and add a unique column to the `ORDER BY` so that the order within a day is fixed.',
          points: [
            'Default frame is RANGE to the current row',
            'RANGE includes ties',
            'ROWS counts row by row',
            'Add a tie-breaker for a fixed order',
          ],
        },
      ],
    },
    {
      id: 'keys-and-normal-forms',
      title: 'Keys, constraints and normalization',
      level: 'core',
      gist: 'Normalization stores each fact in one place, and constraints make the database refuse rows that break your rules.',
      body: [
        'A constraint holds for every writer: your service, a script and two requests at the same instant. Code that checks "does this email exist?" and then inserts has a gap between the two steps, and two requests can both pass the check. Only a `UNIQUE` constraint closes it.',
        'A **primary key** identifies a row. A generated key never has to change, while a natural key such as an email does. A **foreign key** rejects references to rows that do not exist, and its `ON DELETE` rule decides whether deleting the parent fails, cascades or clears the reference. PostgreSQL does not index the referencing column for you, so without an index each parent delete scans the child table.',
        'A table is **normalized** when every column describes the key and nothing else. If each order row also stores the customer’s city, a move means updating many rows, and missing one leaves two answers to the same question. Moving the city to `customers` removes that possibility.',
        '**Denormalizing** means keeping a second copy to make a read cheaper, such as a comment count on a post. It is a good trade when the read is hot and you have decided how the copy is updated and how you repair it. The price stored on an order line is not such a copy. It records what was charged, which is a different fact from today’s price.',
      ],
      example: {
        title: 'Rules the database keeps',
        lang: 'sql',
        code: `CREATE TABLE members (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  team_id bigint NOT NULL REFERENCES teams ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'member')),
  UNIQUE (team_id, email)
);

INSERT INTO members (team_id, email, role)
VALUES (1, 'ana@example.com', 'member')
ON CONFLICT (team_id, email) DO NOTHING;`,
        note: 'Two simultaneous invitations cannot create two rows. The UNIQUE index starts with team_id, so it also serves the cascade from teams.',
      },
      trap: 'Leaving uniqueness to the application because "we check first". It works until two requests arrive together, and by the time someone notices, the duplicates have rows pointing at them.',
      checks: [
        {
          id: 'check-then-insert',
          question:
            'Your signup code selects by email and inserts if nothing is found. Duplicates still appear. Why, and what is the fix?',
          answer:
            'Two requests can both run the select before either inserts, so both see nothing. A transaction at the default level does not prevent that. Add a `UNIQUE` constraint and handle the conflict, with `ON CONFLICT` or by catching the error. The check can stay as a friendlier message.',
          points: [
            'Race between the check and the insert',
            'A transaction alone does not fix it',
            'UNIQUE constraint is the real guard',
            'Handle the conflict',
          ],
        },
        {
          id: 'when-to-denormalize',
          question: 'When would you denormalize, and what do you owe the system once you do?',
          answer:
            'When a measured, frequent read has to join or aggregate too much and an index is not enough. You then own the copy: decide who updates it, in the same transaction or asynchronously, how stale it may be, and how to rebuild it from the source. Start normalized, since adding a copy is easier than removing one.',
          points: [
            'Measured read cost first',
            'Define how the copy is updated',
            'Accept and state the staleness',
            'Have a way to rebuild it',
          ],
        },
      ],
    },
    {
      id: 'ctes-and-recursion',
      title: 'CTEs and recursive queries',
      level: 'production',
      gist: 'A CTE names a step of a query, and a recursive CTE repeats a step until it adds no new rows.',
      body: [
        'A common table expression, written `WITH name AS (...)`, lets you build a query as a sequence of named steps. It is a tool for the reader. Whether it changes speed depends on the engine.',
        'PostgreSQL merges a CTE into the main query when it is referenced once and has no side effects, so filters outside it still reach the indexes inside. If you reference it twice, it is computed once and stored, and an outer filter then has to read the stored rows. `MATERIALIZED` and `NOT MATERIALIZED` override the choice.',
        'A **recursive** CTE has a starting query, `UNION ALL`, and a part that refers to the CTE itself. The recursive part sees only the rows that the previous round added. It stops when a round adds nothing. Use it for data of unknown depth: org charts, folders, bills of materials.',
        'If the data contains a cycle, no round is ever empty and the query runs until something kills it. `UNION` removes repeated rows and can end the loop, but not if you carry a depth column, because the depth makes every row new. Use the `CYCLE` clause, track the visited path, or cap the depth.',
      ],
      example: {
        title: 'Everyone under one manager',
        lang: 'sql',
        code: `WITH RECURSIVE team AS (
  SELECT id, name, 1 AS depth
  FROM employees
  WHERE id = 2
  UNION ALL
  SELECT e.id, e.name, t.depth + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.id
) CYCLE id SET is_cycle USING path
SELECT id, name, depth
FROM team
WHERE NOT is_cycle;
--  id | name | depth
--   2 | Bo   |     1
--   4 | Di   |     2
--   5 | Ed   |     3`,
        note: 'The CYCLE clause marks a row that was already visited and stops there. Without it, one wrong manager_id that closes a loop makes this query run forever.',
      },
      trap: 'Believing a CTE is always cached, or always free. Either assumption can be wrong for the same query after someone references it a second time. Look at the plan.',
      checks: [
        {
          id: 'cte-performance',
          question: 'Does moving part of a query into a CTE make it faster or slower?',
          answer:
            'Neither by itself. In current PostgreSQL a CTE referenced once is merged into the query and plans the same as a subquery. Referenced more than once, it is computed once and stored, which saves repeated work but stops outer filters from reaching the indexes. `MATERIALIZED` and `NOT MATERIALIZED` force either behavior.',
          points: [
            'Referenced once: merged into the query',
            'Referenced twice: computed once and stored',
            'Stored results block filter pushdown',
            'Can be overridden, check the plan',
          ],
        },
        {
          id: 'recursive-termination',
          question: 'How does a recursive CTE decide to stop, and how can one run forever?',
          answer:
            'Each round joins only the rows added by the previous round, and it stops when a round adds none. A cycle in the data, such as two managers reporting to each other, keeps producing rows. Guard with the `CYCLE` clause, a visited path or a depth limit.',
          points: [
            'The recursive part sees only the last round',
            'Stops when no rows are added',
            'Cycles never run dry',
            'CYCLE, visited path or depth limit',
          ],
        },
      ],
    },
    {
      id: 'indexes',
      title: 'Indexes and sargable predicates',
      level: 'production',
      gist: 'An index is a sorted copy of some columns, and a condition can use it only if it describes a range of that sorted order.',
      body: [
        'A B-tree index keeps the values of its columns in order, with a pointer to each row. The database walks down to the first match and reads forward. That one ability serves equality, ranges, `ORDER BY`, prefix matches and `min` or `max`.',
        "The index stores the column, not the result of a function on it. `date(created_at) = '2026-06-01'` does not describe a range of `created_at` that the planner can look up, so it tests every entry. The same condition written as `>= '2026-06-01' AND < '2026-06-02'` is one short range. A condition that can use an index this way is called **sargable**. The usual offenders are functions, arithmetic and casts on the column, and `LIKE` with a leading wildcard.",
        'For an index on several columns, put the columns you compare with `=` first, then the one you filter by range or sort by. Rows that satisfy the equality are then together and already in the order you want. If you must search by an expression, index the expression.',
        'Every index has to be updated on writes and takes memory that data could have used. The planner is also right to ignore an index when the condition matches a large share of the table, because reading the table once is cheaper than jumping to most of it.',
      ],
      example: {
        title: 'The same day, two ways, on 1,000,000 rows',
        lang: 'sql',
        code: `-- Index on created_at. Reads every index entry: 2,736 pages, 189 ms.
SELECT count(*) FROM events
WHERE date(created_at) = '2026-06-01';

-- Reads one range of the index: 12 pages, 0.2 ms.
SELECT count(*) FROM events
WHERE created_at >= '2026-06-01'
  AND created_at < '2026-06-02';`,
        note: 'Both return 2,880. The first plan reports "Rows Removed by Filter: 997120", which is the sign of a condition checked row by row. Times are from one laptop, but the page counts show the cause.',
      },
      trap: 'Adding an index per column and expecting the database to combine them well. One composite index that matches the query beats three single ones, and each extra index slows every insert.',
      checks: [
        {
          id: 'sargable-date',
          question:
            "`WHERE date(created_at) = '2026-06-01'` is slow even though `created_at` is indexed. Why, and what do you write instead?",
          answer:
            "The index is sorted by `created_at`, not by `date(created_at)`, so the function has to be evaluated for every entry. Write a half-open range: `created_at >= '2026-06-01' AND created_at < '2026-06-02'`. That is a single slice of the index. An index on the expression also works, but the range needs no new index.",
          points: [
            'The index stores the raw column',
            'A function on the column hides the range',
            'Use a half-open range',
            'Expression index as an alternative',
          ],
        },
        {
          id: 'index-ignored',
          question:
            'A column is indexed, but the planner chooses a sequential scan. Give the likely reasons.',
          answer:
            'The condition matches a large part of the table, so reading it once is cheaper. The predicate is not sargable, or the column is not a leading column of the index. The table is small, or statistics are out of date and the row estimate is wrong. Compare estimated and actual rows before forcing anything.',
          points: [
            'Low selectivity makes a scan cheaper',
            'Non-sargable predicate or type mismatch',
            'Not the leading column of a composite index',
            'Small table or stale statistics',
          ],
        },
      ],
    },
    {
      id: 'query-plans',
      title: 'Reading a query plan',
      level: 'production',
      gist: 'A plan is a tree of steps, and the first big gap between estimated and actual rows usually shows where it went wrong.',
      body: [
        '`EXPLAIN` shows the plan the database chose, and `EXPLAIN ANALYZE` runs the query and adds what really happened. Read from the innermost lines outward: leaves read tables, and each parent consumes its children. For a slow `UPDATE` or `DELETE`, wrap it in a transaction and roll back, because `ANALYZE` really executes it.',
        'The planner picks a plan by estimating how many rows each step returns, from statistics about each column. So compare **estimated rows with actual rows**. If the planner expected 1 row and got 50,000, every decision above that step was made for the wrong problem.',
        'Numbers on a node are per loop. A step that takes 0.02 ms and has `loops=50000` costs about a second. Also look for many rows removed by a filter, which suggests a missing index, and for a sort or hash that spilled to disk, which means it did not fit in the memory it was allowed.',
        'The three join algorithms fail differently. A nested loop is best for few outer rows and terrible when "few" was a bad estimate, which is why wrong estimates so often end in one.',
      ],
      table: {
        columns: ['Join', 'How it works', 'Good when', 'Weak when'],
        rows: [
          [
            'Nested loop',
            'For each outer row, look up matches in the inner side',
            'Few outer rows and an index on the inner side',
            'The outer side is larger than estimated',
          ],
          [
            'Hash join',
            'Build a hash table from one side, probe it with the other',
            'Large unsorted inputs joined by equality',
            'The hash table does not fit in memory',
          ],
          [
            'Merge join',
            'Walk two sorted inputs together',
            'Both sides are already sorted, for example by index',
            'Sorting first costs more than it saves',
          ],
        ],
      },
      trap: 'Looking for the step with the largest cost number. Cost is an estimate in arbitrary units. Use actual time multiplied by loops, and the pages read.',
      checks: [
        {
          id: 'plan-loops',
          question:
            'A plan shows `Index Scan ... (actual time=0.010..0.020 rows=1 loops=50000)`. How much work is that, and what would you check?',
          answer:
            'Time and rows are averages per loop, so it is about 50,000 times 0.02 ms, roughly one second, and 50,000 rows. It is the inner side of a nested loop. Check whether the outer side was estimated much lower: with a correct estimate the planner might have chosen a hash join.',
          points: [
            'Numbers are per loop, so multiply',
            'About one second in total',
            'Inner side of a nested loop',
            'Compare estimated and actual outer rows',
          ],
        },
        {
          id: 'nested-loop-vs-hash',
          question: 'When is a nested loop the right join, and when does it become the problem?',
          answer:
            'It is right when the outer side has few rows and the inner side has an index, since each lookup touches a few pages. It becomes the problem when the outer side is much larger than estimated, because the inner side then runs thousands of times. A hash join reads each side once and suits large equality joins.',
          points: [
            'Few outer rows plus an inner index',
            'Cost grows with every outer row',
            'Bad estimates are the usual cause',
            'Hash join for large equality joins',
          ],
        },
      ],
    },
    {
      id: 'pagination',
      title: 'Pagination that stays fast',
      level: 'production',
      gist: 'OFFSET reads and discards every skipped row, while keyset pagination starts reading where the last page ended.',
      body: [
        '`LIMIT 20 OFFSET 500000` cannot jump to row 500,000. The database produces the first 500,020 rows in order and throws away all but 20, so each page costs more than the one before.',
        'It is also unstable. If a row is inserted at the top while someone reads page 1, the last row of page 1 shows up again on page 2. If a row is deleted, one is skipped.',
        '**Keyset pagination**, also called cursor or seek pagination, remembers the sort values of the last row shown and asks for the rows after them. With an index on the same columns, every page costs the same. The sort needs a unique last column, or rows that tie at a page border are lost.',
        'The price is that you cannot jump to page 37, and changing the sort order starts a new sequence. For an admin table with a few hundred rows, `OFFSET` is fine and simpler. For feeds, exports and public APIs, use a cursor and return it as an opaque string so that you can change its content later.',
      ],
      example: {
        title: 'Page 25,001 both ways',
        lang: 'sql',
        code: `CREATE INDEX events_page ON events (created_at DESC, id DESC);

-- Reads 500,020 index entries: 1,919 pages.
SELECT id, created_at FROM events
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 500000;

-- Reads 20 index entries: 4 pages.
SELECT id, created_at FROM events
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
        note: '$1 and $2 are the values from the last row of the previous page. The row comparison means "earlier, or the same time with a smaller id".',
      },
      trap: 'Using only `created_at < $1` as the cursor. Several rows can share a timestamp, and the ones that did not fit on the page are skipped for good.',
      checks: [
        {
          id: 'offset-vs-keyset',
          question:
            'An API paginates with `OFFSET`, and deep pages time out while users report repeated items. Explain both problems and the fix.',
          answer:
            '`OFFSET` still produces every skipped row, so cost grows with depth. And it counts positions, which shift when rows are inserted or deleted between requests. Use a keyset cursor: filter on the last row’s sort values plus a unique tie-breaker, with a matching index. You give up jumping to an arbitrary page.',
          points: [
            'OFFSET reads and discards skipped rows',
            'Positions shift as data changes',
            'Filter past the last seen sort values',
            'Unique tie-breaker and matching index',
            'No jump to page N',
          ],
        },
      ],
    },
    {
      id: 'from-application-code',
      title: 'SQL from application code',
      level: 'production',
      gist: 'Send values as parameters so they can never become SQL, and count round trips, because a loop of small queries is slow.',
      body: [
        '**SQL injection** happens when input is pasted into the text of a statement and the database parses it as code. A parameter is different: the statement is sent with a placeholder and the value travels separately, after the structure is fixed. No quote in the value can change what the statement does. Escaping strings by hand tries to get the same result and fails on the case someone forgot.',
        'Placeholders stand for values only. A table name, a column name or `ASC` cannot be a parameter. When the user chooses the sort order, map their choice to a fixed list of SQL fragments that you wrote. An ORM protects you until someone uses its raw-query function with string building.',
        'The **N+1 problem** is one query for a list and then one more for each item in it. Each query is fast, so the slow query log shows nothing, but 200 round trips at 1 ms add 200 ms. Fetch the children in one query with a join or `WHERE order_id = ANY($1)`, or ask the ORM to load them eagerly. Counting queries per request in tests catches it early.',
      ],
      example: {
        title: 'Values as parameters, structure from a list',
        lang: 'ts',
        code: `// Unsafe: the input becomes part of the statement.
await db.query(\`SELECT id FROM users WHERE name = '\${name}'\`);

// Safe: the value is sent separately.
await db.query('SELECT id FROM users WHERE name = $1', [name]);

// Structure cannot be a parameter, so choose from fixed fragments.
const ORDERS = new Map([
  ['newest', 'created_at DESC, id DESC'],
  ['name', 'name ASC, id ASC'],
]);
const orderBy = ORDERS.get(sort) ?? 'created_at DESC, id DESC';
await db.query(\`SELECT id, name FROM users ORDER BY \${orderBy} LIMIT $1\`, [limit]);

// One query for all children instead of one per order.
await db.query('SELECT * FROM order_items WHERE order_id = ANY($1)', [orderIds]);`,
        note: 'With name set to \' OR 1=1 -- the first query returns every user and the second returns none. A Map is safer than an object here, since a key like "constructor" finds nothing.',
      },
      trap: 'Assuming that validation in the browser, or an ORM, removes the risk. The one raw query with a built string is the one that gets found.',
      checks: [
        {
          id: 'why-parameters-work',
          question:
            'Why does a parameterized query stop SQL injection, and what do you do for a user-chosen `ORDER BY` column?',
          answer:
            'The statement’s structure is fixed when it is parsed, and the value arrives separately as data, so it is never read as SQL. Parameters only stand for values, though. For a column or direction, look the input up in a fixed allow-list and insert your own fragment, never the user’s text.',
          points: [
            'Structure and values are sent separately',
            'The value is never parsed as SQL',
            'Identifiers cannot be parameters',
            'Allow-list for columns and direction',
          ],
        },
        {
          id: 'n-plus-one',
          question:
            'An endpoint takes 900 ms, yet no query in the log is slower than 2 ms. What do you suspect?',
          answer:
            'An N+1 pattern: one query for the list, then one per row, so the time is in the number of round trips. Count queries per request to confirm. Load the related rows in one query, by join or with a list of IDs, or turn on eager loading, and add a test that limits the query count.',
          points: [
            'Many fast queries, not one slow one',
            'Count queries per request',
            'Batch with a join or a list of IDs',
            'Guard with a query-count test',
          ],
        },
      ],
    },
    {
      id: 'transactions',
      title: 'Transactions and isolation anomalies',
      level: 'staff',
      gist: 'A transaction makes a group of changes all-or-nothing, and its isolation level decides which effects of other transactions it can suffer.',
      body: [
        'Atomicity does not make concurrent code correct. Two transactions can each read a balance of 100, subtract their own amount in application code and write the result. Both commit, and one withdrawal is gone. This is a **lost update**, and it happens at the default level of most databases.',
        'Isolation levels are defined by the anomalies they allow. The names are standard but the behavior is not. PostgreSQL defaults to Read Committed and MySQL’s InnoDB to Repeatable Read. In PostgreSQL, Repeatable Read stops the second writer with an error. In InnoDB, an `UPDATE` acts on the latest committed row, so a value computed from an earlier plain read can still overwrite it.',
        'Prefer the smallest tool that works. **One conditional statement**, such as `UPDATE ... SET balance = balance - 80 WHERE id = 1 AND balance >= 80`, needs no extra locking, and zero updated rows means "insufficient funds". If the decision has to happen in code, lock the row with `SELECT ... FOR UPDATE`, or keep a version column and update only if it has not changed.',
        '**Write skew** defeats row locks, because each transaction reads a set of rows and writes a different one. Use Serializable, or make the transactions collide on purpose by locking a shared parent row. At levels that report conflicts as errors, the application must be ready to run the **whole** transaction again, including its reads.',
      ],
      example: {
        title: 'Write skew: at least one doctor must stay on call',
        lang: 'sql',
        code: `-- Ana and Bo are both on call. Two sessions run this at the same time,
-- one for each name.
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM doctors WHERE on_call;          -- 2 in both sessions
UPDATE doctors SET on_call = false WHERE name = 'Ana';  -- 'Bo' in the other
COMMIT;                                              -- both succeed

SELECT count(*) FROM doctors WHERE on_call;          -- 0

-- With ISOLATION LEVEL SERIALIZABLE, one session fails instead:
-- ERROR: could not serialize access due to read/write dependencies
--        among transactions`,
        note: 'The sessions update different rows, so nothing conflicts at Repeatable Read. Serializable also tracks what was read, and cancels one of them.',
      },
      table: {
        columns: ['Anomaly', 'What goes wrong', 'Typical fix'],
        rows: [
          ['Dirty read', 'You read data that is later rolled back', 'Read Committed or higher'],
          ['Non-repeatable read', 'The same row differs on a second read', 'Repeatable Read'],
          ['Phantom', 'A repeated search returns new rows', 'Serializable, or a snapshot level'],
          [
            'Lost update',
            'Two read-then-write cycles overwrite each other',
            'Atomic update, row lock, version column',
          ],
          [
            'Write skew',
            'Two decisions on shared data write different rows',
            'Serializable, or lock a common row',
          ],
        ],
      },
      trap: 'Wrapping read-then-write code in `BEGIN` and `COMMIT` and considering it safe. The transaction makes the write atomic. It does not stop another one from changing what you read.',
      checks: [
        {
          id: 'lost-update-fixes',
          question:
            'Two requests read a balance of 100, subtract 30 and 50 in code, and save. What can the final balance be, and what are your options?',
          answer:
            'It can be 50 or 70 instead of 20, because the second write overwrites the first. Do the arithmetic in one `UPDATE` with a condition on the balance. If logic must run in code, use `SELECT ... FOR UPDATE` or an optimistic version check with a retry.',
          points: [
            'One update is lost',
            'Atomic UPDATE with a guard condition',
            'FOR UPDATE when logic runs in code',
            'Version column plus retry',
          ],
        },
        {
          id: 'write-skew',
          question: 'What is write skew, and why does locking the row you update not prevent it?',
          answer:
            'Two transactions read the same set of rows, each decides it is safe to act, and each updates a different row. Since the rows differ, their locks never meet, yet together they break the rule. Use Serializable with retries, or lock something both must touch, such as the parent row.',
          points: [
            'Overlapping reads, different writes',
            'Row locks do not collide',
            'Serializable detects it',
            'Or lock a shared row',
          ],
        },
        {
          id: 'retry-whole-transaction',
          question:
            'A transaction fails with a serialization error or a deadlock. What exactly should the application retry?',
          answer:
            'The whole transaction from `BEGIN`, including every read and the decisions based on them, because those values may have changed. Limit the attempts, add a short random delay, and keep effects such as emails or payments outside, so that a retry does not repeat them.',
          points: [
            'Retry from the start, not the last statement',
            'Read values are out of date',
            'Bounded attempts with random delay',
            'No external side effects inside',
          ],
        },
      ],
    },
    {
      id: 'safe-migrations',
      title: 'Schema changes without downtime',
      level: 'staff',
      gist: 'During a deploy, old and new code use the same schema, so change it in steps that both versions can live with.',
      body: [
        'A deploy is not instant. For a while the old release and the new one run together against one database, and you may have to roll back. Renaming a column in one step breaks one of them. The safe shape is **expand, migrate, contract**: add the new structure, move code and data over, and remove the old structure in a later release.',
        'Each step also has to be cheap to lock. Know which statements only change metadata and which rewrite the table or scan it while blocking writes, because that differs between databases and versions. Set a lock timeout so that a migration that cannot get its lock fails and retries instead of holding up everyone behind it.',
        'Backfill in small batches with a commit after each. One `UPDATE` of 50 million rows holds its row locks until the end, produces a burst of work for replicas, and loses everything if it fails. Batches can pause when replicas fall behind and can resume after an error.',
        'Check what a rollback means in your database. PostgreSQL can run most schema changes inside a transaction and undo them. In MySQL, `ALTER TABLE` commits the open transaction, so a failed migration can stop halfway.',
      ],
      example: {
        title: 'Renaming a column in five steps',
        lang: 'sql',
        code: `-- 1. Expand. Old code ignores the new column.
ALTER TABLE users ADD COLUMN full_name text;

-- 2. Release code that writes both columns, and wait until it runs everywhere.

-- 3. Backfill. Repeat until it reports UPDATE 0.
UPDATE users SET full_name = name
WHERE id IN (
  SELECT id FROM users
  WHERE full_name IS NULL AND name IS NOT NULL
  ORDER BY id
  LIMIT 5000
);

-- 4. Release code that reads full_name and stops writing name.

-- 5. Contract, in a later release.
ALTER TABLE users DROP COLUMN name;`,
        note: 'The backfill comes after step 2. If an old instance still wrote only name, it could change a row that had already been copied.',
      },
      trap: 'Testing the migration on a small copy and calling it fast. Lock time depends on table size and on what else is running, so test against production-sized data with traffic.',
      checks: [
        {
          id: 'rename-column',
          question: 'How do you rename a column on a busy table without downtime?',
          answer:
            'Not with a rename, since the old release still uses the old name. Add the new column, release code that writes both, backfill in batches, release code that reads the new one, then drop the old column in a later release. Every step works with the release before and after it.',
          points: [
            'Old and new code run at the same time',
            'Expand, dual write, backfill, switch, contract',
            'Backfill after dual writes are everywhere',
            'Each step can be rolled back',
          ],
        },
        {
          id: 'batched-backfill',
          question: 'Why not backfill 50 million rows with one `UPDATE`?',
          answer:
            'It keeps a lock on every row it touched until it commits, floods replication, creates a mass of old row versions, and starts over if it fails. Update a few thousand rows per transaction, commit, watch replica lag, and continue from where you stopped.',
          points: [
            'Row locks held until commit',
            'Replication lag and cleanup work',
            'All progress lost on failure',
            'Small committed batches that can resume',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Most wrong queries have the wrong number of rows',
      detail:
        'Before you check the numbers, check the grain: what does one row stand for after this join? Run a count at each step and compare it with what you expect. That finds fan-out, dropped rows and lost groups faster than reading the SQL again.',
    },
    {
      title: 'Ask about ties, NULLs and empty groups before you write',
      detail:
        'Interviewers leave these open on purpose. "What should happen if two people share second place?" shows more than a query typed quickly, and it decides which function you need.',
    },
    {
      title: 'A query can become slow without a deploy',
      detail:
        'The plan depends on statistics and data size, so the same text can get a different plan overnight. When someone says "nothing changed", compare the plans and the row counts, not the code.',
    },
  ],
};
