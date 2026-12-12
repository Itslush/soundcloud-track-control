import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { registerLivePitch } from '../src/audio/live-pitch-worklet.mjs';
import { encodeWav } from '../src/audio/local-export.mjs';
import {
  DEFAULT_FX,
  FX_STORAGE,
  PITCH_ENGINE_STORAGE,
  ROOM_PRESETS,
  buildImpulseBuffer,
  createMasterFx,
  isDefaultFx,
  normalizeFxSettings,
  readFxSettings,
  readPitchEngine,
  softClipCurve,
  validFxSettings,
  validPitchEngine,
  warmthCurve,
} from '../src/audio/master-fx.mjs';

function makeAudioContext(samples = [0.25, -0.5]) {
  const created = [];
  class MockNode {
    constructor(kind) {
      this.kind = kind;
      this.connections = new Set();
      this.gain = {
        value: 1,
        setValueAtTime(v) {
          this.value = v;
        },
      };
      this.frequency = {
        value: 0,
        setValueAtTime(v) {
          this.value = v;
        },
      };
      this.Q = {
        value: 1,
        setValueAtTime(v) {
          this.value = v;
        },
      };
      this.delayTime = {
        value: 0,
        setValueAtTime(v) {
          this.value = v;
        },
      };
      created.push(this);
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
  const context = {
    sampleRate: 48000,
    currentTime: 0,
    destination: new MockNode('destination'),
    created,
    createGain: () => new MockNode('gain'),
    createBiquadFilter: () => new MockNode('biquad'),
    createConvolver: () => new MockNode('convolver'),
    createWaveShaper: () => new MockNode('shaper'),
    createDelay: () => new MockNode('delay'),
    createChannelSplitter: () => new MockNode('splitter'),
    createChannelMerger: () => new MockNode('merger'),
    createBuffer: (channels, length, sampleRate) => {
      const data = Array.from(
        { length: channels },
        () => new Float32Array(length),
      );
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData: (ch) => data[ch],
      };
    },
    createAnalyser: () => {
      const node = new MockNode('analyser');
      node.fftSize = 1024;
      Object.defineProperty(node, 'frequencyBinCount', { get: () => node.fftSize / 2 });
      node.getFloatTimeDomainData = (out) => {
        out.fill(0);
        for (let i = 0; i < samples.length && i < out.length; i++)
          out[i] = samples[i];
      };
      node.getByteFrequencyData = (out) => {
        out.fill(0);
        const hz = context.sampleRate / node.fftSize;
        for (let i = 1; i < out.length; i++) {
          if (i * hz < 250) out[i] = 204;
          else if (i * hz < 2500) out[i] = 102;
          else if (i * hz < 10000) out[i] = 51;
        }
      };
      return node;
    },
  };
  return { context, samples };
}

test('pitch engine and fx validators handle valid, partial, JSON and corrupt storage values', () => {
  assert.equal(validPitchEngine('auto'), true);
  assert.equal(validPitchEngine('punch'), true);
  assert.equal(validPitchEngine('smooth'), true);
  assert.equal(validPitchEngine('tape'), false);

  const mem = new Map();
  const storage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null) };
  assert.equal(readPitchEngine(storage), 'auto');
  mem.set(PITCH_ENGINE_STORAGE, 'punch');
  assert.equal(readPitchEngine(storage), 'punch');
  mem.set(PITCH_ENGINE_STORAGE, JSON.stringify('smooth'));
  assert.equal(readPitchEngine(storage), 'smooth');
  mem.set(PITCH_ENGINE_STORAGE, 'invalid');
  assert.equal(readPitchEngine(storage), 'auto');

  assert.equal(isDefaultFx(DEFAULT_FX), true);
  assert.equal(validFxSettings(DEFAULT_FX), true);
  assert.equal(validFxSettings({ ...DEFAULT_FX, bassDb: 12 }), true);
  assert.equal(validFxSettings({ ...DEFAULT_FX, bassDb: 12.5 }), false);
  assert.equal(validFxSettings({ ...DEFAULT_FX, filter: -1.1 }), false);
  assert.equal(validFxSettings({ ...DEFAULT_FX, room: 'garage' }), false);
  assert.equal(validFxSettings({ ...DEFAULT_FX, width: 2.1 }), false);
  assert.equal(validFxSettings({ ...DEFAULT_FX, echo: 0.9 }), false);
  // Legacy 5-field FX payloads stay valid and normalize onto defaults.
  assert.equal(
    validFxSettings({
      bassDb: 4,
      filter: 0.25,
      space: 0.3,
      room: 'hall',
      softClip: true,
    }),
    true,
  );

  const normalized = normalizeFxSettings({
    bassDb: 20,
    filter: -2,
    space: 0.5,
    room: 'bad',
    softClip: 1,
  });
  assert.deepEqual(normalized, {
    ...DEFAULT_FX,
    bassDb: 12,
    filter: -1,
    space: 0.5,
    room: 'room',
    softClip: false,
  });

  mem.set(
    FX_STORAGE,
    JSON.stringify({
      bassDb: 4,
      filter: 0.25,
      space: 0.3,
      room: 'hall',
      softClip: true,
    }),
  );
  assert.deepEqual(readFxSettings(storage), {
    ...DEFAULT_FX,
    bassDb: 4,
    filter: 0.25,
    space: 0.3,
    room: 'hall',
    softClip: true,
  });
  mem.set(FX_STORAGE, '{broken');
  assert.deepEqual(readFxSettings(storage), { ...DEFAULT_FX });
});

