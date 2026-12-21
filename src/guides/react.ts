import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'react',
  reviewed: '2026-12',
  scope: 'React 19, function components',
  model:
    'A React component is a function from props and state to a description of UI. When state changes, React calls the function again, compares the new description with the last one, and changes only the DOM nodes that differ. Almost every React question is about one of three things: what makes a component render again, what survives between renders, and what happens after the screen updates.',
  concepts: [
    {
      id: 'render-and-commit',
      title: 'Render and commit',
      level: 'core',
      gist: 'Rendering is React calling your component; committing is React changing the DOM, and a render often commits nothing.',
      body: [
        'An update has three steps. Something **triggers** it: the first mount or a state update. React **renders** by calling the component whose state changed, then the components it returns, all the way down. React **commits** by applying the differences to the DOM.',
        'A component renders again when its own state changes, when its parent renders, or when a context it reads changes. New props do not trigger a render on their own: the parent rendering is what does it, and by default the child renders even if its props are identical.',
        'Because React may call a component more than once, or start a render and throw it away, rendering has to be **pure**. Given the same props, state and context it returns the same JSX, and it does not change anything that existed before the call. Side effects belong in event handlers and effects.',
      ],
      example: {
        title: 'A render that commits nothing',
        lang: 'tsx',
        code: `function Clock({ time }: { time: string }) {
  return (
    <>
      <h1>{time}</h1>
      <input />
    </>
  );
}`,
        note: 'The parent re-renders this every second. Only the text inside the h1 changes in the DOM, so whatever you typed in the input stays there.',
      },
      trap: 'Saying "React re-renders the DOM". A re-render is a function call. If the output matches, the DOM is not touched, which is why many re-renders cost very little.',
      checks: [
        {
          id: 'what-triggers-render',
          question: 'What makes a React component render again? Does a change in props cause it?',
          answer:
            'Its own state changing, its parent rendering, or a context it reads changing. Props are not a trigger by themselves: they change because the parent rendered, and the child would render even if they were the same, unless it is memoized.',
          points: [
            'Own state update',
            'Parent rendered, even with identical props',
            'A context value it reads changed',
            'memo or the React Compiler can skip the parent-caused render',
          ],
        },
        {
          id: 'render-vs-commit',
          question: 'What is the difference between the render phase and the commit phase?',
          answer:
            'In the render phase React calls components and works out what changed. It has no visible effect and can be repeated or discarded, so it must be pure. In the commit phase React applies the changes to the DOM, attaches refs and runs layout effects, all in one synchronous step.',
          points: [
            'Render calls components and compares output',
            'Render can be interrupted, repeated or discarded',
            'Commit mutates the DOM and is not interrupted',
            'Side effects do not belong in render',
          ],
        },
      ],
    },
    {
      id: 'state-snapshot',
      title: 'State is a snapshot',
      level: 'core',
      gist: 'Each render sees its own fixed copy of state, and setting state asks for another render instead of changing the variable.',
      body: [
        'Calling `setCount(count + 1)` does not change `count`. It queues an update and asks React to render again. Until then, every function created in this render keeps reading the value from this render. That includes a timer that fires ten seconds later.',
        'React **batches** updates. It waits until the event handler finishes, processes the queue and renders once. Since React 18 this also applies in promises, timeouts and native event handlers.',
        'When the next value depends on the previous one, pass a function: `setCount(c => c + 1)`. React runs queued functions in order, each receiving the result of the one before.',
        'React compares old and new state with `Object.is`. If you mutate an object and set the same reference, React sees no change and can skip the render. Create a new object or array instead.',
      ],
      example: {
        title: 'Three calls, one increment',
        lang: 'tsx',
        code: `function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
  console.log(count);
}`,
        note: 'If count is 0, all three calls ask for 1 and the log prints 0. With setCount(c => c + 1) three times, the next render shows 3.',
      },
      trap: 'Reading state right after setting it and concluding that "setState is asynchronous". Waiting would not help: the variable belongs to this render and never changes. Compute the next value in a local variable if you need it now.',
      checks: [
        {
          id: 'triple-set-state',
          question:
            '`count` is 0 and a click handler calls `setCount(count + 1)` three times. What is shown next, and how do you make it 3?',
          answer:
            'It shows 1. All three calls read `count` from the same render, so each one asks for 1. Use the updater form, `setCount(c => c + 1)`: React applies the queued functions in order and the next render shows 3.',
          points: [
            'Shows 1',
            'All three closures read the same snapshot',
            'Updater functions run in sequence on the pending value',
          ],
        },
        {
          id: 'mutated-state',
          question:
            'You push to an array in state and call the setter with it. Why might nothing change on screen?',
          answer:
            'React compares with `Object.is`, and the array is the same reference as before, so React can skip the render. Pass a new array, such as `[...items, item]`. Mutation also breaks memoized children and anything holding the previous value.',
          points: [
            'Comparison is by reference with Object.is',
            'Same reference means React may bail out',
            'Copy, then set',
          ],
        },
      ],
    },
    {
      id: 'identity-and-keys',
      title: 'Identity, reconciliation and keys',
      level: 'core',
      gist: 'React keeps a component’s state for as long as the same type stays at the same position, and a key replaces position as the identity.',
      body: [
        'State does not live inside your function. React holds it, attached to a place in the tree. When two renders put the **same component type in the same place**, React treats it as the same instance and keeps its state. A different type in that place unmounts the old subtree, with all its state, and mounts a new one.',
        'Comparing two arbitrary trees exactly is expensive, so React uses two rules that make it linear: different types produce different trees, and keys identify children among their siblings.',
        'In a list, position is a bad identity because items move. A **key** says which item is which. It has to be stable between renders and unique among siblings, so use an ID from your data. An index is fine only for a list that never reorders, filters or inserts.',
        'Keys work outside lists too. Changing a key on purpose resets a component: `<Profile key={userId} />` starts fresh for each user without an effect that clears state.',
      ],
      example: {
        title: 'What an index key does',
        lang: 'tsx',
        code: `{todos.map((todo, i) => (
  <li key={i}>
    {todo.title} <input />
  </li>
))}`,
        note: 'Delete the first todo and the second one now has key 0. React keeps the first row’s input and changes its label, so text typed for one item shows up beside another.',
      },
      trap: 'Using `key={Math.random()}` to silence the warning. Every render then creates a new identity, so every row unmounts, loses focus and state, and is rebuilt.',
      checks: [
        {
          id: 'index-key-bug',
          question:
            'Why does using the array index as a key cause bugs, and when is it acceptable?',
          answer:
            'The key is the item’s identity. After an insert, delete or sort, an index points to a different item, so React hands one row’s state and DOM to another. It is acceptable for a static list whose items have no state and never change order.',
          points: [
            'Key means identity among siblings',
            'State and DOM follow the key, not the data',
            'Fails on insert, delete, sort or filter',
            'Fine for static lists',
          ],
        },
        {
          id: 'reset-with-key',
          question:
            'A profile form keeps the previous user’s draft when you switch users. What is the cleanest fix?',
          answer:
            'Give the form `key={userId}`. A new key is a new identity, so React unmounts the old form and mounts a fresh one with initial state. Resetting fields in an effect renders once with stale data first and breaks each time someone adds a field.',
          points: [
            'Same type and position keeps state',
            'A new key forces a fresh mount',
            'Better than resetting state in an effect',
          ],
        },
      ],
    },
    {
      id: 'rules-of-hooks',
      title: 'How hooks work and why order matters',
      level: 'core',
      gist: 'React matches hooks to their stored values by call order, so every render must call the same hooks in the same order.',
      body: [
        'A hook call has no name React can see. For each component instance React keeps a list of hook records, and on every render it walks the list in step with your calls: first `useState` gets the first record, and so on.',
        'If a hook sits behind a condition, a loop or an early return, a later render can make a different number of calls and every hook after it reads the wrong record. So hooks go at the top level of a component or of another hook.',
        'A **custom hook** is a function whose name starts with `use` and that calls other hooks. It shares logic, not state: two components calling `useOnline()` each get their own state.',
        'The one exception is `use`, added in React 19. It reads a promise or a context, and it may be called inside conditions and loops because it does not rely on a stored slot.',
      ],
      trap: 'Expecting a custom hook to share state between components. Each call creates its own. To share, lift the state up, put it in context or use an external store.',
      checks: [
        {
          id: 'hooks-order',
          question: 'Why can’t you call a hook inside an `if`?',
          answer:
            'React identifies hooks only by the order they are called in. If a condition skips one, the hooks after it line up with the wrong stored values. Put the condition inside the hook, or split the component.',
          points: [
            'State is stored in a per-instance list',
            'Matched by call order, not by name',
            'Skipping one shifts all later hooks',
          ],
        },
        {
          id: 'custom-hook-state',
          question: 'Two components call the same custom hook. Do they share state?',
          answer:
            'No. A custom hook reuses the logic, and each call gets its own state, as if you had pasted the code into both components. Sharing needs lifted state, context or an external store.',
          points: ['Reuses logic, not state', 'Each call is independent', 'Name a way to share'],
        },
      ],
    },
    {
      id: 'effects',
      title: 'Effects synchronize with the outside world',
      level: 'core',
      gist: 'An effect keeps something outside React, such as a connection or a subscription, in step with the current props and state.',
      body: [
        'React runs an effect after the commit. When a dependency changes, it runs the cleanup from the previous render and then the new effect. It runs the last cleanup on unmount. Read it as "start synchronizing" and "stop synchronizing", not as mount and update events.',
        'The dependency array is not a schedule you choose. It lists every reactive value the effect reads: props, state and anything computed from them. Leaving one out gives the effect a **stale closure**, a function that still sees an old render’s values.',
        'In development, Strict Mode mounts, unmounts and mounts each component again. If that breaks something, the cleanup is missing or incomplete.',
        '`useLayoutEffect` runs after the DOM changes but before the browser paints, and it blocks the paint. Use it to measure layout and correct it without a flicker. Use `useEffect` for the rest.',
      ],
      example: {
        title: 'Fetching without a race',
        lang: 'tsx',
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/search?q=\${encodeURIComponent(query)}\`, {
    signal: controller.signal,
  })
    .then((res) => res.json())
    .then(setResults)
    .catch((err) => {
      if (err.name !== 'AbortError') setError(err);
    });
  return () => controller.abort();
}, [query]);`,
        note: 'Responses can arrive out of order. The cleanup cancels the request for the old query, so a slow early response cannot overwrite a newer one.',
      },
      trap: 'Silencing the dependency lint rule. The effect keeps running with old values and fails only in some orders of events. Move the function into the effect, use an updater function, or use `useEffectEvent` for logic that should read the latest value without re-running the effect.',
      checks: [
        {
          id: 'search-race',
          question:
            'A search box sometimes shows results for an earlier query. What is happening and how do you fix it?',
          answer:
            'Requests finish out of order, and an older response sets state after a newer one. Cancel or ignore the old request in the effect’s cleanup, with an `AbortController` or an `ignore` flag. Debouncing sends fewer requests but does not remove the race.',
          points: [
            'Responses arrive out of order',
            'Cleanup aborts or ignores the previous request',
            'Debounce alone does not fix it',
            'A data library handles this for you',
          ],
        },
        {
          id: 'strict-mode-double',
          question: 'Why do effects run twice in development, and what should you do about it?',
          answer:
            'Strict Mode mounts each component, unmounts it and mounts it again to show missing cleanup. Do not block the second run with a ref. Return a cleanup that undoes the effect, so that running it twice looks the same as once. Production runs it once.',
          points: [
            'Development only',
            'Stress-tests cleanup',
            'Fix the cleanup, do not suppress it',
          ],
        },
        {
          id: 'effect-vs-layout-effect',
          question: 'When do you need `useLayoutEffect` instead of `useEffect`?',
          answer:
            'When you have to read layout and change it before the user sees the frame, such as positioning a tooltip from its measured height. It runs after the DOM changes and before paint, and it delays the paint, so keep it short.',
          points: ['Runs before paint', 'Measure, then correct', 'It blocks painting'],
        },
      ],
    },
    {
      id: 'state-design',
      title: 'Designing state',
      level: 'core',
      gist: 'Store the least you can, compute the rest during render, and keep each piece in the closest component that needs it.',
      body: [
        'If a value can be calculated from props or other state, it is not state. Calculate it during render. Copying it into state with an effect renders twice and can show the old value in between.',
        'Prefer one value that rules out nonsense. `status: "idle" | "loading" | "error" | "done"` cannot be loading and failed at once, but `isLoading` and `isError` can.',
        'When two components need the same value, move it to their closest common parent and pass it down. The parent is then the **single source of truth**. An input whose value comes from state is **controlled**. One that keeps its own value in the DOM, which you read when needed, is **uncontrolled**.',
        'Reach for `useReducer` when several updates touch the same state or the next state depends on what happened. It puts the transitions in one function you can test without a component.',
      ],
      example: {
        title: 'Derived, not stored',
        lang: 'tsx',
        code: `function Todos({ todos, filter }: Props) {
  const visible = todos.filter((t) => matches(t, filter));
  return <List items={visible} />;
}`,
        note: 'There is no visible state and no effect, so the list can never be out of step with todos or filter.',
      },
      trap: 'Copying a prop into state with `useState(props.value)` and expecting it to follow the prop. The argument is used only on the first render. Use the prop directly, or give the component a key.',
      checks: [
        {
          id: 'need-an-effect',
          question: 'When do you not need an effect?',
          answer:
            'When you are computing something from props or state: do it during render. And when something happens because the user did something: do it in the event handler. Effects are for synchronizing with a system outside React because the component is on screen.',
          points: [
            'Derived data belongs in render',
            'User actions belong in event handlers',
            'Effects are for external systems',
          ],
        },
        {
          id: 'controlled-vs-uncontrolled',
          question:
            'Controlled or uncontrolled inputs: what is the difference and how do you choose?',
          answer:
            'A controlled input takes its value from state and reports changes, so you can validate, format or disable as the user types. An uncontrolled input keeps its value in the DOM and you read it on submit, which is less code and renders less. Choose controlled when the UI has to react to each keystroke.',
          points: [
            'Who owns the value: React state or the DOM',
            'Controlled for live validation and dependent UI',
            'Uncontrolled for simple forms and FormData',
          ],
        },
      ],
    },
    {
      id: 'refs',
      title: 'Refs and leaving React',
      level: 'core',
      gist: 'A ref holds a value that survives renders without causing one, most often a DOM node.',
      body: [
        '`useRef` returns the same object on every render, and changing `ref.current` does not schedule a render. Use it for things the output does not depend on: a timer ID, a DOM node, an instance of a non-React widget.',
        'If the screen should change when the value changes, it is state. Do not read or write `ref.current` while rendering, because React does not track it and the output stops being predictable.',
        'Since React 19 a function component receives `ref` as an ordinary prop, so new code does not need `forwardRef`. A ref callback may also return a cleanup function. `useImperativeHandle` limits what a parent can do to a few named methods, such as `focus`.',
      ],
      table: {
        columns: ['', 'State', 'Ref'],
        rows: [
          ['Changing it renders', 'Yes', 'No'],
          ['Value inside one render', 'Fixed snapshot', 'Latest, mutable'],
          ['Read during render', 'Yes', 'No'],
          ['Typical use', 'Anything shown on screen', 'DOM nodes, timers, widgets'],
        ],
      },
      trap: 'Keeping something visible in a ref to avoid a render. The screen shows the old value until something unrelated renders the component.',
      checks: [
        {
          id: 'ref-vs-state',
          question: 'How do you decide between `useRef` and `useState`?',
          answer:
            'Ask whether the output depends on it. If it does, use state, so a change renders. If it only has to be remembered, like a timer ID or a DOM node, use a ref: it persists, changes immediately and does not render.',
          points: [
            'Both persist between renders',
            'Only state triggers a render',
            'Do not read refs while rendering',
          ],
        },
      ],
    },
    {
      id: 'context-and-stores',
      title: 'Context and external stores',
      level: 'production',
      gist: 'Context passes a value down without props, and every component that reads it renders when the value changes.',
      body: [
        'Context solves passing, not state management. It has no way to subscribe to part of a value. If a provider holds `{ user, theme, cart }`, a change to the cart renders components that only read the theme.',
        '`memo` does not stop this, because a context change reaches consumers directly. The usual fixes are to split contexts by how often they change, to separate state from its setters, and to keep the provider’s value stable so that it does not become a new object each time the parent renders.',
        'It suits values that change rarely and are read widely: theme, locale, the signed-in user. For values that change often, use a store whose hook takes a selector, such as Zustand or Redux. A component then renders only when its selected slice changes.',
        'Libraries connect a store with `useSyncExternalStore`. It subscribes and guarantees that one render never shows two different versions of the store, which is called **tearing**.',
      ],
      example: {
        title: 'Split by how often it changes',
        lang: 'tsx',
        code: `const CartContext = createContext<Cart | null>(null);
const CartDispatchContext = createContext<Dispatch<CartAction> | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, emptyCart);
  return (
    <CartDispatchContext value={dispatch}>
      <CartContext value={cart}>{children}</CartContext>
    </CartDispatchContext>
  );
}`,
        note: 'dispatch never changes, so an "Add to cart" button that reads only the dispatch context does not render when the cart does.',
      },
      trap: 'Passing `value={{ user, logout }}` inline. Each render of the provider makes a new object, and every consumer renders with it even though nothing changed.',
      checks: [
        {
          id: 'context-rerenders',
          question: 'A context update makes the whole app render. Why, and what are your options?',
          answer:
            'Every component that reads a context renders when its value changes, and `memo` cannot prevent it. Split the context by update frequency, separate state from dispatch, keep the value stable, or move fast-changing state to a store with selectors.',
          points: [
            'All consumers render on a new value',
            'memo does not block context',
            'Split contexts and stabilize the value',
            'Selector-based store for hot state',
          ],
        },
        {
          id: 'context-vs-redux',
          question: 'When is context enough, and when do you want a state library?',
          answer:
            'Context is enough for values that change rarely and are read in many places, like theme or the current user. Choose a library when state changes often, when components need only slices of it, or when you want tooling for history and debugging. Data from the server is a third case: use a query cache.',
          points: [
            'Context passes values; it does not select',
            'Update frequency and slices decide',
            'Server data belongs in a query cache',
          ],
        },
      ],
    },
    {
      id: 'performance',
      title: 'Making slow renders fast',
      level: 'production',
      gist: 'Measure first, then change the structure so that less renders, and memoize only what is still slow.',
      body: [
        'Start with the React DevTools Profiler, on a production build with a slowed-down CPU. It shows which components rendered, why, and how long they took. If the time is going into layout or paint, React is not the problem.',
        'Structural fixes cost nothing to maintain. **Move state down** so that a keystroke renders one input and not the page. **Pass the expensive part as `children`**: those elements were created by a parent that did not render, so React skips them. For long lists, render only the visible rows.',
        '`memo` skips a component when its props are shallowly equal. One inline object, array or function breaks it, which is why `useMemo` and `useCallback` exist: they keep references stable. On their own they do not stop anything from rendering.',
        'The **React Compiler** adds this memoization at build time for code that follows the rules of React, so new code needs far fewer manual calls. It does not fix a slow algorithm, a 10,000-row table or state kept too high.',
      ],
      example: {
        title: 'Composition instead of memo',
        lang: 'tsx',
        code: `function ColorPicker({ children }: { children: ReactNode }) {
  const [color, setColor] = useState('red');
  return (
    <div style={{ color }}>
      <input value={color} onChange={(e) => setColor(e.target.value)} />
      {children}
    </div>
  );
}

<ColorPicker>
  <SlowChart />
</ColorPicker>`,
        note: 'Typing renders ColorPicker, but children is the same element as last time, so SlowChart is skipped without memo.',
      },
      trap: 'Wrapping everything in `useCallback`. If the child is not memoized, the stable reference has no effect and you have added a dependency array to maintain.',
      checks: [
        {
          id: 'slow-typing',
          question:
            'Typing in a filter box on a large dashboard feels slow. How do you investigate and fix it?',
          answer:
            'Record it with the Profiler to see what renders per keystroke and whether the time is in React or in layout. Then move the input’s state down, pass heavy parts as children, and virtualize long lists. If filtering is still slow, defer it with `useDeferredValue`. Measure again on a throttled CPU.',
          points: [
            'Measure before changing',
            'Colocate state or use children',
            'Virtualize long lists',
            'Defer the expensive update',
            'Verify with a second measurement',
          ],
        },
        {
          id: 'usememo-usecallback',
          question:
            'What do `memo`, `useMemo` and `useCallback` each do, and when are they useless?',
          answer:
            '`memo` skips a component whose props are shallowly equal. `useMemo` caches a value and `useCallback` caches a function, so their references stay the same. They are useless when nothing depends on the reference: no memoized child, no dependency array and no costly calculation.',
          points: [
            'memo is for components, by shallow props',
            'useMemo is for values, useCallback for functions',
            'They only help when a reference matters',
            'The React Compiler automates most of it',
          ],
        },
      ],
    },
    {
      id: 'concurrent-rendering',
      title: 'Transitions, deferred values and Suspense',
      level: 'production',
      gist: 'React can prepare an update in the background and drop it if something more urgent arrives, so typing stays responsive.',
      body: [
        'Not every update is equally urgent. The character you typed should appear at once. The 5,000 filtered rows can follow. Wrapping an update in `startTransition` marks it as **non-urgent**: React renders it in small slices, keeps showing the current screen, and abandons the work if a newer update makes it obsolete.',
        '`useDeferredValue` does the same when you have a value but not its setter. It returns the old value first and renders again with the new one in the background. The slow component must be memoized, or it renders both times anyway.',
        '**Suspense** shows a fallback while something inside it is not ready: lazy code, a promise read with `use`, or data from a framework that supports it. An effect that fetches does not trigger it. Inside a transition, React keeps content that is already on screen visible instead of replacing it with the fallback.',
        'This is not the same as debouncing. A debounce waits a fixed time and then blocks the main thread. A deferred render starts right away and gives way to input.',
      ],
      example: {
        title: 'Keep the input responsive',
        lang: 'tsx',
        code: `const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
const isStale = query !== deferredQuery;

return (
  <>
    <input value={query} onChange={(e) => setQuery(e.target.value)} />
    <div style={{ opacity: isStale ? 0.6 : 1 }}>
      <SlowResults query={deferredQuery} />
    </div>
  </>
);`,
        note: 'SlowResults must be wrapped in memo. It then skips the urgent render, where deferredQuery has not changed yet.',
      },
      trap: 'Putting the input’s own state update in a transition. The text field then lags behind the keyboard, because you marked the urgent update as the one that can wait.',
      checks: [
        {
          id: 'deferred-vs-debounce',
          question: 'How is `useDeferredValue` different from debouncing?',
          answer:
            'A debounce waits for a pause of fixed length, then runs one blocking update. A deferred value starts rendering at once in the background, can be interrupted by the next keystroke, and adapts to the device’s speed. To send fewer network requests you still need a debounce.',
          points: [
            'No fixed delay',
            'Interruptible background render',
            'Helps rendering, not network traffic',
            'The child has to be memoized',
          ],
        },
        {
          id: 'what-suspends',
          question: 'What makes a Suspense boundary show its fallback?',
          answer:
            'A component inside it that suspends while rendering: code loaded with `lazy`, a pending promise read with `use`, or a data library or framework built for Suspense. Fetching in an effect does not, because the component has already rendered.',
          points: [
            'lazy, use, or a Suspense-aware data source',
            'Effects do not suspend',
            'The nearest boundary above shows the fallback',
          ],
        },
      ],
    },
    {
      id: 'server-components',
      title: 'Server components and hydration',
      level: 'production',
      gist: 'Server components run only on the server and send their output, and client components are the parts that ship JavaScript and hydrate.',
      body: [
        'A **server component** can read a database or a secret directly, and none of its code reaches the browser. It has no state, effects or event handlers. A framework such as Next.js makes it the default.',
        '`"use client"` marks a boundary. That file and everything it imports go into the client bundle. The name misleads people: client components are also rendered to HTML on the server for the first load. They then **hydrate**, which means React attaches to the existing HTML and makes it interactive.',
        'Props that cross from server to client must be serializable, so you cannot pass an ordinary function. You can pass server-rendered elements as `children`, which lets a client component wrap server content.',
        'Hydration expects the first client render to match the server HTML. Reading `window`, the current time, a random number or the user’s locale during render breaks that.',
      ],
      table: {
        columns: ['', 'Server component', 'Client component'],
        rows: [
          ['Runs', 'On the server only', 'On the server for first HTML, then in the browser'],
          ['Adds JavaScript', 'No', 'Yes'],
          ['State, effects, events', 'No', 'Yes'],
          ['Direct database access', 'Yes', 'No'],
        ],
      },
      trap: 'Adding `"use client"` at the top of a layout because one button needs a click handler. Everything it imports joins the bundle. Move the boundary down to the button.',
      checks: [
        {
          id: 'ssr-vs-rsc',
          question: 'How do server components differ from server-side rendering?',
          answer:
            'Server-side rendering turns components into HTML for the first load, and then the same components ship to the browser and hydrate. Server components never ship: only their output is sent, and they do not hydrate. Frameworks use both together.',
          points: [
            'SSR produces HTML; code still ships and hydrates',
            'Server component code stays on the server',
            'They are complementary',
          ],
        },
        {
          id: 'hydration-mismatch',
          question: 'What causes a hydration mismatch, and how do you fix one?',
          answer:
            'The first client render differs from the server’s HTML, usually because render reads `window`, the time, a random value or the locale. Render the same thing on both sides, then update in an effect, or pass the value down from the server. `useId` covers generated IDs.',
          points: [
            'The first client render must match the HTML',
            'Common causes: window, dates, random, locale',
            'Render a stable value, then update after mount',
          ],
        },
      ],
    },
    {
      id: 'actions-and-forms',
      title: 'Actions, forms and optimistic updates',
      level: 'production',
      gist: 'React 19 can run an async function for you and track its pending state, its result and its errors.',
      body: [
        'An **action** is an async function that runs in a transition. Pass one to `<form action={save}>` and React calls it with the `FormData`, then resets the uncontrolled fields when it succeeds.',
        '`useActionState` wraps an action and returns its latest result, a function to give the form, and whether it is pending. `useFormStatus` tells a child, such as a submit button, that its parent form is submitting.',
        '`useOptimistic` shows the expected result straight away. When the action ends, React shows the real state again, so a failure rolls back without extra code. You still have to tell the user it failed.',
        'With a server function, marked `"use server"`, the same form can submit before the JavaScript has loaded. Treat every server function as a public endpoint: check permission and validate input inside it.',
      ],
      example: {
        title: 'A form with errors and a pending state',
        lang: 'tsx',
        code: `const [error, submit, isPending] = useActionState(
  async (_previous: string | null, form: FormData) => {
    const result = await renameUser(String(form.get('name')));
    return result.ok ? null : result.message;
  },
  null,
);

return (
  <form action={submit}>
    <input name="name" required />
    <button disabled={isPending}>Save</button>
    {error && <p role="alert">{error}</p>}
  </form>
);`,
        note: 'There is no loading flag, no preventDefault and no controlled input. The returned value is the next error.',
      },
      trap: 'Trusting a server function because only your own form calls it. It is an HTTP endpoint, and anyone can send it any arguments.',
      checks: [
        {
          id: 'optimistic-update',
          question:
            'How do you build an optimistic "like" button, and what happens when the request fails?',
          answer:
            'Show the new state immediately with `useOptimistic` inside the action, then await the request and update the real state. If it fails, the optimistic value is dropped when the action ends and the real state shows again. Tell the user, and make the request safe to retry.',
          points: [
            'Show the expected state at once',
            'The real state wins when the action finishes',
            'Report the failure',
            'Repeated clicks and retries must be safe',
          ],
        },
      ],
    },
    {
      id: 'errors',
      title: 'Error boundaries',
      level: 'production',
      gist: 'An error boundary catches errors thrown while rendering below it and shows a fallback instead of an empty page.',
      body: [
        'If a component throws while rendering and nothing catches it, React removes the whole tree. An **error boundary** limits the damage to one part of the page. It is still a class component, with `getDerivedStateFromError` for the fallback and `componentDidCatch` for logging, so most teams use the `react-error-boundary` package.',
        'It catches errors in rendering, in lifecycle methods and effects, and in actions run in a transition. It does **not** catch errors in event handlers, in timers or promises you started yourself, or in the boundary itself. Handle those with `try`/`catch` and state.',
        'Place boundaries where the page can keep working without the piece that failed: around a route, a widget or a chat panel. Give the user a way to retry, and reset the boundary when they navigate, for example with a key.',
      ],
      trap: 'Putting one boundary around the whole app and calling it done. One broken chart then replaces the entire product with an error page.',
      checks: [
        {
          id: 'boundary-limits',
          question: 'Which errors does an error boundary not catch?',
          answer:
            'Errors in event handlers, in asynchronous code outside a transition such as a `setTimeout` callback, and in the boundary itself. It catches what is thrown while rendering, in effects and in transition actions below it. Handle the rest with `try`/`catch` and show it from state.',
          points: [
            'Not event handlers',
            'Not timers or your own promises',
            'Not its own errors',
            'Handle those with try/catch and state',
          ],
        },
      ],
    },
    {
      id: 'server-state',
      title: 'Data from the server is a cache',
      level: 'staff',
      gist: 'Server data is a copy of something you do not own, so it needs caching, invalidation and a policy for being out of date.',
      body: [
        'State such as "is the menu open" belongs to the browser. A list of orders belongs to the server and can change without you. Keeping it in a global store means writing your own caching, deduplication, retries and refetching.',
        'A query library such as TanStack Query treats each request as a cache entry with a key. Two components that ask for the same key share one request. Data has a time after which it counts as **stale**, and stale data is shown while a fresh copy loads.',
        'After a mutation you either **invalidate** the affected keys, which is simple and always correct, or write the response into the cache, which is faster but means you must know every list the item appears in.',
        'Fetch as high as you can. When a child starts its request only after its parent’s has finished, you have a **waterfall**. Route loaders and server components start them together.',
      ],
      trap: 'Copying query results into `useState` so that you can edit them. You now have two sources of truth, and refetches stop reaching the screen. Keep only the user’s edits in state.',
      checks: [
        {
          id: 'server-vs-client-state',
          question: 'Why shouldn’t you keep API data in a global client store?',
          answer:
            'You do not own it: it can change on the server, so it is a cache. A store makes you write staleness, deduplication, retries and invalidation yourself. A query library provides them, and what remains as real client state is usually small.',
          points: [
            'Server data is a cache of remote state',
            'Needs staleness, deduplication and invalidation',
            'Client state is what is left',
          ],
        },
        {
          id: 'fetch-waterfall',
          question: 'What is a request waterfall in a React app, and how do you remove it?',
          answer:
            'Requests that wait for each other without needing to, typically because a child fetches only after its parent has loaded and rendered it. Start them together: fetch in a route loader or server component, use `Promise.all`, or prefetch on hover. Keep a sequence only when one request needs the other’s result.',
          points: [
            'Fetching on render makes children wait',
            'Hoist fetches to the route or server',
            'Run independent requests in parallel',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Most effects are a sign of misplaced logic',
      detail:
        'When you review React code, look at the effects first. If one only sets state, that value can usually be computed during render or set in the event handler, and removing it often removes a bug nobody had traced yet.',
    },
    {
      title: 'Where state lives decides how fast the app is',
      detail:
        'Two apps with identical components can feel completely different because one keeps the search text in the page and the other in the search box. Moving state is usually a smaller change than memoizing and lasts longer.',
    },
    {
      title: 'Interviewers listen for the reason, not the rule',
      detail:
        '"Don’t use the index as a key" is a rule. "The key is the identity React attaches state to" is a reason, and it lets you answer the follow-up you have not heard before.',
    },
  ],
};
