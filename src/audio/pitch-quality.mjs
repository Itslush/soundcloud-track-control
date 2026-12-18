export const pitchTiming = Object.freeze({ blockMs: 77, intervalMs: 9 });
export const offlinePitchTiming = Object.freeze({
  blockMs: 120,
  intervalMs: 6,
  splitComputation: false,
});
export const peakProtectionKey = 'soundcloud.tempo.peakProtection';
export const PITCH_OPTIONS_STORAGE = 'soundcloud.tempo.pitchOptions';

export const PITCH_QUALITY_PROFILES = Object.freeze({
  low: Object.freeze({
    preset: 'cheaper',
    blockMs: 100,
    intervalMs: 40,
    splitComputation: true,
  }),
  fast: Object.freeze({
    blockMs: 52,
    intervalMs: 7,
    splitComputation: true,
  }),
  default: Object.freeze({
    blockMs: 77,
    intervalMs: 9,
    splitComputation: true,
  }),
  high: Object.freeze({
    blockMs: 112,
    intervalMs: 7,
    splitComputation: true,
  }),
});

export const TONALITY_CHOICES = Object.freeze([5500, 8000, 14000]);
export const FORMANT_BASE_CHOICES = Object.freeze([0, 110, 165, 230]);
export const PEAK_MODES = Object.freeze(['soft', 'soft-4x', 'limiter']);
export const WAV_BIT_DEPTHS = Object.freeze([16, 24]);

export const DEFAULT_PITCH_OPTIONS = Object.freeze({
  quality: 'default',
  tonalityHz: 8000,
  preserveFormants: false,
  formantShift: 0,
  formantBaseHz: 0,
  peakMode: 'soft',
  wavBitDepth: 16,
});

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

export function normalizePitchOptions(input) {
  const src = input && typeof input === 'object' ? input : {};
  const quality = Object.hasOwn(PITCH_QUALITY_PROFILES, src.quality)
    ? src.quality
    : DEFAULT_PITCH_OPTIONS.quality;
  const rawTonality = Number(src.tonalityHz);
  const tonalityHz = TONALITY_CHOICES.includes(rawTonality)
    ? rawTonality
    : DEFAULT_PITCH_OPTIONS.tonalityHz;
  const preserveFormants = Boolean(src.preserveFormants);
  const rawFormant = Number(src.formantShift);
  const formantShift = Number.isFinite(rawFormant)
    ? round3(Math.max(-12, Math.min(12, rawFormant)))
    : DEFAULT_PITCH_OPTIONS.formantShift;
  const rawBase = Number(src.formantBaseHz);
  const formantBaseHz = FORMANT_BASE_CHOICES.includes(rawBase)
    ? rawBase
    : DEFAULT_PITCH_OPTIONS.formantBaseHz;
  const peakMode = PEAK_MODES.includes(src.peakMode)
    ? src.peakMode
    : DEFAULT_PITCH_OPTIONS.peakMode;
  const rawDepth = Number(src.wavBitDepth);
  const wavBitDepth = WAV_BIT_DEPTHS.includes(rawDepth)
    ? rawDepth
    : DEFAULT_PITCH_OPTIONS.wavBitDepth;
  return {
    quality,
    tonalityHz,
    preserveFormants,
    formantShift,
    formantBaseHz,
    peakMode,
    wavBitDepth,
  };
}

export function validPitchOptions(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (!Object.keys(value).every((key) => Object.hasOwn(DEFAULT_PITCH_OPTIONS, key)))
    return false;
  if (
    value.quality !== undefined &&
    !Object.hasOwn(PITCH_QUALITY_PROFILES, value.quality)
  )
    return false;
  if (
    value.tonalityHz !== undefined &&
    !TONALITY_CHOICES.includes(value.tonalityHz)
  )
    return false;
  if (
    value.preserveFormants !== undefined &&
    typeof value.preserveFormants !== 'boolean'
  )
    return false;
  if (
    value.formantShift !== undefined &&
    (typeof value.formantShift !== 'number' ||
      !Number.isFinite(value.formantShift) ||
      Math.abs(value.formantShift) > 12)
  )
    return false;
  if (
    value.formantBaseHz !== undefined &&
    !FORMANT_BASE_CHOICES.includes(value.formantBaseHz)
  )
    return false;
  if (value.peakMode !== undefined && !PEAK_MODES.includes(value.peakMode))
    return false;
  if (
    value.wavBitDepth !== undefined &&
    !WAV_BIT_DEPTHS.includes(value.wavBitDepth)
  )
    return false;
  return true;
}

export function readPitchOptions(storage) {
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem?.(
      PITCH_OPTIONS_STORAGE,
    );
    if (!raw) return { ...DEFAULT_PITCH_OPTIONS };
    return normalizePitchOptions(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PITCH_OPTIONS };
  }
}

export function pitchConfigFor(options, { offline = false } = {}) {
  if (offline) return { ...offlinePitchTiming };
  const profile =
    PITCH_QUALITY_PROFILES[options?.quality] ?? PITCH_QUALITY_PROFILES.default;
  return { ...profile };
}

