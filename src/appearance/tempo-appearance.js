import { createStarMotion } from './star-motion.js';
import { createOilSpill } from './oil-spill.js';
import {
  BG_FX_KEYS,
  cloneBgFx,
  createDefaultBgFx,
  hasAnyBgFx,
  patchBgFxState,
  readBgFx,
  serializeBgFx,
  syncBgFxEvent,
} from './bg-effects.js';
import { buildRevampCss } from './soundcloud-revamp.js';
import {
  DEFAULT_PRISM_COLORS,
  createOpticalGlassSvg,
  normalizePrismColors,
  readPrismColors,
  supportsSvgBackdrop,
  updateOpticalGlassIntensity,
  updateOpticalGlassPrismColors,
} from './optical-glass.js';
import { createSmoothScroll } from './smooth-scroll.js';
import { createRailShortcuts } from './rail-shortcuts.js';
import { syncThemeGrade } from './artwork-grade.js';
import {
  ACCENT_MODES,
  APPEARANCE_KEYS,
  GLASS_STYLES,
  LIGHT_THEMES,
  THEME_MODES,
  applyExtraThemeVars,
  buildAppearanceStylesheet,
  normalizeCustomTheme,
  readCustomTheme,
  sampleCoverPalette,
} from './soundcloud-themes.js';

