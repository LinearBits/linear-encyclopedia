import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'java',
  reviewed: '2026-12',
  scope: 'Java 21 and 25 (LTS), with notes on changes up to Java 27',
  model:
    'Java source becomes bytecode, and the JVM interprets it, compiles the busy parts to machine code and cleans up memory while the program runs. Variables hold either a primitive value or a reference to an object on the heap. Most Java questions ask one of three things: are you comparing references or contents, what can the compiler prove that the running program no longer knows, and what is one thread allowed to see of another thread’s writes.',
  concepts: [
    {
      id: 'jvm-and-jit',
      title: 'Bytecode, the JVM and the JIT',
      level: 'core',
      gist: 'The JVM starts by interpreting bytecode and compiles the methods that run often, using what it has seen them do.',
      body: [
        '`javac` turns source into **bytecode**, the same for every platform. The JVM loads each class when it is first needed, checks it and starts interpreting. It counts how often methods and loops run, and hands the busy ones to the **JIT compiler**.',
        'HotSpot has two compilers. C1 compiles quickly and gives decent code. C2 takes longer and optimizes harder, using a profile of the running program: which branch is taken, which class really arrives at a call. If a guess turns out to be wrong, the JVM drops the compiled code and goes back to interpreting. This is **deoptimization**.',
        'So a Java service is slowest just after it starts. A new instance that gets full traffic at once can show high latency until its main paths are compiled. Send some warm-up requests before it reports ready, or raise its traffic step by step.',
        'Objects live on the **heap**, which all threads share. Each thread has its own **stack** for local variables and calls. Class information is stored outside the heap, in Metaspace. Endless recursion gives a `StackOverflowError`, and a full heap gives an `OutOfMemoryError`.',
      ],
      trap: 'Timing code with `System.nanoTime()` around a loop. You measure the interpreter, then compilation, and the JIT may remove work whose result is unused. Use JMH, which handles warm-up and dead code.',
      checks: [
        {
          id: 'compiled-or-interpreted',
          question: 'Is Java compiled or interpreted?',
          answer:
            'Both. `javac` compiles source to bytecode. The JVM interprets that at first and compiles frequently used methods to machine code while the program runs. Because it knows which branches and types really occur, it can optimize for them, and it undoes the optimization when an assumption no longer holds.',
          points: [
            'Source to bytecode ahead of time',
            'Interpreted first, busy methods compiled',
            'The JIT uses run-time profiles',
            'Deoptimization when a guess fails',
          ],
        },
        {
          id: 'slow-after-deploy',
          question:
            'After each deployment a Java service has high latency for a minute and then recovers. What is the likely reason, and what helps?',
          answer:
            'A cold JVM. Classes are loaded on first use, and the main methods run interpreted until the JIT has compiled them. Connection pools and caches are empty too. Send representative warm-up requests before the readiness check passes, and shift traffic to new instances gradually.',
          points: [
            'Class loading and interpretation at the start',
            'The JIT compiles only after enough calls',
            'Warm up before readiness',
            'Increase traffic gradually',
          ],
        },
      ],
    },
    {
      id: 'primitives-and-boxing',
      title: 'Primitives, wrappers and boxing',
      level: 'core',
      gist: 'An `int` is a value and an `Integer` is an object, and the compiler converts between them where you may not notice.',
      body: [
        'The eight primitive types hold their value directly. They cannot be `null`, and `==` compares the values. Each has a wrapper class, such as `Integer`. Collections and generics work only with objects, so a `List<Integer>` stores references to `Integer` objects.',
        'The compiler inserts the conversion, called **boxing** and **unboxing**. Unboxing calls a method on the wrapper, so a `null` wrapper throws a `NullPointerException` on a line where no method call is visible.',
        '`==` on two wrappers compares references. Boxing goes through `Integer.valueOf`, which always returns cached objects for -128 to 127, so the comparison is true for small numbers. Outside that range you normally get different objects. Use `equals`.',
        'Boxing in a hot loop creates many short-lived objects. Use `int[]` or `IntStream` there. And do not use `double` for money: it cannot store 0.1 exactly. Use `BigDecimal` created from a string, or whole cents in a `long`.',
      ],
      example: {
        title: 'True for 127, false for 128',
        lang: 'java',
        code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);
System.out.println(c == d);
System.out.println(c.equals(d));`,
        note: 'With default settings it prints true, false, true. The first pair is one cached object. A test with small IDs passes, and the bug appears once real IDs pass 127.',
      },
      trap: 'Mixing a wrapper and a primitive in a conditional, as in `Integer n = ok ? 0 : count;` where `count` is an `Integer`. The whole expression has type `int`, so a `null` in `count` is unboxed and throws, although the target could hold `null`.',
      checks: [
        {
          id: 'integer-comparison-bug',
          question:
            'Comparing two `Integer` IDs with `==` passes all tests and fails in production. Explain.',
          answer:
            '`==` compares references. Java caches the wrappers for -128 to 127, so small test IDs are the same object and the check is true. Larger IDs are boxed into separate objects, and the check is false. Use `equals`, or keep the IDs as `long` primitives.',
          points: [
            '== compares references on wrappers',
            'Values from -128 to 127 are cached',
            'Use equals or primitives',
          ],
        },
        {
          id: 'npe-without-call',
          question:
            '`int total = prices.get(id);` throws a `NullPointerException`, and `prices` is not null. Why?',
          answer:
            'The map returns an `Integer`, and for a missing key it returns `null`. Assigning it to an `int` makes the compiler insert an unboxing call, and calling it on `null` throws. Use `getOrDefault`, or keep the value as an `Integer` and handle the missing case.',
          points: [
            'get returns null for a missing key',
            'Unboxing null throws',
            'getOrDefault or an explicit check',
          ],
        },
      ],
    },
    {
      id: 'equals-hashcode-hashmap',
      title: 'equals, hashCode and how HashMap works',
      level: 'core',
      gist: 'A `HashMap` uses `hashCode` to choose a bucket and `equals` to find the key in it, so the two methods must agree.',
      body: [
        'If you do not override them, `equals` compares references and `hashCode` is based on identity. If two objects are equal, their hash codes **must** be the same. The opposite is not required: different objects may share a hash code, which is a **collision**.',
        'A `HashMap` is an array of buckets. `put` takes the hash code, mixes its upper bits into the lower ones, and uses the result to pick a bucket. It then compares the keys in that bucket, first by hash and then with `equals`. A match is replaced, otherwise the entry is added.',
        'The table starts with 16 buckets and doubles when it is more than 75 percent full, and the entries are then spread over the larger table. If you know the size, `HashMap.newHashMap(n)` avoids the repeated growth.',
        'With good hash codes a lookup takes constant time on average. When a bucket collects more than eight entries and the table has at least 64 buckets, OpenJDK turns its list into a balanced tree. If the keys are also `Comparable`, even a badly hashed bucket then takes logarithmic and not linear time.',
      ],
      example: {
        title: 'equals without hashCode',
        lang: 'java',
        code: `class Point {
    final int x, y;

    Point(int x, int y) {
        this.x = x;
        this.y = y;
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Point p && p.x == x && p.y == y;
    }
}

Set<Point> seen = new HashSet<>();
seen.add(new Point(1, 2));
System.out.println(seen.contains(new Point(1, 2)));`,
        note: 'It almost always prints false. The points are equal, but their identity hash codes differ, so equals is never called. A record would generate both methods from x and y.',
      },
      trap: 'Using a mutable field in `hashCode`, or a JPA entity’s generated ID that is null until it is saved. The hash changes while the object is in a set, and the set can no longer find it.',
      checks: [
        {
          id: 'hashmap-get-steps',
          question: 'What happens inside a `HashMap` when you call `get(key)`?',
          answer:
            'It takes `key.hashCode()`, mixes the upper bits into the lower ones and picks a bucket from the result. In that bucket it compares the stored hash first and then the key, by reference or with `equals`. A match returns the value. The bucket is a short list, or a tree when many keys collided.',
          points: [
            'The hash code selects the bucket',
            'Hash is compared first, then equals',
            'List, or a tree after many collisions',
            'Constant time on average',
          ],
        },
        {
          id: 'constant-hashcode',
          question:
            'A class returns 1 from `hashCode`. Does a `HashMap` with such keys still work?',
          answer:
            'Yes, but slowly. It breaks no rule, since equal objects do have equal hashes. Every key lands in one bucket, so each lookup searches among all of them. OpenJDK turns a large bucket into a tree, which gives logarithmic lookups if the keys are `Comparable`. Otherwise the search can stay linear.',
          points: [
            'Correct, because the contract holds',
            'All keys share a bucket',
            'The tree helps only when keys can be ordered',
          ],
        },
      ],
    },
    {
      id: 'strings-and-immutability',
      title: 'Strings and immutability',
      level: 'core',
      gist: 'A `String` never changes, so it can be shared, cached and used as a key without anyone copying it.',
      body: [
        'Every method that seems to change a string returns a new one. Because no one can change it, a string is safe to share between threads, keeps its hash code after computing it once, and cannot be altered after a security check has approved it.',
        'String literals are stored in the **string pool**, so equal literals are one object. An expression made only of constants is computed by the compiler and pooled as well. A string built at run time is a separate object. This is why `==` sometimes seems to work on strings. Use `equals`.',
        'Using `+=` in a loop copies all the text so far on every pass, so the work grows with the square of the length. Use a `StringBuilder`. A single expression with several `+` is fine.',
        '`final` on a field means that the reference cannot be replaced. The object behind it can still change. An **immutable class** has only final fields, no method that changes state, and copies of mutable input: `this.items = List.copyOf(items)`. `Collections.unmodifiableList` is only a view, and changes to the original list show through.',
      ],
      example: {
        title: 'Which strings are the same object?',
        lang: 'java',
        code: `String a = "java";
String b = "ja" + "va";
String part = "ja";
String c = part + "va";
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));`,
        note: 'It prints true, false, true. The compiler joins "ja" + "va" into the pooled literal. The variable part is not a constant, so c is built at run time. If part were final, the second line would print true.',
      },
      trap: 'Believing that `private final List<Item> items` makes a class immutable. A caller who passed the list in, or who gets it from a getter, can still add to it. Copy it on the way in.',
      checks: [
        {
          id: 'why-strings-immutable',
          question: 'Why is `String` immutable in Java, and what does that give you?',
          answer:
            'Because a string cannot change, literals can be pooled and shared, threads can read it without locks, and it is a safe map key whose hash code can be cached. It also cannot be altered between a check and its use, such as a file path. The price is a new object for every modification.',
          points: [
            'Pooling and sharing',
            'Thread-safe without locks',
            'Stable, cached hash code',
            'Safe after validation',
          ],
        },
        {
          id: 'final-list-field',
          question:
            'A class has only `private final` fields, one of them a `List`. Is it immutable?',
          answer:
            'Not yet. `final` fixes the reference, not the contents. Whoever passed the list in can still change it, and so can anyone who gets it from a getter. Copy it in the constructor with `List.copyOf`, which also rejects changes later. The elements have to be immutable too.',
          points: [
            'final applies to the reference',
            'Copy mutable input',
            'unmodifiableList is a view, copyOf is a copy',
            'Elements must be immutable as well',
          ],
        },
      ],
    },
    {
      id: 'generics',
      title: 'Generics, erasure and wildcards',
      level: 'core',
      gist: 'Generic types are checked by the compiler and then removed, so the running program sees only `List`.',
      body: [
        'The compiler checks type arguments, inserts the casts and then drops them. This is **type erasure**. At run time a `List<String>` and a `List<Integer>` have the same class. So you cannot write `new T()`, create a `T[]`, or overload two methods that differ only in the type argument.',
        'A `List<Integer>` is **not** a `List<Number>`. If it were, code holding it as `List<Number>` could add a `Double`. Generics are **invariant** for that reason. Arrays are not: an `Integer[]` can be used as a `Number[]`, and storing a `Double` in it fails at run time with an `ArrayStoreException`.',
        'Wildcards bring the flexibility back. `List<? extends Number>` is a list of some type of number: you can read numbers from it, but you cannot add any. `List<? super Integer>` accepts integers, but reading gives only `Object`. The usual phrase is **producer extends, consumer super**.',
        'A **raw type** such as plain `List` turns the checks off. The wrong element goes in without an error, and a `ClassCastException` appears later, where someone reads it.',
      ],
      example: {
        title: 'Read from extends, write to super',
        lang: 'java',
        code: `static double sum(Collection<? extends Number> source) {
    double total = 0;
    for (Number n : source) total += n.doubleValue();
    return total;
}

