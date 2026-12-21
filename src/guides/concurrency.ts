import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'concurrency',
  reviewed: '2026-12',
  scope:
    'Threads, async code and shared memory, with examples in Go 1.26, Python 3.14 and Node.js 24',
  model:
    'Concurrent code is several sequences of steps whose relative order you do not control. The scheduler can pause any of them at almost any point, so the code is correct only if every possible order gives a right answer. The tools do one of three things: they rule out some orders (locks), make a step indivisible (atomics), or remove the sharing (messages and data that never changes).',
  concepts: [
    {
      id: 'concurrency-vs-parallelism',
      title: 'Concurrency and parallelism',
      level: 'core',
      gist: 'Concurrency means several tasks are in progress; parallelism means several steps run at the same instant.',
      body: [
        '**Concurrency** is about structure: tasks overlap in time and their steps can interleave. **Parallelism** is about execution: steps run at the same instant, which takes several cores. One core can run a thousand concurrent tasks by switching between them.',
        'Which one helps depends on what the program waits for. If it waits for networks and disks (**I/O-bound**), concurrency alone helps, because one task can use the CPU while others wait. If it computes all the time (**CPU-bound**), only more cores help. More threads than cores then adds switching and no speed.',
        'The part that must run in sequence limits the gain. **Amdahl’s law** says that with a serial share s and n cores the speed-up is 1 / (s + (1 − s) / n). If 10% is serial, 8 cores give 4.7 times, 64 cores give 8.8 times, and no number of cores gives more than 10.',
        'Races do not need parallelism. If a thread can be paused between reading a value and writing it back, one core is enough to go wrong.',
      ],
      trap: 'Adding threads to a computation that already keeps every core busy. The work does not get done faster, and the switching costs something. Reduce the serial part or the work itself.',
      checks: [
        {
          id: 'amdahl-limit',
          question:
            'A job is 10% serial and takes 100 seconds on one core. How long does it take on 8 cores, and what is the best you can ever reach?',
          answer:
            'About 21 seconds: the 10 serial seconds stay, and the other 90 are divided by 8, which is 11.25. That is a speed-up of 4.7 and not 8. With unlimited cores the 10 serial seconds remain, so 10 times is the limit. To go further I have to shrink the serial part.',
          points: [
            '10 + 90 / 8 = 21.25 seconds',
            'Speed-up of about 4.7',
            'The limit is 1 / 0.1 = 10',
            'Reduce the serial share',
          ],
        },
        {
          id: 'single-core-race',
          question: 'Can a program that runs on a single core have a race condition?',
          answer:
            'Yes. The scheduler can pause one thread between reading a counter and writing it back, and let another thread do the same in between. One increment is lost, although no two instructions ran at the same instant. A race needs interleaving, not parallelism.',
          points: [
            'The scheduler can switch between a read and a write',
            'Interleaving is enough',
            'More cores only make it more frequent',
          ],
        },
      ],
    },
    {
      id: 'threads-processes-coroutines',
      title: 'Processes, threads and coroutines',
      level: 'core',
      gist: 'They differ in whether memory is shared and in who decides when to switch.',
      body: [
        'A **process** has its own memory. A crash stays inside it, and data has to be sent across. **Threads** share the memory of one process, so passing data is cheap and any thread can damage what another one uses.',
        'The operating system may pause a thread at any instruction, which is **preemptive** switching. A **coroutine** or async function gives up control only at an `await`, which is **cooperative**. Nothing else runs on that event loop between two awaits. That rules out many races, and a coroutine that never awaits stops all the others.',
        'Every operating system thread needs its own stack, and the kernel does the switching, so tens of thousands of them become expensive. Goroutines and Java’s virtual threads are switched by the runtime on a few system threads. You write ordinary blocking code and can have very many of them.',
        'Runtimes add rules of their own. In standard Python, the global interpreter lock lets only one thread run Python code at a time. Threads therefore help with waiting and not with computing; for that, use processes or the separate free-threaded build. Node runs your JavaScript on one thread, and its worker threads mostly exchange messages.',
      ],
      table: {
        columns: ['Unit', 'Memory', 'Switched by', 'Use it for'],
        rows: [
          ['Process', 'Separate', 'Operating system', 'Isolation, computing in Python'],
          ['System thread', 'Shared', 'Operating system', 'Computing on several cores'],
          ['Goroutine, virtual thread', 'Shared', 'Language runtime', 'Very many tasks that wait'],
          [
            'Async function',
            'Shared, on one thread',
            'The code itself, at each await',
            'Very many tasks that wait',
          ],
        ],
      },
      trap: 'Expecting async functions or virtual threads to make a computation faster. They let more tasks wait at low cost. The CPU work takes as long as before.',
      checks: [
        {
          id: 'python-threads-cpu',
          question:
            'You split a heavy calculation over 8 threads in standard Python and it does not get faster. Why, and what do you use instead?',
          answer:
            'The global interpreter lock lets one thread at a time run Python code, so the threads take turns. Use processes, a library that computes outside the lock, or the free-threaded build if your packages support it. Threads are still right for waiting on networks and files, because a thread gives the lock up while it waits.',
          points: [
            'The lock allows one thread of Python code at a time',
            'Processes or the free-threaded build for computing',
            'Threads still help with I/O',
          ],
        },
        {
          id: 'many-idle-connections',
          question:
            'You need to hold 20,000 mostly idle connections. One system thread per connection, an event loop, or goroutines?',
          answer:
            'Not a system thread each, because 20,000 stacks and the switching are expensive for tasks that only wait. An event loop keeps a small object per connection but needs async code everywhere and must never be blocked. Goroutines or virtual threads cost little too and keep plain blocking code. I would choose by the language the team uses.',
          points: [
            'System threads are too expensive for waiting',
            'Event loop: cheap, but never block it',
            'Goroutines or virtual threads: cheap, with blocking code',
          ],
        },
      ],
    },
    {
      id: 'race-conditions',
      title: 'Race conditions and critical sections',
      level: 'core',
      gist: 'A race is a gap between looking at shared state and acting on it, in which somebody else changes it.',
      body: [
        'A **race condition** is a bug that depends on timing. Nearly all have one of two shapes. In **read-modify-write**, two tasks read 5, both add one, and both store 6. In **check-then-act**, a task tests something and acts on it after it has stopped being true.',
        'The **critical section** is the stretch that must not be interleaved. It starts at the read your decision depends on, not at the write. If you protect only the write, you have protected nothing.',
        'You do not need threads for this. In async code other callbacks run at every `await`, so whatever you checked before it may be false after it.',
        'With several servers, a lock inside one process does not help, because the other server does not see it. The database has to protect the data, through a conditional update, a unique constraint or a row lock.',
      ],
      example: {
        title: 'A race in single-threaded code',
        lang: 'javascript',
        code: `let balance = 100;
const saveToDatabase = () => new Promise((resolve) => setTimeout(resolve, 10));

async function withdraw(amount) {
  if (balance < amount) return 'declined';
  await saveToDatabase(); // other callbacks run here
  balance -= amount;
  return 'paid';
}

console.log(await Promise.all([withdraw(80), withdraw(80)]), balance);`,
        note: "Prints `[ 'paid', 'paid' ] -60`. Both calls pass the check before either one subtracts. Subtract before the `await`, and give the money back if saving fails, and the second call is declined.",
      },
      trap: 'Using a thread-safe map and calling the code thread-safe. `if (!map.containsKey(k)) map.put(k, v)` still has a gap between two safe calls. Use the one operation that does both, such as `putIfAbsent`.',
      checks: [
        {
          id: 'race-without-threads',
          question:
            'Node runs JavaScript on one thread. How can two withdrawals still overdraw an account?',
          answer:
            'Each one checks the balance and then awaits something. During that `await` the other runs and passes the same check. Then both subtract. The single thread only guarantees that nothing interrupts the code between two awaits. Do the check and the change without an `await` in between, or let the database do both in one conditional update.',
          points: [
            'Other code runs at every await',
            'The check is out of date after it',
            'Keep check and change together',
            'Or use a conditional update in the database',
          ],
        },
        {
          id: 'second-server-breaks-lock',
          question:
            'You fixed a double booking with a mutex. It comes back when you start a second server. Why, and what is the right place for the fix?',
          answer:
            'A mutex protects memory in one process, and the second server has its own. Both can check the same seat at the same time. The rule belongs where the shared data is: a unique constraint on seat and show, an update that succeeds only if the seat is free, or a row lock in the transaction.',
          points: [
            'An in-process lock covers one process',
            'The shared state is in the database',
            'Unique constraint, conditional update or row lock',
          ],
        },
      ],
    },
    {
      id: 'locks-and-conditions',
      title: 'Mutex, semaphore, condition variable',
      level: 'core',
      gist: 'A mutex protects data, a semaphore limits how many may proceed, and a condition variable lets a thread sleep until something is true.',
      body: [
        'A **mutex** lets one thread in at a time, and the thread that locked it unlocks it. Think of it as belonging to the data and not to a piece of code: every place that touches the data takes the lock, reads included.',
        'A **semaphore** is a number of permits. `acquire` takes one or waits, `release` returns one, and any thread may release. Use it to limit how many do something at once, for example ten calls at a time to a partner’s API.',
        'A **condition variable** is for waiting until the data has some property, such as "the queue is not empty". You hold the lock, test the condition and call `wait`, which releases the lock and sleeps in one step. A thread that changes the data calls `notify`.',
        'Always wait in a `while` loop and not in an `if`. Between the wake-up and getting the lock back, another thread may have taken the item. Some systems, Java among them, also allow a thread to wake up without a notification.',
      ],
      example: {
        title: 'A bounded queue from one lock and two conditions',
        lang: 'python',
        code: `import threading
from collections import deque

class BoundedQueue:
    def __init__(self, capacity):
        self.items, self.capacity = deque(), capacity
        lock = threading.Lock()
        self.not_full = threading.Condition(lock)
        self.not_empty = threading.Condition(lock)

    def put(self, item):
        with self.not_full:
            while len(self.items) >= self.capacity:
                self.not_full.wait()       # gives up the lock while asleep
            self.items.append(item)
            self.not_empty.notify()

    def take(self):
        with self.not_empty:
            while not self.items:
                self.not_empty.wait()
            item = self.items.popleft()
            self.not_full.notify()
            return item`,
        note: 'Both conditions share one lock, so entering either of them locks the same data. If `wait` kept the lock, nobody could ever add an item. In real code use `queue.Queue(maxsize)`, which works in this way.',
      },
      trap: 'Unlocking only at the end of the normal path. An exception in the middle leaves the lock taken, and the next thread waits forever, far from the line that failed. Use `with lock`, `defer mu.Unlock()` or `try`/`finally`.',
      checks: [
        {
          id: 'mutex-or-semaphore',
          question: 'When do you use a semaphore instead of a mutex?',
          answer:
            'A mutex protects shared data: one holder, and the same thread unlocks it. A semaphore counts permits, so it limits how many do something at once, such as ten concurrent calls to a slow API, and one thread may release what another acquired. A semaphore with one permit looks like a mutex but has no owner, which makes mistakes harder to find.',
          points: [
            'Mutex: exclusive access to data, has an owner',
            'Semaphore: N at a time, no owner',
            'Use it to limit concurrency',
          ],
        },
        {
          id: 'wait-in-a-loop',
          question: 'Why do you call `wait` in a `while` loop and not after an `if`?',
          answer:
            'Because being woken does not mean the condition holds. The waiting thread has to get the lock back first, and another consumer can take the item before that. Some platforms also allow wake-ups without a notification. The loop tests again and goes back to sleep if there is nothing to do.',
          points: [
            'Another thread may get there first',
            'Wake-ups without a notification are allowed',
            'Test the condition again while holding the lock',
          ],
        },
      ],
    },
    {
      id: 'deadlock',
      title: 'Deadlock',
      level: 'core',
      gist: 'A deadlock is a circle of threads that each hold something the next one needs, and breaking any part of the circle prevents it.',
      body: [
        'One thread holds lock 1 and wants lock 2. Another holds 2 and wants 1. Neither goes on. Four things must be true together: the locks are exclusive, a thread keeps one while it waits for another, nobody can take a lock away, and the waiting forms a circle.',
        'The circle is the easiest to break. Give all locks a fixed **order** and always take them in that order. For a transfer between accounts, lock the smaller account ID first, whichever way the money goes.',
        'Other ways break the other conditions. Hold only one lock at a time. Or try with a time limit, and if it fails release everything, wait a random moment and start again. Without the random wait two threads can keep giving way to each other forever, which is a **livelock**.',
        'Not every lock looks like one. A task in a thread pool that waits for another task in the same full pool is stuck. So is code that holds one database connection and waits for a second from an empty pool. Databases look for circles among their transactions and cancel one, so your code has to be ready to run it again.',
        'Never call code you do not know, such as a callback, while you hold a lock. It may try to take the same lock, or one in the wrong order.',
      ],
      example: {
        title: 'A deadlock without a lock in sight',
        lang: 'python',
        code: `from concurrent.futures import ThreadPoolExecutor

pool = ThreadPoolExecutor(max_workers=1)

def child():
    return "done"

def parent():
    return pool.submit(child).result(timeout=1)

print(type(pool.submit(parent).exception()).__name__)`,
        note: 'Prints `TimeoutError`. The only worker runs `parent`, which waits for `child`, which waits for a worker. With 50 workers the same thing happens as soon as 50 parents run at once. Without the timeout it would hang forever.',
      },
      trap: 'Taking two locks in the order of the arguments, as in `lock(from); lock(to)`. It works in every test, until a transfer from A to B meets one from B to A.',
      checks: [
        {
          id: 'transfer-deadlock',
          question:
            '`transfer(from, to)` locks `from` and then `to`. How does it deadlock, and what is the smallest fix?',
          answer:
            'Two transfers run in opposite directions: one holds A and wants B, the other holds B and wants A. Both wait forever. Lock the two accounts in a fixed order, such as the smaller ID first, regardless of direction. Then both want the same lock first and one simply waits its turn, so no circle can form.',
          points: [
            'Opposite directions form a circle',
            'Order the locks by a stable ID',
            'Also handle a transfer to the same account',
          ],
        },
        {
          id: 'pool-waits-on-itself',
          question:
            'Tasks in a thread pool submit subtasks to the same pool and wait for them. It works in tests and freezes in production. Why?',
          answer:
            'Under load, every worker runs a parent task that waits for a subtask, and the subtasks sit in the queue with no worker left to run them. It is a deadlock on workers instead of locks. Use a separate pool for the subtasks, let the parent continue in a callback instead of blocking, or run the subtask directly.',
          points: [
            'All workers wait for work that is still queued',
            'It needs enough parents at the same time',
            'Separate pools, or do not block',
          ],
        },
      ],
    },
    {
      id: 'bounded-queues',
      title: 'Producers, consumers and bounded queues',
      level: 'core',
      gist: 'A queue separates making work from doing it, and its limit decides what happens when work arrives too fast.',
      body: [
        'Put a queue between the code that creates work and the code that does it. Each can go at its own pace, you can add workers, and the queue is the only thing they share.',
        'Give it a limit. If producers are only slightly faster, an unlimited queue grows until memory runs out. Long before that, each item waits so long that its result is useless. A **bounded** queue forces a decision when it is full: let the producer wait, drop something, or refuse.',
        'Letting the producer wait is **backpressure**: the slowness travels back to the source, where something can be done about it. For a web request it is better to refuse at once and let the client try later. For metrics, dropping the oldest may be fine.',
        'Choose the size from the longest acceptable wait. If the workers handle 200 items a second and nothing may wait longer than half a second, more than 100 waiting items is a promise you cannot keep.',
        'Stopping needs a plan too. Stop the producers first, let the workers finish what is queued, then tell them to end, for example by closing the channel, and wait for them with a time limit.',
      ],
      trap: 'Making the queue bigger because it keeps filling up. It takes longer to fill, and then every item is older when its turn comes. If work arrives faster than it is done, only more workers or less work will help.',
      checks: [
        {
          id: 'unbounded-queue',
          question:
            'A service uses an unlimited in-memory queue. What do users see when it gets slightly too much traffic for an hour?',
          answer:
            'First nothing, then everything gets slower. The backlog grows each second, so each request waits longer than the one before. Clients time out and retry, which adds work, and the service still processes requests nobody is waiting for. In the end it runs out of memory and loses the whole queue. A limit would have refused a few requests early.',
          points: [
            'Waiting time grows without end',
            'Work is done for clients that have left',
            'Memory runs out and the queue is lost',
            'A limit turns this into a few early refusals',
          ],
        },
        {
          id: 'queue-size',
          question:
            'Workers finish 200 items a second, and a result older than half a second is useless. How long may the queue be, and what do you do when it is full?',
          answer:
            'At most 100 items, because the last of them would wait 100 divided by 200, which is half a second. When it is full, refuse new work at once, so that the caller can react. A longer queue would only accept items whose results come too late.',
          points: [
            'Size = rate × longest acceptable wait',
            '200 × 0.5 = 100',
            'Refuse or push back when it is full',
          ],
        },
      ],
    },
    {
      id: 'atomics-and-cas',
      title: 'Atomics and compare-and-swap',
      level: 'production',
      gist: 'An atomic operation cannot be split, and compare-and-swap builds any update of one value out of "change it only if it is still what I read".',
      body: [
        'A processor can do a few small operations indivisibly, such as adding to a number. An **atomic** increment never loses an update, and no thread has to sleep. For a single counter or flag that is all you need.',
        '**Compare-and-swap** (CAS) is the building block for the rest: set this to the new value, but only if it still holds the old one, and tell me whether you did. Read the value, compute the next one, try to swap. If somebody was faster, start again with the fresh value. An SQL update with `WHERE version = 7` is the same idea.',
        'It works well while conflicts are rare. When many threads fight over one variable, most attempts fail and are repeated. Then split the variable, for example one counter per thread, added up when somebody reads it.',
        'Atomic operations do not combine. If a sum and a count are two atomic variables, a reader can see the new sum with the old count. Put both into one value that is swapped as a whole, or use a lock.',
        'CAS compares values, not history. If a value goes from A to B and back to A, the swap succeeds although something happened in between. This **ABA problem** matters in lock-free structures that reuse memory. A version number that only rises solves it.',
      ],
      example: {
        title: 'Reserving the last seat once',
        lang: 'go',
        code: `// reserve takes one seat unless none are left.
func reserve(seats *atomic.Int64) bool {
	for {
		left := seats.Load()
		if left == 0 {
			return false
		}
		if seats.CompareAndSwap(left, left-1) {
			return true
		}
	}
}`,
        note: 'With 100 seats and 1,000 goroutines calling it once each, exactly 100 get true and 0 seats remain. Checking the number and then calling `seats.Add(-1)` would leave a gap in which the last seat is sold twice.',
      },
      trap: 'Writing your own lock-free queue to avoid a mutex. Such code is hard to get right, hard to test, and often no faster. Use atomics for counters, flags and swapping a pointer, and take the rest from a library.',
      checks: [
        {
          id: 'cas-loop',
          question:
            'How do you sell the last seat exactly once with compare-and-swap, and what does a failed swap tell you?',
          answer:
            'Read the number of seats. If it is zero, stop. Otherwise try to swap it for one less, on the condition that it still has the value I read. A failed swap means that somebody changed it in between, so my decision is out of date. I read again and decide again. No update is lost and no lock is held.',
          points: [
            'Read, decide, swap if unchanged',
            'Failure means the value changed meanwhile',
            'Loop with the fresh value',
          ],
        },
        {
          id: 'two-atomics',
          question:
            'A class keeps a sum and a count in two atomic variables and reports the average. What is wrong with it?',
          answer:
            'Each variable is safe alone, but the pair is not. A reader can come between the two updates and divide the new sum by the old count. Put both numbers in one immutable object and swap the reference, or guard both with one lock for reading and writing.',
          points: [
            'Atomicity does not cover two variables',
            'A reader can see a mixed state',
            'Swap one combined value or use a lock',
          ],
        },
      ],
    },
    {
      id: 'memory-visibility',
      title: 'Memory visibility and happens-before',
      level: 'production',
      gist: 'A write in one thread is guaranteed to be visible in another only if some synchronization connects the two.',
      body: [
        'Writing a variable in one thread does not mean that another thread sees it. The compiler may keep the value in a register or change the order of instructions, and processors reorder too. Inside one thread you never notice. Between two threads you can.',
        'A language’s memory model says when a write must be visible, using a relation called **happens-before**. Unlocking a mutex happens before the next lock of it. A write to a Java `volatile` field, or to an atomic in Go, happens before a read that sees it. Starting a thread happens before its first step. Without such a link you may assume nothing.',
        'Two accesses to the same variable, at least one of them a write, with no such link are a **data race**. In C++ that makes the behavior of the whole program undefined. Java and Go limit the damage and still do not promise that you read a sensible combination of values.',
        'So a lock does two jobs: it keeps others out, and it makes earlier writes visible. That is why a reader needs it too, even to read a single field.',
        'The link carries everything written before it. Fill in an object, then set an atomic flag, and whoever sees the flag also sees the object. But visible does not mean indivisible: `count++` on a `volatile` field is still a read and a write with a gap between them.',
      ],
      example: {
        title: 'Publishing with an atomic flag',
        lang: 'go',
        code: `var config *Config
var ready atomic.Bool

func load() {
	config = readConfig() // 1. ordinary write
	ready.Store(true)     // 2. atomic write publishes it
}

func handle() {
	if ready.Load() { // 3. seeing true
		use(config) // 4. means the config is visible too
	}
}`,
        note: 'If `ready` were an ordinary bool, step 4 could use a nil pointer even after step 3 saw true, because nothing would connect the two writes to the two reads.',
      },
      trap: 'Stopping a thread with an ordinary `running = false`. The compiler may read the variable once and never again, so the loop may never end. It often works in a debug build and fails after optimization.',
      checks: [
        {
          id: 'stop-flag',
          question:
            'A worker loops while `running` is true, another thread sets it to false, and the worker never stops. How is that possible?',
          answer:
            'Nothing connects the write to the reads, so the language does not promise that the worker ever sees it. The compiler may load the variable once and reuse it. Make the flag atomic, or `volatile` in Java, or use a cancellation signal such as a channel. Then the write has to become visible.',
          points: [
            'No happens-before between write and read',
            'The compiler may read it only once',
            'Use an atomic, volatile or a cancellation signal',
          ],
        },
        {
          id: 'volatile-counter',
          question:
            'A Java field is `volatile` and two threads run `count++` on it a thousand times each. Is the result 2,000?',
          answer:
            'Not reliably. `volatile` makes each read see the latest write, but `count++` is a read, an addition and a write. Both threads can read the same number and store the same result, so updates get lost. Use `AtomicInteger`, `LongAdder` for a very busy counter, or a lock.',
          points: [
            'Volatile gives visibility, not atomicity',
            'Increment is read, add, write',
            'Use an atomic increment or a lock',
          ],
        },
      ],
    },
    {
      id: 'contention',
      title: 'Contention and read-write locks',
      level: 'production',
      gist: 'How long a lock is held sets the maximum speed, and a read-write lock helps only when reads are long and writes are rare.',
      body: [
        'A free lock costs very little. A lock that others want makes threads queue. The time it is **held** sets a ceiling: if every request holds one global lock for 2 ms, the service cannot do more than 500 requests a second, on any machine.',
        'So hold it for less time. Do network calls, logging and parsing outside, and keep only the change of shared data inside. Then divide the lock: with 64 locks chosen by a hash of the key, threads with different keys rarely meet.',
        'A **read-write lock** admits many readers or one writer. It pays off when reads take long and writes are rare. For very short reads it gains little, because each reader still has to update a counter inside the lock, and the cores take turns with that piece of memory just as they do with a mutex.',
        'Learn its rules before you use it. In Go, a waiting writer keeps new readers out so that it gets its turn. A goroutine that takes the read lock twice can therefore deadlock with a writer that arrives in between. You also cannot turn a read lock into a write lock. Release it, take the write lock, and check your condition again.',
        'Profile before you change anything. Go has a mutex profile, and Java Flight Recorder shows which locks threads wait for.',
      ],
      trap: 'Replacing every mutex by a read-write lock because "we mostly read". If the protected code is a single map lookup, measure it: the gain may be zero, and the rules are stricter.',
      checks: [
        {
          id: 'lock-ceiling',
          question:
            'Each request holds one global lock for 2 ms. How many requests per second can a 64-core server handle, and how do you raise that?',
          answer:
            'At most 500, because only one request at a time can be inside and 1,000 ms divided by 2 ms is 500. The cores do not matter. Move I/O and computing out of the locked part, so that it takes microseconds, then split the lock by key so that requests for different keys do not wait for each other.',
          points: [
            '1 / hold time = 500 per second',
            'More cores do not change it',
            'Shorten the hold first',
            'Then split the lock by key',
          ],
        },
        {
          id: 'rwlock-no-gain',
          question:
            'You replace a mutex with a read-write lock around a quick map lookup, 99% of calls are reads, and throughput barely changes. Why?',
          answer:
            'Readers no longer exclude each other, but each of them still updates the lock’s reader counter. For a lookup that takes nanoseconds, that shared update is most of the cost. Split the map into parts with their own locks, or publish an immutable copy that readers can use without any lock.',
          points: [
            'Readers still write to the lock itself',
            'Short sections leave nothing to gain',
            'Shard, or use immutable snapshots',
          ],
        },
      ],
    },
    {
      id: 'pool-sizing',
      title: 'Pool sizes and Little’s law',
      level: 'production',
      gist: 'The number of things in progress is the arrival rate times the time each one takes, and that number sizes your pools.',
      body: [
        '**Little’s law**: the average number of things in a stable system equals the arrival rate times the average time each one stays. With 200 requests a second that take 250 ms each, 50 are in progress on average. Compute this first for threads, connections and queues.',
        'For work that only computes, about one thread per core is right. For work that mostly waits, a thread uses its core only part of the time, so a starting point is cores × (1 + waiting time / computing time). On 8 cores with 90 ms of waiting and 10 ms of computing, that is 80.',
        'Then look at what stands behind the pool. If all 80 threads need one of 10 database connections for most of their time, you have about 10 that work and 70 that queue. The smallest limit on the path sets the speed, and a larger pool in front only moves the queue.',
        'Do not plan to use a pool completely. Arrivals are uneven, so waiting grows steeply near the limit. The table shows the simplest queueing model, with one worker, random arrivals and jobs of 10 ms on average.',
        'You do not pool goroutines or virtual threads, because they are cheap. You still limit the scarce thing behind them, with a semaphore or the size of the connection pool.',
      ],
      table: {
        columns: ['How busy the worker is', 'Average time for a 10 ms job, waiting included'],
        rows: [
          ['50%', '20 ms'],
          ['80%', '50 ms'],
          ['90%', '100 ms'],
          ['95%', '200 ms'],
        ],
      },
      trap: 'Raising the pool from 50 to 500 because requests are waiting. If the database is the limit, it now gets 500 queries at once, each of them slower, and the timeouts increase.',
      checks: [
        {
          id: 'connections-needed',
          question:
            'A service handles 1,200 requests a second, and each holds a database connection for 50 ms. How many connections does it need?',
          answer:
            'On average 60 are busy, because 1,200 times 0.05 seconds is 60. A pool of exactly 60 would run at 100% and requests would queue without end, so I would give it room, for example 80, which is 75% busy. If that is too many for the database, the way forward is to hold each connection for less time.',
          points: [
            'Little’s law: 1,200 × 0.05 = 60',
            'Leave room, since full use means long queues',
            'Shorter hold time lowers the need',
          ],
        },
        {
          id: 'bigger-pool-slower',
          question:
            'Requests wait for a thread, you make the pool ten times larger, and latency gets worse. What happened?',
          answer:
            'The threads were not the limit. They were waiting for something behind them, such as the database. Now ten times as many requests compete for it, each takes longer, and memory and switching cost more. Find the resource that is actually full, and size the pool to what it can serve.',
          points: [
            'The queue moved to the real limit',
            'More competition makes each call slower',
            'Find the full resource first',
          ],
        },
      ],
    },
    {
      id: 'async-io',
      title: 'Async I/O and the event loop',
      level: 'production',
      gist: 'One thread can wait for thousands of connections, as long as nothing keeps that thread busy.',
      body: [
        'With blocking I/O, every waiting request keeps a thread. With **async I/O** the program tells the operating system which connections it is interested in, and one thread handles whichever is ready. A waiting request then costs a small object.',
        'The price is that this thread must never be kept busy. While Node parses a very large JSON body, no other request, timer or health check runs. Do such work in small pieces, move it to a worker thread, or limit the size you accept.',
        'Async does not mean unlimited, and it does not mean parallel by itself. An `await` inside a loop runs one item after the other. `Promise.all` over 10,000 items starts all of them at once, which can exhaust sockets and gets you rate-limited. Usually you want a fixed number in progress.',
        'There are still threads behind it. In Node, file access, `dns.lookup`, compression and some of the crypto functions share a small pool, four threads by default. A few slow file reads can therefore hold up password hashing.',
        'If your language has cheap threads, as Go and recent Java do, ordinary blocking code scales in the same way and is easier to read and debug.',
      ],
      example: {
        title: 'At most eight at a time',
        lang: 'javascript',
        code: `async function mapLimit(items, limit, work) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await work(items[i]);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

let running = 0;
let peak = 0;
const fetchPage = async (id) => {
  peak = Math.max(peak, ++running);
  await new Promise((resolve) => setTimeout(resolve, 5));
  running--;
  return id;
};

const pages = await mapLimit([...Array(100).keys()], 8, fetchPage);
console.log(pages.length, peak);`,
        note: 'Prints `100 8`. Taking the next index needs no lock, because there is no `await` between the test and `next++`, so no other worker can run in between.',
      },
      trap: 'Calling a blocking function in an async one, such as `time.sleep` or `requests.get` in an asyncio handler. Every other request on that loop stands still meanwhile. Use an async library, or `asyncio.to_thread`.',
      checks: [
        {
          id: 'loop-blocked',
          question:
            'In a Node service, the p99 of all routes jumps whenever one customer uploads a large file. What is the likely cause?',
          answer:
            'Something handles that file on the main thread, for example parsing it as JSON, and all other requests wait until it is done. A profile or the event-loop delay would confirm it. Stream the file, process it in pieces, move the work to a worker thread, or limit the size.',
          points: [
            'All routes share one thread',
            'Long synchronous work stops the others',
            'Measure event-loop delay',
            'Stream, split, or use a worker',
          ],
        },
        {
          id: 'promise-all-flood',
          question:
            'You call `Promise.all` on 10,000 URLs and get connection errors. An `await` in a loop is too slow. What do you do?',
          answer:
            'Limit the number in progress. `Promise.all` starts all 10,000 at once, which overloads sockets and the other side, and the loop does one at a time. A few workers that each take the next URL when they finish one give, say, 20 at a time. I choose the number by what the other service allows.',
          points: [
            'Promise.all starts everything at once',
            'The loop is sequential',
            'A fixed number of workers takes from a shared list',
            'Choose the limit from the receiver’s capacity',
          ],
        },
      ],
    },
    {
      id: 'message-passing',
      title: 'Channels, actors and cancellation',
      level: 'production',
      gist: 'Give each piece of data one owner and let others send it messages, and give every task a way to end.',
      body: [
        'Instead of letting threads share data behind a lock, you can give the data one owner and let others send it messages. The owner handles them one at a time, so its state needs no lock. An **actor** is such an owner with a mailbox. A **channel** is a pipe between two tasks.',
        'Sending hands over ownership. If you change an object after you sent it, you are back to shared memory without protection.',
        'Channels suit things that move: pipelines, results, signals to stop. A mutex suits state that stays in one place, such as a cache or a counter, and is shorter there. Using both in one program is normal.',
        'The typical bug is a **leak**. A goroutine that sends to a channel nobody reads any more waits forever and keeps its memory. Every task needs a way out: room in the channel, or a cancellation signal that it also listens to.',
        '**Structured concurrency** turns that into a rule: a task does not end before the tasks it started, and when one fails the others are canceled. Python’s `asyncio.TaskGroup` works this way, and `errgroup` with a context comes close in Go.',
      ],
      example: {
        title: 'The first answer wins and nobody is left behind',
        lang: 'go',
        code: `func search(ctx context.Context, query func(string) string,
	replicas []string) (string, error) {
	results := make(chan string, len(replicas)) // room for the losers
	for _, replica := range replicas {
		go func() { results <- query(replica) }()
	}
	select {
	case first := <-results:
		return first, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}`,
        note: 'The size of the channel matters. The function returns after the first answer, and the slower goroutines can still put theirs into the channel and end. With an unbuffered channel they would wait forever.',
      },
      trap: 'Believing that message passing rules out deadlocks. Two actors that each send a request and wait for the other’s reply form the same circle as two locks.',
      checks: [
        {
          id: 'goroutine-leak',
          question:
            'A function starts three goroutines, returns the first result, and memory grows for days. What is leaking?',
          answer:
            'The two slower goroutines. They try to send to an unbuffered channel that nobody reads after the function has returned, so they wait forever and keep their stacks and data. Give the channel room for all results, or pass a context and let each goroutine also wait for its cancellation.',
          points: [
            'Senders block on a channel without a reader',
            'Blocked goroutines are never cleaned up',
            'Buffer for all results, or cancel with a context',
          ],
        },
        {
          id: 'channel-or-mutex',
          question: 'When do you use a channel and when a mutex?',
          answer:
            'A channel when something moves: work handed to workers, results coming back, a signal to stop. After sending, the receiver owns the data. A mutex when state stays in place and several tasks look at it or change it, such as a map used as a cache. A counter behind a channel is more code and slower than a lock.',
          points: [
            'Channel: transfer of work or ownership',
            'Mutex: shared state in place',
            'Choose the one with the simpler code',
          ],
        },
      ],
    },
    {
      id: 'immutable-snapshots',
      title: 'Immutable data and snapshots',
      level: 'staff',
      gist: 'Data that never changes needs no lock, so build a new version and swap one reference.',
      body: [
        'A race needs a write. Any number of threads can read data that never changes after it was built, without a lock. The cheapest synchronization is often to stop changing things.',
        'When it has to change, build a complete new version and swap one reference atomically. Readers that already hold the old version finish with it, and new readers get the new one. Nobody sees a mixture. This is **copy-on-write**, and it suits data that is read constantly and changes rarely: configuration, routing tables, feature flags.',
        'Load the reference once and keep it for the whole operation. A function that loads it twice can get two versions in one request, for example an old limit with a new list of regions.',
        'Each change copies the data, so large or frequently changed data is a bad fit. Structures that share their unchanged parts between versions reduce that cost.',
        'Two writers can still lose a change: both copy version 7, and each swaps in its own version 8. Use compare-and-swap and start again on failure, or let only one task write.',
      ],
      example: {
        title: 'Reloading configuration without a lock',
        lang: 'go',
        code: `type Config struct {
	Limit   int
	Regions []string
}

var current atomic.Pointer[Config]

// Limited reads one snapshot, so Limit and Regions always belong together.
func Limited(region string, used int) bool {
	cfg := current.Load()
	return slices.Contains(cfg.Regions, region) && used >= cfg.Limit
}

// Reload builds a new value and swaps it in. It never edits the old one.
func Reload(limit int, regions []string) {
	current.Store(&Config{Limit: limit, Regions: slices.Clone(regions)})
}`,
        note: '`Reload` clones the slice, because a caller that kept the original could still change it. A request that is running during a reload finishes with the old limit and the old regions.',
      },
      trap: 'Taking a constant reference for constant data. A `final` or `const` list can still be appended to. The guarantee holds only if nothing reachable from the reference changes.',
      checks: [
        {
          id: 'config-reload',
          question:
            'Every request reads a configuration that changes about once an hour. How do you share it without slowing down requests?',
          answer:
            'Keep it in an immutable object behind an atomic reference. A request loads the reference once and uses that version to the end. A reload builds a complete new object and swaps the reference. Readers never wait and never see half of a change. The copy costs little, because it happens once an hour.',
          points: [
            'Immutable object, atomic reference',
            'Load it once per request',
            'Build a new version, then swap',
            'Fits many reads and rare changes',
          ],
        },
        {
          id: 'lost-copy-on-write',
          question:
            'Two threads add entries to a copy-on-write map at the same time, and one entry disappears. Why, and how do you fix it?',
          answer:
            'Both copied the same version, each added its own entry, and each swapped in its copy. The second swap replaced the first. Swap with compare-and-swap and start again from the new version if it fails, or use a lock among writers. Readers still need no lock.',
          points: [
            'Both started from the same version',
            'The last swap wins',
            'Compare-and-swap with retry, or one writer at a time',
          ],
        },
      ],
    },
    {
      id: 'testing-and-debugging',
      title: 'Testing and debugging races',
      level: 'staff',
      gist: 'A passing test tried a few of the possible orders, so look for missing synchronization instead of wrong results.',
      body: [
        'A concurrent test that passes proves little, because the bug may need a pause at one particular instruction. Running the test more often is a weak tool.',
        'A **race detector** looks for the cause instead. It records the accesses and the happens-before links between them, and reports two accesses without a link even when the result was right. Go has `-race`, and C and C++ have ThreadSanitizer. It sees only code that runs, so your tests must reach the concurrent paths. Go’s documentation gives a cost of 2 to 20 times the run time and 5 to 10 times the memory.',
        'It finds data races, not every race condition. If you check a seat under a lock, release it, and book under the lock again, the detector is satisfied and the seat can still be sold twice.',
        'For that kind, control the order. Let the test hold one task at a chosen point, for example with a channel, run the other, and then continue. And test rules that must hold in any order, such as "the total of all accounts never changes".',
        'A program that hangs shows its evidence while it hangs. Take several thread dumps some seconds apart before you restart it. The same threads in the same places mean a deadlock or an empty pool.',
      ],
      example: {
        title: 'A wrong test that passes',
        lang: 'go',
        code: `func TestHits(t *testing.T) {
	hits := 0
	var wg sync.WaitGroup
	for range 2 {
		wg.Go(func() { hits++ })
	}
	wg.Wait()
	if hits != 2 {
		t.Fatalf("got %d", hits)
	}
}`,
        note: 'Two goroutines increment without a lock. On the laptop used to check this guide it passed 10,000 times in a row. Built with `-race`, it failed in each of 100 runs.',
      },
      trap: 'Making a flaky test pass with `sleep(100)`. The race is still there, and it returns on a slower machine. Wait for the event itself: a closed channel, a finished task, a condition.',
      checks: [
        {
          id: 'passing-is-not-proof',
          question:
            'A colleague ran a concurrent test 10,000 times without a failure and calls the code safe. What do you say?',
          answer:
            'It shows that the failure is rare on that machine. The bad order may need a pause at one instruction, which happens under load or on other hardware. I would run the tests with a race detector, which reports missing synchronization even when the result is right, and I would force the suspicious order in a test.',
          points: [
            'Runs cover only a few of the possible orders',
            'Load and hardware change the timing',
            'Use a race detector',
            'Force the order you suspect',
          ],
        },
        {
          id: 'detector-is-silent',
          question:
            'The race detector reports nothing, and a seat is still sold twice. How can that be?',
          answer:
            'The detector finds memory accesses without synchronization. If the code checks the seat under a lock, releases it, and books under the lock again, each access is synchronized but the two steps are not one. That is a race in the logic. Keep the lock over both steps, or make it one conditional update. The code may also never have run in the test.',
          points: [
            'It detects data races, not logic races',
            'Check and act were two separate locked sections',
            'Make them one step',
            'It only sees code that was executed',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'In web services, most races happen in the database',
      detail:
        'Request handlers share little memory, but they share rows. A unique constraint or a conditional update prevents more real bugs in such a system than any lock in the code, and it still works with ten servers.',
    },
    {
      title: 'Explain a race as a timeline',
      detail:
        '"A reads 5, B reads 5, A writes 6, B writes 6" convinces an interviewer and a reviewer. If you cannot write down the bad order, you have not found the bug yet, and adding a lock is a guess.',
    },
    {
      title: 'The best fix is often less sharing',
      detail:
        'Before you choose a lock, ask whether the data has to be shared at all. A copy per request, one owner, or a result that is returned instead of stored removes the question, and nobody can forget to take a lock that does not exist.',
    },
  ],
};