test('warmthCurve saturates monotonically and caches curves by bucket', () => {
  const gentle = warmthCurve(0.2, 1025);
  const hot = warmthCurve(0.8, 1025);
  assert.equal(warmthCurve(0.8, 1025), hot);
  assert.ok(Math.abs(gentle[512]) < 0.05);
  assert.ok(hot[1024] <= 1.05 && hot[1024] > 0.9);
  assert.ok(hot[0] >= -1.05 && hot[0] < -0.9);
  // Higher drive pushes mid-level input closer to saturation than gentle drive.
  assert.ok(hot[768] > gentle[768]);
});

test('softClipCurve keeps unity slope within knee and saturates peaks smoothly', () => {
  const curve = softClipCurve(4097);
  const mid = 2048;
  assert.equal(curve[mid], 0);
  // 0.25 maps inside the linear region [-0.55, 0.55].
  const quarter = curve[mid + 512];
  assert.ok(Math.abs(quarter - 0.25) < 1e-6);
  assert.ok(curve[4096] > 0.85 && curve[4096] < 0.92);
  assert.ok(curve[0] < -0.85 && curve[0] > -0.92);
});

test('buildImpulseBuffer is deterministic across all 6 rooms and sampleRate', () => {
  const { context } = makeAudioContext();
  for (const room of Object.keys(ROOM_PRESETS)) {
    const first = buildImpulseBuffer(context, room);
    const second = buildImpulseBuffer(context, room);
    assert.equal(first, second, `cache hit for ${room}`);
    assert.equal(first.numberOfChannels, 2);
  }
  const hall = buildImpulseBuffer(context, 'hall');
  const cathedral = buildImpulseBuffer(context, 'cathedral');
  const cavern = buildImpulseBuffer(context, 'cavern');
  assert.ok(cavern.length > hall.length);
  assert.ok(cathedral.length > cavern.length);
});

test('createMasterFx lazily wires expanded EQ, warmth, width, pre-delayed space and dub echo', () => {
  const { context } = makeAudioContext([0.2, -0.25]);
  const fx = createMasterFx(context, context.destination, DEFAULT_FX);
  assert.deepEqual(
    context.created.map((n) => n.kind),
    ['destination', 'gain'],
  );
  fx.update({
    ...DEFAULT_FX,
    bassDb: 5,
    bassFreq: 68,
    midDb: -2,
    trebleDb: 3.5,
    filter: -0.3,
    filterQ: 2.4,
    warmth: 0.45,
    width: 1.4,
    space: 0.35,
    room: 'plate',
    spaceTone: 0.5,
    spacePreDelay: 25,
    echo: 0.3,
    echoMs: 320,
    echoFeedback: 0.5,
    softClip: true,
  });
  const kinds = context.created.map((n) => n.kind);
  assert.ok(kinds.includes('biquad'));
  assert.ok(kinds.includes('shaper'));
  assert.ok(kinds.includes('splitter'));
  assert.ok(kinds.includes('merger'));
  assert.ok(kinds.includes('convolver'));
  assert.ok(kinds.includes('delay'));
  fx.dispose();
  assert.equal(fx.input.connections.size, 0);
});