export function pitchScheduleFor(semitones, engine, options) {
  const opts = normalizePitchOptions(options);
  return {
    active: true,
    semitones,
    engine,
    tonalityHz: opts.tonalityHz,
    preserveFormants: opts.preserveFormants,
    formantShift: opts.formantShift,
    formantBaseHz: opts.formantBaseHz,
  };
}

export function pitchScheduleKey(semitones, engine, options) {
  const opts = normalizePitchOptions(options);
  return `${semitones}|${engine}|${opts.tonalityHz}|${opts.preserveFormants ? 1 : 0}|${opts.formantShift}|${opts.formantBaseHz}`;
}

export function readPeakProtection(storage) {
  try {
    return (
      (storage ?? globalThis.localStorage).getItem(peakProtectionKey) !==
      'false'
    );
  } catch {
    return true;
  }
}

let peakCurve;
let peak4xCurve;
let limiterCeilingCurve;
let postFirClampCurve;

function makeSoftCurve(knee, ceiling) {
  const span = ceiling - knee;
  return Float32Array.from({ length: 4097 }, (_, index) => {
    const x = (index - 2048) / 512;
    const excess = Math.abs(x) - knee;
    return excess <= 0
      ? x
      : Math.sign(x) * (knee - span * Math.expm1(-excess / span));
  });
}

function createPostFirClamp(context) {
  const clamp = context.createWaveShaper();
  postFirClampCurve ??= Float32Array.from({ length: 4097 }, (_, index) => {
    const x = (index - 2048) / 2048;
    const excess = Math.abs(x) - 0.987;
    return excess <= 0
      ? x
      : Math.sign(x) * (0.987 + 0.0025 * Math.tanh(excess / 0.0025));
  });
  clamp.curve = postFirClampCurve;
  clamp.oversample = 'none';
  return clamp;
}

function createPeakShaper(context, oversampled = false) {
  const shaper = context.createWaveShaper();
  if (oversampled && 'oversample' in shaper) {
    peak4xCurve ??= makeSoftCurve(0.9, 0.987);
    shaper.curve = peak4xCurve;
    shaper.oversample = '4x';
    // Catch downsampling FIR Gibbs overshoots without adding aliasing to steady audio.
    const clamp = createPostFirClamp(context);
    shaper.connect(clamp);
    return { input: shaper, tail: clamp, gain: 0.25 };
  }
  peakCurve ??= makeSoftCurve(0.9, 0.99);
  shaper.curve = peakCurve;
  return { input: shaper, tail: shaper, gain: 0.25 };
}

function createPeakLimiter(context) {
  if (typeof context.createDynamicsCompressor !== 'function')
    return createPeakShaper(context, false);
  const comp = context.createDynamicsCompressor();
  comp.threshold.value = -1.2;
  comp.knee.value = 1.5;
  comp.ratio.value = 20;
  comp.attack.value = 0.001;
  comp.release.value = 0.06;
  const headroom = context.createGain();
  headroom.gain.value = 0.25;
  const ceiling = context.createWaveShaper();
  limiterCeilingCurve ??= makeSoftCurve(0.96, 0.987);
  ceiling.curve = limiterCeilingCurve;
  let tail = ceiling;
  if ('oversample' in ceiling) {
    ceiling.oversample = '4x';
    tail = createPostFirClamp(context);
    ceiling.connect(tail);
  }
  comp.connect(headroom).connect(ceiling);
  return { input: comp, tail, gain: 1 };
}

export function createPitchOutput(
  context,
  destination,
  enabled,
  mode = 'soft',
) {
  const input = context.createGain();
  let shaper;
  let shaper4x;
  let limiter;
  let connected = null;
  let connectedBranch = null;
  let active = Boolean(enabled);
  let activeMode = PEAK_MODES.includes(mode) ? mode : 'soft';

  function applyRoute() {
    let branch = null;
    if (active) {
      if (activeMode === 'limiter')
        branch = limiter ??= createPeakLimiter(context);
      else if (activeMode === 'soft-4x')
        branch = shaper4x ??= createPeakShaper(context, true);
      else branch = shaper ??= createPeakShaper(context, false);
    }
    const target = branch ? branch.input : destination;
    const gain = branch ? branch.gain : 1;
    if (target !== connected) {
      if (connected) input.disconnect(connected);
      if (connectedBranch) connectedBranch.tail.disconnect(destination);
      if (branch) branch.tail.connect(destination);
      input.connect(target);
      connected = target;
      connectedBranch = branch;
    }
    input.gain.value = gain;
  }

  function setEnabled(protect, nextMode) {
    active = Boolean(protect);
    if (nextMode !== undefined && PEAK_MODES.includes(nextMode))
      activeMode = nextMode;
    applyRoute();
  }

  function setMode(nextMode) {
    if (!PEAK_MODES.includes(nextMode) || activeMode === nextMode) return;
    activeMode = nextMode;
    applyRoute();
  }

  function dispose() {
    if (connected) {
      try {
        input.disconnect(connected);
      } catch {}
      connected = null;
    }
    if (connectedBranch) {
      try {
        connectedBranch.tail.disconnect(destination);
      } catch {}
      connectedBranch = null;
    }
    try {
      input.disconnect();
    } catch {}
  }

  applyRoute();
  return { input, setEnabled, setMode, dispose };
}
