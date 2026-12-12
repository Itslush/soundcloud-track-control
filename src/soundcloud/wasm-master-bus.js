import { createMasterFx, isDefaultFx } from '../audio/master-fx.mjs';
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
export function createMediaSpectrum() {
  let element, stream, context, tap;
  function release() {
    element?.removeEventListener('emptied', release);
    element?.removeEventListener('pause', release);
    tap?.dispose();
    stream?.getTracks().forEach((track) => track.stop());
    context?.close().catch(() => {});
    element = stream = context = tap = null;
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
        if (!stream?.getAudioTracks().length) return EMPTY_SPECTRUM;
        context = new AudioContext();
        tap = createSpectrumTap(
          context,
          context.createMediaStreamSource(stream),
        );
        context.resume().catch(() => {});
      } catch {
        // A protected or cross-origin stream can refuse capture.
      }
    }
    return tap?.readSpectrum() ?? EMPTY_SPECTRUM;
  }
  return { read, release };
}

export function readAudioSpectrum({ references, states, fallback, latest }) {
  const playing = (audio) => audio && !audio.paused && !audio.ended;
  const recent = latest?.deref();
  let activeState = null,
    plain = null;
  for (const reference of references) {
    const audio = reference.deref();
    if (!playing(audio)) continue;
    const candidate = states.get(audio);
    if (!candidate) plain = audio;
    else if (candidate.source.context.state !== 'closed')
      activeState = candidate;
    if (audio === recent) {
      if (!candidate) activeState = null;
      break;
    }
  }
  for (const reference of references) {
    const candidate = states.get(reference.deref());
    if (!candidate || candidate === activeState) continue;
    if (candidate.masterFx) candidate.masterFx.releaseSpectrum();
    else candidate.spectrumTap?.releaseSpectrum();
  }
  if (!activeState) return fallback.read(plain);
  fallback.read(null);
  if (activeState.masterFx) return activeState.masterFx.readSpectrum();
  if (!activeState.spectrumTap) {
    activeState.spectrumTap = createSpectrumTap(
      activeState.source.context,
      activeState.output,
    );
  }
  return activeState.spectrumTap.readSpectrum();
}
