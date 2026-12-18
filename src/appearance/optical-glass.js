// Live optical refraction engine derived from charles-liquid-glass measured
// looks: Clear Crystal (bevel 19.1%, curve 3.53), Prism Warp (bevel 32.2%,
// curve 3.593, RGB dispersion), Deep Dome (heavy blur + strong rim lens bend),
// and Frost Veil (pure frosted CSS veil, 0 refraction).
// Generates 4 tiny cached rounded-rect SDF displacement maps once (0 ms/frame).

const SVG_NS = 'http://www.w3.org/2000/svg';
let cachedMaps = null;

export const DEFAULT_PRISM_COLORS = Object.freeze({
  mode: 'rgb',
  a: '#ff2a85',
  b: '#00e5ff',
});

function cleanHex(raw, fb) {
  const s = String(raw || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return (
      '#' +
      s
        .slice(1)
        .split('')
        .map((c) => c + c)
        .join('')
        .toLowerCase()
    );
  }
  return fb;
}

function hexToUnitRgb(hex, fb = [1, 0.2, 0.55]) {
  const s = cleanHex(hex, '');
  if (!s) return fb;
  return [
    parseInt(s.slice(1, 3), 16) / 255,
    parseInt(s.slice(3, 5), 16) / 255,
    parseInt(s.slice(5, 7), 16) / 255,
  ];
}

export function normalizePrismColors(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const mode =
    src.mode === 'custom' || src.mode === 'theme' ? src.mode : 'rgb';
  return {
    mode,
    a: cleanHex(src.a, DEFAULT_PRISM_COLORS.a),
    b: cleanHex(src.b, DEFAULT_PRISM_COLORS.b),
  };
}

export function readPrismColors(storage) {
  try {
    const raw = storage?.getItem('soundcloud.tempo.prismColors');
    return normalizePrismColors(raw ? JSON.parse(raw) : null);
  } catch {
    return { ...DEFAULT_PRISM_COLORS };
  }
}

export function supportsSvgBackdrop() {
  if (typeof CSS === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const isChromium = /Chrom(?:e|ium)|Edg\/|OPR\//i.test(ua);
  return isChromium && CSS.supports('backdrop-filter', 'url(#x)');
}

function buildRoundedRectMap({ width, height, radius, bevel, curve, aimCentre }) {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(width, height);
  const data = img.data;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const minSide = Math.min(width, height);
  const r = Math.min(radius * minSide, halfW, halfH);
  const bevelPx = Math.max(2, bevel * minSide);
  const bx = halfW - r;
  const by = halfH - r;

  for (let y = 0; y < height; y++) {
    const py = y + 0.5 - halfH;
    const ay = Math.abs(py);
    const qy = ay - by;
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW;
      const ax = Math.abs(px);
      const qx = ax - bx;
      // Exact rounded-rectangle SDF (negative inside, 0 on border)
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outDist = Math.hypot(ox, oy);
      const inDist = Math.min(Math.max(qx, qy), 0);
      const sd = outDist + inDist - r;
      const e = Math.max(-sd, 0);
      let dx = 0;
      let dy = 0;
      if (e < bevelPx) {
        const t = 1 - e / bevelPx;
        const mag = Math.pow(t, curve);
        if (aimCentre) {
          const len = Math.hypot(px, py) || 1;
          dx = -(px / len) * mag;
          dy = -(py / len) * mag;
        } else {
          // Smooth inward surface normal from rounded-rect SDF gradient
          let nx = 0;
          let ny = 0;
          if (outDist > 1e-4) {
            nx = (ox / outDist) * (px < 0 ? -1 : 1);
            ny = (oy / outDist) * (py < 0 ? -1 : 1);
          } else if (qx > qy) {
            nx = px < 0 ? -1 : 1;
          } else {
            ny = py < 0 ? -1 : 1;
          }
          dx = -nx * mag;
          dy = -ny * mag;
        }
      }
      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(128 + dx * 127)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 127)));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

function getOpticalMaps() {
  if (cachedMaps) return cachedMaps;
  // Exact charles-liquid-glass measured ratios:
  // Crystal / Dome: bevel = 116.5 / 608.56 = 0.1914, curve = 3.53, radius = 140.66 / 608.56 = 0.2311
  // Prism Warp:     bevel = 195.7 / 608.56 = 0.3216, curve = 3.593, radius = 140.3 / 608.56 = 0.2305
  // Wide dock uses 512x64 aspect-matched SDF with inward rim normals so top/bottom/side bevels stay uniform across wide docks.
  cachedMaps = {
    crystalWide: buildRoundedRectMap({
      width: 512,
      height: 64,
      radius: 0.2311,
      bevel: 0.24,
      curve: 3.53,
      aimCentre: false,
    }),
    crystalPanel: buildRoundedRectMap({
      width: 192,
      height: 192,
      radius: 0.2311,
      bevel: 0.1914,
      curve: 3.53,
      aimCentre: false,
    }),
    prismWide: buildRoundedRectMap({
      width: 512,
      height: 64,
      radius: 0.2305,
      bevel: 0.3216,
      curve: 3.593,
      aimCentre: false,
    }),
    prismPanel: buildRoundedRectMap({
      width: 192,
      height: 192,
      radius: 0.2305,
      bevel: 0.3216,
      curve: 3.593,
      aimCentre: true,
    }),
  };
  return cachedMaps;
}

