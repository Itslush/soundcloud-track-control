import {
  isPalette,
  paletteColors,
} from '../../../src/sharing/share-palette.js';
const key = 'soundcloud.tempo.siteTheme';
const buttons =
  document.querySelectorAll<HTMLButtonElement>('[data-site-theme]');
const status = document.querySelector('#site-theme-status');

const root = document.documentElement;
const matchButton = document.querySelector<HTMLButtonElement>('#match-plugin');
const pending = key + '.request';
const forced = matchMedia('(forced-colors: active)');
let current: string | null | undefined;
const vars = new Set(['ground']);

function luminance(hex: string) {
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const n = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return (
      sum + weight * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}
function paletteStyle(value: string) {
  const { ground, surface, accent, secondary } = paletteColors(value);
  const light = luminance(ground) > 0.179;
  const ink = light ? '#000000' : '#ffffff';
  const mix = (a: string, b: string, ratio: number) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          parseInt(a.slice(i, i + 2), 16) * (1 - ratio) +
            parseInt(b.slice(i, i + 2), 16) * ratio,
        )
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const contrast = (a: string, b: string) => {
    const x = luminance(a) + 0.05,
      y = luminance(b) + 0.05;
    return Math.max(x / y, y / x);
  };
  const panel = contrast(surface, ink) >= 5 ? surface : ground;
  const readable = (hex: string) => {
    for (let i = 0; i < 20; i++) {
      const c = mix(hex, ink, i / 20);
      if (Math.min(contrast(c, ground), contrast(c, panel)) >= 4.5) return c;
    }
    return ink;
  };
  const color = readable(accent);
  const muted = readable(mix(ground, ink, 0.64));
  return {
    light,
    colors: {
      ground,
      surface: panel,
      raised: mix(panel, ink, 0.05),
      ink,
      muted,
      line: mix(ground, ink, 0.22),
      control: muted,
      track: muted,
      'control-hover': ink,
      accent: color,
      'accent-hover': mix(color, ink, 0.17),
      'on-accent': luminance(color) > 0.179 ? '#000000' : '#ffffff',
      'star-cool': secondary,
      'star-warm': color,
      'graph-label': muted,
      'graph-grid': mix(panel, ink, 0.28),
      'node-outline': ink,
    },
  };
}

function applyTheme(value: string | null | undefined) {
  current = value;
  for (const name of vars) root.style.removeProperty('--' + name);
  delete root.dataset.palette;
  let theme = value === 'light' || value === 'oled' ? value : 'charcoal';
  if (isPalette(value)) {
    root.dataset.palette = value;
    const palette = paletteStyle(value);
    theme = palette.light
      ? 'light'
      : value.startsWith('000000')
        ? 'oled'
        : 'charcoal';
    if (!forced.matches)
      for (const [name, color] of Object.entries(palette.colors)) {
        vars.add(name);
        root.style.setProperty('--' + name, color);
      }
  }
  matchButton?.setAttribute('aria-pressed', String(isPalette(value)));
  document.documentElement.dataset.theme = theme;
  for (const button of buttons)
    button.setAttribute(
      'aria-pressed',
      String(!isPalette(value) && button.dataset.siteTheme === theme),
    );
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      'content',
      getComputedStyle(document.documentElement)
        .getPropertyValue('--ground')
        .trim(),
    );
  return theme;
}

document
  .querySelector('#site-theme-status')
  ?.closest('details')
  ?.removeAttribute('hidden');
applyTheme(root.dataset.palette || root.dataset.theme);
forced.addEventListener('change', () => applyTheme(current));
matchButton?.addEventListener('click', () => {
  try {
    const token = crypto.randomUUID().replaceAll('-', '');
    localStorage.setItem(pending, token);
    window.open(
      'https://soundcloud.com/discover#sct-theme=' + token,
      '_blank',
      'noopener,noreferrer',
    );
    if (status) status.textContent = 'Checking SoundCloud in a new tab…';
    window.setTimeout(() => {
      if (localStorage.getItem(pending) !== token) return;
      localStorage.removeItem(pending);
      if (status)
        status.textContent =
          'Allow pop-ups and check that Track Control is up to date on SoundCloud.';
    }, 20000);
  } catch {
    if (status)
      status.textContent = 'Allow browser storage to import your colors.';
  }
});
const reply = /^#sct-theme=([a-f0-9]{32})\.([a-f0-9]{24})$/.exec(location.hash);
if (reply) {
  history.replaceState(null, '', location.pathname);
  try {
    if (localStorage.getItem(pending) === reply[1]) {
      localStorage.setItem(key, reply[2]);
      localStorage.removeItem(pending);
      applyTheme(reply[2]);
      window.close();
    }
  } catch {}
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    const theme = applyTheme(button.dataset.siteTheme);
    try {
      localStorage.removeItem(pending);
      localStorage.setItem(key, theme);
      if (status) status.textContent = '';
    } catch {
      if (status)
        status.textContent =
          'Changed for this visit. Your browser could not save the theme.';
    }
  });
}
window.addEventListener('storage', (event) => {
  if (event.key === pending && event.newValue === null && status)
    status.textContent = '';
  if (event.key === key || event.key === null)
    applyTheme(event.key === null ? null : event.newValue);
});
