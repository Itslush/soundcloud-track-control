export const FX_STORAGE = 'soundcloud.tempo.fx';
export const PITCH_ENGINE_STORAGE = 'soundcloud.tempo.pitchEngine';

export const DEFAULT_FX = Object.freeze({
  bassDb: 0,
  bassFreq: 75,
  midDb: 0,
  trebleDb: 0,
  filter: 0,
  filterQ: 1.2,
  width: 1,
  warmth: 0,
  space: 0,
  room: 'room',
  spaceTone: 0.65,
  spacePreDelay: 12,
  echo: 0,
  echoMs: 260,
  echoFeedback: 0.35,
  softClip: false,
});

export const ROOM_PRESETS = Object.freeze({
  room: { duration: 0.72, decay: 2.5, damp: 0.35, preDelay: 0.004, wetScale: 0.38 },
  studio: { duration: 0.48, decay: 3.1, damp: 0.45, preDelay: 0.002, wetScale: 0.35 },
  plate: { duration: 1.35, decay: 1.9, damp: 0.62, preDelay: 0.006, wetScale: 0.44 },
  hall: { duration: 1.75, decay: 2.1, damp: 0.25, preDelay: 0.012, wetScale: 0.45 },
  cathedral: { duration: 3.8, decay: 1.35, damp: 0.22, preDelay: 0.028, wetScale: 0.54 },
  cavern: { duration: 3.1, decay: 1.55, damp: 0.18, preDelay: 0.022, wetScale: 0.52 },
});

const impulseCache = new Map();
let softClipTable = null;
const warmthTableCache = new Map();

function round(value) {
  return Math.round(value * 1000) / 1000;
}

export function validPitchEngine(value) {
  return value === 'auto' || value === 'punch' || value === 'smooth';
}

export function readPitchEngine(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    const raw = store?.getItem?.(PITCH_ENGINE_STORAGE);
    if (raw === null || raw === undefined) return 'auto';
    let parsed = raw;
    try {
      parsed = JSON.parse(raw);
    } catch {}
    return validPitchEngine(parsed) ? parsed : 'auto';
  } catch {
    return 'auto';
  }
}

export function isDefaultFx(value = DEFAULT_FX) {
  const fx = normalizeFxSettings(value);
  return (
    fx.bassDb === 0 &&
    Math.abs(fx.midDb) < 0.05 &&
    Math.abs(fx.trebleDb) < 0.05 &&
    Math.abs(fx.filter) < 0.005 &&
    Math.abs(fx.width - 1) < 0.01 &&
    fx.warmth < 0.01 &&
    fx.space === 0 &&
    fx.echo < 0.01 &&
    !fx.softClip
  );
}

const optRange = (obj, key, min, max) =>
  obj[key] === undefined ||
  (typeof obj[key] === 'number' &&
    Number.isFinite(obj[key]) &&
    obj[key] >= min &&
    obj[key] <= max);

export function validFxSettings(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof value.bassDb === 'number' &&
      Number.isFinite(value.bassDb) &&
      value.bassDb >= 0 &&
      value.bassDb <= 12 &&
      optRange(value, 'bassFreq', 55, 140) &&
      optRange(value, 'midDb', -6, 6) &&
      optRange(value, 'trebleDb', -6, 8) &&
      typeof value.filter === 'number' &&
      Number.isFinite(value.filter) &&
      value.filter >= -1 &&
      value.filter <= 1 &&
      optRange(value, 'filterQ', 0.7, 8) &&
      optRange(value, 'width', 0, 1.8) &&
      optRange(value, 'warmth', 0, 1) &&
      typeof value.space === 'number' &&
      Number.isFinite(value.space) &&
      value.space >= 0 &&
      value.space <= 1 &&
      Object.hasOwn(ROOM_PRESETS, value.room) &&
      optRange(value, 'spaceTone', 0, 1) &&
      optRange(value, 'spacePreDelay', 0, 80) &&
      optRange(value, 'echo', 0, 0.6) &&
      optRange(value, 'echoMs', 80, 600) &&
      optRange(value, 'echoFeedback', 0, 0.75) &&
      typeof value.softClip === 'boolean',
  );
}

