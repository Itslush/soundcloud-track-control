export function registerLivePitch(Module, Waveform, name) {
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

    configure({ blockMs, intervalMs, splitComputation }) {
      const wasm = this.wasm;
      wasm._configure(
        this.channels,
        Math.round((sampleRate * blockMs) / 1000),
        Math.round((sampleRate * intervalMs) / 1000),
        splitComputation,
      );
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
      this.active = false;
      this.blend = 0;
      this.warmup = 0;
      this.ratio = 1;
      this.semitones = 0;
      this.wasmIdle = false;
      this.fadeFrames = Math.round(sampleRate * 0.012);
      this.invFade = 1 / this.fadeFrames;
    }

    schedule({ active, semitones = 0, engine = 'auto' }) {
      // Larger intervals and upward shifts retain the spectral engine's anti-aliasing.
      this.semitones = semitones;
      this.engine = engine;
      const usePunch =
        engine === 'smooth'
          ? false
          : engine === 'punch'
            ? semitones <= -0.25 && semitones >= -6
            : semitones <= -1 && semitones >= -4;
      this.target = active && usePunch ? 1 : 0;
      if (this.target || (active && this.blend > 0))
        this.ratio = 2 ** (Math.min(0, semitones) / 12);
      this.wasm._setTransposeSemitones(semitones, 8000 / sampleRate);
      if (!this.active) this.blend = this.target;
      this.active = active;
    }

    process(inputs, outputs) {
      const out = outputs[0];
      if (!this.active || !out?.length) return true;
      const input = inputs[0],
        count = out[0].length;
      const needWave = this.target || this.blend > 0;
      if (needWave || this.engine !== 'smooth') {
        this.wave.process(input, out, needWave ? this.ratio : 0);
      }
      if (this.target && this.blend === 1) {
        this.wasmIdle = true;
        this.warmup = this.delay;
        return true;
      }
      if (this.wasmIdle) {
        this.wasm._reset();
        this.wasm._setTransposeSemitones(this.semitones, 8000 / sampleRate);
        this.wasmIdle = false;
      }
      const channels = this.channels;
      const buffers = this.buffers;
      for (let c = 0; c < channels; c++) {
        const source = input[c] ?? input[0];
        if (source) buffers[c].set(source);
        else buffers[c].fill(0, 0, count);
      }
      this.wasm._process(count, count);
      if (!this.target && this.blend === 0 && this.warmup === 0) {
        for (let c = 0; c < channels; c++) {
          out[c].set(buffers[c + channels].subarray(0, count));
        }
        return true;
      }
      const invFade = this.invFade;
      const halfPi = Math.PI * 0.5;
      for (let i = 0; i < count; ++i) {
        if (this.warmup > 0) this.warmup--;
        else if (this.target)
          this.blend = Math.min(1, this.blend + invFade);
        else this.blend = Math.max(0, this.blend - invFade);
        const blend = this.blend;
        const waveGain =
          blend === 0 ? 0 : blend === 1 ? 1 : Math.sin(blend * halfPi);
        const spectralGain =
          blend === 0 ? 1 : blend === 1 ? 0 : Math.cos(blend * halfPi);
        for (let c = 0; c < channels; c++) {
          out[c][i] =
            spectralGain * buffers[c + channels][i] + waveGain * out[c][i];
        }
      }
      return true;
    }
  }
  registerProcessor(name, LivePitch);
}
