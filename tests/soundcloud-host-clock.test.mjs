import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import { createSoundCloudHostClock } from '../src/audio/soundcloud-host-clock.mjs';

const manifest = JSON.parse(
  readFileSync(
    new URL('./fixtures/soundcloud-host-clock.json', import.meta.url),
  ),
);
const methodSources = [
  'function(e){e.ended=e.ready&&this._getPositionOrPositionSeekingTo()===e.duration}',
  'function(){if(!this._mediaElementAndState||"USABLE"!==this._mediaElementAndState.state)throw new Error("Media element does not exist or is in invalid state.");var e=this._mediaElementAndState.cachedMediaElTime,t=e.elTime,r=e.systemTime;return this.isStalled()||!this.isActuallyPlaying()?t:t+(L()-r)}',
  'function(){var e=null!==this._duration?this._duration:1/0;if(!this._mediaElementAndState||"USABLE"!==this._mediaElementAndState.state)return this._positionWhenMediaElementRevoked;this._determineIfPlaying();var t=Math.min(this._getTruePosition(),e);return this._shouldBeEnded()?e:t}',
  'function(){return this._endedOverride||this._mediaElementReportingEnded()}',
  'function(){var e=this,t=this._duration;null!==t&&this._update((function(){e._provideDuration(t),e._mediaElementAndState&&"STABLE"===e._mediaElementAndState.state&&(e.isReady()||e._signalReady(),e._handleDeferredPauseAndSeek())}))}',
  'function(){var e=this._lastSegmentAppended;if(!e||!e.isFinalSegment())return!1;if(!V)return r.prototype._shouldBeEnded.call(this);if(r.prototype._shouldBeEnded.call(this))return!0;if(!this.getMediaElement())return!1;var t=this._duration;return this._stallDetected&&null!==t&&this._getMediaElementPosition()>=t-600}',
];
const own = (object, key) => Object.getOwnPropertyDescriptor(object, key);
const unsupported = (error) => error.code === 'SOUNDCLOUD_HOST_UNSUPPORTED';
const stale = (error) => error.code === 'SOUNDCLOUD_HOST_STALE';

function sdkExports(id, values) {
  const definitions = manifest.exports.filter((entry) => entry.module === id);
  const names = definitions.map(
    (entry) => entry.getter.match(/^function\(\)\{return (\w+)\}$/)[1],
  );
  const scope = Function(
    ...names,
    `return {
      getters: [${definitions.map((entry) => entry.getter).join(',')}],
      set(index, value) {
        switch (index) {
          ${names.map((name, index) => `case ${index}: ${name} = value; break;`).join('\n')}
        }
      }
    }`,
  )(...definitions.map((entry) => values[entry.name]));
  const exports = {};
  definitions.forEach((entry, index) =>
    Object.defineProperty(exports, entry.name, {
      get: scope.getters[index],
      configurable: entry.configurable,
      enumerable: entry.enumerable,
    }),
  );
  return {
    exports,
    set(name, value) {
      const index = definitions.findIndex((entry) => entry.name === name);
      assert.notEqual(index, -1);
      scope.set(index, value);
    },
  };
}

function replaceExport(f, id, name, descriptor) {
  const descriptors = Object.getOwnPropertyDescriptors(f.exportsById[id]);
  descriptors[name] = descriptor;
  const exports = Object.defineProperties({}, descriptors);
  f.exportsById[id] = exports;
  f.runtime.c[id].exports = exports;
}

