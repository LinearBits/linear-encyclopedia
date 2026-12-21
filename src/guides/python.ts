import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'python',
  reviewed: '2026-12',
  scope: 'CPython 3.15, with notes for the older versions still in use',
  model:
    'A Python name is a label on an object, not a box that holds a value. Every value is an object with a type, and syntax such as `+`, `[]`, `for` and `with` calls methods on that type. CPython runs your code as bytecode, one step at a time, and in the default build only one thread does so at any moment. Most Python questions come down to one of three things: which object a name points to, which method the syntax calls, and who holds the interpreter right now.',
  concepts: [
    {
      id: 'names-and-objects',
      title: 'Names, objects and mutability',
      level: 'core',
      gist: 'Assignment attaches a name to an object and never copies it, so two names can see the same change.',
      body: [
        '`b = a` gives the same object a second name. A change made through one name is visible through the other. Calling a function works the same way: the parameter becomes another name for the caller’s object. The function can change that object, but assigning to the parameter only moves the local name.',
        'An **immutable** object, such as an `int`, `str` or `tuple`, cannot change after it is created, so an operation on it returns a new object. Lists, dicts, sets and most classes you write are **mutable**. A tuple is immutable but can contain a list, and that list can still change.',
        '`x += y` first asks the object to change itself in place. A list does, so every name for that list sees the new items. An int cannot, so `x` moves to a new object and other names keep the old one.',
        '`def` is a statement that runs once. It evaluates the default values at that moment and stores them on the function. A mutable default is therefore shared by every call, and any default that is computed is computed only once. Use `None` as the default and create the value inside the function.',
        'For an independent object, copy it. `list(a)`, `dict(a)` and `copy.copy(a)` are **shallow**: a new container that holds the same inner objects. `copy.deepcopy(a)` copies everything it can reach.',
      ],
      example: {
        title: 'Three rows or one',
        lang: 'python',
        code: `row = [0, 0]
grid = [row] * 3
grid[0][0] = 1
print(grid)

grid = [[0, 0] for _ in range(3)]
grid[0][0] = 1
print(grid)`,
        note: 'It prints [[1, 0], [1, 0], [1, 0]] and then [[1, 0], [0, 0], [0, 0]]. The multiplication repeats a reference to one list. The comprehension runs [0, 0] three times and gets three lists.',
      },
      trap: 'Saying that Python passes mutable objects by reference and immutable ones by value. There is one rule for both: the parameter is a new name for the same object. An int only looks different because nothing can change it.',
      checks: [
        {
          id: 'append-then-rebind',
          question:
            'A function receives a list, runs `items.append(1)` and then `items = []`. What does the caller see?',
          answer:
            'The caller’s list has the 1 in it and is not emptied. Inside the function `items` is a second name for the same list, so `append` changes the shared object. The assignment only points the local name at a new list, which the caller never sees.',
          points: [
            'The parameter is another name for the same object',
            'append changes the shared object',
            'Assignment moves only the local name',
          ],
        },
        {
          id: 'shallow-copy-config',
          question:
            'You copy a config with `dict(base)`, change a nested list in the copy, and the original changes too. What went wrong?',
          answer:
            'The copy is shallow. The outer dict is new, but its values are the same objects, so both dicts point to one inner list. Build a new inner list for the key you change, or use `copy.deepcopy` if the whole structure must be independent.',
          points: [
            'dict() copies one level',
            'Inner objects are shared',
            'Replace the inner value or deepcopy',
          ],
        },
      ],
    },
    {
      id: 'equality-and-hashing',
      title: 'Equality, identity and hashing',
      level: 'core',
      gist: '`is` compares objects, `==` compares values, and a dict finds a key by its hash first and by `==` second.',
      body: [
        '`==` asks whether two objects have equal values, and it calls `__eq__`. `is` asks whether two names point to one object. Use `is` for `None` and for sentinel objects, and `==` for everything else.',
        'CPython reuses some immutable objects, such as small integers and many string literals, to save memory. So `is` can return `True` for equal values in one place and `False` in another. That depends on the implementation and says nothing about the values.',
        'A dict or a set stores each key by its **hash**, a number computed from the key. A lookup uses the hash to find a slot and then `==` to confirm the match, so it takes constant time on average, whatever the size. `x in some_list` has to compare items one at a time. Dicts also keep insertion order.',
        'This only works if equal objects have equal hashes and a hash never changes while the object is a key. That is why lists and dicts refuse to be hashed. If your class defines `__eq__` and not `__hash__`, Python sets `__hash__` to `None` and its instances cannot be keys.',
      ],
      example: {
        title: 'A key that gets lost',
        lang: 'python',
        code: `class Tag:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return isinstance(other, Tag) and self.name == other.name

    def __hash__(self):
        return hash(self.name)

tag = Tag("draft")
tags = {tag}
tag.name = "final"
print(tag in tags, len(tags))`,
        note: 'It prints False 1. The set stored the hash of "draft" and now looks for the hash of "final". The object is still in the set, but no lookup finds it.',
      },
      trap: 'Comparing strings or numbers with `is` because it worked in a quick test. It worked because CPython happened to reuse the object. The same comparison fails when the value comes from a file or a request.',
      checks: [
        {
          id: 'is-with-strings',
          question: '`if status is "done"` passes your tests and fails in production. Explain.',
          answer:
            '`is` checks for the same object, not the same text. In the test both sides were literals, and CPython reused one string object. In production the value is built at run time from a request or a file, so it is an equal but separate object. Use `==`.',
          points: [
            'is compares identity',
            'Literals can share one object',
            'Strings built at run time are separate objects',
            'Use == for values, is for None',
          ],
        },
        {
          id: 'eq-makes-unhashable',
          question:
            'You add `__eq__` to a class and its instances stop working as dict keys. Why, and what are your options?',
          answer:
            'Defining `__eq__` without `__hash__` sets `__hash__` to `None`, because the inherited hash is based on identity and would disagree with the new equality. Hash the same fields you compare, and make sure they never change. A frozen dataclass does both for you.',
          points: [
            'Python sets __hash__ to None',
            'Equal objects must have equal hashes',
            'Hash only fields that do not change',
            'A frozen dataclass generates both',
          ],
        },
      ],
    },
    {
      id: 'iterators-and-generators',
      title: 'Iterators, generators and comprehensions',
      level: 'core',
      gist: 'An iterator hands out one item at a time and can be used once; a generator is an iterator written as a function that pauses.',
      body: [
        'A `for` loop calls `iter()` on the object to get an **iterator**, then calls `next()` on it until it raises `StopIteration`. A list is **iterable**: every loop asks for a fresh iterator, so you can loop as often as you like. An iterator returns itself and remembers its position, so once it is used up it stays empty.',
        'A function that contains `yield` is a **generator function**. Calling it runs none of its body. It returns a generator, and each `next()` runs the body to the next `yield`, hands out that value and pauses with the local variables intact.',
        'A list comprehension builds the whole list now. A generator expression, written with round brackets, produces items when they are asked for. Choose the list when you need its length, an index or a second pass. Choose the generator when you use each item once or when all of them would not fit in memory.',
        'Laziness delays errors as well as work. An exception appears where the generator is consumed, not where it was created, and a resource opened around the generator may be closed before the first item is read. To check arguments at once, use an ordinary function that returns a generator.',
      ],
      example: {
        title: 'Nothing runs until you ask',
        lang: 'python',
        code: `def read_lines(path):
    print("opening", path)
    with open(path) as f:
        for line in f:
            yield line.rstrip()

lines = read_lines("missing.txt")
print("created")
next(lines)`,
        note: 'It prints "created", then "opening missing.txt", and only then raises FileNotFoundError. The call on line 7 runs none of the body.',
      },
      trap: 'Passing a generator to code that reads it twice, for example to count the items and then process them. The second pass sees nothing and raises no error, so the result is wrong without any message.',
      checks: [
        {
          id: 'generator-used-twice',
          question: '`nums = (n for n in range(3))`. What do `sum(nums)` and then `max(nums)` do?',
          answer:
            '`sum` returns 3 and uses up the generator. `max` then gets an empty iterator and raises `ValueError`. A generator is an iterator with one position that only moves forward. If you need two passes, build a list or create the generator again.',
          points: [
            'sum returns 3 and consumes it',
            'max sees an empty iterator and raises ValueError',
            'An iterable can be looped again, an iterator cannot',
          ],
        },
        {
          id: 'late-validation',
          question:
            'A generator function checks its argument on the first line, but calling it with a bad value raises nothing. Why, and how do you fix it?',
          answer:
            'Calling a generator function only creates the generator. The check runs at the first `next()`, possibly far from the mistake. Make the public function an ordinary one that validates at once and then returns an inner generator that does the yielding.',
          points: [
            'The body starts at the first next()',
            'The error appears at the consumer',
            'Validate in a plain function that returns a generator',
          ],
        },
      ],
    },
    {
      id: 'closures-and-decorators',
      title: 'Scope, closures and decorators',
      level: 'core',
      gist: 'An inner function keeps a link to the variables around it, and a decorator uses that to wrap one function in another.',
      body: [
        'A nested function can read variables of the function around it. It holds the **variable**, not the value it had at that moment. Lambdas created in one loop therefore all see the last value of the loop variable. `lambda i=i: i` keeps the current one, because a default is evaluated when the lambda is created.',
        'Python decides scope when it compiles the function. A name that is assigned anywhere in a function is local in all of it. Reading it before that assignment raises `UnboundLocalError`, even if a global with the same name exists. `nonlocal` and `global` tell Python to use the outer variable instead.',
        'A **decorator** takes a function and returns what should replace it. Writing `@timed` above `def save` means `save = timed(save)`. It runs when the `def` runs, normally at import, and not when `save` is called.',
        'A decorator with arguments needs one more layer: `retry(3)` returns the decorator, and the decorator returns the wrapper. Put `functools.wraps` on the wrapper so that it keeps the original name, docstring and signature. Web frameworks, test tools and debuggers read them.',
      ],
      example: {
        title: 'A decorator that takes an argument',
        lang: 'python',
        code: `import functools

def retry(times):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError:
                    if attempt == times:
                        raise
        return wrapper
    return decorate

@retry(3)
def fetch(url):
    print("trying", url)
    raise ConnectionError(url)`,
        note: 'fetch("/a") prints "trying /a" three times and then raises ConnectionError. retry(3) and decorate run once at import; wrapper runs on each call and still sees times and fn.',
      },
      trap: 'Leaving out `functools.wraps`. Every decorated function is then called `wrapper` in tracebacks and generated documentation, and a framework that registers functions by name sees duplicates.',
      checks: [
        {
          id: 'unbound-local-counter',
          question:
            '`count = 0` is at module level, and a function runs `count += 1`. Why does it raise `UnboundLocalError` when `print(count)` alone works?',
          answer:
            'The assignment makes `count` local for the whole function, and that is decided when the function is compiled. `count += 1` then reads a local that has no value yet. With only `print`, nothing assigns the name, so Python finds the global. Use `global`, or better, pass the value in and return it.',
          points: [
            'Assignment anywhere makes the name local',
            'Decided at compile time, not line by line',
            'Reading alone finds the global',
            'global or nonlocal, or return the value',
          ],
        },
        {
          id: 'decorator-layers',
          question:
            'What are the three functions in a decorator such as `@retry(3)`, and when does each one run?',
          answer:
            '`retry(3)` runs once, at definition, and returns the real decorator. The decorator runs once, receives the function and returns a wrapper. The wrapper runs on every call, does the retries and calls the original, which it reaches through the closure. `functools.wraps` keeps the original’s name and signature.',
          points: [
            'The outer call takes the arguments',
            'The decorator receives the function',
            'The wrapper runs per call',
            'functools.wraps preserves metadata',
          ],
        },
      ],
    },
    {
      id: 'data-model',
      title: 'The data model: syntax calls methods',
      level: 'core',
      gist: 'Operators, loops and built-in functions call special methods on the object’s type, so your classes can support the same syntax.',
      body: [
        '`len(x)` calls `__len__`, `a + b` calls `__add__`, `x[k]` calls `__getitem__`, and `with` calls `__enter__` and `__exit__`. Implement the method and the syntax works. No base class is required. Code that only cares about the methods an object has, and not its class, uses **duck typing**.',
        'Python looks for these methods on the **type**, not on the instance. Assigning `obj.__len__ = f` does not make `len(obj)` work.',
        'A condition such as `if x:` calls `__bool__`, and if that is missing it calls `__len__` and treats zero as false. So empty containers, zero, the empty string and `None` are all false.',
        'Reading `obj.name` follows an order. Python first looks on the class for a `property` or another **data descriptor**, an object that controls access to an attribute. Then come the instance’s own `__dict__` and ordinary class attributes. `__getattr__` is called only if all of that fails. This is why assigning on an instance cannot bypass a property.',
      ],
      example: {
        title: 'Two methods, five behaviors',
        lang: 'python',
        code: `class Page:
    def __init__(self, items):
        self._items = items

    def __len__(self):
        return len(self._items)

    def __getitem__(self, index):
        return self._items[index]

page = Page(["a", "b", "c"])
print(len(page), page[-1], "b" in page)
print(list(reversed(page)), bool(Page([])))`,
        note: "It prints 3 c True and then ['c', 'b', 'a'] False. Membership, iteration, reversal and truth all come from __len__ and __getitem__.",
      },
      trap: 'Writing `if page:` when you mean `if page is not None:`. An empty container is false, so a page that exists and has no items is treated as missing.',
      checks: [
        {
          id: 'falsy-but-present',
          question:
            '`def render(items=None): items = items or load()` reloads data even though the caller passed a list. When does that happen, and why?',
          answer:
            'When the list is empty. `or` tests truth, and a list with length zero is false, so the caller’s empty list is discarded and `load()` runs. Zero and the empty string have the same problem. Test for the missing value itself: `if items is None`.',
          points: [
            'or uses truth testing',
            'Truth uses __bool__, then __len__',
            'Empty containers and zero are false',
            'Compare with None explicitly',
          ],
        },
        {
          id: 'attribute-lookup-order',
          question: 'What does Python do when you read `obj.name`?',
          answer:
            'It looks on the class for a data descriptor such as a property and uses it if found. Otherwise it checks the instance’s `__dict__`, then other attributes on the class and its parents, where functions become bound methods. If nothing matches it calls `__getattr__` if that is defined, or raises `AttributeError`.',
          points: [
            'Data descriptors on the class win',
            'Then the instance dictionary',
            'Then other class attributes',
            '__getattr__ is the last resort',
          ],
        },
      ],
    },
    {
      id: 'classes-and-mro',
      title: 'Classes, inheritance and dataclasses',
      level: 'core',
      gist: 'With several parents Python puts all classes in one ordered list, and `super()` means the next class in that list.',
      body: [
        'A value assigned in the class body is one object that all instances share. `self.tags.append(x)` on a class-level list changes it for everyone. `self.tags = []` in `__init__` gives each instance its own.',
        'An ordinary method receives the instance. A **classmethod** receives the class, which suits alternative constructors such as `Order.from_json(data)`, because a subclass gets an object of its own type. A **staticmethod** receives neither, so it is a plain function kept in the class for its name.',
        'For multiple inheritance Python computes the **method resolution order**, or MRO: a single list in which every class comes before its parents. `super()` continues with the next class in the list of the instance’s type. That can be a sibling and not your own parent, and the chain works only if every class in it calls `super()`.',
        '`@dataclass` writes `__init__`, `__repr__` and `__eq__` from the annotated fields. It rejects an unhashable default such as a list, so write `field(default_factory=list)`. `frozen=True` blocks assignment and makes instances hashable if their fields are.',
        '`slots=True` stores fields in fixed places instead of a dictionary per instance. That saves memory when you hold very many small objects, and assigning to a misspelled attribute fails. The cost is that you cannot add attributes later.',
      ],
      example: {
        title: 'super() goes sideways',
        lang: 'python',
        code: `class Store:
    def save(self):
        print("store")

class Audited(Store):
    def save(self):
        print("audit")
        super().save()

class Cached(Store):
    def save(self):
        print("cache")
        super().save()

class OrderStore(Audited, Cached):
    pass

OrderStore().save()`,
        note: 'It prints audit, cache, store. In Audited, super() calls Cached, a class it knows nothing about, because the MRO is OrderStore, Audited, Cached, Store.',
      },
      trap: 'Calling the parent by name, as in `Store.save(self)`, in a class used with multiple inheritance. It skips the classes in between, and in the example above the cache would never be updated.',
      checks: [
        {
          id: 'super-in-diamond',
          question: 'In a diamond hierarchy, which method does `super().save()` call?',
          answer:
            'The next class in the method resolution order of the instance’s type, which may be a sibling and not the parent of the class you are reading. Every class appears once, before its own parents. So each method runs once, provided that every class in the chain calls `super()`.',
          points: [
            'super follows the MRO of the instance’s type',
            'It can reach a sibling class',
            'Each class appears once, before its parents',
            'Every class has to cooperate',
          ],
        },
        {
          id: 'classmethod-vs-staticmethod',
          question: 'When do you use `classmethod`, and when `staticmethod`?',
          answer:
            'Use a classmethod for alternative constructors. It receives the class, so calling it on a subclass builds the subclass. A staticmethod receives nothing and is only a function placed in the class. If it needs neither the instance nor the class, a module-level function is often clearer.',
          points: [
            'classmethod receives the class',
            'Alternative constructors that respect subclasses',
            'staticmethod is a plain function in a namespace',
          ],
        },
      ],
    },
    {
      id: 'exceptions-and-context-managers',
      title: 'Exceptions and context managers',
      level: 'core',
      gist: 'Handle an error where you can do something about it, and use `with` so that cleanup happens however the block ends.',
      body: [
        'Python code usually tries an operation and handles the failure. Checking first leaves a gap: a file can disappear between `exists()` and `open()`. Keep the `try` body short, catch the narrowest type you can deal with, and let everything else go up to the caller.',
        '`else` runs when nothing was raised, and `finally` runs in every case. A `return` inside `finally` replaces the value or the exception that was on its way out. Since Python 3.14 the compiler warns about it.',
        'Use `raise OrderError(...) from err` to translate an error and keep the original cause in the traceback. A bare `raise` passes the current exception on. `except Exception` leaves `KeyboardInterrupt`, `SystemExit` and `asyncio.CancelledError` alone. A bare `except:` catches them too, and the program then ignores requests to stop.',
        '`with` calls `__enter__`, binds the result, and calls `__exit__` when the block ends, whether by finishing, returning or raising. `__exit__` receives the exception and can suppress it by returning a true value.',
        '`contextlib.contextmanager` lets you write one as a generator. The code before `yield` is the setup and the code after it is the cleanup. An exception in the block is raised at the `yield`, so the cleanup needs `try` and `finally` around it.',
      ],
      example: {
        title: 'Commit or roll back',
        lang: 'python',
        code: `from contextlib import contextmanager

@contextmanager
def transaction(conn):
    conn.begin()
    try:
        yield conn
    except BaseException:
        conn.rollback()
        raise
    else:
        conn.commit()`,
        note: 'The bare raise matters. Without it the context manager swallows the error, and the caller carries on as if the transaction had been saved.',
      },
      trap: 'Catching `Exception`, logging it and continuing. The code after it now runs with a missing or half-finished result, and the real failure appears later in an unrelated place.',
      checks: [
        {
          id: 'return-in-finally',
          question:
            'A function has `return 1` in `try` and `return 2` in `finally`. What does it return, and what is the danger?',
          answer:
            'It returns 2, because `finally` runs last and its `return` replaces the pending one. It does the same to an exception, so an error disappears without a trace. Keep `finally` for cleanup only. From Python 3.14 the compiler gives a `SyntaxWarning`.',
          points: [
            'Returns 2',
            'finally overrides the pending result',
            'It also swallows exceptions',
          ],
        },
        {
          id: 'contextmanager-cleanup',
          question:
            'You wrote a lock with `@contextmanager`. After an exception in the `with` block the lock is never released. What is missing?',
          answer:
            'A `try` and `finally` around the `yield`. The exception from the block is raised at the `yield`, so any code after it is skipped. With the release in `finally` it runs on success, on error and on an early return.',
          points: [
            'The exception is raised at the yield',
            'Lines after it do not run',
            'Release in a finally block',
          ],
        },
      ],
    },
    {
      id: 'typing',
      title: 'Type hints',
      level: 'production',
      gist: 'Type hints are checked by a separate tool before the code runs, and Python itself does not enforce them.',
      body: [
        'A checker such as mypy or Pyright reads the hints. The interpreter stores them and moves on, so `def f(x: int)` accepts a string without complaint. Data from outside, such as JSON, still has to be validated at run time, by your own code or by a library such as Pydantic that reads the hints.',
        'A checker follows your code and **narrows** types. After `if user is None: return`, `user` is no longer optional. Writing `User | None` is useful because the checker then makes every caller deal with the missing case.',
        'A **Protocol** lists the methods an object must have, and any class with those methods matches, without inheriting. It is duck typing that a tool can verify. An **abstract base class** requires inheritance, and Python refuses to create an instance while an abstract method is missing.',
        'Ask for the least you need. `list` is **invariant**: a `list[bool]` is not accepted where `list[int]` is expected, although `bool` is a subclass of `int`, because the function could append 7 to it. `Sequence` has no methods that change it, so a `list[bool]` is fine there.',
        'Since Python 3.12 generic code has its own syntax, `def first[T](items: Sequence[T]) -> T`. Since 3.14 annotations are evaluated only when something reads them, so a class can refer to a later class without quotes.',
      ],
      example: {
        title: 'A dependency described by its methods',
        lang: 'python',
        code: `from typing import Protocol

class Clock(Protocol):
    def now(self) -> float: ...

class FixedClock:
    def __init__(self, time: float) -> None:
        self.time = time

    def now(self) -> float:
        return self.time

def is_expired(deadline: float, clock: Clock) -> bool:
    return clock.now() >= deadline

print(is_expired(10.0, FixedClock(12.0)))`,
        note: 'It prints True. FixedClock never mentions Clock. The checker accepts it because it has a now method with the right signature, which makes the test need no mocking library.',
      },
      trap: 'Using `Any` to make an error go away. It switches off checking for the value and for everything computed from it. Use `object` when you do not know the type, so that the checker makes you test it first.',
      checks: [
        {
          id: 'hints-at-runtime',
          question:
            'A function is annotated `def pay(amount: int)`. What happens if a request passes `"100"`?',
          answer:
            'Nothing at the call. Python does not check annotations, so the string goes in and may fail later or give a wrong result: `"100" * 2` is `"100100"`. A type checker only sees your code, not the data. Validate at the edge of the system, then rely on the types inside.',
          points: [
            'Annotations are not enforced',
            'Checkers analyze code, not input data',
            'Validate at the boundary',
          ],
        },
        {
          id: 'list-invariance',
          question:
            'Why does a type checker reject a `list[bool]` for a parameter of type `list[int]`?',
          answer:
            'Because lists can be changed. The function could append 7, and the caller’s list of booleans would then hold an integer. If the function only reads, annotate `Sequence[int]` or `Iterable[int]`. Those have no methods that add items, so the checker accepts the list.',
          points: [
            'Mutable containers are invariant',
            'The function could insert the wrong type',
            'Accept Sequence or Iterable when only reading',
          ],
        },
      ],
    },
    {
      id: 'imports-and-environments',
      title: 'Imports, packages and environments',
      level: 'production',
      gist: 'Importing a module runs it once, and an isolated environment plus a lock file makes the same versions load everywhere.',
      body: [
        'The first `import` of a module runs the file from top to bottom and stores the result in `sys.modules`. Later imports reuse it. Code at module level is therefore start-up code. A database connection opened there is opened by every process that imports the file, including the test runner.',
        'Two modules that import each other fail when one needs a name that the other has not defined yet. `from b import x` needs `x` immediately, while `import b` needs it only when it is used. The lasting fix is to move the shared part to a third module.',
        'A **virtual environment** gives each project its own set of packages, because one environment can hold only one version of each. `pyproject.toml` says what the project needs, usually as version ranges. A **lock file** records the exact versions that were chosen, including the dependencies of your dependencies.',
        'A **wheel** is a package that is already built, so installing it only copies files. A source distribution may have to compile C code first. That is why an install can work on a laptop and fail in a slim container without a compiler.',
        'Python 3.15 adds `lazy import x`, which loads the module when it is first used. It helps command-line tools that start slowly because they import everything.',
      ],
      trap: 'Naming a file after a standard library module, such as `random.py` or `email.py`. The script’s own directory is searched first, so other packages import your file instead of the real one and fail with confusing errors.',
      checks: [
        {
          id: 'circular-import',
          question:
            '`from orders import Order` fails with a message about a partially initialized module. What happened, and how do you fix it?',
          answer:
            '`orders` imports the current module, directly or through another one. Python runs a module once, and when the cycle came back to `orders` it had not reached the definition of `Order`. Move the shared code into a third module. Importing inside the function also works, but it hides the design problem.',
          points: [
            'A module is executed on first import',
            'The name is not defined yet when the cycle returns',
            'Extract the shared part',
            'A local import is a workaround',
          ],
        },
        {
          id: 'ranges-vs-lock',
          question: 'Why keep both `pyproject.toml` and a lock file?',
          answer:
            '`pyproject.toml` states what the project works with, as ranges. The lock file records the exact versions chosen for every package, including indirect ones. Without it, two installs a week apart can differ, and a new release of an indirect dependency can break a build that nobody changed.',
          points: [
            'Ranges describe intent',
            'The lock file pins the full tree',
            'Same install on every machine and in CI',
          ],
        },
      ],
    },
    {
      id: 'gil-and-free-threading',
      title: 'The GIL and free-threaded Python',
      level: 'production',
      gist: 'In the default build one thread at a time runs Python code, and a separate supported build removes that limit.',
      body: [
        'CPython protects its own data with one lock, the **global interpreter lock**, or GIL. A thread has to hold it to run bytecode. Threads take turns, so pure Python code uses about one core however many threads you start.',
        'A thread releases the lock while it waits for a file or the network. C extensions can release it too during long calculations, and NumPy does so for many operations. This is why threads speed up downloads and do not speed up a loop written in Python.',
        'The GIL protects the interpreter, not your data. Python can switch threads between bytecode steps, and `count += 1` is a read, an addition and a write. Two threads can read the same value, and one update is lost. State that you read and then write needs a `threading.Lock` in every build.',
        'Python 3.13 added a separate **free-threaded** build without the GIL, as an experiment. Since 3.14 it is officially supported, but it is still optional: in 3.15 the build you get by default has the GIL, and whether that will change is undecided.',
        'The free-threaded build runs threads on several cores at once. Single-threaded code is somewhat slower in it: the documentation gives an average of about 1% to 8% on the pyperformance suite, depending on the platform. Importing a C extension that does not declare support turns the GIL back on and prints a warning.',
      ],
      example: {
        title: 'A race that the GIL does not prevent',
        lang: 'python',
        code: `import threading
import time

balance = 100

def withdraw(amount):
    global balance
    if balance >= amount:
        time.sleep(0.01)  # any I/O, for example an audit call
        balance -= amount

threads = [threading.Thread(target=withdraw, args=(100,)) for _ in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(balance)`,
        note: 'It prints -100. Both threads pass the check before either one subtracts. The check and the change have to happen under the same lock.',
      },
      trap: 'Relying on the GIL instead of a lock because "only one thread runs at a time". One at a time still allows a switch between your check and your write, and on the free-threaded build the code truly runs in parallel.',
      checks: [
        {
          id: 'gil-and-counter',
          question: 'Python has a GIL. Do you still need a lock around `count += 1`?',
          answer:
            'Yes. The GIL makes single bytecode steps safe, and this statement is several: read, add, write. A switch in the middle loses an update. Use a `Lock`, or let one thread own the counter and send it messages through a `Queue`. The free-threaded build makes the race more likely.',
          points: [
            'The GIL protects the interpreter, not your invariants',
            'The statement is a read, an add and a write',
            'Use a Lock or a Queue',
          ],
        },
        {
          id: 'free-threaded-status',
          question:
            'Can Python threads run on several cores today? What would you check before relying on it?',
          answer:
            'Yes, in the free-threaded build. It was experimental in 3.13 and is officially supported from 3.14, but it is not the default build in 3.15. Check that every C extension supports it, since one that does not turns the GIL back on. Measure single-threaded speed, and look for races the GIL used to hide.',
          points: [
            'A separate build, supported since 3.14, not the default',
            'Unsupported extensions re-enable the GIL',
            'Some single-threaded overhead',
            'Shared state needs real locking',
          ],
        },
      ],
    },
    {
      id: 'choosing-concurrency',
      title: 'Threads, processes or asyncio',
      level: 'production',
      gist: 'Waiting work suits threads or asyncio, and Python calculation needs processes or code that releases the GIL.',
      body: [
        'First ask what the program is waiting for. If it waits for the network or a disk, it is **I/O-bound** and one core is enough, so threads or asyncio let other work go on during the wait. If it is computing, it is **CPU-bound**, and threads in the default build do not compute in parallel, so use separate processes.',
        'Every process has its own interpreter and its own memory. Arguments and results are converted to bytes with `pickle`, sent and rebuilt. When the tasks are tiny or the data is large, this costs more than the parallel work saves. Send a file name or a range, not the data, and group small tasks into chunks.',
        'The way workers start matters. `spawn` starts a new interpreter and imports your module, so the code that creates workers has to sit under `if __name__ == "__main__":`. `fork` copies the running process, which is fast but unsafe if another thread holds a lock at that moment. Since Python 3.14 Linux defaults to `forkserver`, while macOS and Windows use `spawn`.',
        '`concurrent.futures` gives threads and processes the same interface, so you can swap one for the other and measure. Python 3.14 added `InterpreterPoolExecutor`, which runs several interpreters, each with its own GIL, in one process.',
      ],
      table: {
        columns: ['', 'Threads', 'Processes', 'asyncio'],
        rows: [
          [
            'Best for',
            'Blocking I/O, tens to hundreds of tasks',
            'Python calculation',
            'Very many open connections',
          ],
          ['Parallel Python code', 'No in the default build', 'Yes', 'No'],
          [
            'When it switches',
            'At almost any point',
            'The operating system decides',
            'Only at an `await`',
          ],
          [
            'Sharing data',
            'Same memory, needs locks',
            'Copied with pickle',
            'Same memory, one thread',
          ],
          [
            'Main risk',
            'Races',
            'Cost of copying and starting',
            'One blocking call stops everything',
          ],
        ],
      },
      trap: 'Creating threads to speed up a calculation, seeing no change and adding more. The threads take turns on one core, and the switching makes it slightly slower.',
      checks: [
        {
          id: 'slow-process-pool',
          question:
            'You moved a loop into a `ProcessPoolExecutor` and it got slower. What are the likely reasons?',
          answer:
            'Each task pays for pickling its arguments and results and moving them between processes. If the task is tiny or the data is large, that costs more than the work. Starting the workers takes time too. Group tasks with `chunksize`, send references such as file paths, and check that the work was CPU-bound at all.',
          points: [
            'Pickling and copying cost per task',
            'Start-up cost of workers',
            'Use larger chunks and smaller messages',
            'Confirm that it is CPU-bound',
          ],
        },
        {
          id: 'worker-lost-global',
          question:
            'After upgrading a Linux service to Python 3.14, worker processes no longer see a global that the parent sets before starting them. Why?',
          answer:
            'The default start method on Linux changed from `fork` to `forkserver`. A forked child was a copy of the parent, changed globals included. Now the worker does not come from the running parent, so it has only what importing the module sets up. Pass the value as an argument or set it in the pool’s `initializer`.',
          points: [
            'fork copied the parent’s memory',
            'forkserver is the Linux default since 3.14',
            'Workers see only import-time state',
            'Pass data explicitly or use an initializer',
          ],
        },
      ],
    },
    {
      id: 'asyncio',
      title: 'asyncio in practice',
      level: 'production',
      gist: 'One thread runs many tasks and switches only at an `await` that has to wait, so a call that blocks stops all of them.',
      body: [
        'The **event loop** runs one task until it reaches an `await` that cannot finish yet. It then runs another task and comes back when the result is ready. Between two awaits nothing else runs, which makes the code easier to reason about than threads.',
        'Calling an `async def` function runs nothing. It returns a **coroutine**. `await` runs it and waits for the result, so two awaits in a row happen one after the other. To run them together, start each one as a **task** with `asyncio.create_task` or in a `TaskGroup`.',
        'A normal blocking call, such as `time.sleep`, a synchronous database driver or a long calculation, keeps the only thread busy. Every other request waits. asyncio’s debug mode logs steps that take too long. Use an async library, move blocking calls to a thread with `asyncio.to_thread`, and move calculations to a process pool.',
        'A `TaskGroup`, added in 3.11, waits for all its tasks. If one fails, it cancels the others and raises an `ExceptionGroup`, which you handle with `except*`. If you use `create_task` directly, keep the result: the loop holds only a weak reference, so a task that nobody refers to can be garbage collected before it finishes.',
        'Cancelling a task raises `CancelledError` inside it at the next chance. Release what you hold in `finally` and let the error continue. `asyncio.timeout` works this way, so code that swallows the error also breaks timeouts.',
      ],
      example: {
        title: 'One after the other, or together',
        lang: 'python',
        code: `import asyncio
import time

async def call(name):
    await asyncio.sleep(0.1)
    return name

async def main():
    start = time.perf_counter()
    a = await call("a")
    b = await call("b")
    print(a, b, round(time.perf_counter() - start, 1))

    start = time.perf_counter()
    async with asyncio.TaskGroup() as group:
        t1 = group.create_task(call("a"))
        t2 = group.create_task(call("b"))
    print(t1.result(), t2.result(), round(time.perf_counter() - start, 1))

asyncio.run(main())`,
        note: 'It prints a b 0.2 and then a b 0.1. Using async functions does not make the first version concurrent. Starting both tasks before waiting does.',
      },
      trap: 'Marking a function `async` and calling a blocking library inside it. Nothing warns you, it works with one user, and under load the whole service freezes for the length of each call.',
      checks: [
        {
          id: 'blocked-event-loop',
          question:
            'One slow endpoint in an async web service makes every other endpoint slow. What do you suspect, and how do you confirm it?',
          answer:
            'A blocking call on the event loop: a synchronous driver, `time.sleep`, or heavy calculation. Nothing else runs until it returns. asyncio’s debug mode logs callbacks that take too long, and a sampling profiler shows where the thread sits. Use an async client, `asyncio.to_thread`, or a process pool for CPU work.',
          points: [
            'All tasks share one thread',
            'Blocking code never yields to the loop',
            'Debug mode or a sampling profiler finds it',
            'Async library, to_thread or a process pool',
          ],
        },
        {
          id: 'sequential-awaits',
          question:
            'A handler awaits three independent calls and takes as long as all three added up. Why, and how do you fix it?',
          answer:
            'Each `await` waits for its call before the next one starts. Start them as tasks first, best in a `TaskGroup`, and read the results after it. The total is then about as long as the slowest call. If one fails, the group cancels the rest and raises an `ExceptionGroup`.',
          points: [
            'await on a coroutine runs it to the end',
            'Create tasks to overlap the waiting',
            'Total time is about the slowest call',
            'TaskGroup cancels siblings on failure',
          ],
        },
      ],
    },
    {
      id: 'memory',
      title: 'Memory and object lifetime',
      level: 'staff',
      gist: 'CPython frees an object when nothing refers to it, so a leak is almost always a reference you forgot about.',
      body: [
        'Every object counts the references to it. When the count reaches zero, CPython frees the object at once. That is why a file often closes as soon as its last name is gone, but do not depend on it: a cycle or another Python implementation delays it. Use `with`.',
        'Counting cannot free a **cycle**, such as a parent and child that refer to each other. A separate garbage collector looks for those. It is **generational**: it checks new objects often and long-lived ones rarely. Python 3.14.0 replaced it with an incremental design, and 3.14.5 went back to the earlier one after reports of high memory use in production.',
        'Common hidden references are a module-level dict used as a cache, a list of callbacks, and `functools.cache` on a method, which keeps every `self` alive. A stored exception counts too, because its traceback holds the local variables of every frame. `weakref` lets a cache refer to an object without keeping it alive.',
        'Freed memory does not always go back to the operating system. CPython takes memory in large blocks and can return a block only when everything in it is free. After a peak the process may stay large while the space inside it is reused.',
        'To find the owner, take two `tracemalloc` snapshots some time apart and compare them. The result shows which lines allocated the memory that is still there.',
      ],
      example: {
        title: 'A cache that keeps every instance',
        lang: 'python',
        code: `import functools
import gc
import weakref

class Report:
    @functools.cache
    def total(self):
        return 42

report = Report()
report.total()
alive = weakref.ref(report)
del report
gc.collect()
print(alive() is None)`,
        note: 'It prints False. The cache lives on the class and uses self as a key, so the object can never be freed. Store the result on the instance instead, for example with functools.cached_property.',
      },
      trap: 'Calling `gc.collect()` to fix growing memory. The collector only frees objects that nothing can reach. If a global cache still refers to them, it does nothing except add a pause.',
      checks: [
        {
          id: 'why-gc-with-refcounts',
          question: 'CPython counts references. Why does it need a garbage collector as well?',
          answer:
            'A cycle never reaches a count of zero: two objects that refer to each other each keep the other’s count at one, even when nothing else can reach them. The collector finds such groups and frees them. Everything outside a cycle is freed by the count alone, at once.',
          points: [
            'Counting frees most objects at once',
            'Cycles keep each other’s count above zero',
            'The collector exists for cycles',
          ],
        },
        {
          id: 'cache-on-method',
          question: 'Why can `@functools.cache` on a method leak memory?',
          answer:
            'The cache belongs to the function on the class and lives as long as the class. Its keys include `self`, so it holds a strong reference to every instance the method was called on. Use `cached_property`, which stores the value on the instance, or keep an explicit cache with a size limit.',
          points: [
            'One cache shared by all instances',
            'self is part of the key',
            'Instances are never freed',
            'cached_property or a bounded cache',
          ],
        },
      ],
    },
    {
      id: 'performance',
      title: 'Making Python fast',
      level: 'staff',
      gist: 'Measure, fix the algorithm, and then move the inner loop out of Python bytecode.',
      body: [
        'Start with a profile. A **tracing** profiler such as `cProfile` records every call, which gives exact counts and slows the program down. A **sampling** profiler looks at the stack many times a second and costs very little, so you can attach it to a running service. `py-spy` does this, and Python 3.15 includes one as `profiling.sampling`.',
        'The largest gains usually come from doing less: a set instead of searching a list inside a loop, one query instead of one per row, `"".join(parts)` instead of building a string piece by piece.',
        'A Python loop is slow because every step checks types, calls methods and creates objects. Built-ins such as `sum`, `sorted` and `min` run the loop in C. NumPy goes further: an array stores raw numbers side by side, and one call processes all of them without creating a Python object for each.',
        'Newer versions help without changes to your code. Since 3.11 the interpreter adapts frequently run bytecode to the types it sees. CPython also has a JIT compiler, which is still experimental in 3.15. Neither one makes a quadratic loop acceptable.',
      ],
      table: {
        columns: ['Operation', '`list`', '`deque`', '`dict` or `set`'],
        rows: [
          ['Add at the end', 'Constant on average', 'Constant', 'Constant on average'],
          ['Remove from the front', 'Linear, all items move', 'Constant', 'Not positional'],
          ['`x in c`', 'Linear', 'Linear', 'Constant on average'],
          ['Read by index', 'Constant', 'Linear towards the middle', 'By key only'],
        ],
      },
      trap: 'Rewriting code for speed without a profile. Most of the time is usually in one or two places, often a query or a parse step, and the function that looks slow takes a few percent.',
      checks: [
        {
          id: 'list-as-queue',
          question:
            'A worker uses a list as a queue with `pop(0)`. It is fine at first and gets slower as the backlog grows. Why?',
          answer:
            '`pop(0)` moves every remaining item one place, so each removal takes time proportional to the length. With a long backlog the total work is quadratic. `collections.deque` removes from the left in constant time. Between threads, use `queue.Queue`, which adds the locking and a size limit.',
          points: [
            'pop(0) shifts all items',
            'Linear per removal, quadratic in total',
            'deque.popleft is constant time',
          ],
        },
        {
          id: 'why-numpy-is-fast',
          question:
            'Why is adding two NumPy arrays so much faster than a list comprehension over two lists?',
          answer:
            'A list holds references to separate number objects, and the loop runs bytecode, checks types and creates an object for each item. An array holds raw numbers of one type side by side, and one call runs a compiled loop over them. A Python loop over the array’s items loses that advantage.',
          points: [
            'Contiguous raw values of one type',
            'One call, loop in compiled code',
            'No object per element',
            'Looping over an array in Python gives it up',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Most Python bugs are about sharing, not syntax',
      detail:
        'Default arguments, class attributes, shallow copies and `[row] * 3` are one bug with four faces: two names for one mutable object. When a value changes and nobody can say who changed it, look for the second name first.',
    },
    {
      title: 'Types pay off at the boundaries',
      detail:
        'A team gets most of the value from hints on public functions and on the data that crosses them, not on every local variable. Validate input once at the edge into a typed object, and the code inside can stop checking for missing keys.',
    },
    {
      title: 'Pick the concurrency model from the libraries, not the benchmark',
      detail:
        'The choice between threads and asyncio is usually made by the database driver and the HTTP client you already use. One synchronous library in an async service cancels the benefit, and moving a whole code base to async costs more than most teams expect.',
    },
  ],
};
