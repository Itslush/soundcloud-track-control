export const THEME_MODES = new Set([
  'native',
  'light',
  'charcoal',
  'oled',
  'frost',
  'paper',
  'matcha',
  'adaptive',
  'midnight',
  'tape',
  'abyss',
  'velvet',
]);

export const LIGHT_THEMES = new Set(['light', 'frost', 'paper', 'matcha']);

export const GLASS_STYLES = new Set(['crystal', 'prism', 'dome', 'frost']);

export const ACCENT_MODES = new Set([
  'auto',
  'orange',
  'white',
  'cyan',
  'amber',
  'rose',
  'mint',
]);

export const APPEARANCE_KEYS = Object.freeze({
  mode: 'soundcloud.tempo.appearance',
  motion: 'soundcloud.tempo.starMotion',
  speed: 'soundcloud.tempo.starSpeed',
  accent: 'soundcloud.tempo.accent',
  glassStyle: 'soundcloud.tempo.glassStyle',
  uiRevamp: 'soundcloud.tempo.uiRevamp',
  hideUpsells: 'soundcloud.tempo.hideUpsells',
  focusFeed: 'soundcloud.tempo.focusFeed',
  ambientGlow: 'soundcloud.tempo.ambientGlow',
});

const ACCENT_PALETTE = Object.freeze({
  orange: { dark: '#ff5500', darkRgb: '255,85,0', light: '#b23c00', lightRgb: '178,60,0' },
  white: { dark: '#f4f4f5', darkRgb: '244,244,245', light: '#111827', lightRgb: '17,24,39' },
  cyan: { dark: '#38bdf8', darkRgb: '56,189,248', light: '#0052cc', lightRgb: '0,82,204' },
  amber: { dark: '#ff9f1c', darkRgb: '255,159,28', light: '#b45309', lightRgb: '180,83,9' },
  rose: { dark: '#ff5c8a', darkRgb: '255,92,138', light: '#be123c', lightRgb: '190,18,60' },
  mint: { dark: '#2ee6a6', darkRgb: '46,230,166', light: '#047857', lightRgb: '4,120,87' },
});

export function lightThemeSelector(attribute) {
  return `html:is(${[...LIGHT_THEMES].map((m) => `[${attribute}="${m}"]`).join(',')})`;
}

export function themeScopeSelector(attribute) {
  const list = [...THEME_MODES]
    .filter((mode) => mode !== 'native')
    .map((mode) => `[${attribute}="${mode}"]`)
    .join(',');
  return `html:is(${list})`;
}

// Compact tuple format: [id, ground, groundRgb, surface, raised, raisedRgb, ink, inkRgb, muted, mutedRgb, line, accent, accentRgb, light]
const EXTRA_THEMES = [
  ['frost', '#e9eef5', '233,238,245', '#f7f9fc', '#dce4ef', '220,228,239', '#0f172a', '15,23,42', '#475569', '71,85,105', '#94a3b8', '#0052cc', '0,82,204', 1],
  ['paper', '#f4efe6', '244,239,230', '#fcfaf5', '#e7dfd1', '231,223,209', '#1c1814', '28,24,20', '#5c5349', '92,83,73', '#a69a8a', '#b83718', '184,55,24', 1],
  ['matcha', '#edf2ec', '237,242,236', '#f8faf7', '#dde6dc', '221,230,220', '#132219', '19,34,25', '#465e50', '70,94,80', '#8fa598', '#156c47', '21,108,71', 1],
  ['midnight', '#080b16', '8,11,22', '#101628', '#1b2440', '27,36,64', '#edf2ff', '237,242,255', '#9aa8cc', '154,168,204', '#4e5d82', '#7aa2ff', '122,162,255', 0],
  ['tape', '#120e0b', '18,14,11', '#1d1712', '#2c231b', '44,35,27', '#f6eee3', '246,238,227', '#b9a995', '185,169,149', '#736455', '#ff9f1c', '255,159,28', 0],
  ['abyss', '#040b0f', '4,11,15', '#0a171f', '#132633', '19,38,51', '#e8f5f8', '232,245,248', '#8daab8', '141,170,184', '#486878', '#2ee6a6', '46,230,166', 0],
  ['velvet', '#110810', '17,8,16', '#1c101b', '#2b1929', '43,25,41', '#f9edf6', '249,237,246', '#c29fb9', '194,159,185', '#785670', '#ff6ea8', '255,110,168', 0],
];