function fixture({
  digest,
  push,
  diagnostic,
  captureFailure,
  realClock = false,
  timers,
} = {}) {
  const counts = {
    captures: 0,
    hostFactories: 0,
    digests: 0,
    clocks: 0,
    binds: 0,
    failures: 0,
  };
  const mediaValues = new WeakMap();
  class Media {
    constructor() {
      mediaValues.set(this, {
        src: 'blob:https://soundcloud.com/track',
        currentSrc: 'blob:https://soundcloud.com/track',
        srcObject: null,
      });
    }
  }
  for (const key of ['src', 'currentSrc', 'srcObject'])
    Object.defineProperty(Media.prototype, key, {
      configurable: true,
      get() {
        return mediaValues.get(this)[key];
      },
    });
  class BasePlayer {}
  class HTML5PlayerBase extends BasePlayer {
    getMediaElement() {
      return this._mediaElementAndState.element;
    }
  }
  class HLSMSEPlayer extends HTML5PlayerBase {}
  const prototypes = {
    BasePlayer: BasePlayer.prototype,
    HTML5PlayerBase: HTML5PlayerBase.prototype,
    HLSMSEPlayer: HLSMSEPlayer.prototype,
  };
  manifest.methods.forEach(({ prototype, method }, index) => {
    Object.defineProperty(prototypes[prototype], method, {
      value: Function(`return (${methodSources[index]})`)(),
      configurable: true,
      writable: true,
    });
  });
  const audio = new Media();
  function leafFor(media = audio) {
    const leaf = new HLSMSEPlayer();
    leaf._duration = 1000;
    leaf._mediaElementAndState = {
      state: 'USABLE',
      element: media,
      cachedMediaElTime: { elTime: 100, systemTime: 100 },
    };
    leaf._update = (callback) => callback();
    leaf._provideDuration = (duration) => {
      leaf.provided = duration;
    };
    return leaf;
  }
  const leaf = leafFor();
  const middle = Object.assign(new BasePlayer(), {
    _player: leaf,
    _synced: true,
  });
  const outer = Object.assign(new BasePlayer(), {
    _player: middle,
    _synced: true,
  });
  let currentItem = { sound: { player: { player: outer } } };
  const queueExports = {};
  queueExports.getCurrentQueueItem = Function(
    'P',
    'I',
    'return function(){return P.at(I)}',
  )({ at: () => currentItem }, 0);
  queueExports.getCurrentSound = Function(
    'W',
    'return function(){var e=W.getCurrentQueueItem();return null==e?void 0:e.sound}',
  )(queueExports);
  const scopes = Object.fromEntries(
    [
      ['100', { BasePlayer }],
      ['572', { HTML5PlayerBase }],
      ['1280', { HLSMSEPlayer }],
    ].map(([id, constructors]) => [
      id,
      sdkExports(id, {
        ...constructors,
        version: manifest.version,
        buildNumber: manifest.buildNumber,
      }),
    ]),
  );
  const exportsById = {
    20: queueExports,
    ...Object.fromEntries(
      Object.entries(scopes).map(([id, scope]) => [id, scope.exports]),
    ),
  };
  const runtime = () => {
    counts.hostFactories++;
    throw new Error('A host factory was invoked');
  };
  runtime.m = Object.fromEntries(
    Object.keys(exportsById).map((id) => [id, runtime]),
  );
  runtime.c = Object.fromEntries(
    Object.entries(exportsById).map(([id, exports]) => [
      id,
      { i: id, l: true, exports },
    ]),
  );
  const queue = [];
  queue.push = function (packet) {
    counts.captures++;
    for (const [id, factory] of Object.entries(packet[1]))
      runtime.m[id] = factory;
    for (const [id] of packet[2]) {
      const exports = {};
      const module = (runtime.c[id] = { i: id, l: false, exports });
      diagnostic?.({ module, id, runtime, queue, packet });
      try {
        runtime.m[id](module, exports, runtime);
      } catch (error) {
        captureFailure?.({ module, id, runtime, queue, packet });
        throw error;
      }
      module.l = true;
    }
    Array.prototype.push.call(this, packet);
    push?.({ packet, runtime, queue });
  };
  const window = { webpackJsonp: queue, HTMLMediaElement: Media };
  const crypto = {
    randomUUID: () => webcrypto.randomUUID(),
    subtle: {
      digest(...args) {
        counts.digests++;
        return digest ? digest(...args) : webcrypto.subtle.digest(...args);
      },
    },
  };
  let clockOptions;
  const coreBindings = [];
  const createClock = (options) => {
    counts.clocks++;
    clockOptions = options;
    return {
      bind(media, hooks) {
        counts.binds++;
        assert.equal(hooks.sourceMatches(), true);
        hooks.snapshot();
        let active = true;
        let restoration = Promise.resolve();
        const binding = {
          hooks,
          update() {
            if (!active) return false;
            try {
              active = hooks.sourceMatches();
              return active;
            } catch (error) {
              active = false;
              restoration = Promise.resolve(options.onFailure(media, error));
              return false;
            }
          },
          release() {
            const changed = active;
            active = false;
            return changed;
          },
          get active() {
            return active;
          },
          get restoration() {
            return restoration;
          },
        };
        coreBindings.push(binding);
        return binding;
      },
      dispose() {
        coreBindings.forEach((binding) => binding.release());
        return Promise.all(coreBindings.map((binding) => binding.restoration));
      },
    };
  };
  const adapter = createSoundCloudHostClock({
    window,
    crypto,
    mediaPrototype: Media.prototype,
    timers,
    ...(realClock ? {} : { createClock }),
  });
  const parameters = {
    snapshot: () => ({
      position: 0.5,
      duration: 2,
      paused: false,
      ended: false,
    }),
    sourceMatches: () => true,
    onFailure() {
      counts.failures++;
    },
  };
  return {
    adapter,
    audio,
    Media,
    mediaValues,
    prototypes,
    leaf,
    middle,
    outer,
    leafFor,
    counts,
    queue,
    runtime,
    window,
    crypto,
    exportsById,
    setExport(id, name, value) {
      scopes[id].set(name, value);
    },
    parameters,
    coreBindings,
    get clockOptions() {
      return clockOptions;
    },
    get currentItem() {
      return currentItem;
    },
    set currentItem(value) {
      currentItem = value;
    },
  };
}

