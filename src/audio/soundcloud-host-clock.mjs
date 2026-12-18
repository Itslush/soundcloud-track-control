import { soundCloudSeekOutput } from './soundcloud-seek-route.mjs';
import { soundCloudStream } from './soundcloud-stream.mjs';
import { queueProfiles } from './soundcloud-queue-profiles.mjs';

const own = (value, key) => Object.getOwnPropertyDescriptor(value, key);
const object = (value) =>
  value !== null && ['object', 'function'].includes(typeof value);
const inherits = (prototype, value) =>
  Object.prototype.isPrototypeOf.call(prototype, value);
const source = (value) => Function.prototype.toString.call(value);
const sameDescriptor = (a, b) =>
  Boolean(a && b) &&
  ['value', 'get', 'set', 'writable', 'configurable', 'enumerable'].every(
    (key) => a[key] === b[key],
  );

function unsupported(detail, cause) {
  const error = new Error(
    `SoundCloud playback integration is unavailable: ${detail}. Update Track Control or use native playback.`,
    { cause },
  );
  error.name = 'SoundCloudHostClockError';
  error.code = 'SOUNDCLOUD_HOST_UNSUPPORTED';
  return error;
}

function stale() {
  const error = new Error('The playing track changed. Try again.');
  error.name = 'SoundCloudHostClockError';
  error.code = 'SOUNDCLOUD_HOST_STALE';
  return error;
}

function queuePending(message) {
  return Object.assign(new Error(message), {
    code: 'SOUNDCLOUD_QUEUE_PENDING',
  });
}

function data(value, key) {
  const descriptor = object(value) && own(value, key);
  if (!descriptor || !('value' in descriptor))
    throw unsupported(`unexpected ${key} descriptor`);
  return descriptor;
}

function inherited(value, key) {
  for (let depth = 0; value && depth < 16; depth++) {
    const descriptor = own(value, key);
    if (descriptor) return descriptor;
    value = Object.getPrototypeOf(value);
  }
  throw unsupported(`missing ${key} method`);
}

export function captureSoundCloudRuntime(queue, crypto) {
  const push = data(queue, 'push');
  if (
    typeof push.value !== 'function' ||
    push.value === Array.prototype.push ||
    queue.length > 8192 ||
    !data(queue, 'length').writable
  )
    throw unsupported('the page runtime is not initialized');
  for (let index = 0; index < queue.length; index++) {
    const descriptor = own(queue, index);
    if (
      descriptor &&
      (!('value' in descriptor) ||
        !descriptor.writable ||
        !descriptor.configurable)
    )
      throw unsupported('the page runtime queue cannot be restored');
  }
  const id = `soundcloud-tempo-clock-${crypto.randomUUID()}`;
  const sentinel = Object.freeze({});
  let runtime, factories, cache, capturedModule, exportsDescriptor;
  const factory = (module, exports, require) => {
    runtime = require;
    factories = data(require, 'm').value;
    cache = data(require, 'c').value;
    if (!object(factories) || !object(cache))
      throw unsupported('the runtime cache is unavailable');
    if (!object(module))
      throw unsupported('the diagnostic module is unavailable');
    capturedModule = module;
    exportsDescriptor = own(module, 'exports');
    if (!exportsDescriptor || !('value' in exportsDescriptor))
      throw unsupported('unexpected diagnostic exports descriptor');
    if (!exportsDescriptor.writable)
      throw unsupported('the diagnostic module cannot be restored');
    const replacement = {
      ...exportsDescriptor,
      value: sentinel,
    };
    Object.defineProperty(module, 'exports', replacement);
    exportsDescriptor = replacement;
  };
  const packet = [[], { [id]: factory }, [[id]]];
  let failure;
  try {
    Reflect.apply(push.value, queue, [packet]);
    if (
      typeof runtime !== 'function' ||
      data(factories, id).value !== factory ||
      data(cache, id).value !== capturedModule ||
      data(capturedModule, 'exports').value !== sentinel
    )
      throw unsupported('the runtime capture did not complete');
  } catch (error) {
    failure = error;
  } finally {
    const cleanup = [];
    for (const [target, expected] of [
      [factories, factory],
      [cache, capturedModule],
    ]) {
      if (!object(target) || !expected) continue;
      const descriptor = own(target, id);
      if (!descriptor || descriptor.value !== expected) continue;
      if (target === cache) {
        const current = own(expected, 'exports');
        if (
          (current || exportsDescriptor) &&
          !sameDescriptor(current, exportsDescriptor)
        )
          continue;
      }
      if (!descriptor.configurable || !Reflect.deleteProperty(target, id))
        cleanup.push(
          unsupported('a diagnostic registration could not be removed'),
        );
    }
    try {
      const index = Array.prototype.indexOf.call(queue, packet);
      if (index !== -1) Array.prototype.splice.call(queue, index, 1);
    } catch (error) {
      cleanup.push(error);
    }
    if (cleanup.length)
      throw unsupported(
        'runtime cleanup failed',
        new AggregateError([...(failure ? [failure] : []), ...cleanup]),
      );
  }
  if (failure) throw unsupported('runtime capture failed', failure);
  return { runtime, factories, cache, push };
}

