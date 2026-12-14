export const sitePalettes = {
  charcoal: '111111202020ff5500ff9248',
  light: 'f7f7f5ffffffb33b00f97316',
  oled: '0000000b0b0bff5500ff9248',
};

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

export function renderKey(code, palette) {
  return isPalette(palette)
    ? 'discord-render-v2:' + palette + ':' + code
    : 'discord-render-v1:' + code;
}
