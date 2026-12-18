export function createBufferedPlayback({
  modules,
  readSettings,
  prototype = HTMLMediaElement.prototype,
  timers = globalThis,
}) {
  const sources = new WeakMap();
  const waiters = new Map();
  const abortError = () => new DOMException('Playback changed', 'AbortError');
  let closed = false;
  let disposal;
  let selected;
  const binding = modules.createSourceBinding({
    onChange(audio, result) {
      for (const receive of waiters.get(audio) || []) receive(result);
    },
  });
  const hostClock = modules.createSoundCloudHostClock({
    mediaPrototype: prototype,
  });
  binding.install();

  function crossfadeSource(audio, observed = binding.resolve(audio)) {
    // Replaying a cached track may append audio without fetching its HLS manifest again.
    if (
      observed.reason !== 'no-matching-playlist' &&
      observed.reason !== 'waiting-for-payload-proof'
    )
      return observed;
    const playlistUrl = hostClock.currentStreamUrl?.(
      audio,
      readSettings(audio).track,
    );
    return playlistUrl
      ? {
          ...observed,
          status: 'bound',
          reason: undefined,
          playlistUrl,
          proof: 'selected-player-controller',
        }
      : observed;
  }

  function resolveSource(audio, { signal }) {
    return new Promise((resolve, reject) => {
      let timer;
      let settled = false;
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        timers.clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        const listeners = waiters.get(audio);
        listeners?.delete(receive);
        if (!listeners?.size) waiters.delete(audio);
        callback(value);
      };
      const abort = () => finish(reject, abortError());
      const receive = (result) => {
        result = crossfadeSource(audio, result);
        if (result.status === 'bound') finish(resolve, result);
        else if (['ambiguous', 'unavailable'].includes(result.status))
          finish(
            reject,
            new Error(
              "Could not identify this track's audio. Reload the track and try again.",
            ),
          );
      };
      if (signal.aborted) return abort();
      if (!waiters.has(audio)) waiters.set(audio, new Set());
      waiters.get(audio).add(receive);
      signal.addEventListener('abort', abort, { once: true });
      timer = timers.setTimeout(
        () =>
          finish(
            reject,
            new Error(
              'Track audio is not available right now. Reload the track and try again.',
            ),
          ),
        10000,
      );
      try {
        receive(binding.resolve(audio));
      } catch (error) {
        finish(reject, error);
      }
    });
  }

  function observe(audio) {
    if (closed || selected?.deref() !== audio) return;
    const source = binding.resolve(audio);
    if (!sources.has(audio))
      sources.set(audio, { track: readSettings(audio).track, id: source.sourceId });
    else if (sources.get(audio).id === null && source.sourceId !== null)
      sources.set(audio, { track: readSettings(audio).track, id: source.sourceId });
  }

  function select(audio) {
    const previous = selected?.deref();
    if (previous === audio || closed) return;
    selected = new WeakRef(audio);
    if (previous) binding.release(previous);
  }

  function changeTrack(previous, next) {
    if (!previous || !next || previous === next) return;
    const audio = selected?.deref();
    if (!audio) return;
    const before = sources.get(audio);
    const source = binding.resolve(audio);
    if (!before || before.id === source.sourceId) binding.invalidate(audio);
    sources.set(audio, { track: next, id: source.sourceId });
  }

  function dispose() {
    if (disposal) return disposal;
    closed = true;
    disposal = Promise.allSettled([binding.dispose()]).then(async (results) => {
      const host = await Promise.allSettled([hostClock.dispose()]);
      results.push(...host);
      const errors = results
        .filter((result) => result.status === 'rejected')
        .map((result) => result.reason);
      if (errors.length)
        throw new AggregateError(errors, 'Playback cleanup failed');
    });
    return disposal;
  }

  return Object.freeze({
    sourceFor: crossfadeSource,
    sourceStats: () => binding.stats(),
    resolveSource,
    preloadNext: (audio, options) => hostClock.preloadNext(audio, options),
    isCurrentTrack: (audio, track) => hostClock.isCurrentTrack(audio, track),
    seekOutput: (audio, context, source) =>
      hostClock.seekOutput?.(audio, readSettings(audio).track, context, source),
    observe,
    select,
    changeTrack,
    dispose,
  });
}
