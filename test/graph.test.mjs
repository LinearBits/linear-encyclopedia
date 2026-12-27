import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { bundleToolsScript } from '../scripts/pages/toolPages.mjs';

test('knowledge graph skips fallbackPanel DOM rebuilds and style recalcs on pan/zoom and preserves open <details>', () => {
  const rafQueue = [];
  const flushRaf = () => {
    while (rafQueue.length > 0) {
      const fn = rafQueue.shift();
      fn();
    }
  };

  function makeControl(initialValue = '') {
    const listeners = {};
    return {
      value: initialValue,
      checked: false,
      dataset: {},
      style: {},
      hidden: false,
      innerHTML: '',
      addEventListener(type, fn) {
        (listeners[type] ??= []).push(fn);
      },
      dispatch(type, ev = {}) {
        for (const fn of listeners[type] ?? []) fn(ev);
      },
      click() {
        this.dispatch('click');
      },
      querySelector: () => null,
    };
  }

  let innerHTMLWrites = 0;
  let detailsEl = null;
  const fallbackListeners = {};
  const fallbackPanel = {
    id: 'graph-a11y-list',
    style: {},
    _html: '',
    set innerHTML(html) {
      innerHTMLWrites += 1;
      this._html = html;
      detailsEl = {
        open: /<details\b[^>]*\bopen\b/.test(html),
      };
    },
    get innerHTML() {
      return this._html;
    },
    addEventListener(type, fn) {
      (fallbackListeners[type] ??= []).push(fn);
    },
    contains(btn) {
      return Boolean(btn && btn._owner === fallbackPanel);
    },
    querySelector(sel) {
      if (sel === 'details') return detailsEl;
      return null;
    },
    clickNodeButton(nodeId) {
      assert.match(this._html, new RegExp(`data-graph-node="${nodeId}"`));
      const btn = {
        _owner: fallbackPanel,
        getAttribute(attr) {
          return attr === 'data-graph-node' ? nodeId : null;
        },
        closest(sel) {
          return sel === '[data-graph-node]' ? btn : null;
        },
      };
      for (const fn of fallbackListeners.click ?? []) {
        fn({ target: btn });
      }
    },
  };

  const drawnLabels = [];
  class MockCanvas {
    constructor() {
      this.width = 0;
      this.height = 0;
      this.hidden = false;
      this.listeners = {};
      this.parentElement = {
        appendChild() {},
      };
    }
    getContext(kind) {
      if (kind !== '2d') return null;
      return {
        setTransform() {},
        clearRect() {},
        save() {},
        translate() {},
        scale() {},
        beginPath() {},
        moveTo() {},
        lineTo() {},
        stroke() {},
        arc() {},
        fill() {},
        measureText: () => ({ width: 40 }),
        fillText(text) { drawnLabels.push([text, this.font]); },
        restore() {},
      };
    }
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 600, height: 600 };
    }
    setPointerCapture() {}
    addEventListener(type, fn) {
      (this.listeners[type] ??= []).push(fn);
    }
    dispatch(type, ev = {}) {
      for (const fn of this.listeners[type] ?? []) fn(ev);
    }
  }

  class MockInput extends Object {
    constructor(val = '') {
      super();
      Object.assign(this, makeControl(val));
    }
  }

  const canvas = new MockCanvas();
  const catSelect = makeControl('all');
  const relSelect = makeControl('all');
  const searchInput = makeControl('');
  const egoToggle = new MockInput();
  const resetBtn = makeControl();
  const inspector = makeControl();
  const emptyReset = makeControl();
  const emptyBanner = {
    ...makeControl(),
    querySelector: (sel) => (sel === '#graph-empty-reset' ? emptyReset : null),
  };

  let styleCalls = 0;
  let currentThemeColor = 'rgb(226, 232, 240)';
  let mutationCallback = null;
  const mediaListeners = [];

  const catalog = {
    categories: [
      { id: 'database', title: 'Databases' },
      { id: 'cache', title: 'Caching' },
    ],
    skills: [
      {
        id: 'postgresql',
        name: 'PostgreSQL',
        summary: 'Relational database',
        kind: 'database',
        categoryIds: ['database'],
        scaleProfile: { opsComplexity: 'moderate' },
        related: [{ toId: 'valkey', kind: 'pairs_with' }],
      },
      {
        id: 'valkey',
        name: 'Valkey',
        summary: 'In-memory store',
        kind: 'cache',
        categoryIds: ['cache'],
        scaleProfile: { opsComplexity: 'low' },
        related: [{ toId: 'postgresql', kind: 'pairs_with' }],
      },
      {
        id: 'cockroachdb',
        name: 'CockroachDB',
        aliases: ['CRDB'],
        summary: 'Distributed SQL',
        kind: 'database',
        categoryIds: ['database'],
        scaleProfile: { opsComplexity: 'high' },
        related: [{ toId: 'postgresql', kind: 'alternative' }],
      },
    ],
  };

  const historyObj = {
    lastHash: '#postgresql',
    replaceState(_s, _t, url) {
      this.lastHash = url;
    },
  };

  const document = {
    body: { dataset: { toolPage: 'graph' } },
    documentElement: { dataset: {} },
    querySelector(sel) {
      return ({
        '#knowledge-graph-canvas': canvas,
        '#graph-cat': catSelect,
        '#graph-rel': relSelect,
        '#graph-search': searchInput,
        '#graph-ego': egoToggle,
        '#graph-reset': resetBtn,
        '#graph-inspector': inspector,
        '#graph-a11y-list': fallbackPanel,
        '#graph-empty-state': emptyBanner,
      })[sel] ?? null;
    },
    createElement: () => makeControl(),
  };

  const window = {
    __LINEAR_ENCYCLOPEDIA__: catalog,
    devicePixelRatio: 2,
    location: { hash: '#postgresql' },
    history: historyObj,
    addEventListener() {},
    matchMedia: () => ({
      addEventListener(_type, fn) {
        mediaListeners.push(fn);
      },
    }),
  };

  runInNewContext(bundleToolsScript(), {
    window,
    document,
    history: historyObj,
    HTMLCanvasElement: MockCanvas,
    HTMLInputElement: MockInput,
    requestAnimationFrame: (fn) => {
      rafQueue.push(fn);
      return rafQueue.length;
    },
    getComputedStyle: () => {
      styleCalls += 1;
      return { color: currentThemeColor };
    },
    MutationObserver: class {
      constructor(cb) {
        mutationCallback = cb;
      }
      observe() {}
    },
  });

  // 1. Initial render builds accessible list once (closed by default with 2D ctx) and reads style once.
  assert.equal(innerHTMLWrites, 1);
  assert.equal(detailsEl.open, false);
  assert.equal(styleCalls, 1);

  // The initial view fits every node, and labels stay 12px on screen whatever the zoom is.
  assert.equal(drawnLabels[0][0], 'PostgreSQL');
  const zoomLevel = 12 / Number.parseFloat(drawnLabels[0][1].split(' ')[1]);
  assert.ok((320 + 42) * zoomLevel < 600 / 2, `zoom ${zoomLevel}`);

  // 2. Open <details>, then simulate 20 pan + zoom frames.
  detailsEl.open = true;
  canvas.dispatch('pointerdown', { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
  for (let i = 1; i <= 10; i += 1) {
    canvas.dispatch('pointermove', { pointerId: 1, clientX: 10 + i * 5, clientY: 10 + i * 3 });
    flushRaf();
  }
  canvas.dispatch('pointerup', { pointerId: 1 });
  for (let i = 0; i < 10; i += 1) {
    canvas.dispatch('wheel', { deltaY: i % 2 === 0 ? -100 : 100, preventDefault() {} });
    flushRaf();
  }

  assert.equal(innerHTMLWrites, 1, 'pan/zoom frames must not rebuild fallbackPanel.innerHTML');
  assert.equal(detailsEl.open, true, 'pan/zoom frames must not collapse open <details>');
  assert.equal(styleCalls, 1, 'pan/zoom frames must not re-query getComputedStyle');

  // 3. Clicking a node button via delegated listener selects the node AND preserves open <details>.
  fallbackPanel.clickNodeButton('valkey');
  flushRaf();
  assert.equal(historyObj.lastHash, '#valkey');
  assert.equal(innerHTMLWrites, 2);
  assert.equal(detailsEl.open, true, 'selecting a node from open <details> must keep <details> open');
  assert.match(fallbackPanel.innerHTML, /data-graph-node="valkey" aria-pressed="true"/);

  // 4. Filtering via search input updates visible list AND preserves open <details>.
  searchInput.value = 'cockroach';
  searchInput.dispatch('input');
  flushRaf();
  assert.equal(innerHTMLWrites, 3);
  assert.equal(detailsEl.open, true, 'filtering while <details> is open must keep <details> open');

  // A search that matches only by alias still finds the node, and one that matches nothing says so
  // although the selected node stays on screen.
  searchInput.value = 'crdb';
  searchInput.dispatch('input');
  flushRaf();
  assert.match(fallbackPanel.innerHTML, /data-graph-node="cockroachdb"/);
  assert.equal(emptyBanner.hidden, true);
  searchInput.value = 'nothing-like-this';
  searchInput.dispatch('input');
  flushRaf();
  assert.equal(emptyBanner.hidden, false);
  searchInput.value = '';
  searchInput.dispatch('input');
  flushRaf();

  // Selecting a node outside the chosen category clears that category.
  catSelect.value = 'cache';
  fallbackPanel.clickNodeButton('postgresql');
  flushRaf();
  assert.equal(catSelect.value, 'all');

  // 5. Theme change invalidates cached label color once, then caches again across subsequent pan frames.
  currentThemeColor = 'rgb(15, 23, 42)';
  mutationCallback?.();
  flushRaf();
  assert.equal(styleCalls, 2);
  canvas.dispatch('wheel', { deltaY: -80, preventDefault() {} });
  flushRaf();
  assert.equal(styleCalls, 2);
});
