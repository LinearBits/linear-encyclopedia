import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'typescript',
  reviewed: '2026-12',
  scope: 'TypeScript 7.1, with notes where 5.9 differs',
  model:
    'A type is a set of allowed values, and the compiler checks that every value you pass belongs to the set the receiver expects. It works out most types by following your code, narrows them at each check, and then removes them all, so nothing of it exists at run time. Interview questions come back to three points: which set does this type describe, what does the compiler know at this line, and what happens when real data does not match.',
  concepts: [
    {
      id: 'structural-typing',
      title: 'Structural typing',
      level: 'core',
      gist: 'A value fits a type if it has the required members, whatever it is called and wherever it came from.',
      body: [
        'TypeScript compares shapes, not names. If a function needs an object with `x` and `y` numbers, any object that has them is accepted. It does not have to declare that it implements anything, and extra members are allowed.',
        'There is one special check. When you pass an object **literal** straight to a typed place, unknown properties are an error. The literal can be used nowhere else, so an extra property is probably a typo. Store the object in a variable first, and the check does not apply.',
        'Because extra members are allowed, a type never lists everything an object holds. That is why `Object.keys(user)` returns `string[]` and not the known keys: the object may have more.',
        'Two types with the same shape are interchangeable, so a `UserId` that is only a `string` accepts any string. If they must not mix, add a **brand**, a marker property that exists only in the type.',
      ],
      example: {
        title: 'The same object, two results',
        lang: 'ts',
        code: `interface Point {
  x: number;
  y: number;
}
const sum = (p: Point) => p.x + p.y;

const pixel = { x: 1, y: 2, color: 'red' };
sum(pixel); // fine

sum({ x: 1, y: 2, color: 'red' });
//                ~~~~~ 'color' does not exist in type 'Point'`,
        note: 'Both objects fit Point. Only the second call is an error, because a literal written in place gets the extra-property check.',
      },
      trap: 'Relying on the compiler to keep extra fields out. A value typed as `PublicUser` can still carry a password hash, and `JSON.stringify` will send it. Build a new object with the fields you want.',
      checks: [
        {
          id: 'excess-property',
          question:
            'Why is an extra property an error in an object literal, but fine when the same object is in a variable?',
          answer:
            'The object fits the type both times, because extra members are allowed. For a literal written directly where a type is expected, TypeScript adds an extra-property check, since nobody else can use that property and it is likely a typo. A variable may be used elsewhere, so only the shape is checked.',
          points: [
            'Structural typing allows extra members',
            'Fresh literals get an additional check',
            'The check exists to catch typos',
          ],
        },
        {
          id: 'object-keys-type',
          question:
            'Why does `Object.keys(user)` return `string[]` and not an array of the keys of `User`?',
          answer:
            'A value of type `User` has at least those keys, and it may have more, because types are structural. Returning only the known keys would be a false promise. If you control the object and know it is exact, cast the result, or keep the keys in a constant array and derive the type from that.',
          points: [
            'A type is a minimum, not an exact list',
            'Extra properties are possible at run time',
            'Cast only when you know the object is exact',
          ],
        },
      ],
    },
    {
      id: 'interfaces-and-aliases',
      title: 'Interfaces and type aliases',
      level: 'core',
      gist: 'Both can describe an object, but interfaces can be extended and reopened, while aliases can name any type at all.',
      body: [
        'An `interface` describes an object or a function. A `type` alias gives a name to any type: a union, a tuple, a mapped type, a primitive. For a plain object type, you will rarely notice which one you used.',
        'They differ when you combine types. `interface B extends A` reports a conflict where you wrote it. An intersection, `A & B`, does not complain. A property that is `string` on one side and `number` on the other becomes `never`, and you find out later, when you cannot create a value.',
        'Interfaces with the same name in the same scope **merge**. This is how you add a field to a type from a library, such as the request object of a web framework. An alias cannot be declared twice.',
        'A workable rule: `interface` for object shapes that others extend, `type` for unions and everything computed. Being consistent matters more than which one you pick.',
      ],
      table: {
        columns: ['', '`interface`', '`type`'],
        rows: [
          ['Object shapes', 'Yes', 'Yes'],
          ['Unions, tuples, mapped types', 'No', 'Yes'],
          ['Same name declared twice', 'Merges', 'Error'],
          ['Combining', '`extends`, conflicts are errors', '`&`, conflicts become `never`'],
        ],
      },
      trap: 'Building large types from long chains of `&`. Conflicts stay silent, and the compiler caches less than it does for interfaces, so checking gets slower too.',
      checks: [
        {
          id: 'interface-or-type',
          question:
            'When do you use an `interface` and when a `type`? Name a case where only one of them works.',
          answer:
            'I use `interface` for object shapes, above all ones that are extended, and `type` for unions, tuples and types computed from others. Only an alias can name a union. Only an interface can be reopened, which I need to add a field to a type declared by a library.',
          points: [
            'Unions need a type alias',
            'Declaration merging needs an interface',
            'extends reports conflicts early',
            'Pick one convention for the rest',
          ],
        },
        {
          id: 'intersection-conflict',
          question:
            'What is the type of `id` in `{ id: string } & { id: number }`, and why does it matter?',
          answer:
            'It is `never`, because no value is both a string and a number. The compiler accepts the declaration, and the error shows up somewhere else, when you try to create such an object. With `interface B extends A` the same conflict is reported at the declaration.',
          points: [
            'An intersection has to satisfy both sides',
            'The property becomes never',
            'No error where the mistake was made',
            'extends would have reported it',
          ],
        },
      ],
    },
    {
      id: 'inference-and-widening',
      title: 'Inference, widening and `satisfies`',
      level: 'core',
      gist: 'The compiler picks a type from the value you write, and it picks a wider one if the value could change later.',
      body: [
        'You rarely need to annotate local variables. `const method = "GET"` has the type `"GET"`. `let method = "GET"` has the type `string`, because it may be assigned again. This is **widening**. Properties widen even in a `const` object, because properties can be changed.',
        '`as const` turns the widening off. Every property becomes read-only and keeps its exact literal type.',
        'An annotation, `const routes: Record<string, Route> = ...`, checks the value and then **forgets** the details: the compiler no longer knows which keys exist. `satisfies` checks the value and **keeps** the inferred type.',
        '`as Route` is different. It tells the compiler to believe you. It accepts an object with missing fields, so it hides the mistakes the other two would report. Annotate the borders of your code, such as parameters and exported return types, and let inference do the rest.',
      ],
      example: {
        title: 'Checked, and still precise',
        lang: 'ts',
        code: `type Route = { path: string; auth: boolean };

const routes = {
  home: { path: '/', auth: false },
  admin: { path: '/admin', auth: true },
} satisfies Record<string, Route>;

routes.admin.path; // string
routes.missing;
//     ~~~~~~~ Property 'missing' does not exist`,
        note: 'With an annotation of type `Record<string, Route>` instead of satisfies, routes.missing would compile, because any string would be a valid key.',
      },
      table: {
        columns: ['Form', 'Checks the value', 'Resulting type'],
        rows: [
          ['`const x: T = v`', 'Yes', '`T`'],
          ['`const x = v satisfies T`', 'Yes', 'Inferred from `v`'],
          ['`const x = v as T`', 'Only that the types overlap', '`T`'],
          ['`const x = v as const`', 'No', 'Exact, read-only literals'],
        ],
      },
      trap: 'Silencing an error with `as`. A forgotten field is no longer reported, and the next person who adds a required field gets no error either.',
      checks: [
        {
          id: 'widened-method',
          question:
            '`const req = { method: "GET" }; send(req.method)` fails, although `send` accepts `"GET" | "POST"`. Why, and what are two fixes?',
          answer:
            'The `const` protects the variable, not its properties. `method` could be reassigned, so its type is widened to `string`, which is not in the union. Add `as const`, or annotate the object with a type whose `method` is the union, or use `satisfies` with that type.',
          points: [
            'Properties of a const object are mutable',
            'The literal widens to string',
            'as const keeps the literal',
            'An annotation or satisfies gives the context',
          ],
        },
        {
          id: 'satisfies-or-annotation',
          question:
            'What do you gain from `satisfies` compared with an annotation, and compared with `as`?',
          answer:
            'An annotation checks the value but replaces its type with the wider one, so known keys and literals are lost. `satisfies` does the same check and keeps the precise inferred type. `as` hardly checks: it passes even when required fields are missing. For configuration objects and lookup tables, `satisfies` is usually what you want.',
          points: [
            'All the checking of an annotation',
            'Keeps exact keys and literals',
            'as overrides the compiler',
            'Good for config and lookup tables',
          ],
        },
      ],
    },
    {
      id: 'unions-and-narrowing',
      title: 'Unions and narrowing',
      level: 'core',
      gist: 'On a union you can use only what all members share, until a check in the code tells the compiler which member it has.',
      body: [
        'A value of type `string | string[]` is one or the other. The compiler lets you use only what works on both. When you test it, the compiler follows the branches and gives the variable a smaller type in each. This is **narrowing**.',
        'Ordinary JavaScript does it: `typeof`, `instanceof`, `in`, comparing with `===`, `Array.isArray`, an early `return`. You can write your own check as a function that returns `value is User`, a **type predicate**. For simple functions the compiler infers the predicate, so `filter((x) => x !== undefined)` drops `undefined` from the type.',
        'Narrowing lasts as long as the compiler can be sure. In a callback that runs later, a variable that is assigned again anywhere after the check goes back to its full type. A `const` keeps its narrowed type.',
        'For object properties the compiler is more trusting than it should be. After `if (box.value)`, it assumes the value stays, even if you call a function in between that sets it to `null`. Copy the property into a `const` when that can happen.',
      ],
      example: {
        title: 'The type gets smaller line by line',
        lang: 'ts',
        code: `function format(value: string | string[] | null): string {
  if (value === null) return '-';
  // string | string[]
  if (typeof value === 'string') return value.trim();
  // string[]
  return value.join(', ');
}`,
        note: 'No cast is needed. Each early return removes one member from the union for the lines below it.',
      },
      trap: 'Testing `typeof value === "object"` and forgetting that `typeof null` is `"object"` as well. Under `strict` the compiler keeps `null` in the type and reminds you. Without it, you find out at run time.',
      checks: [
        {
          id: 'type-predicate-trust',
          question: 'A function returns `value is User`. Who makes sure that the claim is true?',
          answer:
            'Only the author of the function. The compiler requires the body to return a boolean and then believes the result everywhere it is used. A predicate that checks too little compiles and moves the crash somewhere else. Test such functions, or generate them from a schema, and prefer the built-in checks where they are enough.',
          points: [
            'The compiler does not verify the body',
            'A wrong predicate acts like a hidden cast',
            'Use a schema or test it',
          ],
        },
        {
          id: 'narrowing-lost',
          question:
            'You check that `name` is not null, but inside a callback its type is `string | null` again. When does this happen, and what do you do?',
          answer:
            'It happens when the variable is assigned again later in the function. The callback may run after that, so the check proves nothing for it. If the variable is never reassigned after the check, the narrowing survives. Store the checked value in a `const` and use that in the callback.',
          points: [
            'The callback may run later',
            'A later assignment cancels the narrowing',
            'A const keeps its narrowed type',
          ],
        },
      ],
    },
    {
      id: 'any-unknown-never',
      title: '`any`, `unknown` and `never`',
      level: 'core',
      gist: '`unknown` is the type of every value, `never` is the type of no value, and `any` switches the checking off.',
      body: [
        'Think of sets. `unknown` contains everything, so you can assign anything to it, but you can do nothing with it before you narrow it. `never` is the empty set, so nothing can be assigned to it, and it can be assigned to everything.',
        '`any` is not a set. It fits in both directions and turns off the checks for everything it touches. A property of an `any` is `any`, and so is the result of calling it, so one untyped value spreads through a file without a single error.',
        '`any` often arrives without being written. `JSON.parse` and `response.json()` return it, and so do packages without types. Lint rules such as `no-unsafe-assignment` in typescript-eslint show where it flows. Give such a value the type `unknown`, or validate it straight away.',
        '`never` appears when nothing is left: after every member of a union was handled, as the result of a function that always throws, or for a property nobody can satisfy. In a union it disappears, `string | never` is `string`, and that is how conditional types filter.',
      ],
      table: {
        columns: ['', '`unknown`', '`any`', '`never`'],
        rows: [
          ['What you can assign to it', 'Everything', 'Everything', 'Nothing'],
          [
            'Where you can use it',
            'Only after narrowing',
            'Everywhere, unchecked',
            'Everywhere, but no value exists',
          ],
          ['In a union with `string`', '`unknown`', '`any`', '`string`'],
        ],
      },
      trap: 'Replacing `any` with `unknown` and then casting on the next line. The cast is as unsafe as the `any` was. Narrow the value or parse it.',
      checks: [
        {
          id: 'any-spreads',
          question:
            'Your code base has no explicit `any`, and still a typo in a property name reached production. How can `any` be involved?',
          answer:
            'It came in through a function that returns it, such as `JSON.parse`, `response.json()` or an untyped package. Everything read from that value is `any` too, so the typo was never checked. `noImplicitAny` does not cover this. Use the no-unsafe rules of typescript-eslint, and validate or annotate at the point of entry.',
          points: [
            'JSON.parse and response.json return any',
            'any spreads to everything derived from it',
            'noImplicitAny covers missing annotations only',
            'Lint for unsafe use, validate on entry',
          ],
        },
        {
          id: 'where-never-comes-from',
          question: 'You hover over a variable and see `never`. What is the compiler telling you?',
          answer:
            'That no value can reach this point. Either every member of a union was already handled, which is what you want in an exhaustive check, or two requirements contradict each other, for example an intersection of `string` and `number`. An empty array inside an object literal also gets the type `never[]`.',
          points: [
            'never is the empty set',
            'All cases are handled, or the types conflict',
            'It is assignable to everything, so errors may appear later',
          ],
        },
      ],
    },
    {
      id: 'generics',
      title: 'Generics and constraints',
      level: 'core',
      gist: 'A type parameter ties the type of one place to another, such as the return value to the argument.',
      body: [
        'A generic function takes a type as an extra parameter, and the compiler normally works it out from the arguments. The point is the **connection**: whatever you pass in as `T` comes out as `T`. With a union or `unknown`, the caller would lose that information.',
        '`extends` sets a limit. `K extends keyof T` means that `K` has to be one of the keys of `T`, and `T[K]` is then the type of that property. Inside the function you may use only what the limit guarantees.',
        'A parameter that appears **once** connects nothing. `function log<T>(value: T): void` is the same as taking `unknown`. A parameter used only in the return type is worse, because the caller picks it freely and the compiler checks nothing.',
        'Two refinements help library code. `<const T>` infers literals as if the caller had written `as const`. `NoInfer<T>` keeps an argument from taking part in the inference, so that a default value has to match the other arguments.',
      ],
      example: {
        title: 'Two parameters that work together',
        lang: 'ts',
        code: `function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const age = get({ name: 'Ada', age: 36 }, 'age'); // number

get({ name: 'Ada' }, 'email');
//                   ~~~~~~~ not assignable to '"name"'`,
        note: 'The compiler infers T from the object and K from the string. The return type follows from both, and a wrong key is an error.',
      },
      trap: 'Adding type parameters because the function "should be flexible". If you can replace one with `unknown` or a concrete type and the callers notice nothing, remove it.',
      checks: [
        {
          id: 'return-only-generic',
          question:
            'What is wrong with `async function getJson<T>(url: string): Promise<T>`, called as `getJson<User>("/me")`?',
          answer:
            '`T` appears only in the return type, so nothing connects it to a real value. The caller claims that the response is a `User`, and the compiler believes it. It is a cast that looks like type safety. Return `unknown`, or take a schema as an argument, check the data with it, and infer `T` from the schema.',
          points: [
            'T is not inferred from any argument',
            'It is a hidden type assertion',
            'Pass a schema and infer from it',
          ],
        },
        {
          id: 'generic-or-union',
          question:
            'When does a function need a type parameter, and when is a union or `unknown` enough?',
          answer:
            'It needs one when two places must agree: argument and result, an object and one of its keys, or an array and the callback for its items. If the type appears in only one place, there is nothing to connect, and a union or `unknown` says the same with less noise.',
          points: [
            'Generics express a relationship',
            'A parameter should appear at least twice',
            'Otherwise use a union or unknown',
          ],
        },
      ],
    },
    {
      id: 'discriminated-unions',
      title: 'Discriminated unions',
      level: 'production',
      gist: 'Give every member of a union a shared property with its own literal value, and one check tells you everything else about it.',
      body: [
        'Write one type per situation instead of one type with many optional fields. Each member has a **discriminant**, such as `status`, with a literal that no other member uses. After you test it, the compiler knows which other fields exist. A loading state cannot carry an error, because there is no such type.',
        'The discriminant has to be a literal type in each member and has to sit at the top level of the object. Testing a nested property, such as `event.meta.kind`, narrows `event.meta` but not `event`.',
        'In the last branch, assign the value to `never`. If somebody adds a member, the value is no longer `never`, and every `switch` that forgot it becomes a compile error. The list of places to change writes itself.',
        'That guarantee covers your code, not the data. A newer server can send a `status` this build has never heard of. Decide at the boundary what to do with it, for example map it to an `unknown` member.',
      ],
      example: {
        title: 'Adding a state breaks the build, on purpose',
        lang: 'ts',
        code: `type Load =
  | { status: 'loading' }
  | { status: 'done'; items: string[] }
  | { status: 'failed'; error: Error };

function label(state: Load): string {
  switch (state.status) {
    case 'loading':
      return 'Loading';
    case 'done':
      return \`\${state.items.length} items\`;
    case 'failed':
      return state.error.message;
    default:
      return state satisfies never;
  }
}`,
        note: 'Add a member { status: "empty" } to Load, and the default line fails to compile, because state is no longer never there.',
      },
      trap: 'Adding a `default` branch that returns something harmless. It looks careful, but it swallows every state added later, and the compiler has nothing left to report.',
      checks: [
        {
          id: 'discriminant-rules',
          question:
            'You test `event.meta.kind`, but TypeScript does not narrow `event`. What does it need before a property can tell union members apart?',
          answer:
            'The property has to be on the object itself, exist in every member, and have a literal type that differs between them. A test on a nested property narrows only the nested object. Move `kind` to the top level. Also check that it is a literal and has not been widened to `string`.',
          points: ['Top level, not nested', 'Present in every member', 'Literal types, not string'],
        },
        {
          id: 'unknown-variant',
          question:
            'Your `switch` over event types is exhaustive and compiles. In production an event arrives with a type nobody handled. How, and what should the code do?',
          answer:
            'Exhaustive means that every member of the type is handled, and the type describes what this build knew. A newer server or an old client can send something else. Validate at the boundary, log unknown types, and ignore them or show a neutral result. A `default` that throws can take the whole screen down.',
          points: [
            'Types do not constrain incoming data',
            'Versions of client and server differ',
            'Map unknown variants at the boundary',
            'Fail softly and log it',
          ],
        },
      ],
    },
    {
      id: 'mapped-and-utility-types',
      title: 'Mapped and utility types',
      level: 'production',
      gist: 'A mapped type loops over the keys of another type, and `Partial`, `Pick` and `Record` are one-line examples of it.',
      body: [
        '`keyof T` is the union of the property names of `T`. `T[K]` looks up the type of a property. A **mapped type** puts them together: `{ [K in keyof T]?: T[K] }` walks over the keys and makes each one optional. That is the whole definition of `Partial`.',
        'You can add or remove `?` and `readonly`, as in `-readonly`, and you can rename keys with `as`. Mapping a key to `never` leaves it out.',
        'Derive types instead of repeating them. If the input of an update is `Partial<Pick<User, "name" | "email">>`, a renamed field in `User` shows up as an error, where a hand-written copy would silently go out of date.',
        '`Omit` has two surprises. It does not check that the key exists, so a typo removes nothing. And on a union it keeps only the keys that **all** members share. To omit a key from each member, wrap it in a conditional type that distributes.',
      ],
      example: {
        title: 'Renaming keys while mapping',
        lang: 'ts',
        code: `type Getters<T> = {
  [K in keyof T & string as \`get\${Capitalize<K>}\`]: () => T[K];
};

type UserGetters = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }`,
        note: 'The as clause computes the new key. T[K] still uses the old one to look up the type of the property.',
      },
      trap: 'Using `Omit` on a discriminated union. `Omit<Circle | Square, "id">` keeps only `kind`, so `radius` and `side` disappear and the union is no longer a union.',
      checks: [
        {
          id: 'write-partial-pick',
          question: 'Write `Partial` and `Pick` yourself, and explain each part.',
          answer:
            '`type Partial<T> = { [K in keyof T]?: T[K] }`: go over every key of `T`, make it optional, keep its type. `type Pick<T, K extends keyof T> = { [P in K]: T[P] }`: go over only the keys in `K`. The `extends keyof T` turns a key that does not exist into an error.',
          points: [
            'keyof T gives the union of keys',
            'K in loops over it',
            'T[K] looks up the property type',
            'The constraint on Pick catches typos',
          ],
        },
        {
          id: 'omit-on-union',
          question:
            'You apply `Omit` to a union of shapes and lose the fields that differ between them. Why, and how do you fix it?',
          answer:
            '`Omit` is not applied to each member. It uses `keyof` on the whole union, and that contains only the shared keys. Make it distribute: `type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never`. The condition is always true. It is there only to handle the members one by one.',
          points: [
            'keyof a union gives only the common keys',
            'Omit works on the union as a whole',
            'A conditional type distributes over members',
          ],
        },
      ],
    },
    {
      id: 'conditional-types',
      title: 'Conditional types and `infer`',
      level: 'production',
      gist: '`T extends U ? A : B` chooses a type, `infer` pulls a piece out of the match, and a union is handled member by member.',
      body: [
        'A conditional type asks whether `T` fits a pattern. With `infer` you name a part of the pattern and use it in the result. `T extends Promise<infer V> ? V : T` takes the value type out of a promise.',
        'When `T` is a plain type parameter and you pass a union, the condition runs **once per member**, and the results are joined. That is useful for filtering: `Exclude<T, U>` is `T extends U ? never : T`. To test the union as a whole, wrap both sides in a tuple, `[T] extends [U]`.',
        '`never` is a union with no members. A distributive condition on it runs zero times and returns `never`, whatever the branches say.',
        'Template literal types apply the same idea to strings, for example to read the parameter names out of a route. It is easy to go too far. A type that needs a paragraph of explanation costs every reader more than it saves, so keep it for library code that many people call.',
      ],
      example: {
        title: 'Parameter names from a route',
        lang: 'ts',
        code: `type Param<Path extends string> =
  Path extends \`\${string}:\${infer Name}/\${infer Rest}\`
    ? Name | Param<Rest>
    : Path extends \`\${string}:\${infer Name}\`
      ? Name
      : never;

type P = Param<'/orgs/:org/users/:id'>; // 'org' | 'id'`,
        note: 'The first branch takes one name and calls itself with the rest. The second branch handles a parameter at the end of the path.',
      },
      trap: 'Testing for `never` with `T extends never ? true : false`. It gives `never`, not `true`, because there is no member to test. Write `[T] extends [never]`.',
      checks: [
        {
          id: 'distribution',
          question:
            '`type ToArray<T> = T extends unknown ? T[] : never`. What is `ToArray<string | number>`, and how do you get `(string | number)[]`?',
          answer:
            'It is `string[] | number[]`. The condition tests a plain type parameter, so it runs for each member of the union and joins the results. Wrap both sides in a tuple, `[T] extends [unknown] ? T[] : never`, and the union is tested as one type, which gives `(string | number)[]`.',
          points: [
            'Conditional types distribute over unions',
            'Only for a plain type parameter',
            'Wrapping in a tuple turns it off',
          ],
        },
        {
          id: 'write-return-type',
          question: 'How would you write `ReturnType` yourself, and what does `infer` do in it?',
          answer:
            '`type Ret<F> = F extends (...args: never[]) => infer R ? R : never`. It asks whether `F` is a function. `infer R` marks the place of the return type, and if `F` matches, the compiler fills in `R` and I can use it in the true branch. For anything that is not a function, the result is `never`.',
          points: [
            'Match against a function shape',
            'infer names a part of the match',
            'R exists only in the true branch',
          ],
        },
      ],
    },
    {
      id: 'erasure-and-validation',
      title: 'Types disappear at run time',
      level: 'production',
      gist: 'The compiler deletes the types, so data from outside is only what you claimed it to be until you check it.',
      body: [
        'After compilation there are no interfaces, aliases or generics left. You cannot use `instanceof` with an interface or look at `T` inside a function. A cast changes nothing in the output.',
        'So a type on data you did not create is a claim. API responses, form input, environment variables, `localStorage` and message queues can all differ from it. Check them once, where they enter, with a **schema** library such as Zod, and derive the type from the schema so that the two cannot drift apart.',
        'A few features do produce code: `enum`, parameter properties and namespaces with values. Node.js can now run a `.ts` file by blanking out the types, and it rejects these. The option `erasableSyntaxOnly` reports them at compile time. Note that Node.js checks no types when it does this, so you still need `tsc`.',
        'A union of string literals, or an `as const` array with a type derived from it, does the work of an enum without extra code. You can loop over the array and use it to validate.',
      ],
      example: {
        title: 'One source for the check and the type',
        lang: 'ts',
        code: `import { z } from 'zod';

const User = z.object({
  id: z.string(),
  age: z.number().optional(),
});
type User = z.infer<typeof User>;

export async function loadUser(id: string): Promise<User> {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return User.parse(await res.json());
}`,
        note: 'If the API changes, parse throws here with the name of the field, not three components later with "undefined is not a function".',
      },
      trap: 'Trusting the generated types of an API client as proof. They describe the specification on the day you generated them. The server can deploy without you.',
      checks: [
        {
          id: 'typed-but-undefined',
          question:
            'The type says `price: number`, and production throws "Cannot read properties of undefined" on `price.toFixed()`. How is that possible?',
          answer:
            'Types are removed at compile time, so nothing checked the real value. The data came from outside, or someone used a cast, `any` or an array index, and the type was wrong. I would find where the value enters the program and validate it there, so that the failure is early and names the field.',
          points: [
            'Types do not exist at run time',
            'External data was only claimed to fit',
            'Casts, any and indexing hide it too',
            'Validate at the boundary',
          ],
        },
        {
          id: 'enum-alternatives',
          question:
            'Do you use `enum`? What are the arguments for and against, and what is the alternative?',
          answer:
            'An enum groups names and values, but it is one of the few features that generate code, so tools that only strip types reject it. A numeric enum also creates a reverse mapping, which doubles its keys. I prefer an `as const` array or object with a derived union: plain JavaScript, readable values, and usable for validation.',
          points: [
            'Enums emit run-time code',
            'Type stripping in Node.js does not support them',
            'Numeric enums have reverse mappings',
            'as const plus a derived union replaces them',
          ],
        },
      ],
    },
    {
      id: 'strictness',
      title: 'Compiler strictness',
      level: 'production',
      gist: '`strict` makes `null` and missing types visible, and two more options close the gaps it leaves open.',
      body: [
        '`strict` is a bundle. The most important part is `strictNullChecks`, which makes `null` and `undefined` types of their own that you have to handle. `noImplicitAny` rejects parameters without a type, and `useUnknownInCatchVariables` types caught errors as `unknown`. Since TypeScript 6.0 `strict` is on by default.',
        'Two useful options are not part of it. `noUncheckedIndexedAccess` adds `undefined` to every array and record lookup, because the element may not exist. `exactOptionalPropertyTypes` separates "missing" from "present with the value `undefined`". `tsc --init` turns both on for new projects.',
        '`skipLibCheck` skips the inside of declaration files. Most projects use it for speed and because two packages may disagree with each other. Your own use of those types is still checked.',
        'When you tighten an existing code base, do it in steps. Turn on one option, fix or mark what fails, and let CI block new errors. An `// @ts-expect-error` with a reason is better than `@ts-ignore`, because it reports when it is no longer needed.',
      ],
      example: {
        title: 'What strict does not catch',
        lang: 'ts',
        code: `const prices: Record<string, number> = { tea: 3 };

const price = prices['coffee'];
// number              with strict alone
// number | undefined  with noUncheckedIndexedAccess

price.toFixed(2);
// with noUncheckedIndexedAccess: 'price' is possibly 'undefined'`,
        note: 'With strict alone this compiles and crashes. The option costs you a few more checks and finds real missing-key bugs.',
      },
      trap: 'Silencing null errors with `!`. The assertion produces no check, so you have only told the compiler to stop warning you. Handle the case, or throw with a message that says what was missing.',
      checks: [
        {
          id: 'beyond-strict',
          question:
            '`strict` is on, and `users[0].name` still crashes on an empty array. Why did the compiler not warn you?',
          answer:
            '`strict` types an array lookup as the element type and ignores that the index may be out of range. `noUncheckedIndexedAccess` adds `undefined` to such lookups, on arrays and on records with string keys. It is a separate option, so check that it is on. In an old project, enable it once the rest is clean.',
          points: [
            'Index access is assumed to succeed',
            'noUncheckedIndexedAccess adds undefined',
            'It is not included in strict',
          ],
        },
        {
          id: 'migrate-to-strict',
          question:
            'How would you move a large JavaScript code base to strict TypeScript while the team keeps shipping?',
          answer:
            'Allow JavaScript and TypeScript side by side with `allowJs`, and convert shared leaf modules first, since everything else gets types from them. Start with loose settings, then turn on one strict option at a time. Record the remaining errors, let CI reject new ones, and make the list shorter with every change.',
          points: [
            'Mix files with allowJs',
            'Start with the most imported modules',
            'One option at a time',
            'A ratchet in CI stops new errors',
          ],
        },
      ],
    },
    {
      id: 'variance',
      title: 'Variance',
      level: 'staff',
      gist: 'Whether `Box<Dog>` can stand in for `Box<Animal>` depends on whether the type parameter is read, written or both.',
      body: [
        'Every `Dog` is an `Animal`. If a type only **produces** values, the relationship carries over: a function that returns a `Dog` works where one returning an `Animal` is expected. That is **covariance**.',
        'If a type only **consumes** values, it flips. A handler for any `Animal` can handle dogs, but a handler for dogs cannot take every animal. That is **contravariance**. A type that does both, such as a mutable box, should fit only exactly.',
        'TypeScript checks function parameters this way under `strictFunctionTypes`, with one deliberate gap. Parameters of members written in **method syntax**, `handle(value: T): void`, are compared in both directions. Write callbacks as properties, `handle: (value: T) => void`, to get the strict check.',
        'Arrays are another gap. A `Dog[]` is accepted as an `Animal[]`, and then you can push a cat into it. Take `readonly Animal[]` as a parameter: it accepts both and cannot be misused.',
      ],
      example: {
        title: 'Handlers go the other way',
        lang: 'ts',
        code: `interface Animal {
  name: string;
}
interface Dog extends Animal {
  bark(): void;
}
type Handler<T> = (value: T) => void;

const onAnimal: Handler<Animal> = (a) => console.log(a.name);
const onDog: Handler<Dog> = onAnimal; // fine

const broken: Handler<Animal> = (dog: Dog) => dog.bark();
//    ~~~~~~ 'bark' is missing in type 'Animal'`,
        note: 'Anything that can handle every animal can handle a dog. The last line would call bark on a cat.',
      },
      trap: 'Declaring callbacks in method syntax in a public type. A handler for the wrong subtype then compiles, and it fails only when the other subtype arrives.',
      checks: [
        {
          id: 'handler-assignability',
          question:
            'Can you pass a function that takes an `Animal` where a function that takes a `Dog` is expected? And the other way round?',
          answer:
            'The first is safe: the function will receive dogs, and it can handle any animal. The other way is an error, because it would receive animals that are not dogs. Parameters are contravariant, return types are covariant. TypeScript enforces it for function types, but not for members in method syntax.',
          points: [
            'Parameters are contravariant',
            'Return types are covariant',
            'strictFunctionTypes enforces it',
            'Method syntax is an exception',
          ],
        },
        {
          id: 'mutable-array-hole',
          question:
            'TypeScript lets you assign `Dog[]` to `Animal[]`. Show how that breaks, and how you would write the parameter.',
          answer:
            'Through the `Animal[]` name I can push a `Cat`, and the original `Dog[]` now contains it. The next `bark()` call crashes without a compile error. Arrays are treated as covariant for convenience, although they can be written to. If the function only reads, take `readonly Animal[]`, which has no `push`.',
          points: [
            'Both names refer to one array',
            'Pushing a Cat is allowed by the wider type',
            'Safe only for reading',
            'Use a readonly array parameter',
          ],
        },
      ],
    },
    {
      id: 'modules-and-declarations',
      title: 'Module resolution and declaration files',
      level: 'staff',
      gist: 'The compiler has to find the same file that the run time will load, and a `.d.ts` file tells it what that file contains.',
      body: [
        'A `.d.ts` file describes JavaScript without containing any. Packages ship their own, or somebody publishes them as `@types/name`. If the description is wrong, the compiler is wrong with it.',
        '`moduleResolution` has to match what runs the code. Use `nodenext` when Node.js loads your output directly: it follows `exports` in `package.json` and wants file extensions in the relative imports of ES modules. Use `bundler` when a bundler resolves the imports. The old `node` setting was removed in TypeScript 7.',
        'Since 6.0, `types` is empty by default, so global types such as `process` or `describe` are missing until you list them, for example `"types": ["node"]`. Projects upgrading from 5.x notice this first.',
        '`verbatimModuleSyntax` keeps every import you write unless you mark it `import type`. This makes the output predictable for tools that compile one file at a time and cannot know whether a name is only a type.',
      ],
      example: {
        title: 'Adding a field to somebody else’s type',
        lang: 'ts',
        code: `import type { User } from './user.js';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}`,
        note: 'Interfaces with the same name merge, so every request now has an optional user. The import makes the file a module, which is why declare global is needed.',
      },
      trap: 'Using `paths` aliases and expecting the output to work. The compiler uses them to find types and leaves the import text as it is. Without a bundler, Node.js then fails with `ERR_MODULE_NOT_FOUND`. Use `imports` in `package.json`, which both understand.',
      checks: [
        {
          id: 'paths-at-runtime',
          question:
            '`import { db } from "@lib/db"` type-checks and builds with `tsc`, but Node.js cannot find the module. Why?',
          answer:
            '`paths` tells the compiler where to look for types. It does not rewrite the import, so the output still says `@lib/db`, and Node.js knows nothing about `tsconfig.json`. Let a bundler resolve it, use relative paths, or define the alias under `imports` in `package.json` with a leading `#`.',
          points: [
            'paths affects type checking only',
            'tsc does not rewrite specifiers',
            'Node.js ignores tsconfig',
            'package.json imports works for both',
          ],
        },
        {
          id: 'publish-types',
          question: 'What do you check before you publish a package with types?',
          answer:
            'That `exports` leads to a declaration file for every entry point, with `types` listed first and matching the module format of the code. That the public signatures use only types from real dependencies. Then I install the packed tarball in a small project and compile it with both `nodenext` and `bundler` resolution.',
          points: [
            'types condition first in exports',
            'Declarations match ESM or CommonJS output',
            'Types you expose come from real dependencies',
            'Test the packed package, not the source',
          ],
        },
      ],
    },
    {
      id: 'type-performance',
      title: 'Compile time at scale',
      level: 'staff',
      gist: 'Check time follows the amount of type work, so make types cheap, split the project, and only then add hardware.',
      body: [
        'TypeScript 7 is a port of the compiler to native code, with parallel parsing, checking and output. The team reports full builds that are typically 8 to 12 times faster than version 6. The type rules stayed the same, so an expensive type is still expensive. It just takes longer until you notice.',
        'The usual costs are large unions that have to be compared member by member, recursive conditional types, deep intersections, and huge inferred types that are written into declaration files. `interface ... extends` is cheaper than `&`, because the relationship is cached. A named return type on an exported function saves the compiler from printing an enormous one.',
        '**Project references** split a repository into parts that are built and cached separately. A change in one package rebuilds only what depends on it.',
        '`isolatedDeclarations` requires explicit types on everything you export. Then the declaration file of a module can be produced from that file alone, so other tools can do it, and packages do not have to wait for the type check of the ones below them.',
      ],
      trap: 'Dropping type checking from CI because the bundler does not need it. Bundlers and Node.js strip types without looking at them, so errors pass silently. Run `tsc --noEmit` as its own step.',
      checks: [
        {
          id: 'native-compiler',
          question: 'What changed with TypeScript 7, and which slow builds does it not fix?',
          answer:
            'The compiler was ported to native code and does much of its work in parallel, so full builds are often around ten times faster. The type system is the same. A type that explodes into thousands of combinations still does so. Options deprecated in 6.0 are now errors, so upgrade to 6.0 first and clear its warnings.',
          points: [
            'Native port with parallel checking',
            'Same type rules as 6.0',
            'Expensive types remain expensive',
            'Go through 6.0 to remove deprecated options',
          ],
        },
        {
          id: 'isolated-declarations',
          question:
            'What does `isolatedDeclarations` demand from your code, and what do you get for it?',
          answer:
            'Every export needs a type that can be read from the file itself, which mostly means explicit return types on exported functions. In return, a declaration file can be generated without looking at other files. Fast tools can do that in parallel, so in a monorepo the packages no longer wait for each other’s type check.',
          points: [
            'Explicit types on exports',
            'Declarations from a single file',
            'Enables parallel builds across packages',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Good types make wrong states impossible to write',
      detail:
        'When you review a type, do not ask whether it describes the data. Ask which nonsense it allows. Three optional fields allow eight combinations, and most of them mean nothing. Every combination you remove is an `if` and a test nobody has to write.',
    },
    {
      title: 'Count the assertions, not the coverage',
      detail:
        'The places where TypeScript fails a team are nearly always marked in the code: `as`, `!`, `any`, `@ts-ignore`. Searching for them shows you quickly where the real risk is. Most sit at the edges, where data enters, and one validated boundary replaces dozens of them.',
    },
    {
      title: 'The clever type is rarely the best answer',
      detail:
        'Interviewers ask for a type-level puzzle to see how you think, and then they ask whether you would merge it. A strong answer names the cost: unreadable errors, slower checks, one person who understands it. Two overloads or a generated file are often the better solution.',
    },
  ],
};