function preloadFixture() {
  const timeouts = new Map();
  const f = fixture({
    timers: {
      setTimeout(fn) {
        timeouts.set(fn, fn);
        return fn;
      },
      clearTimeout(fn) {
        timeouts.delete(fn);
      },
    },
  });
  const state = {
    range: null,
    locked: false,
    hasNext: false,
    held: 0,
    requests: 1,
    pulls: 0,
  };
  const notifications = new Map();
  const events = {
    on(name, callback) {
      if (!notifications.has(this)) notifications.set(this, new Set());
      notifications.get(this).add(callback);
    },
    off(name, callback) {
      notifications.get(this)?.delete(callback);
    },
    emit() {
      for (const callback of [...(notifications.get(this) || [])]) callback();
    },
  };
  const nextAudio = new f.Media();
  const sound = {
    player: {
      player: f.leafFor(nextAudio),
      getCurrentBufferedTimeRange: () => state.range,
    },
    isPlayable: () => true,
    hold() {
      state.held++;
    },
    release() {
      state.held--;
    },
    requestPreloading() {
      state.requests++;
    },
    unrequestPreloading() {
      state.requests--;
    },
  };
  Object.assign(sound.player.player, {
    _config: { pausedMaxBufferLength: 2000, playingMaxBufferLength: 90000 },
    _preloadingEnabled: true,
    isPlaying: () => false,
    _getPlayer: () => ({
      getBufferController: () => ({
        setMaxBufferLength(value) {
          state.bufferLimit = value;
        },
      }),
    }),
    _updateMaxBufferLength: Function(
      'return function(){var e=this._getPlayer(),t=e&&e.getBufferController();t&&(this.isPlaying()?t.setMaxBufferLength(this._config.playingMaxBufferLength):t.setMaxBufferLength(this._preloadingEnabled?this._config.pausedMaxBufferLength:0))}',
    )(),
  });
  const next = { sound };
  const items = [f.currentItem, next];
  const queue = { at: (index) => items[index], ...events };
  const cursor = Function(`let I=0,j='none'; return {
    read: function(){return{currentIndex:I,repeatMode:j}},
    index(value) { I=value; }, repeat(value) { j=value; }
  };`)();
  Object.assign(f.exportsById[20], {
    ...events,
    getQueue: Function('P', 'return function(){return P}')(queue),
    getQueueState: cursor.read,
    getState: (key) => (key === 'hasNext' ? state.hasNext : state.locked),
    pullNext: Function(
      's',
      'let O=0; return function(e){s&&!s.stream.isEnded()&&(O=Math.max(O,e))>0&&s.stream.resume()}',
    )({
      stream: {
        isEnded: () => false,
        resume() {
          state.pulls++;
          state.onPull?.();
        },
      },
    }),
  });
  return {
    ...f,
    f,
    state,
    next,
    nextAudio,
    items,
    cursor,
    timeouts,
    notifications,
    emitQueue: () => queue.emit(),
  };
}

test('a lazy queue is populated without playing or advancing either track', async () => {
  const p = preloadFixture();
  p.items.pop();
  p.state.hasNext = true;
  const pending = p.adapter.preloadNext(p.audio);
  assert.equal(p.state.pulls, 1);
  assert.equal(p.state.requests, 1);
  const selected = p.currentItem;
  p.items.push(p.next);
  p.emitQueue();
  const preload = await pending;
  assert.equal(p.currentItem, selected);
  assert.equal(p.state.requests, 2);
  assert.equal(p.timeouts.size, 0);
  assert.ok(
    [...p.notifications.values()].every((listeners) => listeners.size === 0),
  );
  preload.dispose();
  await p.adapter.dispose();
});