static void addDefaults(Collection<? super Integer> target) {
    target.add(1);
    target.add(2);
}

List<Number> numbers = new ArrayList<>(List.of(0.5));
addDefaults(numbers);
System.out.println(sum(numbers));`,
        note: 'It prints 3.5. sum also accepts a list of integers or doubles. addDefaults also accepts a collection of Object. With plain Number or Integer, both would reject those.',
      },
      trap: 'Using a wildcard as a return type, as in `List<? extends Animal> find()`. Every caller now has to carry the wildcard and cannot add to the list. Wildcards belong in parameters.',
      checks: [
        {
          id: 'integer-list-as-number-list',
          question: 'Why can’t you pass a `List<Integer>` to a method that takes a `List<Number>`?',
          answer:
            'Because the method could add a `Double`, and the caller’s list of integers would then contain one. Generics are invariant to prevent that. If the method only reads, declare `List<? extends Number>`, which accepts lists of any number type and forbids adding.',
          points: [
            'Generics are invariant',
            'The method could insert the wrong type',
            'Use ? extends for reading',
          ],
        },
        {
          id: 'erasure-consequences',
          question: 'What is type erasure, and where does it limit you?',
          answer:
            'The compiler checks type arguments and then removes them, so at run time every `List` has the same class. You cannot call `new T()`, create a generic array, or overload on `List<String>` and `List<Integer>`. Libraries such as JSON mappers therefore need a `Class` object or a type token to know the element type.',
          points: [
            'Checked at compile time, gone at run time',
            'No new T() and no generic arrays',
            'Overloads would clash',
            'Pass a Class or a type token',
          ],
        },
      ],
    },
    {
      id: 'collections',
      title: 'Choosing a collection',
      level: 'core',
      gist: 'Start with `ArrayList`, `HashMap` and `ArrayDeque`, and choose another type when you need order, sorting or several threads.',
      body: [
        'An `ArrayList` is an array that grows. Reading by index is immediate, and the elements’ references lie side by side, which suits the CPU cache. `LinkedList` allocates a node per element and has to walk to any position, so it is slower in practice even for most inserts. For a queue or a stack use `ArrayDeque`.',
        'For maps, ask about order. `HashMap` has none. `LinkedHashMap` keeps insertion order. `TreeMap` keeps keys sorted and can answer "the next key after this one".',
        'Changing a collection while a for-each loop runs over it usually throws a `ConcurrentModificationException`, even with one thread. The iterator notices that the collection changed behind its back. Use `removeIf` or the iterator’s own `remove`. The check is best effort, so do not rely on it.',
        '`List.of` and `Map.of` create unmodifiable collections that reject `null`. The old wrappers `Collections.synchronizedMap` and `Hashtable` lock the whole map for each call. `ConcurrentHashMap` lets readers proceed without blocking and has atomic operations for several steps at once.',
      ],
      table: {
        columns: ['Type', 'Order', 'Lookup or access', 'Use it for'],
        rows: [
          ['`ArrayList`', 'By index', 'Constant by index, linear by value', 'The default list'],
          ['`ArrayDeque`', 'By insertion', 'Constant at both ends', 'Queues and stacks'],
          ['`HashMap`', 'None', 'Constant on average', 'The default map'],
          [
            '`LinkedHashMap`',
            'Insertion or access',
            'Constant on average',
            'Stable output, small LRU caches',
          ],
          ['`TreeMap`', 'Sorted by key', 'Logarithmic', 'Ranges and nearest keys'],
          ['`ConcurrentHashMap`', 'None', 'Constant on average', 'Maps shared between threads'],
        ],
      },
      trap: 'Choosing `LinkedList` because "inserting is constant time". It is, once you hold the node. Finding the position is linear, and following pointers through memory is much slower than shifting an array.',
      checks: [
        {
          id: 'arraylist-or-linkedlist',
          question: 'When would you use a `LinkedList` instead of an `ArrayList`?',
          answer:
            'Almost never. `ArrayList` reads by index at once and keeps its references together in memory. `LinkedList` has to walk to a position before it can insert there, and allocates a node for every element. If you add and remove at the ends, `ArrayDeque` does it without the nodes.',
          points: [
            'ArrayList is contiguous and fast to scan',
            'LinkedList pays to reach the position',
            'Extra object per element',
            'ArrayDeque for queues and stacks',
          ],
        },
        {
          id: 'remove-while-iterating',
          question:
            'A single-threaded loop throws `ConcurrentModificationException`. How is that possible, and how do you fix it?',
          answer:
            'The for-each loop uses an iterator. Calling `list.remove` inside the loop changes the list without the iterator knowing, and the next step detects it and throws. "Concurrent" here means during iteration, not from another thread. Use `list.removeIf(...)`, or remove through the iterator.',
          points: [
            'for-each uses an iterator',
            'The list changed behind the iterator',
            'No second thread is needed',
            'removeIf or iterator.remove',
          ],
        },
      ],
    },
    {
      id: 'exceptions',
      title: 'Exceptions and resources',
      level: 'core',
      gist: 'Checked exceptions are part of a method’s signature, unchecked ones usually mean a bug, and try-with-resources closes what you opened.',
      body: [
        'The compiler makes callers handle or declare a **checked** exception, such as `IOException`. An **unchecked** one, a subclass of `RuntimeException`, needs no declaration. Use a checked exception when the caller can reasonably do something about it, and an unchecked one for programming mistakes. Many teams use only unchecked exceptions, because checked ones do not fit into lambdas and spread through signatures.',
        '**try-with-resources** closes everything that implements `AutoCloseable`, in reverse order, however the block ends. If the block throws and `close` throws too, the first exception is the one you get, and the second is attached to it as **suppressed**. With a manual `finally`, the exception from `close` would replace the real one.',
        'When you wrap an exception, pass the original as the cause: `new OrderException("save failed", e)`. Without it the stack trace that explains the problem is lost.',
        'A blocking method throws `InterruptedException` when another thread asks this one to stop, and clears the interrupt flag. If you cannot pass it on, call `Thread.currentThread().interrupt()` to set the flag again. Otherwise the thread pool cannot shut down properly.',
      ],
      example: {
        title: 'Which exception survives',
        lang: 'java',
        code: `record Conn(String name) implements AutoCloseable {
    public void close() {
        System.out.println("close " + name);
        throw new IllegalStateException("close failed: " + name);
    }
}