test('createMasterFx bypasses heavy nodes at defaults, wires active chain, and tracks peak hold + clip reset', () => {
  const { context, samples } = makeAudioContext([0.25, -0.5]);
  const fx = createMasterFx(context, context.destination, DEFAULT_FX);
  assert.deepEqual(
    context.created.map((n) => n.kind),
    ['destination', 'gain'],
  );
  assert.equal(fx.input.connections.has(context.destination), true);

  fx.update({
    bassDb: 6,
    filter: -0.5,
    space: 0.35,
    room: 'room',
    softClip: true,
  });
  const kinds = context.created.map((n) => n.kind);
  assert.ok(kinds.includes('biquad'));
  assert.ok(kinds.includes('convolver'));
  assert.ok(kinds.includes('shaper'));

  const p1 = fx.readPeak();
  assert.equal(p1.clipped, false);
  assert.ok(Math.abs(p1.peakHoldDb - 20 * Math.log10(0.5)) < 0.1);

  samples[0] = 1.05;
  const p2 = fx.readPeak();
  assert.equal(p2.clipped, true);

  samples[0] = 0.1;
  fx.resetPeakHold();
  const p3 = fx.readPeak();
  assert.equal(p3.clipped, false);
  assert.ok(Math.abs(p3.peakHoldDb - 20 * Math.log10(0.5)) < 0.1);

  fx.dispose();
  assert.equal(fx.input.connections.size, 0);
});

test('createMasterFx keeps live topology intact on continuous parameter drags and releases idle meter', () => {
  const { context } = makeAudioContext([0.2, -0.3]);
  let disconnects = 0;
  const origCreateGain = context.createGain;
  context.createGain = () => {
    const node = origCreateGain();
    const origDisconnect = node.disconnect.bind(node);
    node.disconnect = (...args) => {
      disconnects += 1;
      return origDisconnect(...args);
    };
    return node;
  };
  const fx = createMasterFx(context, context.destination, DEFAULT_FX);
  fx.update({
    bassDb: 3,
    filter: -0.25,
    space: 0.2,
    room: 'room',
    softClip: true,
  });
  const afterRoute = disconnects;
  // Dragging sliders within the same active topology should only update AudioParams.
  fx.update({
    bassDb: 6,
    filter: -0.6,
    space: 0.45,
    room: 'room',
    softClip: true,
  });
  fx.update({
    bassDb: 8.5,
    filter: 0.35,
    space: 0.15,
    room: 'hall',
    softClip: true,
  });
  assert.equal(disconnects, afterRoute);

  // Peak meter attaches lazily on readPeak() and detaches cleanly on releaseMeter().
  const peak1 = fx.readPeak();
  assert.ok(peak1.peakHoldDb > -20);
  const analyser = context.created.find((n) => n.kind === 'analyser');
  assert.ok(analyser);
  const meterFeed = context.created.find((n) => n.connections.has(analyser));
  assert.ok(meterFeed);
  fx.releaseMeter();
  assert.equal(meterFeed.connections.has(analyser), false);
  // Subsequent readPeak() transparently re-attaches the analyser.
  const peak2 = fx.readPeak();
  assert.ok(peak2.peakHoldDb > -20);
  assert.equal(meterFeed.connections.has(analyser), true);
  fx.dispose();
});

test('encodeWav produces valid RIFF/WAVE 16-bit PCM buffer', () => {
  const fakeBuffer = {
    numberOfChannels: 2,
    length: 2,
    sampleRate: 48000,
    getChannelData: (ch) => new Float32Array(ch === 0 ? [0, 1] : [-1, 0.5]),
  };
  const wav = encodeWav(fakeBuffer);
  const view = new DataView(wav);
  const tag = (off) =>
    String.fromCharCode(
      view.getUint8(off),
      view.getUint8(off + 1),
      view.getUint8(off + 2),
      view.getUint8(off + 3),
    );
  assert.equal(tag(0), 'RIFF');
  assert.equal(view.getUint32(4, true), 44);
  assert.equal(tag(8), 'WAVE');
  assert.equal(tag(12), 'fmt ');
  assert.equal(view.getUint32(24, true), 48000);
  assert.equal(tag(36), 'data');
  assert.equal(view.getUint32(40, true), 8);
  assert.equal(view.getInt16(44, true), 0);
  assert.equal(view.getInt16(46, true), -32768);
  assert.equal(view.getInt16(48, true), 32767);
  assert.equal(view.getInt16(50, true), 16384);
});