test('current SoundCloud queue module preloads and releases without touching the displaced module', async () => {
  const p = preloadFixture();
  const manager = p.exportsById[20];
  const queue = manager.getQueue();
  const current = Function(
    'I',
    'K',
    'let R=0,q="none";return {getCurrentQueueItem:function(){return I.at(R)},getCurrentSound:function(){var e=K.getCurrentQueueItem();return null==e?void 0:e.sound},getQueue:function(){return I},getQueueState:function(){return{currentIndex:R,repeatMode:q}}}',
  )(queue, manager);
  Object.assign(manager, current);
  manager.pullNext = Function(
    'u',
    'let M=0;return function(e){u&&!u.stream.isEnded()&&(M=Math.max(M,e))>0&&u.stream.resume()}',
  )({
    stream: {
      isEnded: () => false,
      resume() {
        p.items.push(p.next);
        p.emitQueue();
      },
    },
  });
  p.runtime.c[18] = p.runtime.c[20];
  p.runtime.c[20] = {
    l: true,
    exports: {
      get getCurrentSound() {
        throw new Error('unrelated module');
      },
    },
  };
  p.items.pop();
  p.state.hasNext = true;
  const preload = await p.adapter.preloadNext(p.audio);
  assert.equal(p.state.requests, 2);
  assert.equal(manager.getCurrentQueueItem(), p.currentItem);
  assert.equal(preload.matches(), true);
  preload.dispose();
  assert.equal(p.state.requests, 1);
  manager.getQueueState = () => {
    throw new Error('new interface must not be invoked');
  };
  await assert.rejects(
    p.adapter.preloadNext(p.audio),
    /getQueueState accessor changed/,
  );
  await p.adapter.dispose();
});

test('waiting for a lazy queue cleans up on timeout, abort, track change and disposal', async () => {
  for (const action of ['timeout', 'abort', 'change', 'dispose']) {
    const p = preloadFixture();
    p.items.pop();
    p.state.hasNext = true;
    const controller = new AbortController();
    const pending = p.adapter.preloadNext(p.audio, {
      signal: controller.signal,
    });
    const rejected = assert.rejects(pending);
    if (action === 'timeout') [...p.timeouts.values()][0]();
    if (action === 'abort') controller.abort();
    if (action === 'change') {
      p.f.currentItem = p.next;
      p.exportsById[20].emit();
    }
    if (action === 'dispose') await p.adapter.dispose();
    await rejected;
    p.items.push(p.next);
    p.emitQueue();
    assert.equal(p.state.requests, 1);
    assert.equal(p.state.held, 0);
    assert.equal(p.timeouts.size, 0);
    assert.ok(
      [...p.notifications.values()].every((listeners) => listeners.size === 0),
    );
    await p.adapter.dispose();
  }
});

test('next-track preloading holds one native cache reference and waits for buffered milliseconds', async () => {
  const p = preloadFixture();
  const controller = new AbortController();
  const preload = await p.adapter.preloadNext(p.audio, {
    signal: controller.signal,
  });
  assert.equal(p.state.requests, 2);
  assert.equal(p.state.held, 1);
  assert.equal(
    p.counts.binds,
    0,
    'preloading does not take over the player clock',
  );
  assert.equal(preload.ready(6), false);
  assert.equal(p.state.bufferLimit, 6000);
  assert.equal(p.next.sound.player.player._config.pausedMaxBufferLength, 6000);
  p.state.range = { start: 0, end: 5000 };
  assert.equal(preload.ready(6), false);
  p.state.range.end = 24000;
  assert.equal(preload.ready(24), true);
  assert.equal(p.state.bufferLimit, 24000);
  p.state.range.start = 1000;
  assert.equal(
    preload.ready(6),
    false,
    'cached middle is not a cached opening',
  );
  p.state.range.start = 0;
  assert.equal(preload.isCurrent(p.audio), false);
  p.f.currentItem = p.next;
  p.cursor.index(1);
  assert.equal(preload.matches(), false);
  assert.equal(preload.isCurrent(p.nextAudio), true);
  controller.abort();
  preload.dispose();
  assert.equal(
    p.state.requests,
    1,
    'SoundCloud retains its own cache reference',
  );
  assert.equal(p.state.held, 0);
  assert.equal(p.state.bufferLimit, 2000);
  assert.equal(preload.ready(6), false);
  await p.adapter.dispose();
});