try (var a = new Conn("a"); var b = new Conn("b")) {
    throw new RuntimeException("query failed");
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + ", suppressed " + e.getSuppressed().length);
}`,
        note: 'It prints close b, close a, and then "query failed, suppressed 2". The resources close in reverse order, and the failures while closing do not hide the first error.',
      },
      trap: 'Catching an exception, logging it and returning `null`. The caller fails later with a `NullPointerException` in a place that has nothing to do with the cause. Let it go up, or return a type that says the result can be missing.',
      checks: [
        {
          id: 'checked-or-unchecked',
          question: 'How do you decide between a checked and an unchecked exception?',
          answer:
            'Ask whether the direct caller can do something useful. If so, a checked exception makes the case visible in the signature. For a violated precondition or a bug, use an unchecked one. In practice many code bases use unchecked exceptions throughout and handle them in one place, because checked ones clash with lambdas and leak details through every layer.',
          points: [
            'Checked when the caller can recover',
            'Unchecked for programming errors',
            'Checked exceptions do not fit standard lambdas',
            'Handle centrally at the edge',
          ],
        },
        {
          id: 'swallowed-interrupt',
          question:
            'What is wrong with an empty `catch (InterruptedException e) {}` inside a worker loop?',
          answer:
            'The interrupt is the request to stop, and the exception has already cleared the flag. Swallowing it means that the loop never finds out, so the thread keeps working and the pool does not shut down. Leave the loop, rethrow it, or set the flag again with `Thread.currentThread().interrupt()`.',
          points: [
            'An interrupt is a polite request to stop',
            'Throwing clears the flag',
            'Restore it or leave the loop',
            'Otherwise shutdown hangs',
          ],
        },
      ],
    },
    {
      id: 'modern-types',
      title: 'Interfaces, records, sealed types and patterns',
      level: 'core',
      gist: 'Records describe data, sealed types list all variants, and pattern matching lets the compiler check that you handled each one.',
      body: [
        'A class can implement many **interfaces** and extend one class. Interfaces can have `default` methods, which allows adding a method without breaking existing implementations, but they hold no instance fields. Use an **abstract class** when subclasses share state or a fixed sequence of steps.',
        'A **record** declares its components once and gets a constructor, accessors, `equals`, `hashCode` and `toString`. Its fields are final, and it cannot extend another class. Check arguments in a compact constructor. If a component is a mutable list, the record is only as immutable as that list.',
        'A **sealed** interface names the types that may implement it. The compiler then knows the complete set. A `switch` over it with **pattern matching** needs no `default`, and when someone adds a variant, every such switch stops compiling until it handles the new case.',
        'Record patterns take a value apart in the same step: `case Circle(double r)`. Records and pattern matching for `instanceof` are final since Java 16, sealed types since 17, and patterns in `switch` since 21. Patterns on primitive types are still a preview in Java 27.',
      ],
      example: {
        title: 'The compiler knows every case',
        lang: 'java',
        code: `sealed interface Payment permits Card, Transfer, Cash {}
