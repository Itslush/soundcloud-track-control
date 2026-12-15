import { sitePalettes, paletteColors } from '../sharing/share-palette.js';

function hexToRgbTuple(hex) {
  const h = String(hex || '').replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [17, 18, 22];
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function hexToRgbStr(hex) {
  return hexToRgbTuple(hex).join(',');
}

function clampHex(raw, fallback) {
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
  return fallback;
}

function rgbToHex(r, g, b) {
  const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function mixHex(a, b, t) {
  const [ar, ag, ab] = hexToRgbTuple(a);
  const [br, bg, bb] = hexToRgbTuple(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function hexLuminance(hex) {
  const [r, g, b] = hexToRgbTuple(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const DEFAULT_CUSTOM_THEME = Object.freeze({
  ground: '#0f1014',
  surface: '#191b22',
  accent: '#ff5500',
  accent2: '#38bdf8',
});

export function normalizeCustomTheme(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const ground = clampHex(src.ground, DEFAULT_CUSTOM_THEME.ground);
  const surface = clampHex(src.surface, DEFAULT_CUSTOM_THEME.surface);
  const accent = clampHex(src.accent, DEFAULT_CUSTOM_THEME.accent);
  const accent2 = clampHex(src.accent2, DEFAULT_CUSTOM_THEME.accent2);
  const isLight = hexLuminance(ground) > 0.42;
  const raised = isLight
    ? mixHex(surface, '#000000', 0.09)
    : mixHex(surface, '#ffffff', 0.08);
  const ink = isLight ? '#15171c' : '#f2f4f8';
  const muted = isLight ? '#4f5563' : '#a4aab8';
  const line = isLight ? '#989fae' : '#5c6270';
  return { ground, surface, raised, ink, muted, line, accent, accent2, isLight };
}

export function readCustomTheme(storage) {
  try {
    const raw = storage?.getItem(APPEARANCE_KEYS.customTheme);
    return normalizeCustomTheme(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeCustomTheme(null);
  }
}

// Tuple: [id, name, category('neutral'|'studio'|'dark'|'light'|'neon'), ground, surface, raised, ink, muted, line, accent, accent2]
const EXTRA_THEME_SPECS = [
  // Neutral Architectural & Monochrome (radar-grade restrained surfaces, zero color wash)
  ['oled_noir', 'OLED Noir', 'neutral', '#050507', '#101114', '#1b1d22', '#f0f1f5', '#9ea3b0', '#555966', '#e4e6ec', '#a8aebc'],
  ['carbon', 'Carbon', 'neutral', '#0c0d10', '#16171c', '#22242b', '#edeff3', '#9ea3ad', '#575b66', '#e6e8ee', '#a5abb8'],
  ['deep_zinc', 'Deep Zinc', 'neutral', '#090a0c', '#131519', '#1f2228', '#eef0f4', '#9da3ae', '#565b66', '#dfe3eb', '#9fa6b5'],
  ['stealth', 'Stealth', 'neutral', '#0e0f12', '#17191e', '#23262e', '#e4e8f0', '#a2a8b6', '#5a5f6d', '#c6cbd6', '#979dad'],
  ['studio_fog', 'Studio Grey', 'neutral', '#1b1d22', '#262930', '#333741', '#f2f4f8', '#b2b9c6', '#686f7d', '#e8ecf4', '#b0b8c7'],
  ['concrete', 'Concrete', 'neutral', '#181715', '#242220', '#32302d', '#eeeae2', '#b6b0a7', '#6a655e', '#e4dfd5', '#b5aea2'],
  ['gunmetal', 'Gunmetal', 'neutral', '#14181e', '#1f252e', '#2c3440', '#e8eef5', '#abb5c4', '#606a78', '#dce4ee', '#a2b0c2'],
  ['warm_taupe', 'Warm Taupe', 'neutral', '#1a1717', '#262222', '#353030', '#f0e7e5', '#bcafae', '#6e6362', '#e8dcd9', '#bfaead'],
  ['ashwood', 'Ashwood', 'neutral', '#171817', '#222422', '#2f322f', '#eceee9', '#adb2ab', '#646962', '#dfe3db', '#abb0a7'],
  ['petrol_ash', 'Petrol Ash', 'neutral', '#0f1618', '#192326', '#253236', '#e4eef0', '#a0b3b8', '#586b70', '#d4e2e6', '#9ab1b6'],
  ['travertine', 'Travertine', 'neutral', '#171612', '#24211b', '#332f27', '#efe9da', '#b6af9d', '#6c6556', '#e6dec9', '#bdb5a1'],
  ['alabaster', 'Alabaster', 'neutral', '#e8eaef', '#f5f6f9', '#dfe2ea', '#1b1d24', '#4e5463', '#989fae', '#262934', '#525868'],
  ['warm_paper', 'Warm Stone', 'neutral', '#eae5dc', '#f7f4ee', '#dfd8cc', '#24201b', '#544e46', '#9e968a', '#332d26', '#61594e'],
  ['cool_paper', 'Cool Paper', 'neutral', '#e4e8ee', '#f2f5f9', '#d8dee8', '#1a202c', '#495466', '#939eb0', '#242e3d', '#4c596e'],

  // Studio (neutral obsidian/charcoal grounds where ONLY the accent brings color)
  ['nothing', 'Nothing', 'studio', '#09090b', '#141518', '#222429', '#f3f4f6', '#9ea1ad', '#575a66', '#eb5e65', '#d4d8e2'],
  ['vesper', 'Vesper', 'studio', '#101010', '#1a1a1a', '#282828', '#f0eee9', '#a8a6a1', '#615f5b', '#ffc799', '#8ce8d0'],
  ['kintsugi', 'Kintsugi', 'studio', '#0f0e0d', '#1a1917', '#282623', '#f0ebe3', '#a9a49c', '#635e57', '#e8be63', '#e07a64'],
  ['leica', 'Leica', 'studio', '#101114', '#1a1c21', '#272a32', '#eff1f5', '#a4a8b2', '#5c606b', '#e86972', '#dfb872'],
  ['dieter', 'Dieter', 'studio', '#141517', '#1f2124', '#2d3035', '#f0efe9', '#acb0b5', '#63676e', '#e0a94f', '#6bc48f'],
  ['field_op', 'Field OP', 'studio', '#151618', '#202226', '#2e3137', '#f0efe9', '#aeb2b9', '#656970', '#f08c4b', '#6ea8e0'],
  ['ronin', 'Ronin', 'studio', '#0e0f12', '#181a20', '#262932', '#f0eff4', '#a4a7b2', '#5c5f6b', '#e66c7a', '#e3c06b'],
  ['kyoto', 'Kyoto', 'studio', '#101114', '#1a1b20', '#282a32', '#efedf4', '#a7a7b3', '#5f5f6b', '#e089a2', '#7ca4db'],
  ['quartz', 'Quartz', 'studio', '#111314', '#1c1f21', '#2a2e31', '#edf1f2', '#a6aeb2', '#5e666a', '#67c2b6', '#e08a7e'],
  ['bonfire', 'Bonfire', 'studio', '#0d0e12', '#171920', '#242733', '#f0f2f8', '#9fa4b7', '#585d6e', '#7684ff', '#58c4b8'],
  ['yap', 'Yap', 'studio', '#0e0f12', '#181a1f', '#24272f', '#f0f1f5', '#a0a4b0', '#585c69', '#f5b841', '#5ec49e'],
  ['nordic_ink', 'Nordic Ink', 'studio', '#111419', '#1b2028', '#29303b', '#ecf1f7', '#a6b1bf', '#5e6978', '#7cb8d1', '#d6829b'],

  // Vivid Neon & Cyberpunk (bold chromatic grounds + electric dual accents)
  ['cyber', 'Cyberpunk 2077', 'neon', '#100826', '#1c1040', '#2b1a5e', '#f7f3ff', '#bfb3e6', '#69589e', '#ffe600', '#ff2a85'],
  ['synthwave', 'Synthwave 84', 'neon', '#1c0a38', '#2a1252', '#3d1c73', '#fdf2ff', '#d4b3e8', '#7e589e', '#ff47a3', '#00f5ff'],
  ['matrix', 'Matrix CRT', 'neon', '#041a0b', '#092b13', '#124220', '#e8fff0', '#8cd9a6', '#3d7d52', '#00ff66', '#9eff00'],
  ['vaporwave', 'Vaporwave', 'neon', '#14193d', '#202759', '#2e387a', '#f5f2ff', '#b5b8e8', '#6268a8', '#ff71ce', '#01cdfe'],
  ['acid', 'Acid Rave', 'neon', '#120624', '#200c3d', '#31155c', '#f5f7e8', '#b8c499', '#67734d', '#ccff00', '#b967ff'],
  ['bloodmoon', 'Blood Moon', 'neon', '#210509', '#360a11', '#4f121c', '#fff0f2', '#e0a4ad', '#8c4c57', '#ff4d6a', '#ff8533'],
  ['hyperblue', 'Hyper Cobalt', 'neon', '#051438', '#0b2259', '#143480', '#ebf5ff', '#9ec2eb', '#4b73a8', '#00e5ff', '#5c94ff'],
  ['solarflare', 'Solar Flare', 'neon', '#220d04', '#361708', '#4f240e', '#fff5eb', '#e0baa0', '#8f6448', '#ff8c1a', '#ffe033'],
  ['lasermagenta', 'Laser Magenta', 'neon', '#240622', '#380c36', '#52144f', '#fff0fe', '#dfa8db', '#8f528b', '#ff5ce1', '#9d6bff'],
  ['toxic', 'Radioactive', 'neon', '#0f1a05', '#1a2b0a', '#284012', '#f3ffe8', '#b2d494', '#638049', '#b8ff1a', '#00f5a0'],
  ['ultraviolet', 'Ultraviolet', 'neon', '#1b0b3b', '#2b1459', '#3e207d', '#f5efff', '#c4b0eb', '#725aa6', '#cf8aff', '#38e8ff'],
  ['outrun', 'Outrun Sunset', 'neon', '#210b26', '#34133b', '#4a1d54', '#fff0f5', '#deb0c4', '#8c5a70', '#ff6e72', '#ffbe3b'],
  ['arcade', 'Neon Arcade', 'neon', '#08122e', '#10204c', '#1b3270', '#ecfff8', '#99ccb9', '#4c806d', '#1affb2', '#ff4da6'],
  ['plasma', 'Plasma Core', 'neon', '#120c30', '#1e164d', '#2d2270', '#f0fbff', '#a8cbe0', '#587b94', '#24f0ff', '#ff4df0'],
  ['crimson', 'Crimson Neon', 'neon', '#1c0810', '#2e101c', '#451a2b', '#faedf1', '#d1a3b2', '#825262', '#ff6b85', '#ff2a55'],
  ['amber', 'CRT Amber', 'neon', '#140d04', '#241707', '#38250e', '#fbf2e2', '#d1b792', '#826a47', '#ffb732', '#ff7b1c'],

  // Rich Dark & Editorial Studio (distinct hue families, authentic developer & jewel tones)
  ['midnight', 'Royal Navy', 'dark', '#0b1530', '#14234a', '#1f3469', '#edf4ff', '#a6bce0', '#536c96', '#72b0ff', '#38e2ff'],
  ['emerald', 'Deep Emerald', 'dark', '#072119', '#0f3428', '#194a3a', '#e8fbf4', '#97c9b6', '#4a7d6a', '#34e89e', '#80ffdb'],
  ['velvet', 'Velvet Burgundy', 'dark', '#240c16', '#381423', '#501f33', '#fcf0f5', '#d9a9bc', '#8a596c', '#ff7aa8', '#ffb3c6'],
  ['abyss', 'Abyssal Teal', 'dark', '#062229', '#0d3540', '#174b59', '#e8f9fc', '#95c4cf', '#497a85', '#2ce6c8', '#64c8ff'],
  ['espresso', 'Espresso Roast', 'dark', '#21150f', '#332118', '#473024', '#faf0e8', '#d4b8a6', '#856957', '#f5a65b', '#ffd166'],
  ['forest', 'Everforest Moss', 'dark', '#232d27', '#303d35', '#3f4f45', '#eef6ef', '#b2c9b8', '#67806e', '#a7db8d', '#7ec8a5'],
  ['nord', 'Nordic Arctic', 'dark', '#242933', '#2e3440', '#3b4252', '#eceff4', '#b4c2d4', '#65758a', '#88c0d0', '#81a1c1'],
  ['dracula', 'Dracula', 'dark', '#282a36', '#343746', '#44475a', '#f8f8f2', '#bcc2db', '#6e7594', '#bd93f9', '#ff79c6'],
  ['mocha', 'Catppuccin Mocha', 'dark', '#1e1e2e', '#2a2a3e', '#383852', '#eff1fc', '#b4bcd9', '#646c8a', '#cba6f7', '#f5c2e7'],
  ['tokyonight', 'Tokyo Night', 'dark', '#1a1b26', '#24283b', '#333954', '#edf1ff', '#aab6db', '#5c688f', '#7aa2f7', '#bb9af7'],
  ['gruvbox', 'Gruvbox Warm', 'dark', '#282828', '#363230', '#48423f', '#fbf1c7', '#d5c4a1', '#877961', '#fabd2f', '#fe8019'],
  ['rosepine', 'Rosé Pine', 'dark', '#191724', '#26233a', '#35314f', '#f4f0ff', '#bfb8d9', '#70698c', '#ebbcba', '#c4a7e7'],
  ['kanagawa', 'Kanagawa Wave', 'dark', '#1f1f28', '#2a2a37', '#3a3a4c', '#dcd7ba', '#bab395', '#756f58', '#e6c384', '#7e9cd8'],
  ['monokai', 'Monokai Pro', 'dark', '#2d2a2e', '#3b373d', '#4d4850', '#fcfcfa', '#c7c1c9', '#7a747d', '#ffd866', '#ff6188'],
  ['solarized', 'Solarized Dark', 'dark', '#002b36', '#073642', '#104957', '#eef6f5', '#9ab8ba', '#4f7478', '#2ec4b6', '#d4a61e'],
  ['copper', 'Copper Patina', 'dark', '#122222', '#1c3333', '#294747', '#f0f7f6', '#a4c4c2', '#577a78', '#f29559', '#52d1c6'],
  ['plum', 'Royal Amethyst', 'dark', '#20102e', '#301945', '#442661', '#faf0ff', '#cdaed9', '#7f5e8c', '#e08bff', '#ff85c0'],
  ['tape', 'Warm Analog', 'dark', '#1e1812', '#2d241b', '#403428', '#f9f1e6', '#cbbba6', '#7d6e5c', '#ffa940', '#ffd666'],
  ['graphite', 'Titanium Frost', 'dark', '#1c2129', '#272e39', '#36404f', '#eff4fa', '#b0bccd', '#627082', '#7cc4ff', '#c2e0ff'],
  ['slate', 'Storm Slate', 'dark', '#19222d', '#243140', '#324357', '#eff5fc', '#adc0d4', '#5f748a', '#93c5fd', '#5eead4'],

  // Vibrant Light & Colored Pastels (distinct tonal identities)
  ['sakura', 'Sakura Blossom', 'light', '#fce8ef', '#fff5f8', '#f2d2de', '#261019', '#613c4b', '#b58d9d', '#b8185a', '#ff7aa8'],
  ['matcha', 'Matcha Cream', 'light', '#e6f1e4', '#f4faf2', '#d2e5cf', '#112418', '#3c5c47', '#8aa894', '#156c42', '#52b788'],
  ['frost', 'Arctic Sky', 'light', '#e4f0fb', '#f4f9ff', '#cde1f5', '#0d1b2e', '#3c5370', '#89a3bf', '#035fa1', '#38bdf8'],
  ['lavender', 'Lavender Mist', 'light', '#efe9fc', '#f9f6ff', '#dfd5f7', '#1d1333', '#4e406e', '#9d90bd', '#5e24c9', '#a78bfa'],
  ['peach', 'Peach Sorbet', 'light', '#fdece0', '#fff7f2', '#f4d6c2', '#29140a', '#664535', '#b89482', '#b33b0a', '#fb923c'],
  ['glacier', 'Mint Glacier', 'light', '#e1f5f3', '#f2fbfa', '#c8e8e5', '#0e2423', '#3b5e5d', '#86aba9', '#0c6b64', '#2dd4bf'],
  ['paper', 'Warm Parchment', 'light', '#f5eedf', '#fdfaf2', '#e6dac3', '#1f1810', '#594e3f', '#a89a87', '#a63e0d', '#d97706'],
  ['linen', 'Terracotta Linen', 'light', '#f2e7dc', '#fbf5ef', '#e3d1c0', '#24160e', '#5e493d', '#ad9687', '#9e3310', '#e06d3b'],
  ['sand', 'Desert Sand', 'light', '#eee4d1', '#f9f4ea', '#dfd0b4', '#21190e', '#594c39', '#a89982', '#8a4610', '#ca8a04'],
  ['sollight', 'Solarized Light', 'light', '#fdf6e3', '#fffdf5', '#eee5cc', '#15292e', '#4c5f63', '#9db0b2', '#0d6e67', '#b45309'],
  ['lemon', 'Lemon Butter', 'light', '#fbf5d8', '#fffdf0', '#eee4b8', '#241c09', '#5e5232', '#b0a27b', '#965005', '#eab308'],
  ['rosequartz', 'Rose Quartz', 'light', '#f8e2e8', '#fff2f5', '#ecc9d3', '#291018', '#663c49', '#b88c99', '#b51238', '#f43f5e'],
  ['periwinkle', 'Periwinkle Sky', 'light', '#e6ebfc', '#f4f6ff', '#d0daf7', '#131736', '#434a78', '#9098c4', '#3430a3', '#6366f1'],
  ['nordlight', 'Nordic Snow', 'light', '#e5e9f0', '#f4f6fa', '#d4dce8', '#1d2430', '#485569', '#94a2b8', '#265c8f', '#5e81ac'],
  ['swiss', 'Swiss Mono', 'light', '#ececec', '#fafafa', '#dcdcdc', '#111111', '#4f4f54', '#9e9ea3', '#111111', '#52525b'],
  ['sage', 'Botanical Sage', 'light', '#e5ece5', '#f3f7f3', '#d2dfd2', '#162419', '#455949', '#91a695', '#23613e', '#6b9080'],
  ['sunsetlight', 'Sunset Apricot', 'light', '#fce5da', '#fff4ef', '#f2cfbf', '#291217', '#66404a', '#b88f9a', '#ab1864', '#f97316'],
];

export const THEME_MODES = new Set([
  'native',
  'adaptive',
  'charcoal',
  'oled',
  'light',
  'custom',
  ...EXTRA_THEME_SPECS.map((t) => t[0]),
]);

export const LIGHT_THEMES = new Set([
  'light',
  ...EXTRA_THEME_SPECS.filter((t) => hexLuminance(t[3]) > 0.42).map((t) => t[0]),
]);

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
  glassIntensity: 'soundcloud.tempo.glassIntensity',
  prismColors: 'soundcloud.tempo.prismColors',
  artworkGlass: 'soundcloud.tempo.artworkGlass',
  artworkColor: 'soundcloud.tempo.artworkColor',
  avatarColor: 'soundcloud.tempo.avatarColor',
  customTheme: 'soundcloud.tempo.customTheme',
  solidPlayer: 'soundcloud.tempo.solidPlayer',
  oilSpill: 'soundcloud.tempo.oilSpill',
  uiRevamp: 'soundcloud.tempo.uiRevamp',
  hideUpsells: 'soundcloud.tempo.hideUpsells',
  focusFeed: 'soundcloud.tempo.focusFeed',
  ambientGlow: 'soundcloud.tempo.ambientGlow',
});

export const ACCENT_PALETTE = Object.freeze({
  orange: { dark: '#ff5500', darkRgb: '255,85,0', light: '#b23c00', lightRgb: '178,60,0' },
  white: { dark: '#f4f4f5', darkRgb: '244,244,245', light: '#111827', lightRgb: '17,24,39' },
  cyan: { dark: '#38bdf8', darkRgb: '56,189,248', light: '#0052cc', lightRgb: '0,82,204' },
  amber: { dark: '#ff9f1c', darkRgb: '255,159,28', light: '#b45309', lightRgb: '180,83,9' },
  rose: { dark: '#ff5c8a', darkRgb: '255,92,138', light: '#be123c', lightRgb: '190,18,60' },
  mint: { dark: '#2ee6a6', darkRgb: '46,230,166', light: '#047857', lightRgb: '4,120,87' },
});

export function returnSitePalette(website, win) {
  const { pathname, hash } = win.location;
  if (!website || pathname !== '/discover' || !/^#sct-theme=[a-f0-9]{32}$/.test(hash)) return false;
  try {
    const target = new URL(website);
    target.hash = hash + '.' + savedSitePalette(win.localStorage);
    win.location.replace(target.href);
    return true;
  } catch {
    return false;
  }
}

// The website gets four validated colors, never the settings object.
export function savedSitePalette(storage) {
  const mode = storage.getItem(APPEARANCE_KEYS.mode);
  const preset = EXTRA_THEME_MAP.get(mode);
  const custom = mode === 'custom' && readCustomTheme(storage);
  const light = custom ? custom.isLight : LIGHT_THEMES.has(mode);
  const base = mode === 'oled' ? 'oled' : light ? 'light' : 'charcoal';
  const fallback = paletteColors(sitePalettes[base]);
  const override = ACCENT_PALETTE[storage.getItem(APPEARANCE_KEYS.accent)];
  return [
    custom?.ground || preset?.[3] || fallback.ground,
    custom?.surface || preset?.[4] || fallback.surface,
    override?.[light ? 'light' : 'dark'] || custom?.accent || preset?.[9] || fallback.accent,
    custom?.accent2 || preset?.[10] || fallback.secondary,
  ].map(c => c.slice(1)).join('').toLowerCase();
}

export function lightThemeSelector(attribute) {
  return `html:is(${[...LIGHT_THEMES].map((m) => `[${attribute}="${m}"]`).join(',')},[data-tempo-light-theme="true"])`;
}

export function themeScopeSelector(attribute) {
  return `html[${attribute}]`;
}

const EXTRA_THEME_MAP = new Map(EXTRA_THEME_SPECS.map((entry) => [entry[0], entry]));
const EXTRA_VAR_KEYS = ['--_1', '--_2', '--_3', '--_4', '--_5', '--_6', '--_7', '--tempo-theme-accent2'];

export function applyExtraThemeVars(target, mode, customTheme = null) {
  if (!target?.style) return;
  if (mode === 'custom') {
    const c = normalizeCustomTheme(customTheme);
    const vals = [
      hexToRgbStr(c.ground),
      c.surface,
      hexToRgbStr(c.raised),
      hexToRgbStr(c.ink),
      hexToRgbStr(c.muted),
      c.line,
      hexToRgbStr(c.accent),
      c.accent2,
    ];
    for (let i = 0; i < EXTRA_VAR_KEYS.length; i++) {
      target.style.setProperty?.(EXTRA_VAR_KEYS[i], vals[i]);
    }
    return;
  }
  const spec = EXTRA_THEME_MAP.get(mode);
  if (!spec) {
    if (typeof target.style.removeProperty === 'function') {
      for (const k of EXTRA_VAR_KEYS) target.style.removeProperty(k);
    }
    if (mode === 'oled' || mode === 'charcoal') {
      target.style.setProperty?.('--tempo-theme-accent2', '#ff9248');
    } else if (mode === 'light') {
      target.style.setProperty?.('--tempo-theme-accent2', '#f97316');
    }
    return;
  }
  const [, , , ground, surface, raised, ink, muted, line, accent, accent2] = spec;
  const vals = [
    hexToRgbStr(ground),
    surface,
    hexToRgbStr(raised),
    hexToRgbStr(ink),
    hexToRgbStr(muted),
    line,
    hexToRgbStr(accent),
    accent2,
  ];
  for (let i = 0; i < EXTRA_VAR_KEYS.length; i++) {
    target.style.setProperty?.(EXTRA_VAR_KEYS[i], vals[i]);
  }
}

export const THEME_CATALOG = Object.freeze([
  { id: 'native', name: 'SoundCloud', category: 'dynamic', ground: '#111113', surface: '#1d1d21', raised: '#2b2b30', ink: '#f4f4f6', muted: '#a1a1aa', line: '#52525b', accent: '#ff5500', accent2: '#ff8a3d', isLight: false },
  { id: 'adaptive', name: 'Adaptive', category: 'dynamic', ground: '#0b0d14', surface: '#141722', raised: '#212636', ink: '#f2f4f8', muted: '#a8b0c2', line: '#596278', accent: '#89a8ff', accent2: '#f472b6', isLight: false },
  { id: 'charcoal', name: 'Charcoal', category: 'neutral', ground: '#111111', surface: '#202020', raised: '#303030', ink: '#f4f4f4', muted: '#b2b2b2', line: '#767676', accent: '#ff5500', accent2: '#ff8533', isLight: false },
  { id: 'oled', name: 'Pure OLED', category: 'neutral', ground: '#000000', surface: '#0b0b0b', raised: '#171717', ink: '#f4f4f4', muted: '#b2b2b2', line: '#656565', accent: '#ff5500', accent2: '#ff9248', isLight: false },
  { id: 'light', name: 'Classic Light', category: 'light', ground: '#f4f4f4', surface: '#ffffff', raised: '#e8e8e8', ink: '#171717', muted: '#555555', line: '#999999', accent: '#b23c00', accent2: '#f97316', isLight: true },
  { id: 'custom', name: 'Custom Theme', category: 'custom', ground: '#0f1014', surface: '#191b22', raised: '#272a34', ink: '#f2f4f8', muted: '#a4aab8', line: '#5c6270', accent: '#ff5500', accent2: '#38bdf8', isLight: false },
  ...EXTRA_THEME_SPECS.map(([id, name, category, ground, surface, raised, ink, muted, line, accent, accent2]) => ({
    id,
    name,
    category,
    ground,
    surface,
    raised,
    ink,
    muted,
    line,
    accent,
    accent2,
    isLight: hexLuminance(ground) > 0.42,
  })),
]);

export function buildExtraThemeCss(scope, attribute) {
  const lightSel = lightThemeSelector(attribute);
  const extraSel = `html[${attribute}]:not(:is([${attribute}="charcoal"],[${attribute}="oled"],[${attribute}="light"],[${attribute}="adaptive"]))`;
  const extraMap = `${extraSel}{--tempo-page-ground:rgb(var(--_1));--tempo-page-ground-rgb:var(--_1);--tempo-page-surface:var(--_2);--tempo-page-raised:rgb(var(--_3));--tempo-page-raised-rgb:var(--_3);--tempo-page-ink:rgb(var(--_4));--tempo-page-ink-rgb:var(--_4);--tempo-page-muted:rgb(var(--_5));--tempo-page-muted-rgb:var(--_5);--tempo-page-line:var(--_6);--tempo-page-accent:rgb(var(--_7));--tempo-page-accent-rgb:var(--_7)}`;

  const darkAccents = Object.entries(ACCENT_PALETTE)
    .map(
      ([name, pair]) =>
        `html[data-tempo-accent="${name}"]{--tempo-page-accent:${pair.dark};--tempo-page-accent-rgb:${pair.darkRgb};}`,
    )
    .join('\n');
  const lightAccents = `${lightSel}{color-scheme:light;${Object.entries(ACCENT_PALETTE)
    .map(
      ([name, pair]) =>
        `&[data-tempo-accent="${name}"]{--tempo-page-accent:${pair.light};--tempo-page-accent-rgb:${pair.lightRgb};}`,
    )
    .join('')}}`;
  const accentRules = `${darkAccents}\n${lightAccents}`;

  return `${extraMap}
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

export function buildAppearanceStylesheet(attribute) {
  const marks = [
    [38, 72, 'diamond', 0.7, 0],
    [184, 126, 'ray', 1.55, 12],
    [346, 44, 'pair', 0.8, 30],
    [594, 118, 'diamond', 0.65, 0],
    [826, 64, 'ray', 0.8, 0],
    [912, 228, 'diamond', 0.8, 0],
    [68, 318, 'ray', 0.7, 18],
    [262, 246, 'diamond', 0.8, 0],
    [458, 198, 'pair', 0.6, -24],
    [718, 286, 'ray', 1.65, 0],
    [846, 398, 'diamond', 0.65, 0],
    [144, 480, 'pair', 0.7, 15],
    [364, 386, 'ray', 0.75, 40],
    [540, 454, 'diamond', 0.7, 0],
    [64, 640, 'ray', 1.1, 0],
    [282, 598, 'diamond', 0.65, 0],
    [462, 714, 'ray', 0.65, 24],
    [668, 580, 'pair', 0.8, -18],
    [872, 678, 'ray', 1.5, 10],
    [170, 776, 'diamond', 0.8, 0],
    [610, 794, 'diamond', 0.6, 0],
    [776, 758, 'ray', 0.6, 45],
  ];
  const renderMark = ([x, y, shape, scale, rotation]) =>
    `<use href="#${shape}" transform="translate(${x} ${y})${rotation ? ` rotate(${rotation})` : ''} scale(${scale})"/>`;
  const coolMarks = marks.filter((_, i) => i % 3).map(renderMark).join('');
  const warmMarks = marks.filter((_, i) => !(i % 3)).map(renderMark).join('');
  const stars = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="840" viewBox="0 0 960 840"><defs><path id="ray" d="M0-4 .7-1 3.5 0 .7.8 0 4.5-.7.8-3.5 0-.7-1Z"/><path id="diamond" d="M0-1.8 1.1 0 0 1.8-1.1 0Z"/><g id="pair"><circle r=".85"/><path d="M4-3.5 4.65-2.5 4-1.5 3.35-2.5Z"/></g></defs><g fill="#c1ccdf" opacity=".32">${coolMarks}</g><g fill="#ece2d1" opacity=".27">${warmMarks}</g></svg>`;
  const dust = Array.from({ length: 34 }, (_, i) => {
    const x = (47 + i * 173 + i * i * 19) % 960;
    const y = (73 + i * 257 + i * i * 11) % 840;
    return `<circle cx="${x}" cy="${y}" r="${i % 7 === 0 ? 1.15 : 0.65}"/>`;
  }).join('');
  const distantStars = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="840" viewBox="0 0 960 840"><g fill="#c1ccdf" opacity=".24">${dust}</g></svg>`;
  const encodeSvg = (src) =>
    src
      .replaceAll('#', '%23')
      .replaceAll('"', '%22')
      .replaceAll('<', '%3C')
      .replaceAll('>', '%3E');
  const buttonTokens = [
    ['primary', 'var(--_i)', 'var(--_g)', 'var(--_r)', 'var(--_i)'],
    ['secondary', 'var(--_r)', 'var(--_i)', 'var(--_s)', 'var(--_a)'],
    ['tertiary', 'transparent', 'var(--_i)', 'transparent', 'var(--_a)'],
  ]
    .flatMap(([name, bg, fg, selBg, selFg]) =>
      [
        ['background-color', bg],
        ['font-color', fg],
        ['hover-font-color', fg],
        ['disabled-background-color', bg],
        ['disabled-font-color', fg],
        ['selected-background-color', selBg],
        ['selected-font-color', selFg],
        ['selected-hover-font-color', selFg],
        ['selected-active-background-color', selBg],
        ['selected-active-font-color', selFg],
        ['loading-background-color', bg],
        ['loading-font-color', fg],
        ['loading-icon-color', fg],
        ['active-background-color', bg],
        ['active-font-color', fg],
      ].map(([state, value]) => `--button-${name}-${state}:${value};`),
    )
    .join('');
  const linkTokens = [
    ['standard', 'var(--_a)', 'var(--_a)'],
    ['primary', 'var(--_i)', 'var(--_a)'],
    ['secondary', 'var(--_m)', 'var(--_i)'],
  ]
    .flatMap(([name, fg, hover]) =>
      [
        ['color', fg],
        ['hover-color', hover],
        ['active-color', hover],
        ['disabled-color', 'var(--_m)'],
        ['focus-box-shadow', '0 0 0 2px var(--_a)'],
      ].map(([state, value]) => `--link-${name}-${state}:${value};`),
    )
    .join('');
  const muiTokens = [
    ['background-default', 'var(--_g)'],
    ['background-paper', 'var(--_s)'],
    ['background-tonal', 'var(--_s)'],
    ['background-dark', 'var(--_s)'],
    ['background-low', 'var(--_r)'],
    ['background-mid', 'var(--_r)'],
    ['background-high', 'var(--_r)'],
    ['background-contrast', 'var(--_i)'],
    ['common-background', 'var(--_g)'],
    ['common-onBackground', 'var(--_i)'],
    ['text-primary', 'var(--_i)'],
    ['text-secondary', 'var(--_m)'],
    ['text-disabled', 'var(--_m)'],
    ['text-icon', 'var(--_m)'],
    ['primary-main', 'var(--_i)'],
    ['primary-dark', 'var(--_m)'],
    ['primary-light', 'var(--_m)'],
    ['primary-contrastText', 'var(--_g)'],
    ['primary-hover', 'var(--_h)'],
    ['secondary-main', 'var(--_m)'],
    ['secondary-contrastText', 'var(--_i)'],
    ['secondary-outlinedBorder', 'var(--_b)'],
    ['secondary-hover', 'var(--_h)'],
    ['contrast-contrastText', 'var(--_i)'],
    ['contrast-outlinedBorder', 'var(--_b)'],
    ['contrast-main', 'var(--_b)'],
    ['contrast-hover', 'var(--_i)'],
    ['contrast-enabledFill', 'var(--_h)'],
    ['contrast-hoverFill', 'var(--_b)'],
    ['brand-main', 'var(--_a)'],
    ['link-main', 'var(--_a)'],
    ['link-light', 'var(--_a)'],
    ['link-dark', 'var(--_a)'],
    ['divider', 'var(--_b)'],
    ['components-divider-main', 'var(--_b)'],
    ['border-main', 'var(--_b)'],
    ['border-strong', 'var(--_b)'],
    ['border-subtle', 'var(--_h)'],
    ['action-active', 'var(--_i)'],
    ['action-secondary', 'var(--_m)'],
    ['action-hover', 'var(--_h)'],
    ['action-selected', 'var(--_b)'],
    ['components-input-outlined-enabledBorder', 'var(--_b)'],
    ['components-input-outlined-hoverBorder', 'var(--_i)'],
  ]
    .map(([name, value]) => `--mui-palette-${name}:${value};`)
    .join('');
  const scope = themeScopeSelector(attribute);
  return `
      @media (forced-colors: none) {
        ${scope} {
          --tempo-page-ink: #f4f4f4;
          --tempo-page-ink-rgb: 244,244,244;
          --tempo-page-muted: #b2b2b2;
          --tempo-page-muted-rgb: 178,178,178;
          --tempo-page-line: #767676;
          --tempo-page-accent: #ff5500;
          --tempo-page-accent-rgb: 255,85,0;
          color-scheme: dark;
          &, & body {
            --_g:var(--tempo-page-ground);--_s:var(--tempo-page-surface);--_r:var(--tempo-page-raised);--_i:var(--tempo-page-ink);--_m:var(--tempo-page-muted);--_a:var(--tempo-page-accent);--_b:rgba(var(--tempo-page-ink-rgb),.18);--_h:rgba(var(--tempo-page-ink-rgb),.08);
            --surface-color:var(--_g);--surface-rgb:var(--tempo-page-ground-rgb);--primary-color:var(--_i);--primary-rgb:var(--tempo-page-ink-rgb);--secondary-color:var(--_m);--secondary-rgb:var(--tempo-page-muted-rgb);--highlight-color:var(--_r);--highlight-rgb:var(--tempo-page-raised-rgb);--special-color:var(--_a);--special-rgb:var(--tempo-page-accent-rgb);--background-surface-color:var(--_g);--background-highlight-color:var(--_r);--font-primary-color:var(--_i);--font-secondary-color:var(--_m);--font-special-color:var(--_a);--font-link-color:var(--_a);--link-color:var(--_a);--link-rgb:var(--tempo-page-accent-rgb);
            ${buttonTokens}${linkTokens}${muiTokens}
            --button-focused-box-shadow:0 0 0 2px var(--_a) inset;--input-default-background-color:var(--_r);--input-default-border-color:var(--tempo-page-line);--input-default-font-color:var(--_i);--input-placeholder-background-color:var(--_r);--input-placeholder-border-color:var(--tempo-page-line);--input-placeholder-font-color:var(--_m);--input-focused-background-color:var(--_r);--input-focused-border-color:var(--_a);--input-focused-font-color:var(--_i);--input-invalid-background-color:var(--_r);--input-invalid-font-color:var(--_i);--input-disabled-background-color:var(--_r);--input-disabled-font-color:var(--_m);
            background-color: var(--tempo-page-ground) !important;
            color: var(--tempo-page-ink);
            scrollbar-color: var(--tempo-page-line) var(--tempo-page-ground);
          }
          & body { isolation: isolate; }
          .soundcloud-tempo-starfield { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; contain: strict; }
          .soundcloud-tempo-stars { position: absolute; inset: -32px; background-image: url("data:image/svg+xml,${encodeSvg(stars)}"); background-size: 960px 840px; background-repeat: repeat; background-position: 32px 32px; transform: translate3d(0,0,0); }
          .soundcloud-tempo-stars--distant { background-image: url("data:image/svg+xml,${encodeSvg(distantStars)}"); }
          .l-container { background-color: transparent; }
          .header,.header__inner,.playControls,.playControls__inner,.playControls__bg { background-color: var(--tempo-page-surface) !important; border-color: var(--tempo-page-line); color: var(--tempo-page-ink); }
          .playControls { --button-secondary-background-color: var(--tempo-page-surface); --button-secondary-disabled-background-color: var(--tempo-page-surface); --button-secondary-active-background-color: var(--tempo-page-surface); --button-secondary-loading-background-color: var(--tempo-page-surface); }
          .playbackSoundBadge__titleLink,.playbackTimeline__timePassed,.playbackTimeline__duration,.volume__button { color: var(--tempo-page-ink); }
          .playbackSoundBadge__lightLink { color: var(--tempo-page-muted); opacity: 1 !important; }
          .playbackTimeline__progressBar { background-color: var(--tempo-page-accent) !important; }
          .playbackTimeline__progressBackground { background-color: var(--tempo-page-line); }
          section[aria-label="Track header"] { background: var(--tempo-page-surface) !important; color: var(--tempo-page-ink) !important; }
          & body::selection { color: var(--tempo-page-ground); background-color: var(--tempo-page-accent); }
        }
        html[${attribute}="charcoal"]{--tempo-page-ground: #111;--tempo-page-ground-rgb:17,17,17;--tempo-page-surface:#202020;--tempo-page-raised:#303030;--tempo-page-raised-rgb:48,48,48;}
        html[${attribute}="oled"]{--tempo-page-ground: #000;--tempo-page-ground-rgb:0,0,0;--tempo-page-surface:#0b0b0b;--tempo-page-raised:#171717;--tempo-page-raised-rgb:23,23,23;}
        html[${attribute}="light"]{--tempo-page-ground: #f4f4f4;--tempo-page-ground-rgb:244,244,244;--tempo-page-surface:#fff;--tempo-page-raised:#e8e8e8;--tempo-page-raised-rgb:232,232,232;--tempo-page-ink:#171717;--tempo-page-ink-rgb:23,23,23;--tempo-page-muted:#555;--tempo-page-muted-rgb:85,85,85;--tempo-page-accent: #b23c00;--tempo-page-accent-rgb:178,60,0;color-scheme: light;}
        ${buildExtraThemeCss(scope, attribute)}
        ${lightThemeSelector(attribute)} .soundcloud-tempo-stars {
          background-image: url("data:image/svg+xml,${encodeSvg(stars.replaceAll('#c1ccdf', '#555').replaceAll('#ece2d1', '#666'))}");
        }
        ${lightThemeSelector(attribute)} .soundcloud-tempo-stars--distant {
          background-image: url("data:image/svg+xml,${encodeSvg(distantStars.replaceAll('#c1ccdf', '#555'))}");
        }
      }
      @media (forced-colors: active) {
        html[${attribute}] .soundcloud-tempo-starfield { display: none; }
      }
    `.replace(/\n\s+/g, '\n');
}

const PALETTE_KEYS = {
  'adaptive-accent': 'accent', 'adaptive-accent-rgb': 'accentRgb',
  'adaptive-ground': 'ground', 'adaptive-ground-rgb': 'groundRgb',
  'adaptive-surface': 'surface', 'adaptive-raised': 'raised',
  'adaptive-raised-rgb': 'raisedRgb', 'adaptive-ink': 'ink',
  'adaptive-ink-rgb': 'inkRgb', 'adaptive-muted': 'muted',
  'adaptive-muted-rgb': 'mutedRgb', 'adaptive-line': 'line',
  'ambient-rgb': 'accentRgb', 'ambient-rgb-2': 'accent2Rgb',
};

export function applyCoverPalette(target, palette) {
  if (!target?.style) return;
  for (const [suffix, key] of Object.entries(PALETTE_KEYS)) {
    const value = palette?.[key] || (key === 'accent2Rgb' && palette?.accentRgb);
    if (value) target.style.setProperty?.('--tempo-' + suffix, value);
    else target.style.removeProperty?.('--tempo-' + suffix);
  }
}
