export class WaveformPitch {
  static interpolationTable() {
    const taps = 32,
      phases = 256;
    const table = new Float32Array((phases + 1) * taps);
    for (let phase = 0; phase <= phases; phase++) {
      const start = phase * taps;
      let sum = 0;
      for (let tap = 0; tap < taps; tap++) {
        const angle = Math.PI * (tap - 15 - phase / phases);
        const window =
          0.42 + 0.5 * Math.cos(angle / 16) + 0.08 * Math.cos(angle / 8);
        const value = (angle === 0 ? 1 : Math.sin(angle) / angle) * window;
        table[start + tap] = value;
        sum += value;
      }
      for (let tap = 0; tap < taps; tap++) table[start + tap] /= sum;
    }
    return table;
  }

  constructor(rate, latency) {
    this.kernel = this.constructor.kernel ??=
      this.constructor.interpolationTable();
    this.latency = latency;
    this.minHop = Math.round(rate * 0.042);
    this.overlap = Math.round(rate * 0.022);
    this.deferStep = Math.round(rate * 0.004);
    this.triggerLag = Math.round(rate * 0.009);
    this.maxDeferLag = Math.round(rate * 0.016);
    this.minJump = Math.round(rate * 0.004);
    this.maxJump = Math.round(rate * 0.025);
    this.maxLead = Math.round(rate * 0.015);
    this.stride = Math.max(1, Math.round(rate / 6000));
    // Stagger the correlation samples so a steady harmonic cannot fall between them.
    const step = this.stride * 2;
    this.offsets = Uint32Array.from(
      { length: Math.ceil(this.overlap / step) },
      (_, k) => k * step + (k % step),
    );
    const length =
      2 **
      Math.ceil(
        Math.log2(latency + this.minHop + this.overlap + this.maxJump + 512),
      );
    this.mask = length - 1;
    this.history = [new Float32Array(length), new Float32Array(length)];
    this.attacks = new Uint8Array(length);
    this.transients = new Uint8Array(length);
    this.fast = 0;
    this.slow = 0;
    this.lastLeft = 0;
    this.lastRight = 0;
    this.lowLeft = 0;
    this.lowRight = 0;
    this.bandLeft = 0;
    this.bandRight = 0;
    this.prevLeft = 0;
    this.prevRight = 0;
    this.hpFast = 0;
    this.hpSlow = 0;
    this.lowRate = 1 - Math.exp((-2 * Math.PI * 180) / rate);
    this.nextAttack = 0;
    this.fastRate = 1 - Math.exp(-1 / (rate * 0.002));
    this.slowRate = 1 - Math.exp(-1 / (rate * 0.05));
    this.attackGap = Math.round(rate * 0.06);
    this.fade = Float32Array.from(
      { length: this.overlap },
      (_, i) => 0.5 - 0.5 * Math.cos((Math.PI * i) / (this.overlap - 1)),
    );
    this.fadeLength = this.overlap;
    this.frame = 0;
    this.phase = this.minHop;
    this.head = -latency;
    this.previous = this.head;
  }

  // Compare both channels at the same lag so stereo phase survives each splice.
  score(start, reference, limit) {
    const left = this.history[0];
    const right = this.history[1];
    const offsets = this.offsets;
    const mask = this.mask;
    let dot = 0;
    let power = 0;
    for (let k = 0; k < limit; ++k) {
      const i = offsets[k];
      const a = (reference + i) & mask;
      const b = (start + i) & mask;
      const l = left[b];
      const r = right[b];
      dot += left[a] * l + right[a] * r;
      power += l * l + r * r;
    }
    return dot / Math.sqrt(power + 1e-18);
  }

  align(target, ratio) {
    const reference = Math.round(this.head);
    const span = Math.round(this.overlap * ratio);
    // Search strictly ahead of the current head to avoid lag-0 self-match stalls.
    const low = reference + this.minJump;
    const high = Math.min(reference + this.maxJump, target + this.maxLead);
    if (low >= high) return target + (this.head - reference);
    const offsets = this.offsets;
    let limit = offsets.length;
    while (limit > 0 && offsets[limit - 1] >= span) limit--;
    const bias = (0.15 * this.score(reference, reference, limit)) / (high - low);
    let best = Math.min(high, Math.max(low, target)),
      bestScore =
        this.score(best, reference, limit) - bias * Math.abs(best - target);
    const stride = this.stride;
    for (let c = low; c <= high; c += stride) {
      const next = this.score(c, reference, limit) - bias * Math.abs(c - target);
      if (next > bestScore) {
        best = c;
        bestScore = next;
      }
    }
    const coarse = best;
    const fineLow = Math.max(low, coarse - stride + 1);
    const fineHigh = Math.min(high, coarse + stride - 1);
    for (let c = fineLow; c <= fineHigh; ++c) {
      const next = this.score(c, reference, limit) - bias * Math.abs(c - target);
      if (next > bestScore) {
        best = c;
        bestScore = next;
      }
    }
    return best + (this.head - reference);
  }