export function createTempoAppearance({
  onChange,
  onError,
  readAudio,
  releaseAudio,
} = {}) {
  if (
    (onChange !== undefined && typeof onChange !== 'function') ||
    (onError !== undefined && typeof onError !== 'function')
  )
    throw new TypeError('Invalid appearance change handler');
  const key = APPEARANCE_KEYS.mode;
  const motionKey = APPEARANCE_KEYS.motion;
  const speedKey = APPEARANCE_KEYS.speed;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const forcedColors = window.matchMedia?.('(forced-colors: active)');
  let speed = 1.5;
  const motionModes = new Set(['system', 'on', 'off']);
  let motion = 'system';
  const attribute = 'data-tempo-appearance';
  const modes = THEME_MODES;
  const primary = { document };
  const documents = new Map([[document, primary]]);
  let storage;
  let selected = 'native';
  let accent = 'auto';
  let glassStyle = 'crystal';
  let glassIntensity = 100;
  let prismColors = { ...DEFAULT_PRISM_COLORS };
  let artworkGlass = false;
  let artworkColor = false;
  let avatarColor = false;
  let customTheme = normalizeCustomTheme(null);
  let solidPlayer = false;
  let bgFx = createDefaultBgFx();
  let oilSpill = false;
  let uiRevamp = false;
  let hideUpsells = false;
  let focusFeed = false;
  let ambientGlow = true;
  let adaptivePalette = null;
  let lastArtworkSeed = '';
  let css;
  let revampCss;
  let disposed = false;
  const parseIntensity = (raw) => {
    if (raw === null || raw === undefined || raw === '') return 100;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 && n <= 200 ? Math.round(n) : 100;
  };
  try {
    storage = window.localStorage;
    const saved = storage.getItem(key);
    if (modes.has(saved)) selected = saved;
    const savedMotion = storage.getItem(motionKey);
    if (motionModes.has(savedMotion)) motion = savedMotion;
    const savedSpeed = Number(storage.getItem(speedKey));
    if (savedSpeed >= 0.5 && savedSpeed <= 4) speed = savedSpeed;
    const savedAccent = storage.getItem(APPEARANCE_KEYS.accent);
    if (ACCENT_MODES.has(savedAccent)) accent = savedAccent;
    const savedGlass = storage.getItem(APPEARANCE_KEYS.glassStyle);
    if (GLASS_STYLES.has(savedGlass)) glassStyle = savedGlass;
    glassIntensity = parseIntensity(storage.getItem(APPEARANCE_KEYS.glassIntensity));
    prismColors = readPrismColors(storage);
    artworkGlass = storage.getItem(APPEARANCE_KEYS.artworkGlass) === 'true';
    artworkColor = storage.getItem(APPEARANCE_KEYS.artworkColor) === 'true';
    avatarColor = storage.getItem(APPEARANCE_KEYS.avatarColor) === 'true';
    customTheme = readCustomTheme(storage);
    solidPlayer = storage.getItem(APPEARANCE_KEYS.solidPlayer) === 'true';
    bgFx = readBgFx(storage);
    oilSpill = Boolean(bgFx.oil.enabled);
    uiRevamp = storage.getItem(APPEARANCE_KEYS.uiRevamp) === 'true';
    hideUpsells = storage.getItem(APPEARANCE_KEYS.hideUpsells) === 'true';
    focusFeed = storage.getItem(APPEARANCE_KEYS.focusFeed) === 'true';
    const savedAmbient = storage.getItem(APPEARANCE_KEYS.ambientGlow);
    if (savedAmbient === 'false') ambientGlow = false;
  } catch {}

  const stylesheet = () => buildAppearanceStylesheet(attribute);

  const ADAPTIVE_PROPS = [
    '--tempo-adaptive-accent',
    '--tempo-adaptive-accent-rgb',
    '--tempo-adaptive-ground',
    '--tempo-adaptive-ground-rgb',
    '--tempo-adaptive-surface',
    '--tempo-adaptive-raised',
    '--tempo-adaptive-raised-rgb',
    '--tempo-adaptive-ink',
    '--tempo-adaptive-ink-rgb',
    '--tempo-adaptive-muted',
    '--tempo-adaptive-muted-rgb',
    '--tempo-adaptive-line',
    '--tempo-ambient-rgb',
    '--tempo-ambient-rgb-2',
  ];

  function applyPaletteVars(target) {
    if (!target?.style) return;
    if (adaptivePalette && (selected === 'adaptive' || (uiRevamp && ambientGlow))) {
      target.style.setProperty?.('--tempo-adaptive-accent', adaptivePalette.accent);
      target.style.setProperty?.('--tempo-adaptive-accent-rgb', adaptivePalette.accentRgb);
      target.style.setProperty?.('--tempo-adaptive-ground', adaptivePalette.ground);
      target.style.setProperty?.('--tempo-adaptive-ground-rgb', adaptivePalette.groundRgb);
      target.style.setProperty?.('--tempo-adaptive-surface', adaptivePalette.surface);
      target.style.setProperty?.('--tempo-adaptive-raised', adaptivePalette.raised);
      target.style.setProperty?.('--tempo-adaptive-raised-rgb', adaptivePalette.raisedRgb);
      if (adaptivePalette.ink) {
        target.style.setProperty?.('--tempo-adaptive-ink', adaptivePalette.ink);
        target.style.setProperty?.('--tempo-adaptive-ink-rgb', adaptivePalette.inkRgb);
        target.style.setProperty?.('--tempo-adaptive-muted', adaptivePalette.muted);
        target.style.setProperty?.('--tempo-adaptive-muted-rgb', adaptivePalette.mutedRgb);
        target.style.setProperty?.('--tempo-adaptive-line', adaptivePalette.line);
      }
      target.style.setProperty?.('--tempo-ambient-rgb', adaptivePalette.accentRgb);
      target.style.setProperty?.('--tempo-ambient-rgb-2', adaptivePalette.accent2Rgb || adaptivePalette.accentRgb);
    } else if (typeof target.style.removeProperty === 'function') {
      for (const prop of ADAPTIVE_PROPS) target.style.removeProperty(prop);
    }
  }

  function applyExtraAttributes(target, mode = selected) {
    if (!target) return;
    if (accent !== 'auto') target.setAttribute('data-tempo-accent', accent);
    else target.removeAttribute('data-tempo-accent');
    if (glassStyle !== 'crystal' || uiRevamp) {
      target.setAttribute('data-tempo-glass', glassStyle);
    } else {
      target.removeAttribute('data-tempo-glass');
    }
    if (glassIntensity !== 100 || uiRevamp) {
      target.style?.setProperty?.('--tempo-glass-i', (glassIntensity / 100).toFixed(2));
    } else {
      target.style?.removeProperty?.('--tempo-glass-i');
    }
    target.toggleAttribute?.('data-tempo-glass-off', glassIntensity === 0);
    if (solidPlayer) target.setAttribute('data-tempo-solid-player', 'true');
    else target.removeAttribute('data-tempo-solid-player');
    if (artworkGlass) target.setAttribute('data-tempo-artwork-glass', 'true');
    else target.removeAttribute('data-tempo-artwork-glass');
    if (artworkColor) target.setAttribute('data-tempo-artwork-color', 'true');
    else target.removeAttribute('data-tempo-artwork-color');
    if (avatarColor) target.setAttribute('data-tempo-avatar-color', 'true');
    else target.removeAttribute('data-tempo-avatar-color');
    if (bgFx.oil.enabled) target.setAttribute('data-tempo-oil-spill', 'true');
    else target.removeAttribute('data-tempo-oil-spill');
    if (hasAnyBgFx(bgFx)) target.setAttribute('data-tempo-bg-fx', 'true');
    else target.removeAttribute('data-tempo-bg-fx');
    const isLightActive =
      LIGHT_THEMES.has(mode) || (mode === 'custom' && Boolean(customTheme.isLight));
    if (isLightActive) target.setAttribute('data-tempo-light-theme', 'true');
    else target.removeAttribute('data-tempo-light-theme');
    if (uiRevamp) {
      target.setAttribute('data-tempo-ui', 'modern');
      if (supportsSvgBackdrop()) target.setAttribute('data-tempo-optics', 'svg');
      else target.removeAttribute('data-tempo-optics');
      if (hideUpsells) target.setAttribute('data-tempo-hide-upsells', 'true');
      else target.removeAttribute('data-tempo-hide-upsells');
      // Experimental SoundCloud UI hides the right sidebar by default (no Focus feed setting).
      target.setAttribute('data-tempo-focus-feed', 'true');
      if (ambientGlow) target.setAttribute('data-tempo-ambient', 'true');
      else target.removeAttribute('data-tempo-ambient');
    } else {
      target.removeAttribute('data-tempo-ui');
      target.removeAttribute('data-tempo-optics');
      target.removeAttribute('data-tempo-hide-upsells');
      target.removeAttribute('data-tempo-focus-feed');
      target.removeAttribute('data-tempo-ambient');
    }
    applyPaletteVars(target);
  }

  function restore(entry) {
    const { root, applied, previousAttribute } = entry;
    try {
      if (root && root.getAttribute(attribute) === applied) {
        if (previousAttribute === null) root.removeAttribute(attribute);
        else root.setAttribute(attribute, previousAttribute);
      }
      if (root) {
        for (const attr of [
          'data-tempo-accent',
          'data-tempo-glass',
          'data-tempo-glass-off',
          'data-tempo-solid-player',
          'data-tempo-artwork-glass',
          'data-tempo-artwork-color',
          'data-tempo-avatar-color',
          'data-tempo-oil-spill',
          'data-tempo-bg-fx',
          'data-tempo-light-theme',
          'data-tempo-ui',
          'data-tempo-optics',
          'data-tempo-hide-upsells',
          'data-tempo-focus-feed',
          'data-tempo-ambient',
          'data-tempo-embedded',
          'data-tempo-widget',
          'data-tempo-switching',
        ])
          root.removeAttribute(attr);
        if (typeof root.style?.removeProperty === 'function') {
          for (const prop of ADAPTIVE_PROPS) root.style.removeProperty(prop);
          root.style.removeProperty('--tempo-glass-i');
          root.style.removeProperty('--tempo-bgfx-i');
        }
        applyExtraThemeVars(root, 'native');
      }
    } finally {
      entry.drift?.(0);
      entry.drift = undefined;
      entry.field?.remove();
      entry.field = undefined;
      entry.style?.remove();
      entry.style = undefined;
      entry.revampStyle?.remove();
      entry.revampStyle = undefined;
      entry.optics?.remove();
      entry.optics = undefined;
      syncThemeGrade(entry.document, false);
      entry.oil?.dispose();
      entry.oil = undefined;
      entry.smoothScroll?.();
      entry.smoothScroll = undefined;
      entry.railShortcuts?.();
      entry.railShortcuts = undefined;
      entry.root = undefined;
      entry.applied = undefined;
      if (entry.motion)
        entry.document.removeEventListener('visibilitychange', entry.motion);
      entry.motion = undefined;
      if (entry.ready)
        entry.document.removeEventListener('DOMContentLoaded', entry.ready);
      entry.ready = undefined;
    }
  }

  function sameOrigin(doc) {
    try {
      const view = doc?.defaultView;
      return Boolean(
        view &&
          view.document === doc &&
          view.location.origin === window.location.origin &&
          view.location.protocol === 'https:' &&
          doc.documentElement,
      );
    } catch {
      return false;
    }
  }

  function releaseDocument(entry) {
    if (documents.get(entry.document) !== entry) return;
    documents.delete(entry.document);
    restore(entry);
  }

  function renderDocument(entry, next) {
    const anyBg = hasAnyBgFx(bgFx);
    const needsBase = next !== 'native' || accent !== 'auto';
    if (!needsBase && !uiRevamp && !oilSpill && !solidPlayer && !anyBg && !artworkGlass && !artworkColor && !avatarColor) {
      restore(entry);
      return;
    }
    const doc = entry.document;
    const target = doc.documentElement;
    if (!target) return;
    if (entry.root && entry.root !== target) restore(entry);
    if (needsBase && !entry.style) {
      const element = doc.createElement('style');
      element.textContent = css ||= stylesheet();
      const previous = target.getAttribute(attribute);
      try {
        if (entry.revampStyle?.isConnected) entry.revampStyle.before(element);
        else (doc.head || target).append(element);
        if (next !== 'native') target.setAttribute(attribute, next);
      } catch (error) {
        element.remove();
        throw error;
      }
      entry.style = element;
      entry.root = target;
      entry.previousAttribute = previous;
    } else if (needsBase) {
      if (next !== 'native') target.setAttribute(attribute, next);
      else if (entry.applied && entry.applied !== 'native') {
        if (entry.previousAttribute === null) target.removeAttribute(attribute);
        else target.setAttribute(attribute, entry.previousAttribute);
      }
    } else if (entry.style) {
      entry.style.remove();
      entry.style = undefined;
      if (entry.applied && entry.applied !== 'native') {
        if (entry.previousAttribute === null) target.removeAttribute(attribute);
        else target.setAttribute(attribute, entry.previousAttribute);
      }
    }
    entry.root ||= target;
    if (entry.previousAttribute === undefined)
      entry.previousAttribute = target.getAttribute(attribute);
    entry.applied = next;

    if (uiRevamp && !entry.revampStyle) {
      const revampEl = doc.createElement('style');
      revampEl.textContent = revampCss ||= buildRevampCss();
      (doc.head || target).append(revampEl);
      entry.revampStyle = revampEl;
    } else if (!uiRevamp && entry.revampStyle) {
      entry.revampStyle.remove();
      entry.revampStyle = undefined;
    }
    if (entry !== primary) target.setAttribute('data-tempo-embedded', 'true');
    if (entry.widget) target.setAttribute('data-tempo-widget', 'true');
    const themePair = (rootEl) => {
      const cs = doc.defaultView?.getComputedStyle?.(rootEl);
      return {
        themeA: cs?.getPropertyValue('--tempo-page-accent')?.trim() || '#ff5500',
        themeB: cs?.getPropertyValue('--tempo-theme-accent2')?.trim() || '#38bdf8',
      };
    };
    applyExtraThemeVars(target, next, customTheme);
    applyExtraAttributes(target, next);
    syncThemeGrade(doc, !entry.widget && (artworkColor || avatarColor));
    if (uiRevamp && !entry.optics && !entry.widget) {
      const svg = createOpticalGlassSvg(doc, 'tempo', glassIntensity, prismColors, themePair(target));
      if (svg) {
        (doc.body || target).append(svg);
        entry.optics = svg;
      }
    } else if (uiRevamp && entry.optics && !entry.widget) {
      updateOpticalGlassPrismColors(entry.optics, prismColors, {
        ...themePair(target),
        intensityPercent: glassIntensity,
      });
      updateOpticalGlassIntensity(entry.optics, glassIntensity);
    } else if ((!uiRevamp || entry.widget) && entry.optics) {
      entry.optics.remove();
      entry.optics = undefined;
    }
    const canAnimateBg = !forcedColors?.matches;
    if (anyBg && !entry.widget && doc.body) {
      const cfg = { ...cloneBgFx(bgFx), prismColors: { ...prismColors } };
      if (!entry.oil) {
        entry.oil = createOilSpill(doc, { animate: canAnimateBg, readAudio, config: cfg });
      } else {
        entry.oil.setConfig(cfg);
        entry.oil.setAnimate(canAnimateBg);
        entry.oil.refreshTheme();
      }
    } else if ((!anyBg || entry.widget) && entry.oil) {
      entry.oil.dispose();
      entry.oil = undefined;
      releaseAudio?.();
    }
    const wantSmooth = (uiRevamp || oilSpill || anyBg || next !== 'native') && !entry.widget;
    if (wantSmooth && !entry.smoothScroll && doc.defaultView) {
      entry.smoothScroll = createSmoothScroll(doc.defaultView);
    } else if (!wantSmooth && entry.smoothScroll) {
      entry.smoothScroll();
      entry.smoothScroll = undefined;
    }
    if (uiRevamp && entry === primary && !entry.railShortcuts) {
      entry.railShortcuts = createRailShortcuts(doc);
    } else if (!uiRevamp && entry.railShortcuts) {
      entry.railShortcuts();
      entry.railShortcuts = undefined;
    }
    if (entry.motion) entry.motion();

    if ((next === 'native' && !oilSpill && !anyBg) || entry.widget) {
      entry.drift?.(0);
      entry.drift = undefined;
      entry.field?.remove();
      entry.field = undefined;
      if (entry.motion)
        doc.removeEventListener('visibilitychange', entry.motion);
      entry.motion = undefined;
      return;
    }
    if (!doc.body) {
      if (!entry.ready) {
        entry.ready = () => {
          doc.removeEventListener('DOMContentLoaded', entry.ready);
          entry.ready = undefined;
          if (!disposed) renderDocument(entry, selected);
        };
        doc.addEventListener('DOMContentLoaded', entry.ready);
      }
      return;
    }
    if (next === 'native') {
      entry.drift?.(0);
      entry.drift = undefined;
      entry.field?.remove();
      entry.field = undefined;
      if (entry.motion)
        doc.removeEventListener('visibilitychange', entry.motion);
      entry.motion = undefined;
      return;
    }
    if (!entry.field) {
      const field = doc.createElement('div');
      field.className = 'soundcloud-tempo-starfield';
      field.setAttribute('aria-hidden', 'true');
      const stars = doc.createElement('div');
      stars.className = 'soundcloud-tempo-stars';
      field.append(stars);
      doc.body.prepend(field);
      entry.field = field;
      entry.drift = createStarMotion((x, y) => {
        // Rebase a small margin instead of allocating a whole extra tile on each side.
        const baseX = Math.floor(x / 32) * 32;
        const baseY = Math.floor(y / 32) * 32;
        const position = `${baseX + 32}px ${baseY + 32}px`;
        if (stars.style.backgroundPosition !== position)
          stars.style.backgroundPosition = position;
        stars.style.transform = `translate3d(${x - baseX}px, ${y - baseY}px, 0)`;
      }, doc.defaultView);
      entry.motion = () => {
        const active = !doc.hidden && moving() && !forcedColors?.matches;
        stars.style.willChange = active ? 'transform' : 'auto';
        entry.drift(active ? speed : 0);
      };
      doc.addEventListener('visibilitychange', entry.motion);
      entry.motion();
    }
  }

  function render(next) {
    const updated = [];
    try {
      for (const entry of [...documents.values()]) {
        if (entry !== primary && !sameOrigin(entry.document)) {
          releaseDocument(entry);
          continue;
        }
        renderDocument(entry, next);
        updated.push(entry);
      }
    } catch (error) {
      const failures = [error];
      for (const entry of updated.reverse()) {
        try {
          renderDocument(entry, selected);
        } catch (failure) {
          failures.push(failure);
        }
      }
      if (failures.length > 1)
        throw new AggregateError(failures, 'Could not restore the appearance');
      throw error;
    }
  }

  function attachDocument(doc, { widget = false } = {}) {
    if (
      disposed ||
      documents.has(doc) ||
      documents.size >= 17 ||
      !sameOrigin(doc)
    )
      throw new TypeError('Invalid appearance document');
    let entry = { document: doc, widget: Boolean(widget) };
    renderDocument(entry, selected);
    documents.set(doc, entry);
    return () => {
      if (!entry) return;
      const owned = entry;
      entry = null;
      releaseDocument(owned);
    };
  }

  function suppressTransitionsForSwap() {
    if (!uiRevamp) return;
    const roots = [...documents.values()].map((e) => e.root).filter(Boolean);
    for (const root of roots) root.setAttribute('data-tempo-switching', 'true');
    const clear = () => {
      for (const root of roots) root.removeAttribute('data-tempo-switching');
    };
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => window.requestAnimationFrame(clear));
    } else {
      clear();
    }
  }

  function change(next, persist) {
    if (disposed || selected === next) return false;
    suppressTransitionsForSwap();
    render(next);
    selected = next;
    let failed = false;
    let failure;
    if (persist) {
      try {
        if (!storage) throw new Error('Appearance storage is unavailable');
        storage.setItem(key, next);
      } catch (error) {
        failed = true;
        failure = error;
      }
    }
    onChange?.(next);
    if (failed) onError?.(failure);
    return true;
  }

  function persistKey(storageKey, value) {
    try {
      if (!storage) throw new Error('Appearance storage is unavailable');
      storage.setItem(storageKey, String(value));
    } catch (error) {
      onError?.(error);
    }
  }

  function applyAndNotify() {
    suppressTransitionsForSwap();
    render(selected);
    onChange?.(selected);
  }

  function updateArtwork(url, trackKey) {
    if (disposed || (selected !== 'adaptive' && !(uiRevamp && ambientGlow)))
      return;
    const seed = url || '';
    if (!seed) {
      if (!adaptivePalette && trackKey) {
        adaptivePalette = sampleCoverPalette('', trackKey);
        for (const entry of documents.values()) {
          applyPaletteVars(entry.root);
          entry.oil?.refreshTheme();
          if (artworkColor || avatarColor) syncThemeGrade(entry.document, !entry.widget);
        }
      }
      return;
    }
    if (seed === lastArtworkSeed) return;
    lastArtworkSeed = seed;
    const applyResolved = (palette) => {
      if (disposed) return;
      adaptivePalette = palette;
      for (const entry of documents.values()) {
        applyPaletteVars(entry.root);
        entry.oil?.refreshTheme();
        if (artworkColor || avatarColor) syncThemeGrade(entry.document, !entry.widget);
      }
      if (selected === 'adaptive') onChange?.(selected);
    };
    const immediate = sampleCoverPalette(url, trackKey, (sampled, keyUsed) => {
      if (keyUsed === lastArtworkSeed) applyResolved(sampled);
    });
    applyResolved(immediate);
  }

  function sync(event) {
    if (!storage || event.storageArea !== storage) return;
    if (event.key === speedKey || event.key === null) {
      const value = event.key === null ? 1.5 : Number(event.newValue);
      speed = value >= 0.5 && value <= 4 ? value : 1.5;
      refreshMotion();
    }
    if (event.key === motionKey || event.key === null) {
      const next =
        motionModes.has(event.newValue) && event.key !== null
          ? event.newValue
          : 'system';
      if (motion !== next) {
        motion = next;
        for (const entry of documents.values()) entry.motion?.();
        onChange?.(selected);
      }
    }
    let extraChanged = false;
    if (event.key === APPEARANCE_KEYS.accent || event.key === null) {
      const next = event.key === null ? 'auto' : event.newValue;
      const clean = ACCENT_MODES.has(next) ? next : 'auto';
      if (accent !== clean) {
        accent = clean;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.glassStyle || event.key === null) {
      const next = event.key === null ? 'crystal' : event.newValue;
      const clean = GLASS_STYLES.has(next) ? next : 'crystal';
      if (glassStyle !== clean) {
        glassStyle = clean;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.glassIntensity || event.key === null) {
      const clean = event.key === null ? 100 : parseIntensity(event.newValue);
      if (glassIntensity !== clean) {
        glassIntensity = clean;
        extraChanged = true;
      }
    }
    const syncBool = (k, cur, assign, defTrue = false) => {
      if (event.key !== k && event.key !== null) return;
      const next = defTrue
        ? event.key === null || event.newValue !== 'false'
        : event.key !== null && event.newValue === 'true';
      if (cur !== next) {
        assign(next);
        extraChanged = true;
      }
    };
    syncBool(APPEARANCE_KEYS.solidPlayer, solidPlayer, (v) => (solidPlayer = v));
    syncBool(APPEARANCE_KEYS.artworkGlass, artworkGlass, (v) => (artworkGlass = v));
    syncBool(APPEARANCE_KEYS.artworkColor, artworkColor, (v) => (artworkColor = v));
    syncBool(APPEARANCE_KEYS.avatarColor, avatarColor, (v) => (avatarColor = v));
    if (event.key === APPEARANCE_KEYS.prismColors || event.key === null) {
      const clean =
        event.key === null ? { ...DEFAULT_PRISM_COLORS } : readPrismColors(storage);
      if (prismColors.mode !== clean.mode || prismColors.a !== clean.a || prismColors.b !== clean.b) {
        prismColors = clean;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.customTheme || event.key === null) {
      const clean =
        event.key === null ? normalizeCustomTheme(null) : readCustomTheme(storage);
      if (
        customTheme.ground !== clean.ground ||
        customTheme.surface !== clean.surface ||
        customTheme.accent !== clean.accent ||
        customTheme.accent2 !== clean.accent2
      ) {
        customTheme = clean;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.oilSpill || event.key === null) {
      const next = event.key !== null && event.newValue === 'true';
      if (oilSpill !== next || bgFx.oil.enabled !== next) {
        oilSpill = next;
        bgFx.oil.enabled = next;
        extraChanged = true;
      }
    }
    syncBool(APPEARANCE_KEYS.uiRevamp, uiRevamp, (v) => (uiRevamp = v));
    syncBool(APPEARANCE_KEYS.hideUpsells, hideUpsells, (v) => (hideUpsells = v));
    syncBool(APPEARANCE_KEYS.focusFeed, focusFeed, (v) => (focusFeed = v));
    syncBool(APPEARANCE_KEYS.ambientGlow, ambientGlow, (v) => (ambientGlow = v), true);
    if (syncBgFxEvent(bgFx, event)) {
      oilSpill = Boolean(bgFx.oil.enabled);
      extraChanged = true;
    }
    if (extraChanged) applyAndNotify();
    if (event.key !== key && event.key !== null) return;
    const next = event.key === null ? 'native' : event.newValue;
    change(modes.has(next) ? next : 'native', false);
  }

  function ready() {
    if (disposed) return;
    render(selected);
    onChange?.(selected);
  }

  function moving() {
    return motion === 'on' || (motion === 'system' && !reducedMotion?.matches);
  }

  function refreshMotion() {
    const canOil = !forcedColors?.matches;
    for (const entry of documents.values()) {
      entry.motion?.();
      entry.oil?.setAnimate(canOil);
    }
    onChange?.(selected);
  }

  if (document.documentElement) render(selected);
  else document.addEventListener('DOMContentLoaded', ready, { once: true });
  window.addEventListener('storage', sync);
  reducedMotion?.addEventListener('change', refreshMotion);
  forcedColors?.addEventListener('change', refreshMotion);
  return Object.freeze({
    mode: () => selected,
    motion: () => (moving() ? 'on' : 'off'),
    speed: () => speed,
    setSpeed(next) {
      if (!Number.isFinite(next) || next < 0.5 || next > 4)
        throw new TypeError('Star speed must be between 0.5 and 4');
      speed = next;
      refreshMotion();
      try {
        if (!storage) throw new Error('Appearance storage is unavailable');
        storage.setItem(speedKey, String(next));
      } catch (error) {
        onError?.(error);
      }
    },
    setMotion(next) {
      if (!motionModes.has(next)) throw new TypeError('Invalid star motion');
      if (motion === next) return false;
      motion = next;
      for (const entry of documents.values()) entry.motion?.();
      onChange?.(selected);
      try {
        if (!storage) throw new Error('Appearance storage is unavailable');
        storage.setItem(motionKey, next);
      } catch (error) {
        onError?.(error);
      }
      return true;
    },
    attachDocument,
    setMode(next) {
      if (!modes.has(next)) throw new TypeError('Invalid appearance mode');
      return change(next, true);
    },
    accent: () => accent,
    setAccent(next) {
      if (!ACCENT_MODES.has(next)) throw new TypeError('Invalid accent mode');
      if (disposed || accent === next) return false;
      accent = next;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.accent, next);
      return true;
    },
    glassStyle: () => glassStyle,
    setGlassStyle(next) {
      if (!GLASS_STYLES.has(next)) throw new TypeError('Invalid glass style');
      if (disposed || glassStyle === next) return false;
      glassStyle = next;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.glassStyle, next);
      return true;
    },
    glassIntensity: () => glassIntensity,
    setGlassIntensity(next) {
      const n = Math.round(Number(next));
      if (!Number.isFinite(n) || n < 0 || n > 200)
        throw new TypeError('Glass intensity must be between 0 and 200');
      if (disposed || glassIntensity === n) return false;
      glassIntensity = n;
      for (const entry of documents.values()) {
        entry.root?.style?.setProperty?.('--tempo-glass-i', (n / 100).toFixed(2));
        entry.root?.toggleAttribute?.('data-tempo-glass-off', n === 0);
        if (entry.optics) updateOpticalGlassIntensity(entry.optics, n);
      }
      onChange?.(selected);
      persistKey(APPEARANCE_KEYS.glassIntensity, n);
      return true;
    },
    solidPlayer: () => solidPlayer,
    setSolidPlayer(next) {
      const value = Boolean(next);
      if (disposed || solidPlayer === value) return false;
      solidPlayer = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.solidPlayer, value);
      return true;
    },
    artworkGlass: () => artworkGlass,
    setArtworkGlass(next) {
      const value = Boolean(next);
      if (disposed || artworkGlass === value) return false;
      artworkGlass = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.artworkGlass, value);
      return true;
    },
    artworkColor: () => artworkColor,
    setArtworkColor(next) {
      const value = Boolean(next);
      if (disposed || artworkColor === value) return false;
      artworkColor = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.artworkColor, value);
      return true;
    },
    avatarColor: () => avatarColor,
    setAvatarColor(next) {
      const value = Boolean(next);
      if (disposed || avatarColor === value) return false;
      avatarColor = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.avatarColor, value);
      return true;
    },
    prismColors: () => ({ ...prismColors }),
    setPrismColors(patch) {
      if (disposed || !patch || typeof patch !== 'object') return false;
      const next = normalizePrismColors({ ...prismColors, ...patch });
      if (
        next.mode === prismColors.mode &&
        next.a === prismColors.a &&
        next.b === prismColors.b
      )
        return false;
      prismColors = next;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.prismColors, JSON.stringify(prismColors));
      return true;
    },
    customTheme: () => ({ ...customTheme }),
    setCustomTheme(patch) {
      if (disposed || !patch || typeof patch !== 'object') return false;
      const next = normalizeCustomTheme({ ...customTheme, ...patch });
      if (
        next.ground === customTheme.ground &&
        next.surface === customTheme.surface &&
        next.accent === customTheme.accent &&
        next.accent2 === customTheme.accent2
      )
        return false;
      customTheme = next;
      if (selected === 'custom') applyAndNotify();
      else onChange?.(selected);
      persistKey(APPEARANCE_KEYS.customTheme, JSON.stringify({
        ground: customTheme.ground,
        surface: customTheme.surface,
        accent: customTheme.accent,
        accent2: customTheme.accent2,
      }));
      return true;
    },
    oilSpill: () => Boolean(bgFx.oil.enabled),
    setOilSpill(next) {
      const value = Boolean(next);
      if (disposed || bgFx.oil.enabled === value) return false;
      bgFx.oil.enabled = value;
      oilSpill = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.oilSpill, value);
      persistKey(BG_FX_KEYS.shaders, serializeBgFx(bgFx));
      return true;
    },
    bgFx: () => cloneBgFx(bgFx),
    setBgFx(patch) {
      if (disposed || !patch || typeof patch !== 'object') return false;
      const wasActive = hasAnyBgFx(bgFx);
      const wasOil = Boolean(bgFx.oil.enabled);
      const changed = patchBgFxState(bgFx, patch);
      if (!changed) return false;
      oilSpill = Boolean(bgFx.oil.enabled);
      const nowActive = hasAnyBgFx(bgFx);
      // Fast live-uniform update when engine is already active and mount state didn't change
      if (wasActive && nowActive && wasOil === oilSpill) {
        const cfg = { ...cloneBgFx(bgFx), prismColors: { ...prismColors } };
        for (const entry of documents.values()) {
          entry.oil?.setConfig(cfg);
          entry.oil?.refreshTheme();
        }
        onChange?.(selected);
      } else {
        applyAndNotify();
      }
      if ('syncTheme' in patch) persistKey(BG_FX_KEYS.syncTheme, bgFx.syncTheme);
      if ('fpsLimit' in patch) persistKey(BG_FX_KEYS.fpsLimit, bgFx.fpsLimit);
      if (wasOil !== oilSpill) persistKey(APPEARANCE_KEYS.oilSpill, oilSpill);
      persistKey(BG_FX_KEYS.shaders, serializeBgFx(bgFx));
      return true;
    },
    uiRevamp: () => uiRevamp,
    setUiRevamp(next) {
      const value = Boolean(next);
      if (disposed || uiRevamp === value) return false;
      uiRevamp = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.uiRevamp, value);
      return true;
    },
    hideUpsells: () => hideUpsells,
    setHideUpsells(next) {
      const value = Boolean(next);
      if (disposed || hideUpsells === value) return false;
      hideUpsells = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.hideUpsells, value);
      return true;
    },
    focusFeed: () => focusFeed,
    setFocusFeed(next) {
      const value = Boolean(next);
      if (disposed || focusFeed === value) return false;
      focusFeed = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.focusFeed, value);
      return true;
    },
    ambientGlow: () => ambientGlow,
    setAmbientGlow(next) {
      const value = Boolean(next);
      if (disposed || ambientGlow === value) return false;
      ambientGlow = value;
      applyAndNotify();
      persistKey(APPEARANCE_KEYS.ambientGlow, value);
      return true;
    },
    reloadFromStorage() {
      if (disposed || !storage) return;
      try {
        const savedMode = storage.getItem(key);
        selected = modes.has(savedMode) ? savedMode : 'native';
        const savedAccent = storage.getItem(APPEARANCE_KEYS.accent);
        accent = ACCENT_MODES.has(savedAccent) ? savedAccent : 'auto';
        const savedGlass = storage.getItem(APPEARANCE_KEYS.glassStyle);
        glassStyle = GLASS_STYLES.has(savedGlass) ? savedGlass : 'crystal';
        glassIntensity = parseIntensity(
          storage.getItem(APPEARANCE_KEYS.glassIntensity),
        );
        solidPlayer = storage.getItem(APPEARANCE_KEYS.solidPlayer) === 'true';
        artworkGlass = storage.getItem(APPEARANCE_KEYS.artworkGlass) === 'true';
        artworkColor = storage.getItem(APPEARANCE_KEYS.artworkColor) === 'true';
        avatarColor = storage.getItem(APPEARANCE_KEYS.avatarColor) === 'true';
        prismColors = readPrismColors(storage);
        customTheme = readCustomTheme(storage);
        bgFx = readBgFx(storage);
        oilSpill = Boolean(bgFx.oil.enabled);
        uiRevamp = storage.getItem(APPEARANCE_KEYS.uiRevamp) === 'true';
        hideUpsells = storage.getItem(APPEARANCE_KEYS.hideUpsells) === 'true';
        focusFeed = storage.getItem(APPEARANCE_KEYS.focusFeed) === 'true';
        ambientGlow = storage.getItem(APPEARANCE_KEYS.ambientGlow) !== 'false';
      } catch {}
      applyAndNotify();
    },
    needsArtwork: () =>
      !disposed && (selected === 'adaptive' || (uiRevamp && ambientGlow)),
    updateArtwork,
    dispose() {
      if (disposed) return;
      disposed = true;
      window.removeEventListener('storage', sync);
      reducedMotion?.removeEventListener('change', refreshMotion);
      forcedColors?.removeEventListener('change', refreshMotion);
      document.removeEventListener('DOMContentLoaded', ready);
      selected = 'native';
      accent = 'auto';
      glassStyle = 'crystal';
      glassIntensity = 100;
      prismColors = { ...DEFAULT_PRISM_COLORS };
      artworkGlass = false;
      artworkColor = false;
      avatarColor = false;
      customTheme = normalizeCustomTheme(null);
      solidPlayer = false;
      oilSpill = false;
      bgFx = createDefaultBgFx();
      uiRevamp = false;
      const failures = [];
      for (const entry of [...documents.values()]) {
        try {
          releaseDocument(entry);
        } catch (error) {
          failures.push(error);
        }
      }
      css = undefined;
      revampCss = undefined;
      if (failures.length)
        throw new AggregateError(failures, 'Could not restore the appearance');
    },
  });
}
