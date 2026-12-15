import assert from 'node:assert/strict';
import test from 'node:test';
import Module from '../vendor/signalsmith/wasm-factory.mjs';
import { registerLivePitch } from '../src/audio/live-pitch-worklet.mjs';
import { encodeWav } from '../src/audio/local-export.mjs';
import { validPitchEngine } from '../src/audio/master-fx.mjs';
import {
  DEFAULT_PITCH_OPTIONS,
  PITCH_OPTIONS_STORAGE,
  createPitchOutput,
  normalizePitchOptions,
  pitchConfigFor,
  pitchScheduleFor,
  pitchScheduleKey,
  readPitchOptions,
  validPitchOptions,
} from '../src/audio/pitch-quality.mjs';
import { WaveformPitch } from '../src/audio/waveform-pitch.mjs';

const SAMPLE_RATE = 48000;

function estimateHz(samples, start, length, rate = SAMPLE_RATE) {
  let crossings = 0;
  for (let i = start + 1; i < start + length; i++) {
    if (samples[i - 1] <= 0 && samples[i] > 0) crossings++;
  }
  return (crossings * rate) / length;
}

function goertzelMag(samples, start, length, hz, rate = SAMPLE_RATE) {
  const omega = (2 * Math.PI * hz) / rate;
  const coeff = 2 * Math.cos(omega);
  let s1 = 0;
  let s2 = 0;
  for (let i = start; i < start + length; i++) {
    const s0 = samples[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2)) / length;
}

async function createLivePitchNode(config) {
  let Processor;
  const saved = {
    sampleRate: globalThis.sampleRate,
    AudioWorkletProcessor: globalThis.AudioWorkletProcessor,
    registerProcessor: globalThis.registerProcessor,
  };
  const messages = [];
  globalThis.sampleRate = SAMPLE_RATE;
  globalThis.AudioWorkletProcessor = class {
    constructor() {
      this.port = {
        onmessage: null,
        postMessage: (msg) => messages.push(msg),
      };
    }
  };
  globalThis.registerProcessor = (_name, cls) => {
    Processor = cls;
  };
  registerLivePitch(Module, WaveformPitch, 'test-pitch-options');
  const node = new Processor({ outputChannelCount: [2] });
  while (!messages.some((m) => m[0] === 'ready'))
    await new Promise((done) => setTimeout(done, 5));
  const call = (method, arg) =>
    node.port.onmessage({ data: [messages.length, method, arg] });
  call('configure', config);
  return {
    node,
    call,
    cleanup() {
      globalThis.sampleRate = saved.sampleRate;
      globalThis.AudioWorkletProcessor = saved.AudioWorkletProcessor;
      globalThis.registerProcessor = saved.registerProcessor;
    },
  };
}

test('pitch options validators, defaults, profiles, and schedule helpers', () => {
  assert.equal(validPitchEngine('punch-wide'), true);
  assert.equal(validPitchEngine('split'), true);
  assert.equal(validPitchEngine('invalid'), false);

  assert.deepEqual(normalizePitchOptions(null), DEFAULT_PITCH_OPTIONS);
  assert.deepEqual(
    normalizePitchOptions({
      quality: 'high',
      tonalityHz: 5500,
      preserveFormants: true,
      formantShift: 15,
      formantBaseHz: 165,
      peakMode: 'limiter',
      wavBitDepth: 24,
    }),
    {
      quality: 'high',
      tonalityHz: 5500,
      preserveFormants: true,
      formantShift: 12,
      formantBaseHz: 165,
      peakMode: 'limiter',
      wavBitDepth: 24,
    },
  );
  assert.equal(validPitchOptions({ quality: 'low', peakMode: 'soft-4x' }), true);
  assert.equal(validPitchOptions({ quality: 'high', unknownKey: 1 }), false);
  assert.equal(validPitchOptions({ quality: 'ultra' }), false);
  assert.equal(validPitchOptions({ tonalityHz: 9999 }), false);
  assert.equal(validPitchOptions({ formantShift: 20 }), false);
  assert.equal(validPitchOptions({ wavBitDepth: 32 }), false);

  const map = new Map([
    [
      PITCH_OPTIONS_STORAGE,
      JSON.stringify({ quality: 'fast', tonalityHz: 14000, peakMode: 'soft-4x' }),
    ],
  ]);
  const read = readPitchOptions({ getItem: (k) => map.get(k) ?? null });
  assert.equal(read.quality, 'fast');
  assert.equal(read.tonalityHz, 14000);
  assert.equal(read.peakMode, 'soft-4x');

  assert.equal(pitchConfigFor({ quality: 'low' }).preset, 'cheaper');
  assert.equal(pitchConfigFor({ quality: 'fast' }).blockMs, 52);
  assert.equal(pitchConfigFor({ quality: 'default' }).blockMs, 77);
  assert.equal(pitchConfigFor({ quality: 'high' }).blockMs, 112);
  assert.deepEqual(pitchConfigFor({ quality: 'low' }, { offline: true }), {
    blockMs: 120,
    intervalMs: 6,
    splitComputation: false,
  });

  const sched = pitchScheduleFor(-2, 'split', {
    tonalityHz: 5500,
    preserveFormants: true,
    formantShift: -3,
    formantBaseHz: 110,
  });
  assert.equal(sched.tonalityHz, 5500);
  assert.equal(sched.preserveFormants, true);
  assert.equal(sched.formantShift, -3);
  assert.equal(sched.formantBaseHz, 110);
  assert.notEqual(
    pitchScheduleKey(-2, 'split', { formantShift: 0 }),
    pitchScheduleKey(-2, 'split', { formantShift: -3 }),
  );
});

