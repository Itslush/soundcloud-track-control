import { createFrameLimit } from './frame-limit.js';

// A separate transparent strip keeps the visualizer at display resolution even on a low-resolution background.
export function createPlayerSpectrum(parent, readAudio, config) {
  const doc = parent.ownerDocument;
  const win = doc.defaultView;
  const canvas = doc.createElement('canvas');
  canvas.className = 'tempo-player-spectrum';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;mask-image:linear-gradient(transparent,black 70%);';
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
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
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
    const step = width / bands;
    const amplitude = height * config.visualHeight;
    if (!gradient) {
      gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, accent);
      gradient.addColorStop(1, secondary);
    }
    ctx.strokeStyle = ctx.fillStyle = gradient;
    ctx.beginPath();
    if (config.visualizer === 'bars') {
      ctx.lineWidth = Math.max(1, step * 0.58);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.27;
      for (let i = 0; i < bands; i++) {
        const h = levels[i] * amplitude;
        if (h < 1) continue;
        const x = step * (i + 0.5);
        ctx.moveTo(x, height + step);
        ctx.lineTo(x, height - h + Math.min(h, step * 0.28));
      }
      ctx.stroke();
      ctx.globalAlpha = 0.65;
      for (let i = 0; i < bands; i++) {
        if (peaks[i] * amplitude > 2)
          ctx.fillRect(
            step * (i + 0.21),
            height - peaks[i] * amplitude,
            step * 0.58,
            2,
          );
      }
    } else {
      ctx.moveTo(0, height - levels[0] * amplitude);
      for (let i = 0; i < bands; i++) {
        const y = height - levels[i] * amplitude;
        const next = height - levels[Math.min(i + 1, bands - 1)] * amplitude;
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
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.globalAlpha = 0.24;
      ctx.fill();
    }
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
      for (let i = 0; i <= bands; i++)
        edges[i] = Math.max(
          1,
          Math.round((210 * (16200 / 210) ** (i / bands) - 180) / binHz),
        );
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
      const target = Math.min(1, (max / 255) ** 2 * config.visualGain);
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
    } else if (bins?.length) {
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