  hasTransient(start, end) {
    const begin = Math.floor(start),
      finish = Math.ceil(end);
    for (let p = begin; p <= finish; p += this.stride) {
      if (p >= 0 && this.transients[p & this.mask]) return true;
    }
    return false;
  }

  sample(channel, position) {
    const frame = Math.floor(position);
    const row = Math.round((position - frame) * 256) * 32;
    const samples = this.history[channel];
    const kernel = this.kernel;
    const mask = this.mask;
    const base = (frame - 15) & mask;
    let value = 0;
    if (base <= mask - 31) {
      for (let tap = 0; tap < 32; tap += 4) {
        value +=
          kernel[row + tap] * samples[base + tap] +
          kernel[row + tap + 1] * samples[base + tap + 1] +
          kernel[row + tap + 2] * samples[base + tap + 2] +
          kernel[row + tap + 3] * samples[base + tap + 3];
      }
    } else {
      for (let tap = 0; tap < 32; tap++)
        value += kernel[row + tap] * samples[(frame - 15 + tap) & mask];
    }
    return value;
  }

  process(input, output, ratio) {
    const out0 = output[0];
    const out1 = output[1];
    const n = out0.length;
    const left = input?.[0];
    const right = input?.[1] ?? left;
    const hist0 = this.history[0];
    const hist1 = this.history[1];
    const attacks = this.attacks;
    const transients = this.transients;
    const kernel = this.kernel;
    const fadeTable = this.fade;
    const mask = this.mask;
    const maskLimit = mask - 31;
    const lowRate = this.lowRate;
    const fastRate = this.fastRate;
    const slowRate = this.slowRate;
    const attackGap = this.attackGap;
    const overlap = this.overlap;
    const latency = this.latency;
    const minHop = this.minHop;
    const deferStep = this.deferStep;
    const triggerLag = this.triggerLag;
    const maxDeferLag = this.maxDeferLag;
    const stereo = output.length > 1;
    let frame = this.frame;
    let lowLeft = this.lowLeft;
    let lowRight = this.lowRight;
    let bandLeft = this.bandLeft;
    let bandRight = this.bandRight;
    let lastLeft = this.lastLeft;
    let lastRight = this.lastRight;
    let fast = this.fast;
    let slow = this.slow;
    let nextAttack = this.nextAttack;
    let prevLeft = this.prevLeft;
    let prevRight = this.prevRight;
    let hpFast = this.hpFast;
    let hpSlow = this.hpSlow;
    for (let i = 0; i < n; ++i) {
      const index = frame & mask;
      const currentLeft = left ? left[i] : 0;
      const currentRight = right ? right[i] : 0;
      hist0[index] = currentLeft;
      hist1[index] = currentRight;
      lowLeft += lowRate * (currentLeft - lowLeft);
      lowRight += lowRate * (currentRight - lowRight);
      bandLeft += lowRate * (lowLeft - bandLeft);
      bandRight += lowRate * (lowRight - bandRight);
      const bdl = bandLeft - lastLeft;
      const bdr = bandRight - lastRight;
      const power = (bdl * bdl + bdr * bdr) * 0.5;
      lastLeft = bandLeft;
      lastRight = bandRight;
      fast += fastRate * (power - fast);
      slow += slowRate * (power - slow);
      const attack = frame >= nextAttack && fast > 0.0000001 && fast > 5 * slow;
      attacks[index] = attack ? 1 : 0;
      if (attack) nextAttack = frame + attackGap;
      const dl = currentLeft - prevLeft;
      const dr = currentRight - prevRight;
      prevLeft = currentLeft;
      prevRight = currentRight;
      const hpPower = (dl * dl + dr * dr) * 0.5;
      hpFast += fastRate * (hpPower - hpFast);
      hpSlow += slowRate * (hpPower - hpSlow);
      transients[index] = hpFast > 0.0000001 && hpFast > 9 * hpSlow ? 1 : 0;
      if (ratio) {
        const target = frame - latency;
        const attackPos = target + overlap;
        if (attackPos >= 0 && attacks[attackPos & mask]) {
          // Finish the splice at the detected attack's original time without flamming.
          const desired = target + (1 - ratio) * overlap;
          if (Math.abs(desired - this.head) >= 1) {
            this.previous = this.head;
            if (this.head > desired) {
              const safe = Math.floor((attackPos - this.head) / ratio);
              this.fadeLength = Math.max(2, Math.min(overlap, safe));
            } else {
              this.fadeLength = overlap;
            }
            this.head = desired;
            this.phase = 0;
          }
        } else if (this.phase >= minHop) {
          const lag = target - this.head;
          if (lag >= triggerLag) {
            const lookahead = Math.min(overlap, Math.max(0, latency - overlap));
            let upcoming = false;
            for (let offset = 1; offset < lookahead; ++offset) {
              if (attackPos + offset >= 0 && attacks[(attackPos + offset) & mask]) {
                upcoming = true;
                break;
              }
            }
            if (upcoming) {
              // Defer regular hop splice so the upcoming attack starts a clean crossfade.
              this.phase = minHop - deferStep;
            } else {
              const candidate = this.align(target, ratio);
              const span = overlap * ratio;
              if (
                lag < maxDeferLag &&
                this.hasTransient(
                  this.head + 0.32 * span,
                  candidate + 0.68 * span,
                )
              ) {
                this.phase = minHop - deferStep;
              } else {
                this.previous = this.head;
                this.fadeLength = overlap;
                this.head = candidate;
                this.phase = 0;
              }
            }
          }
        }
        const fade =
          this.phase < this.fadeLength
            ? this.fadeLength === overlap
              ? fadeTable[this.phase]
              : fadeTable[
                  Math.round(
                    (this.phase * (overlap - 1)) / (this.fadeLength - 1),
                  )
                ]
            : -1;
        // Fused stereo 32-tap sinc interpolation (branch-free inner loops).
        const hPos = this.head;
        const hFrame = hPos >= 0 ? hPos | 0 : Math.floor(hPos);
        const hRow = (((hPos - hFrame) * 256 + 0.5) | 0) << 5;
        const hBase = (hFrame - 15) & mask;
        let nextL = 0;
        let nextR = 0;
        if (stereo) {
          if (hBase <= maskLimit) {
            for (let tap = 0; tap < 32; tap += 4) {
              const r = hRow + tap;
              const b = hBase + tap;
              const k0 = kernel[r];
              const k1 = kernel[r + 1];
              const k2 = kernel[r + 2];
              const k3 = kernel[r + 3];
              nextL += k0 * hist0[b] + k1 * hist0[b + 1] + k2 * hist0[b + 2] + k3 * hist0[b + 3];
              nextR += k0 * hist1[b] + k1 * hist1[b + 1] + k2 * hist1[b + 2] + k3 * hist1[b + 3];
            }
          } else {
            for (let tap = 0; tap < 32; tap++) {
              const k = kernel[hRow + tap];
              const idx = (hFrame - 15 + tap) & mask;
              nextL += k * hist0[idx];
              nextR += k * hist1[idx];
            }
          }
          if (fade < 0) {
            out0[i] = nextL;
            out1[i] = nextR;
          } else {
            const pPos = this.previous;
            const pFrame = pPos >= 0 ? pPos | 0 : Math.floor(pPos);
            const pRow = (((pPos - pFrame) * 256 + 0.5) | 0) << 5;
            const pBase = (pFrame - 15) & mask;
            let prevL = 0;
            let prevR = 0;
            if (pBase <= maskLimit) {
              for (let tap = 0; tap < 32; tap += 4) {
                const r = pRow + tap;
                const b = pBase + tap;
                const k0 = kernel[r];
                const k1 = kernel[r + 1];
                const k2 = kernel[r + 2];
                const k3 = kernel[r + 3];
                prevL += k0 * hist0[b] + k1 * hist0[b + 1] + k2 * hist0[b + 2] + k3 * hist0[b + 3];
                prevR += k0 * hist1[b] + k1 * hist1[b + 1] + k2 * hist1[b + 2] + k3 * hist1[b + 3];
              }
            } else {
              for (let tap = 0; tap < 32; tap++) {
                const k = kernel[pRow + tap];
                const idx = (pFrame - 15 + tap) & mask;
                prevL += k * hist0[idx];
                prevR += k * hist1[idx];
              }
            }
            const invFade = 1 - fade;
            out0[i] = nextL * fade + prevL * invFade;
            out1[i] = nextR * fade + prevR * invFade;
          }
        } else {
          if (hBase <= maskLimit) {
            for (let tap = 0; tap < 32; tap += 4) {
              const r = hRow + tap;
              const b = hBase + tap;
              nextL +=
                kernel[r] * hist0[b] +
                kernel[r + 1] * hist0[b + 1] +
                kernel[r + 2] * hist0[b + 2] +
                kernel[r + 3] * hist0[b + 3];
            }
          } else {
            for (let tap = 0; tap < 32; tap++)
              nextL += kernel[hRow + tap] * hist0[(hFrame - 15 + tap) & mask];
          }
          out0[i] =
            fade < 0
              ? nextL
              : nextL * fade + this.sample(0, this.previous) * (1 - fade);
        }
        this.head += ratio;
        this.previous += ratio;
        if (this.phase < minHop) this.phase++;
      } else {
        this.head = frame + 1 - latency;
        this.fadeLength = overlap;
        this.phase = minHop;
      }
      frame++;
    }
    this.frame = frame;
    this.lowLeft = lowLeft;
    this.lowRight = lowRight;
    this.bandLeft = bandLeft;
    this.bandRight = bandRight;
    this.lastLeft = lastLeft;
    this.lastRight = lastRight;
    this.fast = fast;
    this.slow = slow;
    this.nextAttack = nextAttack;
    this.prevLeft = prevLeft;
    this.prevRight = prevRight;
    this.hpFast = hpFast;
    this.hpSlow = hpSlow;
  }
}