record Card(String last4) implements Payment {}
record Transfer(String iban) implements Payment {}
record Cash() implements Payment {}

static String label(Payment payment) {
    return switch (payment) {
        case Card(String last4) -> "card ending " + last4;
        case Transfer t -> "transfer from " + t.iban();
        case Cash c -> "cash";
    };
}`,
        note: 'There is no default branch. Add a Voucher to the permits list, and label stops compiling until it covers the new type.',
      },
      trap: 'Adding a `default` branch to a switch over a sealed type. It compiles, and it switches off the check you sealed the type for: a new variant ends up in `default` without any warning.',
      checks: [
        {
          id: 'interface-or-abstract-class',
          question:
            'Interfaces can have default methods now. When do you still need an abstract class?',
          answer:
            'When the subclasses share state or a constructor that sets it up, because an interface has no instance fields. It also fits a template: a fixed algorithm with a few protected steps to fill in. Otherwise prefer an interface, since a class can implement several but extend only one.',
          points: [
            'Interfaces hold no instance state',
            'Constructors and protected members need a class',
            'Single inheritance of classes',
            'Default methods are for evolving an interface',
          ],
        },
        {
          id: 'why-seal',
          question: 'What do you gain by making an interface sealed?',
          answer:
            'The set of implementations is closed and known. A pattern `switch` over it is checked for completeness without a `default`, so adding a variant gives a compile error in every place that must handle it. It suits a fixed set of variants such as payment types or parse results, not an extension point for others.',
          points: [
            'A closed list of subtypes',
            'Exhaustive switch without default',
            'New variants cause compile errors where needed',
            'Not for plugins',
          ],
        },
      ],
    },
    {
      id: 'streams',
      title: 'Streams and Optional',
      level: 'core',
      gist: 'A stream describes a pipeline that does nothing until a final operation asks for a result, and it can be used once.',
      body: [
        '**Intermediate** operations such as `filter` and `map` only record what to do. A **terminal** operation such as `toList`, `count` or `findFirst` starts the work. The elements then go through the whole pipeline one at a time, so a short-circuiting operation can stop early.',
        'A stream can be consumed only once. A second terminal operation throws an `IllegalStateException`. Functions in the pipeline should not change shared state. Collect a result instead of adding to a list from `forEach`.',
        '`Collectors.groupingBy` with a second collector replaces most hand-written loops over a map of lists. `Collectors.toMap` throws when two elements have the same key, unless you pass a merge function.',
        '`parallelStream` splits the work over the common pool that the whole JVM shares. It can help for a large in-memory data set with real calculation per element. It hurts for small inputs, and a blocking call inside it takes threads away from everything else that uses the pool.',
        '`Optional` is meant as a **return type** that says a result may be missing. Use `map`, `orElseGet` and `orElseThrow`. Calling `get` without a check is a `NullPointerException` under another name.',
      ],
      example: {
        title: 'One element at a time',
        lang: 'java',
        code: `var first = Stream.of("ada", "bob", "cleo")
    .peek(n -> System.out.println("look " + n))
    .map(String::toUpperCase)
    .filter(n -> n.startsWith("B"))
    .findFirst();
