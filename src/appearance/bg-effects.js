// Schema, persistence, cross-tab sync, and defaults for composable WebGL background shaders.
// All 5 shaders (Oil Spill, Prism Distortion, Liquid Ripples, Iridescent Silk, Warp Depth)
// render inside a single unified GPU pass with individual intensity, size, and speed controls.

export const SHADER_IDS = Object.freeze([
  'oil',
  'prism',
  'ripple',
  'plasma',
  'vortex',
]);

export const SHADER_META = Object.freeze([
  { id: 'oil', label: 'Oil spill', desc: 'Liquid mercury folds' },
  { id: 'prism', label: 'Prism distortion', desc: 'RGB chromatic warp & caustics' },
  { id: 'ripple', label: 'Liquid ripples', desc: 'Refractive glass shockwaves' },
  { id: 'plasma', label: 'Iridescent silk', desc: 'Holographic contour waves' },
  { id: 'vortex', label: 'Warp depth', desc: 'Kinetic lens rings & stardust' },
]);

export const FPS_LIMITS = Object.freeze([30, 60, 120, 144, 240, 300, 0]);

export const BG_FX_KEYS = Object.freeze({
  shaders: 'soundcloud.tempo.bgShaders',
  syncTheme: 'soundcloud.tempo.bgSyncTheme',
  fpsLimit: 'soundcloud.tempo.bgFpsLimit',
  // Legacy keys kept for smooth upgrade from previous toggle names
  oilSpill: 'soundcloud.tempo.oilSpill',
  aurora: 'soundcloud.tempo.fxAurora',
  particles: 'soundcloud.tempo.fxParticles',
  beatHalo: 'soundcloud.tempo.fxBeatHalo',
  intensity: 'soundcloud.tempo.bgFxIntensity',
});

export function parseFpsLimit(raw) {
  if (raw === null || raw === undefined || raw === '') return 60;
  const n = Number(raw);
  return FPS_LIMITS.includes(n) ? n : 60;
}

export const DEFAULT_SHADER_LAYER = Object.freeze({
  enabled: false,
  intensity: 100,
  size: 1.0,
  speed: 1.0,
});

function clampNum(raw, min, max, fallback, digits = 0) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.max(min, Math.min(max, n));
  if (digits <= 0) return Math.round(clamped);
  const f = 10 ** digits;
  return Math.round(clamped * f) / f;
}

export function normalizeLayer(raw, fallbackEnabled = false) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    enabled: 'enabled' in src ? Boolean(src.enabled) : Boolean(fallbackEnabled),
    intensity: clampNum(src.intensity, 10, 200, 100, 0),
    size: clampNum(src.size, 0.4, 2.5, 1.0, 2),
    speed: clampNum(src.speed, 0.2, 3.0, 1.0, 2),
  };
}

export function createDefaultBgFx() {
  return {
    syncTheme: true,
    fpsLimit: 60,
    oil: normalizeLayer(null, false),
    prism: normalizeLayer(null, false),
    ripple: normalizeLayer(null, false),
    plasma: normalizeLayer(null, false),
    vortex: normalizeLayer(null, false),
  };
}

export function cloneBgFx(state) {
  const s = state || createDefaultBgFx();
  return {
    syncTheme: s.syncTheme !== false,
    fpsLimit: parseFpsLimit(s.fpsLimit),
    oil: { ...s.oil },
    prism: { ...s.prism },
    ripple: { ...s.ripple },
    plasma: { ...s.plasma },
    vortex: { ...s.vortex },
  };
}