test('WaveformPitch supports wide downward (-12 st) and anti-aliased upward (+4 st) shifts', () => {
  const latency = Math.round(0.086 * SAMPLE_RATE);
  const length = SAMPLE_RATE * 2;

  // 1. -12 st (octave down) stays locked to half frequency with bounded read-head lag.
  const downIn = Float32Array.from({ length }, (_, i) =>
    0.5 * Math.sin((2 * Math.PI * 440 * i) / SAMPLE_RATE),
  );
  const downOut = new Float32Array(length);
  const downProc = new WaveformPitch(SAMPLE_RATE, latency);
  let maxDownLagMs = 0;
  for (let i = 0; i < length; i += 128) {
    const end = Math.min(length, i + 128);
    downProc.process(
      [downIn.subarray(i, end)],
      [downOut.subarray(i, end)],
      0.5,
    );
    if (i > SAMPLE_RATE / 2) {
      const lagMs =
        Math.abs(downProc.frame - latency - downProc.head) / (SAMPLE_RATE / 1000);
      if (lagMs > maxDownLagMs) maxDownLagMs = lagMs;
    }
  }
  const downHz = estimateHz(downOut, SAMPLE_RATE, SAMPLE_RATE / 2);
  assert.ok(Math.abs(downHz - 220) < 4, `Expected ~220 Hz, got ${downHz}`);
  assert.ok(maxDownLagMs < 45, `Lag ran away at -12 st: ${maxDownLagMs} ms`);

  // 2. +4 st upward shift produces exact 2^(4/12) frequency and never reads ahead of frame.
  const ratioUp = 2 ** (4 / 12);
  const upIn = Float32Array.from({ length }, (_, i) =>
    0.5 * Math.sin((2 * Math.PI * 440 * i) / SAMPLE_RATE),
  );
  const upOut = new Float32Array(length);
  const upProc = new WaveformPitch(SAMPLE_RATE, latency);
  let maxHeadOverrun = -Infinity;
  for (let i = 0; i < length; i += 128) {
    const end = Math.min(length, i + 128);
    upProc.process([upIn.subarray(i, end)], [upOut.subarray(i, end)], ratioUp);
    maxHeadOverrun = Math.max(maxHeadOverrun, upProc.head - (upProc.frame - 17));
  }
  const expectedUp = 440 * ratioUp;
  const upHz = estimateHz(upOut, SAMPLE_RATE, SAMPLE_RATE / 2);
  assert.ok(
    Math.abs(upHz - expectedUp) < 6,
    `Expected ~${expectedUp.toFixed(1)} Hz, got ${upHz.toFixed(1)} Hz`,
  );
  assert.ok(
    maxHeadOverrun <= 0,
    `Upward head overtook write pointer by ${maxHeadOverrun} frames`,
  );

  // 3. Anti-aliasing filter suppresses a 22 kHz input tone shifted up +4 st (which aliases near 20.28 kHz).
  const aliasIn = Float32Array.from({ length }, (_, i) =>
    0.8 * Math.sin((2 * Math.PI * 22000 * i) / SAMPLE_RATE),
  );
  const aliasOut = new Float32Array(length);
  const aliasProc = new WaveformPitch(SAMPLE_RATE, latency);
  for (let i = 0; i < length; i += 128) {
    const end = Math.min(length, i + 128);
    aliasProc.process(
      [aliasIn.subarray(i, end)],
      [aliasOut.subarray(i, end)],
      ratioUp,
    );
  }
  let rms = 0;
  for (let i = SAMPLE_RATE; i < length; i++) rms += aliasOut[i] * aliasOut[i];
  rms = Math.sqrt(rms / SAMPLE_RATE);
  assert.ok(rms < 0.08, `Aliasing energy too high at +4 st: rms=${rms}`);
});