export function normalizeFxSettings(value) {
  const source =
    value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const clamp = (raw, min, max, fallback) => {
    const n = Number(raw);
    return Number.isFinite(n) ? round(Math.min(max, Math.max(min, n))) : fallback;
  };
  return {
    bassDb: clamp(source.bassDb, 0, 12, DEFAULT_FX.bassDb),
    bassFreq: Math.round(clamp(source.bassFreq, 55, 140, DEFAULT_FX.bassFreq)),
    midDb: clamp(source.midDb, -6, 6, DEFAULT_FX.midDb),
    trebleDb: clamp(source.trebleDb, -6, 8, DEFAULT_FX.trebleDb),
    filter: clamp(source.filter, -1, 1, DEFAULT_FX.filter),
    filterQ: clamp(source.filterQ, 0.7, 8, DEFAULT_FX.filterQ),
    width: clamp(source.width, 0, 1.8, DEFAULT_FX.width),
    warmth: clamp(source.warmth, 0, 1, DEFAULT_FX.warmth),
    space: clamp(source.space, 0, 1, DEFAULT_FX.space),
    room: Object.hasOwn(ROOM_PRESETS, source.room) ? source.room : DEFAULT_FX.room,
    spaceTone: clamp(source.spaceTone, 0, 1, DEFAULT_FX.spaceTone),
    spacePreDelay: Math.round(
      clamp(source.spacePreDelay, 0, 80, DEFAULT_FX.spacePreDelay),
    ),
    echo: clamp(source.echo, 0, 0.6, DEFAULT_FX.echo),
    echoMs: Math.round(clamp(source.echoMs, 80, 600, DEFAULT_FX.echoMs)),
    echoFeedback: clamp(source.echoFeedback, 0, 0.75, DEFAULT_FX.echoFeedback),
    softClip:
      typeof source.softClip === 'boolean' ? source.softClip : DEFAULT_FX.softClip,
  };
}

export function readFxSettings(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    const raw = store?.getItem?.(FX_STORAGE);
    if (raw === null || raw === undefined) return { ...DEFAULT_FX };
    const parsed = JSON.parse(raw);
    return validFxSettings(parsed) ? normalizeFxSettings(parsed) : { ...DEFAULT_FX };
  } catch {
    return { ...DEFAULT_FX };
  }
}

export function softClipCurve(samples = 4096) {
  if (softClipTable && softClipTable.length === samples) return softClipTable;
  const curve = new Float32Array(samples);
  const knee = 0.55;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    const abs = Math.abs(x);
    if (abs <= knee) {
      curve[i] = x;
    } else {
      const over = (abs - knee) / (1 - knee);
      curve[i] = Math.sign(x) * (knee + (1 - knee) * Math.tanh(over));
    }
  }
  if (samples === 4096) softClipTable = curve;
  return curve;
}

export function warmthCurve(amount = 0.5, samples = 2048) {
  const bucket = Math.round(Math.max(0.05, Math.min(1, amount)) * 20);
  const key = `${bucket}@${samples}`;
  const cached = warmthTableCache.get(key);
  if (cached) return cached;
  const drive = 1 + (bucket / 20) * 3.8;
  const norm = Math.tanh(drive);
  const curve = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    // Gentle even-harmonic tape bias + tanh saturation
    const biased = x + 0.04 * (bucket / 20) * (x * x);
    curve[i] = Math.tanh(biased * drive) / norm;
  }
  if (warmthTableCache.size > 24) warmthTableCache.clear();
  warmthTableCache.set(key, curve);
  return curve;
}