function call(target, key, ...args) {
  const method = inherited(target, key).value;
  if (typeof method !== 'function') throw unsupported(`missing ${key} method`);
  return Reflect.apply(method, target, args);
}

export function createSoundCloudHostClock({
  window = globalThis.window,
  crypto = window?.crypto,
  mediaPrototype = window?.HTMLMediaElement?.prototype,
  timers = globalThis,
} = {}) {
  const readers = new Map();
  for (const key of ['src', 'currentSrc', 'srcObject']) {
    const descriptor = mediaPrototype && own(mediaPrototype, key);
    if (typeof descriptor?.get === 'function') readers.set(key, descriptor.get);
  }
  const preloads = new Set();
  let preloadRuntime;
  let disposed = false;
  let disposal;

  function queueOf() {
    const queue = data(window, 'webpackJsonp').value;
    if (!Array.isArray(queue)) throw unsupported('the page runtime is missing');
    return queue;
  }

  function nativeSource(audio) {
    if (
      !mediaPrototype ||
      !inherits(mediaPrototype, audio) ||
      readers.size !== 3
    )
      throw unsupported('a native media element is required');
    let src, currentSrc, srcObject;
    try {
      src = Reflect.apply(readers.get('src'), audio, []);
      currentSrc = Reflect.apply(readers.get('currentSrc'), audio, []);
      srcObject = Reflect.apply(readers.get('srcObject'), audio, []);
    } catch (error) {
      throw unsupported('the native media source could not be read', error);
    }
    if (
      srcObject !== null ||
      typeof src !== 'string' ||
      typeof currentSrc !== 'string' ||
      !(src || currentSrc)
    )
      throw unsupported('the playing media source is not available');
    return src || currentSrc;
  }

  function mediaOf(sound) {
    const wrapper = data(sound, 'player').value;
    if (!wrapper) return null;
    let player = data(wrapper, 'player').value;
    const visited = new Set();
    while (object(player) && visited.size < 8 && !visited.has(player)) {
      visited.add(player);
      const media = own(player, '_mediaElementAndState');
      if (media) {
        if (!('value' in media))
          throw unsupported('unexpected media state accessor');
        if (!media.value || data(media.value, 'state').value !== 'USABLE')
          return null;
        const element = data(media.value, 'element').value;
        nativeSource(element);
        return element;
      }
      player = data(player, '_player').value;
    }
    return null;
  }

  function queueAccess() {
    const queueRuntime = queueOf();
    if (!preloadRuntime || preloadRuntime.queue !== queueRuntime) {
      const captured = captureSoundCloudRuntime(queueRuntime, crypto);
      const profile = queueProfiles.find(({ id, methods }) => {
        const module = own(captured.cache, id)?.value;
        const manager = module && own(module, 'exports')?.value;
        if (!object(manager) || own(module, 'l')?.value !== true) return false;
        return methods.every(([key, expected]) => {
          const method = own(manager, key)?.value;
          return typeof method === 'function' && source(method) === expected;
        });
      });
      if (!profile)
        throw unsupported('the native play queue was not recognized');
      const module = data(captured.cache, profile.id).value;
      const manager = data(module, 'exports').value;
      const methods = profile.methods.map(([key]) => ({
        key,
        descriptor: data(manager, key),
      }));
      preloadRuntime = {
        ...captured,
        profile,
        queue: queueRuntime,
        module,
        manager,
        methods,
      };
    }
    const value = preloadRuntime;
    const { manager, methods } = value;
    function check(initial = false) {
      if (
        queueOf() !== value.queue ||
        !sameDescriptor(own(value.queue, 'push'), value.push) ||
        data(value.cache, value.profile.id).value !== value.module ||
        data(value.module, 'exports').value !== manager
      )
        throw stale();
      for (const { key, descriptor } of methods)
        if (!sameDescriptor(own(manager, key), descriptor))
          throw initial ? unsupported(`the ${key} accessor changed`) : stale();
    }
    // Preloading does not patch SDK clocks, so it does not depend on their build fingerprints.
    check(true);
    return { manager, check };
  }

  function readCurrent(audio, track, read) {
    if (disposed || !track) return null;
    try {
      const { manager } = queueAccess();
      if (call(manager, 'getState', 'globalPlayLock')) return null;
      const sound = data(call(manager, 'getCurrentQueueItem'), 'sound').value;
      if (
        call(manager, 'getCurrentSound') !== sound ||
        data(data(sound, 'attributes').value, 'permalink_url').value !==
          'https://soundcloud.com' + track ||
        mediaOf(sound) !== audio
      )
        return null;
      return read(sound);
    } catch {
      return null;
    }
  }

  async function preloadNext(audio, { signal } = {}) {
    if (disposed || signal?.aborted) throw stale();
    nativeSource(audio);
    const { manager, check } = queueAccess();
    const value = preloadRuntime;
    const selected = call(manager, 'getCurrentQueueItem');
    const selectedSound = data(selected, 'sound').value;
    if (
      call(manager, 'getCurrentSound') !== selectedSound ||
      mediaOf(selectedSound) !== audio
    )
      throw stale();
    function next() {
      check();
      if (call(manager, 'getState', 'globalPlayLock')) return null;
      const state = call(manager, 'getQueueState');
      if (state.repeatMode === 'one' || !Number.isInteger(state.currentIndex))
        return null;
      const queue = call(manager, 'getQueue');
      if (
        call(queue, 'at', state.currentIndex) !== selected ||
        call(manager, 'getCurrentQueueItem') !== selected
      )
        return null;
      // Never guess an autoplay recommendation or change the user's repeat mode.
      return call(queue, 'at', state.currentIndex + 1);
    }
    if (call(manager, 'getState', 'globalPlayLock'))
      throw new Error('Crossfade waits until the ad break ends.');
    if (call(manager, 'getQueueState').repeatMode === 'one')
      throw new Error('Turn off repeat-one to crossfade to another track.');
    let item = next();
    if (!item && call(manager, 'getState', 'hasNext')) {
      const pull = data(manager, 'pullNext');
      if (source(pull.value) !== value.profile.pullNext)
        throw unsupported('the queue loading method changed');
      const queue = call(manager, 'getQueue');
      for (const target of [queue, manager])
        for (const key of ['on', 'off'])
          if (typeof inherited(target, key).value !== 'function')
            throw unsupported('queue notifications are unavailable');
      item = await new Promise((resolve, reject) => {
        let deadline;
        let settled = false;
        const finish = (error, found) => {
          if (settled) return;
          settled = true;
          timers.clearTimeout(deadline);
          preloads.delete(abort);
          signal?.removeEventListener('abort', abort);
          call(queue, 'off', 'add reset update', receive);
          call(
            manager,
            'off',
            'change:currentSound change:repeatMode change:globalPlayLock',
            receive,
          );
          error ? reject(error) : resolve(found);
        };
        const abort = () => finish(stale());
        const receive = () => {
          try {
            if (
              disposed ||
              signal?.aborted ||
              call(manager, 'getCurrentQueueItem') !== selected ||
              call(manager, 'getState', 'globalPlayLock') ||
              call(manager, 'getQueueState').repeatMode === 'one'
            )
              return abort();
            const found = next();
            if (found) finish(null, found);
          } catch (error) {
            finish(error);
          }
        };
        try {
          call(queue, 'on', 'add reset update', receive);
          call(
            manager,
            'on',
            'change:currentSound change:repeatMode change:globalPlayLock',
            receive,
          );
          preloads.add(abort);
          signal?.addEventListener('abort', abort, { once: true });
          deadline = timers.setTimeout(
            () =>
              finish(
                queuePending('The next queue entry did not load in time.'),
              ),
            10000,
          );
          Reflect.apply(pull.value, manager, [1]);
          receive();
        } catch (error) {
          finish(error);
        }
      });
    }
    if (!item)
      throw queuePending(
        'No next track is queued. Add another track to Next up.',
      );
    const sound = item && data(item, 'sound').value;
    if (!sound || sound === selectedSound || !call(sound, 'isPlayable'))
      throw queuePending(
        'The next queued track is not playable. Choose another track in Next up.',
      );
    if (signal?.aborted || disposed || next() !== item) throw stale();
    let held = false,
      requested = false,
      released = false;
    let bufferLimit;
    function restoreBufferLimit() {
      if (!bufferLimit) return;
      const { config, descriptor, player, update, value } = bufferLimit;
      bufferLimit = null;
      if (
        sameDescriptor(own(config, 'pausedMaxBufferLength'), {
          ...descriptor,
          value,
        })
      ) {
        Object.defineProperty(config, 'pausedMaxBufferLength', descriptor);
        Reflect.apply(update, player, []);
      }
    }
    function reserveBuffer(seconds) {
      const wrapper = data(sound, 'player').value;
      let player = wrapper && data(wrapper, 'player').value;
      for (let depth = 0; object(player) && depth < 8; depth++) {
        const config = own(player, '_config')?.value;
        const descriptor = config && own(config, 'pausedMaxBufferLength');
        if (descriptor) {
          if (
            !('value' in descriptor) ||
            !descriptor.writable ||
            !Number.isFinite(descriptor.value) ||
            descriptor.value < 0
          )
            throw unsupported('the paused buffer limit cannot be adjusted');
          const update = inherited(player, '_updateMaxBufferLength').value;
          if (
            source(update) !==
            'function(){var e=this._getPlayer(),t=e&&e.getBufferController();t&&(this.isPlaying()?t.setMaxBufferLength(this._config.playingMaxBufferLength):t.setMaxBufferLength(this._preloadingEnabled?this._config.pausedMaxBufferLength:0))}'
          )
            throw unsupported('the buffer limit update method changed');
          if (bufferLimit && bufferLimit.player !== player)
            restoreBufferLimit();
          if (
            bufferLimit &&
            !sameDescriptor(descriptor, {
              ...bufferLimit.descriptor,
              value: bufferLimit.value,
            })
          )
            throw unsupported(
              'the paused buffer limit changed during preloading',
            );
          const value = Math.max(descriptor.value, seconds * 1000);
          if (value !== descriptor.value) {
            if (!bufferLimit)
              bufferLimit = { config, descriptor, player, update, value };
            bufferLimit.value = value;
            Object.defineProperty(config, 'pausedMaxBufferLength', {
              ...descriptor,
              value,
            });
            Reflect.apply(update, player, []);
          }
          return;
        }
        player = own(player, '_player')?.value;
      }
    }
    function release() {
      if (released) return;
      released = true;
      preloads.delete(release);
      signal?.removeEventListener('abort', release);
      try {
        restoreBufferLimit();
      } finally {
        try {
          if (requested) call(sound, 'unrequestPreloading');
        } finally {
          if (held) call(sound, 'release');
        }
      }
    }
    function bufferedSeconds() {
      if (released || disposed || next() !== item) return 0;
      const player = data(sound, 'player').value;
      if (!player) return 0;
      const range = call(player, 'getCurrentBufferedTimeRange');
      // SoundCloud's player clock and buffer ranges are in milliseconds.
      return range &&
        Number.isFinite(range.start) &&
        range.start >= 0 &&
        range.start <= 50 &&
        Number.isFinite(range.end)
        ? Math.max(0, range.end / 1000)
        : 0;
    }
    try {
      // Own one preloading reference, without changing the queue item's own reference.
      call(sound, 'hold');
      held = true;
      requested = true;
      call(sound, 'requestPreloading');
      preloads.add(release);
      signal?.addEventListener('abort', release, { once: true });
      return Object.freeze({
        trackUrl: own(own(sound, 'attributes')?.value || {}, 'permalink_url')
          ?.value,
        bufferedSeconds,
        streamUrl() {
          if (released || disposed || next() !== item) throw stale();
          return soundCloudStream(sound, unsupported);
        },
        matches: () => !released && !disposed && next() === item,
        ready(seconds) {
          if (
            !Number.isFinite(seconds) ||
            seconds <= 0 ||
            seconds > 44 ||
            released ||
            disposed ||
            next() !== item
          )
            return false;
          reserveBuffer(seconds);
          return bufferedSeconds() >= seconds;
        },
        isCurrent(target) {
          if (
            released ||
            disposed ||
            call(manager, 'getState', 'globalPlayLock')
          )
            return false;
          check();
          return (
            call(manager, 'getCurrentQueueItem') === item &&
            call(manager, 'getCurrentSound') === sound &&
            mediaOf(sound) === target
          );
        },
        dispose: release,
      });
    } catch (error) {
      release();
      throw error;
    }
  }

  function dispose() {
    if (disposal) return disposal;
    disposed = true;
    preloadRuntime = undefined;
    disposal = Promise.resolve().then(() =>
      Promise.all(
        [...preloads].map((release) => Promise.resolve().then(release)),
      ),
    );
    return disposal;
  }

  return Object.freeze({
    preloadNext,
    currentStreamUrl: (audio, track) =>
      readCurrent(audio, track, (sound) =>
        soundCloudStream(sound, unsupported),
      ),
    isCurrentTrack: (audio, track) =>
      Boolean(readCurrent(audio, track, () => true)),
    seekOutput: (audio, track, context, source) =>
      readCurrent(audio, track, (sound) =>
        soundCloudSeekOutput(sound, audio, context, source, window),
      ),
    dispose,
  });
}
