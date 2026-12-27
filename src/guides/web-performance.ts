import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'web-performance',
  reviewed: '2026-12',
  scope: 'Core Web Vitals (LCP, INP, CLS), browser loading and rendering',
  model:
    'A page has two scarce resources: the network early on, and the main thread after that. Loading is slow when the important bytes are found late or wait behind less important ones. Interaction is slow when the one thread that runs your JavaScript, handles input and lays out the page is busy with something else. So for any symptom ask what the user was waiting for, and what was ahead of it in the queue. Measure that before you change anything.',
  concepts: [
    {
      id: 'core-web-vitals',
      title: 'Core Web Vitals',
      level: 'core',
      gist: 'Three numbers cover three complaints: it appears late (LCP), it reacts late (INP), it jumps around (CLS).',
      body: [
        '**Largest Contentful Paint** is the time from the start of navigation until the largest image or text block in the viewport is drawn. The browser stops looking for a larger one when the user first interacts.',
        '**Interaction to Next Paint** looks at every click, tap and key press during the whole visit, and measures from the input to the next frame that is drawn. The slowest one counts. On pages with many interactions, one outlier is ignored for every 50. Scrolling and hovering are not included.',
        '**Cumulative Layout Shift** has no unit. Each unexpected movement gets a score: the share of the viewport affected, multiplied by the distance moved. The worst burst counts, not the sum over the visit.',
        'Each is judged at the **75th percentile** of real page views, with phones and desktops separate. So three of four visits must be good. An average would hide the slow quarter.',
      ],
      table: {
        columns: ['Metric', 'Good', 'Poor', 'Asks'],
        rows: [
          ['LCP', '2.5 s or less', 'Over 4 s', 'Is the main content there?'],
          ['INP', '200 ms or less', 'Over 500 ms', 'Does it react to me?'],
          ['CLS', '0.1 or less', 'Over 0.25', 'Does it stay in place?'],
          ['TTFB (supporting)', '0.8 s or less', 'Over 1.8 s', 'Did the server answer?'],
          ['FCP (supporting)', '1.8 s or less', 'Over 3 s', 'Is anything visible?'],
        ],
      },
      trap: 'Naming First Input Delay as a Core Web Vital. INP replaced it. FID looked only at the first interaction, and only at the wait before the handler began, so pages with slow handlers looked fine.',
      checks: [
        {
          id: 'percentile-not-average',
          question: 'Why is a page judged at the 75th percentile rather than by its average?',
          answer:
            'Load times have a long tail, so an average describes nobody: a few very slow visits pull it up, and many fast ones hide them. The 75th percentile says that three of four visits were at least this good. It includes slower devices and is still stable enough against rare extremes.',
          points: [
            'Distributions have a long tail',
            'Three of four visits meet the value',
            'Not dominated by rare extremes',
          ],
        },
        {
          id: 'what-inp-covers',
          question:
            'A page has a good INP, yet users complain that scrolling stutters. Is that a contradiction?',
          answer:
            'No. INP covers clicks, taps and key presses, not scrolling. Stutter while scrolling comes from frames that take too long, for example through scroll handlers that force layout, or heavy painting. Record a trace while scrolling and look at frame times. A good vital only answers the question it was built for.',
          points: [
            'Scrolling is not an INP interaction',
            'Look at frame times in a trace',
            'Metrics cover a defined part of the experience',
          ],
        },
      ],
    },
    {
      id: 'critical-rendering-path',
      title: 'The critical rendering path',
      level: 'core',
      gist: 'Before the first pixel the browser needs HTML and all blocking CSS, and a plain script tag stops it from reading further.',
      body: [
        'The browser turns HTML into the **DOM** and CSS into the **CSSOM**. Together they give the render tree. **Layout** works out sizes and positions, **paint** fills in pixels, and **compositing** puts the layers together.',
        'CSS in the head is **render-blocking**: nothing is drawn until it has arrived, because the page would otherwise flash without styles. A classic script is **parser-blocking**: the browser stops reading HTML, because the script might change the document. That script also waits for the stylesheets before it, because it might ask for a style.',
        '`defer` downloads in parallel and runs the scripts in order after the HTML is parsed. `async` runs a script as soon as it arrives, in no fixed order. Module scripts are deferred by default. Use `defer` for your application and `async` for independent things such as analytics.',
        'To speed up the first paint, reduce what must arrive before it: less blocking CSS, no blocking scripts, a fast HTML response. If a stylesheet applies only to print, say so with `media`, and it no longer blocks.',
      ],
      example: {
        title: 'What blocks and what does not',
        lang: 'html',
        code: `<head>
  <link rel="stylesheet" href="/app.css">                  <!-- blocks rendering -->
  <link rel="stylesheet" href="/print.css" media="print">  <!-- does not block -->
  <script src="/legacy.js"></script>                       <!-- blocks parsing -->
  <script src="/app.js" defer></script>                    <!-- after parsing, in order -->
  <script src="/analytics.js" async></script>              <!-- whenever it arrives -->
</head>`,
        note: 'A tag in the HTML has another advantage: the browser finds it early, even while it is blocked. A script that is added by another script is found only after that one has run.',
      },
      trap: 'Putting `async` on every script to be fast. Two scripts that depend on each other then run in the order they happen to arrive. It works on your fast connection and fails for some users.',
      checks: [
        {
          id: 'async-or-defer',
          question:
            'You have a framework bundle, an application bundle that depends on it, and an analytics script. How do you load each, and why?',
          answer:
            'The two bundles get `defer`: they download in parallel, do not block the parser, and run in document order after parsing, so the dependency holds. Analytics gets `async`, because nothing depends on it and order does not matter. None of them should be a plain script in the head.',
          points: [
            'defer keeps the order',
            'async runs on arrival',
            'Neither blocks parsing while downloading',
          ],
        },
        {
          id: 'blank-page-two-seconds',
          question:
            'The HTML arrives after 300 ms, but the page stays white until 2.4 seconds. What do you look for?',
          answer:
            'Something needed for rendering arrives late. In the network waterfall I look for stylesheets and classic scripts in the head, `@import` chains and third-party CSS on another host. If the HTML body is nearly empty, rendering waits for JavaScript instead. Then I remove, inline, defer or split what blocks.',
          points: [
            'Render-blocking CSS and chains',
            'Parser-blocking scripts',
            'Empty HTML means client-side rendering',
            'Confirm in the waterfall',
          ],
        },
      ],
    },
    {
      id: 'lcp-breakdown',
      title: 'Taking LCP apart',
      level: 'core',
      gist: 'LCP is the sum of four phases, and you gain only by shortening the one that is really long.',
      body: [
        'The time to the largest element can be split without gaps. **TTFB**: until the HTML starts to arrive. **Resource load delay**: from there until the image request begins. **Resource load duration**: the download. **Element render delay**: from the end of the download until it is drawn.',
        'On a healthy page almost all the time goes to TTFB and the download. The two **delays** should be close to zero. In practice they are often the largest part, because the browser found the image late or could not draw it yet.',
        'A long load delay means late discovery. The image is in CSS, is inserted by JavaScript or is lazy-loaded. Put it into the HTML as an `img`, and give it a high priority.',
        'A long render delay means that the bytes are there and something stands in the way: blocking CSS, a busy main thread, a font for a text element, or a fade-in animation. If you compress the image in that situation, the saved time moves into the render delay and LCP stays the same.',
      ],
      table: {
        columns: ['Phase', 'Typical cause when long', 'First thing to try'],
        rows: [
          ['TTFB', 'Slow server, redirects, no caching', 'CDN, cache, fewer redirects'],
          ['Load delay', 'Image found late', '`img` in the HTML, `fetchpriority="high"`'],
          ['Load duration', 'File too large, busy network', 'AVIF or WebP, right size, CDN'],
          ['Render delay', 'Blocking CSS or JavaScript', 'Defer scripts, remove hiding code'],
        ],
      },
      trap: 'Starting with image compression because images feel heavy. It shortens one of four phases, and often not the long one. Look at the split first, which takes a minute in the DevTools performance panel.',
      checks: [
        {
          id: 'read-the-breakdown',
          question:
            'Field data for a product page: TTFB 0.6 s, load delay 2.1 s, load duration 0.5 s, render delay 1.0 s. What do you do first, and what do you leave alone?',
          answer:
            'LCP is 4.2 seconds, and half of it is load delay, so the image is discovered late. Put it in the server HTML with `fetchpriority="high"` and no lazy loading. Next comes the render delay: blocking CSS or scripts. TTFB and image size are fine for now, and work there would change little.',
          points: [
            'Load delay is the largest part',
            'Make the image discoverable in HTML',
            'Render delay is second',
            'Do not start with compression',
          ],
        },
        {
          id: 'smaller-image-same-lcp',
          question:
            'You cut the hero image from 400 KB to 90 KB, and LCP does not move. How is that possible?',
          answer:
            'The image was not what the page was waiting for. If rendering is blocked by CSS or JavaScript, a faster download only means that the finished image waits longer. The saved time has moved into the render delay. The LCP element may also be text. Check the phases and fix the last thing to finish.',
          points: [
            'Phases add up, time shifts between them',
            'Render was blocked by something else',
            'Check which element is the LCP',
          ],
        },
      ],
    },
    {
      id: 'layout-stability',
      title: 'Why pages jump',
      level: 'core',
      gist: 'Content shifts when something without a reserved size appears above it, so give everything that arrives late its space in advance.',
      body: [
        'The browser lays out what it has. When an image, an advert or a banner arrives, it needs space, and everything below moves. The user loses their line or presses the wrong button.',
        'For images and video, set the `width` and `height` attributes. The browser works out the ratio from them and reserves the space, also when CSS makes the image fluid. For adverts and embeds use `min-height` or `aspect-ratio`. If nothing comes, keep the space, because closing the gap is a shift too.',
        'Fonts cause smaller shifts. The fallback has other letter widths, so lines break differently after the swap. You can adjust the fallback with `size-adjust` and similar descriptors until it takes nearly the same space.',
        'A shift within 500 ms after a click or key press does not count, because the user expects a reaction. Movement by `transform` does not count either, as it does not affect the layout of other elements.',
      ],
      example: {
        title: 'Space for things that come later',
        lang: 'html',
        code: `<img src="/team.jpg" width="1200" height="800" alt="Our team">

<div class="ad-slot"></div>

<style>
  img { max-width: 100%; height: auto; }
  .ad-slot { min-height: 250px; }
  .toast { position: fixed; bottom: 1rem; }  /* lies above the page, moves nothing */
</style>`,
        note: 'The numbers in the attributes give a ratio of 3 to 2. The image can be shown at any width, and the correct height is known before a byte of it has loaded.',
      },
      trap: 'Testing CLS only by loading the page. Many shifts happen later, while scrolling, when lazy content appears. A lab tool that only loads the page reports zero, and real users see the jumps.',
      checks: [
        {
          id: 'shift-after-click',
          question:
            'A user clicks "show reviews". The reviews load for 1.5 seconds and push the page down. Does this count towards CLS, and what do you change?',
          answer:
            'Yes. Only shifts within 500 ms of the input are excluded, and this one comes later. Open a placeholder of about the right height immediately on click, which counts as expected, and fill it when the data arrives. It is also clearer for the user, who sees that something is happening.',
          points: [
            'The exclusion lasts 500 ms',
            'Reserve the space on click',
            'Fill it without moving other content',
          ],
        },
        {
          id: 'banner-at-top',
          question:
            'Marketing wants a promotion bar at the top that is decided by JavaScript after load. How do you build it without layout shift?',
          answer:
            'Decide on the server or at the edge, so the bar is in the first HTML. If that is impossible, always reserve its height, or show it as an overlay with fixed position that does not push content. Inserting it into the flow after load moves the whole page and is close to the worst case.',
          points: [
            'Decide before the first paint',
            'Reserve the height',
            'Or use an overlay',
            'A shift at the top moves everything',
          ],
        },
      ],
    },
    {
      id: 'images-and-fonts',
      title: 'Images and fonts',
      level: 'core',
      gist: 'Send each device an image of the size it shows, load what is below the fold later, and never let a font hide the text.',
      body: [
        'The most common waste is an image with far more pixels than its place on the page. `srcset` lists the files with their widths, and `sizes` says how wide the image will be shown. The browser picks, taking screen density into account. If `sizes` is missing, it assumes the full width of the viewport and often picks too much.',
        'AVIF and WebP are usually much smaller than JPEG at the same visible quality. `loading="lazy"` belongs on images that start **below** the visible area, and never on the main image.',
        'A font is discovered late: HTML, then CSS, then an element that uses it. Until it is there the browser may hide the text. `font-display: swap` shows a fallback at once and replaces it when the font arrives. `optional` replaces it only if it arrives almost immediately, so text never moves later.',
        'Make fonts small: WOFF2, only the characters you need, and few weights. Preload the one font used in the first view. A font preload needs `crossorigin`, even from your own domain, or the file is fetched twice.',
      ],
      example: {
        title: 'A hero image and a font',
        lang: 'html',
        code: `<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>

<img
  src="/hero-1200.avif"
  srcset="/hero-600.avif 600w, /hero-1200.avif 1200w, /hero-2000.avif 2000w"
  sizes="(max-width: 700px) 100vw, 1200px"
  width="1200" height="600"
  fetchpriority="high"
  alt="Workbench with tools">`,
        note: 'On a phone 400 pixels wide with a density of 3, the browser needs about 1200 pixels and takes the middle file. The large one is only for big, dense screens.',
      },
      trap: 'Adding `loading="lazy"` to a shared image component for every use. The images at the top become slower, because the browser waits for layout before it starts them.',
      checks: [
        {
          id: 'sizes-attribute',
          question:
            'A thumbnail is shown 300 pixels wide. It has a good `srcset`, but phones and desktops both download the 2000 pixel file. What is wrong?',
          answer:
            'Most likely `sizes` is missing, and then the browser assumes that the image fills the viewport. It chooses before layout, so it cannot know the real width. Set `sizes="300px"`, or the right value for each breakpoint. For lazy images, `sizes="auto"` uses the real layout width in browsers that support it.',
          points: [
            'Without sizes the browser assumes 100vw',
            'The choice happens before layout',
            'State the displayed width',
          ],
        },
        {
          id: 'font-display-choice',
          question: 'How do you choose between `font-display: swap` and `optional`?',
          answer:
            'With `swap` the text is visible immediately and changes when the font arrives, however late, which can shift lines. With `optional` the font is used only if it is there almost at once, so slow visitors keep the fallback for that page. Take `swap` for brand headings and `optional` where stability matters more.',
          points: [
            'swap always ends with the web font',
            'It can cause a late shift',
            'optional avoids shifts',
            'A matched fallback reduces the difference',
          ],
        },
      ],
    },
    {
      id: 'javascript-cost',
      title: 'What JavaScript costs',
      level: 'core',
      gist: 'A script costs twice, once to download and again to parse, compile and run on the main thread, where slow phones suffer most.',
      body: [
        '100 KB of image and 100 KB of script are not equal. The image is decoded and is done. The script must be parsed, compiled and executed, mostly on the thread that also handles input. A cheap phone may need several times as long as your laptop.',
        '**Code splitting** sends each page only what it needs. Bundlers cut at every dynamic `import()`. Split by route first, then by rarely used heavy parts such as editors, charts and maps. Do not cut too finely: many small files that need each other load one after the other.',
        '**Tree shaking** removes exports nobody uses. It works with ES modules and fails when a file has side effects or when you import a whole library through a default export.',
        'Look at what is in the bundle before you optimize. Typical finds are a date library with every language, two versions of one package, or a large library used for one function. **Third-party** scripts count too, and often they are more than your own code.',
      ],
      example: {
        title: 'Load a heavy part when it is needed',
        lang: 'js',
        code: `const button = document.querySelector('#export');
const load = () => import('./export-to-pdf.js');

// Begin the download when the click is likely
button.addEventListener('pointerenter', load, { once: true });

button.addEventListener('click', async () => {
  button.disabled = true;
  try {
    const { exportToPdf } = await load();
    await exportToPdf();
  } finally {
    button.disabled = false;
  }
});`,
        note: 'A second import() of the same module does not download it again. Most visitors never export, and they pay nothing for this feature.',
      },
      trap: 'Watching only the compressed size. 200 KB over the network can be 800 KB of source to parse and run. Compression helps the download and does nothing for the main thread.',
      checks: [
        {
          id: 'bundle-investigation',
          question:
            'The main bundle has grown from 180 KB to 420 KB in six months. How do you proceed?',
          answer:
            'Open a bundle analyzer and compare with an old build. Look for large new packages, duplicate versions and code that belongs to one route. Remove or replace what is oversized, move route code and heavy widgets behind `import()`, and check the coverage view for unused code. Then add a size limit in CI, so it does not return.',
          points: [
            'Analyze before changing',
            'Duplicates and oversized libraries',
            'Split by route and by rare feature',
            'Size budget in CI',
          ],
        },
        {
          id: 'splitting-too-much',
          question:
            'After splitting a page into 60 small chunks it became slower. Why might that be?',
          answer:
            'Chunks that import other chunks are discovered one after the other, and each level costs a round trip. Small files also compress worse, and each one adds overhead. Group modules that are always used together, keep the split at routes and heavy optional parts, and preload chunks that are known to follow.',
          points: [
            'Discovery chains cost round trips',
            'Worse compression and more overhead',
            'Split where use really differs',
          ],
        },
      ],
    },
    {
      id: 'long-tasks-and-inp',
      title: 'Long tasks and slow interactions',
      level: 'production',
      gist: 'The main thread does one task at a time and cannot be interrupted, so a click waits until the current one is finished.',
      body: [
        'A task over **50 ms** is called a long task. While it runs, no click is handled and no frame is drawn. An interaction has three phases, and each has its own remedy.',
        '**Input delay**: something else is running, for example scripts during load or a timer. Ship less code and break up startup work. **Processing**: your own handlers are slow. Do only what the user must see, and move the rest to later. **Presentation delay**: the browser needs long for style, layout and paint. The change touches too many elements.',
        'To break up work, **yield**: return control to the browser and go on in a new task. `await scheduler.yield()` does this and puts your continuation ahead of other waiting tasks. Where it is missing, fall back to `setTimeout`. A resolved promise alone does not yield, because microtasks run before the browser gets a turn.',
        'Work that only computes, such as parsing, searching or image processing, can move to a **Web Worker**. It has no access to the DOM, and data is copied or transferred to it, which also takes time.',
      ],
      example: {
        title: 'Show first, then work in slices',
        lang: 'js',
        code: `function yieldToMain() {
  if (globalThis.scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function processAll(items, handle) {
  let deadline = performance.now() + 50;
  for (const item of items) {
    if (performance.now() >= deadline) {
      await yieldToMain();
      deadline = performance.now() + 50;
    }
    handle(item);
  }
}`,
        note: 'Yielding after every item would cost more than it gives. The time limit keeps each task near 50 ms, however fast the device is.',
      },
      trap: 'Making a handler `async` and expecting it to be off the main thread. Everything up to the first real wait runs at once, and the code after it runs on the same thread. Async changes when, not where.',
      checks: [
        {
          id: 'diagnose-three-phases',
          question:
            'Field data shows a filter checkbox with 520 ms: input delay 30 ms, processing 90 ms, presentation delay 400 ms. Where is the problem, and what do you try?',
          answer:
            'In rendering, not in the handler. After the click the browser spends 400 ms on style, layout and paint, probably because thousands of rows change. Render fewer elements by paging or virtualizing the list, use `content-visibility` for parts off screen, and check for forced layout. Optimizing the handler could save 90 ms at most.',
          points: [
            'Presentation delay dominates',
            'Too many elements change',
            'Virtualize or limit rendering',
            'The handler is not the bottleneck',
          ],
        },
        {
          id: 'promise-does-not-yield',
          question:
            'A colleague puts `await Promise.resolve()` into a long loop to keep the page responsive. Does it help?',
          answer:
            'No. The continuation is a microtask, and all microtasks run before the browser can handle input or draw. The loop is still one long task. A new task is needed: `scheduler.yield()`, or a promise around `setTimeout`. Yield by elapsed time and not in every step, because each switch has a cost.',
          points: [
            'Microtasks run before input and rendering',
            'A new task is required',
            'scheduler.yield with a fallback',
            'Yield by time, not every step',
          ],
        },
      ],
    },
    {
      id: 'priorities-and-hints',
      title: 'Network priorities and hints',
      level: 'production',
      gist: 'The browser guesses the importance of each file from its type and place, and hints are for the few cases in which it guesses wrong.',
      body: [
        'While the parser is blocked, a **preload scanner** reads ahead in the raw HTML and starts downloads. It sees `img`, `link` and `script` tags. It does not see CSS backgrounds, images inserted by JavaScript or addresses in `data-src`. What the scanner finds needs no hint.',
        'CSS in the head and early scripts have high priority. Images start low, and Chrome raises them only after layout shows that they are visible. `fetchpriority="high"` on the main image skips that wait. `low` is useful too, for the hidden slides of a carousel.',
        '`preload` fetches a file you will certainly need on **this** page and that is found late. `preconnect` opens the connection to another host early. `prefetch` gets something for the **next** page. With speculation rules, supporting browsers can even prerender the next page, and others ignore them.',
        'Bandwidth is shared, so each hint takes it from something else. If everything is important, nothing is. Use one or two, and compare the waterfall before and after.',
      ],
      table: {
        columns: ['Hint', 'Says', 'Good for'],
        rows: [
          [
            '`preload`',
            'Needed on this page, fetch now',
            'A font or CSS background in the first view',
          ],
          [
            '`fetchpriority`',
            'More or less important than you think',
            'The LCP image, carousel slides',
          ],
          [
            '`preconnect`',
            'I will use this host shortly',
            'One or two important third-party hosts',
          ],
          ['`dns-prefetch`', 'Only look up the name', 'Other third-party hosts'],
          ['`prefetch`', 'Probably needed on the next page', 'The next step in a checkout'],
          ['`modulepreload`', 'Fetch and prepare this module', 'Known chunks of the current route'],
        ],
      },
      trap: 'Preloading ten files because it helped with one. They now compete with the CSS and the main image, and the first view gets slower. Remove hints from time to time, because the page they were written for has changed.',
      checks: [
        {
          id: 'preload-or-priority',
          question:
            'What is the difference between `preload` and `fetchpriority="high"`, and which do you use for a hero image?',
          answer:
            'Preload changes **when** a file is discovered, and `fetchpriority` changes how it is ranked once known. An `img` in the HTML is found immediately, so it needs only the priority. If the hero is a CSS background, it is found late. Then preload it and set the high priority on the preload link as well.',
          points: [
            'Preload fixes discovery',
            'fetchpriority fixes ranking',
            'img in HTML needs only priority',
            'CSS background needs both',
          ],
        },
        {
          id: 'background-image-late',
          question:
            'In the waterfall the hero image starts only after `main.css` has finished. Why, and what are your options?',
          answer:
            'It is a CSS background, so its address is known only when the stylesheet is there and an element uses it. The preload scanner reads HTML, not CSS. The best option is a real `img` with `object-fit`, which also allows `srcset` and alternative text. Otherwise add a preload with high priority.',
          points: [
            'The scanner reads only HTML',
            'Late discovery through CSS',
            'Prefer an img element',
            'Otherwise preload',
          ],
        },
      ],
    },
    {
      id: 'layout-and-paint',
      title: 'Layout thrashing and rendering cost',
      level: 'production',
      gist: 'If you change a style and then ask for a size, the browser must calculate the layout at once, and in a loop it does so every time.',
      body: [
        'Normally the browser collects your changes and calculates the layout once per frame. Reading `offsetHeight` or `getBoundingClientRect()` after a change forces it to do that immediately. That is a **forced synchronous layout**. Alternating reads and writes in a loop is **layout thrashing**.',
        'The remedy is order: read everything first, then write everything. Often you need no reading at all, because CSS can do it, or because `ResizeObserver` and `IntersectionObserver` report sizes and visibility without forcing anything.',
        'Which property you change decides what must be redone. `width` or `top` needs layout, paint and compositing. `color` needs paint. `transform` and `opacity` can be handled by the compositor alone, so they stay smooth even when the main thread is busy. That is why animations should use these two.',
        'The cost grows with the number of elements. Show long lists in a window of visible rows. `content-visibility: auto` skips layout and paint for parts off screen, and `contain-intrinsic-size` gives them an estimated height, so the scroll bar does not jump.',
      ],
      example: {
        title: 'Read first, then write',
        lang: 'js',
        code: `// Slow: each read forces a new layout, because the line before it changed one
for (const card of cards) {
  card.style.height = 'auto';
  card.style.height = \`\${card.scrollHeight}px\`;
}

// Fast: one layout for all the reads, one more for the frame
for (const card of cards) card.style.height = 'auto';
const heights = cards.map((card) => card.scrollHeight);
cards.forEach((card, i) => {
  card.style.height = \`\${heights[i]}px\`;
});`,
        note: 'The first loop calculates layout once per card. The second needs it once for the group of reads. In a trace, forced layouts are marked with a warning.',
      },
      trap: 'Putting `will-change` on everything. Each such element may become its own layer, which uses memory and time to manage. Use it for the few elements that really animate, and remove it afterwards.',
      checks: [
        {
          id: 'spot-the-thrash',
          question:
            'A function sets the width of 500 table cells, each to the `offsetWidth` of its column header. Why does it take a second, and how do you fix it?',
          answer:
            'Every `offsetWidth` follows a style change, so the browser recalculates the layout up to 500 times. Read the header widths into an array first and then set the cells. Then one layout answers all the reads. Better still, let CSS grid or a `colgroup` line up the columns and drop the script.',
          points: [
            'Each read after a write forces layout',
            'Batch reads, then writes',
            'Let CSS do it if possible',
          ],
        },
        {
          id: 'animate-transform',
          question:
            'A side panel slides in by animating `left`, and it stutters. Why would `transform` be better?',
          answer:
            '`left` changes geometry, so each frame needs layout and paint on the main thread, and any running script makes it miss frames. `transform` moves a finished layer on the compositor, without layout and independently of the main thread. It also does not count as a layout shift.',
          points: [
            'left triggers layout every frame',
            'transform runs on the compositor',
            'A busy main thread does not disturb it',
          ],
        },
      ],
    },
    {
      id: 'caching-and-cdn',
      title: 'Caching, CDN and the back button',
      level: 'production',
      gist: 'Cache files with a hash in their name forever, check HTML every time, and let a CDN answer near the user.',
      body: [
        'The fastest request is the one that is not made. A build tool puts a hash of the content into file names. `app.3f9a.js` can never change, so it gets `max-age=31536000, immutable`. The HTML that names it must be fresh, so it gets `no-cache`. That means "store it, but ask before using it", and the answer is often a short `304`. `no-store` means "do not keep it at all".',
        'A **CDN** shortens the way for every request and can hold HTML too. `s-maxage` applies only to shared caches. With `stale-while-revalidate` a visitor gets the old copy at once while the new one is fetched. Even 30 seconds of shared caching can take most of the load off a busy server.',
        'Anything personal must be `private`. Otherwise one user’s page can be served to another. That is a security incident and not a performance problem.',
        'Going back is common, and the **back/forward cache** makes it instant by keeping the whole page in memory. An `unload` listener can prevent this, and so can `no-store` on the page. Use `pagehide`, and update stale data on `pageshow` when `event.persisted` is true.',
      ],
      table: {
        columns: ['Content', 'Header', 'Effect'],
        rows: [
          ['Files with a hash', '`max-age=31536000, immutable`', 'Never requested again'],
          [
            'Public HTML',
            '`max-age=0, s-maxage=60, stale-while-revalidate=300`',
            'The CDN answers, sometimes with a slightly old copy',
          ],
          ['Personal HTML', '`private, no-cache`', 'Only in the browser, checked each time'],
          ['Secrets, statements', '`no-store`', 'Not kept anywhere'],
        ],
      },
      trap: 'Sending no `Cache-Control` at all and assuming that nothing is cached. The browser may then guess a lifetime from `Last-Modified`. Users see old files, and you cannot reproduce it.',
      checks: [
        {
          id: 'broken-after-deploy',
          question:
            'After each deploy some users get a blank page and a 404 for a JavaScript file until they reload. What happens, and how do you fix it?',
          answer:
            'They have old HTML, from a cache or an open tab, that names chunks the new deploy has deleted. Send HTML with `no-cache`, keep the files of the previous versions for some time, and handle a failed dynamic import with one reload. Files with hashes can live side by side without conflict.',
          points: [
            'Old HTML refers to removed chunks',
            'Revalidate HTML',
            'Keep old assets for a while',
            'Handle failed imports',
          ],
        },
        {
          id: 'no-cache-vs-no-store',
          question:
            'What is the difference between `no-cache` and `no-store`, and what does the wrong choice cost?',
          answer:
            '`no-cache` stores the response and checks with the server before each use, so an unchanged file costs only a `304`. `no-store` forbids storing, so everything is downloaded again, and the page may lose the instant back button. Use `no-store` only for sensitive data, and `no-cache` for things that must be current.',
          points: [
            'no-cache stores and revalidates',
            'no-store keeps nothing',
            'no-store can disable bfcache',
          ],
        },
      ],
    },
    {
      id: 'rendering-and-hydration',
      title: 'Rendering strategies and hydration',
      level: 'production',
      gist: 'Where the HTML is made decides when the user sees something, and how much JavaScript follows decides when they can use it.',
      body: [
        'With **client-side rendering** the HTML is almost empty. The user waits for the script, then for the data, then for the drawing. With **server rendering** the content is in the first response, at the price of server time before the first byte. With **static** pages that work was done at build time, and a CDN can answer immediately.',
        '**Hydration** connects server HTML with the framework: the components run again in the browser and attach their handlers. Until then the page looks finished and does not react. The data also travels twice, once as HTML and once as JSON for the script.',
        '**Streaming** sends the shell at once and slow parts later, so one slow query does not hold up the page. **Partial** approaches, such as islands and server components, send no script for the parts that never change. That lowers the cost in place of delaying it.',
        'Decide per page and not per project. An article can be static, a product page rendered on the server and cached, and a dashboard behind a login rendered in the client, where search engines and first visits matter less.',
      ],
      table: {
        columns: ['Strategy', 'First content', 'Cost', 'Fits'],
        rows: [
          [
            'Static',
            'Very fast from a CDN',
            'New build or revalidation for changes',
            'Articles, docs, marketing',
          ],
          [
            'Server per request',
            'Depends on server time',
            'Compute for each visit',
            'Personal or very fresh pages',
          ],
          [
            'Streaming',
            'Shell early, rest follows',
            'Error handling after the start',
            'Pages with one slow part',
          ],
          ['Client only', 'After script and data', 'Slow first visit', 'Tools behind a login'],
        ],
      },
      trap: 'Expecting server rendering to fix a slow page by itself. LCP may improve, while the same amount of JavaScript still runs to hydrate. The buttons are now visible earlier and dead for longer.',
      checks: [
        {
          id: 'visible-but-dead',
          question:
            'After moving to server rendering LCP is good, but users say that the first tap does nothing. Explain it, and suggest what to do.',
          answer:
            'The HTML is visible before hydration has attached the handlers, and hydrating the whole page is a long task. Send less script: keep static parts on the server, hydrate visible and important parts first, and load the rest later. Use real links and forms, because they work before any JavaScript has run.',
          points: [
            'Visible before interactive',
            'Hydration blocks the main thread',
            'Less and staged hydration',
            'Native links and forms work early',
          ],
        },
        {
          id: 'choose-rendering',
          question:
            'You design a shop: home page, product pages, account area. Which rendering do you choose for each, and why?',
          answer:
            'The home and product pages are public and matter for search and first visits, so static or cached server HTML, revalidated when products change. Price and stock can be streamed or fetched separately. The account area is personal, so render it per request or in the client, and never store it in a shared cache.',
          points: [
            'Decide per page',
            'Public pages from a cache',
            'Fresh details separately',
            'Personal pages stay out of shared caches',
          ],
        },
      ],
    },
    {
      id: 'memory',
      title: 'Memory leaks in long-lived pages',
      level: 'production',
      gist: 'JavaScript frees what nothing refers to, so a leak is always a forgotten reference that you can find and cut.',
      body: [
        'Users keep a tab open for days, and a single-page application never reloads. What each view leaves behind adds up. The page becomes slower as the garbage collector works harder, and at some point the tab crashes.',
        'The usual sources are listeners on `window` or `document` that outlive the component, timers and subscriptions without cleanup, caches without a limit, and closures that hold large objects. A **detached** element is one that was removed from the page while a variable still points to it. It keeps its whole subtree alive.',
        'To find one, choose an action that should leave nothing behind, such as opening and closing a dialog. Take a heap snapshot, repeat the action ten times, and take another. Compare them. Objects that grew by ten or a multiple are the suspects, and the retainers view shows who holds them.',
        'Prevent it by giving everything you start an end. One `AbortController` per component can remove all listeners and cancel its requests together. Limit each cache by size or age.',
      ],
      example: {
        title: 'One signal ends everything',
        lang: 'js',
        code: `export function mountSearch(input, onResult) {
  const controller = new AbortController();
  const { signal } = controller;

  input.addEventListener('input', () => search(input.value), { signal });
  window.addEventListener('resize', reposition, { signal });

  async function search(term) {
    try {
      const res = await fetch(\`/api/search?q=\${encodeURIComponent(term)}\`, { signal });
      onResult(await res.json());
    } catch (error) {
      if (error.name !== 'AbortError') throw error;
    }
  }

  function reposition() { /* ... */ }

  return () => controller.abort();
}`,
        note: 'Calling the returned function removes both listeners and cancels a running request. The AbortError is expected in that case, so it is ignored.',
      },
      trap: 'Calling every rise in memory a leak. Memory goes up until the collector runs, so a sawtooth is normal. The sign of a leak is a **floor** that is higher after each repetition, even after a forced collection.',
      checks: [
        {
          id: 'find-the-leak',
          question:
            'A dashboard gets slower over a working day, and a reload fixes it. How do you find the cause?',
          answer:
            'That suggests something is piling up. In DevTools I repeat one action, such as switching views, and watch heap, DOM nodes and listeners after a forced collection. If the floor rises, I compare heap snapshots before and after, look for objects that grew with each repetition, and follow the retainers to the listener, timer or cache.',
          points: [
            'Reload helps, so state accumulates',
            'Repeat one action and compare the floor',
            'Heap snapshot comparison',
            'Retainers show the owner',
          ],
        },
        {
          id: 'detached-nodes',
          question:
            'A heap snapshot shows thousands of detached `div` elements. What does that mean, and what usually causes it?',
          answer:
            'They are no longer in the document, but JavaScript still refers to them, so they cannot be freed. Typical causes are a listener on `window` whose closure uses the element, an array or map of old elements, or a third-party widget that was never destroyed. One reference can keep a whole subtree alive.',
          points: [
            'Removed from the page but still referenced',
            'Global listeners and closures',
            'Widgets without a destroy call',
          ],
        },
      ],
    },
    {
      id: 'lab-and-field',
      title: 'Lab data and field data',
      level: 'staff',
      gist: 'Field data says whether real users have a problem, and lab data says why, so you need both and in that order.',
      body: [
        '**Lab** data comes from one controlled run, such as Lighthouse. It can be repeated and explains a lot, but it has one device, one network, an empty cache and nobody who clicks. It therefore cannot measure INP. **Total Blocking Time** is the stand-in: the sum of what each long task has over 50 ms, after the first paint.',
        '**Field** data comes from real visits. The Chrome User Experience Report covers 28 days, only for eligible Chrome users and pages with enough visitors. Chrome on iOS is not included. Because of the 28 days, a fix shows up slowly.',
        'So collect your own. The `web-vitals` library reports the values and, in its attribution build, the element and the phase responsible. Add page type, device class, release and country, or you cannot say who is affected. LCP and INP can be measured in the current versions of all major browsers.',
        'When both disagree, neither is wrong. They describe different visitors, caches and moments. Trust the field on **whether**, and use the lab, set up like the affected users, to find **why**.',
      ],
      example: {
        title: 'Collect a value together with its cause',
        lang: 'js',
        code: `import { onCLS, onINP, onLCP } from 'web-vitals/attribution';

function send({ name, value, id, attribution }) {
  const cause = {
    LCP: attribution.target,
    INP: attribution.interactionTarget,
    CLS: attribution.largestShiftTarget,
  }[name];
  navigator.sendBeacon('/vitals', JSON.stringify({
    name, value, id, cause, page: document.body.dataset.pageType,
  }));
}

onLCP(send);
onINP(send);
onCLS(send);`,
        note: 'sendBeacon also delivers when the page is being closed, which is when the final values are known. Send the page type, not the full address, as addresses may contain personal data.',
      },
      trap: 'Working towards a Lighthouse score of 100. It is a weighted summary of one artificial run. Teams have reached it while real users were slow, because the test never logged in, never scrolled and never clicked.',
      checks: [
        {
          id: 'fix-not-visible',
          question:
            'You shipped an LCP fix a week ago. The lab shows a clear gain, but the Chrome report has barely moved. Did it fail?',
          answer:
            'Not necessarily. That report covers the last 28 days, so only about a quarter of the data includes the fix. Check your own field data, split by release, which shows the effect within a day. If that is flat as well, the lab run did not represent the affected users.',
          points: [
            '28-day window reacts slowly',
            'Own field data by release',
            'If flat there, the lab setup was not representative',
          ],
        },
        {
          id: 'worse-without-change',
          question:
            'The 75th percentile of LCP rose from 2.3 to 3.1 seconds, and nothing was deployed. What do you consider?',
          answer:
            'First, whether the audience changed. A campaign or a new country brings slower phones and networks, and the total can worsen while every segment stays the same. So compare by country, device and page type. Then look at things that change without a deploy: third-party scripts, tag manager, content, CDN configuration and backend latency.',
          points: [
            'A change in the traffic mix',
            'Compare within segments',
            'Third parties, content and CDN',
            'TTFB for backend changes',
          ],
        },
      ],
    },
    {
      id: 'budgets-and-investigation',
      title: 'Running an investigation and keeping the gain',
      level: 'staff',
      gist: 'Find who is slow and in which phase, change one thing, prove it in the field, and then set a limit so it stays fixed.',
      body: [
        'Performance work fails when it starts with solutions. Begin with the complaint and turn it into a number: which page, which metric, which users. Split the metric into its phases. Then reproduce it on a similar device with a slowed network and processor.',
        'State a guess that can be proven wrong: "LCP is late because the image is found only after the script". A quick test, such as overriding the file in DevTools, tells you whether it is worth building. Change one thing at a time, release it to part of the users, and compare the groups.',
        'Without protection every gain is lost in small steps. A **budget** is a limit that somebody notices: so many kilobytes of script per route, so much blocking time in a CI run. Size limits are stable and can block a merge. Timings vary between runs, so compare medians, and use them as warnings.',
        'A budget needs an owner and a rule for what happens when it is exceeded: remove something, make something smaller, or agree on an exception with a date. Tie it to an outcome the business follows, such as completed orders. Then the work gets time.',
      ],
      table: {
        columns: ['Step', 'Question', 'Tool'],
        rows: [
          ['Scope', 'Who is slow, and where?', 'Field data by page, device and country'],
          ['Split', 'Which phase is long?', 'LCP or INP attribution'],
          ['Reproduce', 'Do I see it too?', 'DevTools with throttling, a real phone'],
          ['Prove', 'Is my guess right?', 'Local override, one change'],
          ['Verify', 'Did users gain?', 'A/B comparison in field data'],
          ['Protect', 'Will it stay?', 'Budget in CI, alert on the 75th percentile'],
        ],
      },
      trap: 'Releasing five optimizations together. The number improves, nobody knows why, and when one of them causes a bug all five are reverted. Small separate changes are slower to ship and faster to learn from.',
      checks: [
        {
          id: 'where-to-start',
          question:
            'You join a team, and the manager says "the site is slow, fix it". What are your first steps?',
          answer:
            'I ask who says so and what they were doing. Then I read field data by page type and device, and pick the page with many users and a poor metric. I split the metric into phases, reproduce it on a phone, and look for one cause. I share the finding and an estimate before starting a larger change.',
          points: [
            'Turn the complaint into a metric',
            'Prioritize by users affected',
            'Split into phases and reproduce',
            'Evidence before solutions',
          ],
        },
        {
          id: 'budget-in-practice',
          question:
            'How do you set up a performance budget that developers do not simply switch off?',
          answer:
            'Start from the current values, not from an ideal, and tighten slowly. Block merges only on stable measures such as bundle size per route, and show timings as warnings. Print what grew and by how much in the pull request. Allow exceptions with an owner and an end date, so that the check stays credible.',
          points: [
            'Begin at the current state',
            'Block on stable measures only',
            'Explain the change in the pull request',
            'Exceptions with an owner and a date',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The delay is usually before the work',
      detail:
        'Most slow pages do not have slow parts, they have waiting parts: an image nobody had discovered, a click behind someone else’s task, a query behind another query. Look for gaps in the waterfall and the trace before you make anything smaller or faster.',
    },
    {
      title: 'Your laptop is the wrong witness',
      detail:
        'A developer machine on office internet hides nearly every problem in this guide. Keep an ordinary, older phone on your desk and use the product on it once a week. In an interview, mentioning which device you tested on says more than naming another tool.',
    },
    {
      title: 'Removing beats optimizing',
      detail:
        'Deferring, splitting and compressing all keep the cost and move it. The largest gains usually come from asking whether a script, a font weight or a widget is needed at all. It is a conversation more than a technique, and leading it is what makes the work senior.',
    },
  ],
};
