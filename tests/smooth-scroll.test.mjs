import assert from 'node:assert/strict';
import test from 'node:test';
import { createSmoothScroll } from '../src/appearance/smooth-scroll.js';

function makeMockWindow({ reducedMotion = false, scrollHeight = 2400, innerHeight = 900 } = {}) {
  const listeners = new Map();
  let nextId = 1;
  const rafs = new Map();
  const scrollCalls = [];
  const doc = {
    body: { nodeType: 1, tagName: 'BODY' },
    documentElement: { nodeType: 1, tagName: 'HTML', scrollHeight },
    scrollingElement: { scrollHeight },
  };
  const win = {
    document: doc,
    innerHeight,
    scrollX: 0,
    scrollY: 0,
    matchMedia: () => ({ matches: reducedMotion }),
    getComputedStyle: (el) => el._style || { overflowY: 'visible' },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type);
    },
    requestAnimationFrame(cb) {
      const id = nextId++;
      rafs.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      rafs.delete(id);
    },
    scrollTo(_x, y) {
      win.scrollY = y;
      scrollCalls.push(y);
    },
    emit(type, event) {
      listeners.get(type)?.(event);
    },
    flushFrame(now) {
      const entries = [...rafs.entries()];
      rafs.clear();
      for (const [, cb] of entries) cb(now);
    },
    pendingFrames: () => rafs.size,
    listenerCount: () => listeners.size,
    scrollCalls,
  };
  return win;
}

test('createSmoothScroll glides discrete mouse wheel ticks and stops cleanly with 0 idle rAF', () => {
  const win = makeMockWindow();
  const dispose = createSmoothScroll(win);
  let prevented = false;
  win.emit('wheel', {
    deltaY: 120,
    deltaX: 0,
    deltaMode: 0,
    target: win.document.body,
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(prevented, true);
  assert.equal(win.pendingFrames(), 1);

  win.flushFrame(16);
  const firstY = win.scrollY;
  assert.ok(firstY > 0 && firstY < 105, `expected smooth partial glide, got ${firstY}`);

  for (let t = 32; t <= 1200 && win.pendingFrames() > 0; t += 16) {
    win.flushFrame(t);
  }
  assert.equal(win.pendingFrames(), 0, 'rAF must stop with zero idle loops once settled');
  assert.equal(win.scrollY, Math.round(120 * 0.88));

  dispose();
  assert.equal(win.listenerCount(), 0);
});

test('createSmoothScroll yields to reduced motion, zoom, trackpad micro-deltas, and inner scrollers', () => {
  const reducedWin = makeMockWindow({ reducedMotion: true });
  const disposeReduced = createSmoothScroll(reducedWin);
  let prevented = false;
  reducedWin.emit('wheel', {
    deltaY: 120,
    deltaX: 0,
    deltaMode: 0,
    target: reducedWin.document.body,
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(prevented, false);
  assert.equal(reducedWin.pendingFrames(), 0);
  disposeReduced();

  const win = makeMockWindow();
  const dispose = createSmoothScroll(win);
  const makeEvent = (overrides) => {
    let p = false;
    return {
      event: {
        deltaY: 120,
        deltaX: 0,
        deltaMode: 0,
        target: win.document.body,
        preventDefault() {
          p = true;
        },
        ...overrides,
      },
      wasPrevented: () => p,
    };
  };

  // Pinch-zoom (ctrlKey)
  const zoom = makeEvent({ ctrlKey: true });
  win.emit('wheel', zoom.event);
  assert.equal(zoom.wasPrevented(), false);

  // Trackpad smooth micro-delta
  const trackpad = makeEvent({ deltaY: 6 });
  win.emit('wheel', trackpad.event);
  assert.equal(trackpad.wasPrevented(), false);

  // Inner scrollable modal/queue
  const inner = {
    nodeType: 1,
    tagName: 'DIV',
    scrollTop: 0,
    clientHeight: 200,
    scrollHeight: 600,
    parentElement: win.document.body,
    _style: { overflowY: 'auto' },
  };
  const modalScroll = makeEvent({ target: inner });
  win.emit('wheel', modalScroll.event);
  assert.equal(modalScroll.wasPrevented(), false);
  assert.equal(win.pendingFrames(), 0);

  dispose();
});
