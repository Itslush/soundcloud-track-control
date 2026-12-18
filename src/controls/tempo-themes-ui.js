import {
  DEFAULT_CUSTOM_THEME,
  THEME_CATALOG,
} from '../appearance/soundcloud-themes.js';
import { initColorPicker } from './tempo-color-picker.js';

const THEME_BY_ID = new Map(THEME_CATALOG.map((t) => [t.id, t]));

const CATEGORIES = [
  ['all', 'All'],
  ['neutral', 'Neutral'],
  ['studio', 'Studio'],
  ['dark', 'Dark'],
  ['light', 'Light'],
  ['neon', 'Neon'],
  ['dynamic', 'Dynamic'],
];

const COUNTS = Object.fromEntries(
  CATEGORIES.map(([id]) => [
    id,
    id === 'all'
      ? THEME_CATALOG.length
      : THEME_CATALOG.filter((t) => t.category === id).length,
  ]),
);

const CAT_LABELS = {
  neutral: 'Neutral',
  studio: 'Studio',
  dark: 'Dark',
  light: 'Light',
  neon: 'Neon',
  dynamic: 'Dynamic',
  custom: 'Custom',
};

export function themesPanelMarkup() {
  const filterButtons = CATEGORIES.map(
    ([id, label]) =>
      `<button class="theme-cat-btn" type="button" data-theme-filter="${id}" aria-pressed="${id === 'all'}">${label}<small>${COUNTS[id]}</small></button>`,
  ).join('');

  const cards = THEME_CATALOG.map(
    (t) => `<label
      class="theme-card"
      data-theme-id="${t.id}"
      data-theme-cat="${t.category}"
      data-theme-search="${`${t.name} ${t.id} ${t.category}`.toLowerCase()}"
      style="--tp-ground:${t.ground};--tp-surface:${t.surface};--tp-raised:${t.raised};--tp-ink:${t.ink};--tp-muted:${t.muted};--tp-accent:${t.accent};--tp-accent2:${t.accent2 || t.accent};"
    >
      <input type="radio" name="appearance" value="${t.id}"${t.id === 'native' ? ' checked' : ''} />
      <span class="theme-card-thumb" aria-hidden="true">
        <span class="theme-card-rail"><i></i><i></i><i></i></span>
        <span class="theme-card-stage">
          <span class="theme-card-track">
            <span class="theme-card-art"></span>
            <span class="theme-card-meta">
              <span class="theme-card-row">
                <span class="theme-card-play"></span>
                <span class="theme-card-lines"><i></i><i></i></span>
              </span>
              <span class="theme-card-wave">
                <i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i>
                <i></i><i></i><i></i><i></i>
              </span>
            </span>
          </span>
          <span class="theme-card-dock"><i></i></span>
        </span>
      </span>
      <span class="theme-card-foot">
        <span class="theme-card-name">${t.name}</span>
        <span class="theme-card-swatches" aria-hidden="true"><i class="sw-g"></i><i class="sw-s"></i><i class="sw-a"></i></span>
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
      <div class="theme-active-bar">
        <div class="theme-active-info">
          <span class="theme-active-eyebrow">Active theme</span>
          <div class="theme-active-title-row">
            <strong class="theme-active-name" data-active-theme-name>SoundCloud Native</strong>
            <span class="theme-active-cat" data-active-theme-cat>Neutral</span>
          </div>
        </div>
        <label class="control-style-label accent-label theme-accent-row"
          >Accent
          <select id="accent-color" aria-label="Accent color">
            <option value="auto">Theme default</option>
            <option value="orange">SoundCloud orange</option>
            <option value="white">Monochrome</option>
            <option value="cyan">Cobalt</option>
            <option value="amber">Amber</option>
            <option value="rose">Crimson</option>
            <option value="mint">Mint</option>
          </select></label
        >
      </div>
      <div class="custom-theme-studio" hidden>
        <div class="custom-theme-head">
          <span class="custom-theme-title">Custom palette</span>
          <button id="custom-theme-reset" class="custom-theme-reset" type="button">Reset</button>
        </div>
        <div class="custom-theme-swatches">
          <label class="swatch-field"><span>Ground</span><input id="custom-theme-ground" type="color" value="${DEFAULT_CUSTOM_THEME.ground}" aria-label="Custom theme ground color" /></label>
          <label class="swatch-field"><span>Surface</span><input id="custom-theme-surface" type="color" value="${DEFAULT_CUSTOM_THEME.surface}" aria-label="Custom theme surface color" /></label>
          <label class="swatch-field"><span>Accent</span><input id="custom-theme-accent" type="color" value="${DEFAULT_CUSTOM_THEME.accent}" aria-label="Custom theme accent color" /></label>
          <label class="swatch-field"><span>Glow 2</span><input id="custom-theme-accent2" type="color" value="${DEFAULT_CUSTOM_THEME.accent2}" aria-label="Custom theme secondary accent" /></label>
        </div>
      </div>
      <div class="theme-toolbar">
        <label class="theme-search-wrap">
          <span class="theme-sr-only">Search themes</span>
          <input class="theme-search-input" type="search" placeholder="Search themes…" aria-label="Search themes" autocomplete="off" />
        </label>
        <div class="theme-cats" role="group" aria-label="Filter themes">
          ${filterButtons}
        </div>
      </div>
      <fieldset class="theme-gallery" aria-label="SoundCloud theme">
        <legend>Theme</legend>
        ${cards}
      </fieldset>
      <p class="theme-empty" data-theme-empty hidden>No themes match that filter.</p>
    </section>
  `;
}

export function initThemesTab({ root, appearance }) {
  initColorPicker(root);
  const filterBtns = [...root.querySelectorAll('.theme-cat-btn')];
  const cards = [...root.querySelectorAll('.theme-card')];
  const searchEl = root.querySelector('.theme-search-input');
  const emptyEl = root.querySelector('[data-theme-empty]');
  const activeNameEl = root.querySelector('[data-active-theme-name]');
  const activeCatEl = root.querySelector('[data-active-theme-cat]');
  const customCard = root.querySelector('.theme-card[data-theme-id="custom"]');
  const studioEl = root.querySelector('.custom-theme-studio');
  const groundEl = root.querySelector('#custom-theme-ground');
  const surfaceEl = root.querySelector('#custom-theme-surface');
  const accentEl = root.querySelector('#custom-theme-accent');
  const accent2El = root.querySelector('#custom-theme-accent2');
  const resetBtn = root.querySelector('#custom-theme-reset');
  let activeFilter = 'all';
  let searchQuery = '';

  function applyFilter() {
    for (const btn of filterBtns) {
      btn.setAttribute(
        'aria-pressed',
        String(btn.dataset.themeFilter === activeFilter),
      );
    }
    let visible = 0;
    for (const card of cards) {
      const cat = card.dataset.themeCat;
      const catMatch =
        activeFilter === 'all' || cat === activeFilter || cat === 'custom';
      const queryMatch =
        !searchQuery || (card.dataset.themeSearch || '').includes(searchQuery);
      const hide = !(catMatch && queryMatch);
      card.hidden = hide;
      if (!hide) visible += 1;
    }
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  for (const btn of filterBtns) {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.themeFilter || 'all';
      applyFilter();
    });
  }

  searchEl?.addEventListener('input', () => {
    searchQuery = searchEl.value.trim().toLowerCase();
    applyFilter();
  });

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
    const entry = THEME_BY_ID.get(mode);
    if (activeNameEl && entry) activeNameEl.textContent = entry.name;
    if (activeCatEl && entry)
      activeCatEl.textContent = CAT_LABELS[entry.category] || entry.category;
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
