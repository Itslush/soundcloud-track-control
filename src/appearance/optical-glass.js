// Live optical refraction engine derived from charles-liquid-glass measured
// looks: Clear Crystal (bevel 19.1%, curve 3.53), Prism Warp (bevel 32.2%,
// curve 3.593, RGB dispersion), Deep Dome (heavy blur + strong rim lens bend),
// and Frost Veil (pure frosted CSS veil, 0 refraction).
// Generates 4 tiny cached rounded-rect SDF displacement maps once (0 ms/frame).

const SVG_NS = 'http://www.w3.org/2000/svg';
let cachedMaps = null;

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
  cachedMaps = {
    // Wide dock/bar Clear Crystal map (bevel 19.1%, curve 3.53)
    crystalWide: buildRoundedRectMap({
      width: 192,
      height: 64,
      radius: 0.24,
      bevel: 0.191,
      curve: 3.53,
      aimCentre: false,
    }),
    // Panel/modal Clear Crystal map (128x128)
    crystalPanel: buildRoundedRectMap({
      width: 128,
      height: 128,
      radius: 0.16,
      bevel: 0.191,
      curve: 3.53,
      aimCentre: false,
    }),
    // Wide Prism Warp map (tight rim dispersion so center stays crisp over icons)
    prismWide: buildRoundedRectMap({
      width: 192,
      height: 64,
      radius: 0.25,
      bevel: 0.25,
      curve: 3.593,
      aimCentre: false,
    }),
    // Compact Prism Warp map for popovers/queue/fader
    prismPanel: buildRoundedRectMap({
      width: 128,
      height: 128,
      radius: 0.2,
      bevel: 0.26,
      curve: 3.593,
      aimCentre: true,
    }),
  };
  return cachedMaps;
}

function createCrystalFilterMarkup(id, mapUrl, scale) {
  return `<filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter>`;
}

function createPrismFilterMarkup(id, mapUrl, baseScale) {
  // charles-liquid-glass Prism Warp RGB chromatic dispersion ratio
  const rScale = (baseScale * 1.15).toFixed(2);
  const gScale = baseScale.toFixed(2);
  const bScale = (baseScale * 0.85).toFixed(2);
  return `<filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${rScale}" xChannelSelector="R" yChannelSelector="G" result="rRaw"/>` +
    `<feColorMatrix in="rRaw" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="rCh"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${gScale}" xChannelSelector="R" yChannelSelector="G" result="gRaw"/>` +
    `<feColorMatrix in="gRaw" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="gCh"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${bScale}" xChannelSelector="R" yChannelSelector="G" result="bRaw"/>` +
    `<feColorMatrix in="bRaw" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="bCh"/>` +
    `<feComposite in="rCh" in2="gCh" operator="arithmetic" k2="1" k3="1" result="rg"/>` +
    `<feComposite in="rg" in2="bCh" operator="arithmetic" k2="1" k3="1"/>` +
    `</filter>`;
}

function createDomeFilterMarkup(id, mapUrl, scale, blurStd) {
  return `<filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="${blurStd}" edgeMode="duplicate" result="soft"/>` +
    `<feImage href="${mapUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
    `<feDisplacementMap in="soft" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter>`;
}

export function createOpticalGlassSvg(doc, prefix = 'tempo') {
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
  svg.style.cssText =
    'position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;';
  svg.innerHTML = `<defs>${
    createCrystalFilterMarkup(`${prefix}-crystal-bar`, maps.crystalWide, 14) +
    createCrystalFilterMarkup(`${prefix}-crystal-panel`, maps.crystalPanel, 15) +
    createPrismFilterMarkup(`${prefix}-prism-dock`, maps.prismWide, 15) +
    createPrismFilterMarkup(`${prefix}-prism-panel`, maps.prismPanel, 17) +
    createDomeFilterMarkup(`${prefix}-dome-bar`, maps.crystalWide, 24, 6.5) +
    createDomeFilterMarkup(`${prefix}-dome-panel`, maps.crystalPanel, 26, 7.5)
  }</defs>`;
  return svg;
}