System.out.println(first.orElse("none"));`,
        note: 'It prints "look ada", "look bob" and "BOB". findFirst stops the pipeline at the first match, so "cleo" is never looked at.',
      },
      trap: 'Writing `orElse(loadDefault())`. The argument is evaluated even when a value is present, so the expensive call runs every time. Use `orElseGet(() -> loadDefault())`.',
      checks: [
        {
          id: 'stream-without-terminal',
          question: '`orders.stream().filter(this::audit);` never calls `audit`. Why?',
          answer:
            '`filter` is an intermediate operation. It only adds a step to the pipeline, and nothing runs until a terminal operation asks for a result. Here there is none. If you want the side effect, use a plain loop. Side effects in a pipeline are fragile, because the stream may skip elements it does not need.',
          points: [
            'Intermediate operations are lazy',
            'A terminal operation starts the work',
            'Do not rely on side effects in a pipeline',
          ],
        },
        {
          id: 'parallel-stream-risk',
          question:
            'A colleague changes `stream()` to `parallelStream()` around a remote call to make it faster. What do you say?',
          answer:
            'Parallel streams use the common pool of the JVM, which has about as many threads as there are cores. Blocking calls occupy them, and unrelated code that uses the pool slows down as well. For I/O use an executor of your own or virtual threads. Parallel streams suit calculations over large data in memory.',
          points: [
            'Shared common pool',
            'Blocking starves other users of the pool',
            'Good for CPU work on large data',
            'Use an executor or virtual threads for I/O',
          ],
        },
      ],
    },
    {
      id: 'locks-and-atomics',
      title: 'Shared state: synchronized, volatile and atomics',
      level: 'production',
      gist: '`synchronized` gives one thread at a time and visibility, `volatile` gives only visibility, and atomics give one indivisible update.',
      body: [
        'Two things can go wrong when threads share data. Their steps can mix, and one thread may not see what another has written. `synchronized` solves both. Only one thread holds the lock of an object at a time, and what it wrote before releasing is visible to the next one that takes the **same** lock.',
        '`volatile` solves only the second. Every read sees the latest write. It suits a stop flag or a reference that is replaced as a whole. It does not make `count++` safe, because that is a read, an addition and a write.',
        'For a counter use `AtomicLong`, or `LongAdder` when many threads update it. For a map use the atomic methods of `ConcurrentHashMap`: `merge`, `compute` and `computeIfAbsent`. Calling `containsKey` and then `put` is a race, even though each call alone is safe.',
        'A **deadlock** needs two threads that take the same locks in a different order. Always take them in one fixed order, for example by account ID. `ReentrantLock` adds `tryLock` with a timeout and a choice of waiting that can be interrupted. A thread dump, `jcmd <pid> Thread.print`, names the threads and locks of a deadlock.',
      ],
      example: {
        title: 'Safe calls, unsafe sequence',
        lang: 'java',
        code: `// Two threads can both see null, and one count is lost.
