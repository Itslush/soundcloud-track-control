import { DEFAULT_FX, createMasterFx, isDefaultFx } from '../audio/master-fx.mjs';
import { createSpectrumTap } from '../audio/spectrum-tap.mjs';

export const EMPTY_SPECTRUM = Object.freeze({
  bass: 0,
  mid: 0,
  treble: 0,
  energy: 0,
  active: false,
  bins: new Uint8Array(0),
  binHz: 0,
});

export function createNoopWasmAudio(readEngine, preservesKey) {
  return {
    sync: () => false,
    keepsZero: () => false,
    wantsActive: () => false,
    setPeakProtection() {},
    setPitchOptions() {},
    setFx: () => ({ ...DEFAULT_FX }),
    dspSnapshot: () => ({
      engine: readEngine(),
      mode: 'bypass',
      sampleRate: 0,
      latencyMs: 0,
      peakDb: -96,
      peakHoldDb: -96,
      clipped: false,
      active: false,
    }),
    resetPeakHold() {},
    releaseMeter() {},
    readSpectrum: () => EMPTY_SPECTRUM,
    releaseSpectrum() {},
    active: () => false,
    hasGraph: () => false,
    crossfadeReady: () => false,
    acquireBuffered() {
      throw new Error('Web Audio is unavailable.');
    },
    label: () =>
      preservesKey()
        ? 'Browser fallback · Web Audio is unavailable.'
        : 'Natural pitch follows speed.',
  };
}

export function ensureMasterFx(state, currentFx, connect, disconnect) {
  if (!state || state.masterFx || state.source.context.state === 'closed')
    return state?.masterFx ?? null;
  const context = state.source.context;
  const fxOut = context.createGain();
  const masterFx = createMasterFx(context, fxOut, currentFx, state.spectrumTap);
  const upstream = state.output;
  for (const sink of state.sinks) {
    try {
      disconnect.call(upstream, sink.target);
    } catch {}
  }
  upstream.connect(masterFx.input);
  for (const sink of state.sinks) connect.apply(fxOut, sink.args);
  state.fxOut = fxOut;
  state.masterFx = masterFx;
  return masterFx;
}

export function createBassSwapFilters(context, enabled, opening, now, seconds) {
  if (!enabled || !opening || typeof context?.createBiquadFilter !== 'function')
    return { outHpf: null, headHpf: null };
  const make = (from, to) => {
    const hpf = context.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.Q.value = 0.7;
    hpf.frequency.setValueAtTime(from, now);
    hpf.frequency.exponentialRampToValueAtTime?.(to, now + seconds * 0.75);
    return hpf;
  };
  return {
    outHpf: make(22, 320),
    headHpf: make(300, 20),
  };
}

export function applyFxUpdate(
  nextFx,
  { references, states, connect, disconnect },
) {
  let latest = nextFx;
  for (const reference of references) {
    const state = states.get(reference.deref());
    if (!state) continue;
    const fx = !isDefaultFx(nextFx)
      ? ensureMasterFx(state, nextFx, connect, disconnect)
      : state.masterFx;
    if (fx) latest = fx.update(nextFx);
  }
  return latest;
}

export function readDspSnapshot(
  audio,
  { references, states, readEngine, currentFx, connect, disconnect },
) {
  let state = audio && states.get(audio);
  if (!state) {
    for (const reference of references) {
      const candidate = states.get(reference.deref());
      if (candidate && candidate.source.context.state !== 'closed') {
        state = candidate;
        break;
      }
    }
  }
  const peak = state
    ? (ensureMasterFx(state, currentFx, connect, disconnect)?.readPeak() ?? {
        peakDb: -96,
        peakHoldDb: -96,
        clipped: false,
      })
    : { peakDb: -96, peakHoldDb: -96, clipped: false };
  return {
    engine: readEngine(),
    mode: state?.active ? state.engine || readEngine() : 'bypass',
    sampleRate: state?.source?.context?.sampleRate ?? 0,
    latencyMs: state?.active ? Math.round((state.latency ?? 0) * 1000) : 0,
    active: Boolean(state?.active),
    ...peak,
  };
}

