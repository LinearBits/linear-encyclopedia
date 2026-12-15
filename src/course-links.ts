/** Linear Pad lesson items that teach or use one encyclopedia entry. */
export interface EncyclopediaLessonLink {
  readonly entryId: string;
  readonly lessonIds: readonly string[];
}

/**
 * Curated entry-to-lesson links. Lesson ids are the item ids that the
 * `@linearbits/course-*` packs in `linear-courses` publish in their `./review` inventories.
 */
export const LESSON_LINKS: readonly EncyclopediaLessonLink[] = [
  {
    entryId: 'python',
    lessonIds: [
      'python-micro-complete-script-output',
      'python-micro-none-sentinels-hints',
      'python-micro-list-append-copy',
      'python-micro-sets-counter-grouping',
      'python-micro-itertools-groupby-accumulate',
      'python-micro-function-contracts',
      'python-micro-closures-nonlocal',
      'python-micro-recursion-cache',
      'python-micro-dataclass-protocol',
      'python-micro-conditional-deque',
      'python-micro-strings-bytes-parsing',
      'python-micro-io-exceptions-assertions',
    ],
  },
  {
    entryId: 'go',
    lessonIds: [
      'go-tiny-program-shape-output',
      'go-tiny-numeric-widths-conversions',
      'go-tiny-slice-make-append-copy',
      'go-tiny-full-slice-capacity',
      'go-tiny-map-crud-comma-ok',
      'go-tiny-closures-captured-state',
      'go-tiny-waitgroup-fan-in',
      'go-tiny-method-sets-interfaces',
      'go-tiny-bytes-runes-parsing',
      'go-tiny-io-errors-tests',
    ],
  },
  {
    entryId: 'java',
    lessonIds: [
      'java-micro-program-shape-output',
      'java-micro-primitives-references-wrappers',
      'java-micro-casts-constants-enums',
      'java-micro-arraylist-operations',
      'java-micro-compute-merge-maps',
      'java-micro-lambdas-captured-state',
      'java-micro-object-reference-identity',
      'java-micro-interfaces-comparators',
      'java-micro-arraydeque-stack',
      'java-micro-unicode-builders-parsing',
      'java-micro-io-exceptions-tests',
    ],
  },
  {
    entryId: 'sql',
    lessonIds: [
      'database-ranking-within-groups',
      'database-joins-and-anti-joins',
      'database-where-vs-having',
    ],
  },
  {
    entryId: 'postgresql',
    lessonIds: [
      'database-ranking-within-groups',
      'database-joins-and-anti-joins',
      'database-where-vs-having',
    ],
  },
  {
    entryId: 'system-design',
    lessonIds: [
      'design-constant-time-state',
      'design-rate-limiters',
      'design-load-balancing',
      'design-capacity-estimates',
      'design-cache-invalidation',
      'design-consistent-hashing',
      'design-replication-quorums',
      'design-idempotent-retries',
      'design-token-buckets',
      'design-slos-and-percentiles',
    ],
  },
  {
    entryId: 'concurrency',
    lessonIds: ['go-tiny-waitgroup-fan-in', 'design-thread-safety'],
  },
  {
    entryId: 'caching',
    lessonIds: ['design-constant-time-state', 'design-cache-invalidation'],
  },
  {
    entryId: 'memcached',
    lessonIds: ['design-cache-invalidation', 'design-consistent-hashing'],
  },
  {
    entryId: 'redis',
    lessonIds: ['design-cache-invalidation', 'design-token-buckets'],
  },
  {
    entryId: 'observability',
    lessonIds: ['design-slos-and-percentiles'],
  },
  {
    entryId: 'prometheus',
    lessonIds: ['design-slos-and-percentiles'],
  },
  {
    entryId: 'grafana',
    lessonIds: ['design-slos-and-percentiles'],
  },
  {
    entryId: 'big-o',
    lessonIds: [
      'backtracking-recursion-tree',
      'dp-overlapping-subproblems',
      'ext-math-limits-growth-rates',
    ],
  },
  {
    entryId: 'sre',
    lessonIds: ['design-slos-and-percentiles'],
  },
  {
    entryId: 'event-driven',
    lessonIds: ['design-idempotent-retries'],
  },
  {
    entryId: 'kafka',
    lessonIds: ['design-idempotent-retries'],
  },
  {
    entryId: 'rabbitmq',
    lessonIds: ['design-idempotent-retries'],
  },
  {
    entryId: 'distributed-systems',
    lessonIds: [
      'design-consistent-hashing',
      'design-replication-quorums',
      'design-idempotent-retries',
    ],
  },
  {
    entryId: 'cassandra',
    lessonIds: ['design-consistent-hashing', 'design-replication-quorums'],
  },
  {
    entryId: 'load-balancing',
    lessonIds: ['design-load-balancing', 'design-consistent-hashing'],
  },
  {
    entryId: 'rate-limiting',
    lessonIds: ['design-rate-limiters', 'design-token-buckets'],
  },
];