function createCrystalFilterMarkup(id, mapUrl, scale) {
  return `<filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" data-base-scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter>`;
}

function createPrismFilterMarkup(id, mapUrl, baseScale, prismColors = DEFAULT_PRISM_COLORS, themeA = '', themeB = '') {
  const mode = prismColors?.mode || 'rgb';
  if (mode === 'rgb') {
    // Exact charles-liquid-glass measured RGB dispersion ratios: [1.094, 1.0, 0.9055]
    const rScale = (baseScale * 1.094).toFixed(2);
    const gScale = baseScale.toFixed(2);
    const bScale = (baseScale * 0.9055).toFixed(2);
    return `<filter id="${id}" data-prism-filter="true" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${rScale}" data-base-scale="${rScale}" xChannelSelector="R" yChannelSelector="G" result="rRaw"/>` +
      `<feColorMatrix in="rRaw" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="rCh"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${gScale}" data-base-scale="${gScale}" xChannelSelector="R" yChannelSelector="G" result="gRaw"/>` +
      `<feColorMatrix in="gRaw" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="gCh"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${bScale}" data-base-scale="${bScale}" xChannelSelector="R" yChannelSelector="G" result="bRaw"/>` +
      `<feColorMatrix in="bRaw" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="bCh"/>` +
      `<feComposite in="rCh" in2="gCh" operator="arithmetic" k2="1" k3="1" result="rg"/>` +
      `<feComposite in="rg" in2="bCh" operator="arithmetic" k2="1" k3="1"/>` +
      `</filter>`;
  }
  // Custom / Theme dual-color chromatic edge dispersion:
  // Preserves exact true-color center C0 while tinting +bevel edges by Color A and -bevel edges by Color B.
  const colA = mode === 'theme' && themeA ? themeA : prismColors.a;
  const colB = mode === 'theme' && themeB ? themeB : prismColors.b;
  const [ar, ag, ab] = hexToUnitRgb(colA, [1, 0.16, 0.52]);
  const [br, bg, bb] = hexToUnitRgb(colB, [0, 0.9, 1]);
  const gain = 1.65;
  const matA = `${(ar * gain).toFixed(3)} 0 0 0 0 0 ${(ag * gain).toFixed(3)} 0 0 0 0 0 ${(ab * gain).toFixed(3)} 0 0 0 0 0 1 0`;
  const matB = `${(br * gain).toFixed(3)} 0 0 0 0 0 ${(bg * gain).toFixed(3)} 0 0 0 0 0 ${(bb * gain).toFixed(3)} 0 0 0 0 0 1 0`;
  const pScale = (baseScale * 1.24).toFixed(2);
  const cScale = baseScale.toFixed(2);
  const mScale = (baseScale * 0.76).toFixed(2);
  return `<filter id="${id}" data-prism-filter="true" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${cScale}" data-base-scale="${cScale}" xChannelSelector="R" yChannelSelector="G" result="c0"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${pScale}" data-base-scale="${pScale}" xChannelSelector="R" yChannelSelector="G" result="cPlus"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${mScale}" data-base-scale="${mScale}" xChannelSelector="R" yChannelSelector="G" result="cMinus"/>` +
    `<feComposite in="cPlus" in2="c0" operator="arithmetic" k2="1" k3="-1" result="dPlus"/>` +
    `<feComposite in="cMinus" in2="c0" operator="arithmetic" k2="1" k3="-1" result="dMinus"/>` +
    `<feColorMatrix in="dPlus" type="matrix" values="${matA}" result="tPlus"/>` +
    `<feColorMatrix in="dMinus" type="matrix" values="${matB}" result="tMinus"/>` +
    `<feComposite in="c0" in2="tPlus" operator="arithmetic" k2="1" k3="1" result="mixA"/>` +
    `<feComposite in="mixA" in2="tMinus" operator="arithmetic" k2="1" k3="1"/>` +
    `</filter>`;
}