export function buildExtraThemeCss(scope, attribute) {
  const lightSel = lightThemeSelector(attribute);
  const themeRules = EXTRA_THEMES.map(
    ([id, g, gRgb, s, r, rRgb, i, iRgb, m, mRgb, l, a, aRgb, isLight]) =>
      `html[${attribute}="${id}"]{--tempo-page-ground:${g};--tempo-page-ground-rgb:${gRgb};--tempo-page-surface:${s};--tempo-page-raised:${r};--tempo-page-raised-rgb:${rRgb};--tempo-page-ink:${i};--tempo-page-ink-rgb:${iRgb};--tempo-page-muted:${m};--tempo-page-muted-rgb:${mRgb};--tempo-page-line:${l};--tempo-page-accent:${a};--tempo-page-accent-rgb:${aRgb};${isLight ? 'color-scheme:light;' : ''}}`,
  ).join('\n');

  const darkAccents = Object.entries(ACCENT_PALETTE)
    .map(
      ([name, pair]) =>
        `html[data-tempo-accent="${name}"]{--tempo-page-accent:${pair.dark};--tempo-page-accent-rgb:${pair.darkRgb};}`,
    )
    .join('\n');
  const lightAccents = `${lightSel}{${Object.entries(ACCENT_PALETTE)
    .map(
      ([name, pair]) =>
        `&[data-tempo-accent="${name}"]{--tempo-page-accent:${pair.light};--tempo-page-accent-rgb:${pair.lightRgb};}`,
    )
    .join('')}}`;
  const accentRules = `${darkAccents}\n${lightAccents}`;

  return `${themeRules}
html[${attribute}="adaptive"]{--tempo-page-ground:var(--tempo-adaptive-ground,#0b0d14);--tempo-page-ground-rgb:var(--tempo-adaptive-ground-rgb,11,13,20);--tempo-page-surface:var(--tempo-adaptive-surface,#141722);--tempo-page-raised:var(--tempo-adaptive-raised,#212636);--tempo-page-raised-rgb:var(--tempo-adaptive-raised-rgb,33,38,54);--tempo-page-ink:var(--tempo-adaptive-ink,#f2f4f8);--tempo-page-ink-rgb:var(--tempo-adaptive-ink-rgb,242,244,248);--tempo-page-muted:var(--tempo-adaptive-muted,#a8b0c2);--tempo-page-muted-rgb:var(--tempo-adaptive-muted-rgb,168,176,194);--tempo-page-line:var(--tempo-adaptive-line,#596278);--tempo-page-accent:var(--tempo-adaptive-accent,#89a8ff);--tempo-page-accent-rgb:var(--tempo-adaptive-accent-rgb,137,168,255);--tempo-theme-wash:var(--tempo-adaptive-accent-rgb,137,168,255);}
${accentRules}
html[data-tempo-accent],html[data-tempo-accent] body{--special-color:var(--tempo-page-accent);--special-rgb:var(--tempo-page-accent-rgb);--font-special-color:var(--tempo-page-accent);--font-link-color:var(--tempo-page-accent);--link-color:var(--tempo-page-accent);--link-rgb:var(--tempo-page-accent-rgb);}
html[data-tempo-accent] .playbackTimeline__progressBar{background-color:var(--tempo-page-accent) !important;}`;
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

function rgbHex([r, g, b]) {
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// Perceptual lightness target so blues/violets stay legible and yellows/cyans don't blind.
function perceptualAccentLightness(hue) {
  if (hue >= 210 && hue <= 295) return 0.69;
  if (hue >= 50 && hue <= 185) return 0.56;
  return 0.63;
}

const NEUTRAL_ADAPTIVE_PALETTE = Object.freeze({
  accent: '#d0d7e6',
  accentRgb: '208,215,230',
  accent2Rgb: '148,163,184',
  ground: '#0a0b0e',
  groundRgb: '10,11,14',
  surface: '#14161b',
  raised: '#22252e',
  raisedRgb: '34,37,46',
  ink: '#f3f4f6',
  inkRgb: '243,244,246',
  muted: '#a4aab8',
  mutedRgb: '164,170,184',
  line: '#585f70',
});

function paletteFromHues(primaryHue, sat = 0.78, secondaryHue = null) {
  const h = ((primaryHue % 360) + 360) % 360;
  const h2 =
    secondaryHue === null
      ? (h + 36) % 360
      : ((secondaryHue % 360) + 360) % 360;
  const accentSat = Math.max(0.58, Math.min(0.88, sat));
  const surfaceSat = Math.max(0.16, Math.min(0.32, sat * 0.36));
  const accentRgb = hslToRgb(h, accentSat, perceptualAccentLightness(h));
  const accent2Rgb = hslToRgb(h2, Math.max(0.48, accentSat * 0.85), perceptualAccentLightness(h2));
  const groundRgb = hslToRgb(h, surfaceSat, 0.052);
  const surfaceRgb = hslToRgb(h, surfaceSat * 0.94, 0.096);
  const raisedRgb = hslToRgb(h, surfaceSat * 0.86, 0.16);
  const inkRgb = hslToRgb(h, 0.16, 0.955);
  const mutedRgb = hslToRgb(h, 0.16, 0.69);
  const lineRgb = hslToRgb(h, 0.18, 0.42);
  return {
    accent: rgbHex(accentRgb),
    accentRgb: accentRgb.join(','),
    accent2Rgb: accent2Rgb.join(','),
    ground: rgbHex(groundRgb),
    groundRgb: groundRgb.join(','),
    surface: rgbHex(surfaceRgb),
    raised: rgbHex(raisedRgb),
    raisedRgb: raisedRgb.join(','),
    ink: rgbHex(inkRgb),
    inkRgb: inkRgb.join(','),
    muted: rgbHex(mutedRgb),
    mutedRgb: mutedRgb.join(','),
    line: rgbHex(lineRgb),
  };
}

const paletteCache = new Map();
let sampleCanvas = null;
let sampleCtx = null;

function rememberPalette(key, palette) {
  if (paletteCache.size >= 64) {
    paletteCache.delete(paletteCache.keys().next().value);
  }
  paletteCache.set(key, palette);
}

export function extractBackgroundUrl(element) {
  if (!element) return '';
  if (element.tagName === 'IMG') {
    const src = element.currentSrc || element.getAttribute?.('src') || '';
    return src.startsWith('https://') ? src : '';
  }
  const img = element.querySelector?.('img');
  if (img) {
    const src = img.currentSrc || img.getAttribute?.('src') || '';
    if (src.startsWith('https://')) return src;
  }
  const raw =
    element.style?.backgroundImage ||
    element.ownerDocument?.defaultView?.getComputedStyle?.(element)
      ?.backgroundImage ||
    '';
  const match = raw.match(/url\(["']?(https:\/\/[^"')]+)["']?\)/i);
  return match ? match[1] : '';
}

const ARTWORK_SELECTORS = [
  '.playControls__soundBadge .playbackSoundBadge__avatar .image__full',
  '.playControls__soundBadge .playbackSoundBadge__avatar',
  '.listenArtworkWrapper .image__full',
  '.fullHero__artwork .image__full',
  '.profileHeaderInfo__avatar .image__full',
  '.profileHeaderBackground__visual',
];

export function findArtworkUrl(doc) {
  if (!doc?.querySelector) return '';
  for (const selector of ARTWORK_SELECTORS) {
    const url = extractBackgroundUrl(doc.querySelector(selector));
    if (url) return url;
  }
  return '';
}

export function sampleCoverPalette(url, trackKey, onResolved) {
  const cacheKey = url || trackKey || 'default';
  const cached = paletteCache.get(cacheKey);
  if (cached) return cached;
  // Never invent random neon colors from URL hashes — stay sleek neutral until pixels decode.
  const fallback = NEUTRAL_ADAPTIVE_PALETTE;
  if (
    !url ||
    typeof Image === 'undefined' ||
    typeof document === 'undefined' ||
    typeof onResolved !== 'function'
  ) {
    return fallback;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => {
    try {
      if (!sampleCanvas) {
        sampleCanvas = document.createElement('canvas');
        sampleCanvas.width = 24;
        sampleCanvas.height = 24;
        sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      }
      if (!sampleCtx) return;
      sampleCtx.clearRect(0, 0, 24, 24);
      sampleCtx.drawImage(img, 0, 0, 24, 24);
      const data = sampleCtx.getImageData(0, 0, 24, 24).data;
      // 18-sector (20 deg) chroma-weighted histogram filtering muddy dark browns & washed greys.
      const bins = new Float32Array(18);
      const binSin = new Float32Array(18);
      const binCos = new Float32Array(18);
      const binSat = new Float32Array(18);
      let chromaticPixels = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        const l = (max + min) * 0.5;
        if (d < 0.14 || l < 0.12 || l > 0.88) continue;
        const s = d / (1 - Math.abs(2 * l - 1));
        if (s < 0.24) continue;
        let h = 0;
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        else if (max === g) h = ((b - r) / d + 2) * 60;
        else h = ((r - g) / d + 4) * 60;
        chromaticPixels += 1;
        // Slightly de-emphasize muddy dark olive/brown pixels unless truly dominant
        const mudPenalty = h >= 28 && h <= 65 && l < 0.36 ? 0.45 : 1;
        const weight = d * s * (1 - Math.abs(l - 0.52) * 0.8) * mudPenalty;
        const sector = Math.floor(((h % 360) + 360) % 360 / 20) % 18;
        const rad = (h * Math.PI) / 180;
        bins[sector] += weight;
        binSin[sector] += Math.sin(rad) * weight;
        binCos[sector] += Math.cos(rad) * weight;
        binSat[sector] += s * weight;
      }
      let best = -1;
      for (let s = 0; s < 18; s++) {
        if (bins[s] > (best < 0 ? 0.35 : bins[best])) best = s;
      }
      if (best < 0 || chromaticPixels < 10) {
        rememberPalette(cacheKey, NEUTRAL_ADAPTIVE_PALETTE);
        onResolved(NEUTRAL_ADAPTIVE_PALETTE, cacheKey);
        return;
      }
      const primaryHue = (Math.atan2(binSin[best], binCos[best]) * 180) / Math.PI;
      let second = -1;
      for (let s = 0; s < 18; s++) {
        const dist = Math.min(Math.abs(s - best), 18 - Math.abs(s - best));
        if (dist >= 2 && bins[s] > (second < 0 ? bins[best] * 0.2 : bins[second])) {
          second = s;
        }
      }
      const secondaryHue =
        second >= 0
          ? (Math.atan2(binSin[second], binCos[second]) * 180) / Math.PI
          : null;
      const sampled = paletteFromHues(
        primaryHue,
        binSat[best] / bins[best],
        secondaryHue,
      );
      rememberPalette(cacheKey, sampled);
      onResolved(sampled, cacheKey);
    } catch {}
  };
  img.src = url;
  return fallback;
}
