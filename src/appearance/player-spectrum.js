import { createFrameLimit } from './frame-limit.js';

// A separate transparent strip keeps the visualizer at display resolution even on a low-resolution background.
export function createPlayerSpectrum(parent, readAudio, config) {
  const doc = parent.ownerDocument;
  const win = doc.defaultView;
  const canvas = doc.createElement('canvas');
  canvas.className = 'tempo-player-spectrum';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;mask-image:linear-gradient(#0002, #0004 calc(100% - 23px), #000 calc(100% - 9px));';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // SoundCloud removes .playControls__bg after hydrating its live player.
  canvas.style.zIndex = '0';
  parent.querySelector('.playControls__bg')?.after(canvas);
  if (!canvas.parentNode) parent.prepend(canvas);
  const bands = 80;
  const levels = new Float32Array(bands);
  const peaks = new Float32Array(bands);
  const edges = new Uint16Array(bands + 1);
  const weights = new Float32Array(bands);
  let bounds,
    inset = 0;
  let binHz = 0,
    last = 0,
    frame = 0,
    retry = 0,
    width = 0,
    height = 0;
  let gradient, accent, secondary;

  function resize() {
    width = Math.min(
      2048,
      Math.round(parent.clientWidth * Math.min(win.devicePixelRatio || 1, 2)),
    );
    height = Math.min(
      270,
      Math.round(parent.clientHeight * Math.min(win.devicePixelRatio || 1, 2)),
    );
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const sx = width / (parent.clientWidth || 1);
    const sy = height / (parent.clientHeight || 1);
    inset = Math.min(3 * sy, height * 0.1);
    // Keep the entire frequency axis. At the canvas size cap, horizontal and
    // vertical pixels scale independently, so the corner radii do too.
    const radius = Math.max(
      0,
      (parseFloat(win.getComputedStyle(parent).borderBottomLeftRadius) || 0) -
        1,
    );
    bounds = new win.Path2D();
    bounds.roundRect(
      sx,
      sy,
      Math.max(0, width - 2 * sx),
      Math.max(0, height - 2 * sy),
      { x: radius * sx, y: radius * sy },
    );
    gradient = null;
  }

  function refresh() {
    const css = win.getComputedStyle(parent);
    accent = css.getPropertyValue('--tempo-page-accent').trim() || '#ff6700';
    secondary =
      css.getPropertyValue('--tempo-theme-accent2').trim() || '#be86ff';
    gradient = null;
  }

  function paint() {
    const bars = config.visualizer === 'bars';
    const step = width / bands;
    const bottom = height - inset;
    const amplitude = (height - 2 * inset) * config.visualHeight;
    ctx.save();
    ctx.clip(bounds);
    if (!gradient) {
      gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, accent);
      gradient.addColorStop(1, secondary);
    }
    ctx.strokeStyle = ctx.fillStyle = gradient;
    ctx.beginPath();
    if (bars) {
      const barWidth = Math.max(1, step * 0.62);
      ctx.globalAlpha = 0.34;
      for (let i = 0; i < bands; i++) {
        const h = levels[i] * amplitude;
        if (h < 1) continue;
        const x = step * (i + 0.5) - barWidth / 2;
        ctx.roundRect(x, bottom - h, barWidth, h, Math.min(2, barWidth * 0.3));
      }
      ctx.fill();
      ctx.beginPath();
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < bands; i++) {
        const peak = peaks[i] * amplitude;
        if (peak < 2) continue;
        const x = step * (i + 0.5) - barWidth / 2;
        ctx.rect(x, bottom - peak, barWidth, 2);
      }
      ctx.fill();
    } else {
      ctx.moveTo(0, bottom - levels[0] * amplitude);
      for (let i = 0; i < bands; i++) {
        const y = bottom - levels[i] * amplitude;
        const next = bottom - levels[Math.min(i + 1, bands - 1)] * amplitude;
        ctx.quadraticCurveTo(
          step * (i + 0.5),
          y,
          step * (i + 1),
          (y + next) / 2,
        );
      }
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.72;
      ctx.stroke();
      ctx.lineTo(width, bottom);
      ctx.lineTo(0, bottom);
      ctx.globalAlpha = 0.24;
      ctx.fill();
    }
    ctx.restore();
  }

  const canDraw = createFrameLimit();
  function tick(now) {
    frame = 0;
    if (doc.hidden || !canvas.isConnected) return;
    if (!canDraw(now, config.fpsLimit)) {
      wake();
      return;
    }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const sample = readAudio?.();
    const bins = sample?.bins;
    if (sample?.binHz > 0 && binHz !== sample.binHz) {
      binHz = sample.binHz;
      // The offset gives the lowest octaves enough room for at least one FFT bin.
      for (let i = 0; i <= bands; i++) {
        const frequency = 210 * (16200 / 210) ** (i / bands) - 180;
        edges[i] = Math.max(1, Math.round(frequency / binHz));
        // FFT bytes already represent dB. Compensate gently for high-frequency rolloff.
        if (i < bands) weights[i] = (1 + 0.38 * (i / bands)) / 255;
      }
    }
    const attack = 1 - Math.exp(-dt * 42);
    const decay = 1 - Math.exp((-dt * 9) / config.visualDecay);
    let loudest = 0;
    for (let i = 0; i < bands; i++) {
      let max = 0;
      if (sample?.active && bins?.length) {
        const end = Math.min(bins.length, Math.max(edges[i] + 1, edges[i + 1]));
        for (let j = edges[i]; j < end; j++) max = Math.max(max, bins[j]);
      }
      const response =
        config.visualizer === 'bars' ? max * weights[i] : (max / 255) ** 2;
      const target = Math.min(1, response * config.visualGain);
      levels[i] += (target - levels[i]) * (target > levels[i] ? attack : decay);
      peaks[i] = Math.max(
        levels[i],
        peaks[i] - (dt * 1.65) / config.visualDecay,
      );
      loudest = Math.max(loudest, peaks[i]);
    }
    ctx.clearRect(0, 0, width, height);
    if (loudest > 0.004) {
      if (width && height) paint();
      wake();
    } else if (
      bins?.length ||
      parent.querySelector('.playControls__play.playing')
    ) {
      // Keep listening across silent passages, without repainting at full speed.
      retry = win.setTimeout(() => {
        retry = 0;
        wake();
      }, 100);
    }
  }
  function wake() {
    if (!frame && !doc.hidden) {
      win.clearTimeout(retry);
      frame = win.requestAnimationFrame(tick);
    }
  }
  const observer = new win.ResizeObserver(resize);
  observer.observe(parent);
  resize();
  refresh();
  wake();
  doc.addEventListener('visibilitychange', wake);
  return {
    parent,
    canvas,
    wake,
    refresh,
    configure(next) {
      config = next;
      resize();
      refresh();
      wake();
    },
    dispose() {
      win.cancelAnimationFrame(frame);
      win.clearTimeout(retry);
      observer.disconnect();
      doc.removeEventListener('visibilitychange', wake);
      canvas.remove();
    },
  };
}
