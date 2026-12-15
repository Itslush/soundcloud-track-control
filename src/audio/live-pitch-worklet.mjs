export function registerLivePitch(Module, Waveform, name) {
  function createLR4(fc, sr) {
    const w0 = (2 * Math.PI * fc) / sr;
    const cos = Math.cos(w0);
    const alpha = Math.sin(w0) / Math.SQRT2;
    const a0 = 1 + alpha;
    const lp = [(1 - cos) / 2 / a0, (1 - cos) / a0, (1 - cos) / 2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
    const hp = [(1 + cos) / 2 / a0, -(1 + cos) / a0, (1 + cos) / 2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
    const lowSt = new Float64Array(8);
    const highSt = new Float64Array(8);
    const run = (c, st, off, x) => {
      const y1 = c[0] * x + st[off];
      st[off] = c[1] * x - c[3] * y1 + st[off + 1];
      st[off + 1] = c[2] * x - c[4] * y1;
      const y2 = c[0] * y1 + st[off + 2];
      st[off + 2] = c[1] * y1 - c[3] * y2 + st[off + 3];
      st[off + 3] = c[2] * y1 - c[4] * y2;
      return y2;
    };
    return {
      reset() {
        lowSt.fill(0);
        highSt.fill(0);
      },
      low: (ch, x) => run(lp, lowSt, ch * 4, x),
      high: (ch, x) => run(hp, highSt, ch * 4, x),
    };
  }

  class LivePitch extends AudioWorkletProcessor {
    constructor(options) {
      super();
      this.channels = options.outputChannelCount[0];
      Module()
        .then((wasm) => {
          this.wasm = wasm;
          wasm._main();
          this.port.onmessage = ({ data: [id, method, arg] }) => {
            try {
              let value;
              if (method === 'configure') this.configure(arg);
              if (method === 'latency') value = this.delay / sampleRate;
              if (method === 'schedule') this.schedule(arg);
              this.port.postMessage([id, value]);
            } catch (error) {
              this.port.postMessage([id, null, error.message]);
            }
          };
          this.port.postMessage(['ready']);
        })
        .catch((error) =>
          this.port.postMessage(['ready', null, error.message]),
        );
    }

    applyWasmParams() {
      const limit =
        Math.max(2000, Math.min(sampleRate * 0.48, this.tonalityHz)) /
        sampleRate;
      this.wasm._setTransposeSemitones(this.semitones, limit);
      this.wasm._setFormantSemitones?.(this.formantShift, this.preserveFormants);
      this.wasm._setFormantBase?.(
        this.formantBaseHz > 0 ? this.formantBaseHz / sampleRate : 0,
      );
    }

    configure({
      blockMs = 77,
      intervalMs = 9,
      splitComputation = true,
      preset,
    } = {}) {
      const wasm = this.wasm;
      if (preset === 'cheaper' && typeof wasm._presetCheaper === 'function') {
        wasm._presetCheaper(this.channels, sampleRate);
      } else {
        wasm._configure(
          this.channels,
          Math.round((sampleRate * blockMs) / 1000),
          Math.round((sampleRate * intervalMs) / 1000),
          splitComputation,
        );
      }
      wasm._reset();
      this.delay = wasm._inputLatency() + wasm._outputLatency();
      const pointer = wasm._setBuffers(this.channels, this.delay);
      const memory = wasm.HEAP8.buffer;
      this.buffers = Array.from(
        { length: this.channels * 2 },
        (_, c) =>
          new Float32Array(memory, pointer + c * this.delay * 4, this.delay),
      );
      this.wave = new Waveform(sampleRate, this.delay);
      this.lr4 = createLR4(120, sampleRate);
      this.waveScratch = Array.from(
        { length: this.channels },
        () => new Float32Array(128),
      );
      this.active = false;
      this.blend = 0;
      this.splitMode = false;
      this.splitBlend = 0;
      this.warmup = 0;
      this.ratio = 1;
      this.semitones = 0;
      this.tonalityHz = 8000;
      this.preserveFormants = false;
      this.formantShift = 0;
      this.formantBaseHz = 0;
      this.wasmIdle = false;
      this.fadeFrames = Math.round(sampleRate * 0.012);
      this.invFade = 1 / this.fadeFrames;
      this.applyWasmParams();
    }

    schedule({
      active,
      semitones = 0,
      engine = 'auto',
      tonalityHz = 8000,
      preserveFormants = false,
      formantShift = 0,
      formantBaseHz = 0,
    }) {
      // Larger intervals and upward shifts retain the spectral engine unless wide/split is chosen.
      this.semitones = semitones;
      this.engine = engine;
      this.tonalityHz = Number.isFinite(tonalityHz) ? tonalityHz : 8000;
      this.preserveFormants = Boolean(preserveFormants);
      this.formantShift = Number.isFinite(formantShift) ? formantShift : 0;
      this.formantBaseHz = Number.isFinite(formantBaseHz) ? formantBaseHz : 0;
      const hasFormants =
        this.preserveFormants || Math.abs(this.formantShift) > 1e-4;
      const inWideWave =
        (semitones <= -0.25 && semitones >= -12) ||
        (semitones >= 0.25 && semitones <= 4);
      const useSplit = Boolean(active && engine === 'split' && inWideWave);
      const usePunch =
        !hasFormants &&
        (engine === 'smooth' || engine === 'split'
          ? false
          : engine === 'punch-wide'
            ? inWideWave
            : engine === 'punch'
              ? semitones <= -0.25 && semitones >= -6
              : semitones <= -1 && semitones >= -4);
      this.splitMode = useSplit;
      this.target = active && !useSplit && usePunch ? 1 : 0;
      if (
        this.splitMode ||
        this.target ||
        (active && (this.blend > 0 || this.splitBlend > 0))
      ) {
        const clamped =
          engine === 'punch-wide' || engine === 'split'
            ? Math.max(-12, Math.min(4, semitones))
            : Math.min(0, semitones);
        this.ratio = 2 ** (clamped / 12);
      }
      this.applyWasmParams();
      if (!this.active) {
        this.blend = this.target;
        this.splitBlend = this.splitMode ? 1 : 0;
        this.lr4?.reset();
      }
      this.active = active;
    }

    process(inputs, outputs) {
      const out = outputs[0];
      if (!this.active || !out?.length) return true;
      const input = inputs[0],
        count = out[0].length;
      const channels = this.channels;
      const splitActive = this.splitMode || this.splitBlend > 0;
      const needWave = this.target || this.blend > 0 || splitActive;
      let waveBuf = out;
      if (needWave || this.engine !== 'smooth') {
        if (splitActive) {
          if (this.waveScratch[0].length !== count) {
            this.waveScratch = Array.from(
              { length: channels },
              () => new Float32Array(count),
            );
          }
          waveBuf = this.waveScratch;
        }
        this.wave.process(input, waveBuf, needWave ? this.ratio : 0);
      }
      if (this.target && this.blend === 1 && !splitActive) {
        this.wasmIdle = true;
        this.warmup = this.delay;
        return true;
      }
      if (this.wasmIdle) {
        this.wasm._reset();
        this.applyWasmParams();
        this.wasmIdle = false;
      }
      const buffers = this.buffers;
      for (let c = 0; c < channels; c++) {
        const source = input[c] ?? input[0];
        if (source) buffers[c].set(source);
        else buffers[c].fill(0, 0, count);
      }
      this.wasm._process(count, count);
      if (
        !this.target &&
        this.blend === 0 &&
        this.warmup === 0 &&
        !splitActive
      ) {
        for (let c = 0; c < channels; c++) {
          out[c].set(buffers[c + channels].subarray(0, count));
        }
        return true;
      }
      const invFade = this.invFade;
      const halfPi = Math.PI * 0.5;
      const lr4 = this.lr4;
      for (let i = 0; i < count; ++i) {
        if (this.warmup > 0) {
          this.warmup--;
        } else {
          if (this.target)
            this.blend = Math.min(1, this.blend + invFade);
          else this.blend = Math.max(0, this.blend - invFade);
          if (this.splitMode) {
            if (this.splitBlend === 0) lr4.reset();
            this.splitBlend = Math.min(1, this.splitBlend + invFade);
          } else if (this.splitBlend > 0) {
            this.splitBlend = Math.max(0, this.splitBlend - invFade);
          }
        }
        const blend = this.blend;
        const sb = this.splitBlend;
        const waveGain =
          blend === 0 ? 0 : blend === 1 ? 1 : Math.sin(blend * halfPi);
        const spectralGain =
          blend === 0 ? 1 : blend === 1 ? 0 : Math.cos(blend * halfPi);
        for (let c = 0; c < channels; c++) {
          const spec = buffers[c + channels][i];
          const wave = waveBuf[c][i];
          if (sb > 0) {
            const splitSample = lr4.low(c, wave) + lr4.high(c, spec);
            if (sb === 1) {
              out[c][i] = splitSample;
            } else {
              const full = spectralGain * spec + waveGain * wave;
              out[c][i] = full * (1 - sb) + splitSample * sb;
            }
          } else {
            out[c][i] = spectralGain * spec + waveGain * wave;
          }
        }
      }
      return true;
    }
  }
  registerProcessor(name, LivePitch);
}
