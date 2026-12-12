export function createSpectrumTap(context, initialTarget) {
  let target = initialTarget;
  let analyser = null;
  let timeData = null;
  let bins = new Uint8Array(0);
  let meterActive = false;
  let spectrumActive = false;
  let connected = false;
  let disposed = false;
  let lastRead = -Infinity;
  const out = {
    bass: 0,
    mid: 0,
    treble: 0,
    energy: 0,
    active: false,
    bins,
    binHz: 0,
  };

  function sync() {
    const needed = !disposed && (meterActive || spectrumActive);
    if (needed && !analyser && typeof context.createAnalyser === 'function') {
      analyser = context.createAnalyser();
      analyser.fftSize = 4096;
      analyser.minDecibels = -90;
      analyser.maxDecibels = -20;
      analyser.smoothingTimeConstant = 0.65;
      timeData = new Float32Array(analyser.fftSize);
      bins = new Uint8Array(analyser.frequencyBinCount);
      out.bins = bins;
      out.binHz = (context.sampleRate || 48000) / analyser.fftSize;
    }
    if (needed && analyser && !connected) {
      target.connect(analyser);
      connected = true;
    } else if (!needed && connected) {
      try {
        target.disconnect(analyser);
      } catch {}
      connected = false;
    }
  }
  function band(from, to) {
    const start = Math.max(1, Math.ceil(from / out.binHz));
    const end = Math.min(
      bins.length,
      Math.max(start + 1, Math.ceil(to / out.binHz)),
    );
    if (start >= end) return 0;
    let sum = 0,
      peak = 0;
    for (let i = start; i < end; i++) {
      const value = bins[i] / 255;
      sum += value;
      if (value > peak) peak = value;
    }
    return (sum / (end - start)) * 0.65 + peak * 0.35;
  }
  function clear() {
    bins.fill(0);
    out.bass = out.mid = out.treble = out.energy = 0;
    out.active = false;
    lastRead = -Infinity;
    return out;
  }
  return {
    retarget(next) {
      if (disposed) return;
      if (target === next) {
        sync();
        return;
      }
      if (connected) {
        try {
          target.disconnect(analyser);
        } catch {}
        connected = false;
      }
      target = next;
      sync();
    },
    invalidate() {
      connected = false;
    },
    readPeak() {
      if (disposed) return 0;
      meterActive = true;
      sync();
      if (!analyser?.getFloatTimeDomainData) return 0;
      analyser.getFloatTimeDomainData(timeData);
      let peak = 0;
      for (let i = 0; i < timeData.length; i++)
        peak = Math.max(peak, Math.abs(timeData[i]));
      return peak;
    },
    readSpectrum() {
      if (
        disposed ||
        context.state === 'closed' ||
        context.state === 'suspended'
      )
        return clear();
      spectrumActive = true;
      sync();
      if (!analyser?.getByteFrequencyData) return clear();
      const now =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - lastRead < 16) return out;
      lastRead = now;
      analyser.getByteFrequencyData(bins);
      out.bass = band(35, 250);
      out.mid = band(250, 2500);
      out.treble = band(2500, 10000);
      out.energy = Math.min(
        1,
        out.bass * 0.56 + out.mid * 0.3 + out.treble * 0.14,
      );
      out.active = out.energy > 0.006;
      return out;
    },
    releaseMeter() {
      if (meterActive) {
        meterActive = false;
        sync();
      }
    },
    releaseSpectrum() {
      if (spectrumActive) {
        spectrumActive = false;
        clear();
        sync();
      }
    },
    dispose() {
      meterActive = spectrumActive = false;
      disposed = true;
      clear();
      sync();
    },
  };
}