test('LivePitch supports quality presets, formants, and split-bass 120 Hz crossover with real WASM', async (t) => {
  // 1. Quality presets configure cleanly with expected latency ordering: fast < default < high.
  const latencies = {};
  for (const quality of ['low', 'fast', 'default', 'high']) {
    const ctx = await createLivePitchNode(pitchConfigFor({ quality }));
    latencies[quality] = ctx.node.delay;
    ctx.cleanup();
  }
  assert.ok(
    latencies.fast < latencies.default && latencies.default < latencies.high,
    `Unexpected latency ordering: ${JSON.stringify(latencies)}`,
  );
  assert.ok(latencies.low > 0);

  // 2. Formant shift alters spectral envelope centroid while keeping fundamental pitch intact.
  const ctx = await createLivePitchNode(pitchConfigFor({ quality: 'default' }));
  t.after(ctx.cleanup);

  const runHarmonic = (formantShift, preserveFormants) => {
    ctx.call('configure', pitchConfigFor({ quality: 'default' }));
    ctx.call('schedule', {
      active: true,
      semitones: 0,
      engine: 'smooth',
      tonalityHz: 8000,
      preserveFormants,
      formantShift,
      formantBaseHz: 150,
    });
    const frames = SAMPLE_RATE;
    const outL = new Float32Array(frames);
    const outR = new Float32Array(frames);
    const inL = new Float32Array(128);
    // Harmonic pulse train shaped around a 700 Hz formant peak.
    for (let f = 0; f < frames; f += 128) {
      for (let i = 0; i < 128; i++) {
        const tSec = (f + i) / SAMPLE_RATE;
        let sample = 0;
        for (let h = 1; h <= 14; h++) {
          const hz = 150 * h;
          const env = Math.exp(-(((hz - 700) / 220) ** 2));
          sample += env * 0.25 * Math.sin(2 * Math.PI * hz * tSec);
        }
        inL[i] = sample;
      }
      ctx.node.process(
        [[inL, inL]],
        [[outL.subarray(f, f + 128), outR.subarray(f, f + 128)]],
      );
    }
    const lowBand = goertzelMag(outL, SAMPLE_RATE / 2, 8192, 600);
    const highBand = goertzelMag(outL, SAMPLE_RATE / 2, 8192, 1350);
    return { lowBand, highBand };
  };

  const neutral = runHarmonic(0, false);
  const shiftedUp = runHarmonic(10, false);
  assert.ok(
    shiftedUp.highBand / (shiftedUp.lowBand + 1e-6) >
      (neutral.highBand / (neutral.lowBand + 1e-6)) * 2,
    `Formant shift +10 st should shift energy upward: neutral=${JSON.stringify(neutral)}, up=${JSON.stringify(shiftedUp)}`,
  );

  // 3. Split-bass engine shifts both 80 Hz bass (time-domain) and 1200 Hz highs (spectral) by -3 st.
  ctx.call('configure', pitchConfigFor({ quality: 'default' }));
  ctx.call('schedule', {
    active: true,
    semitones: -3,
    engine: 'split',
    tonalityHz: 5500,
    preserveFormants: false,
    formantShift: 0,
    formantBaseHz: 0,
  });
  const total = SAMPLE_RATE * 2;
  const splitL = new Float32Array(total);
  const splitR = new Float32Array(total);
  const block = new Float32Array(128);
  for (let f = 0; f < total; f += 128) {
    for (let i = 0; i < 128; i++) {
      const tSec = (f + i) / SAMPLE_RATE;
      block[i] =
        0.35 * Math.sin(2 * Math.PI * 80 * tSec) +
        0.35 * Math.sin(2 * Math.PI * 1200 * tSec);
    }
    ctx.node.process(
      [[block, block]],
      [[splitL.subarray(f, f + 128), splitR.subarray(f, f + 128)]],
    );
  }
  const shiftFactor = 2 ** (-3 / 12);
  const bassMag = goertzelMag(splitL, SAMPLE_RATE, 16384, 80 * shiftFactor);
  const highMag = goertzelMag(splitL, SAMPLE_RATE, 16384, 1200 * shiftFactor);
  assert.ok(bassMag > 0.1, `Split bass shifted 80 Hz missing: ${bassMag}`);
  assert.ok(highMag > 0.1, `Split bass shifted 1200 Hz missing: ${highMag}`);
});