test('preload buffer limits stay bounded and never overwrite a foreign adjustment on cleanup', async () => {
  const p = preloadFixture();
  const preload = await p.adapter.preloadNext(p.audio);
  assert.equal(preload.ready(45), false);
  assert.equal(p.state.bufferLimit, undefined);
  preload.ready(11);
  assert.equal(p.state.bufferLimit, 11000);
  p.next.sound.player.player._config.pausedMaxBufferLength = 15000;
  assert.throws(() => preload.ready(20), /changed during preloading/);
  preload.dispose();
  assert.equal(p.next.sound.player.player._config.pausedMaxBufferLength, 15000);
  assert.equal(p.state.requests, 1);
  assert.equal(p.state.held, 0);
  await p.adapter.dispose();
});

test('incoming stream URLs come only from the held queue item’s matching HLS controller', async () => {
  const p = preloadFixture();
  const player = p.next.sound.player.player;
  const controller = {
    _player: {},
    _currentUrl: 'https://a.sndcdn.com/next.m3u8',
    getPlayer: Function('return function(){return this._player}')(),
    getUrl: Function('return function(){return this._currentUrl}')(),
  };
  player._player = controller._player;
  player._controllerManager = {
    _controlledPlayerWithRendition: { controlledPlayer: controller },
  };
  const preload = await p.adapter.preloadNext(p.audio);
  assert.equal(preload.streamUrl(), controller._currentUrl);
  controller._player = {};
  assert.throws(() => preload.streamUrl(), /controller changed/);
  controller._player = player._player;
  controller.getUrl = () => 'https://unexpected.invalid';
  assert.throws(() => preload.streamUrl(), /controller changed/);
  preload.dispose();
  assert.throws(() => preload.streamUrl(), /playing track changed/);
  await p.adapter.dispose();
});

test('a cached outgoing stream belongs to the selected queue sound and exact media element', async () => {
  const p = preloadFixture();
  const track = '/artist/playing';
  p.f.currentItem.sound.attributes = {
    permalink_url: 'https://soundcloud.com' + track,
  };
  const controller = {
    _player: p.outer._player,
    _currentUrl: 'https://a.sndcdn.com/current.m3u8',
    getPlayer: Function('return function(){return this._player}')(),
    getUrl: Function('return function(){return this._currentUrl}')(),
  };
  p.outer._controllerManager = {
    _controlledPlayerWithRendition: { controlledPlayer: controller },
  };
  const preload = await p.adapter.preloadNext(p.audio);
  assert.equal(
    p.adapter.currentStreamUrl(p.audio, track),
    controller._currentUrl,
  );
  assert.equal(p.adapter.currentStreamUrl(p.nextAudio, track), null);
  assert.equal(p.adapter.currentStreamUrl(p.audio, '/artist/earlier'), null);
  p.state.locked = true;
  assert.equal(p.adapter.currentStreamUrl(p.audio, track), null);
  p.state.locked = false;
  controller._player = p.leaf;
  assert.equal(p.adapter.currentStreamUrl(p.audio, track), null);
  preload.dispose();
  await p.adapter.dispose();
});

