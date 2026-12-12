const { test } = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const source = require('./module-fixture.cjs')(['soundcloud/host-mutations.js']);

test('host observation ignores its own mutations and discovers added audio', () => {
  let callback, observed, dirty = 0, refreshed = 0;
  const applied = [];
  class Element {
    constructor({ owned = false, relevant = false, connected = true, audio = [] } = {}) {
      Object.assign(this, { owned, relevant, isConnected: connected, audio });
    }
    matches(selector) { return selector.startsWith('#soundcloud') ? this.owned : this.relevant; }
    querySelector() { return this.relevant ? this : null; }
    querySelectorAll() { return this.audio; }
  }
  class MutationObserver {
    constructor(fn) { callback = fn; }
    observe(target, options) { observed = { target, options }; }
  }
  const document = { defaultView: { Element, MutationObserver } };
  const host = new Element();
  const audio = new Element({ relevant: true });
  const wrapper = new Element({ relevant: true, audio: [audio] });
  const observeHostMutations = runInNewContext(`${source}\nobserveHostMutations;`);
  observeHostMutations({ document, readControl: () => host, isAudio: (el) => el === audio,
    apply: (el) => applied.push(el), markDirty: () => dirty++, scheduleRefresh: () => refreshed++ });
  assert.equal(observed.target, document);
  assert.equal(observed.options.attributeFilter[0], 'href');
  const mutation = (addedNodes, removedNodes = [], target = { isConnected: true }) =>
    ({ type: 'childList', addedNodes, removedNodes, target });
  callback([mutation([host, new Element({ owned: true })])]);
  assert.equal(dirty, 0);
  callback([mutation([wrapper])]);
  assert.deepEqual(applied, [audio]);
  assert.equal(dirty, 1);
  assert.equal(refreshed, 1);
  host.isConnected = false;
  callback([mutation([], [host])]);
  assert.equal(dirty, 2);
  callback([{ type: 'attributes', addedNodes: [], removedNodes: [] }]);
  assert.equal(refreshed, 3);
});
