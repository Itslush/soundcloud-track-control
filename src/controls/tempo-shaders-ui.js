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

const globals = [
  ['renderScale', 'Texture quality', 0.5, 2],
  ['audioResponse', 'Audio response', 0, 2],
  ['visualGain', 'Gain', 0.25, 2],
  ['visualHeight', 'Height', 0.2, 1],
  ['visualDecay', 'Decay', 0.25, 2],
];
const defaults = createDefaultBgFx();

function globalSliders(start, end) {
  return globals
    .slice(start, end)
    .map(([field, label, min, max]) =>
      miniSliderMarkup(
        'global',
        field,
        label,
        min,
        max,
        field === 'renderScale' ? 0.1 : 0.05,
        defaults[field],
        formatParam(field, defaults[field]),
      ),
    )
    .join('');
}

function formatParam(param, val) {
  if (param === 'intensity') return Math.round(val) + '%';
  if (param === 'renderScale') return Math.round(val * 50) + '%';
  if (param === 'visualHeight')
    return Math.round(val * 100) + '%';
  return formatMultiplier(val);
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
        title="${param === 'renderScale' ? '100% draws at display resolution, up to 4096 pixels per side. Lower it for smoother motion. ' : ''}Double-click to reset"
        aria-label="${id === 'global' ? label : `${label} for ${id} shader`}"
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
          ${miniSliderMarkup(id, 'intensity', 'Intensity', 10, 200, 1, 100, '100%')}
          ${miniSliderMarkup(id, 'size', 'Size', 0.4, 2.5, 0.05, 1, '1.0×')}
          ${miniSliderMarkup(id, 'speed', 'Speed', 0.2, 3, 0.05, 1, '1.0×')}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="bg-layers-group" aria-label="Background shaders">
      <div class="bg-shaders-bar">
        <label class="bg-layers-heading" for="player-visualizer">Player visualizer</label>
        <span class="fps-inline-label">
          <select id="player-visualizer" aria-label="Player visualizer">
            <option value="off">Off</option>
            <option value="bars">Bars</option>
            <option value="ribbon">Ribbon</option>
          </select>
        </span>
      </div>
      <div id="visualizer-params" class="shader-params" hidden>${globalSliders(2)}</div>
      <div class="bg-shaders-bar">
        <span class="bg-layers-heading">Shaders</span>
        <label class="fps-inline-label" title="Limits shader and player visualizer frames. Max follows the display refresh rate. Backgrounds ease to 30 FPS while scrolling.">
          <span>FPS cap</span>
          <select id="bg-fps-limit" aria-label="Shader and player visualizer FPS cap">
            ${fpsOptions}
          </select>
        </label>
      </div>
      <label class="check-label bg-sync-label">
        <input id="bg-sync-theme" type="checkbox" checked />Sync colors with theme
      </label>
      <div class="shader-params shader-global">${globalSliders(0, 2)}</div>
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
  const visualizer = root.querySelector('#player-visualizer');
  const visualParams = root.querySelector('#visualizer-params');
  const fields = globals.map(([field]) => field);
  let expandedId;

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

  sliders.set(
    'global',
    Object.fromEntries(
      fields.map((field) => [
        field,
        {
          input: root.querySelector('#shader-global-' + field),
          out: root.querySelector('#shader-global-' + field + '-val'),
        },
      ]),
    ),
  );

  function syncSlider(id, param, value) {
    const entry = sliders.get(id)?.[param];
    if (!entry?.input) return;
    entry.input.value = String(value);
    if (entry.out) entry.out.value = formatParam(param, value);
    if (param === 'renderScale')
      entry.input.setAttribute('aria-valuetext', formatParam(param, value));
    syncTempoRange(entry.input);
  }

  function sync() {
    const cfg = appearance?.bgFx?.() ?? createDefaultBgFx();
    if (syncThemeEl) syncThemeEl.checked = cfg.syncTheme !== false;
    for (const field of fields)
      syncSlider('global', field, cfg[field] ?? defaults[field]);
    if (visualParams)
      visualParams.hidden = !cfg.visualizer || cfg.visualizer === 'off';
    for (const [select, val] of [
      [fpsLimitEl, String(cfg.fpsLimit ?? 60)],
      [visualizer, cfg.visualizer ?? 'off'],
    ]) {
      if (!select) continue;
      if (select.value !== val) select.value = val;
      const caption = select.parentElement?.querySelector(
        '.tempo-choice-trigger > span',
      );
      const selectedText = select.selectedOptions?.[0]?.textContent;
      if (caption && selectedText) caption.textContent = selectedText;
    }
    if (expandedId && !cfg[expandedId]?.enabled) expandedId = null;
    if (expandedId === undefined) {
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

  visualizer?.addEventListener('change', () => {
    appearance?.setBgFx?.({ visualizer: visualizer.value });
    sync();
  });

  for (const [id, group] of sliders) {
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

    for (const param of Object.keys(group)) {
      const entry = group?.[param];
      const input = entry?.input;
      if (!input) continue;
      const applyValue = (raw) => {
        const val =
          param === 'intensity' ? Math.round(Number(raw)) : Number(raw);
        if (!Number.isFinite(val)) return;
        syncSlider(id, param, val);
        appearance?.setBgFx?.(
          id === 'global' ? { [param]: val } : { [id]: { [param]: val } },
        );
      };
      input.addEventListener('input', () => applyValue(input.value));
      input.addEventListener('change', () => applyValue(input.value));
      input.addEventListener('dblclick', () => {
        const def =
          id === 'global' ? defaults[param] : DEFAULT_SHADER_LAYER[param];
        input.value = String(def);
        applyValue(def);
      });
    }
  }

  return { sync };
}
