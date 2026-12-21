import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'go',
  reviewed: '2026-12',
  scope: 'Go 1.27, with the version noted where behavior changed',
  model:
    'Go copies values. Assigning, passing and ranging all copy, and some types, such as slices and maps, are small values that point to shared data. Concurrency is cheap to start and never stopped for you: a goroutine runs until its function returns. The language hides very little, so most Go questions are about what was copied, what is still shared, and who makes the goroutine end.',
  concepts: [
    {
      id: 'values-and-pointers',
      title: 'Values, copies and pointers',
      level: 'core',
      gist: 'Every assignment and every argument is a copy, and a pointer is how you share one value on purpose.',
      body: [
        'Assigning a struct copies all its fields. So does passing it to a function, returning it, or ranging over a slice of structs. A function that changes its struct parameter changes its own copy.',
        'Some values are small descriptions of data that lives elsewhere. A slice, a map and a channel all contain a reference to shared data. Copying one is cheap, and both copies then refer to the same elements.',
        'A **pointer** shares one value. Use a pointer receiver when the method changes the value, when the struct contains something that must not be copied, such as a `sync.Mutex`, or when it is large. Use a value for small things that behave like a number or a date. If one method of a type needs a pointer receiver, give all of them one.',
        'Returning the address of a local variable is safe. The compiler sees that the value outlives the function and puts it on the heap. Every type also has a usable **zero value**: `0`, `""`, `nil`, or a struct of zero fields. Good types work without a constructor, as `sync.Mutex` and `bytes.Buffer` do.',
      ],
      example: {
        title: 'The loop changes a copy',
        lang: 'go',
        code: `type Account struct {
	Name    string
	Balance int
}

func main() {
	accounts := []Account{{"a", 10}, {"b", 20}}
	for _, acc := range accounts {
		acc.Balance = 0
	}
	fmt.Println(accounts)

	for i := range accounts {
		accounts[i].Balance = 0
	}
	fmt.Println(accounts)
}`,
        note: 'It prints [{a 10} {b 20}] and then [{a 0} {b 0}]. The range variable is a copy of the element. Indexing reaches the element itself.',
      },
      trap: 'Using pointers everywhere "for speed". A pointer often forces the value onto the heap, which gives the garbage collector more work than copying a small struct would have cost.',
      checks: [
        {
          id: 'range-copy',
          question:
            'You loop with `for _, u := range users { u.Active = true }` over a `[]User`, and nothing changes. Why?',
          answer:
            '`u` is a copy of each element, so the assignment changes the copy and is lost. Write `users[i].Active = true`, or store pointers in the slice if the elements really have to be shared. Copying large structs on every iteration also costs time.',
          points: [
            'The range variable is a copy',
            'Index into the slice to change it',
            'Or hold pointers',
          ],
        },
        {
          id: 'receiver-choice',
          question: 'How do you decide between a value receiver and a pointer receiver?',
          answer:
            'Pointer if the method changes the value, if the struct holds a mutex or anything else that must not be copied, or if it is large. Value for small immutable data. Keep it the same for all methods of a type, because mixing them makes it unclear which interfaces the plain value satisfies.',
          points: [
            'Mutation needs a pointer',
            'Never copy a mutex',
            'Small immutable data can be a value',
            'Be consistent within a type',
          ],
        },
      ],
    },
    {
      id: 'slices',
      title: 'Slices and their backing array',
      level: 'core',
      gist: 'A slice is a pointer, a length and a capacity, and two slices can look at the same array.',
      body: [
        'A slice value has three parts: a pointer into an array, a **length** and a **capacity**, which is the space from the pointer to the end of the array. `a[1:3]` copies no elements. It makes a new slice value over the same array.',
        '`append` checks the capacity. If there is room, it writes into the existing array, and every other slice over that array can see the write. If there is no room, it allocates a larger array, copies the elements and returns a slice over the new one. That is why you must use the result: `s = append(s, x)`.',
        'So whether two slices are still linked after an append depends on the capacity at that moment. To cut the link, limit the capacity with a full slice expression, `a[:2:2]`, or copy with `slices.Clone`.',
        'A `nil` slice has length zero, and you can range over it and append to it. It differs from an empty slice in a few places: it equals `nil`, and `encoding/json` writes it as `null`, not `[]`. If you know the final size, `make([]T, 0, n)` avoids repeated growth.',
      ],
      example: {
        title: 'An append that overwrites a neighbor',
        lang: 'go',
        code: `a := []int{1, 2, 3, 4}
b := a[:2]
b = append(b, 99)
fmt.Println(a, b)

c := a[:2:2]
c = append(c, 7)
fmt.Println(a, c)`,
        note: 'It prints [1 2 99 4] [1 2 99] and then [1 2 99 4] [1 2 7]. b had room for four elements, so append wrote into a. c had no spare capacity, so append copied first.',
      },
      trap: 'Appending to a slice parameter and expecting the caller to see it. The caller has its own length, so even when the write lands in the shared array the new element is outside what the caller can see. Return the slice.',
      checks: [
        {
          id: 'append-aliasing',
          question:
            'Two functions each append to the same slice they were given, and one overwrites the other’s element. How is that possible?',
          answer:
            'The slice had spare capacity. Both appends then write to the same free position of the shared array, because each function has its own copy of the length. The second write wins. Pass `s[:len(s):len(s)]` or a clone, so that the first append has to allocate a new array.',
          points: [
            'append writes in place when capacity allows',
            'Both copies have the same length',
            'Limit the capacity or clone',
          ],
        },
        {
          id: 'nil-vs-empty-slice',
          question: 'Is there a practical difference between a nil slice and an empty one?',
          answer:
            'Mostly no: both have length zero and both work with `range`, `len` and `append`. They differ when compared with `nil` and in output: `encoding/json` writes a nil slice as `null` and an empty one as `[]`, which can break a client that expects a list. Test `len(s) == 0`, not `s == nil`.',
          points: [
            'range, len and append treat them alike',
            'JSON gives null or []',
            'Check the length, not nil',
          ],
        },
      ],
    },
    {
      id: 'maps',
      title: 'Maps',
      level: 'core',
      gist: 'A map is a shared hash table with no fixed order, no safe concurrent writes, and a zero value you can read but not write.',
      body: [
        'Reading a missing key returns the zero value, so `counts[word]++` works on a new key. Use the second result to tell "missing" from "stored zero": `v, ok := m[k]`.',
        'The zero value of a map is `nil`. You can read it, range over it and take its length, but writing to it panics. Create it with `make` or a literal before the first write. This often shows up in a struct with a map field that nobody initialized.',
        'Iteration order is not specified, and Go varies it on purpose so that nobody depends on it. For stable output, collect the keys, sort them and loop over those. Keys must be **comparable**, so a slice cannot be a key, but a struct or an array of comparable fields can.',
        'A map is not safe for concurrent use if any goroutine writes. The runtime detects some of these cases and stops the program with `fatal error: concurrent map writes`. That is not a panic, and `recover` cannot catch it. Protect the map with a mutex.',
        'Map elements have no address, because the table moves them when it grows. `m["a"].Count = 1` does not compile for a map of structs. Read the value, change it and store it back, or keep pointers in the map.',
      ],
      trap: 'Reaching for `sync.Map` as the default concurrent map. It is made for keys that are written once and read many times, or for goroutines that work on separate keys. For everything else a plain map with a mutex is simpler, keeps its types and is usually as fast.',
      checks: [
        {
          id: 'nil-map-write',
          question:
            'A struct has a field `tags map[string]string`. Reading `s.tags["x"]` works, and `s.tags["x"] = "y"` panics. Why?',
          answer:
            'The field was never initialized, so the map is nil. Reads on a nil map return the zero value, but a write needs a table to store into, so it panics. Create it with `make` in the constructor or before the first write.',
          points: [
            'The zero value of a map is nil',
            'Reads are allowed, writes panic',
            'Initialize with make',
          ],
        },
        {
          id: 'concurrent-map-crash',
          question:
            'A server dies with `fatal error: concurrent map writes`, although a middleware recovers every panic. Why did recover not help, and what is the fix?',
          answer:
            'It is a fatal runtime error, not a panic, so nothing can recover it. The map may already be damaged, and the runtime stops on purpose. Guard all access, reads included, with a mutex, or let one goroutine own the map. Run the tests with `-race` to find the other places.',
          points: [
            'Fatal errors cannot be recovered',
            'Reads must be protected too when someone writes',
            'Mutex or a single owner',
            'The race detector finds it earlier',
          ],
        },
      ],
    },
    {
      id: 'strings-and-runes',
      title: 'Strings, bytes and runes',
      level: 'core',
      gist: 'A string is a read-only sequence of bytes, usually UTF-8, so its length counts bytes and not characters.',
      body: [
        '`len(s)` returns the number of bytes, and `s[i]` is one byte. Go source files are UTF-8, so a letter such as é takes two bytes and many emoji take four or more.',
        'A **rune** is an `int32` that holds one Unicode code point. `for i, r := range s` decodes UTF-8 as it goes: `i` is the byte position where the rune starts, so it can jump, and `r` is the rune. `utf8.RuneCountInString(s)` counts runes. Even that is not always what a person calls a character, because some are built from several code points.',
        'Strings cannot be changed, so `s += x` allocates a new string and copies everything so far. In a loop the total work grows with the square of the length. `strings.Builder` collects the pieces in one buffer. Converting between `string` and `[]byte` normally copies as well.',
      ],
      example: {
        title: 'Bytes and runes',
        lang: 'go',
        code: `s := "héllo"
fmt.Println(len(s), s[1], utf8.RuneCountInString(s))
for i, r := range s {
	fmt.Print(i, ":", string(r), " ")
}`,
        note: 'It prints 6 195 5 and then 0:h 1:é 3:l 4:l 5:o. The byte 195 is only the first half of é, and the index skips 2.',
      },
      trap: 'Shortening text with `s[:20]`. It can cut a character in half and leave invalid UTF-8, which then appears as � or is rejected by a database. Cut at a rune boundary.',
      checks: [
        {
          id: 'truncate-utf8',
          question:
            'A preview function returns `s[:50]`, and some users see broken characters at the end. What is wrong?',
          answer:
            'Slicing a string counts bytes, and characters outside ASCII take two to four bytes in UTF-8. A cut at byte 50 can land in the middle of one. Range over the string and stop at the byte index where the rune limit is reached, or convert to `[]rune` when the text is short.',
          points: [
            'String indexes are byte positions',
            'UTF-8 uses one to four bytes per code point',
            'Cut where a rune starts',
          ],
        },
      ],
    },
    {
      id: 'interfaces',
      title: 'Interfaces',
      level: 'core',
      gist: 'A type satisfies an interface by having its methods, and an interface value holds two things: a type and a value.',
      body: [
        'There is no `implements` keyword. Any type with the right methods fits, including types written before the interface existed. So the package that **uses** a behavior usually declares the interface, with only the methods it needs. Accept interfaces and return concrete types.',
        'A method with a pointer receiver belongs to `*T`, not to `T`. If `Save` is declared on `*Store`, then `&store` satisfies an interface with `Save`, and `store` does not. The compiler rejects it, because an interface holds a copy and the method would change that copy.',
        'An interface value stores a **dynamic type** and a **dynamic value**. It equals `nil` only when both are missing. If you put a nil `*MyError` into an `error`, the type is set, so the result is not `nil`. Functions that can fail should declare their result as `error` and return a literal `nil`.',
        'A type assertion takes the concrete value out: `f, ok := r.(*os.File)`. Without `ok`, a wrong type panics. A type switch tests several types in turn.',
      ],
      example: {
        title: 'An error that is nil and not nil',
        lang: 'go',
        code: `type FieldError struct{ Field string }

func (e *FieldError) Error() string { return "invalid " + e.Field }

func validate(name string) error {
	var err *FieldError
	if name == "" {
		err = &FieldError{Field: "name"}
	}
	return err
}

func main() {
	fmt.Println(validate("Ada") == nil)
}`,
        note: 'It prints false. The returned interface holds the type *FieldError and a nil pointer. Return nil directly in the success case.',
      },
      trap: 'Declaring an interface next to its only implementation, with one method for every method of the struct. It hides nothing, every change has to be made twice, and callers still depend on all of it.',
      checks: [
        {
          id: 'pointer-method-set',
          question:
            'The compiler says that `Store` does not implement `Saver` because "method Save has pointer receiver". What does it mean?',
          answer:
            '`Save` is defined on `*Store`, so only a pointer has it. An interface value holds a copy, and calling a method that changes its receiver on a hidden copy would lose the change, so Go refuses. Pass `&store`. Use a value receiver only if the method does not need to change anything.',
          points: [
            'Pointer-receiver methods belong to *T',
            'The interface would hold a copy',
            'Pass the address',
          ],
        },
        {
          id: 'consumer-side-interface',
          question: 'Where should an interface be declared in Go, and how large should it be?',
          answer:
            'In the package that uses it, with only the methods that package calls. Types satisfy interfaces without naming them, so the provider can return its concrete type and know nothing about it. Small interfaces like `io.Reader` fit many types and are easy to fake in a test.',
          points: [
            'Declared by the consumer',
            'Only the methods it needs',
            'Satisfied implicitly',
            'Return concrete types',
          ],
        },
      ],
    },
    {
      id: 'errors',
      title: 'Errors as values',
      level: 'core',
      gist: 'An error is an ordinary return value, and wrapping it adds context without losing the original cause.',
      body: [
        '`error` is an interface with one method, `Error() string`. A function returns it last, and the caller decides at once: handle it, or add context and pass it up.',
        '`fmt.Errorf("load user %d: %w", id, err)` **wraps** the error. The message gets context, and the original stays reachable. With `%v` only the text survives. Wrapping makes the inner error part of your API, because callers can now test for it. Use `%v` at a boundary where you want to hide the cause.',
        '`errors.Is(err, ErrNotFound)` asks whether a certain **value** is anywhere in the chain. `errors.As(err, &target)` looks for a certain **type** and gives you access to its fields. Go 1.26 added `errors.AsType[T](err)`, which returns the typed error and a bool. Comparing with `==` finds only an error that nobody wrapped.',
        'Handle each error once. If a function logs an error and also returns it, every level above does the same, and one failure fills the log five times.',
      ],
      example: {
        title: 'Two questions about one error',
        lang: 'go',
        code: `var ErrNotFound = errors.New("not found")

type QueryError struct {
	Table string
	Err   error
}

func (e *QueryError) Error() string { return e.Table + ": " + e.Err.Error() }
func (e *QueryError) Unwrap() error { return e.Err }

func main() {
	err := fmt.Errorf("load user 7: %w", &QueryError{"users", ErrNotFound})
	fmt.Println(err)
	fmt.Println(errors.Is(err, ErrNotFound))

	var qe *QueryError
	if errors.As(err, &qe) {
		fmt.Println(qe.Table)
	}
}`,
        note: 'It prints "load user 7: users: not found", then true, then users. The Unwrap method is what lets errors.Is look inside QueryError.',
      },
      trap: 'Deciding what to do from the text, as in `strings.Contains(err.Error(), "not found")`. Somebody improves the message and the check fails without a compile error.',
      checks: [
        {
          id: 'is-as-or-equals',
          question:
            'What is the difference between `err == ErrNotFound`, `errors.Is` and `errors.As`?',
          answer:
            '`==` compares only the outermost error, so it fails as soon as someone wraps it. `errors.Is` walks the chain looking for that value. `errors.As` walks the chain looking for a type and gives you that error, so that you can read its fields. Both rely on wrapping with `%w` or on an `Unwrap` method.',
          points: [
            '== sees only the outer error',
            'Is finds a value in the chain',
            'As finds a type and extracts it',
            'Needs %w or Unwrap',
          ],
        },
        {
          id: 'wrap-or-hide',
          question: 'When would you use `%v` instead of `%w` in `fmt.Errorf`?',
          answer:
            'When callers should not depend on the cause. With `%w` they can test for the inner error, so it becomes part of your contract. If your storage package wraps a driver’s error, changing the driver breaks them. Use `%v`, or translate it to an error of your own, at a package boundary.',
          points: [
            '%w exposes the cause to callers',
            'The inner error becomes part of the API',
            '%v keeps only the text',
            'Translate at boundaries',
          ],
        },
      ],
    },
    {
      id: 'defer-and-panic',
      title: 'Defer, panic and recover',
      level: 'core',
      gist: 'Deferred calls run in reverse order when the function returns, and only a deferred function can stop a panic.',
      body: [
        '`defer` schedules a call for when the surrounding **function** returns, by any path, including a panic. Put `defer f.Close()` right after the successful open, so that cleanup cannot be forgotten.',
        'The arguments are evaluated when the `defer` statement runs, not when the call happens. Several deferred calls run last in, first out. A deferred closure can also read and change **named results**, which is how a function can set its error during cleanup.',
        'Because it waits for the function, a `defer` in a loop collects one call per iteration. Opening ten thousand files that way keeps them all open to the end. Move the loop body into its own function.',
        'A **panic** unwinds the stack and runs deferred calls on the way. `recover` stops it, but only when called directly in a deferred function, and only in the same goroutine. A panic that no one recovers ends the whole program, whichever goroutine it started in. Use panics for bugs, and errors for what can go wrong in normal operation.',
      ],
      example: {
        title: 'Order, arguments and a named result',
        lang: 'go',
        code: `func f() (n int) {
	defer func() { n *= 2 }()
	for i := range 3 {
		defer fmt.Print(i, " ")
	}
	return 5
}

func main() {
	fmt.Println(f())
}`,
        note: 'It prints 2 1 0 10. Each Print kept the value i had at its defer. The closure was deferred first, so it runs last, after return has set n to 5.',
      },
      trap: 'Ignoring the error from `Close` on a file you wrote to. The operating system may report a failed write only then, so `defer f.Close()` can lose data without a sign. Return the error of `Close` when writing.',
      checks: [
        {
          id: 'defer-in-loop',
          question:
            'A function opens each of 50,000 files in a loop with `defer f.Close()` and fails with "too many open files". Why, and what do you change?',
          answer:
            'A deferred call runs when the function returns, not at the end of the iteration, so all files stay open until the loop is over. Move the body into a function that opens, defers and processes one file. Its return closes the file before the next one opens.',
          points: [
            'defer is tied to the function, not the block',
            'Descriptors accumulate',
            'Extract the loop body into a function',
          ],
        },
        {
          id: 'recover-other-goroutine',
          question:
            'Your HTTP middleware recovers panics, yet a panic in a handler still takes the server down. How can that be?',
          answer:
            'The handler probably started a goroutine and the panic happened there. `recover` works only in the goroutine that panics, so the middleware’s deferred function never sees it, and an unrecovered panic ends the process. Put a deferred recover in goroutines that run risky code, and report the failure as an error.',
          points: [
            'recover is per goroutine',
            'An unrecovered panic ends the whole program',
            'Defer a recover inside the new goroutine',
          ],
        },
      ],
    },
    {
      id: 'goroutines',
      title: 'Goroutines and the scheduler',
      level: 'core',
      gist: 'A goroutine is a function the Go runtime runs on a small set of OS threads, and it ends only when that function returns.',
      body: [
        'A goroutine starts with a stack of a few kilobytes that grows when needed. An operating system thread is much heavier. The Go scheduler spreads many goroutines over a few threads. When one waits for a channel, a lock or the network, its thread takes the next goroutine, so waiting costs almost nothing.',
        '`GOMAXPROCS` limits how many threads run Go code at the same time. It defaults to the number of CPUs. Since Go 1.25, on Linux it also respects the CPU limit of the container and follows changes to it. Older versions saw all CPUs of the host, ran too many threads for the quota and were throttled.',
        'Nothing waits for a goroutine by itself. When `main` returns, the program ends and the others are cut off. Use a `sync.WaitGroup`: `wg.Go(f)`, added in Go 1.25, starts and counts in one call. `errgroup.Group` also collects the first error and can cancel the others.',
        'Since Go 1.22 each iteration of a `for` loop has its **own** loop variable, so closures and goroutines started in a loop see different values. Before that they all shared one. The switch is the `go` line in `go.mod`: a module that says 1.21 keeps the old behavior even with a new compiler.',
      ],
      example: {
        title: 'Start, count and wait',
        lang: 'go',
        code: `results := make([]int, 3)
var wg sync.WaitGroup
for i := range results {
	wg.Go(func() {
		results[i] = i * i
	})
}
wg.Wait()
fmt.Println(results)`,
        note: 'It prints [0 1 4]. Each goroutine writes to its own element, so no lock is needed, and Wait makes the writes visible to the reader.',
      },
      trap: 'Starting one goroutine per item for input of unknown size. They are cheap, but what they use is not: 100,000 goroutines open 100,000 connections. Limit them with `errgroup`’s `SetLimit` or a fixed number of workers.',
      checks: [
        {
          id: 'loop-variable-version',
          question:
            'A loop runs `for i := 0; i < 3; i++ { go func() { fmt.Println(i) }() }`. What does it print, and why does the answer depend on `go.mod`?',
          answer:
            'With `go 1.22` or later in `go.mod` it prints 0, 1 and 2 in any order, because each iteration has its own `i`. With an older version line all goroutines share one variable and often print 3 three times. Either way `main` has to wait for them, or it may print nothing.',
          points: [
            'Per-iteration variables since Go 1.22',
            'Controlled by the go line in go.mod',
            'The order is not defined',
            'main must wait',
          ],
        },
        {
          id: 'gomaxprocs-in-container',
          question:
            'A Go service has a limit of 2 CPUs on a 64-core node and shows bursts of latency. What would you check?',
          answer:
            'The Go version and `GOMAXPROCS`. Before 1.25 the runtime saw 64 CPUs and ran up to 64 threads, used the quota early in each period and was then paused by the kernel. Since 1.25 the default follows the container’s limit on Linux. On older versions set `GOMAXPROCS` to match. Setting it by hand also turns off the automatic value.',
          points: [
            'Older versions ignore the cgroup CPU limit',
            'Too many threads use up the quota and get throttled',
            'Automatic since Go 1.25 on Linux',
            'A manual value disables the automatic one',
          ],
        },
      ],
    },
    {
      id: 'channels',
      title: 'Channels and select',
      level: 'core',
      gist: 'A channel passes a value and a guarantee that one thing happened before another, and `select` waits on several at once.',
      body: [
        'On an **unbuffered** channel the sender waits until a receiver takes the value, so both sides meet. A **buffered** channel lets the sender continue while there is room. A buffer absorbs a short burst. It does not help a consumer that is always slower, it only delays the moment the sender blocks.',
        'Closing a channel says that no more values will come. Receivers first get the values still in the buffer, then the zero value at once and forever, with `ok` false. `range` over a channel ends at that point. Only the **sender** should close, because sending on a closed channel panics.',
        'You do not have to close a channel to free it. Close it when receivers need to know that the data has ended. Closing is also a broadcast: everyone waiting to receive wakes up, which is how `ctx.Done()` works.',
        '`select` waits until one of its cases can proceed. If several can, it picks one at random. A `default` case makes it not wait at all. A `nil` channel blocks forever, so setting a channel variable to `nil` turns its case off.',
      ],
      example: {
        title: 'Switching off a finished input',
        lang: 'go',
        code: `func merge(a, b <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for a != nil || b != nil {
			select {
			case v, ok := <-a:
				if !ok {
					a = nil
					continue
				}
				out <- v
			case v, ok := <-b:
				if !ok {
					b = nil
					continue
				}
				out <- v
			}
		}
	}()
	return out
}`,
        note: 'Without a = nil, a closed channel would always be ready, and the loop would spin on zero values until the other input ended.',
      },
      table: {
        columns: ['Operation', 'nil channel', 'Open channel', 'Closed channel'],
        rows: [
          ['Send', 'Blocks forever', 'Waits for a receiver or space', 'Panics'],
          [
            'Receive',
            'Blocks forever',
            'Waits for a value',
            'Remaining values, then zero and false',
          ],
          ['Close', 'Panics', 'Works', 'Panics'],
        ],
      },
      trap: 'Making the buffer larger to cure a deadlock. The program works until the load fills the new buffer and then stops in production. Find out who should be receiving and why it is not.',
      checks: [
        {
          id: 'who-closes',
          question:
            'Several goroutines send on one channel, and one receives. Who closes it, and what goes wrong otherwise?',
          answer:
            'None of the senders, because another one may still send, and sending on a closed channel panics. Count them with a `WaitGroup` and let one extra goroutine call `wg.Wait()` and then `close`. If nobody closes it, a receiver that uses `range` waits forever.',
          points: [
            'Send on a closed channel panics',
            'Close once, after all senders finish',
            'WaitGroup plus a closing goroutine',
            'range needs the close to end',
          ],
        },
        {
          id: 'buffered-or-not',
          question: 'When do you give a channel a buffer, and how do you choose its size?',
          answer:
            'Start without one, since a handoff also tells the sender that the value was taken. Add a buffer for a known count, such as one slot per worker, or one slot for a result that nobody may collect. A buffer smooths bursts and cannot fix a consumer that is slower on average.',
          points: [
            'Unbuffered means both sides meet',
            'Size it from a known number',
            'It hides a slow consumer for a while',
          ],
        },
      ],
    },
    {
      id: 'context-and-leaks',
      title: 'Context, cancellation and goroutine leaks',
      level: 'production',
      gist: 'A context tells the code below it to stop, and that code has to listen, or its goroutine stays forever.',
      body: [
        'A `context.Context` carries a deadline and a cancellation signal down a call tree. It is the first parameter of every function that waits for something. Cancelling a parent cancels all contexts made from it, never the other way round.',
        'Cancelling stops nothing by itself. It closes the channel from `ctx.Done()`. Code has to check it, in a `select` or by handing the context to a call that supports it, such as `http.NewRequestWithContext` or `db.QueryContext`. Go has no way to stop a goroutine from outside.',
        '`WithTimeout` and `WithCancel` return a `cancel` function. Always call it, normally with `defer cancel()`. Without it the parent holds on to the child and its timer until the deadline passes or the parent itself is cancelled, which for a long-lived parent is a memory leak.',
        'A **goroutine leak** is a goroutine that waits for something that will never come. Its stack and everything it refers to stay in memory. Watch the number of goroutines, and use the goroutine profile from `net/http/pprof` to see where they wait. Go 1.27 adds a `goroutineleak` profile that lists goroutines blocked on something nothing else can reach.',
        'Use context values only for data that belongs to the request and crosses API boundaries, such as a trace ID. A value hidden in a context is a parameter the compiler cannot check.',
      ],
      example: {
        title: 'One slot of buffer prevents the leak',
        lang: 'go',
        code: `func fetch(ctx context.Context, url string) (string, error) {
	ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()

	result := make(chan string, 1)
	go func() { result <- slowCall(url) }()

	select {
	case r := <-result:
		return r, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}`,
        note: 'After a timeout nobody receives. Without the buffer, the send would block forever and the goroutine would leak on every timeout. slowCall still runs to its end, so it should take ctx too.',
      },
      trap: 'Using the request’s context for work that should continue after the response, such as writing an audit record. It is cancelled when the handler returns, and the write fails. Use `context.WithoutCancel(ctx)` with a new timeout.',
      checks: [
        {
          id: 'cancel-does-not-kill',
          question:
            'You cancel a context, and a goroutine that received it keeps running for a minute. Why?',
          answer:
            'Cancelling only closes the `Done` channel and sets `ctx.Err()`. The goroutine has to look at it. It is probably in a long calculation or in a call that takes no context. Check `ctx.Err()` in loops, `select` on `ctx.Done()` when waiting, and pass the context to every blocking call.',
          points: [
            'Cancellation is a signal, not a kill',
            'The goroutine must check Done or Err',
            'Pass ctx to blocking calls',
          ],
        },
        {
          id: 'find-goroutine-leak',
          question:
            'The goroutine count of a service climbs steadily. How do you find the leak, and what is the usual cause?',
          answer:
            'Take the goroutine profile from pprof twice and see which stack keeps growing. It names the line where they wait. The usual cause is a send or receive whose other side returned early, often after a timeout. Give each goroutine a way out: a `ctx.Done()` case or a buffer for its one result. Go 1.27 also has a `goroutineleak` profile.',
          points: [
            'Compare goroutine profiles over time',
            'The stack shows the blocked line',
            'Typically a channel whose partner left',
            'Every goroutine needs an exit',
          ],
        },
      ],
    },
    {
      id: 'sync-and-races',
      title: 'Locks, atomics and data races',
      level: 'production',
      gist: 'When two goroutines touch the same memory and one writes, they need synchronization, or the program has no defined order.',
      body: [
        'A **data race** is a write that happens at the same time as another read or write of the same memory, without synchronization. It is always a bug. The compiler and the CPU may reorder plain reads and writes, so another goroutine can see changes late, in another order or never. A race on a multiword value such as an interface or a slice can corrupt memory.',
        'Synchronization creates order. Unlocking a mutex comes before the next lock. A send comes before the matching receive completes. `wg.Wait` returns after every counted goroutine is done. Everything written before the first event is visible after the second.',
        'A `sync.Mutex` protects data, so keep it next to the fields it guards and say so in a comment. Hold it briefly and never during a network call. Do not copy a struct that contains one, because the copy has its own lock. `go vet` reports such copies.',
        '`sync.RWMutex` lets readers run together. It helps when reads are frequent and hold the lock for a while. For short sections a plain mutex is often as fast. `sync/atomic` suits one independent value such as a counter or a flag. Two related values need a lock.',
        'The **race detector**, `go test -race`, watches the memory accesses that happen while the program runs. What it reports is real. It cannot see a race on a path that did not run, so use it on tests that exercise concurrency.',
      ],
      example: {
        title: 'A lock beside the data it guards',
        lang: 'go',
        code: `type Hits struct {
	mu     sync.Mutex
	byPath map[string]int // guarded by mu
}

func (h *Hits) Add(path string) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.byPath == nil {
		h.byPath = make(map[string]int)
	}
	h.byPath[path]++
}

func (h *Hits) Snapshot() map[string]int {
	h.mu.Lock()
	defer h.mu.Unlock()
	return maps.Clone(h.byPath)
}`,
        note: 'Snapshot returns a copy. Returning h.byPath would hand out the shared map, and the caller would read it without the lock.',
      },
      trap: 'Locking the writers and leaving the readers unlocked because "reading is safe". A read during a write is a race too, and for a map it can stop the program.',
      checks: [
        {
          id: 'done-flag-loop',
          question:
            'One goroutine sets `done = true`, and another loops on `for !done {}`. What can go wrong?',
          answer:
            'It is a data race. Without synchronization nothing guarantees that the loop ever sees the write, so it may run forever, and even if it ends, other writes made before `done` may not be visible yet. Use a channel that is closed, a context, or an `atomic.Bool`.',
          points: [
            'No synchronization means no visibility guarantee',
            'The loop may never end',
            'Other writes may not be visible either',
            'Close a channel or use an atomic',
          ],
        },
        {
          id: 'race-detector-limits',
          question:
            'The test suite passes with `-race`. Does that prove the code has no data races?',
          answer:
            'No. The detector reports races between accesses that actually happened in that run. A path without a test, or one where only one goroutine ran, shows nothing. Write tests that run the operations at the same time, and run a race-enabled build under realistic load. It uses more CPU and memory, so not everywhere.',
          points: [
            'It is dynamic and sees only executed code',
            'Reports are real, silence is no proof',
            'Add concurrent tests',
            'It has a run-time cost',
          ],
        },
      ],
    },
    {
      id: 'testing',
      title: 'Tests and benchmarks',
      level: 'production',
      gist: 'The standard library covers table tests, parallel tests, fake time, fuzzing and benchmarks, so most projects need little else.',
      body: [
        'The common form is a **table test**: a slice of cases and one loop that calls `t.Run` for each. Every case gets a name, fails on its own and can be run alone with `-run`. Mark helpers with `t.Helper()` so that failures point to the caller, and register cleanup with `t.Cleanup`.',
        'Interfaces declared by the consumer make fakes easy: write a small struct with the methods the code calls. For HTTP, `httptest.NewServer` starts a real local server.',
        'Code that waits is hard to test with a real clock. `testing/synctest`, stable since Go 1.25, runs a test in a bubble with a **fake clock**. Time moves forward when every goroutine in the bubble is blocked, so a sleep of an hour takes no real time and the result is the same on each run.',
        'A **benchmark** runs the code until the timing is stable. Since Go 1.24, write `for b.Loop() { ... }`. It keeps the compiler from removing a call whose result is unused, which the older loop over `b.N` did not. Run with `-benchmem` to see allocations, repeat with `-count`, and compare the runs with `benchstat`.',
      ],
      example: {
        title: 'Half an hour, instantly',
        lang: 'go',
        code: `func TestCacheExpires(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		cache := NewCache(30 * time.Minute)
		cache.Set("k", "v")

		time.Sleep(29 * time.Minute)
		if _, ok := cache.Get("k"); !ok {
			t.Error("expired too early")
		}

		time.Sleep(2 * time.Minute)
		if _, ok := cache.Get("k"); ok {
			t.Error("should have expired")
		}
	})
}`,
        note: 'The cache uses the ordinary time package. Inside the bubble time.Now and time.Sleep use the fake clock, so the production code needs no clock interface.',
      },
      trap: 'Waiting for a goroutine in a test with `time.Sleep(100 * time.Millisecond)`. It slows every run and still fails on a busy CI machine. Wait for a signal, or use `synctest.Wait`.',
      checks: [
        {
          id: 'test-retry-timing',
          question:
            'How do you test a retry that waits up to ten minutes without a slow or flaky test?',
          answer:
            'Run it in `testing/synctest`. Its clock is fake and jumps forward when all goroutines in the bubble are blocked, so the waits take no real time and always happen in the same order. Before Go 1.25 you had to pass in a clock or a sleep function and replace it in the test.',
          points: [
            'synctest gives a fake clock',
            'Time advances when everything is blocked',
            'Deterministic and fast',
            'Otherwise inject a clock',
          ],
        },
        {
          id: 'suspicious-benchmark',
          question:
            'A benchmark reports 0.3 nanoseconds for a function that parses a string. What happened, and how do you get a number you can trust?',
          answer:
            'The compiler saw that the result is unused and removed the call, so you measured an empty loop. Use `b.Loop()`, which keeps arguments and results alive. Then run it several times with `-count` and compare with `benchstat`, because a single run on a busy laptop is mostly noise.',
          points: [
            'Dead code elimination removed the work',
            'b.Loop prevents it',
            'Repeat and compare statistically',
          ],
        },
      ],
    },
    {
      id: 'generics',
      title: 'Generics',
      level: 'production',
      gist: 'A type parameter lets one function work on many types while the compiler still checks each use.',
      body: [
        '`func Keys[K comparable, V any](m map[K]V) []K` works for every map. The names in square brackets are **type parameters**, and `comparable` and `any` are **constraints**. A constraint says which types are allowed and therefore what the body may do. `any` allows almost nothing. `comparable` allows `==`. `cmp.Ordered` allows `<`.',
        'A constraint can list types: `~int | ~float64`. The tilde includes types whose underlying type is `int`, such as `type UserID int`. Without it those are rejected.',
        'Use generics when the **logic is the same for every type**: containers, and helpers for slices, maps and channels. Use an interface when each type **behaves differently**. If a type parameter is used only to call a method on it, an ordinary interface parameter is simpler.',
        'Since Go 1.27 a method may declare its own type parameters. Interface methods may not, and a generic method cannot satisfy an interface. In earlier versions only functions and types could have them. Check the standard `slices` and `maps` packages before you write a helper.',
      ],
      example: {
        title: 'Why the tilde matters',
        lang: 'go',
        code: `type Cents int

func Sum[T ~int | ~float64](items []T) T {
	var total T
	for _, v := range items {
		total += v
	}
	return total
}

func main() {
	total := Sum([]Cents{250, 199})
	fmt.Printf("%T %d\\n", total, total)
}`,
        note: 'It prints main.Cents 449. The result keeps the caller’s type. With int instead of ~int in the constraint, this call would not compile.',
      },
      trap: 'Replacing interfaces with type parameters to make code faster. Go does not promise a separate compiled version for every type, so the gain may not exist. Measure before you make a signature harder to read.',
      checks: [
        {
          id: 'generic-or-interface',
          question: 'How do you choose between a type parameter and an interface parameter?',
          answer:
            'If the same code works for every type and callers care about getting their type back, as with `slices.Max`, use a type parameter. If each type does something different behind the same method, as with `io.Reader`, use an interface. A type parameter that is only used to call its methods is a sign that an interface is enough.',
          points: [
            'Same logic for all types: generics',
            'Different behavior per type: interface',
            'Type parameters keep the concrete type',
          ],
        },
      ],
    },
    {
      id: 'memory-and-gc',
      title: 'Allocation and the garbage collector',
      level: 'staff',
      gist: 'The compiler keeps what it can on the stack, and the collector’s cost depends on how fast you allocate and how much stays alive.',
      body: [
        '**Escape analysis** decides where a value lives. If the compiler can prove that it is not used after the function returns, it goes on the stack and is free to clean up. Otherwise it escapes to the heap. Returning a pointer, storing a value in a longer-lived object, or converting it to an interface often causes that. `go build -gcflags=-m` prints the decisions.',
        'The collector marks reachable objects and frees the rest, mostly **while your code runs**. The program is stopped only for short moments between phases. You pay in CPU time during marking, and goroutines that allocate quickly are made to help. It does not move objects.',
        '`GOGC` sets how much new memory may be allocated before the next cycle. At the default of 100, the heap grows to about twice the live data. Doubling the value roughly halves the CPU cost and doubles that extra memory.',
        '`GOMEMLIMIT` is a soft limit on all memory the runtime manages. Near the limit the collector runs more often. In a container, set it 5 to 10 percent below the container’s limit. If the live data itself comes close to the limit, the collector runs constantly, up to about half of the CPU, and memory can still pass the limit.',
        'To reduce the cost, allocate less: preallocate slices, reuse buffers, avoid a pointer per element. A slice or a substring keeps its **whole** backing array alive, so copy the small part you need from a large buffer. The `alloc_space` view of a heap profile shows where allocation happens, and `inuse_space` shows what is being kept.',
      ],
      example: {
        title: 'Keep 64 bytes, not the whole file',
        lang: 'go',
        code: `func header(path string) ([]byte, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	return bytes.Clone(data[:min(64, len(data))]), nil
}`,
        note: 'Without Clone, the returned slice points into the full file contents. A cache of a thousand headers would then keep a thousand files in memory.',
      },
      trap: 'Adding `sync.Pool` before looking at a profile. A pool helps only for large buffers that are used often and are easy to reset. Used elsewhere it brings bugs in which old data from one request appears in another.',
      checks: [
        {
          id: 'oom-with-small-heap',
          question:
            'A Go container with a 1 GiB limit is killed for memory, although live data is only 600 MiB. Explain it and fix it.',
          answer:
            'With `GOGC=100` the collector lets the heap grow to about twice the live data, so roughly 1.2 GiB before the next cycle. Set `GOMEMLIMIT` to about 950 MiB, so that it collects earlier as it gets close. If that costs too much CPU, reduce live data and allocation, or raise the limit.',
          points: [
            'The heap target is about twice the live heap',
            'GOMEMLIMIT makes the GC react to the limit',
            'Leave headroom below the container limit',
            'Too little headroom means constant collection',
          ],
        },
        {
          id: 'pointer-to-local',
          question: 'Is it safe to return a pointer to a local variable in Go? What does it cost?',
          answer:
            'It is safe. Escape analysis sees that the value outlives the function and allocates it on the heap. The cost is that allocation and later work for the garbage collector. Returning a small struct by value usually stays on the stack. Check with `-gcflags=-m`, and only where a profile shows a problem.',
          points: [
            'The compiler moves it to the heap',
            'Heap values cost allocation and GC work',
            'Small values are cheap to return by copy',
          ],
        },
        {
          id: 'subslice-retention',
          question:
            'A service caches a 100-byte token cut from each 5 MB message, and memory explodes. Why?',
          answer:
            'A slice of a slice shares the backing array, and the collector keeps the whole array while anything points into it. So every cached token holds a full message. Copy the token with `bytes.Clone`, or `strings.Clone` for a string, before you store it. In a heap profile the memory is attributed to the code that read the message.',
          points: [
            'Subslices share the backing array',
            'The entire array stays reachable',
            'Clone the small part',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Know how every goroutine ends before you start it',
      detail:
        'In review, ask one question about each `go` statement: what makes this return? If the answer needs more than one sentence, the leak is already there. Letting the caller decide whether to run something concurrently removes many of these questions.',
    },
    {
      title: 'Interfaces are found, not designed',
      detail:
        'Teams that come from Java often begin with an interface per service. In Go it works better to write the concrete type, wait until a second user or a test needs something smaller, and declare that small interface where it is used.',
    },
    {
      title: 'The profile usually blames allocation, not the algorithm',
      detail:
        'When a Go service burns CPU, much of the profile is often `mallocgc` and the collector. Fixing two or three hot spots, typically JSON handling, string building or slices that grow in a loop, tends to do more than changing `GOGC`.',
    },
  ],
};
