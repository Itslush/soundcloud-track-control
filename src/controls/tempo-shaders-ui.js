import {
  DEFAULT_SHADER_LAYER,
  FPS_LIMITS,
  SHADER_IDS,
  SHADER_META,
  createDefaultBgFx,
} from '../appearance/bg-effects.js';
import { syncTempoRange } from './tempo-range.js';

function formatMultiplier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '1.0×';
  return `${n.toFixed(2).replace(/0$/, '')}×`;
}

function fpsLabel(fps) {
  return fps === 0 ? 'Max' : `${fps} FPS`;
}

function miniSliderMarkup(id, param, label, min, max, step, value, formatted) {
  const inputId = `shader-${id}-${param}`;
  return `
    <div class="shader-mini">
      <label class="shader-mini-head" for="${inputId}">
        <span>${label}</span>
        <output id="${inputId}-val">${formatted}</output>
      </label>
      <input
        id="${inputId}"
        type="range"
        min="${min}"
        max="${max}"
        step="${step}"
        value="${value}"
        data-shader-id="${id}"
        data-shader-param="${param}"
        title="Double-click to reset"
        aria-label="${label} for ${id} shader"
      />
    </div>`;
}

export function shadersPanelMarkup() {
  const fpsOptions = FPS_LIMITS.map(
    (fps) =>
      `<option value="${fps}"${fps === 60 ? ' selected' : ''}>${fpsLabel(fps)}</option>`,
  ).join('');

  const rows = SHADER_META.map(({ id, label, desc }) => {
    const toggleId = id === 'oil' ? 'oil-spill' : `shader-${id}`;
    return `
      <div class="shader-card" data-shader="${id}" data-active="false" data-open="false">
        <div class="shader-row-top">
          <label class="check-label shader-toggle-label" title="${desc}">
            <input id="${toggleId}" data-shader-toggle="${id}" type="checkbox" />
            <span class="shader-title">${label}</span>
          </label>
          <button
            class="shader-tune-btn"
            type="button"
            data-shader-tune="${id}"
            aria-expanded="false"
            aria-label="Tune ${label} shader"
            hidden
          >Tune</button>
        </div>
        <div class="shader-params" data-shader-params="${id}" hidden>
          ${miniSliderMarkup(id, 'intensity', 'Int', 10, 200, 5, 100, '100%')}
          ${miniSliderMarkup(id, 'size', 'Size', 0.4, 2.5, 0.05, 1, '1.0×')}
          ${miniSliderMarkup(id, 'speed', 'Spd', 0.2, 3, 0.1, 1, '1.0×')}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="bg-layers-group" aria-label="Background shaders">
      <div class="bg-shaders-bar">
        <span class="bg-layers-heading">Shaders</span>
        <label class="fps-inline-label" title="Background shader frame rate limit">
          <span>FPS</span>
          <select id="bg-fps-limit" aria-label="Shader FPS limit">
            ${fpsOptions}
          </select>
        </label>
      </div>
      <label class="check-label bg-sync-label">
        <input id="bg-sync-theme" type="checkbox" checked />Sync colors with theme
      </label>
      <div class="shader-list">${rows}</div>
    </div>`;
}

export function initShadersUi({ root, appearance }) {
  const syncThemeEl = root.querySelector('#bg-sync-theme');
  const fpsLimitEl = root.querySelector('#bg-fps-limit');
  const toggles = new Map();
  const cards = new Map();
  const tuneBtns = new Map();
  const paramWraps = new Map();
  const sliders = new Map();
  let expandedId = null;

  for (const id of SHADER_IDS) {
    const card = root.querySelector(`.shader-card[data-shader="${id}"]`);
    const toggle = root.querySelector(`[data-shader-toggle="${id}"]`);
    const tuneBtn = root.querySelector(`[data-shader-tune="${id}"]`);
    const wrap = root.querySelector(`[data-shader-params="${id}"]`);
    if (card) cards.set(id, card);
    if (toggle) toggles.set(id, toggle);
    if (tuneBtn) tuneBtns.set(id, tuneBtn);
    if (wrap) paramWraps.set(id, wrap);
    sliders.set(id, {
      intensity: {
        input: root.querySelector(`#shader-${id}-intensity`),
        out: root.querySelector(`#shader-${id}-intensity-val`),
      },
      size: {
        input: root.querySelector(`#shader-${id}-size`),
        out: root.querySelector(`#shader-${id}-size-val`),
      },
      speed: {
        input: root.querySelector(`#shader-${id}-speed`),
        out: root.querySelector(`#shader-${id}-speed-val`),
      },
    });
  }

  function formatParam(param, val) {
    return param === 'intensity' ? `${Math.round(val)}%` : formatMultiplier(val);
  }

  function syncSlider(id, param, value) {
    const entry = sliders.get(id)?.[param];
    if (!entry?.input) return;
    entry.input.value = String(value);
    if (entry.out) entry.out.value = formatParam(param, value);
    syncTempoRange(entry.input);
  }

  function sync() {
    const cfg = appearance?.bgFx?.() ?? createDefaultBgFx();
    if (syncThemeEl) syncThemeEl.checked = cfg.syncTheme !== false;
    if (fpsLimitEl) {
      const fpsStr = String(cfg.fpsLimit ?? 60);
      if (fpsLimitEl.value !== fpsStr) fpsLimitEl.value = fpsStr;
      const caption = fpsLimitEl.parentElement?.querySelector(
        '.tempo-choice-trigger > span',
      );
      const selectedText = fpsLimitEl.selectedOptions?.[0]?.textContent;
      if (caption && selectedText) caption.textContent = selectedText;
    }
    if (expandedId && !cfg[expandedId]?.enabled) expandedId = null;
    if (!expandedId) {
      expandedId = SHADER_IDS.find((id) => cfg[id]?.enabled) || null;
    }
    for (const id of SHADER_IDS) {
      const layer = cfg[id] || DEFAULT_SHADER_LAYER;
      const on = Boolean(layer.enabled);
      const open = on && expandedId === id;
      const toggle = toggles.get(id);
      if (toggle) toggle.checked = on;
      const card = cards.get(id);
      if (card) {
        card.dataset.active = String(on);
        card.dataset.open = String(open);
      }
      const tuneBtn = tuneBtns.get(id);
      if (tuneBtn) {
        tuneBtn.hidden = !on;
        tuneBtn.setAttribute('aria-expanded', String(open));
        tuneBtn.textContent = open ? 'Hide' : 'Tune';
      }
      const wrap = paramWraps.get(id);
      if (wrap) wrap.hidden = !open;
      syncSlider(id, 'intensity', layer.intensity);
      syncSlider(id, 'size', layer.size);
      syncSlider(id, 'speed', layer.speed);
    }
  }

  syncThemeEl?.addEventListener('change', () => {
    appearance?.setBgFx?.({ syncTheme: syncThemeEl.checked });
    sync();
  });

  fpsLimitEl?.addEventListener('change', () => {
    appearance?.setBgFx?.({ fpsLimit: Number(fpsLimitEl.value) });
    sync();
  });

  for (const id of SHADER_IDS) {
    const toggle = toggles.get(id);
    toggle?.addEventListener('change', () => {
      const on = Boolean(toggle.checked);
      if (on) expandedId = id;
      else if (expandedId === id) expandedId = null;
      if (id === 'oil' && appearance?.setOilSpill) {
        appearance.setOilSpill(on);
      } else {
        appearance?.setBgFx?.({ [id]: { enabled: on } });
      }
      sync();
    });

    const tuneBtn = tuneBtns.get(id);
    tuneBtn?.addEventListener('click', () => {
      expandedId = expandedId === id ? null : id;
      sync();
    });

    const group = sliders.get(id);
    for (const param of ['intensity', 'size', 'speed']) {
      const entry = group?.[param];
      const input = entry?.input;
      if (!input) continue;
      const applyValue = (raw) => {
        const val = param === 'intensity' ? Math.round(Number(raw)) : Number(raw);
        if (!Number.isFinite(val)) return;
        if (entry.out) entry.out.value = formatParam(param, val);
        syncTempoRange(input);
        appearance?.setBgFx?.({ [id]: { [param]: val } });
      };
      input.addEventListener('input', () => applyValue(input.value));
      input.addEventListener('change', () => applyValue(input.value));
      input.addEventListener('dblclick', () => {
        const def = DEFAULT_SHADER_LAYER[param];
        input.value = String(def);
        applyValue(def);
      });
    }
  }

  return { sync };
}