Integer old = counts.get(word);
counts.put(word, old == null ? 1 : old + 1);

// One atomic step per key.
counts.merge(word, 1, Integer::sum);`,
        note: 'counts is a ConcurrentHashMap in both versions. The collection protects each call, not what you do between two calls.',
      },
      trap: 'Synchronizing the method that writes and leaving the getter plain. The reader takes no lock, so nothing guarantees that it ever sees the new value. Both sides must use the same lock.',
      checks: [
        {
          id: 'volatile-counter',
          question: 'Several threads increment a `volatile int`. Is the final count right?',
          answer:
            'Not reliably. `volatile` makes each read and write visible, but `count++` is three steps. Two threads can read 5 and both write 6, and one increment is lost. Use `AtomicInteger.incrementAndGet`, a `LongAdder` under heavy contention, or a lock if other fields have to change with it.',
          points: [
            'volatile gives visibility, not atomicity',
            'count++ is read, add, write',
            'Atomic class, LongAdder or a lock',
          ],
        },
        {
          id: 'transfer-deadlock',
          question:
            '`transfer(from, to)` locks both accounts and sometimes hangs. What is happening, and how do you prevent it?',
          answer:
            'A deadlock. One thread transfers A to B while another transfers B to A, and each holds the lock the other needs. Take the locks in an order that does not depend on the direction, such as the lower account ID first. `tryLock` with a timeout is the alternative. A thread dump shows the cycle.',
          points: [
            'Two locks taken in opposite order',
            'Use one global order',
            'tryLock with a timeout as a fallback',
            'Confirm with a thread dump',
          ],
        },
      ],
    },
    {
      id: 'executors-and-futures',
      title: 'Thread pools and CompletableFuture',
      level: 'production',
      gist: 'An executor separates what to run from which thread runs it, and its queue decides what happens under overload.',
      body: [
        'A platform thread is an operating system thread and costs memory and time to create, so programs reuse them in a **pool**. A pool for calculations should be about as large as the number of cores. A pool for blocking calls can be larger, up to what the system behind it can handle.',
        'A `ThreadPoolExecutor` first starts threads up to the **core** size. Then it puts tasks in the **queue**. It goes beyond the core size only when the queue is **full**. With an unbounded queue, which `Executors.newFixedThreadPool` uses, that never happens. Under overload the queue grows until latency or memory gives out.',
        'Use a bounded queue and decide what to do when it is full. `CallerRunsPolicy` makes the submitting thread do the work, which slows the input down. The default policy throws a `RejectedExecutionException`.',
        '`CompletableFuture` connects steps without blocking a thread. `thenApply` transforms a result, `thenCompose` chains a step that itself returns a future, and `thenCombine` joins two. Async methods run in the common pool unless you pass an executor, so pass one for blocking work.',
        'Cancelling a `CompletableFuture`, or a timeout from `orTimeout`, only completes the future. The task behind it keeps running. Set timeouts on the client that does the work as well.',
      ],
      example: {
        title: 'Two calls side by side, with a limit',
        lang: 'java',
        code: `var user = CompletableFuture.supplyAsync(() -> loadUser(id), ioPool);
var orders = CompletableFuture.supplyAsync(() -> loadOrders(id), ioPool);