test('encodeWav supports 24-bit PCM and 16-bit TPDF dither without changing default 16-bit output', () => {
  const buf = {
    numberOfChannels: 2,
    length: 4,
    sampleRate: 48000,
    getChannelData: (ch) =>
      new Float32Array(ch === 0 ? [0, 0.5, -0.5, 1] : [-1, 0.25, -0.25, 0]),
  };
  const wav24 = encodeWav(buf, { bitDepth: 24 });
  const v24 = new DataView(wav24);
  assert.equal(v24.getUint16(32, true), 6);
  assert.equal(v24.getUint16(34, true), 24);
  assert.equal(v24.getUint32(40, true), 24);
  // Read sample 1 left (0.5 -> ~4194304 = 0x400000 at byte offset 44 + 6 = 50).
  const read24 = (off) => {
    const raw =
      v24.getUint8(off) | (v24.getUint8(off + 1) << 8) | (v24.getUint8(off + 2) << 16);
    return raw & 0x800000 ? raw | ~0xffffff : raw;
  };
  assert.equal(read24(44), 0);
  assert.equal(read24(47), -8388608);
  assert.ok(Math.abs(read24(50) - 4194304) <= 1, `got ${read24(50)}`);
  assert.equal(read24(62), 8388607);

  // 16-bit TPDF dither adds <= 1 LSB variation around silence without clipping.
  const quiet = {
    numberOfChannels: 1,
    length: 256,
    sampleRate: 48000,
    getChannelData: () => new Float32Array(256),
  };
  const dithered = new DataView(encodeWav(quiet, { bitDepth: 16, dither: true }));
  let nonZero = 0;
  let maxAbs = 0;
  for (let i = 0; i < 256; i++) {
    const s = dithered.getInt16(44 + i * 2, true);
    if (s !== 0) nonZero++;
    maxAbs = Math.max(maxAbs, Math.abs(s));
  }
  assert.ok(nonZero > 50 && maxAbs <= 1, `nonZero=${nonZero}, maxAbs=${maxAbs}`);
});

test('createPitchOutput switches cleanly across soft, soft-4x, limiter, and bypass', () => {
  class MockNode {
    constructor(kind) {
      this.kind = kind;
      this.connections = new Set();
      this.gain = { value: 1 };
      this.threshold = { value: 0 };
      this.knee = { value: 0 };
      this.ratio = { value: 1 };
      this.attack = { value: 0 };
      this.release = { value: 0 };
      if (kind === 'shaper') this.oversample = 'none';
    }
    connect(dest) {
      this.connections.add(dest);
      return dest;
    }
    disconnect(dest) {
      if (dest) this.connections.delete(dest);
      else this.connections.clear();
    }
  }
  const created = [];
  const ctx = {
    createGain: () => {
      const n = new MockNode('gain');
      created.push(n);
      return n;
    },
    createWaveShaper: () => {
      const n = new MockNode('shaper');
      created.push(n);
      return n;
    },
    createDynamicsCompressor: () => {
      const n = new MockNode('compressor');
      created.push(n);
      return n;
    },
  };
  const dest = new MockNode('destination');
  const out = createPitchOutput(ctx, dest, true, 'soft');
  const softNode = [...out.input.connections][0];
  assert.equal(out.input.gain.value, 0.25);
  assert.equal(softNode.oversample, 'none');
  assert.equal(softNode.connections.has(dest), true);

  out.setMode('soft-4x');
  const soft4xNode = [...out.input.connections][0];
  const soft4xTail = [...soft4xNode.connections][0];
  assert.equal(out.input.gain.value, 0.25);
  assert.equal(soft4xNode.oversample, '4x');
  assert.equal(softNode.connections.has(dest), false);
  assert.equal(soft4xTail.connections.has(dest), true);

  out.setMode('limiter');
  const compNode = [...out.input.connections][0];
  assert.equal(out.input.gain.value, 1);
  assert.equal(compNode.kind, 'compressor');
  assert.equal(soft4xTail.connections.has(dest), false);

  out.setEnabled(false);
  assert.equal(out.input.gain.value, 1);
  assert.deepEqual([...out.input.connections], [dest]);
  for (const node of created) {
    if (node !== out.input) assert.equal(node.connections.has(dest), false);
  }
});