export function buildImpulseBuffer(context, room = 'room') {
  const preset = ROOM_PRESETS[room] ?? ROOM_PRESETS.room;
  const sampleRate = Number.isFinite(context?.sampleRate) ? context.sampleRate : 48000;
  const cacheKey = `${room}@${sampleRate}`;
  const cached = impulseCache.get(cacheKey);
  if (cached) return cached;
  const length = Math.max(128, Math.round(preset.duration * sampleRate));
  const buffer = context.createBuffer(2, length, sampleRate);
  const attackSamples = Math.max(1, Math.round(preset.preDelay * sampleRate));
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let seed =
      ((room.charCodeAt(0) * 2654435761) ^
        (room.length * 2246822519) ^
        ((channel + 1) * 1597334677)) >>>
      0;
    let low = 0;
    for (let i = 0; i < length; i++) {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      const white = ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
      low += preset.damp * (white - low);
      const attack = i < attackSamples ? i / attackSamples : 1;
      const decay = (1 - i / length) ** preset.decay;
      data[i] = low * attack * decay * 0.45;
    }
  }
  if (impulseCache.size > 18) impulseCache.clear();
  impulseCache.set(cacheKey, buffer);
  return buffer;
}

function disconnectSafely(node) {
  try {
    node?.disconnect();
  } catch {}
}

