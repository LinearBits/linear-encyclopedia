import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'css',
  reviewed: '2026-12',
  scope: 'CSS as supported in current Chrome, Firefox and Safari',
  model:
    'For every element the browser settles two questions. First, which value does each property get: that is the cascade. Second, how big is the box and where does it go: that is layout, and the rules depend on the `display` of the parent. When something looks wrong, find out which of the two you are looking at. A style that is crossed out in the inspector is a cascade problem. A style that applies and does nothing is a layout problem.',
  concepts: [
    {
      id: 'cascade',
      title: 'The cascade and inheritance',
      level: 'core',
      gist: 'When several rules set the same property, the browser compares them in a fixed order of tests, and specificity is only one of these tests.',
      body: [
        'The browser collects every declaration that matches the element and compares them step by step. First come origin and `!important`, then inline styles, then **cascade layers**, then specificity, and last the order in the file. A later step counts only if the earlier ones are equal.',
        'Specificity has three numbers: IDs, then classes with attributes and pseudo-classes, then elements. One ID beats any number of classes.',
        '`@layer reset, components, utilities` sets an order that you choose. A rule in a later layer wins over one in an earlier layer, even if the earlier selector has an ID. Styles outside every layer beat normal styles in any layer.',
        'Some properties, such as `color` and `font-size`, are **inherited** if no rule matches the element itself. Inheritance is the weakest source: even `* { color: gray }` wins against a color that comes down from the parent.',
      ],
      example: {
        title: 'A class beats an ID',
        lang: 'css',
        code: `@layer base, components;

@layer base {
  #app button {
    color: black;
  }
}

@layer components {
  .btn {
    color: white;
  }
}`,
        note: 'A button with class btn inside #app is white. The layer order is compared before specificity, so the ID never gets a say.',
      },
      trap: 'Using `!important` in layers without knowing that it **reverses** their order. An important rule in the first layer beats an important rule in the last one, and it beats unlayered important rules too.',
      checks: [
        {
          id: 'inherited-or-matched',
          question:
            'A section has `#main { color: navy }`. Paragraphs inside it are gray because of `* { color: gray }`. Why does the ID lose?',
          answer:
            'The ID rule matches the section, not the paragraph. The paragraph could only inherit its color, and an inherited value is used only when no declaration matches the element. The universal selector does match it, so it wins although its specificity is zero. Set defaults on `body` and let them inherit.',
          points: [
            'Specificity compares rules that match the same element',
            'Inheritance applies only if nothing matches',
            'Set text defaults on the root and avoid the star selector',
          ],
        },
        {
          id: 'layer-adoption',
          question:
            'You want your own styles to beat a component library whose selectors are more specific. How do cascade layers help, and what do you watch for?',
          answer:
            'Import the library into a layer, for example `@import "lib.css" layer(vendor)`. Your unlayered styles, or those in a later layer, then win with simple selectors. Watch for `!important` in the library, because in an earlier layer it becomes stronger. Declare the layer order once, at the top of the first stylesheet.',
          points: [
            'Put the library into an early layer',
            'Layer order comes before specificity',
            'Important declarations reverse the order',
            'Declare the order in one place',
          ],
        },
      ],
    },
    {
      id: 'box-model',
      title: 'The box model',
      level: 'core',
      gist: 'A box is content, padding, border and margin, and by default `width` measures the content only.',
      body: [
        'With the default, `box-sizing: content-box`, padding and border are **added** to the width you set. A box with `width: 200px`, 20 pixels of padding and a 2 pixel border is 244 pixels wide. With `border-box` it stays at 200, and the content gets what is left.',
        'Most projects set `border-box` on everything, because then `width: 100%` with padding does not stick out of the parent.',
        'Margin is outside the box. It has no background and takes no clicks. Padding is inside and has both. That is why you make a small button easier to hit with padding.',
        'Percentages in padding and margin refer to the **width** of the containing block, also for top and bottom. `height: 50%` refers to the height of the parent and does nothing if that height is `auto`.',
      ],
      example: {
        title: 'The usual reset',
        lang: 'css',
        code: `*,
*::before,
*::after {
  box-sizing: border-box;
}

.field {
  width: 100%;
  padding: 12px;
  border: 1px solid;
}`,
        note: 'The field is exactly as wide as its parent. With content-box it would be 26 pixels wider and cause a horizontal scrollbar.',
      },
      trap: 'Giving text containers a fixed `height`. The text grows with the language, the zoom level and the user’s font size, and then it spills out. Use `min-height` or padding.',
      checks: [
        {
          id: 'percent-height',
          question:
            'You set `height: 100%` on a child and nothing happens. Why, and what do you do?',
          answer:
            'A percentage needs a known height to refer to. If the parent has `height: auto`, its height depends on its content, so the percentage is ignored. Give the parent a real height, or let layout do the work: a flex or grid parent stretches its items, and `min-height: 100dvh` fills the screen.',
          points: [
            'Percentages need a definite parent height',
            'An auto height depends on the content',
            'Flex and grid stretch their items instead',
          ],
        },
        {
          id: 'margin-or-padding',
          question:
            'Margin, padding or `gap`: how do you decide where spacing between elements belongs?',
          answer:
            'Padding is space inside a box: it shares the background and is part of the click area. Space between siblings belongs to the parent, so I use `gap` in a flex or grid container. A component that sets its own outer margin is hard to reuse, because every place it is used in needs a different distance.',
          points: [
            'Padding belongs to the component',
            'The parent sets distances, with gap',
            'No outer margins on reusable components',
          ],
        },
      ],
    },
    {
      id: 'formatting-contexts',
      title: 'Normal flow and margin collapse',
      level: 'core',
      gist: 'Blocks stack from top to bottom, and vertical margins that touch merge into one unless something separates them.',
      body: [
        'Without flex or grid, blocks take the full width and stack, and text flows in lines. This is **normal flow**. In it, the vertical margins of two blocks that touch **collapse**: margins of 30 and 20 pixels give 30, not 50.',
        'It also happens between a parent and its first or last child. The margin of a heading at the top of a card moves out of the card and pushes the whole card down, unless the card has padding or a border there.',
        'A **block formatting context** is a closed area. Margins do not leave it, and it contains its floats. `display: flow-root` creates one and has no other effect. `overflow: hidden` creates one as well, but it also cuts off shadows, menus and focus rings.',
        'The items of a flex or grid container never collapse their margins. The same two blocks are 50 pixels apart there.',
      ],
      example: {
        title: 'Where did the margin go?',
        lang: 'html',
        code: `<div class="card"><h2>Title</h2></div>

<style>
  h2 {
    margin: 40px 0 0;
    line-height: 20px;
  }
  .card {
    background: tomato;
    /* display: flow-root; */
  }
</style>`,
        note: 'The red box is 20 pixels high, and the 40 pixels are above it. With flow-root the margin stays inside, and the box is 60 pixels high.',
      },
      trap: 'Adding `overflow: hidden` to stop the collapse. Months later a dropdown inside the card is cut off, and nobody remembers why the rule is there.',
      checks: [
        {
          id: 'margin-escapes',
          question:
            'A heading has a top margin, but the gap appears above its card instead of inside it. What is going on, and how do you fix it?',
          answer:
            'Nothing separates the top margin of the heading from the edge of the card, so the two margins collapse and the space ends up outside. Padding or a border on the card stops it, and so does `display: flow-root`, or making the card a flex or grid container. Best is to give the card padding and the heading no margin.',
          points: [
            'Margins of parent and first child collapse',
            'Padding or a border separates them',
            'flow-root, flex and grid keep them inside',
          ],
        },
        {
          id: 'when-margins-collapse',
          question:
            'Two paragraphs have margins of 30 and 20 pixels. How far apart are they in normal flow, and how far in a flex column?',
          answer:
            'In normal flow they are 30 pixels apart, because touching vertical margins collapse to the larger one. In a flex column they are 50 apart, because flex items do not collapse margins. Horizontal margins never collapse. This is why changing a wrapper to flex can shift the spacing, and why `gap` is easier to predict.',
          points: [
            'Normal flow takes the larger margin',
            'Flex and grid items add both',
            'Only vertical margins collapse',
          ],
        },
      ],
    },
    {
      id: 'positioning-and-stacking',
      title: 'Positioning and stacking contexts',
      level: 'core',
      gist: 'A `z-index` is compared only inside its own stacking context, so a huge number cannot lift an element out of a low parent.',
      body: [
        '`relative` moves a box visually and keeps its space. `absolute` takes it out of the flow and places it relative to the nearest ancestor that is positioned. `fixed` uses the viewport, unless an ancestor has a `transform` or `filter`: then that ancestor takes over.',
        '`sticky` behaves like `relative` until the element reaches the edge you gave it, and then it stays there. It never leaves its parent. It also refers to the nearest ancestor with a scrolling `overflow`, and `overflow: hidden` counts as one.',
        'A **stacking context** is a group that is painted as one piece. Among others, these create one: a positioned element with a `z-index`, `opacity` below 1, `transform`, `filter`, `position: fixed` and `sticky`. Inside the group the numbers count. Outside, only the number of the group counts.',
        'For things that must be above everything, use the **top layer**: `<dialog>` opened with `showModal()`, or an element with `popover`. The browser paints it above all contexts, so no `z-index` is needed. `isolation: isolate` creates a context on purpose, so that a component’s numbers stay private.',
      ],
      example: {
        title: '9999 loses to 2',
        lang: 'html',
        code: `<header>Menu</header>
<main>
  <div class="modal">...</div>
</main>

<style>
  header { position: fixed; z-index: 2; }
  main   { position: relative; z-index: 1; }
  .modal { position: fixed; z-index: 9999; inset: 0; }
</style>`,
        note: 'The header covers the modal. The 9999 counts only inside main, and main as a whole is at 1.',
      },
      trap: 'Raising the number until it works. The next component raises it further, and the first `opacity` or `transform` on a wrapper breaks all of them at once.',
      checks: [
        {
          id: 'z-index-ignored',
          question:
            'A tooltip with `z-index: 9999` is still behind the next card. How do you find the cause?',
          answer:
            'Some ancestor creates a stacking context that is lower than the next card. I walk up from the tooltip and look for `z-index`, `opacity`, `transform`, `filter` or `will-change`. Then I raise the ancestor, remove the property, or move the tooltip out with a portal. The `popover` attribute avoids the problem, because it uses the top layer.',
          points: [
            'The z-index counts only in its context',
            'Look for the ancestor that creates one',
            'transform and opacity create one too',
            'The top layer avoids the problem',
          ],
        },
        {
          id: 'sticky-does-not-stick',
          question:
            'A header has `position: sticky` and scrolls away anyway. What are the usual reasons?',
          answer:
            'First, there is no `top` value, so there is no edge to stick to. Second, an ancestor has `overflow: hidden` or `auto`, and the header sticks to that box instead of the page. `overflow: clip` cuts off content without this effect. Third, the parent is no taller than the header, so there is no room to move.',
          points: [
            'top or another edge is missing',
            'An ancestor with overflow becomes the reference',
            'It cannot leave its parent',
            'overflow: clip does not have this effect',
          ],
        },
      ],
    },
    {
      id: 'flexbox',
      title: 'Flexbox',
      level: 'core',
      gist: 'Flexbox lays items out in one direction, starts from their natural size, and then hands out or takes away space.',
      body: [
        'Each item starts with its `flex-basis`. If there is space left, `flex-grow` divides it. If there is too little, `flex-shrink` takes it away, and larger items give up more. So `flex-grow: 2` means twice the **extra** space, not twice the size.',
        '`flex: 1` sets the basis to 0, so all the space is extra and the items become equally wide. `flex: auto` starts from the content, so an item with more text ends up wider.',
        'An item does not shrink below its content by default, because `min-width` is `auto`. A long line without breaks therefore pushes the whole row wider. `min-width: 0` allows it to shrink.',
        '`justify-content` works along the main direction and `align-items` across it. With `flex-direction: column` the two swap. An `auto` margin takes all the free space on its side, which is the simplest way to push one item to the far end.',
      ],
      example: {
        title: 'A title that gets cut off, and a button that does not move',
        lang: 'css',
        code: `.row {
  display: flex;
  gap: 12px;
}
.row .text {
  flex: 1;
  min-width: 0;
}
.row .title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}`,
        note: 'Without min-width: 0 the text block is as wide as the full title, and the button after it is pushed out of the row.',
      },
      trap: 'Changing the visual order with `order` or `row-reverse`. The keyboard and screen readers follow the HTML, so the focus jumps around the page.',
      checks: [
        {
          id: 'flex-one-or-auto',
          question:
            'Two columns with `flex: 1` are equally wide, but with `flex: auto` they are not. Why?',
          answer:
            '`flex: 1` means grow 1, shrink 1, basis 0. All the space is shared, so both get half. `flex: auto` has the basis `auto`: each item first takes the width of its content, and only the rest is shared equally. The column with more text ends up wider.',
          points: [
            'The basis is the starting size',
            'flex: 1 starts from zero',
            'flex: auto starts from the content',
            'Grow shares only what is left',
          ],
        },
        {
          id: 'grow-in-column',
          question:
            'A page is a flex column, and `main` has `flex: 1`, but the footer does not reach the bottom of the screen. What is missing?',
          answer:
            'The container is only as high as its content, so there is no free space to share. Growing works only if the container is larger than its items. Give it `min-height: 100dvh`. Then `main` takes the rest and the footer sits at the bottom, and longer pages still grow.',
          points: [
            'No height on the container means no free space',
            'min-height on the container creates it',
            'min-height, not height, so content can grow',
          ],
        },
      ],
    },
    {
      id: 'grid',
      title: 'Grid',
      level: 'core',
      gist: 'With grid the parent defines rows and columns first, and the items are placed into them.',
      body: [
        'Grid works in two directions at once, and the parent decides the sizes. Use it when things must line up across rows. Use flexbox when the items decide how much space they need, as in a toolbar.',
        '`fr` is a share of the space that is left after fixed sizes and gaps. But `1fr` means `minmax(auto, 1fr)`, so a column cannot get narrower than its longest word. Write `minmax(0, 1fr)` when the columns must stay equal.',
        '`repeat(auto-fit, minmax(16rem, 1fr))` fits as many columns as there is room for, without any media query. `auto-fit` closes the empty columns, so that few items stretch. `auto-fill` keeps them empty.',
        'With **subgrid** a child uses the tracks of its parent. The titles, texts and buttons of cards in a row then line up with each other, although each card is its own element.',
      ],
      example: {
        title: 'Responsive cards without a breakpoint',
        lang: 'css',
        code: `.cards {
  display: grid;
  gap: 1rem;
  grid-template-columns:
    repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
}`,
        note: 'The min() is for containers narrower than 16rem. Without it, the single column stays at 16rem and sticks out.',
      },
      table: {
        columns: ['Two cards in a 1000px container', 'Columns'],
        rows: [
          ['`auto-fit`', 'Two of 492px, they fill the row'],
          ['`auto-fill`', 'Three of 323px, the last one is empty'],
        ],
      },
      trap: 'Building a page grid from nested flex rows with percentage widths. The rows know nothing about each other, so nothing lines up when the content changes.',
      checks: [
        {
          id: 'grid-or-flexbox',
          question: 'How do you decide between grid and flexbox?',
          answer:
            'I ask who decides the sizes. If the layout does, with rows and columns that must line up, I use grid. If the content does, along one line, as in a toolbar or a list of tags, I use flexbox. They combine well: a grid for the page, and flex inside the components.',
          points: [
            'Grid: the parent defines tracks in two directions',
            'Flexbox: content decides along one direction',
            'Combining them is normal',
          ],
        },
        {
          id: 'unequal-fr',
          question:
            'Two columns are set to `1fr 1fr`, but one is much wider. Why, and what fixes it?',
          answer:
            '`1fr` has an automatic minimum: the column cannot be narrower than its content allows, for example a long URL, a table or a code block. That column takes what it needs, and the other gets the rest. `minmax(0, 1fr)` removes the minimum. The long content then has to wrap or scroll inside its column.',
          points: [
            '1fr is minmax(auto, 1fr)',
            'Unbreakable content sets the minimum',
            'minmax(0, 1fr) makes them equal',
            'Handle the overflow inside the column',
          ],
        },
      ],
    },
    {
      id: 'sizing-and-units',
      title: 'Units and sizing',
      level: 'core',
      gist: 'Choose the unit by what the size should follow: the user’s font size, the element’s own text, the viewport or nothing.',
      body: [
        '`rem` follows the font size of the root element, which is the browser setting unless you change it. A user who needs larger text sets it there. If your font sizes are in `px`, that setting has no effect.',
        '`em` follows the font size of the element itself. That suits padding that should grow with the text of a button. As a `font-size` it multiplies with each level of nesting.',
        'On phones, `100vh` is the height with the toolbar hidden, so the bottom of a full-screen layout is covered while the toolbar is visible. `100svh` is the smallest height, and `100dvh` follows the toolbar as it moves.',
        '`clamp(min, preferred, max)` lets a value grow between two limits. Give `line-height` a number without a unit. `1.5` is multiplied by the font size of each element, but `1.5em` is calculated once, and children with larger text inherit the small result.',
      ],
      example: {
        title: 'Text that grows with the screen',
        lang: 'css',
        code: `h2 {
  font-size: clamp(1rem, 0.75rem + 1vw, 1.5rem);
  line-height: 1.25;
}`,
        note: 'With the default font size it is 16px up to a 400px wide screen, 24px from 1200px, and grows evenly in between.',
      },
      trap: 'Using `vw` alone for font sizes. It ignores zoom, so users cannot enlarge the text, which fails WCAG 1.4.4. Always add a `rem` part.',
      checks: [
        {
          id: 'rem-or-px',
          question: 'When do you use `rem`, `em` and `px`?',
          answer:
            '`rem` for font sizes and most spacing, so that they follow the font size a user chose in the browser. `em` for spacing that belongs to the text of the element, such as the padding of a badge. `px` for things that should not scale with text, such as a hairline border.',
          points: [
            'rem respects the browser font setting',
            'em follows the element’s own text',
            'px for borders and fine details',
          ],
        },
        {
          id: 'mobile-viewport-height',
          question:
            'A full-screen page with `height: 100vh` hides its bottom button on phones. Why, and what do you use?',
          answer:
            'Mobile browsers calculate `vh` as if the toolbar were hidden. While it is visible, the page is taller than the visible area. `100svh` always fits. `100dvh` follows the toolbar, but the layout moves while it slides. For a page with a button at the bottom, I use `min-height: 100svh`.',
          points: [
            'vh assumes that the toolbar is hidden',
            'svh is the safe minimum',
            'dvh follows, and causes some movement',
            'Prefer min-height to height',
          ],
        },
      ],
    },
    {
      id: 'responsive',
      title: 'Media and container queries',
      level: 'production',
      gist: 'Media queries ask about the screen and the user, container queries ask how much space the component was given.',
      body: [
        'Start with layouts that adapt by themselves: wrapping, `auto-fit` grids, `clamp()`. Add a query only where the **structure** has to change, at the width where the content stops working, not at the width of some phone.',
        'A media query knows the viewport. A card in a sidebar and the same card in the main area get the same answer. With `container-type: inline-size` on a wrapper, `@container (width > 30rem)` asks about the wrapper, so the card works in both places.',
        'There is a rule behind this. An element cannot style **itself** based on its own size, because the style could change the size again. So the container is always an ancestor. For the same reason, an inline-size container ignores its content when it calculates its width. If it should shrink to fit, it collapses to zero.',
        'Media queries also report preferences: `prefers-reduced-motion`, `prefers-color-scheme`, `hover` and `pointer`. Ask about the ability, not the device. A laptop can have a touch screen.',
      ],
      example: {
        title: 'The card asks its wrapper',
        lang: 'css',
        code: `.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: 1rem;
}

@container (width > 30rem) {
  .card {
    grid-template-columns: 10rem 1fr;
  }
}`,
        note: 'The query cannot change .card-slot itself, only what is inside it. That is why the extra wrapper is needed.',
      },
      trap: 'Hiding content that is only for desktop with `display: none`. It is still in the HTML, its scripts still run, and images without `loading="lazy"` are still downloaded.',
      checks: [
        {
          id: 'container-collapses',
          question:
            'You add `container-type: inline-size` to an element, and it disappears. What happened?',
          answer:
            'An inline-size container calculates its width without looking at its content, because the content may depend on that width. Where the width comes from the content, for example in a flex row or an inline block, nothing is left and it becomes zero. Give it a width, let it grow, or put the containment on a parent that has one.',
          points: [
            'Containment ignores the width of the content',
            'Otherwise size and style would depend on each other',
            'Give the container its width from outside',
          ],
        },
        {
          id: 'choosing-breakpoints',
          question: 'How do you choose breakpoints for a new page?',
          answer:
            'I start narrow and widen the window until the layout looks wrong: lines too long, or too much empty space. There I add a breakpoint, in `rem` so that it also reacts to larger text. Device lists change every year, the content does not. Many components need none, because wrapping and grid adapt.',
          points: [
            'Let the content decide, not a device list',
            'Start with the narrow layout',
            'Use rem in queries',
            'First try layouts that adapt by themselves',
          ],
        },
      ],
    },
    {
      id: 'custom-properties',
      title: 'Custom properties and theming',
      level: 'production',
      gist: 'A custom property is a real, inherited property, so it can differ per element and change while the page is running.',
      body: [
        'A Sass variable is replaced at build time and is gone. A **custom property** is part of the page. Children inherit it, a media query or a class can change it, and JavaScript can set it. Everything that uses it updates.',
        'That makes themes simple. Components use names for a **purpose**, such as `--surface` or `--text-muted`, and a theme gives them values. If a component uses `--gray-200` directly, dark mode has nothing to change.',
        'The browser cannot check a custom property when it reads the file. If the value turns out not to fit, as in `color: var(--gap)`, the declaration is dropped when the value is computed. It is then too late to use an earlier rule, so the property gets its inherited or initial value.',
        'A property is calculated **where it is declared**. If `:root` has `--double: calc(var(--base) * 2)`, a child that changes `--base` still inherits the finished result. Declare derived values on the element that uses them.',
      ],
      example: {
        title: 'Two themes, with a manual switch',
        lang: 'css',
        code: `:root {
  color-scheme: light dark;
  --surface: light-dark(#ffffff, #16181d);
  --text: light-dark(#1b1d22, #e8eaee);
}
:root[data-theme='light'] { color-scheme: light; }
:root[data-theme='dark'] { color-scheme: dark; }

body {
  background: var(--surface);
  color: var(--text);
}`,
        note: 'Without the attribute the page follows the system. color-scheme also switches scrollbars and form controls.',
      },
      trap: 'Expecting a fallback for wrong values. `var(--c, blue)` is used only if `--c` is **not set**. If it holds something that is not a color, the fallback is ignored.',
      checks: [
        {
          id: 'invalid-variable',
          question:
            'A rule has `color: red` and then `color: var(--c)`. `--c` contains `20px`. Which color do you see, and why not red?',
          answer:
            'You see the inherited color. The second line wins the cascade when the file is read, because the browser cannot know yet what the variable holds. Later, the value does not fit, and the red declaration is already gone. So `color` behaves as if it were unset. Registering the variable with `@property` gives it a type and a safe initial value.',
          points: [
            'Invalid only when the value is computed',
            'The earlier declaration was already discarded',
            'It falls back to the inherited or initial value',
            '@property adds a type',
          ],
        },
        {
          id: 'theme-flash',
          question:
            'A user chose dark mode, but each page load flashes white first. What causes this, and how do you prevent it?',
          answer:
            'The choice is stored in the browser and applied by JavaScript that runs after the first paint. Set it earlier: a tiny inline script in the `<head>` reads the value and sets an attribute on `<html>`, before anything is painted. If the choice is in a cookie, the server can write the attribute itself.',
          points: [
            'The theme is applied after the first paint',
            'Use an inline script in the head',
            'Or render the attribute on the server',
            'Set color-scheme as well',
          ],
        },
      ],
    },
    {
      id: 'modern-selectors',
      title: 'Modern selectors',
      level: 'production',
      gist: '`:has()` selects an element by what it contains, and `:where()` lets you write rules that are easy to override.',
      body: [
        '`:has()` asks about descendants or the elements that follow. `.field:has(:user-invalid)` styles a field when the input inside it is wrong. This used to need JavaScript and an extra class. Keep it close to its target: `body:has(...)` makes the browser check again after many changes in the page.',
        '`:is()` and `:where()` both take a list. `:is()` counts with the specificity of its **strongest** entry. `:where()` always counts as zero, so it suits resets and library defaults that others should be able to override with one class.',
        'Native **nesting** works like `:is()`. In `.card, #promo { h3 { ... } }` the inner rule has the specificity of the ID, even for the heading of a `.card`. Sass writes two separate selectors, so moving from Sass can change which rule wins.',
        'Before you use something new, look up its **Baseline** status. `:has()`, nesting and `:where()` work in all current browsers. `@scope` reached the last of them in March 2026, so older versions still lack it.',
      ],
      example: {
        title: 'State without JavaScript',
        lang: 'css',
        code: `.field:has(:user-invalid) {
  border-color: crimson;
}

.gallery:has(> :nth-child(5)) {
  grid-template-columns: repeat(3, 1fr);
}

:where(.prose) a {
  text-decoration: underline;
}`,
        note: 'The second rule applies to galleries with at least five children. The third counts as one element, so any class on the link overrides it.',
      },
      trap: 'Using a selector that an older browser does not know inside a normal list, such as `.a, .b:new-thing`. The whole rule is dropped, including the part for `.a`.',
      checks: [
        {
          id: 'is-or-where',
          question:
            'What is the difference between `:is()` and `:where()`, and when does it matter?',
          answer:
            'They match the same elements and count differently. `:is()` takes the specificity of its strongest argument, even for elements that matched a weaker one. `:where()` counts as zero. I use `:where()` for resets and shared defaults, so that one class can override them, and `:is()` to shorten long lists.',
          points: [
            'Same matching, different specificity',
            ':is takes the strongest argument',
            ':where is always zero',
          ],
        },
        {
          id: 'replace-js-with-has',
          question:
            'Name two things you would now do with `:has()` instead of JavaScript, and one case where you would be careful.',
          answer:
            'Marking a form field when its input is invalid, and changing a card’s layout when it contains an image. Both used to need a class set by a script. I would be careful with a broad anchor such as `body:has(...)` on a page that changes often, because the browser may have to check it again after every change.',
          points: [
            'Parent styles that depend on a child',
            'No class to keep in sync',
            'Avoid broad anchors on busy pages',
          ],
        },
      ],
    },
    {
      id: 'accessibility',
      title: 'Accessibility in CSS',
      level: 'production',
      gist: 'CSS decides who can read the text, see the focus and use the page zoomed in, so these are requirements and not extras.',
      body: [
        'Each way of hiding something hides it from different people. Decide first who should still get the content, and then pick from the table.',
        'Keyboard users need to see where they are. Never remove an outline without a replacement. `:focus-visible` shows it when the browser thinks it helps, mostly for keyboard use, so there is no reason to remove it for the mouse. Draw it with `outline`, because `box-shadow` is switched off in forced colors mode.',
        'WCAG AA asks for a contrast of 4.5 to 1 for normal text and 3 to 1 for large text, for targets of at least 24 by 24 CSS pixels with some exceptions, and for pages that work at a width of 320 pixels. That is what a 1280 pixel window becomes at 400% zoom.',
        'Large movements can make people dizzy. Put them behind `prefers-reduced-motion`, and replace a slide with a short fade. Do not signal anything by color alone.',
      ],
      table: {
        columns: ['Technique', 'Takes up space', 'Focus', 'Screen readers'],
        rows: [
          ['`display: none`', 'No', 'No', 'No'],
          ['`visibility: hidden`', 'Yes', 'No', 'No'],
          ['`opacity: 0`', 'Yes', 'Yes', 'Yes'],
          ['Visually hidden class', 'No', 'Yes', 'Yes'],
          ['`aria-hidden="true"`', 'Yes', 'Yes', 'No'],
        ],
      },
      trap: 'Hiding a closed menu with `opacity: 0` alone. Nobody sees it, but the Tab key still walks through every link in it. Add `visibility: hidden` or the `inert` attribute.',
      checks: [
        {
          id: 'hide-visually',
          question:
            'A button shows only an icon. How do you give it a name for screen readers, and why does `display: none` on the text not work?',
          answer:
            '`display: none` removes the text for everybody, so the button has no name. Use a visually hidden class that shrinks the text to one clipped pixel and keeps it in the accessibility tree, or an `aria-label`. Mark the icon with `aria-hidden`, so that it is not announced as well.',
          points: [
            'display: none hides it from everyone',
            'A visually hidden class keeps it available',
            'aria-label is the alternative',
            'Hide the decorative icon',
          ],
        },
        {
          id: 'focus-outline',
          question:
            'Design wants to remove the focus ring because it appears on click. What do you suggest?',
          answer:
            'Keep a ring and use `:focus-visible`. Browsers then show it for keyboard use and normally not when a button is clicked with the mouse. I would style it to fit the design, with enough contrast and an `outline-offset`. Removing it completely leaves keyboard users without any idea where they are, and it fails WCAG.',
          points: [
            'focus-visible solves the complaint',
            'Style the ring, do not remove it',
            'Use outline, it survives forced colors',
            'Without it the page cannot be used by keyboard',
          ],
        },
      ],
    },
    {
      id: 'rendering-cost',
      title: 'Rendering cost and animation',
      level: 'production',
      gist: 'A change can cost layout, paint or only compositing, and an animation pays that price again in every frame.',
      body: [
        'After a change the browser works through a chain. It recalculates styles, then **layout** (size and position), then **paint** (pixels), then **compositing** (putting the layers together). Changing `width` or `top` starts at layout, and that can move many other elements. Changing a color starts at paint. `transform` and `opacity` can often skip both.',
        'At 60 frames per second there are 16.7 milliseconds for everything in a frame. An animation of `transform` can run on the compositor, outside the main thread, so it stays smooth even while JavaScript is busy.',
        'Layout is normally done once per frame. If a script writes a style and then reads `offsetHeight`, the browser has to do the layout immediately to give a correct answer. In a loop this is **layout thrashing**. Read everything first, then write.',
        'For long pages, `content-visibility: auto` skips the work for sections that are off screen. Add `contain-intrinsic-size` with an estimated height, or the scrollbar will jump. `will-change` prepares a layer, but it uses memory, so set it only where you measured a problem.',
      ],
      example: {
        title: 'Move with transform, and ask about motion',
        lang: 'css',
        code: `.drawer {
  transform: translateX(-100%);
  visibility: hidden;
  transition: transform 200ms ease-out, visibility 200ms;
}
.drawer[data-open] {
  transform: none;
  visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
  .drawer { transition: none; }
}`,
        note: 'The visibility takes the closed drawer out of the tab order. Its transition makes it wait until the drawer has moved out.',
      },
      trap: 'Writing `transition: all`. It also animates properties you change later without thinking about it, such as `height` or `padding`, and each of them costs layout in every frame.',
      checks: [
        {
          id: 'transform-or-left',
          question:
            'Why is animating `transform` smoother than animating `left`, although both move the box by the same distance?',
          answer:
            '`left` changes the layout, so the browser calculates positions and paints again in every frame, on the main thread. `transform` does not affect the layout. The element can be painted once and moved by the compositor, so it keeps running while JavaScript is busy. The space in the layout stays where it was.',
          points: [
            'left triggers layout and paint per frame',
            'transform needs only compositing',
            'The compositor works beside the main thread',
          ],
        },
        {
          id: 'layout-thrashing',
          question: 'What is layout thrashing? Describe code that causes it and how you fix it.',
          answer:
            'It is layout that is forced many times within one frame. A loop sets the width of an element, then reads `offsetHeight`, and repeats. Every read needs a fresh layout because of the write before it. Read all values first and write afterwards, or use `ResizeObserver`. The performance panel in the browser marks forced layouts.',
          points: [
            'A read after a write forces layout',
            'In a loop it happens per item',
            'Do all reads first, then all writes',
            'The performance panel shows it',
          ],
        },
      ],
    },
    {
      id: 'loading-and-layout-shift',
      title: 'Loading CSS, fonts and layout shift',
      level: 'staff',
      gist: 'The browser shows nothing until the stylesheets in the head have arrived, and moves things around when sizes come late.',
      body: [
        'A stylesheet in the `<head>` **blocks rendering**. The browser waits, because it would otherwise show unstyled text and change it a moment later. So keep this CSS small, serve it from your own domain, and avoid `@import`: the browser finds the second file only after it has loaded the first.',
        'You can put the styles for the first screen into the HTML and load the rest later. It saves a request on the first visit. In return, that CSS is not cached separately, and somebody has to maintain the split, so let a tool do it or leave it.',
        'Fonts arrive late. With `font-display: swap` the text appears at once in a fallback font and changes later. If the two fonts have different widths, lines break differently and the page **shifts**. `size-adjust` in a second `@font-face` scales the fallback to match.',
        'Reserve space for everything that comes later. Images need `width` and `height` attributes or an `aspect-ratio`. Ads, embeds and banners need a `min-height`. The metric for this is Cumulative Layout Shift, and up to 0.1 is considered good.',
      ],
      example: {
        title: 'A fallback font with matching width',
        lang: 'css',
        code: `@font-face {
  font-family: 'Brand';
  src: url('/fonts/brand.woff2') format('woff2');
  font-display: swap;
}
@font-face {
  font-family: 'Brand Fallback';
  src: local('Arial');
  size-adjust: 104%;
}
body {
  font-family: 'Brand', 'Brand Fallback', sans-serif;
}`,
        note: 'The percentage depends on your font. Tools can calculate it, and frameworks such as Next.js do it for you.',
      },
      trap: 'Preloading every font file and weight. They compete with the styles and the main image for the connection. Preload the one or two files that the first screen needs.',
      checks: [
        {
          id: 'render-blocking-css',
          question:
            'The HTML arrives quickly, but the screen stays white for two seconds. How can CSS be the cause, and what do you try?',
          answer:
            'Stylesheets in the head block rendering until they are loaded. I look in the network panel for large files, other domains and `@import` chains. Then I remove unused CSS, split it by page, host it on the same domain, and load what is only for print or other media with a `media` attribute. Scripts without `defer` can also be the cause.',
          points: [
            'CSS in the head blocks the first paint',
            'Other domains and @import add round trips',
            'Split it and remove what is not used',
            'Check for blocking scripts too',
          ],
        },
        {
          id: 'reduce-layout-shift',
          question:
            'Users complain that the page jumps while it loads. Which causes do you check, and what do you do about each?',
          answer:
            'Images without dimensions: add `width` and `height`, so that the browser can reserve the space. Web fonts: adjust the metrics of the fallback font. Content inserted above what people are reading, such as banners: reserve a place or show it as an overlay. The performance panel lists each shift with the elements that moved.',
          points: [
            'Dimensions or aspect-ratio for media',
            'A fallback font with matching metrics',
            'Reserve space for late content',
            'Find the elements with the performance panel',
          ],
        },
      ],
    },
    {
      id: 'architecture',
      title: 'CSS that survives a large team',
      level: 'staff',
      gist: 'All class names share one global space, so every method for large projects is a way to limit how far a rule can reach.',
      body: [
        'By default any rule can affect any page. So nobody dares to delete anything, and the file only grows. The methods below differ in **how** they limit this, but all of them do.',
        'Whichever you choose, agree on three things. **Design tokens**, custom properties for colors, spacing and type, so that values are not invented per component. A **layer order**, so that overriding does not depend on the import order. And one owner for the shared parts.',
        'Give components a public interface. A button that reads `--btn-bg` with a default can be adjusted from outside without anyone knowing its inner structure. Selectors that reach into a component from outside, such as `.sidebar .btn span`, break with its next change.',
        'Let tools keep the rules. Stylelint can forbid raw colors and IDs in selectors, visual regression tests catch side effects, and a size limit in CI makes growth visible.',
      ],
      table: {
        columns: ['Approach', 'How it limits reach', 'Price'],
        rows: [
          ['Naming, such as BEM', 'By convention', 'Works only with discipline'],
          [
            'CSS Modules',
            'Class names made unique at build time',
            'Sharing needs tokens or composition',
          ],
          [
            'Utility classes',
            'Styles sit on the element itself',
            'Long class lists, a vocabulary to learn',
          ],
          [
            'Runtime CSS-in-JS',
            'Generated per component',
            'Work in the browser, client components only',
          ],
        ],
      },
      trap: 'Rewriting all styles in a new system at once. For months you have both, and a freeze on design changes. Put the old CSS into the lowest layer and migrate component by component.',
      checks: [
        {
          id: 'styling-approach',
          question:
            'Your team starts a new product and asks which styling approach to use. How do you decide?',
          answer:
            'I look at the framework, the team and the design system. With server components, I prefer something without run-time work: CSS Modules or utility classes. Modules suit people who like to write CSS, utilities suit fast changes with fixed tokens. Tokens, layers and linting matter more than the choice, so I settle those first.',
          points: [
            'Rendering model of the framework',
            'What the team knows',
            'Run-time cost',
            'Tokens and rules matter more than the tool',
          ],
        },
        {
          id: 'delete-unused-css',
          question:
            'A 400 KB stylesheet has grown for years. How do you find out what can be deleted, without breaking pages?',
          answer:
            'The coverage panel shows what one page did not use, but not states such as errors, dialogs or other roles. So I collect class names from templates and scripts, including names that are put together at run time, and compare. Then I delete in small steps, by component, with visual regression tests, and watch for reports before the next step.',
          points: [
            'Coverage is a hint, not proof',
            'Class names can be built dynamically',
            'Small deletions with visual tests',
            'Prevent regrowth with scoping',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The parent lays out, the child fills',
      detail:
        'Most reusable components become hard to reuse because they set their own margin, width or position. If a component fills the space it gets and the parent decides distance and size, it works in a sidebar, a modal and a grid without a single extra class.',
    },
    {
      title: 'Remove a rule before you add one',
      detail:
        'When a layout is broken, the cause is often a property somebody added to fix something else: a fixed height, an `overflow: hidden`, a `z-index`. Switch rules off in the inspector one at a time. The fix that deletes a line is usually the right one.',
    },
    {
      title: 'Test with bad content',
      detail:
        'A layout that works with the text from the design file proves little. Try a name with forty characters, a German translation, an empty list, 200% zoom and a missing image. Interviewers notice when you bring this up before they ask.',
    },
  ],
};
