import type { TechSkillCourseBridge } from './types.js';

function bridge(courseId: string, title: string, focus: string): TechSkillCourseBridge {
  return {
    courseSlug: courseId,
    title,
    path: `/learn/map/${courseId}`,
    focus,
  };
}

/**
 * Course-level links from encyclopedia entries to the Linear Pad course maps
 * (`/learn/map/<courseId>`) that teach them. Lesson-level links live in `./course-links`.
 */
export const SKILL_COURSE_BRIDGES: Readonly<Record<string, readonly TechSkillCourseBridge[]>> = {
  go: [
    bridge('golang-tiny', 'Go (Micro)', 'Program shape, slices and maps, closures, goroutines with WaitGroup and channels, interfaces, and explicit errors.'),
  ],
  python: [
    bridge('python-micro-coding', 'Python (Micro)', 'Script shape, list aliasing, Counter, defaultdict and deque, closures, functools.cache, dataclasses and protocols, and exceptions.'),
  ],
  java: [
    bridge('java-micro-coding', 'Java (Micro)', 'Primitives and references, ArrayList, maps and ArrayDeque, lambdas, comparators, Unicode strings, and exceptions.'),
  ],
  sql: [
    bridge('database', 'Database', 'Window-function ranking, inner and left joins, anti-joins, and WHERE versus HAVING.'),
  ],
  postgresql: [
    bridge('database', 'Database', 'Window functions, joins, and aggregate filters in the standard SQL that PostgreSQL runs.'),
  ],
  caching: [
    bridge('design', 'Design', 'Build an O(1) LRU cache from a hash map and a recency list, then keep a cache in front of a database correct: cache-aside reads, a delete after each committed write, TTLs, and single-flight loads for hot keys.'),
  ],
  'system-design': [
    bridge('design', 'Design', 'The invariants behind LRU caches, rate limiters, and load balancers, then capacity estimates, cache invalidation, consistent hashing, quorum replication, idempotent retries, token buckets, and SLOs.'),
  ],
  'load-balancing': [
    bridge('design', 'Design', 'Round robin with a cursor, busy servers released by end time, and consistent hashing for keys that must keep reaching the same server.'),
  ],
  'distributed-systems': [
    bridge('design', 'Design', 'Consistent hashing with virtual nodes, replicas with W + R > N quorum reads and read repair, and idempotent retries with backoff and jitter.'),
  ],
  'event-driven': [
    bridge('design', 'Design', 'At-least-once delivery handled with idempotency keys, acknowledgment only after the effect commits, jittered backoff, and dead-letter queues.'),
  ],
  observability: [
    bridge('design', 'Design', 'Rate, error, and duration counters, latency histograms read as p50, p95, and p99, and SLIs measured as good over valid requests.'),
  ],
  sre: [
    bridge('design', 'Design', 'SLIs, SLO targets, error budgets in requests and downtime, and how serial dependencies multiply availability.'),
  ],
  concurrency: [
    bridge('golang-tiny', 'Go (Micro)', 'Fan out goroutines, wait with sync.WaitGroup, and collect results through a buffered channel.'),
    bridge('design', 'Design', 'Check-then-act races, one lock per invariant held from the check to the write, shards that each own their map and lock, and atomic counters.'),
  ],
  'big-o': [
    bridge('algorithms', 'Algorithms', 'Time and space bounds for graph search, dynamic programming, backtracking, binary search, and 24 algorithm patterns.'),
  ],
  'rate-limiting': [
    bridge('design', 'Design', 'Rate limiters with per-key state: cooldowns, fixed windows, sliding logs, and token buckets.'),
  ],
};
