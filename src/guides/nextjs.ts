import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'nextjs',
  reviewed: '2026-12',
  scope: 'Next.js 16.5 with the App Router, and what differs in 14 and 15',
  model:
    'A route is a tree of components that runs on the server, and only the parts you mark are sent to the browser as code. For each part of the tree one question decides everything: can the server produce it before the request arrives, or does it need the request? What can be produced early is stored and sent at once, the rest is streamed behind it. Rendering modes, caches and most bugs follow from that question.',
  concepts: [
    {
      id: 'app-router',
      title: 'Routes, layouts and special files',
      level: 'core',
      gist: 'Folders make the URL, and files with fixed names add the page, the shared frame, the loading state and the error state.',
      body: [
        'In the `app` folder each folder is a part of the URL. A route exists only if the folder has a `page.tsx`, so components and tests can live next to it. `[id]` is a parameter, and `(shop)` groups files without appearing in the URL.',
        'A `layout.tsx` wraps all the pages below it. When you move between those pages, the layout **stays**: it is not rendered again, and its state is kept. That is why a layout does not receive `searchParams`. They would soon be out of date.',
        '`loading.tsx` and `error.tsx` are shortcuts. Next.js puts the page inside a `<Suspense>` with the first and inside an error boundary with the second. Neither covers the layout **in the same folder**, because that layout is outside them. Errors there go to the boundary one level up, and for the root layout to `global-error.tsx`.',
        'In production, an error from a Server Component reaches the browser with a generic message and a `digest`. Search the server logs for that value to find the real error.',
      ],
      table: {
        columns: ['File', 'What it does'],
        rows: [
          ['`page.tsx`', 'The content of a route, makes the URL public'],
          ['`layout.tsx`', 'Shared frame that survives navigation'],
          ['`loading.tsx`', 'Fallback while the page loads'],
          ['`error.tsx`', 'Client Component shown when the page throws'],
          ['`not-found.tsx`', 'Shown after `notFound()`'],
          ['`route.ts`', 'An HTTP endpoint in place of a page'],
        ],
      },
      trap: 'Checking the login only in a layout. The layout does not run again on every navigation, and a page or action can be requested on its own. Put the check where the data is read.',
      checks: [
        {
          id: 'layout-search-params',
          question:
            'Why does a layout not get `searchParams`, and how do you show the active filter in a sidebar that lives in the layout?',
          answer:
            'A layout is not rendered again when you navigate between its pages, so a value from the URL would go stale. Put the part that depends on the URL into a small Client Component and read it there with `useSearchParams` or `usePathname`. Client Components update when the URL changes. The layout itself stays on the server.',
          points: [
            'Layouts are kept during navigation',
            'URL values in them would be out of date',
            'Read them in a small Client Component',
          ],
        },
        {
          id: 'error-boundary-scope',
          question:
            'You have an `error.tsx`, but when the layout next to it throws, a different error page appears. Why?',
          answer:
            '`error.tsx` wraps the page and everything nested below it, but not the layout in the same folder. That layout sits outside the boundary, so its error goes to the nearest `error.tsx` further up. For the root layout there is `global-error.tsx`, which has to render its own `html` and `body`.',
          points: [
            'The boundary sits inside the layout of its folder',
            'Errors move up to the parent boundary',
            'global-error covers the root layout',
          ],
        },
      ],
    },
    {
      id: 'server-and-client-components',
      title: 'Server and Client Components',
      level: 'core',
      gist: '`use client` marks a border in the import graph: that file and everything it imports are sent to the browser.',
      body: [
        'Components are **Server Components** by default. They run only on the server, can be `async`, can read a database, and their code is never sent. They have no state, no effects and no event handlers.',
        '`use client` at the top of a file starts the client part. Everything the file imports goes into the bundle too. The name misleads: Client Components also run on the server to produce the first HTML, and then the browser **hydrates** them, that is, attaches the handlers.',
        'The border follows imports, not nesting. A Client Component can **show** a Server Component that it receives as `children`, because the server has already rendered it. So a client-side tab bar or a modal can wrap server content.',
        'Whatever you pass across the border is written into the page as data. It has to be serializable, and anyone can read it in the page source. Pass the fields you need and not the whole database row. The `server-only` package makes the build fail if a server file ends up on the client.',
      ],
      example: {
        title: 'A client frame around server content',
        lang: 'tsx',
        code: `// panel.tsx
'use client';
import { useState, type ReactNode } from 'react';

export function Panel({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && children}
    </section>
  );
}

// page.tsx, a Server Component
export default function Page() {
  return (
    <Panel>
      <Orders />
    </Panel>
  );
}`,
        note: 'Orders can query the database. Panel never imports it, so its code stays on the server and only the result is sent.',
      },
      trap: 'Adding `use client` to a layout or a file high up, because one button needs a click handler. Everything it imports moves to the client. Put the directive on the smallest interactive part.',
      checks: [
        {
          id: 'server-inside-client',
          question: 'Can a Client Component contain a Server Component?',
          answer:
            'It cannot import one, because an import pulls the file into the client bundle. But it can receive one as `children` or another prop from a Server Component above it. The server renders that part first and passes the result. This way a modal or tabs can stay interactive while their content remains on the server.',
          points: [
            'The border follows imports',
            'Pass server content as children',
            'The client gets the result, not the code',
          ],
        },
        {
          id: 'secret-in-props',
          question:
            'A Server Component passes a `user` object to a Client Component that shows only the name. What is the risk?',
          answer:
            'All props that cross the border are serialized into the page, including fields that are never displayed. An email, a role or a password hash can be read in the source. Select only the needed fields in a data access layer that returns small objects, and mark that module with `server-only`.',
          points: [
            'Props are visible in the page source',
            'Return only the fields that are needed',
            'Central data access layer',
            'server-only protects against wrong imports',
          ],
        },
      ],
    },
    {
      id: 'rendering',
      title: 'Static, dynamic and partial prerendering',
      level: 'core',
      gist: 'A route is rendered ahead of time unless something in it needs the request, and with Cache Components that is decided for each part.',
      body: [
        'If the server can render without knowing the request, it does so at build time and serves the result to everyone. That is **static** rendering. If the code reads `cookies()`, `headers()` or `searchParams`, the output depends on the request, so it is rendered each time. That is **dynamic** rendering.',
        'In the older model one such call makes the **whole route** dynamic. A single `cookies()` in the header turns a product page that could be stored into one that is rendered for each visitor.',
        'With **Cache Components**, the default for new projects since 16.4, the decision is made for each part. Next.js prerenders everything it can into a **static shell**. Parts that need the request are wrapped in `<Suspense>`. Their fallback is in the shell, and the real content is streamed in the same response. This is Partial Prerendering.',
        'The build output shows the result for each route: `○` is static, `◐` partially prerendered, `ƒ` dynamic. Compare this list in code review. A route that changes its symbol is easy to miss in the code.',
      ],
      example: {
        title: 'One page, two kinds of content',
        lang: 'tsx',
        code: `import { Suspense } from 'react';
import { cookies } from 'next/headers';

async function Greeting() {
  const name = (await cookies()).get('name')?.value;
  return <p>Hello {name ?? 'guest'}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Shop</h1>
      <Suspense fallback={<p>Hello</p>}>
        <Greeting />
      </Suspense>
    </main>
  );
}`,
        note: 'With Cache Components the heading and the fallback are sent at once. Without the Suspense the build stops with an error about uncached data.',
      },
      trap: 'Reading `cookies()` in the root layout for a small detail such as the theme. In the older model every page of the site becomes dynamic.',
      checks: [
        {
          id: 'what-makes-dynamic',
          question:
            'A page used to be static and is now rendered for every request. What do you look for?',
          answer:
            'Something in its tree reads the request: `cookies()`, `headers()`, `searchParams`, or a fetch with `no-store`. In the older model one such call anywhere, also in a layout or a library, makes the route dynamic. I compare the symbols in the build output and look at what changed. Then I move the call into a small part behind `<Suspense>`, or to the client.',
          points: [
            'Request APIs and no-store make it dynamic',
            'It may be in a layout or a dependency',
            'The build output shows it',
            'Isolate the part or move it',
          ],
        },
        {
          id: 'partial-prerendering',
          question:
            'What does Partial Prerendering give you that neither static nor dynamic rendering could?',
          answer:
            'Both in one response. The shell with everything that is the same for all visitors is prerendered and arrives as fast as a static page. The personal parts are rendered per request and streamed into their places. Before, you had to choose for the whole route, or load the personal part from the browser with another request.',
          points: [
            'Decided per component, not per route',
            'Static shell first, then streamed parts',
            'One response, no additional request',
            'Suspense marks the border',
          ],
        },
      ],
    },
    {
      id: 'data-fetching',
      title: 'Data fetching and waterfalls',
      level: 'core',
      gist: 'Fetch data in the component that needs it, and start independent requests at the same time.',
      body: [
        'A Server Component can be `async`, so it reads its data directly, without an effect or a loading flag. It runs next to the database, so call your data function there. Calling your own Route Handler over HTTP only adds a round trip.',
        'You do not have to pass data down through many levels. The same `fetch` is sent **once per render**, even if five components call it. For a database client, wrap the function in `cache` from React to get the same effect. This memory lasts for one request only.',
        'The usual mistake is a **waterfall**: a second `await` that waits for the first without needing its result. Two calls of 300 milliseconds take 600 instead of 300. Start both, and then wait with `Promise.all`.',
        'A waterfall can also hide in the tree. A parent that awaits before it returns its children delays theirs too. Move the `await` into a child behind `<Suspense>`. A layout and its page are rendered in parallel, so they do not wait for each other.',
      ],
      example: {
        title: 'Start first, wait later',
        lang: 'tsx',
        code: `import { cache } from 'react';
import { db } from '@/lib/db';

export const getUser = cache((id: string) => db.user(id));

export async function Account({ id }: { id: string }) {
  const [user, orders] = await Promise.all([
    getUser(id),
    db.orders(id),
  ]);
  return <Profile user={user} orders={orders} />;
}`,
        note: 'Another component can call getUser with the same id in the same request, and the database is asked only once.',
      },
      trap: 'Using `Promise.all` for everything and letting the page wait for the slowest call. If one part is slow and not essential, give it its own `<Suspense>` instead.',
      checks: [
        {
          id: 'find-waterfall',
          question:
            'A page makes four requests of about 200 ms each and takes 800 ms on the server. How do you bring it down?',
          answer:
            'They run one after the other. I check which of them need an earlier result. The independent ones I start together with `Promise.all`, which brings those down to about 200 ms. Then I look for components that await before rendering children that fetch as well. Slow parts that are not essential go behind their own `<Suspense>`.',
          points: [
            'Find awaits that do not depend on each other',
            'Start them together',
            'Look for waterfalls between parent and child',
            'Stream the slow part',
          ],
        },
        {
          id: 'own-route-handler',
          question: 'Why should a Server Component not call your own `/api/products` with `fetch`?',
          answer:
            'It already runs on the server. The call goes out over HTTP and back into the same application, which costs time and serialization and loses the types. During the build it can fail, because no server is running yet. Move the logic into a function, and call that from both the component and the Route Handler.',
          points: [
            'An unnecessary round trip',
            'No server is running at build time',
            'Share a function instead',
          ],
        },
      ],
    },
    {
      id: 'streaming',
      title: 'Streaming and Suspense',
      level: 'core',
      gist: 'The server sends the finished parts of a page immediately and adds the slow parts to the same response later.',
      body: [
        'Without streaming, the slowest query decides when the user sees anything. With `<Suspense>`, the server sends the fallback and keeps the response open. When the data is ready it sends the HTML for that place, and a small script puts it in.',
        '`loading.tsx` does this for the whole page. Your own `<Suspense>` borders are finer. Put each one around something that makes sense alone, such as the reviews, and not around every line of text. Twenty spinners are worse than one.',
        'The **status code** goes out with the first bytes. If `notFound()` is called after that, the response is still 200, and Next.js adds a `noindex` tag. In the older model a check before the first `<Suspense>` gives a real 404. With Cache Components the shell is sent first in any case, so only the proxy can still answer with a 404.',
        'Keep the main heading and image outside, because a fallback delays them. Give the fallback the size of the real content, or the page will jump. If nothing streams in production, a proxy may be collecting the response. For nginx, send the header `X-Accel-Buffering: no`.',
      ],
      example: {
        title: 'The reviews may be late',
        lang: 'tsx',
        code: `async function Product({ id }: { id: string }) {
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <>
      <h1>{product.name}</h1>
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews productId={id} />
      </Suspense>
    </>
  );
}`,
        note: 'The heading waits only for the product. The skeleton appears with it, and the reviews replace the skeleton when their query is done.',
      },
      trap: 'Adding a `loading.tsx`, or switching to Cache Components, and not noticing that missing pages now answer with 200. Monitoring that counts 404 responses no longer sees them.',
      checks: [
        {
          id: 'not-found-with-200',
          question: '`notFound()` shows the right page, but the response has the status 200. Why?',
          answer:
            'The page was streaming already. The status is sent with the first bytes, here a fallback or the prerendered shell, and cannot be changed afterwards. Next.js adds a `noindex` tag, so search engines ignore the page. In the older model I can check before the first boundary. With Cache Components a real 404 has to come from the proxy.',
          points: [
            'The status goes out with the first bytes',
            'A fallback or the shell is sent early',
            'noindex is added instead',
            'Check before the first boundary, or in the proxy',
          ],
        },
        {
          id: 'placing-suspense',
          question: 'How do you decide where to put `<Suspense>` boundaries on a page?',
          answer:
            'I ask what the user needs first. That stays outside, including the largest image or heading. Around each slow and independent block I put one boundary, with a fallback of the same size. Things that belong together share a boundary, so that they appear together. If a query is fast, it gets none.',
          points: [
            'Main content stays outside',
            'One boundary per independent slow block',
            'The fallback has the same size',
            'Do not split too finely',
          ],
        },
      ],
    },
    {
      id: 'caching-layers',
      title: 'The caches, version by version',
      level: 'production',
      gist: 'There are caches on the server and in the browser, and their defaults changed in 15 and again with Cache Components.',
      body: [
        'In the older model four things can hold a copy. **Request memoization** lasts for one render. The **Data Cache** stores `fetch` results on the server, across requests and deployments. The **Full Route Cache** stores the finished HTML of static routes. The **Router Cache** in the browser stores what the user has visited or prefetched.',
        'Version 14 cached nearly everything unless you objected. That surprised many teams, so version 15 turned it around: `fetch`, `GET` Route Handlers and visited pages are no longer cached unless you ask.',
        'One detail still catches people out. A plain `fetch` on a page without request APIs runs **at build time**, because the page itself is static. "Not cached" means that it is not stored in the Data Cache. The HTML with the result is.',
        'With Cache Components there is one idea instead of many settings: no data is cached until you write `use cache`. The exports `dynamic`, `revalidate` and `fetchCache` go away. So ask first which version and which model a project uses, before you say anything about caching.',
      ],
      table: {
        columns: ['', '14', '15 and 16', '16 with Cache Components'],
        rows: [
          ['`fetch`', 'Cached', 'Not cached', 'Not cached'],
          [
            '`GET` Route Handler',
            'Cached',
            'Not cached',
            'Prerendered if it needs no request or uncached data',
          ],
          [
            'Visited page in the browser',
            'Reused for 30 s',
            'Fetched again',
            'Depends on `cacheLife`',
          ],
          [
            'How to cache',
            'It is the default',
            '`cache`, `revalidate`, `unstable_cache`',
            '`use cache`',
          ],
        ],
      },
      trap: 'Following an article without checking its version. Advice for 14 is mostly about switching caches off. In 15 the same page has no cache at all, and it is slow for a different reason.',
      checks: [
        {
          id: 'caching-defaults',
          question:
            'How did the caching defaults change from Next.js 14 to 15, and what changed again in 16?',
          answer:
            'In 14, `fetch`, `GET` handlers and visited pages were cached by default. In 15 they are not, and you opt in. Version 16 added Cache Components: with that option all data is dynamic, and you mark what may be stored with `use cache`. Since 16.4 it is on in new projects. Upgraded projects keep the older model until they switch.',
          points: [
            '14 caches unless you object',
            '15 caches only on request',
            '16 adds Cache Components with use cache',
            'Default for new projects since 16.4',
          ],
        },
        {
          id: 'uncached-but-frozen',
          question:
            'On 15, a page shows the exchange rate from the day of the deployment. The `fetch` has no cache option, so should it not be fresh?',
          answer:
            'The fetch is not stored, but the page is. Nothing in it needs the request, so Next.js rendered it once during the build and serves that HTML. Set a `revalidate` time, so that it is rebuilt regularly. If every request must see the current rate, use `cache: "no-store"` or `connection()`, which makes the route dynamic.',
          points: [
            'The route was prerendered',
            'The result is part of the stored HTML',
            'revalidate refreshes it regularly',
            'no-store makes the route dynamic',
          ],
        },
      ],
    },
    {
      id: 'cache-components',
      title: 'Cache Components and `use cache`',
      level: 'production',
      gist: '`use cache` stores the result of a function or component, and the key is made from everything the function receives.',
      body: [
        'Put `use cache` at the top of an async function, a component or a file. The result is stored, and the **key** consists of the function, its arguments and the outer variables it uses. Another `id` gives another entry, without you naming a key.',
        '`cacheLife("hours")` says how long the entry is good for, and `cacheTag("product-1")` gives it a name, so that you can throw it away. Without `cacheLife` it is refreshed after 15 minutes.',
        'Inside you cannot read `cookies()`, `headers()` or `searchParams`. The build stops with an error. This is protection: the result is shared, so it must not depend on something that is missing from the key. Read the value outside and pass it as an argument. Then it is part of the key, and every user gets an entry.',
        'Everything else has to be prerendered or sit behind `<Suspense>`. The default store is the memory of **one server process**. On serverless platforms it often does not survive until the next request. `use cache: remote` uses a shared store instead, at the price of a network call.',
      ],
      example: {
        title: 'The product is stored, the stock is not',
        lang: 'tsx',
        code: `import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';

async function getProduct(id: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(\`product-\${id}\`);
  return db.product(id);
}

async function Stock({ id }: { id: string }) {
  await connection();
  const count = await db.stock(id);
  return <p>{count} in stock</p>;
}`,
        note: 'connection() says that this part must run for each request. Render Stock inside a Suspense, and the rest of the page can be prerendered.',
      },
      trap: 'Passing a large or changing object as an argument, such as the whole session or a timestamp. Every value makes a new entry, and the hit rate drops to nothing. Pass only what the result depends on.',
      checks: [
        {
          id: 'use-cache-key',
          question:
            'What is the cache key of a function with `use cache`, and what follows from that for its arguments?',
          answer:
            'The identity of the function, its serialized arguments and the variables it uses from outside. So the arguments have to be serializable, and the result depends on nothing else. Pass few and stable values, for example an id. With a full object, each small difference creates its own entry, and nothing is ever found again.',
          points: [
            'Function, arguments and captured variables',
            'Arguments must be serializable',
            'Few, stable values give a good hit rate',
          ],
        },
        {
          id: 'cookies-in-cache',
          question:
            'Why can you not call `cookies()` inside `use cache`, and how do you cache something per user anyway?',
          answer:
            'The entry is shared. If it could read a cookie, one user’s result might be served to another, because the cookie is not in the key. Read the cookie outside and pass the user id as an argument. First ask whether it is worth it: per user the hit rate is low, and a fast query needs no cache.',
          points: [
            'Hidden inputs would leak between users',
            'Read outside, pass as an argument',
            'The argument becomes part of the key',
            'Few hits per user, check the benefit',
          ],
        },
      ],
    },
    {
      id: 'revalidation',
      title: 'Revalidation',
      level: 'production',
      gist: 'Cached data is refreshed after a time or on an event, and for events you choose whether the next visitor waits or sees the old version.',
      body: [
        'With a **time**, the first visitor after the deadline still gets the old version, and the new one is made in the background. That is stale-while-revalidate. It is cheap and never blocks, but a rarely visited page can show something very old once.',
        'With a **tag**, you refresh when something has changed. `updateTag("cart")` throws the entry away, and the next read waits for new data. It works only in Server Actions and is meant for people who must see their **own change**.',
        '`revalidateTag("posts", "max")` marks the entry as old. Readers get the old version while the new one is made. It also works in Route Handlers, so it suits webhooks from a CMS. Since version 16 it wants the second argument.',
        '`refresh()` loads the current route again and leaves the cache alone. `revalidatePath` works by URL. Tags are better in most cases, because one product appears on many pages, and nobody remembers the full list.',
      ],
      table: {
        columns: ['Function', 'Next reader', 'Callable from'],
        rows: [
          ['`updateTag(tag)`', 'Waits for fresh data', 'Server Actions'],
          [
            '`revalidateTag(tag, "max")`',
            'Gets the old version once more',
            'Actions and Route Handlers',
          ],
          [
            '`revalidatePath(path)`',
            'Gets a new render of that path',
            'Actions and Route Handlers',
          ],
          ['`refresh()`', 'Same cache, current route loaded again', 'Server Actions'],
        ],
      },
      trap: 'Calling `redirect()` before the revalidation. `redirect` works by throwing, so the lines after it never run, and the user arrives on a page with old data.',
      checks: [
        {
          id: 'update-or-revalidate-tag',
          question:
            'What is the difference between `updateTag` and `revalidateTag`, and which one do you use after a user edits a profile?',
          answer:
            '`updateTag` expires the entry at once, so the next read waits for new data. `revalidateTag` with `"max"` serves the old entry once more and refreshes in the background. After an edit, the user must see the change, so I use `updateTag` in the Server Action. For a webhook about a blog post, `revalidateTag` is better.',
          points: [
            'updateTag gives read-your-own-writes',
            'revalidateTag serves stale data once more',
            'updateTag only in Server Actions',
            'revalidateTag for webhooks',
          ],
        },
        {
          id: 'time-or-event',
          question: 'When do you refresh by time, and when by tag?',
          answer:
            'By tag, if I control the moment of the change, such as an edit in our own admin or a webhook. Then I can cache for a long time and still be correct. By time, if I cannot learn about the change, such as an external exchange rate. I often use both: tags for speed, and a long time limit in case an event gets lost.',
          points: [
            'Tags need an event',
            'Time works for foreign data',
            'Combine them, since webhooks can fail',
          ],
        },
      ],
    },
    {
      id: 'server-actions',
      title: 'Server Actions',
      level: 'production',
      gist: 'A Server Action is a function that the browser calls through a POST request, so treat it like any public endpoint.',
      body: [
        '`use server` turns an async function into an endpoint. Next.js gives it an ID, and a form or event handler sends a `POST` with the arguments. In the same response, the user gets the result and, if you revalidated, the updated page.',
        'It looks like a local call, but anyone can send that request with any arguments. TypeScript types do not exist there. So every action does four things itself: who is it, may they do this to **this** object, is the input valid, and return only what is needed. A check in the page that shows the form does not protect the action.',
        'The browser sends actions **one after the other**. That keeps the page consistent, but it makes them unsuitable for loading data. Three actions in a `Promise.all` still run in sequence.',
        'Return expected errors, such as a name that is taken, as a value, and show them with `useActionState`. Throw only what is unexpected, since that ends in the error boundary.',
      ],
      example: {
        title: 'The order of the checks',
        lang: 'ts',
        code: `'use server';

const Input = z.object({ id: z.string(), name: z.string().min(1).max(80) });

export async function renameProduct(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error('Not signed in');

  const { id, name } = Input.parse(Object.fromEntries(formData));
  const product = await db.product(id);
  if (product.ownerId !== session.userId) throw new Error('Not allowed');

  await db.rename(id, name);
  updateTag(\`product-\${id}\`);
}`,
        note: 'The id comes from the browser, so the owner is checked against the database. A hidden form field proves nothing.',
      },
      trap: 'Returning the whole database row from an action. The page shows only the name, but the full object is in the response, and anyone can read it in the network panel. Return the few fields the page needs.',
      checks: [
        {
          id: 'action-or-route-handler',
          question: 'When do you write a Server Action, and when a Route Handler?',
          answer:
            'An action for changes that start in my own interface: it needs no URL, keeps the types and can update the page in the same response. A Route Handler for everything that needs a stable URL or another method: webhooks, a mobile app, partners, file downloads. For loading data I use neither, but a Server Component.',
          points: [
            'Actions for changes from your own UI',
            'Route Handlers for outside callers',
            'Actions run one at a time, not for reading',
          ],
        },
        {
          id: 'double-submit',
          question: 'A user clicks "Pay" twice. What prevents two payments?',
          answer:
            'A disabled button while the action is pending helps, but it is only comfort: the request can be repeated by a retry or a second tab. The protection belongs on the server. The form carries an idempotency key, the database has a unique constraint on it, and the second request returns the result of the first.',
          points: [
            'The pending state is only for the interface',
            'An idempotency key per attempt',
            'A unique constraint in the database',
            'Return the first result',
          ],
        },
      ],
    },
    {
      id: 'route-handlers',
      title: 'Route Handlers',
      level: 'production',
      gist: 'A `route.ts` file is a plain HTTP endpoint that takes a web `Request` and returns a web `Response`.',
      body: [
        'Export a function named after the method, such as `GET` or `POST`. A folder can have a `route.ts` or a `page.tsx`, but not both, since both would answer the same URL. Link to such a route with a normal `<a>`, because there is no page to render.',
        'Use them for callers other than your own pages: webhooks, mobile apps, feeds, file downloads, health checks. They have no built-in protection against abuse, so authentication, limits and validation are up to you.',
        'For **webhooks**, read the body as text with `await request.text()` and check the signature over exactly that text. If you parse the JSON and write it out again, a space or the order of the keys can change, and the signature no longer fits.',
        'Senders repeat a webhook if the answer takes too long. So answer quickly, do slow work afterwards with `after()` or in a queue, and remember the event ID, so that a repeated one does no harm.',
      ],
      example: {
        title: 'A CMS tells you that something changed',
        lang: 'ts',
        code: `import { revalidateTag } from 'next/cache';

export async function POST(request: Request) {
  if (request.headers.get('x-secret') !== process.env.HOOK_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }
  const { id } = await request.json();
  revalidateTag(\`product-\${id}\`, 'max');
  return Response.json({ ok: true });
}`,
        note: 'A shared secret is the simplest form. If the sender signs the body, check the signature instead, over the raw text.',
      },
      trap: 'Changing data in a `GET` handler, such as an unsubscribe link. Link previews, mail scanners and prefetching open the URL without any user. Show a page with a button that sends a `POST`.',
      checks: [
        {
          id: 'webhook-handler',
          question:
            'You receive webhooks from a payment provider. What does the handler have to do?',
          answer:
            'Read the raw body and verify the signature before anything else. Store the event ID with a unique constraint and ignore an event I have already seen. Answer with 200 quickly and do the slow work in a queue. Events can arrive out of order, so I fetch the current state from the provider instead of trusting the last event.',
          points: [
            'Signature over the raw body',
            'Idempotent by event ID',
            'Answer quickly, work later',
            'Do not rely on the order',
          ],
        },
        {
          id: 'route-handler-link',
          question:
            'A download link to a Route Handler made with `<Link>` behaves strangely. Why, and what do you use?',
          answer:
            '`<Link>` is for pages. It may prefetch the target as soon as the link is visible, and on a click it expects a rendered route and not a file. The handler can therefore run without a click. Use a normal `<a>`, with the `download` attribute if you like, so that the browser makes an ordinary request.',
          points: [
            'Link prefetches and expects a page',
            'The handler may run without a click',
            'Use a plain anchor',
          ],
        },
      ],
    },
    {
      id: 'proxy',
      title: 'Proxy, formerly middleware',
      level: 'production',
      gist: '`proxy.ts` runs before the route on each matching request, which is good for redirects and too early for real authorization.',
      body: [
        'Since version 16 the file is called `proxy.ts` instead of `middleware.ts`, and it runs on Node.js. It sees the request before a page is chosen. It can redirect, rewrite the URL to another page, or set headers and cookies. Typical uses are the language, A/B tests and sending visitors without a session to the login.',
        'Without a `matcher` it runs for **every** request, also for images and prefetches. Whatever it does is added to each of them, even to static pages. So no database queries here, only things you can decide from the request itself.',
        'It is **not a security border**. It can check quickly whether a session cookie is there. Whether the user may see this invoice is known only where the invoice is loaded. A change to the matcher or a moved route can also silently remove the protection, including that of Server Actions.',
        'The order is fixed: `headers` and `redirects` from the config come first, then the proxy, then files and routes. A redirect that never changes belongs in the config, where it costs no code.',
      ],
      example: {
        title: 'A quick check, not the real one',
        lang: 'ts',
        code: `import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = { matcher: '/dashboard/:path*' };`,
        note: 'An expired or forged cookie passes this test. The page and its data functions check the session again.',
      },
      trap: 'Putting the only permission check here. It works in every demo, and then someone adds a route outside the matcher.',
      checks: [
        {
          id: 'auth-in-proxy',
          question: 'What part of authentication belongs in the proxy, and what does not?',
          answer:
            'A fast check that saves work: without a session cookie, redirect to the login. The real checks belong next to the data: is the session valid, and may this user see this record? The data access layer does that for pages, actions and handlers alike. Then a hole in the matcher costs a redirect and not a data leak.',
          points: [
            'Only optimistic checks in the proxy',
            'Authorization where data is read',
            'The matcher can miss routes',
            'One data access layer for all callers',
          ],
        },
        {
          id: 'proxy-slows-everything',
          question:
            'After adding a proxy, all pages are 80 ms slower, even static ones. What do you do?',
          answer:
            'It runs before every matching request, so its time is added to all of them. I look at what it does and remove network and database calls. A signed cookie can be verified without a request. Then I narrow the matcher, so that static files and public pages are left out, and move fixed redirects to the config.',
          points: [
            'Its time is added to each request',
            'No network calls inside',
            'Narrow the matcher',
            'Fixed redirects belong in the config',
          ],
        },
      ],
    },
    {
      id: 'metadata-and-assets',
      title: 'Metadata, images and fonts',
      level: 'production',
      gist: 'Next.js creates the head tags from data, makes images smaller, and serves fonts from your own domain.',
      body: [
        'Export a `metadata` object or a `generateMetadata` function from a page or layout on the server. Values from deeper routes replace those further up. `generateMetadata` often needs the same product as the page, so use the same function with `cache`, and it is loaded once.',
        'If the metadata depends on the request, Next.js does not hold back the page. It **streams** the tags later. Browsers and Google cope with that. For bots that do not run JavaScript, such as those that build link previews, it recognizes the user agent and waits, so that the tags are in the `<head>`.',
        '`next/image` creates several sizes and a modern format, and loads the image only when it comes near the screen. It needs `width` and `height`, or `fill`, to reserve the space. For an image that is not full width, set `sizes`. Without it, a `fill` image is assumed to be as wide as the screen, and phones download too much.',
        '`next/font` downloads the font at build time, serves it from your domain, and adjusts a fallback font so that the text does not jump when it loads.',
      ],
      example: {
        title: 'The main image of a page',
        lang: 'tsx',
        code: `<Image
  src={product.photo}
  alt={product.name}
  width={1200}
  height={800}
  sizes="(max-width: 768px) 100vw, 50vw"
  loading="eager"
  fetchPriority="high"
/>`,
        note: 'Images are lazy by default, which is wrong for the largest one at the top. The older priority prop has been deprecated since version 16.',
      },
      trap: 'Allowing any host in `remotePatterns` to get rid of an error. Then anyone can let your server fetch and convert images, and you pay for it. List the hosts and paths you need.',
      checks: [
        {
          id: 'metadata-in-body',
          question:
            'An SEO tool reports that a dynamic page has no title in the `<head>`, but the browser shows one. Is this a bug?',
          answer:
            'Usually not. If metadata depends on the request, Next.js streams it after the first content, so it is missing from the first part of the HTML. Google runs JavaScript and sees it. For known bots that do not, Next.js waits. If the tool is not on that list, add it to `htmlLimitedBots`, or make the metadata static or cached.',
          points: [
            'Metadata of dynamic pages is streamed',
            'Known limited bots get it in the head',
            'htmlLimitedBots changes the list',
            'Static metadata is always in the head',
          ],
        },
        {
          id: 'slow-hero-image',
          question:
            'The large image at the top of a page loads late. What do you check when it uses `next/image`?',
          answer:
            'Whether it is still lazy, which is the default. The main image should have `loading="eager"` and a high `fetchPriority`. Then `sizes`: if it is missing or wrong, the browser picks a file that is too large. Then whether it sits behind a `<Suspense>` or in a Client Component that shows it only after loading data.',
          points: [
            'Lazy loading is the default',
            'Eager with high priority for the main image',
            'Correct sizes for the layout',
            'Not hidden behind a boundary',
          ],
        },
      ],
    },
    {
      id: 'deployment',
      title: 'Deployment and running several instances',
      level: 'staff',
      gist: 'One server hides many assumptions: with several, caches differ, and old browsers talk to new code.',
      body: [
        'Next.js runs as a Node.js server, in a container, on a serverless platform, or as static files if nothing needs a server. Values that start with `NEXT_PUBLIC_` are written into the bundle **at build time**. If you build one image for test and production, it carries the values of the build.',
        'By default each instance has its **own cache**, in memory and on its disk. `revalidateTag` reaches only the instance that ran it. The others keep serving the old page, so the content seems to change back and forth. The fix is a shared store: a `cacheHandler`, or `cacheHandlers` for Cache Components, for example with Redis.',
        'During a deployment, open browser tabs still run the **old** code. They ask for files that are gone, or call a Server Action whose ID no longer exists. With a `deploymentId` Next.js notices the difference and loads the page fresh. Keep the old static files available for a while.',
        'If several instances run the same build, they also have to share the key that encrypts the variables of Server Actions, `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`. The Edge runtime is deprecated, so plan with Node.js.',
      ],
      trap: 'Testing revalidation with one instance and deploying with four. Three out of four visitors see the old price, and no log contains an error.',
      checks: [
        {
          id: 'multi-instance-cache',
          question:
            'After an editor publishes, some reloads show the new text and some the old. You run several containers. What is happening?',
          answer:
            'Each container has its own cache. The revalidation reached the one that received the request, and the others keep their copy until it runs out. The load balancer sends the reader to a different one each time. Configure a shared cache handler, so that entries and tags are common to all, and test it with at least two instances.',
          points: [
            'The default cache is per instance',
            'Revalidation reaches only one of them',
            'A shared handler for entries and tags',
            'Test with more than one instance',
          ],
        },
        {
          id: 'version-skew',
          question:
            'After each release, a few users get "Failed to find Server Action". Why, and what helps?',
          answer:
            'Their tab still runs the old build and sends the ID of an action that the new build does not have. This is version skew. Set a `deploymentId`, so that Next.js notices the mismatch and reloads the page on navigation. Keep old static files for a while, and handle a failed action by asking the user to reload, without losing the form.',
          points: [
            'Old tabs, new server',
            'Action IDs change with the build',
            'deploymentId detects it',
            'Keep old files and handle the error',
          ],
        },
      ],
    },
    {
      id: 'debugging',
      title: 'Debugging hydration and stale data',
      level: 'staff',
      gist: 'First find out where the wrong output was made: at build time, on the server for this request, in a cache or in the browser.',
      body: [
        'Development and production behave differently. In `next dev`, pages are rendered on each request and links are not prefetched. Caching bugs therefore appear only after `next build` and `next start`. Try to reproduce them there before you change code.',
        'For **stale data**, go from the browser to the source. Does a full reload fix it? Then it was the Router Cache. Does the response have `x-nextjs-cache: HIT`? Then the server gave you a stored page. Partially prerendered pages do not send this header, so look at the build symbols there. Is there a CDN in front with its own rules? `NEXT_PRIVATE_DEBUG_CACHE=1` makes the server log what its cache does.',
        'A **hydration error** means that the first render in the browser differs from the HTML of the server. The usual causes are a time zone, `Math.random()`, `typeof window` in the render, or invalid nesting such as a `<div>` in a `<p>`, which the browser repairs before React sees it. Browser extensions change the HTML too.',
        'Fix the cause and do not hide it. `suppressHydrationWarning` is for one element whose text must differ, such as a time stamp, and it reaches only one level deep.',
      ],
      table: {
        columns: ['`x-nextjs-cache`', 'Meaning'],
        rows: [
          ['`HIT`', 'Served from the cache'],
          ['`STALE`', 'Old version served, a new one is being made'],
          ['`MISS`', 'Not in the cache, rendered now'],
        ],
      },
      trap: 'Adding `force-dynamic` or `no-store` until the problem is gone. The page is correct and slow, the load on the database rises, and nobody knows which cache was wrong.',
      checks: [
        {
          id: 'works-in-dev',
          question:
            'A page is always fresh on your machine and out of date in production. What is your first step?',
          answer:
            'Run the production build locally, because `next dev` renders each request and hides caching. I check whether the build marks the route as static, and look at the `x-nextjs-cache` header. If it is a stored page, I decide how it should be refreshed. If it is fresh there too, I look at what only production has: a CDN or several instances.',
          points: [
            'Development does not cache pages',
            'Use next build and next start',
            'Read the build symbols and the header',
            'Then the CDN and other instances',
          ],
        },
        {
          id: 'hydration-only-some-users',
          question:
            'Hydration errors are reported only by some users, and you cannot reproduce them. What could differ?',
          answer:
            'Their time zone and language, if dates or numbers are formatted during the render. Browser extensions that change the page. A stored value such as a theme that is read in the first render. A CDN that rewrites the HTML. I log the component and the browser details, and test with another time zone and with the language changed.',
          points: [
            'Time zone and locale',
            'Extensions and CDN rewrites',
            'Values from localStorage in the first render',
            'Collect details in error reports',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Say the version before you say the answer',
      detail:
        'Much of what is written about Next.js was true for one major version. "In 14 it was cached, in 15 it is not, and with Cache Components I decide it" shows more experience than any definition. If you do not know the version, ask for it. That is a good answer too.',
    },
    {
      title: 'Write down how old each value may be',
      detail:
        'Caching discussions go in circles until somebody asks the business: can the price be a minute old, and the stock, and the article? With a number for each, the choice between time, tag and no cache takes minutes. Without one, every bug report leads to another `no-store`.',
    },
    {
      title: 'Put security next to the data',
      detail:
        'Pages, layouts, actions, handlers and the proxy are five doors to the same room. Teams that guard the doors forget one sooner or later. If the function that reads the invoice checks the user itself, it does not matter which door the request came through.',
    },
  ],
};
