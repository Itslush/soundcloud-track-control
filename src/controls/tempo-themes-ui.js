import {
  DEFAULT_CUSTOM_THEME,
  THEME_CATALOG,
} from '../appearance/soundcloud-themes.js';
import { initColorPicker } from './tempo-color-picker.js';

const COUNTS = {
  all: THEME_CATALOG.length,
  neutral: THEME_CATALOG.filter((t) => t.category === 'neutral').length,
  studio: THEME_CATALOG.filter((t) => t.category === 'studio').length,
  dark: THEME_CATALOG.filter((t) => t.category === 'dark').length,
  light: THEME_CATALOG.filter((t) => t.category === 'light').length,
  neon: THEME_CATALOG.filter((t) => t.category === 'neon').length,
  dynamic: THEME_CATALOG.filter((t) => t.category === 'dynamic').length,
};

export function themesPanelMarkup() {
  const cards = THEME_CATALOG.map(
    (t) => `<label
      class="theme-card"
      data-theme-id="${t.id}"
      data-theme-cat="${t.category}"
      style="--tp-ground:${t.ground};--tp-surface:${t.surface};--tp-raised:${t.raised};--tp-ink:${t.ink};--tp-muted:${t.muted};--tp-accent:${t.accent};--tp-accent2:${t.accent2 || t.accent};"
    >
      <input type="radio" name="appearance" value="${t.id}"${t.id === 'native' ? ' checked' : ''} />
      <span class="theme-card-thumb" aria-hidden="true">
        <span class="theme-card-rail"></span>
        <span class="theme-card-body">
          <span class="theme-card-dots"><i></i><i></i><i></i></span>
          <span class="theme-card-dock"></span>
        </span>
      </span>
      <span class="theme-card-foot">
        <span class="theme-card-name">${t.name}</span>
        <span class="theme-card-swatches" aria-hidden="true"><i class="sw-1"></i><i class="sw-2"></i></span>
      </span>
    </label>`,
  ).join('');

  return `
    <section
      id="settings-panel-themes"
      class="settings-panel themes-settings"
      role="tabpanel"
      aria-labelledby="tab-themes"
      data-settings-panel="themes"
      hidden
    >
      <div class="theme-toolbar">
        <div class="theme-cats" role="group" aria-label="Filter themes">
          <button class="theme-cat-btn" type="button" data-theme-filter="all" aria-pressed="true">All <small>${COUNTS.all}</small></button>
          <button class="theme-cat-btn" type="button" data-theme-filter="neutral" aria-pressed="false">Neutral <small>${COUNTS.neutral}</small></button>
          <button class="theme-cat-btn" type="button" data-theme-filter="studio" aria-pressed="false">Studio <small>${COUNTS.studio}</small></button>
          <button class="theme-cat-btn" type="button" data-theme-filter="dark" aria-pressed="false">Dark <small>${COUNTS.dark}</small></button>
          <button class="theme-cat-btn" type="button" data-theme-filter="light" aria-pressed="false">Light <small>${COUNTS.light}</small></button>
          <button class="theme-cat-btn" type="button" data-theme-filter="neon" aria-pressed="false">Neon <small>${COUNTS.neon}</small></button>
          <button class="theme-cat-btn" type="button" data-theme-filter="dynamic" aria-pressed="false">Dynamic <small>${COUNTS.dynamic}</small></button>
        </div>
      </div>
      <div class="custom-theme-studio" hidden>
        <div class="custom-theme-head">
          <span class="custom-theme-title">Custom theme palette</span>
          <button id="custom-theme-reset" class="custom-theme-reset" type="button">Reset</button>
        </div>
        <div class="custom-theme-swatches">
          <label class="swatch-field"><span>Ground</span><input id="custom-theme-ground" type="color" value="${DEFAULT_CUSTOM_THEME.ground}" aria-label="Custom theme ground color" /></label>
          <label class="swatch-field"><span>Surface</span><input id="custom-theme-surface" type="color" value="${DEFAULT_CUSTOM_THEME.surface}" aria-label="Custom theme surface color" /></label>
          <label class="swatch-field"><span>Accent</span><input id="custom-theme-accent" type="color" value="${DEFAULT_CUSTOM_THEME.accent}" aria-label="Custom theme accent color" /></label>
          <label class="swatch-field"><span>Glow 2</span><input id="custom-theme-accent2" type="color" value="${DEFAULT_CUSTOM_THEME.accent2}" aria-label="Custom theme secondary accent" /></label>
        </div>
      </div>
      <label class="control-style-label accent-label theme-accent-row"
        >Accent color
        <select id="accent-color">
          <option value="auto">Theme default</option>
          <option value="orange">SoundCloud orange</option>
          <option value="white">Monochrome</option>
          <option value="cyan">Cobalt</option>
          <option value="amber">Amber</option>
          <option value="rose">Crimson</option>
          <option value="mint">Mint</option>
        </select></label
      >
      <fieldset class="theme-gallery" aria-label="SoundCloud theme">
        <legend>Theme</legend>
        ${cards}
      </fieldset>
    </section>
  `;
}