function createDomeFilterMarkup(id, mapUrl, scale, blurStd) {
  return `<filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="${blurStd}" data-base-blur="${blurStd}" edgeMode="duplicate" result="soft"/>` +
    `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
    `<feDisplacementMap in="soft" in2="map" scale="${scale}" data-base-scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter>`;
}

export function updateOpticalGlassIntensity(svg, intensityPercent = 100) {
  if (!svg || typeof svg.querySelectorAll !== 'function') return;
  const factor = Math.max(0, Math.min(2, Number(intensityPercent) / 100));
  for (const node of svg.querySelectorAll('feDisplacementMap[data-base-scale]')) {
    const base = Number(node.getAttribute('data-base-scale'));
    if (Number.isFinite(base)) {
      node.setAttribute('scale', (base * factor).toFixed(2));
    }
  }
  for (const node of svg.querySelectorAll('feGaussianBlur[data-base-blur]')) {
    const base = Number(node.getAttribute('data-base-blur'));
    if (Number.isFinite(base)) {
      node.setAttribute('stdDeviation', (base * factor).toFixed(2));
    }
  }
}

// The first waveform layer contains neutral peaks and warm playback progress.
// Preserve its alpha and timing. SoundCloud draws markers on a separate layer.
function waveformFilter() {
  return `<filter id="tempo-wave-bars" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
    <feMorphology in="SourceGraphic" operator="dilate" radius="1.25 0.5" result="peaks"/>
    <feColorMatrix in="peaks" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 -1.4 0 0" result="played"/>
    <feFlood style="flood-color:var(--tempo-revamp-ink,#ddd)" flood-opacity=".72" result="ink"/>
    <feComposite in="ink" in2="peaks" operator="in" result="rest"/>
    <feFlood style="flood-color:var(--tempo-revamp-accent,#f50)" result="accent"/>
    <feComposite in="accent" in2="played" operator="in"/>
    <feComposite in2="rest" operator="over"/>
  </filter>`;
}

function buildDefsMarkup(prefix, maps, prismColors, themeA, themeB) {
  return `<defs>${
    (prefix === 'tempo' ? waveformFilter() : '') +
    createCrystalFilterMarkup(`${prefix}-crystal-bar`, maps.crystalWide, 24) +
    createCrystalFilterMarkup(`${prefix}-crystal-panel`, maps.crystalPanel, 24) +
    createPrismFilterMarkup(`${prefix}-prism-dock`, maps.prismWide, 38, prismColors, themeA, themeB) +
    createPrismFilterMarkup(`${prefix}-prism-panel`, maps.prismPanel, 44, prismColors, themeA, themeB) +
    createDomeFilterMarkup(`${prefix}-dome-bar`, maps.crystalWide, 32, 7) +
    createDomeFilterMarkup(`${prefix}-dome-panel`, maps.crystalPanel, 34, 8)
  }</defs>`;
}

export function updateOpticalGlassPrismColors(
  svg,
  prismColors = DEFAULT_PRISM_COLORS,
  { themeA = '', themeB = '', intensityPercent = 100 } = {},
) {
  if (!svg || !cachedMaps) return;
  const prefix = svg.getAttribute?.('data-optics-prefix') || 'tempo';
  const normalized = normalizePrismColors(prismColors);
  const sig = `${normalized.mode}|${normalized.a}|${normalized.b}|${themeA}|${themeB}`;
  if (svg.getAttribute?.('data-prism-sig') === sig) return;
  svg.setAttribute?.('data-prism-sig', sig);
  svg.innerHTML = buildDefsMarkup(prefix, cachedMaps, normalized, themeA, themeB);
  if (intensityPercent !== 100) updateOpticalGlassIntensity(svg, intensityPercent);
}

export function createOpticalGlassSvg(
  doc,
  prefix = 'tempo',
  intensityPercent = 100,
  prismColors = DEFAULT_PRISM_COLORS,
  { themeA = '', themeB = '' } = {},
) {
  if (!doc || !supportsSvgBackdrop()) return null;
  const maps = getOpticalMaps();
  if (!maps.crystalWide || !maps.prismWide) return null;
  const svg = doc.createElementNS
    ? doc.createElementNS(SVG_NS, 'svg')
    : doc.createElement('svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.classList?.add('soundcloud-tempo-optics');
  svg.setAttribute('data-optics-prefix', prefix);
  svg.style.cssText =
    'position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;';
  const normalized = normalizePrismColors(prismColors);
  svg.setAttribute('data-prism-sig', `${normalized.mode}|${normalized.a}|${normalized.b}|${themeA}|${themeB}`);
  svg.innerHTML = buildDefsMarkup(prefix, maps, normalized, themeA, themeB);
  if (intensityPercent !== 100) updateOpticalGlassIntensity(svg, intensityPercent);
  return svg;
}
