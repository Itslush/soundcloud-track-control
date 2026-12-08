import { createStarMotion } from './star-motion.js';
import { buildRevampCss } from './soundcloud-revamp.js';
import { createOpticalGlassSvg, supportsSvgBackdrop } from './optical-glass.js';
import { createSmoothScroll } from './smooth-scroll.js';
import { createRailShortcuts } from './rail-shortcuts.js';
import {
  ACCENT_MODES,
  APPEARANCE_KEYS,
  GLASS_STYLES,
  THEME_MODES,
  buildExtraThemeCss,
  lightThemeSelector,
  sampleCoverPalette,
  themeScopeSelector,
} from './soundcloud-themes.js';

export function createTempoAppearance({ onChange, onError } = {}) {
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
  let uiRevamp = false;
  let hideUpsells = false;
  let focusFeed = false;
  let ambientGlow = true;
  let adaptivePalette = null;
  let lastArtworkSeed = '';
  let css;
  let revampCss;
  let disposed = false;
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
    uiRevamp = storage.getItem(APPEARANCE_KEYS.uiRevamp) === 'true';
    hideUpsells = storage.getItem(APPEARANCE_KEYS.hideUpsells) === 'true';
    focusFeed = storage.getItem(APPEARANCE_KEYS.focusFeed) === 'true';
    const savedAmbient = storage.getItem(APPEARANCE_KEYS.ambientGlow);
    if (savedAmbient === 'false') ambientGlow = false;
  } catch {}

  function stylesheet() {
    const marks = [
      [38, 72, 'diamond', 0.7, 0],
      [184, 126, 'ray', 1.15, 12],
      [346, 44, 'pair', 0.8, 30],
      [594, 118, 'diamond', 0.65, 0],
      [826, 64, 'ray', 0.8, 0],
      [912, 228, 'diamond', 0.8, 0],
      [68, 318, 'ray', 0.7, 18],
      [262, 246, 'diamond', 0.8, 0],
      [458, 198, 'pair', 0.6, -24],
      [718, 286, 'ray', 1.3, 0],
      [846, 398, 'diamond', 0.65, 0],
      [144, 480, 'pair', 0.7, 15],
      [364, 386, 'ray', 0.75, 40],
      [540, 454, 'diamond', 0.7, 0],
      [64, 640, 'ray', 1.1, 0],
      [282, 598, 'diamond', 0.65, 0],
      [462, 714, 'ray', 0.65, 24],
      [668, 580, 'pair', 0.8, -18],
      [872, 678, 'ray', 1.2, 10],
      [170, 776, 'diamond', 0.8, 0],
      [610, 794, 'diamond', 0.6, 0],
      [776, 758, 'ray', 0.6, 45],
    ];
    const renderMark = ([x, y, shape, scale, rotation]) =>
      `<use href="#${shape}" transform="translate(${x} ${y})${rotation ? ` rotate(${rotation})` : ''} scale(${scale})"/>`;
    const coolMarks = marks.filter((_, i) => i % 3).map(renderMark).join('');
    const warmMarks = marks.filter((_, i) => !(i % 3)).map(renderMark).join('');
    const stars = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="840" viewBox="0 0 960 840"><defs><path id="ray" d="M0-4 .7-1 3.5 0 .7.8 0 4.5-.7.8-3.5 0-.7-1Z"/><path id="diamond" d="M0-1.8 1.1 0 0 1.8-1.1 0Z"/><g id="pair"><circle r=".85"/><path d="M4-3.5 4.65-2.5 4-1.5 3.35-2.5Z"/></g></defs><g fill="#c1ccdf" opacity=".32">${coolMarks}</g><g fill="#ece2d1" opacity=".27">${warmMarks}</g></svg>`;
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
          .soundcloud-tempo-starfield { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; }
          .soundcloud-tempo-stars { position: absolute; inset: -32px; background-image: url("data:image/svg+xml,${encodeSvg(stars)}"); background-size: 960px 840px; background-repeat: repeat; background-position: 32px 32px; transform: translate3d(0,0,0); }
          .l-container { background-color: transparent; }
          :is(.header,.header__inner,.playControls,.playControls__inner,.playControls__bg) { background-color: var(--tempo-page-surface) !important; border-color: var(--tempo-page-line); color: var(--tempo-page-ink); }
          .playControls { --button-secondary-background-color: var(--tempo-page-surface); --button-secondary-disabled-background-color: var(--tempo-page-surface); --button-secondary-active-background-color: var(--tempo-page-surface); --button-secondary-loading-background-color: var(--tempo-page-surface); }
          :is(.playbackSoundBadge__titleLink,.playbackTimeline__timePassed,.playbackTimeline__duration,.volume__button) { color: var(--tempo-page-ink); }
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
      }
      @media (forced-colors: active) {
        ${scope} .soundcloud-tempo-starfield { display: none; }
      }
    `.replace(/\n\s+/g, '\n');
  }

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

  function applyExtraAttributes(target) {
    if (!target) return;
    if (accent !== 'auto') target.setAttribute('data-tempo-accent', accent);
    else target.removeAttribute('data-tempo-accent');
    if (glassStyle !== 'crystal' || uiRevamp) {
      target.setAttribute('data-tempo-glass', glassStyle);
    } else {
      target.removeAttribute('data-tempo-glass');
    }
    if (uiRevamp) {
      target.setAttribute('data-tempo-ui', 'modern');
      if (supportsSvgBackdrop()) target.setAttribute('data-tempo-optics', 'svg');
      else target.removeAttribute('data-tempo-optics');
      if (hideUpsells) target.setAttribute('data-tempo-hide-upsells', 'true');
      else target.removeAttribute('data-tempo-hide-upsells');
      if (focusFeed) target.setAttribute('data-tempo-focus-feed', 'true');
      else target.removeAttribute('data-tempo-focus-feed');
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
        }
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
    const needsBase = next !== 'native' || accent !== 'auto';
    if (!needsBase && !uiRevamp) {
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
    if (uiRevamp && !entry.optics && !entry.widget) {
      const svg = createOpticalGlassSvg(doc, 'tempo');
      if (svg) {
        (doc.body || target).append(svg);
        entry.optics = svg;
      }
    } else if ((!uiRevamp || entry.widget) && entry.optics) {
      entry.optics.remove();
      entry.optics = undefined;
    }
    if (uiRevamp && !entry.widget && !entry.smoothScroll && doc.defaultView) {
      entry.smoothScroll = createSmoothScroll(doc.defaultView);
    } else if ((!uiRevamp || entry.widget) && entry.smoothScroll) {
      entry.smoothScroll();
      entry.smoothScroll = undefined;
    }
    if (uiRevamp && entry === primary && !entry.railShortcuts) {
      entry.railShortcuts = createRailShortcuts(doc);
    } else if (!uiRevamp && entry.railShortcuts) {
      entry.railShortcuts();
      entry.railShortcuts = undefined;
    }
    applyExtraAttributes(target);

    if (next === 'native' || entry.widget) {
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
        for (const entry of documents.values()) applyPaletteVars(entry.root);
      }
      return;
    }
    if (seed === lastArtworkSeed) return;
    lastArtworkSeed = seed;
    const applyResolved = (palette) => {
      if (disposed) return;
      adaptivePalette = palette;
      for (const entry of documents.values()) applyPaletteVars(entry.root);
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
    if (event.key === APPEARANCE_KEYS.uiRevamp || event.key === null) {
      const next = event.key !== null && event.newValue === 'true';
      if (uiRevamp !== next) {
        uiRevamp = next;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.hideUpsells || event.key === null) {
      const next = event.key !== null && event.newValue === 'true';
      if (hideUpsells !== next) {
        hideUpsells = next;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.focusFeed || event.key === null) {
      const next = event.key !== null && event.newValue === 'true';
      if (focusFeed !== next) {
        focusFeed = next;
        extraChanged = true;
      }
    }
    if (event.key === APPEARANCE_KEYS.ambientGlow || event.key === null) {
      const next = event.key === null || event.newValue !== 'false';
      if (ambientGlow !== next) {
        ambientGlow = next;
        extraChanged = true;
      }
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
    for (const entry of documents.values()) entry.motion?.();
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