export function initThemesTab({ root, appearance }) {
  initColorPicker(root);
  const filterBtns = [...root.querySelectorAll('.theme-cat-btn')];
  const cards = [...root.querySelectorAll('.theme-card')];
  const customCard = root.querySelector('.theme-card[data-theme-id="custom"]');
  const studioEl = root.querySelector('.custom-theme-studio');
  const groundEl = root.querySelector('#custom-theme-ground');
  const surfaceEl = root.querySelector('#custom-theme-surface');
  const accentEl = root.querySelector('#custom-theme-accent');
  const accent2El = root.querySelector('#custom-theme-accent2');
  const resetBtn = root.querySelector('#custom-theme-reset');

  function applyFilter(filter) {
    for (const btn of filterBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeFilter === filter));
    }
    for (const card of cards) {
      const cat = card.dataset.themeCat;
      // Keep Custom Theme card reachable under All, Neutral, and Studio or when active
      card.hidden = filter !== 'all' && cat !== filter && cat !== 'custom';
    }
  }

  for (const btn of filterBtns) {
    btn.addEventListener('click', () => {
      applyFilter(btn.dataset.themeFilter || 'all');
    });
  }

  function syncCustomCardVars(c) {
    if (!customCard || !c) return;
    customCard.style.setProperty('--tp-ground', c.ground);
    customCard.style.setProperty('--tp-surface', c.surface);
    customCard.style.setProperty('--tp-raised', c.raised);
    customCard.style.setProperty('--tp-ink', c.ink);
    customCard.style.setProperty('--tp-muted', c.muted);
    customCard.style.setProperty('--tp-accent', c.accent);
    customCard.style.setProperty('--tp-accent2', c.accent2);
  }

  function sync() {
    const mode = appearance?.mode?.() ?? 'native';
    const c = appearance?.customTheme?.() ?? DEFAULT_CUSTOM_THEME;
    if (studioEl) studioEl.hidden = mode !== 'custom';
    if (groundEl && groundEl.value !== c.ground) groundEl.value = c.ground;
    if (surfaceEl && surfaceEl.value !== c.surface) surfaceEl.value = c.surface;
    if (accentEl && accentEl.value !== c.accent) accentEl.value = c.accent;
    if (accent2El && accent2El.value !== c.accent2) accent2El.value = c.accent2;
    syncCustomCardVars(c);
  }

  const bindColor = (el, key) => {
    if (!el) return;
    const onPick = () => {
      appearance?.setCustomTheme?.({ [key]: el.value });
      if (appearance?.mode?.() !== 'custom') appearance?.setMode?.('custom');
      sync();
    };
    el.addEventListener('input', onPick);
    el.addEventListener('change', onPick);
  };
  bindColor(groundEl, 'ground');
  bindColor(surfaceEl, 'surface');
  bindColor(accentEl, 'accent');
  bindColor(accent2El, 'accent2');

  resetBtn?.addEventListener('click', () => {
    appearance?.setCustomTheme?.({ ...DEFAULT_CUSTOM_THEME });
    sync();
  });

  sync();
  return { sync };
}