Page page = user
    .thenCombine(orders, Page::new)
    .orTimeout(2, TimeUnit.SECONDS)
    .exceptionally(error -> Page.unavailable())
    .join();`,
        note: 'Both calls start before anything waits, so the total is about the time of the slower one. Calling join on user before creating orders would make them run one after the other.',
      },
      trap: 'Submitting a task to a pool and then waiting for it from another task in the same pool. When all threads wait for tasks that are still in the queue, nothing can run. Use separate pools, or compose the futures.',
      checks: [
        {
          id: 'pool-never-grows',
          question:
            'A `ThreadPoolExecutor` has core size 10, maximum 100 and a `LinkedBlockingQueue` without a limit. Under load it stays at 10 threads. Why?',
          answer:
            'The pool adds threads beyond the core size only when the queue refuses a task. An unbounded queue never refuses, so the maximum has no effect, and tasks wait while memory grows. Give the queue a limit and choose a rejection policy, such as `CallerRunsPolicy`, to slow the producer down.',
          points: [
            'Order is core threads, queue, then extra threads',
            'An unbounded queue is never full',
            'Bound the queue',
            'Choose a rejection policy',
          ],
        },
        {
          id: 'compose-or-apply',
          question: 'What is the difference between `thenApply` and `thenCompose`?',
          answer:
            '`thenApply` takes a function that returns a plain value, like `map` on a stream. `thenCompose` takes a function that returns another `CompletableFuture` and flattens it, like `flatMap`. If you use `thenApply` with an async call, you get a future inside a future, and the outer one completes before the inner work is done.',
          points: [
            'thenApply maps a value',
            'thenCompose chains an async step',
            'Otherwise you get a nested future',
          ],
        },
      ],
    },
    {
      id: 'virtual-threads',
      title: 'Virtual threads',
      level: 'production',
      gist: 'A virtual thread gives up its operating system thread while it waits, so simple blocking code can serve very many requests.',
      body: [
        'Virtual threads are final since Java 21. The JVM runs them on a small set of platform threads, called **carriers**. When a virtual thread blocks on the network, a lock or a sleep, it is taken off its carrier, and the carrier runs another one. Millions can exist, because each one is only an object with a small stack that grows.',
        'They make waiting cheap, not computing. Throughput grows when requests spend their time in I/O. CPU-bound work gains nothing, because the number of cores is the same.',
        'A virtual thread is **pinned** when it cannot leave its carrier. In Java 21 to 23, blocking inside a `synchronized` block did that, and enough of them could stall the application. Since **Java 24** it no longer does. Waiting inside a native call still pins, and so do some cases of class loading. The flight recorder event `jdk.VirtualThreadPinned` shows where it happens.',
        'Do not pool them. Create one per task with `Executors.newVirtualThreadPerTaskExecutor()`. A fixed pool used to limit the load on the database as a side effect, and that limit is now gone, so add a `Semaphore` or rely on the connection pool.',
        'A `ThreadLocal` that caches an expensive object no longer helps, since each task has a new thread. To pass request data down the call chain, Java 25 has `ScopedValue`. Structured concurrency, which ties subtasks to the block that started them, is still a preview in Java 27.',
      ],
      example: {
        title: 'One thread per task, with an explicit limit',
        lang: 'java',
        code: `var limit = new Semaphore(20);

try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (String url : urls) {
        executor.submit(() -> {
            limit.acquire();
            try {
                return fetch(url);
            } finally {
                limit.release();
            }
        });
    }
}`,
        note: 'Every URL gets its own thread, and at most 20 call fetch at the same time. The others wait in acquire without holding a platform thread. Closing the executor waits for all tasks.',
      },
      trap: 'Switching a service to virtual threads and expecting each request to be faster. One request takes as long as before. What changes is how many can wait at once, and that moves the pressure to the database.',
      checks: [
        {
          id: 'synchronized-after-24',
          question:
            'A team is replacing every `synchronized` with `ReentrantLock` because of virtual threads. Is that still necessary?',
          answer:
            'Not from Java 24 on. In Java 21 to 23, blocking inside `synchronized` pinned the virtual thread to its carrier. Java 24 removed that limit, so the thread is taken off as with any other wait. On Java 21 it still matters for locks held during I/O. Native calls can still pin, so check `jdk.VirtualThreadPinned` events.',
          points: [
            'Pinned in Java 21 to 23',
            'Fixed in Java 24',
            'Native calls still pin',
            'Measure with flight recorder events',
          ],
        },
        {
          id: 'pooled-virtual-threads',
          question:
            'Someone configures a fixed pool of 200 virtual threads. What is wrong with that?',
          answer:
            'A pool exists to reuse something expensive, and virtual threads are cheap. A cap of 200 brings back the limit they were meant to remove. Create one per task. If the goal was to protect a database, say so in the code: a `Semaphore` or the connection pool limits exactly that resource.',
          points: [
            'Pools are for expensive resources',
            'One virtual thread per task',
            'Limit the scarce resource, not the threads',
          ],
        },
      ],
    },
    {
      id: 'memory-model',
      title: 'The Java memory model',
      level: 'staff',
      gist: 'A write is guaranteed to be visible to another thread only if a happens-before relation connects the write to the read.',
      body: [
        'The compiler and the CPU may reorder reads and writes and keep values in registers, as long as **one** thread cannot tell the difference. Another thread can. It may see writes in a different order, or not see one at all.',
        'The memory model says when it must see them. If one action **happens before** another, its effects are visible to the second. The important rules: releasing a lock happens before the next time the same lock is taken. Writing a `volatile` field happens before each later read of it. `Thread.start()` happens before everything in the new thread, and everything in a thread happens before `join()` on it returns.',
        'The relation is transitive, so one volatile write also publishes the ordinary writes that came before it. Two accesses to the same variable, at least one of them a write, with no such relation between them are a **data race**.',
        'Handing an object to another thread is called **publication**. Without happens-before, the other thread can see the reference before it sees the fields. `final` fields are the exception: once the constructor has finished, every thread sees them correctly, provided that `this` did not escape from the constructor. That is a practical reason to prefer immutable objects.',
      ],
      example: {
        title: 'Lazy initialization, twice',
        lang: 'java',
        code: `class Registry {
    private static volatile Registry instance;

    static Registry get() {
        if (instance == null) {
            synchronized (Registry.class) {
                if (instance == null) {
                    instance = new Registry();
                }
            }
        }
        return instance;
    }
}

class SimplerRegistry {
    private static class Holder {
        static final SimplerRegistry INSTANCE = new SimplerRegistry();
    }