test('LivePitch worklet schedule honors auto, punch and smooth pitch engine modes', async () => {
  let Processor;
  class MockWaveform {
    reset() {}
    setRate() {}
    process() {}
  }
  const wasm = {
    HEAP8: new Int8Array(65536),
    _main() {},
    _configure() {},
    _reset() {},
    _inputLatency: () => 256,
    _outputLatency: () => 128,
    _setBuffers: () => 0,
    _setTransposeSemitones() {},
    _setFormantSemitones() {},
    _setFormantBase() {},
    _process() {},
  };
  const scope = {
    sampleRate: 48000,
    Float32Array,
    AudioWorkletProcessor: class {
      constructor() {
        this.port = { postMessage() {} };
      }
    },
    registerProcessor: (_, cls) => {
      Processor = cls;
    },
    Module: async () => wasm,
    WaveformPitch: MockWaveform,
  };
  vm.runInNewContext(
    `(${registerLivePitch})(Module, WaveformPitch, 'live-test')`,
    scope,
  );
  const processor = new Processor({ outputChannelCount: [2] });
  await new Promise((resolve) => setImmediate(resolve));
  processor.configure({ blockMs: 40, intervalMs: 10, splitComputation: true });

  processor.schedule({ active: true, semitones: -0.5, engine: 'auto' });
  assert.equal(processor.target, 0);
  processor.schedule({ active: true, semitones: -0.5, engine: 'punch' });
  assert.equal(processor.target, 1);
  processor.schedule({ active: true, semitones: -2, engine: 'smooth' });
  assert.equal(processor.target, 0);
  processor.schedule({ active: true, semitones: -2, engine: 'auto' });
  assert.equal(processor.target, 1);
  processor.schedule({ active: true, semitones: -5.5, engine: 'punch' });
  assert.equal(processor.target, 1);
  processor.schedule({ active: true, semitones: -5.5, engine: 'auto' });
  assert.equal(processor.target, 0);
});

test('LivePitch worklet skips waveform pitch DSP during steady-state smooth spectral playback', async () => {
  let Processor;
  let waveCalls = 0;
  class CountingWaveform {
    reset() {}
    setRate() {}
    process() {
      waveCalls += 1;
    }
  }
  const wasm = {
    HEAP8: new Int8Array(65536),
    _main() {},
    _configure() {},
    _reset() {},
    _inputLatency: () => 256,
    _outputLatency: () => 128,
    _setBuffers: () => 0,
    _setTransposeSemitones() {},
    _setFormantSemitones() {},
    _setFormantBase() {},
    _process() {},
  };
  const scope = {
    sampleRate: 48000,
    Float32Array,
    AudioWorkletProcessor: class {
      constructor() {
        this.port = { postMessage() {} };
      }
    },
    registerProcessor: (_, cls) => {
      Processor = cls;
    },
    Module: async () => wasm,
    WaveformPitch: CountingWaveform,
  };
  vm.runInNewContext(
    `(${registerLivePitch})(Module, WaveformPitch, 'live-fastpath')`,
    scope,
  );
  const processor = new Processor({ outputChannelCount: [2] });
  await new Promise((resolve) => setImmediate(resolve));
  processor.configure({ blockMs: 40, intervalMs: 10, splitComputation: true });

  const inL = new Float32Array(128).fill(0.25);
  const inR = new Float32Array(128).fill(-0.25);
  const outL = new Float32Array(128);
  const outR = new Float32Array(128);

  processor.schedule({ active: true, semitones: -2, engine: 'smooth' });
  processor.warmup = 0;
  processor.blend = 0;
  processor.process([[inL, inR]], [[outL, outR]]);
  assert.equal(waveCalls, 0);

  processor.schedule({ active: true, semitones: -2, engine: 'punch' });
  processor.process([[inL, inR]], [[outL, outR]]);
  assert.equal(waveCalls, 1);
});

test('createMasterFx.readSpectrum lazily taps analyser bands and releases cleanly', () => {
  const { context } = makeAudioContext();
  const fx = createMasterFx(context, context.destination, DEFAULT_FX);
  assert.equal(context.created.filter((n) => n.kind === 'analyser').length, 0);
  const spec = fx.readSpectrum();
  assert.equal(context.created.filter((n) => n.kind === 'analyser').length, 1);
  assert.equal(spec.active, true);
  assert.ok(spec.bass > 0.75 && spec.bass <= 0.85, `bass=${spec.bass}`);
  assert.ok(spec.mid > 0.35 && spec.mid <= 0.45, `mid=${spec.mid}`);
  assert.ok(spec.treble > 0.15 && spec.treble <= 0.25, `treble=${spec.treble}`);
  assert.ok(spec.energy > 0.5 && spec.energy < 0.7, `energy=${spec.energy}`);
  fx.releaseMeter();
  assert.equal(fx.input.connections.has(context.destination), true);
  fx.dispose();
});