export function readBgFx(storage) {
  const out = createDefaultBgFx();
  if (!storage) return out;
  const rawSync = storage.getItem(BG_FX_KEYS.syncTheme);
  if (rawSync === 'false') out.syncTheme = false;
  out.fpsLimit = parseFpsLimit(storage.getItem(BG_FX_KEYS.fpsLimit));
  const savedOil = storage.getItem(BG_FX_KEYS.oilSpill) === 'true';
  let parsed = null;
  try {
    const raw = storage.getItem(BG_FX_KEYS.shaders);
    if (raw) parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  if (parsed && typeof parsed === 'object') {
    for (const id of SHADER_IDS) {
      out[id] = normalizeLayer(parsed[id], id === 'oil' ? savedOil : false);
    }
    if (savedOil && !parsed.oil) out.oil.enabled = true;
    return out;
  }
  // Migrate legacy single-toggle keys cleanly if present
  out.oil.enabled = savedOil;
  if (storage.getItem(BG_FX_KEYS.aurora) === 'true') out.plasma.enabled = true;
  if (storage.getItem(BG_FX_KEYS.particles) === 'true') out.vortex.enabled = true;
  if (storage.getItem(BG_FX_KEYS.beatHalo) === 'true') out.ripple.enabled = true;
  const legacyInt = clampNum(storage.getItem(BG_FX_KEYS.intensity), 25, 200, 100, 0);
  if (legacyInt !== 100) {
    for (const id of SHADER_IDS) out[id].intensity = legacyInt;
  }
  return out;
}

export function serializeBgFx(state) {
  const payload = {};
  for (const id of SHADER_IDS) payload[id] = normalizeLayer(state?.[id]);
  return JSON.stringify(payload);
}

export function patchBgFxState(state, patch) {
  if (!patch || typeof patch !== 'object') return false;
  let changed = false;
  if ('syncTheme' in patch) {
    const v = Boolean(patch.syncTheme);
    if (state.syncTheme !== v) {
      state.syncTheme = v;
      changed = true;
    }
  }
  if ('fpsLimit' in patch) {
    const n = parseFpsLimit(patch.fpsLimit);
    if (state.fpsLimit !== n) {
      state.fpsLimit = n;
      changed = true;
    }
  }
  for (const id of SHADER_IDS) {
    if (!(id in patch)) continue;
    const raw = patch[id];
    const next =
      typeof raw === 'boolean'
        ? { ...state[id], enabled: raw }
        : normalizeLayer({ ...state[id], ...(raw && typeof raw === 'object' ? raw : {}) });
    const prev = state[id];
    if (
      prev.enabled !== next.enabled ||
      prev.intensity !== next.intensity ||
      prev.size !== next.size ||
      prev.speed !== next.speed
    ) {
      state[id] = next;
      changed = true;
    }
  }
  return changed;
}

export function syncBgFxEvent(state, event) {
  if (event.key === BG_FX_KEYS.syncTheme || event.key === null) {
    const next = event.key === null ? true : event.newValue !== 'false';
    if (state.syncTheme !== next) {
      state.syncTheme = next;
      if (event.key !== null) return true;
    }
  }
  if (event.key === BG_FX_KEYS.fpsLimit || event.key === null) {
    const next = event.key === null ? 60 : parseFpsLimit(event.newValue);
    if (state.fpsLimit !== next) {
      state.fpsLimit = next;
      if (event.key !== null) return true;
    }
  }
  if (event.key === BG_FX_KEYS.oilSpill) {
    const next = event.newValue === 'true';
    if (state.oil.enabled !== next) {
      state.oil.enabled = next;
      return true;
    }
    return false;
  }
  if (event.key === BG_FX_KEYS.shaders || event.key === null) {
    const fresh = createDefaultBgFx();
    if (event.key !== null && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue);
        for (const id of SHADER_IDS) fresh[id] = normalizeLayer(parsed?.[id]);
      } catch {}
    }
    let changed = false;
    for (const id of SHADER_IDS) {
      const a = state[id];
      const b = fresh[id];
      if (
        a.enabled !== b.enabled ||
        a.intensity !== b.intensity ||
        a.size !== b.size ||
        a.speed !== b.speed
      ) {
        state[id] = b;
        changed = true;
      }
    }
    return changed;
  }
  return false;
}

export function hasAnyBgFx(state) {
  if (!state) return false;
  for (const id of SHADER_IDS) {
    if (state[id]?.enabled) return true;
  }
  return false;
}

export function hasNonOilBgFx(state) {
  if (!state) return false;
  for (const id of SHADER_IDS) {
    if (id !== 'oil' && state[id]?.enabled) return true;
  }
  return false;
}