test('post-seek output belongs to the verified current queue sound and media', async () => {
  const p = preloadFixture();
  const route = JSON.parse(
    readFileSync(
      new URL('./fixtures/soundcloud-seek-route.json', import.meta.url),
    ),
  );
  class AudioContext {}
  class AudioNode {
    constructor(context) {
      this._context = context;
    }
    get context() {
      return this._context;
    }
  }
  class AudioParam {
    constructor(value = 1) {
      this._value = value;
    }
    get value() {
      return this._value;
    }
  }
  class GainNode extends AudioNode {
    constructor(context) {
      super(context);
      this._gain = new AudioParam();
    }
    get gain() {
      return this._gain;
    }
  }
  class MediaElementAudioSourceNode extends AudioNode {
    constructor(context, mediaElement) {
      super(context);
      this._mediaElement = mediaElement;
    }
    get mediaElement() {
      return this._mediaElement;
    }
  }
  Object.assign(p.window, {
    AudioContext,
    AudioNode,
    AudioParam,
    GainNode,
    MediaElementAudioSourceNode,
  });
  p.prototypes.HTML5PlayerBase._initWebAudio = Function(
    `return (${route.init})`,
  )();
  p.prototypes.HTML5PlayerBase._createMediaElementSource = Function(
    `return (${route.attach})`,
  )();
  const context = new AudioContext();
  const source = new MediaElementAudioSourceNode(context, p.audio);
  const gainNodes = Object.fromEntries(
    ['pausePlay', 'seek', 'glitchCoverup'].map((key) => [
      key,
      new GainNode(context),
    ]),
  );
  p.leaf._webAudioOrchestration = {
    context,
    mediaElementSource: source,
    gainNodes,
  };
  const track = '/artist/playing';
  p.currentItem.sound.attributes = {
    permalink_url: 'https://soundcloud.com' + track,
  };
  const preload = await p.adapter.preloadNext(p.audio);
  assert.equal(
    p.adapter.seekOutput(p.audio, track, context, source),
    gainNodes.glitchCoverup,
  );
  assert.equal(p.adapter.isCurrentTrack(p.audio, track), true);
  assert.equal(p.adapter.isCurrentTrack(p.audio, '/artist/other'), false);
  assert.equal(p.adapter.isCurrentTrack(p.nextAudio, track), false);
  assert.equal(
    p.adapter.seekOutput(p.audio, '/artist/other', context, source),
    null,
  );
  assert.equal(p.adapter.seekOutput(p.nextAudio, track, context, source), null);
  p.state.locked = true;
  assert.equal(p.adapter.isCurrentTrack(p.audio, track), false);
  assert.equal(p.adapter.seekOutput(p.audio, track, context, source), null);
  p.state.locked = false;
  p.f.currentItem = p.next;
  assert.equal(p.adapter.seekOutput(p.audio, track, context, source), null);
  preload.dispose();
  await p.adapter.dispose();
});

test('preloading rejects unknown next tracks, repeat-one, ad locks and cancelled requests', async () => {
  for (const mode of ['empty', 'repeat', 'ad', 'abort']) {
    const p = preloadFixture();
    const controller = new AbortController();
    if (mode === 'empty') p.items.pop();
    if (mode === 'repeat') p.cursor.repeat('one');
    if (mode === 'ad') p.state.locked = true;
    if (mode === 'abort') controller.abort();
    await assert.rejects(
      p.adapter.preloadNext(p.audio, { signal: controller.signal }),
    );
    assert.equal(p.state.requests, 1, mode);
    assert.equal(p.state.held, 0, mode);
    await p.adapter.dispose();
  }
});

test('queue edits invalidate the cached next item and disposal releases its reference', async () => {
  const p = preloadFixture();
  const preload = await p.adapter.preloadNext(p.audio);
  p.state.range = { start: 0, end: 30000 };
  assert.equal(preload.ready(24), true);
  p.items[1] = { sound: {} };
  assert.equal(preload.matches(), false);
  assert.equal(preload.ready(24), false);
  await p.adapter.dispose();
  assert.equal(p.state.requests, 1);
  assert.equal(p.state.held, 0);
});

test('queue preloading is independent of version-pinned SDK clock patches', async () => {
  const p = preloadFixture();
  for (const id of ['100', '572', '1280']) delete p.runtime.c[id];
  const preload = await p.adapter.preloadNext(p.audio);
  assert.equal(p.state.requests, 2);
  assert.equal(p.counts.digests, 0);
  assert.equal(p.counts.clocks, 0);
  preload.dispose();
  await p.adapter.dispose();
});

test('currentStreamUrl and isCurrentTrack work before preloadNext ever runs', async () => {
  const p = preloadFixture();
  const track = '/artist/playing';
  p.f.currentItem.sound.attributes = {
    permalink_url: 'https://soundcloud.com' + track,
  };
  const controller = {
    _player: p.outer._player,
    _currentUrl: 'https://a.sndcdn.com/cold-current.m3u8',
    getPlayer: Function('return function(){return this._player}')(),
    getUrl: Function('return function(){return this._currentUrl}')(),
  };
  p.outer._controllerManager = {
    _controlledPlayerWithRendition: { controlledPlayer: controller },
  };
  assert.equal(p.adapter.isCurrentTrack(p.audio, track), true);
  assert.equal(
    p.adapter.currentStreamUrl(p.audio, track),
    controller._currentUrl,
  );
  await p.adapter.dispose();
});