    static SimplerRegistry get() {
        return Holder.INSTANCE;
    }
}`,
        note: 'Without volatile, a thread that skips the lock could get an object whose fields are not visible yet. The second version needs neither, because the JVM initializes Holder once, on first use, under its own lock.',
      },
      trap: 'Reasoning about threads with "the CPU cache is flushed" and testing on a laptop. A race can stay hidden on one processor and appear on another, or only after the JIT has compiled the loop. Argue from happens-before.',
      checks: [
        {
          id: 'plain-stop-flag',
          question:
            'A worker loops on `while (!stopped)`, and another thread sets the plain field `stopped`. The loop never ends in production. Why?',
          answer:
            'Nothing orders the write before the reads, so the worker is not guaranteed to see it. The JIT may even read the field once and turn the loop into an endless one. Make the field `volatile`, or stop the thread with an interrupt, which also wakes it when it is blocked.',
          points: [
            'No happens-before relation',
            'The JIT may move the read out of the loop',
            'volatile fixes the visibility',
            'An interrupt also ends blocking calls',
          ],
        },
        {
          id: 'double-checked-volatile',
          question: 'Why does double-checked locking need `volatile`, and what is simpler?',
          answer:
            'The first check runs without the lock. Without `volatile` a thread can see the reference before the writes of the constructor and use a half-built object. The volatile write orders them. Simpler is a static holder class, which the JVM initializes safely on first use, or an enum with one value.',
          points: [
            'The unlocked read has no ordering',
            'It could see a partly built object',
            'volatile publishes safely',
            'Holder class or enum instead',
          ],
        },
      ],
    },
    {
      id: 'garbage-collection-and-leaks',
      title: 'Garbage collection and memory leaks',
      level: 'staff',
      gist: 'The collector keeps everything that can be reached from the roots, so a leak in Java is an object you no longer need but still refer to.',
      body: [
        'The collector starts from the **roots**, such as local variables of running threads and static fields, and keeps what it can reach. Most objects die young, so the common collectors are **generational**: new objects are collected often and cheaply, and survivors move to an old area that is collected less.',
        'Choose a collector by what you care about. **G1** is the default and aims for a pause goal with good throughput. **ZGC** does nearly all its work while the application runs, keeps pauses under a millisecond at any heap size, and pays with some throughput. **Parallel** gives the most throughput and accepts long pauses. Before Java 27 the JVM chose the Serial collector on small machines and containers unless you said otherwise.',
        'The usual leaks are a static map without a limit, listeners that are never removed, and a `ThreadLocal` on a pooled thread. The pool keeps the thread, the thread keeps the value, and nobody removes it. Call `remove()` in `finally`.',
        'Take a heap dump with `jcmd <pid> GC.heap_dump app.hprof`, or let `-XX:+HeapDumpOnOutOfMemoryError` write one. In an analyzer such as Eclipse MAT, sort by **retained size**, the memory that would be freed with the object, and follow the path to the root that keeps it.',
        'The process needs more than the heap: thread stacks, Metaspace, compiled code and direct buffers come on top. The default maximum heap is a quarter of the memory the JVM sees. In a container set `-XX:MaxRAMPercentage` and leave room for the rest. `-XX:NativeMemoryTracking=summary` shows how the parts add up.',
      ],
      trap: 'Setting `-Xmx` to the container’s memory limit. The heap alone may then use all of it, and the kernel kills the process. There is no `OutOfMemoryError` and no heap dump, because the JVM never saw a problem.',
      checks: [
        {
          id: 'killed-without-oom-error',
          question:
            'A Java container is killed for using too much memory, but the log shows no `OutOfMemoryError`. What does that tell you?',
          answer:
            'The kernel killed the process for passing the container’s limit. The JVM did not run out of heap. Total memory is heap plus thread stacks, Metaspace, code cache and direct buffers. Lower the heap share, for example with `MaxRAMPercentage`, and use native memory tracking to see which part outside the heap is growing.',
          points: [
            'The kernel acted, not the JVM',
            'The heap is only part of the process',
            'Leave headroom below the limit',
            'Native memory tracking for the rest',
          ],
        },
        {
          id: 'threadlocal-in-pool',
          question: 'How does a `ThreadLocal` cause a leak in a web server?',
          answer:
            'Worker threads in the pool live as long as the server, and each one refers to its thread-local values. A value set during a request stays after the request ends, and the next request on that thread can even read it. Call `remove()` in a `finally` block or in a filter.',
          points: [
            'Pooled threads never end',
            'The thread keeps a reference to the value',
            'Data can leak into another request',
            'remove() in finally',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The queue is where overload hides',
      detail:
        'When a Java service slows down under load, the CPU often looks fine and a thread pool or connection pool has a long line in front of it. Export queue length and wait time for every pool. Without those numbers, people tune the garbage collector for a problem it does not have.',
    },
    {
      title: 'Say which Java version you mean',
      detail:
        'Many well-known answers have changed: synchronized and virtual threads, the default collector in small containers, what a switch can do. Naming the version shows that you know why the advice existed, and it stops you from repeating a rule that no longer applies.',
    },
    {
      title: 'Immutability is the cheapest concurrency tool',
      detail:
        'Most locks in business code protect objects that did not have to change. Pass records between threads and replace one reference instead of editing fields, and most visibility questions disappear. The locks that remain are few enough to review one by one.',
    },
  ],
};
