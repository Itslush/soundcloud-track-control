export const sitePalettes = {
  charcoal: '111111202020ff5500ff9248',
  light: 'f7f7f5ffffffb33b00f97316',
  oled: '0000000b0b0bff5500ff9248',
};

const VALID_GLASS = new Set(['crystal', 'prism', 'dome', 'frost']);

export function isPalette(value) {
  return typeof value === 'string' && /^[a-f0-9]{24}$/.test(value);
}

export function paletteColors(value) {
  const hex = isPalette(value) ? value : sitePalettes.charcoal;
  const [ground, surface, accent, secondary] = hex
    .match(/.{6}/g)
    .map((part) => '#' + part);
  return { ground, surface, accent, secondary };
}

export function normalizeCardStyle(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      solidPlayer: false,
      artworkGlass: false,
      artworkColor: false,
      glassStyle: 'crystal',
      glassIntensity: 100,
    };
  }
  const intensity = Number(raw.glassIntensity);
  return {
    solidPlayer: Boolean(raw.solidPlayer),
    artworkGlass: Boolean(raw.artworkGlass),
    artworkColor: Boolean(raw.artworkColor),
    glassStyle: VALID_GLASS.has(raw.glassStyle) ? raw.glassStyle : 'crystal',
    glassIntensity: Number.isFinite(intensity)
      ? Math.max(0, Math.min(200, Math.round(intensity)))
      : 100,
  };
}

export function cardStyleKey(raw) {
  const s = normalizeCardStyle(raw);
  if (
    !s.solidPlayer &&
    !s.artworkGlass &&
    !s.artworkColor &&
    s.glassStyle === 'crystal' &&
    s.glassIntensity === 100
  ) {
    return '';
  }
  return `s${s.solidPlayer ? 1 : 0}-g${s.artworkGlass ? 1 : 0}-c${s.artworkColor ? 1 : 0}-${s.glassStyle}-${s.glassIntensity}`;
}

export function renderKey(code, palette, style) {
  const stylePart = cardStyleKey(style);
  const base = isPalette(palette)
    ? 'discord-render-v3:' + palette + ':' + code
    : 'discord-render-v1:' + code;
  return stylePart ? base + ':' + stylePart : base;
}
