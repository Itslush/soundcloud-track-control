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
    scrollTo(xOrOpts, y) {
      const top = typeof xOrOpts === 'object' && xOrOpts ? xOrOpts.top : y;
      win.scrollY = top;
      scrollCalls.push(top);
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
  assert.equal(win.scrollY, 120);

  dispose();
  assert.equal(win.listenerCount(), 0);
});

test('precision gestures keep native momentum and cancel outstanding wheel easing', () => {
  const win = makeMockWindow();
  const dispose = createSmoothScroll(win);
  const event = (deltaY, timeStamp) => {
    let prevented = false;
    win.emit('wheel', {
      target:win.document.body, deltaY, deltaMode:0, timeStamp, deltaX:0,
      preventDefault() { prevented = true; },
    });
    return prevented;
  };
  assert.equal(event(120,1),true);
  win.flushFrame(16);
  assert.equal(event(9.5,20),false);
  assert.equal(win.pendingFrames(),0);
  assert.equal(event(55,32),false);
  assert.equal(event(120,160),true);
  dispose();
});

test('createSmoothScroll yields to accessibility settings, zoom, and horizontal gestures while gliding inner scrollers', () => {
  const forcedWin = makeMockWindow({ reducedMotion: true });
  const disposeForced = createSmoothScroll(forcedWin);
  let prevented = false;
  forcedWin.emit('wheel', {
    deltaY: 120,
    deltaX: 0,
    deltaMode: 0,
    target: forcedWin.document.body,
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(prevented, false);
  assert.equal(forcedWin.pendingFrames(), 0);
  disposeForced();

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

  // Horizontal scroll
  const horiz = makeEvent({ deltaX: 80, deltaY: 10 });
  win.emit('wheel', horiz.event);
  assert.equal(horiz.wasPrevented(), false);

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
  assert.equal(modalScroll.wasPrevented(), true);
  assert.equal(win.pendingFrames(), 1);
  win.flushFrame(16);
  assert.ok(inner.scrollTop > 0 && inner.scrollTop < 120);
  assert.equal(win.scrollY, 0);

  dispose();
});
