import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'javascript',
  reviewed: '2026-12',
  scope: 'ECMAScript 2025, current browsers and Node.js 24',
  model:
    'JavaScript runs one piece of code at a time on a thread, and each piece finishes before the next one starts. Functions keep a link to the variables around them, objects are shared by reference, and a property an object lacks is looked up on its prototype. Most interview questions test one of those facts: what runs next, which variable or object a name points to, and what is still holding on to a value.',
  concepts: [
    {
      id: 'event-loop',
      title: 'The event loop',
      level: 'core',
      gist: 'A task runs to completion, then every waiting microtask runs, and only then can the browser paint or start another task.',
      body: [
        'The engine takes one **task** at a time: a script, a click handler, a timer callback. While it runs, nothing else on that thread can happen. No other handler starts, and the screen does not update.',
        'When the call stack is empty, the engine drains the **microtask** queue. Promise callbacks, `queueMicrotask` callbacks and the code after an `await` are microtasks. A microtask added while the queue drains also runs before the loop moves on. Only when the queue is empty can the browser paint a frame or take the next task.',
        '`setTimeout(fn, 0)` means "in a later task". It never runs ahead of a waiting microtask. An `async` function runs like any other function up to its first `await`, and what follows that `await` becomes a microtask.',
      ],
      example: {
        title: 'Read the order',
        lang: 'js',
        code: `console.log('1 sync');
setTimeout(() => console.log('2 task'), 0);

Promise.resolve()
  .then(() => console.log('3 microtask'))
  .then(() => console.log('4 chained'));

(async () => {
  console.log('5 async body');
  await null;
  console.log('6 after await');
})();

console.log('7 sync end');`,
        note: 'It logs 1, 5, 7, 3, 6, 4, 2. The async body starts at once. Line 4 comes after line 6 because the second then is queued only when the first one has run.',
      },
      trap: 'Thinking that `await` moves work off the thread. It only cuts a function in two. A loop that runs for two seconds blocks clicks and painting for two seconds, inside an `async` function or not.',
      checks: [
        {
          id: 'async-body-order',
          question:
            'What does this log, and why? `async function f() { console.log("a"); await null; console.log("b"); } f(); console.log("c");`',
          answer:
            'It logs a, c, b. Calling an `async` function runs its body synchronously until the first `await`, so a comes first. The rest of the function is queued as a microtask, so the caller continues and logs c. The microtask runs when the call stack is empty, and logs b.',
          points: [
            'The body is synchronous up to the first await',
            'The remainder is a microtask',
            'Microtasks wait for the call stack to empty',
          ],
        },
        {
          id: 'microtask-starvation',
          question:
            'A function that reschedules itself with `Promise.resolve().then(loop)` freezes the page, but with `setTimeout(loop)` it does not. Why?',
          answer:
            'The engine empties the microtask queue completely before it paints or handles input. A microtask that always adds another keeps that queue from ever being empty. A timer callback is a new task each time, so the browser gets a chance to paint and to handle clicks between two runs.',
          points: [
            'The microtask queue is drained fully',
            'New microtasks join the same drain',
            'Painting and input wait until it is empty',
            'Tasks leave gaps between them',
          ],
        },
      ],
    },
    {
      id: 'scope-and-hoisting',
      title: 'Scope, hoisting and the temporal dead zone',
      level: 'core',
      gist: 'Every declaration exists from the start of its scope, and the kind of declaration decides what you find there before its line runs.',
      body: [
        'Before the engine runs a function or a block, it creates the variables declared in it. This is **hoisting**. No code moves. The name simply exists earlier than the line that declares it.',
        'A function declaration is created together with its body, so you can call it above its line. A `var` starts as `undefined` and belongs to the whole function, whatever block it is written in. `let`, `const` and `class` exist but have no value yet, and touching them before their line throws a `ReferenceError`. That stretch of code is the **temporal dead zone**.',
        '`let` in a `for` header creates a new variable for each pass of the loop, so callbacks made in the loop each keep their own. `var` creates one variable that they all share.',
        '`const` fixes the name, not the value. You cannot point it at something else, but you can still change the object it points to.',
      ],
      example: {
        title: 'One variable or three',
        lang: 'js',
        code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var', i));
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let', j));
}`,
        note: 'It logs "var 3" three times, then "let 0", "let 1", "let 2". The timers run after both loops end, and by then the single i is 3.',
      },
      table: {
        columns: ['Declaration', 'Scope', 'Used before its line'],
        rows: [
          ['`var`', 'Function', '`undefined`'],
          ['`let` and `const`', 'Block', 'Throws `ReferenceError`'],
          ['`class`', 'Block', 'Throws `ReferenceError`'],
          ['`function`', 'Function, or block in strict mode', 'Works, including the call'],
        ],
      },
      trap: 'Saying that `let` is not hoisted. If that were true, a read above an inner `let x` would find the outer `x`. It throws instead, because the inner `x` already exists and has no value.',
      checks: [
        {
          id: 'var-in-loop',
          question:
            'Three timers created in a `for (var i = 0; i < 3; i++)` loop all log 3. Why, and how do you fix it?',
          answer:
            '`var` creates one `i` for the whole function. The callbacks run after the loop, and they all read that one variable, which is now 3. Use `let`, which creates a new variable for each pass. Before `let`, people passed `i` to a function, because each call has its own parameters.',
          points: [
            'One shared variable with var',
            'Callbacks run after the loop has ended',
            'let creates a variable per iteration',
            'A function call per iteration also works',
          ],
        },
        {
          id: 'tdz-shadowing',
          question: 'What happens here? `let x = 1; { console.log(x); let x = 2; }`',
          answer:
            'It throws a `ReferenceError`. The block has its own `x`, which exists from the start of the block and hides the outer one. It has no value until the `let` line runs, so reading it above that line is an error. That stretch is the temporal dead zone.',
          points: [
            'The inner declaration covers the whole block',
            'It shadows the outer variable',
            'Reading it before its line throws',
          ],
        },
      ],
    },
    {
      id: 'closures',
      title: 'Closures',
      level: 'core',
      gist: 'A function keeps a live link to the variables around the place where it was created, for as long as the function exists.',
      body: [
        'A function remembers the scope it was **created** in, not the one it is called from. The function together with those variables is a **closure**. It works even after the outer function has returned.',
        'The link goes to the variable, not to a copy of its value. Two functions created in the same call share the same variables and see each other’s changes. Calling the outer function again creates a new, separate set.',
        'This gives you private state, functions that are set up in advance, and helpers such as `once` and `debounce` that have to remember something between calls. Any callback that uses an outer variable is a closure.',
        'The cost is lifetime. While the function can still be reached, for example from an event listener, the variables it uses cannot be freed.',
      ],
      example: {
        title: 'A copy and a live link',
        lang: 'js',
        code: `function makeCounter() {
  let count = 0;
  return {
    count,
    increment: () => ++count,
    read: () => count,
  };
}

const counter = makeCounter();
counter.increment();
counter.increment();
console.log(counter.count, counter.read());`,
        note: 'It logs 0 2. The count property was copied from the variable when the object was built. The two functions share the variable itself.',
      },
      trap: 'Expecting a closure to freeze a value. If a callback needs the value as it is now, store it in a `const` when you create the callback.',
      checks: [
        {
          id: 'counter-stays-zero',
          question:
            '`makeCounter()` returns `{ count, increment }`, and `increment` adds one to the local `count`. After two calls `counter.count` is still 0. Why?',
          answer:
            'Building the object copied the number 0 into a property. `increment` changes the local variable, which it reaches through its closure, and the property has no connection to it. Return a function or a getter that reads the variable, such as `get count() { return count; }`.',
          points: [
            'The property holds a copied primitive',
            'The closure refers to the variable',
            'Expose a function or a getter',
          ],
        },
        {
          id: 'write-once',
          question:
            'Describe how you would write `once(fn)`, which lets a function run only one time. Where is the closure?',
          answer:
            'The outer function declares `called` and `result` and returns a wrapper. The first call sets the flag, runs `fn` with the same `this` and arguments, and stores the result. Later calls return the stored result. The wrapper closes over both variables, so they last between calls and nobody else can change them.',
          points: [
            'State lives in the outer call',
            'The returned wrapper closes over it',
            'Pass on this and the arguments',
            'Return the first result on later calls',
          ],
        },
      ],
    },
    {
      id: 'this-binding',
      title: 'How `this` is decided',
      level: 'core',
      gist: 'In an ordinary function `this` is set by how the call is written, and an arrow function uses the `this` of the code around it.',
      body: [
        'Look at the call, not at the definition. `user.save()` sets `this` to `user`. A plain `save()` sets it to `undefined` in strict mode, which every module and class uses, and to the global object in older sloppy code. `new Save()` sets it to the new object. `call`, `apply` and `bind` set it by hand.',
        'So a method loses its object when you pass it around. `button.addEventListener("click", user.save)` hands over only the function, and whoever calls it later decides what `this` is.',
        'An **arrow function** has no `this` of its own. It looks it up in the surrounding scope like any other variable, and `call` or `bind` cannot change it. That suits a callback written inside a method. It does not suit a method in an object literal, because the literal is not a scope.',
        'To keep the object, wrap the call, `() => user.save()`, or bind it once. A class field that holds an arrow function also works, but it creates one function per instance instead of one on the prototype.',
      ],
      example: {
        title: 'Same function, different call',
        lang: 'js',
        code: `const user = {
  name: 'Ada',
  regular() {
    return this?.name;
  },
  delayed() {
    return [1].map(() => this.name)[0];
  },
};
const { regular } = user;

console.log(user.regular(), regular(), user.delayed());`,
        note: 'In a module it logs Ada undefined Ada. The destructured call has no object in front of it. The arrow inside delayed uses the this of the method around it.',
      },
      trap: 'Taking a method out of its object by destructuring or by passing it as a callback, then blaming the class. The call site changed, so `this` changed.',
      checks: [
        {
          id: 'lost-this',
          question:
            '`const { save } = user; save();` throws because `this` is undefined. What happened, and how do you fix it?',
          answer:
            '`this` comes from the call, not from where the function was written. `save()` has no object before the dot, so in strict mode `this` is `undefined`. Call it as `user.save()`, wrap it in an arrow function, or bind it with `user.save.bind(user)`.',
          points: [
            'this is set at the call site',
            'Destructuring keeps only the function',
            'Wrap the call or bind it',
          ],
        },
        {
          id: 'arrow-as-method',
          question:
            'Why is an arrow function good for a callback inside a method but bad as a method of an object literal?',
          answer:
            'An arrow function takes `this` from the scope it is written in. Inside a method that scope is the method, so the callback sees the right object. In an object literal the scope is whatever surrounds the literal, usually the module, so `this` is not the object. `bind` cannot repair it.',
          points: [
            'Arrow functions have no this of their own',
            'They use the surrounding scope',
            'An object literal does not create a scope',
            'call and bind have no effect on it',
          ],
        },
      ],
    },
    {
      id: 'prototypes-and-classes',
      title: 'Prototypes and classes',
      level: 'core',
      gist: 'An object that lacks a property asks its prototype, and `class` is the usual way to set up that chain.',
      body: [
        'Every object has a hidden link to another object or to `null`. That other object is its **prototype**. When you read a property the object does not have, the engine follows the link, then the next one, until it finds the property or reaches `null`. Assigning a value normally does not follow the chain: it sets the property on the object itself.',
        'With `class`, methods are stored once on `Dog.prototype`, and every instance links to it. `extends` links `Dog.prototype` to `Animal.prototype`. `new Dog()` creates an object with that link and runs the constructor with `this` set to it.',
        'Two similar names cause confusion. `Dog.prototype` is an ordinary property of the function `Dog`: the object its instances will link to. The link of an existing object is read with `Object.getPrototypeOf(rex)`.',
        'Classes also add rules that plain functions lack. They cannot be called without `new`, their code is always strict, and `#name` fields are private and checked by the language. Fields belong to each instance; methods do not.',
      ],
      example: {
        title: 'Where a method lives',
        lang: 'js',
        code: `class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return \`\${this.name} makes a sound\`;
  }
}
class Dog extends Animal {
  speak() {
    return \`\${super.speak()}: woof\`;
  }
}

const rex = new Dog('Rex');
console.log(rex.speak());
console.log(Object.hasOwn(rex, 'name'), Object.hasOwn(rex, 'speak'));
console.log(typeof Dog);`,
        note: 'It logs "Rex makes a sound: woof", then true false, then function. The name belongs to the instance, speak is found on Dog.prototype, and a class is a function.',
      },
      trap: 'Putting an array or object on a prototype, as in `Cart.prototype.items = []`. Reading it finds the same array for every cart, so one customer’s items show up in all of them. Create it in the constructor or as a field.',
      checks: [
        {
          id: 'property-lookup',
          question:
            'What happens step by step when you read `rex.speak` and `rex` has no such property of its own?',
          answer:
            'The engine checks `rex`, then its prototype, `Dog.prototype`, then `Animal.prototype`, then `Object.prototype`. It returns the first match, or `undefined` when the chain ends at `null`. If the value is called as `rex.speak()`, `this` is still `rex`, wherever the function was found.',
          points: [
            'Own properties first',
            'Then up the prototype chain',
            'undefined when the chain ends',
            'this is the object before the dot',
          ],
        },
        {
          id: 'class-is-sugar',
          question: 'Is `class` only nicer syntax for prototypes?',
          answer:
            'Underneath it is the same mechanism: a class is a function, and its methods sit on its `prototype`. But it adds behavior. It throws when called without `new`, its body is strict, methods do not show up in `for...in`, it can extend built-ins such as `Error`, and `#private` fields are enforced.',
          points: [
            'Methods still live on the prototype',
            'new is required',
            'Private fields are enforced by the language',
            'Strict mode and non-enumerable methods',
          ],
        },
      ],
    },
    {
      id: 'equality-and-coercion',
      title: 'Equality and type conversion',
      level: 'core',
      gist: '`===` compares without converting, `==` converts first by fixed rules, and an `if` uses a third set of rules.',
      body: [
        '`===` is true when both sides have the same type and value. Two objects are equal only if they are the same object. `NaN` is not equal to anything, itself included, so test for it with `Number.isNaN`.',
        '`==` converts when the types differ. `null` and `undefined` equal each other and nothing else. Numbers, strings and booleans are compared as numbers. An object is first turned into a primitive. So `[] == false` is true: the array becomes an empty string, and both sides become 0.',
        'An `if` does not compare at all. It converts to a boolean, and the falsy values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`. Every object is truthy, including an empty array.',
        '`||` returns the right side when the left is falsy. `??` does so only for `null` and `undefined`, which is what you want for a default when 0 or an empty string is a real value.',
      ],
      table: {
        columns: ['Compared', '`===`', '`==`', '`Object.is`'],
        rows: [
          ['`"1"` and `1`', 'false', 'true', 'false'],
          ['`null` and `undefined`', 'false', 'true', 'false'],
          ['`NaN` and `NaN`', 'false', 'false', 'true'],
          ['`0` and `-0`', 'true', 'true', 'false'],
          ['`{}` and `{}`', 'false', 'false', 'false'],
        ],
      },
      trap: 'Writing `const volume = settings.volume || 50`. A volume of 0 is falsy, so a user who mutes the sound gets 50. Use `??`.',
      checks: [
        {
          id: 'empty-array-truthy',
          question: '`if ([])` runs its block, yet `[] == false` is true. How can both be right?',
          answer:
            'They use different rules. `if` converts to a boolean, and every object is truthy. `==` never asks whether something is truthy. It converts both sides until they can be compared: the empty array becomes an empty string and then 0, and `false` becomes 0, so they are equal.',
          points: [
            'if uses boolean conversion, where objects are truthy',
            '== converts to primitives, then to numbers',
            '[] becomes "" and then 0',
          ],
        },
        {
          id: 'nullish-default',
          question:
            'When do `||` and `??` give different results, and which one do you use for a default value?',
          answer:
            'They differ when the left side is falsy but not missing: 0, an empty string, `false` or `NaN`. `||` replaces those and `??` keeps them, because it reacts only to `null` and `undefined`. For defaults I use `??`, unless an empty value should count as missing too.',
          points: [
            '|| reacts to any falsy value',
            '?? reacts only to null and undefined',
            '0 and "" are the usual casualties',
          ],
        },
      ],
    },
    {
      id: 'values-and-copies',
      title: 'References, copies and mutation',
      level: 'core',
      gist: 'Assigning an object copies the reference, so two names share one object until somebody makes a real copy.',
      body: [
        'A variable holds either a primitive or a reference to an object. Assigning it or passing it to a function copies whatever it holds. With an object, both sides now point at the same thing. A change made through one is visible through the other. Pointing one of them at a new object is not.',
        'Spread, `Object.assign` and `slice` copy **one level**, and nested objects stay shared. `structuredClone` copies all levels and keeps dates, maps and cycles, but it throws on functions and returns class instances as plain objects. A round trip through JSON turns dates into strings and drops functions and `undefined`.',
        'Some array methods change the array: `push`, `splice`, `sort`, `reverse`. Others return a new one: `map`, `filter`, `slice`. `toSorted`, `toReversed`, `toSpliced` and `with` are the versions of the first group that copy.',
        'Code that never mutates can detect a change by comparing references, which is what React and Redux rely on. You copy only the objects on the path that changed and share the rest.',
      ],
      example: {
        title: 'Three kinds of copy',
        lang: 'js',
        code: `const original = { tags: ['a'], created: new Date(0) };

const shallow = { ...original };
const viaJson = JSON.parse(JSON.stringify(original));
const deep = structuredClone(original);

original.tags.push('b');

console.log(shallow.tags.length, viaJson.tags.length, deep.tags.length);
console.log(typeof viaJson.created, deep.created instanceof Date);`,
        note: 'It logs 2 1 1, then string true. The spread copy still shares the tags array. The JSON copy does not, but its date is now a string.',
      },
      trap: 'Calling `items.sort()` on an array you were given. It sorts in place, so the caller’s array changes too. Without a compare function it also sorts as text, and `[10, 9, 1]` becomes `[1, 10, 9]`.',
      checks: [
        {
          id: 'pass-by-value',
          question:
            'Does JavaScript pass objects by reference or by value? Explain it with a function that changes its parameter.',
          answer:
            'It always passes by value, and for an object the value is a reference. Inside the function, `user.name = "Bo"` changes the object that the caller also sees. `user = { name: "Bo" }` only points the local parameter at a new object, so the caller notices nothing.',
          points: [
            'The reference itself is copied',
            'Mutation is visible to the caller',
            'Reassignment is local',
          ],
        },
        {
          id: 'copy-methods',
          question:
            'Compare spread, a JSON round trip and `structuredClone` for copying an object. What does each one lose?',
          answer:
            'Spread copies one level, so nested objects are still shared. JSON copies deeply but turns dates into strings, drops functions and `undefined`, and fails on cycles. `structuredClone` copies deeply and keeps dates, maps and cycles, but it throws on functions and loses the class of an instance.',
          points: [
            'Spread is shallow',
            'JSON damages dates and drops functions and undefined',
            'structuredClone throws on functions',
            'structuredClone returns plain objects for class instances',
          ],
        },
      ],
    },
    {
      id: 'promises-and-async',
      title: 'Promises, `async` and errors',
      level: 'core',
      gist: 'A promise is a result that arrives once, and an error travels along the chain until something awaits or catches it.',
      body: [
        'A promise settles one time, as fulfilled or rejected, and then never changes. `then` returns a **new** promise that settles with whatever your callback returns. That is what makes chains work, and why a forgotten `return` passes `undefined` to the next step before the work is done.',
        '`async` and `await` are the same mechanism with different syntax. An `async` function always returns a promise. `await` pauses that function only, and a rejection is thrown at the `await`, so `try` and `catch` work as usual.',
        '`try` catches only what fails while the code is inside it. `return save()` gives the promise to the caller and leaves the `try` before it rejects. `return await save()` waits inside, so the `catch` runs.',
        'If nothing handles a rejection, the browser reports an `unhandledrejection` event, and Node.js ends the process by default. Every promise needs an owner that awaits it, returns it or attaches a `catch`.',
      ],
      example: {
        title: 'One word decides who catches',
        lang: 'js',
        code: `async function save() {
  throw new Error('disk full');
}
async function withoutAwait() {
  try {
    return save();
  } catch {
    return 'handled';
  }
}
async function withAwait() {
  try {
    return await save();
  } catch {
    return 'handled';
  }
}

console.log(await withAwait());
await withoutAwait().catch((err) => console.log('escaped:', err.message));`,
        note: 'It logs "handled", then "escaped: disk full". Without await the function has already left the try block when the promise rejects.',
      },
      trap: 'Passing an `async` callback to `forEach`. It ignores the promises that come back, so the code after the loop runs first and any error is unhandled. Use `for...of` with `await`, or `Promise.all(items.map(fn))`.',
      checks: [
        {
          id: 'return-await',
          question:
            'Inside `try`, what is the difference between `return save()` and `return await save()`?',
          answer:
            'With `return save()` the function hands the promise to its caller and leaves the `try`, so a later rejection skips this `catch` and any `finally` runs too early. With `return await save()` it waits inside the block, so the `catch` sees the error. Outside a `try` the two behave almost the same.',
          points: [
            'try covers only what is awaited inside it',
            'Without await the caller gets the rejection',
            'finally would also run before the work is done',
          ],
        },
        {
          id: 'foreach-async',
          question:
            '`users.forEach(async (u) => { await sendEmail(u); }); console.log("done")` prints "done" before any email is sent. Why, and what do you write instead?',
          answer:
            '`forEach` calls the function and ignores what it returns, so nobody waits for the promises, and a failure becomes an unhandled rejection. To send one at a time, use `for...of` with `await`. To send them together, use `await Promise.all(users.map(sendEmail))`, with a limit if the list is long.',
          points: [
            'forEach ignores returned promises',
            'Errors are unhandled too',
            'for...of with await runs in sequence',
            'Promise.all with map runs together',
          ],
        },
      ],
    },
    {
      id: 'concurrency-and-cancellation',
      title: 'Concurrency, races and cancellation',
      level: 'production',
      gist: 'Starting work and waiting for it are separate steps, so you decide how much runs at once and how it stops.',
      body: [
        'A promise does not start work. It reports on work that has already started. `await a(); await b();` starts the second call when the first has finished. `Promise.all([a(), b()])` starts both and then waits. Run calls in sequence only when one needs the result of the other.',
        '`Promise.all` rejects at the first failure, but the other calls keep running, because a promise has no way to cancel anything. Cancellation is a separate object: you pass an `AbortSignal` to the operation. `AbortSignal.timeout(ms)` fires by itself, and `AbortSignal.any([...])` combines several signals.',
        'One thread does not rule out **race conditions**. Code between two `await`s cannot be interrupted, but other code can run at each `await`. If you read a value, wait, and then write a result based on it, the value may have changed in between.',
        'To limit parallel work, start a fixed number of workers that each take the next item when they are free. That keeps the number of open requests constant, unlike fixed batches, which wait for the slowest item in each batch.',
      ],
      example: {
        title: 'At most `limit` at a time',
        lang: 'js',
        code: `async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;

  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  }

  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}`,
        note: 'Results keep the order of the input, although the calls finish in any order. If one call fails, the promise rejects, but the other workers go on until you also give them a signal.',
      },
      trap: 'Using `Promise.race` with a timer as a timeout. Your code moves on, but the slow request is still open and still uses a connection. Abort it with a signal.',
      checks: [
        {
          id: 'async-lost-update',
          question:
            'An async `withdraw` reads the balance, awaits a check, then saves the balance minus the amount. Two calls at once leave the wrong balance. How is that possible on one thread?',
          answer:
            'Both calls read the same balance before either one writes. The `await` lets the second call start in the middle of the first, and the last write wins. Make the change atomic where the data lives, for example with one conditional `UPDATE` in the database, or run withdrawals for an account one after another.',
          points: [
            'await is a point where other code runs',
            'Both read the same old value',
            'The last write overwrites the first',
            'Use an atomic update or a queue per account',
          ],
        },
        {
          id: 'timeout-and-cancel',
          question:
            'How do you give a `fetch` a five-second timeout and also let the user cancel it?',
          answer:
            'Create an `AbortController` for the cancel button and pass `signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])`. The request itself is aborted. In the `catch`, a user cancel is an `AbortError` and a timeout is a `TimeoutError`, so you can stay silent for one and offer a retry for the other.',
          points: [
            'AbortController for the user',
            'AbortSignal.timeout for the clock',
            'AbortSignal.any combines them',
            'Tell AbortError and TimeoutError apart',
          ],
        },
      ],
    },
    {
      id: 'events-and-rate-limits',
      title: 'Events, delegation and rate limits',
      level: 'production',
      gist: 'Events travel down to the target and back up, so one listener on a parent can serve every child, now and later.',
      body: [
        'An event travels from the window down to the element where it happened, the **capture** phase, and then back up, the **bubble** phase. Listeners run on the way up unless you ask for capture. `event.target` is where it started. `event.currentTarget` is the element whose listener is running.',
        '**Delegation** uses the way up. You put one listener on a list and find out which row was meant. Rows added later work without new listeners. Some events do not bubble. For `focus` and `blur`, listen to `focusin` and `focusout` instead.',
        '`preventDefault` stops what the browser would do, such as following a link. `stopPropagation` stops the journey, which also hides the event from code higher up, such as a menu that closes on an outside click. They are independent.',
        '`input`, `scroll` and `resize` can fire many times a second. A **debounce** waits for a pause and then runs once. A **throttle** runs at most once per interval while the events continue. For drawing, use `requestAnimationFrame`, which runs once per frame.',
      ],
      example: {
        title: 'One listener for all rows',
        lang: 'js',
        code: `list.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button || !list.contains(button)) return;
  removeItem(button.dataset.id);
});`,
        note: 'A click may land on an icon inside the button, so target is the icon. closest walks up from there to the button that carries the ID.',
      },
      trap: 'Creating the debounced function inside the event handler or on every render. Each call then has its own timer, nothing is ever cancelled, and every event still gets through. Create it once and reuse it.',
      checks: [
        {
          id: 'delegate-rows',
          question:
            'A table has 5,000 rows with a delete button each, and rows are added while the page is open. How do you handle the clicks?',
          answer:
            'Put one listener on the table body. A click bubbles up to it, and `event.target.closest("button[data-id]")` finds the button, even when the click landed on its icon. New rows need no extra code, there is one function instead of 5,000, and removed rows leave no listeners behind.',
          points: [
            'Clicks bubble to the parent',
            'closest finds the intended button',
            'Rows added later are covered',
            'One listener to create and clean up',
          ],
        },
        {
          id: 'debounce-or-throttle',
          question:
            'Would you debounce or throttle a search box, a scroll progress bar and an autosave?',
          answer:
            'Debounce the search box, because only the text after a pause matters. Throttle the progress bar, or update it in `requestAnimationFrame`, because it has to move while the user scrolls. Autosave needs both: save after a pause, but also at least every so often, or someone who never stops typing is never saved.',
          points: [
            'Debounce waits for a pause',
            'Throttle keeps a steady rate',
            'requestAnimationFrame for drawing',
            'Autosave wants a maximum wait',
          ],
        },
      ],
    },
    {
      id: 'iterators-and-generators',
      title: 'Iterators and generators',
      level: 'production',
      gist: 'An iterator hands out one value each time it is asked, so a sequence can be lazy, endless or still on its way.',
      body: [
        'An object is **iterable** if it has a `Symbol.iterator` method. That method returns an **iterator**: an object whose `next()` returns `{ value, done }`. `for...of`, spread, destructuring and `Promise.all` all use this one protocol. Plain objects do not have it, so loop over `Object.entries(obj)`.',
        'A **generator** function writes the iterator for you. It runs until a `yield`, pauses with its local variables intact, and continues at the next `next()`. Nothing is computed before somebody asks for it.',
        'When a `for...of` loop ends early, it calls the iterator’s `return()`, and that runs the `finally` block of a generator. A generator can therefore own a resource, such as a file or a cursor, and close it reliably.',
        'An async generator yields values that you read with `for await...of`. It fits paginated APIs and streams, because the next page is requested only when the consumer gets there. Iterators also have lazy methods such as `map`, `filter` and `take`, in all major browsers since 2025 and in Node.js since version 22.',
      ],
      example: {
        title: 'Lazy, endless and tidy',
        lang: 'js',
        code: `function* ids() {
  let n = 1;
  try {
    while (true) yield n++;
  } finally {
    console.log('cleanup');
  }
}

for (const id of ids()) {
  if (id > 2) break;
  console.log(id);
}`,
        note: 'It logs 1, 2, cleanup. The endless loop is safe because it only runs when asked, and break triggers the finally block.',
      },
      trap: 'Looping over the same generator object twice. It is its own iterator and is used up after the first pass, so the second loop gets nothing. Call the generator function again, or store the values in an array.',
      checks: [
        {
          id: 'paginated-generator',
          question:
            'How would you wrap a paginated API so that callers can loop over all items but stop early without loading every page?',
          answer:
            'Write an async generator. It fetches a page, yields its items one by one, and requests the next page only when the consumer asks for more. The caller uses `for await...of` and can `break`, which stops the generator and runs its `finally`. Callers never see page numbers or cursors.',
          points: [
            'async function* with yield',
            'Pages are fetched on demand',
            'break ends the generator and runs finally',
            'Paging details stay inside',
          ],
        },
      ],
    },
    {
      id: 'modules',
      title: 'Modules: ESM and CommonJS',
      level: 'production',
      gist: 'ES modules are linked before any code runs and share live variables, while `require` runs a file and returns a value.',
      body: [
        'An ES module is parsed first. The engine finds every `import`, loads the whole graph, connects the names, and then runs each module once, dependencies first. Because imports are fixed before the code runs, a bundler can see which exports nobody uses and drop them. That is **tree shaking**.',
        'An import is a **live, read-only link** to the exporter’s variable. When the exporter changes it, you see the new value. `require` is an ordinary function call. It runs the file the first time and gives you whatever `module.exports` holds.',
        'Modules that import each other can work, because the links exist before the code runs. But reading a `const` or a `class` from a module that has not run yet throws. In CommonJS you get a half-filled `exports` object instead, and the missing name is `undefined`.',
        'Node.js treats `.mjs` files, and `.js` files under `"type": "module"`, as ES modules. ES modules can import CommonJS. Current versions can also `require` an ES module, unless something in its graph uses top-level `await`.',
      ],
      example: {
        title: 'A link and a copy',
        lang: 'js',
        code: `// counter.mjs
export let count = 0;
export const bump = () => { count += 1; };

// counter.cjs
let count = 0;
module.exports = { count, bump: () => { count += 1; } };

// main.mjs
import { count, bump } from './counter.mjs';
import cjs from './counter.cjs';

bump();
cjs.bump();
console.log(count, cjs.count);`,
        note: 'It logs 1 0. The ES import follows the variable. The CommonJS object holds the number that was there when the object was created.',
      },
      table: {
        columns: ['', 'ES modules', 'CommonJS'],
        rows: [
          ['Dependencies found', 'By parsing, before running', 'When `require` is called'],
          ['You receive', 'A live link to the variable', 'The value of `module.exports`'],
          ['Top-level `await`', 'Yes', 'No'],
          ['Strict mode', 'Always', 'Only with a directive'],
          ['Folder of the file', '`import.meta.dirname`', '`__dirname`'],
        ],
      },
      trap: 'Publishing a package as both ESM and CommonJS without checking who loads which. An app can end up with two copies, so a shared cache exists twice and `instanceof` fails between them.',
      checks: [
        {
          id: 'live-binding',
          question:
            'What does it mean that an ES module import is a live binding, and what can you not do with it?',
          answer:
            'The imported name refers to the exporter’s variable, not to a copy. If the exporting module changes the variable, every importer sees the new value. The importer cannot assign to it, which throws a `TypeError`. A value read from a CommonJS `module.exports` stays what it was when it was copied.',
          points: [
            'Refers to the exporter’s variable',
            'Changes are visible to importers',
            'Read-only for the importer',
            'CommonJS copies the value',
          ],
        },
        {
          id: 'circular-import',
          question:
            'After a refactor the app fails with "Cannot access \'config\' before initialization", and `config` is an import. What do you suspect?',
          answer:
            'A circular import. Two modules depend on each other, so one runs first and reads a `const` from the other before that module has run. Find the cycle with a lint rule or a dependency graph. Then move the shared part into a third module, or read the import inside a function that runs later.',
          points: [
            'Modules import each other',
            'One runs before the other has initialized',
            'Extract the shared part',
            'Use inside a function is safe, use at the top level is not',
          ],
        },
      ],
    },
    {
      id: 'memory',
      title: 'Memory and garbage collection',
      level: 'staff',
      gist: 'The collector frees whatever can no longer be reached, so a leak is something you forgot you are still holding.',
      body: [
        'The garbage collector starts from the **roots**, such as the global object and the running functions, and marks everything it can reach. The rest is freed. Two objects that point only at each other are not a leak, because no root leads to them.',
        'Leaks come from long-lived things that hold short-lived ones: a listener on `window`, a timer nobody clears, a module-level `Map` that only grows, or a reference to a removed DOM node. The closure in the callback keeps everything it uses alive.',
        'Give each piece of setup a matching teardown. One `AbortController` can remove any number of listeners if you pass its signal to `addEventListener`.',
        'A `WeakMap` holds its keys weakly. When the key object is gone everywhere else, the entry can go too. That suits extra data attached to an object you do not own. It cannot be listed or counted, and its keys must be objects or symbols that are not registered, so it does not replace a cache with a size limit.',
      ],
      example: {
        title: 'One switch to turn everything off',
        lang: 'js',
        code: `function mountChart(element, data) {
  const controller = new AbortController();
  const { signal } = controller;

  window.addEventListener('resize', () => draw(element, data), { signal });
  element.addEventListener('pointermove', (e) => highlight(e, data), { signal });
  const timer = setInterval(() => refresh(element), 10_000);

  return () => {
    controller.abort();
    clearInterval(timer);
  };
}`,
        note: 'Without the returned function, the resize listener and the timer would keep element and data in memory after the chart is gone.',
      },
      trap: 'Using a plain `Map` as a cache with no limit. In a server process every new key stays forever, and memory grows with traffic until the process is killed. Set a maximum size or an expiry time.',
      checks: [
        {
          id: 'cycles-and-leaks',
          question:
            'Two objects refer to each other and nothing else refers to them. Is that a memory leak?',
          answer:
            'No. Engines free what cannot be reached from the roots, and a cycle that no root leads to is unreachable. It was a problem only for collectors that count references. It becomes a leak when something long-lived, such as a global map or a listener on `window`, points at one of the two.',
          points: [
            'Reachability from the roots decides',
            'Isolated cycles are freed',
            'Reference counting would have failed here',
            'A long-lived holder makes it a leak',
          ],
        },
        {
          id: 'weakmap-or-map',
          question: 'When do you choose a `WeakMap` over a `Map`?',
          answer:
            'When I attach data to objects whose lifetime somebody else controls, such as DOM nodes or request objects. The entry can disappear with the key, so nothing has to clean up. It cannot be iterated and has no size. For a cache keyed by a string ID I need a `Map` with a size limit or an expiry.',
          points: [
            'Keys do not keep the object alive',
            'Good for metadata on objects you do not own',
            'No iteration, no size, no string keys',
            'A bounded Map for ordinary caches',
          ],
        },
        {
          id: 'node-memory-growth',
          question:
            'A Node.js service uses more memory every hour until it is restarted. How do you find out why?',
          answer:
            'First compare `heapUsed` with `rss`. If only `rss` grows, look at buffers and native code. If the heap grows, take heap snapshots minutes apart under the same load, compare them, and follow the retainers of the type that keeps growing. The usual causes are unbounded maps, listeners added per request, and timers.',
          points: [
            'Separate heap growth from memory outside the heap',
            'Compare snapshots under steady load',
            'Follow the retaining path',
            'Suspect unbounded caches and per-request listeners',
          ],
        },
      ],
    },
    {
      id: 'main-thread',
      title: 'Keeping the main thread free',
      level: 'staff',
      gist: 'Your code shares one thread with input, layout and painting, so long work must be made smaller, split up or moved.',
      body: [
        'A task that runs for more than 50 ms is called a **long task**, because a click during it has to wait. The metric that shows this to users is Interaction to Next Paint, the time from an interaction to the next frame. Up to 200 ms counts as good.',
        'There are three ways out. Do less, for example by rendering only the visible rows. **Split** the work and give the thread back between the parts. Or **move** it to another thread.',
        'Splitting needs a real pause. `scheduler.yield()` or a `setTimeout` starts a new task, so the browser can handle input first. Awaiting a promise that is already resolved does not, because microtasks run before the browser gets control.',
        'A **Web Worker** has its own thread and event loop and no access to the DOM. Messages are copied, and copying a large object takes time on both sides. An `ArrayBuffer` can be **transferred** instead, which moves it without a copy and leaves the sender with an empty one. In Node.js the same rule holds: one slow synchronous call delays every request in the process.',
      ],
      example: {
        title: 'Work in slices, not in item counts',
        lang: 'js',
        code: `const yieldToMain = () =>
  globalThis.scheduler?.yield?.() ??
  new Promise((resolve) => setTimeout(resolve));

async function processAll(rows, handle) {
  let deadline = performance.now() + 40;
  for (const row of rows) {
    handle(row);
    if (performance.now() < deadline) continue;
    await yieldToMain();
    deadline = performance.now() + 40;
  }
}`,
        note: 'It watches the clock, so a slow phone pauses more often than a fast laptop. Safari does not have scheduler.yield, which is why there is a fallback.',
      },
      trap: 'Splitting a loop with `await Promise.resolve()`. The page stays frozen, because every microtask runs before the browser can paint or react.',
      checks: [
        {
          id: 'yielding-that-fails',
          question:
            'You add `await Promise.resolve()` every 100 items to a heavy loop, and the page still freezes. Why, and what works?',
          answer:
            'Continuing after a resolved promise is a microtask, and the engine runs all microtasks before it returns to the event loop. The browser never gets a turn. Pause with something that starts a new task, `scheduler.yield()` or a `setTimeout`, and do it by elapsed time, not by item count.',
          points: [
            'await on a resolved promise is a microtask',
            'The browser gets control only between tasks',
            'Use scheduler.yield or setTimeout',
            'Yield by time budget',
          ],
        },
        {
          id: 'worker-worth-it',
          question:
            'When does moving work to a Web Worker help, and when does it make things slower?',
          answer:
            'It helps for long calculations on data that is small to send: parsing, compression, image work, searching an index the worker keeps. It hurts when copying the message takes longer than the work, or when the job needs the DOM. Transfer buffers instead of copying them, and keep the data in the worker between calls.',
          points: [
            'Good for CPU work without the DOM',
            'Messages are copied by default',
            'Transfer an ArrayBuffer to avoid the copy',
            'Starting a worker and messaging have a cost',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Output puzzles test the model, not your memory',
      detail:
        'When an interviewer asks what a snippet logs, say the rule before the answer: "the body runs up to the first await, the rest is a microtask". A wrong last line with the right reasoning scores better than a lucky guess, and it prepares you for the follow-up.',
    },
    {
      title: 'Most async bugs are about ownership',
      detail:
        'For every promise, timer and listener, ask three questions: who waits for it, who handles its error, and who stops it. Unhandled rejections, leaks and stale results are usually the same bug, a piece of work that nobody owns.',
    },
    {
      title: 'The amount of work matters more than the syntax',
      detail:
        'Arguments about which loop is fastest rarely change anything a user feels. An `includes` inside a `filter` over 20,000 items does. Look for a search inside a loop and replace it with a `Map` or `Set` before you tune anything else.',
    },
  ],
};