// Plain media may never be routed through SoundCloud's Web Audio graph.
// Only analyse a local copy. Never replace the output or request microphone access.
function createMediaSpectrum() {
  let element, stream, context, tap;
  function release() {
    element?.removeEventListener('emptied', release);
    element?.removeEventListener('pause', release);
    stream?.removeEventListener('addtrack', attach);
    tap?.dispose();
    stream?.getTracks().forEach((track) => track.stop());
    context?.close().catch(() => {});
    element = stream = context = tap = null;
  }
  function attach() {
    if (!stream?.getAudioTracks().length) return;
    stream.removeEventListener('addtrack', attach);
    try {
      context = new AudioContext();
      tap = createSpectrumTap(context, context.createMediaStreamSource(stream));
      context.resume().catch(() => {});
    } catch {
      // Capture can be refused for protected or cross-origin media.
    }
  }
  function read(audio) {
    if (element !== audio) {
      release();
      element = audio;
      if (!audio) return EMPTY_SPECTRUM;
      audio.addEventListener('emptied', release);
      audio.addEventListener('pause', release);
      try {
        stream = (audio.captureStream || audio.mozCaptureStream)?.call(audio);
        // play() can precede metadata. The stream may gain its first track later.
        stream?.addEventListener('addtrack', attach);
        attach();
      } catch {
        // A protected or cross-origin stream can refuse capture.
      }
    }
    return tap?.readSpectrum() ?? EMPTY_SPECTRUM;
  }
  return { read, release };
}

export function formatWasmLabel({
  shift,
  formantShift,
  preservesKey,
  useWasm,
  references,
  states,
}) {
  const hasFormant = Math.abs(formantShift) >= 1e-4;
  if (!preservesKey && !shift && !hasFormant)
    return 'Natural pitch follows speed.';
  if (!useWasm && !shift && !hasFormant) return 'Browser pitch preservation.';
  let paused = false;
  for (const reference of references) {
    const audio = reference.deref();
    if (!audio) continue;
    if (audio.paused) {
      paused = true;
      continue;
    }
    const state = states.get(audio);
    if (state?.speed === 1 && !shift && !hasFormant)
      return 'Original pitch at 1×.';
    if (state?.active)
      return shift
        ? `Key shift ${shift > 0 ? '+' : ''}${shift} semitones.`
        : hasFormant
          ? `Formant shift ${formantShift > 0 ? '+' : ''}${formantShift} semitones.`
          : 'Pitch preservation active.';
    if (state?.loading)
      return preservesKey
        ? 'Loading WASM · browser correction until ready.'
        : 'Loading WASM pitch shifter…';
    if (state?.failed)
      return shift || hasFormant
        ? 'Key shift unavailable. Reload to retry.'
        : 'WASM unavailable · browser fallback. Reload to retry.';
  }
  if (paused)
    return shift
      ? 'Key shift selected · playback paused.'
      : hasFormant
        ? 'Formant shift selected · playback paused.'
        : 'Preserve key selected · playback paused.';
  if (shift || hasFormant)
    return 'Key shift needs a player audio connection. Reload SoundCloud if already playing.';
  return 'Browser fallback · WASM needs a player audio connection. Reload if already playing.';
}

export function createAudioSpectrum(references, states) {
  const fallback = createMediaSpectrum();
  let active;
  const playing = (audio) => audio && !audio.paused && !audio.ended;
  function select(recent) {
    if (playing(recent) && states.get(recent)?.source.context.state !== 'closed')
      return recent;
    let routed, plain;
    for (const reference of references) {
      const audio = reference.deref();
      if (!playing(audio)) continue;
      const candidate = states.get(audio);
      if (!candidate) plain = audio;
      else if (candidate.source.context.state !== 'closed') routed = audio;
    }
    return routed ?? plain;
  }
  function release() {
    fallback.release();
    if (active?.masterFx) active.masterFx.releaseSpectrum();
    else active?.spectrumTap?.releaseSpectrum();
    active = undefined;
  }
  function read(latest, openingOutput) {
    const opening = openingOutput?.source.context.state === 'running' ? openingOutput : null;
    const audio = opening ? null : select(latest?.deref());
    const next = opening ?? states.get(audio);
    if (next !== active) {
      release();
      active = next;
    }
    if (!active) return fallback.read(audio);
    if (active.masterFx) return active.masterFx.readSpectrum();
    active.spectrumTap ??= createSpectrumTap(active.source.context, active.output);
    return active.spectrumTap.readSpectrum();
  }
  return { read, release };
}