test('WaveformPitch seeds anti-alias buffer on upward entry with no silence dropout or stale leak', () => {
  const latency = Math.round(0.086 * SAMPLE_RATE);
  const proc = new WaveformPitch(SAMPLE_RATE, latency);
  const ratioDown = 2 ** (-2 / 12);
  const ratioUp = 2 ** (2 / 12);
  const inL = new Float32Array(128);
  const inR = new Float32Array(128);
  const outL = new Float32Array(128);
  const outR = new Float32Array(128);

  // Warm 1 second at -2 st on a steady 440 Hz tone, then switch straight to +2 st.
  let frame = 0;
  for (let b = 0; b < 375; b++) {
    for (let i = 0; i < 128; i++, frame++) {
      const s = 0.5 * Math.sin((2 * Math.PI * 440 * frame) / SAMPLE_RATE);
      inL[i] = s;
      inR[i] = s;
    }
    proc.process([inL, inR], [outL, outR], ratioDown);
  }
  const afterSwitch = [];
  for (let b = 0; b < 32; b++) {
    for (let i = 0; i < 128; i++, frame++) {
      const s = 0.5 * Math.sin((2 * Math.PI * 440 * frame) / SAMPLE_RATE);
      inL[i] = s;
      inR[i] = s;
    }
    proc.process([inL, inR], [outL, outR], ratioUp);
    afterSwitch.push(...outL);
  }
  let rms = 0;
  for (let i = 0; i < 2048; i++) rms += afterSwitch[i] * afterSwitch[i];
  rms = Math.sqrt(rms / 2048);
  assert.ok(rms > 0.2, `Cold aaHistory dropout after -2 -> +2 st: rms=${rms}`);

  // Switch back to -2 st on silence for 0.5s, then re-enter +2 st on silence: no stale audio leak.
  inL.fill(0);
  inR.fill(0);
  for (let b = 0; b < 200; b++) proc.process([inL, inR], [outL, outR], ratioDown);
  let leakPeak = 0;
  for (let b = 0; b < 40; b++) {
    proc.process([inL, inR], [outL, outR], ratioUp);
    for (let i = 0; i < 128; i++)
      leakPeak = Math.max(leakPeak, Math.abs(outL[i]), Math.abs(outR[i]));
  }
  assert.ok(leakPeak < 1e-4, `Stale aaHistory leak on re-entry: peak=${leakPeak}`);
});

test('LivePitch switching from Punch into Split bass waits for WASM warmup without muting highs', async (t) => {
  const ctx = await createLivePitchNode(pitchConfigFor({ quality: 'default' }));
  t.after(ctx.cleanup);

  ctx.call('schedule', { active: true, semitones: -2, engine: 'punch' });
  const inL = new Float32Array(128);
  const outL = new Float32Array(128);
  const outR = new Float32Array(128);
  let frame = 0;
  // Let Punch run steady so WASM enters idle and sets warmup = delay.
  for (let b = 0; b < 375; b++) {
    for (let i = 0; i < 128; i++, frame++)
      inL[i] = 0.4 * Math.sin((2 * Math.PI * 1200 * frame) / SAMPLE_RATE);
    ctx.node.process([[inL, inL]], [[outL, outR]]);
  }
  assert.equal(ctx.node.wasmIdle, true);

  // Switch to Split bass: high-frequency tone must remain audible through the full warmup window.
  ctx.call('schedule', { active: true, semitones: -2, engine: 'split' });
  const transition = [];
  for (let b = 0; b < 80; b++) {
    for (let i = 0; i < 128; i++, frame++)
      inL[i] = 0.4 * Math.sin((2 * Math.PI * 1200 * frame) / SAMPLE_RATE);
    ctx.node.process([[inL, inL]], [[outL, outR]]);
    transition.push(...outL);
  }
  let minRms = Infinity;
  for (let start = 0; start + 960 <= transition.length; start += 240) {
    let sum = 0;
    for (let i = 0; i < 960; i++) sum += transition[start + i] ** 2;
    minRms = Math.min(minRms, Math.sqrt(sum / 960));
  }
  assert.ok(
    minRms > 0.15,
    `Highs dropped during Punch -> Split warmup: minRms=${minRms.toFixed(4)}`,
  );
});