export function createMasterFx(context, destination, initialFx = DEFAULT_FX) {
  const input = context.createGain();
  let fx = normalizeFxSettings(initialFx);
  let bassNode = null;
  let midNode = null;
  let trebleNode = null;
  let djNode = null;
  let warmDry = null;
  let warmWet = null;
  let warmShaper = null;
  let warmSum = null;
  let widthSplitter = null;
  let widthMerger = null;
  let wMidL = null;
  let wMidR = null;
  let wSideL = null;
  let wSideR = null;
  let wSideInv = null;
  let dryGain = null;
  let spacePre = null;
  let spaceToneNode = null;
  let wetGain = null;
  let wetSum = null;
  let convolver = null;
  let loadedRoom = '';
  let echoDry = null;
  let echoDelay = null;
  let echoTone = null;
  let echoFb = null;
  let echoWet = null;
  let echoSum = null;
  let clipper = null;
  let analyser = null;
  let meterData = null;
  let freqData = null;
  let meterActive = false;
  let routeMask = -1;
  let peakHold = 0;
  let clipped = false;
  let disposed = false;
  let lastSpectrumAt = -Infinity;
  const spectrumOut = { bass: 0, mid: 0, treble: 0, energy: 0, active: false };

  const setParam = (param, value) => {
    if (!param) return;
    if (
      typeof param.setValueAtTime === 'function' &&
      context.currentTime !== undefined
    ) {
      try {
        param.setValueAtTime(value, context.currentTime);
        return;
      } catch {}
    }
    param.value = value;
  };

  function connectRoute() {
    if (disposed || !input || !destination) return;
    const hasBiquad = typeof context.createBiquadFilter === 'function';
    const hasDelay = typeof context.createDelay === 'function';
    const activeBass = fx.bassDb > 0 && hasBiquad;
    const activeMid = Math.abs(fx.midDb) >= 0.05 && hasBiquad;
    const activeTreble = Math.abs(fx.trebleDb) >= 0.05 && hasBiquad;
    const activeFilter = Math.abs(fx.filter) >= 0.005 && hasBiquad;
    const activeWarmth =
      fx.warmth >= 0.01 && typeof context.createWaveShaper === 'function';
    const activeWidth =
      Math.abs(fx.width - 1) >= 0.01 &&
      typeof context.createChannelSplitter === 'function' &&
      typeof context.createChannelMerger === 'function';
    const activeSpace =
      fx.space > 0 &&
      typeof context.createConvolver === 'function' &&
      typeof context.createBuffer === 'function';
    const activeEcho = fx.echo >= 0.01 && hasDelay;
    const activeClip =
      fx.softClip && typeof context.createWaveShaper === 'function';

    const nextMask =
      (activeBass ? 1 : 0) |
      (activeMid ? 2 : 0) |
      (activeTreble ? 4 : 0) |
      (activeFilter ? 8 : 0) |
      (activeWarmth ? 16 : 0) |
      (activeWidth ? 32 : 0) |
      (activeSpace ? 64 : 0) |
      (activeEcho ? 128 : 0) |
      (activeClip ? 256 : 0) |
      (meterActive && analyser ? 512 : 0) |
      (activeSpace && hasDelay && fx.spacePreDelay > 0 ? 1024 : 0);

    if (activeBass) {
      if (!bassNode) {
        bassNode = context.createBiquadFilter();
        bassNode.type = 'lowshelf';
      }
      setParam(bassNode.frequency, fx.bassFreq);
      setParam(bassNode.gain, fx.bassDb);
    }

    if (activeMid) {
      if (!midNode) {
        midNode = context.createBiquadFilter();
        midNode.type = 'peaking';
        setParam(midNode.frequency, 1400);
        setParam(midNode.Q, 0.9);
      }
      setParam(midNode.gain, fx.midDb);
    }

    if (activeTreble) {
      if (!trebleNode) {
        trebleNode = context.createBiquadFilter();
        trebleNode.type = 'highshelf';
        setParam(trebleNode.frequency, 8500);
      }
      setParam(trebleNode.gain, fx.trebleDb);
    }

    if (activeFilter) {
      if (!djNode) djNode = context.createBiquadFilter();
      const q = fx.filterQ + 0.8 * Math.abs(fx.filter);
      if (fx.filter < 0) {
        if (djNode.type !== 'lowpass') djNode.type = 'lowpass';
        setParam(djNode.frequency, 20000 * (160 / 20000) ** -fx.filter);
      } else {
        if (djNode.type !== 'highpass') djNode.type = 'highpass';
        setParam(djNode.frequency, 22 * (5500 / 22) ** fx.filter);
      }
      setParam(djNode.Q, q);
    }

    if (activeWarmth) {
      if (!warmDry) warmDry = context.createGain();
      if (!warmWet) warmWet = context.createGain();
      if (!warmSum) warmSum = context.createGain();
      if (!warmShaper) {
        warmShaper = context.createWaveShaper();
        try {
          warmShaper.oversample = '2x';
        } catch {}
      }
      warmShaper.curve = warmthCurve(fx.warmth);
      setParam(warmDry.gain, 1 - fx.warmth * 0.55);
      setParam(warmWet.gain, fx.warmth * 0.62);
    }

    if (activeWidth) {
      if (!widthSplitter) widthSplitter = context.createChannelSplitter(2);
      if (!widthMerger) widthMerger = context.createChannelMerger(2);
      if (!wMidL) wMidL = context.createGain();
      if (!wMidR) wMidR = context.createGain();
      if (!wSideL) wSideL = context.createGain();
      if (!wSideR) wSideR = context.createGain();
      if (!wSideInv) wSideInv = context.createGain();
      // Mid = 0.5*(L+R), Side = 0.5*width*(L-R); L_out = Mid + Side, R_out = Mid - Side
      const s = 0.5 * fx.width;
      setParam(wMidL.gain, 0.5);
      setParam(wMidR.gain, 0.5);
      setParam(wSideL.gain, s);
      setParam(wSideR.gain, -s);
      setParam(wSideInv.gain, -1);
    }

    if (activeSpace) {
      if (!dryGain) dryGain = context.createGain();
      if (!wetGain) wetGain = context.createGain();
      if (!wetSum) wetSum = context.createGain();
      if (!convolver) convolver = context.createConvolver();
      if (hasDelay && fx.spacePreDelay > 0 && !spacePre) {
        spacePre = context.createDelay(0.12);
      }
      if (hasBiquad && !spaceToneNode) {
        spaceToneNode = context.createBiquadFilter();
        spaceToneNode.type = 'lowpass';
      }
      if (loadedRoom !== fx.room) {
        convolver.buffer = buildImpulseBuffer(context, fx.room);
        loadedRoom = fx.room;
      }
      if (spacePre) setParam(spacePre.delayTime, fx.spacePreDelay / 1000);
      if (spaceToneNode) {
        setParam(spaceToneNode.frequency, 1200 * (14000 / 1200) ** fx.spaceTone);
      }
      const preset = ROOM_PRESETS[fx.room] ?? ROOM_PRESETS.room;
      setParam(dryGain.gain, 1 - fx.space * 0.22);
      setParam(wetGain.gain, fx.space * preset.wetScale * 2);
    }

    if (activeEcho) {
      if (!echoDry) echoDry = context.createGain();
      if (!echoDelay) echoDelay = context.createDelay(1.0);
      if (!echoFb) echoFb = context.createGain();
      if (!echoWet) echoWet = context.createGain();
      if (!echoSum) echoSum = context.createGain();
      if (hasBiquad && !echoTone) {
        echoTone = context.createBiquadFilter();
        echoTone.type = 'lowpass';
        setParam(echoTone.frequency, 3400);
      }
      setParam(echoDelay.delayTime, fx.echoMs / 1000);
      setParam(echoFb.gain, fx.echoFeedback);
      setParam(echoDry.gain, 1);
      setParam(echoWet.gain, fx.echo);
    }

    if (activeClip && !clipper) {
      clipper = context.createWaveShaper();
      clipper.curve = softClipCurve();
      try {
        clipper.oversample = '2x';
      } catch {}
    }

    if (nextMask === routeMask) return;
    routeMask = nextMask;

    for (const node of [
      input,
      bassNode,
      midNode,
      trebleNode,
      djNode,
      warmDry,
      warmWet,
      warmShaper,
      warmSum,
      widthSplitter,
      widthMerger,
      wMidL,
      wMidR,
      wSideL,
      wSideR,
      wSideInv,
      dryGain,
      spacePre,
      spaceToneNode,
      wetGain,
      convolver,
      wetSum,
      echoDry,
      echoDelay,
      echoTone,
      echoFb,
      echoWet,
      echoSum,
      clipper,
      analyser,
    ]) {
      disconnectSafely(node);
    }

    let cursor = input;
    if (activeBass) {
      cursor.connect(bassNode);
      cursor = bassNode;
    }
    if (activeMid) {
      cursor.connect(midNode);
      cursor = midNode;
    }
    if (activeTreble) {
      cursor.connect(trebleNode);
      cursor = trebleNode;
    }
    if (activeFilter) {
      cursor.connect(djNode);
      cursor = djNode;
    }
    if (activeWarmth) {
      cursor.connect(warmDry);
      cursor.connect(warmShaper);
      warmShaper.connect(warmWet);
      warmDry.connect(warmSum);
      warmWet.connect(warmSum);
      cursor = warmSum;
    }
    if (activeWidth) {
      cursor.connect(widthSplitter);
      widthSplitter.connect(wMidL, 0);
      widthSplitter.connect(wMidR, 1);
      widthSplitter.connect(wSideL, 0);
      widthSplitter.connect(wSideR, 1);
      wMidL.connect(widthMerger, 0, 0);
      wMidR.connect(widthMerger, 0, 0);
      wSideL.connect(widthMerger, 0, 0);
      wSideR.connect(widthMerger, 0, 0);
      wMidL.connect(widthMerger, 0, 1);
      wMidR.connect(widthMerger, 0, 1);
      wSideL.connect(wSideInv);
      wSideR.connect(wSideInv);
      wSideInv.connect(widthMerger, 0, 1);
      cursor = widthMerger;
    }
    if (activeSpace) {
      cursor.connect(dryGain);
      let wetPath = cursor;
      if (hasDelay && fx.spacePreDelay > 0 && spacePre) {
        wetPath.connect(spacePre);
        wetPath = spacePre;
      }
      wetPath.connect(convolver);
      if (spaceToneNode) {
        convolver.connect(spaceToneNode);
        spaceToneNode.connect(wetGain);
      } else {
        convolver.connect(wetGain);
      }
      dryGain.connect(wetSum);
      wetGain.connect(wetSum);
      cursor = wetSum;
    }
    if (activeEcho) {
      cursor.connect(echoDry);
      cursor.connect(echoDelay);
      const echoOut = echoTone ? (echoDelay.connect(echoTone), echoTone) : echoDelay;
      echoOut.connect(echoFb);
      echoFb.connect(echoDelay);
      echoOut.connect(echoWet);
      echoDry.connect(echoSum);
      echoWet.connect(echoSum);
      cursor = echoSum;
    }
    if (activeClip) {
      cursor.connect(clipper);
      cursor = clipper;
    }

    if (meterActive && analyser) {
      cursor.connect(analyser);
      analyser.connect(destination);
    } else {
      cursor.connect(destination);
    }
  }

  connectRoute();

  return {
    input,
    current: () => ({ ...fx }),
    update(nextFx) {
      fx = normalizeFxSettings(nextFx);
      connectRoute();
      return { ...fx };
    },
    readPeak() {
      if (disposed || typeof context.createAnalyser !== 'function') {
        return { peakDb: -96, peakHoldDb: -96, clipped: false };
      }
      if (!analyser) {
        analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        meterData = new Float32Array(analyser.fftSize);
      }
      if (!meterActive) {
        meterActive = true;
        connectRoute();
      }
      let peak = 0;
      if (typeof analyser.getFloatTimeDomainData === 'function') {
        analyser.getFloatTimeDomainData(meterData);
        for (let i = 0; i < meterData.length; i++) {
          const sample = Math.abs(meterData[i]);
          if (sample > peak) peak = sample;
        }
      }
      if (peak > peakHold) peakHold = peak;
      if (peak >= 0.999) clipped = true;
      const toDb = (linear) =>
        Math.round(Math.max(-96, 20 * Math.log10(Math.max(1e-5, linear))) * 10) / 10;
      return {
        peakDb: toDb(peak),
        peakHoldDb: toDb(peakHold),
        clipped,
      };
    },
    readSpectrum() {
      if (disposed || typeof context.createAnalyser !== 'function') {
        spectrumOut.bass = 0;
        spectrumOut.mid = 0;
        spectrumOut.treble = 0;
        spectrumOut.energy = 0;
        spectrumOut.active = false;
        return spectrumOut;
      }
      const now =
        typeof performance !== 'undefined' && typeof performance.now === 'function'
          ? performance.now()
          : Date.now();
      if (meterActive && now - lastSpectrumAt < 16) return spectrumOut;
      if (!analyser) {
        analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.72;
        meterData = new Float32Array(analyser.fftSize);
      }
      if (!freqData) {
        freqData = new Uint8Array(analyser.frequencyBinCount || 512);
      }
      if (!meterActive) {
        meterActive = true;
        connectRoute();
      }
      if (typeof analyser.getByteFrequencyData !== 'function') {
        spectrumOut.bass = 0;
        spectrumOut.mid = 0;
        spectrumOut.treble = 0;
        spectrumOut.energy = 0;
        spectrumOut.active = false;
        return spectrumOut;
      }
      lastSpectrumAt = now;
      analyser.getByteFrequencyData(freqData);
      const len = freqData.length;
      const bandAvg = (from, to) => {
        const hi = Math.min(len, to);
        if (hi <= from) return 0;
        let sum = 0;
        let peak = 0;
        for (let i = from; i < hi; i++) {
          const v = freqData[i] / 255;
          sum += v;
          if (v > peak) peak = v;
        }
        return Math.min(1, (sum / (hi - from)) * 0.65 + peak * 0.35);
      };
      const bass = bandAvg(1, 7);
      const mid = bandAvg(7, 38);
      const treble = bandAvg(38, 140);
      const energy = Math.min(1, bass * 0.56 + mid * 0.3 + treble * 0.14);
      spectrumOut.bass = bass;
      spectrumOut.mid = mid;
      spectrumOut.treble = treble;
      spectrumOut.energy = energy;
      spectrumOut.active = energy > 0.006;
      return spectrumOut;
    },
    resetPeakHold() {
      peakHold = 0;
      clipped = false;
    },
    releaseMeter() {
      if (!meterActive || disposed) return;
      meterActive = false;
      connectRoute();
    },
    dispose() {
      disposed = true;
      for (const node of [
        input,
        bassNode,
        midNode,
        trebleNode,
        djNode,
        warmDry,
        warmWet,
        warmShaper,
        warmSum,
        widthSplitter,
        widthMerger,
        wMidL,
        wMidR,
        wSideL,
        wSideR,
        wSideInv,
        dryGain,
        spacePre,
        spaceToneNode,
        wetGain,
        convolver,
        wetSum,
        echoDry,
        echoDelay,
        echoTone,
        echoFb,
        echoWet,
        echoSum,
        clipper,
        analyser,
      ]) {
        disconnectSafely(node);
      }
    },
  };
}
