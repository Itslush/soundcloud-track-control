import {
  DEFAULT_FX,
  FX_STORAGE,
  PITCH_ENGINE_STORAGE,
  normalizeFxSettings,
  readFxSettings,
  readPitchEngine,
} from '../audio/master-fx.mjs';
import {
  DEFAULT_PRISM_COLORS,
  updateOpticalGlassIntensity,
  updateOpticalGlassPrismColors,
} from '../appearance/optical-glass.js';
import { initThemesTab } from './tempo-themes-ui.js';
import { initOnboarding } from './tempo-onboarding.js';
import { initShadersUi } from './tempo-shaders-ui.js';
import { initPitchOptionsUi } from './tempo-audio-ui.js';
import {
  KEYBIND_ACTIONS,
  eventToChord,
  formatChord,
} from './tempo-keybinds.js';
import { syncTempoRange } from './tempo-range.js';
import {
  KEEP_PITCH_STORAGE,
  KEEP_TEMPO_STORAGE,
  readKeepPitch,
  readKeepTempo,
} from '../userscript/inline-extras.js';
import {
  deleteCustomPreset,
  listPresets,
  saveCustomPreset,
} from './tempo-presets.js';

function formatTimestamp(seconds) {
  if (!Number.isFinite(seconds)) return 'Empty';
  const total = Math.max(0, seconds);
  const mins = Math.floor(total / 60);
  const secs = (total % 60).toFixed(1).padStart(4, '0');
  return `${mins}:${secs}`;
}

function formatFilterLabel(value) {
  const pct = Math.round(value * 100);
  if (pct === 0) return 'Flat';
  return pct < 0 ? `LPF ${Math.abs(pct)}%` : `HPF ${pct}%`;
}

export function createTempoExtrasUi({ ui, root, playback, services, actions }) {
  const get = (selector) => root.querySelector(selector);
  const bassSwapEl = get('#crossfade-bass-swap');
  const cueEntryEl = get('#crossfade-cue-entry');
  const keepTempoEl = get('#keep-tempo');
  const keepPitchEl = get('#keep-pitch');
  const accentEl = get('#accent-color');
  const glassInputs = [...root.querySelectorAll('input[name="glass-style"]')];
  const glassIntensityEl = get('#glass-intensity');
  const glassIntensityOut = get('#glass-intensity-value');
  const solidPlayerEl = get('#solid-player');
  const artworkGlassEl = get('#artwork-glass');
  const artworkColorEl = get('#artwork-theme-color');
  const avatarColorEl = get('#avatar-theme-color');
  const prismTintRow = get('.prism-tint-row');
  const prismModeBtns = [...root.querySelectorAll('.prism-mode-btn')];
  const prismSwatches = get('.prism-swatches');
  const prismColorA = get('#prism-color-a');
  const prismColorB = get('#prism-color-b');
  const shadersUi = initShadersUi({ root, appearance: services.appearance });
  const motions = [['scroll',get('#smooth-scroll')],['effects',get('#visual-motion')]];
  for (const [name, el] of motions) el?.addEventListener('change', () => services.appearance?.animation?.set(name, el.checked));
  const uiRevampEl = get('#ui-revamp');
  const revampOptsEl = get('.revamp-options');
  const uiAmbientEl = get('#ui-ambient-glow');
  const uiHideUpsellsEl = get('#ui-hide-upsells');
  const themesTab = initThemesTab({ root, appearance: services.appearance });
  const onboardingUi = initOnboarding({ root, appearance: services.appearance });
  const pitchOptionsUi = initPitchOptionsUi({ root, ui, services, actions });
  const pitchEngineEl = get('#pitch-engine');
  const outputMaxEl = get('#output-max-db');
  const fxBassEl = get('#fx-bass');
  const fxBassFreqEl = get('#fx-bass-freq');
  const fxMidEl = get('#fx-mid');
  const fxTrebleEl = get('#fx-treble');
  const fxFilterEl = get('#fx-filter');
  const fxFilterQEl = get('#fx-filter-q');
  const fxWidthEl = get('#fx-width');
  const fxWarmthEl = get('#fx-warmth');
  const fxSpaceEl = get('#fx-space');
  const fxRoomEl = get('#fx-room');
  const fxSpaceToneEl = get('#fx-space-tone');
  const fxSpacePreEl = get('#fx-space-predelay');
  const fxEchoEl = get('#fx-echo');
  const fxEchoMsEl = get('#fx-echo-ms');
  const fxEchoFbEl = get('#fx-echo-fb');
  const fxClipEl = get('#fx-soft-clip');
  const fxBassOut = get('#fx-bass-value');
  const fxBassFreqOut = get('#fx-bass-freq-value');
  const fxMidOut = get('#fx-mid-value');
  const fxTrebleOut = get('#fx-treble-value');
  const fxFilterOut = get('#fx-filter-value');
  const fxFilterQOut = get('#fx-filter-q-value');
  const fxWidthOut = get('#fx-width-value');
  const fxWarmthOut = get('#fx-warmth-value');
  const fxSpaceOut = get('#fx-space-value');
  const fxSpaceToneOut = get('#fx-space-tone-value');
  const fxSpacePreOut = get('#fx-space-predelay-value');
  const fxEchoOut = get('#fx-echo-value');
  const fxEchoMsOut = get('#fx-echo-ms-value');
  const fxEchoFbOut = get('#fx-echo-fb-value');
  const djToggleEl = get('#dj-mode-toggle');
  const djTargetEl = get('#dj-target');
  const djTargetWrap = get('.dj-target-wrap');
  const presetListEl = get('.preset-list');
  const presetNameEl = get('#preset-name');
  const presetUndoBtn = get('#preset-undo');
  const toolsStatusEl = get('#tools-status');
  const loopReadoutEl = get('#loop-readout');
  const bpmReadoutEl = get('#bpm-readout');
  const bpmTargetEl = get('#bpm-target');
  const exportBtn = get('#export-wav');
  const exportCancelBtn = get('#export-cancel');
  const kbMount = get('.keybinds-mount');
  const kbStatus = get('.kb-status');
  const diagnosticsGroup = get('.diagnostics-group');
  const hudEngine = get('#hud-engine');
  const hudRate = get('#hud-rate');
  const hudFill = get('.hud-meter-fill');
  const hudPeak = get('#hud-peak');
  const hudClip = get('#hud-clip');
  const hudCrossfade = get('#hud-crossfade');

  let activeTab = 'tracks';
  let recordingAction = null;
  let exportController = null;
  let hudFrame = 0;

  function applyFx(next, persist = true) {
    const clean = normalizeFxSettings(next);
    if (persist) {
      try {
        localStorage.setItem(FX_STORAGE, JSON.stringify(clean));
      } catch {
        ui.settingsStatus.textContent = 'FX setting could not be saved.';
      }
    }
    services.wasmAudio?.setFx(clean);
    syncFx();
  }

  function signedDb(value) {
    return `${value > 0 ? '+' : ''}${value} dB`;
  }

  function syncFx() {
    const fx = readFxSettings();
    const bind = (el, out, val, label) => {
      if (!el) return;
      el.value = String(val);
      if (out) out.value = label;
      syncTempoRange(el);
    };
    bind(fxBassEl, fxBassOut, fx.bassDb, `${fx.bassDb} dB`);
    bind(fxBassFreqEl, fxBassFreqOut, fx.bassFreq, `${fx.bassFreq} Hz`);
    bind(fxMidEl, fxMidOut, fx.midDb, signedDb(fx.midDb));
    bind(fxTrebleEl, fxTrebleOut, fx.trebleDb, signedDb(fx.trebleDb));
    fxFilterEl.value = String(Math.round(fx.filter * 100));
    fxFilterOut.value = formatFilterLabel(fx.filter);
    const filterFill =
      fx.filter === 0
        ? '0%'
        : `${((Number(fxFilterEl.value) + 100) / 200) * 100}%`;
    if (fxFilterEl.style.getPropertyValue('--range-fill') !== filterFill)
      fxFilterEl.style.setProperty('--range-fill', filterFill);
    bind(fxFilterQEl, fxFilterQOut, fx.filterQ, fx.filterQ.toFixed(1));
    const widthPct = Math.round(fx.width * 100);
    bind(
      fxWidthEl,
      fxWidthOut,
      widthPct,
      widthPct === 0 ? 'Mono' : `${widthPct}%`,
    );
    bind(fxWarmthEl, fxWarmthOut, Math.round(fx.warmth * 100), `${Math.round(fx.warmth * 100)}%`);
    bind(fxSpaceEl, fxSpaceOut, Math.round(fx.space * 100), `${Math.round(fx.space * 100)}%`);
    fxRoomEl.value = fx.room;
    bind(fxSpaceToneEl, fxSpaceToneOut, Math.round(fx.spaceTone * 100), `${Math.round(fx.spaceTone * 100)}%`);
    bind(fxSpacePreEl, fxSpacePreOut, fx.spacePreDelay, `${fx.spacePreDelay} ms`);
    bind(fxEchoEl, fxEchoOut, Math.round(fx.echo * 100), `${Math.round(fx.echo * 100)}%`);
    bind(fxEchoMsEl, fxEchoMsOut, fx.echoMs, `${fx.echoMs} ms`);
    bind(fxEchoFbEl, fxEchoFbOut, Math.round(fx.echoFeedback * 100), `${Math.round(fx.echoFeedback * 100)}%`);
    fxClipEl.checked = fx.softClip;
  }

  function currentFxFromInputs() {
    return normalizeFxSettings({
      bassDb: Number(fxBassEl.value),
      bassFreq: Number(fxBassFreqEl?.value ?? DEFAULT_FX.bassFreq),
      midDb: Number(fxMidEl?.value ?? DEFAULT_FX.midDb),
      trebleDb: Number(fxTrebleEl?.value ?? DEFAULT_FX.trebleDb),
      filter: Number(fxFilterEl.value) / 100,
      filterQ: Number(fxFilterQEl?.value ?? DEFAULT_FX.filterQ),
      width: Number(fxWidthEl?.value ?? 100) / 100,
      warmth: Number(fxWarmthEl?.value ?? 0) / 100,
      space: Number(fxSpaceEl.value) / 100,
      room: fxRoomEl.value,
      spaceTone: Number(fxSpaceToneEl?.value ?? 65) / 100,
      spacePreDelay: Number(fxSpacePreEl?.value ?? DEFAULT_FX.spacePreDelay),
      echo: Number(fxEchoEl?.value ?? 0) / 100,
      echoMs: Number(fxEchoMsEl?.value ?? DEFAULT_FX.echoMs),
      echoFeedback: Number(fxEchoFbEl?.value ?? 35) / 100,
      softClip: fxClipEl.checked,
    });
  }

  for (const el of [
    fxBassEl,
    fxBassFreqEl,
    fxMidEl,
    fxTrebleEl,
    fxFilterEl,
    fxFilterQEl,
    fxWidthEl,
    fxWarmthEl,
    fxSpaceEl,
    fxRoomEl,
    fxSpaceToneEl,
    fxSpacePreEl,
    fxEchoEl,
    fxEchoMsEl,
    fxEchoFbEl,
    fxClipEl,
  ]) {
    if (!el) continue;
    el.addEventListener('input', () => applyFx(currentFxFromInputs(), true));
    el.addEventListener('change', () => applyFx(currentFxFromInputs(), true));
  }

  get('#fx-reset').addEventListener('click', () => {
    try {
      localStorage.removeItem(FX_STORAGE);
    } catch {}
    applyFx({ ...DEFAULT_FX }, false);
    toolsStatusEl.textContent = 'FX reset to flat bypass.';
  });

  keepTempoEl?.addEventListener('change', () => {
    try {
      localStorage.setItem(KEEP_TEMPO_STORAGE, String(keepTempoEl.checked));
      actions.keepTempoChanged?.(keepTempoEl.checked);
      services.crossfade?.settingsChanged();
      ui.settingsStatus.textContent = keepTempoEl.checked
        ? 'Tempo stays across unsaved tracks.'
        : 'Unsaved tracks reset to 1×.';
    } catch {
      keepTempoEl.checked = readKeepTempo();
      ui.settingsStatus.textContent = 'Could not save this preference.';
    }
  });

  keepPitchEl?.addEventListener('change', () => {
    try {
      localStorage.setItem(KEEP_PITCH_STORAGE, String(keepPitchEl.checked));
      actions.keepPitchChanged?.(keepPitchEl.checked);
      services.crossfade?.settingsChanged();
      ui.settingsStatus.textContent = keepPitchEl.checked
        ? 'Pitch shift stays across tracks.'
        : 'Unsaved tracks reset to 0 st.';
    } catch {
      keepPitchEl.checked = readKeepPitch();
      ui.settingsStatus.textContent = 'Could not save this preference.';
    }
  });

  accentEl?.addEventListener('change', () => {
    services.appearance?.setAccent?.(accentEl.value);
    syncAppearanceExtras();
  });

  for (const input of glassInputs) {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      services.appearance?.setGlassStyle?.(input.value);
      syncAppearanceExtras();
    });
  }

  const onGlassIntensity = () => {
    const n = Math.round(Number(glassIntensityEl.value));
    services.appearance?.setGlassIntensity?.(n);
    syncAppearanceExtras();
  };
  glassIntensityEl?.addEventListener('input', onGlassIntensity);
  glassIntensityEl?.addEventListener('change', onGlassIntensity);

  solidPlayerEl?.addEventListener('change', () => {
    services.appearance?.setSolidPlayer?.(solidPlayerEl.checked);
    syncAppearanceExtras();
  });

  artworkGlassEl?.addEventListener('change', () => {
    services.appearance?.setArtworkGlass?.(artworkGlassEl.checked);
    syncAppearanceExtras();
  });

  artworkColorEl?.addEventListener('change', () => {
    services.appearance?.setArtworkColor?.(artworkColorEl.checked);
    actions.updateAll?.();
    syncAppearanceExtras();
  });

  avatarColorEl?.addEventListener('change', () => {
    services.appearance?.setAvatarColor?.(avatarColorEl.checked);
    syncAppearanceExtras();
  });

  for (const btn of prismModeBtns) {
    btn.addEventListener('click', () => {
      services.appearance?.setPrismColors?.({ mode: btn.dataset.prismMode || 'rgb' });
      syncAppearanceExtras();
    });
  }
  const onPrismPick = () => {
    services.appearance?.setPrismColors?.({
      mode: 'custom',
      a: prismColorA?.value,
      b: prismColorB?.value,
    });
    syncAppearanceExtras();
  };
  prismColorA?.addEventListener('input', onPrismPick);
  prismColorA?.addEventListener('change', onPrismPick);
  prismColorB?.addEventListener('input', onPrismPick);
  prismColorB?.addEventListener('change', onPrismPick);

  uiRevampEl?.addEventListener('change', () => {
    services.appearance?.setUiRevamp?.(uiRevampEl.checked);
    syncAppearanceExtras();
    ui.settingsStatus.textContent = uiRevampEl.checked
      ? 'Experimental SoundCloud UI enabled.'
      : 'Classic SoundCloud UI restored.';
  });

  uiAmbientEl?.addEventListener('change', () => {
    services.appearance?.setAmbientGlow?.(uiAmbientEl.checked);
  });

  uiHideUpsellsEl?.addEventListener('change', () => {
    services.appearance?.setHideUpsells?.(uiHideUpsellsEl.checked);
  });

  function syncAppearanceExtras() {
    const app = services.appearance;
    if (!app) return;
    if (accentEl && accentEl.value !== app.accent?.()) {
      accentEl.value = app.accent?.() ?? 'auto';
    }
    const glass = app.glassStyle?.() ?? 'crystal';
    if (ui.host?.dataset) ui.host.dataset.tempoGlass = glass;
    for (const input of glassInputs) input.checked = input.value === glass;
    const intensity = app.glassIntensity?.() ?? 100;
    if (glassIntensityEl) {
      glassIntensityEl.value = String(intensity);
      if (glassIntensityOut) glassIntensityOut.value = `${intensity}%`;
      syncTempoRange(glassIntensityEl);
    }
    ui.host?.style?.setProperty?.('--tempo-glass-i', (intensity / 100).toFixed(2));
    const prism = app.prismColors?.() ?? DEFAULT_PRISM_COLORS;
    const shadowSvg = root.querySelector('.soundcloud-tempo-optics');
    if (shadowSvg) {
      const cs = getComputedStyle(document.documentElement);
      updateOpticalGlassPrismColors(shadowSvg, prism, {
        themeA: cs.getPropertyValue('--tempo-page-accent').trim() || '#ff5500',
        themeB: cs.getPropertyValue('--tempo-theme-accent2').trim() || '#38bdf8',
        intensityPercent: intensity,
      });
      updateOpticalGlassIntensity(shadowSvg, intensity);
    }
    if (solidPlayerEl) solidPlayerEl.checked = Boolean(app.solidPlayer?.());
    if (artworkGlassEl) artworkGlassEl.checked = Boolean(app.artworkGlass?.());
    if (artworkColorEl) artworkColorEl.checked = Boolean(app.artworkColor?.());
    if (avatarColorEl) avatarColorEl.checked = Boolean(app.avatarColor?.());
    const bg = app.bgFx?.();
    const showPrismTint = glass === 'prism' || Boolean(bg?.prism?.enabled);
    if (prismTintRow) prismTintRow.hidden = !showPrismTint;
    for (const btn of prismModeBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.prismMode === prism.mode));
    }
    if (prismSwatches) prismSwatches.hidden = prism.mode !== 'custom';
    if (prismColorA && prismColorA.value !== prism.a) prismColorA.value = prism.a;
    if (prismColorB && prismColorB.value !== prism.b) prismColorB.value = prism.b;
    const options = get('[data-motion-options]');
    if (options) options.hidden = !app.animation;
    if (app.animation) {
      for (const [name, el] of motions) if (el) el.checked = app.animation.enabled(name);
      const note = get('#motion-note');
      note.hidden = !app.animation.reduced() ||
        (app.animation.enabled('effects') && app.animation.enabled('scroll'));
      note.textContent = app.animation.enabled('effects')
        ? 'Reduced motion is on. You can enable smooth scrolling here.'
        : 'Reduced motion is on. Enable animation here to resume shaders and the visualizer.';
    }
    shadersUi.sync();
    const revamped = Boolean(app.uiRevamp?.());
    if (uiRevampEl) uiRevampEl.checked = revamped;
    if (revampOptsEl) revampOptsEl.hidden = !revamped;
    if (uiAmbientEl) uiAmbientEl.checked = Boolean(app.ambientGlow?.());
    if (uiHideUpsellsEl) uiHideUpsellsEl.checked = Boolean(app.hideUpsells?.());
    themesTab?.sync();
    onboardingUi?.sync();
  }
  syncAppearanceExtras();

  for (const el of [bassSwapEl, cueEntryEl]) {
    el.addEventListener('change', () => {
      try {
        services.crossfade?.set(
          get('#crossfade').checked,
          Number(get('#crossfade-seconds').value),
          {
            bassSwap: bassSwapEl.checked,
            cueEntry: cueEntryEl.checked,
          },
        );
      } catch (error) {
        ui.settingsStatus.textContent = `Crossfade could not be saved. ${error.message}`;
        sync();
      }
    });
  }

  pitchEngineEl.addEventListener('change', () => {
    try {
      localStorage.setItem(
        PITCH_ENGINE_STORAGE,
        JSON.stringify(pitchEngineEl.value),
      );
      ui.settingsStatus.textContent = '';
    } catch {
      ui.settingsStatus.textContent = 'Pitch engine could not be saved.';
    }
    services.crossfade?.settingsChanged();
    actions.updateAll();
  });

  outputMaxEl.addEventListener('change', () => {
    try {
      services.outputLevel.setMax(outputMaxEl.value);
      ui.settingsStatus.textContent = '';
      actions.updateAll();
    } catch (error) {
      ui.settingsStatus.textContent = error.message;
      services.outputLevel.syncUI();
    }
  });

  djToggleEl.addEventListener('change', () => {
    services.djMode?.setEnabled(djToggleEl.checked);
    syncDeckTools();
  });

  djTargetEl.addEventListener('change', () => {
    services.djMode?.setTarget(djTargetEl.value);
    syncDeckTools();
  });

  let lastPresetKey = '';

  function renderPresets() {
    const presets = listPresets();
    const currentRate = Math.round(playback.rate * 1000) / 1000;
    const currentShift =
      Math.round((services.timeline.keyShift() ?? playback.keyShift) * 1000) /
      1000;
    const currentPreserve = actions.preservesKey();
    const currentFx = JSON.stringify(readFxSettings());
    const shapeKey = presets.map((p) => `${p.name}:${p.builtin ? 1 : 0}`).join('|');
    const matchesPreset = (preset) =>
      preset.rate === currentRate &&
      preset.keyShift === currentShift &&
      preset.preserve === currentPreserve &&
      JSON.stringify(normalizeFxSettings(preset.fx)) === currentFx;
    if (shapeKey === lastPresetKey && presetListEl.children.length === presets.length) {
      for (let i = 0; i < presets.length; i++) {
        const btn = presetListEl.children[i]?.firstElementChild;
        const pressed = String(matchesPreset(presets[i]));
        if (btn && btn.getAttribute('aria-pressed') !== pressed)
          btn.setAttribute('aria-pressed', pressed);
      }
      if (presetUndoBtn) presetUndoBtn.hidden = !actions.canUndoPreset?.();
      return;
    }
    lastPresetKey = shapeKey;
    presetListEl.replaceChildren();
    for (const preset of presets) {
      const wrap = document.createElement('span');
      wrap.className = 'preset-item';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-chip';
      btn.textContent = preset.name;
      btn.setAttribute('aria-pressed', String(matchesPreset(preset)));
      btn.addEventListener('click', () => {
        actions.applyPreset?.(preset);
        toolsStatusEl.textContent = `Applied ${preset.name}.`;
        sync();
      });
      wrap.append(btn);
      if (!preset.builtin) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'preset-del';
        del.textContent = '×';
        del.setAttribute('aria-label', `Delete preset ${preset.name}`);
        del.addEventListener('click', () => {
          deleteCustomPreset(preset.name);
          toolsStatusEl.textContent = `Deleted ${preset.name}.`;
          renderPresets();
        });
        wrap.append(del);
      }
      presetListEl.append(wrap);
    }
    if (presetUndoBtn) presetUndoBtn.hidden = !actions.canUndoPreset?.();
  }

  presetUndoBtn?.addEventListener('click', () => {
    if (!actions.undoPreset?.()) return;
    toolsStatusEl.textContent = 'Reverted previous preset.';
    sync();
  });

  get('#preset-save').addEventListener('click', () => {
    try {
      const saved = saveCustomPreset(presetNameEl.value, {
        rate: playback.rate,
        keyShift: services.timeline.keyShift() ?? playback.keyShift,
        preserve: actions.preservesKey(),
        fx: readFxSettings(),
      });
      presetNameEl.value = '';
      toolsStatusEl.textContent = `Saved preset "${saved.name}".`;
      renderPresets();
    } catch (error) {
      toolsStatusEl.textContent = error.message;
    }
  });

  get('#loop-a').addEventListener('click', () => {
    services.deckTools?.setA();
    syncDeckTools();
  });
  get('#loop-b').addEventListener('click', () => {
    const state = services.deckTools?.setB();
    if (!state?.active)
      toolsStatusEl.textContent =
        'Move playback after Point A before setting B.';
    syncDeckTools();
  });
  get('#loop-clear').addEventListener('click', () => {
    services.deckTools?.clearLoop();
    syncDeckTools();
  });

  for (const pad of root.querySelectorAll('.cue-pad')) {
    pad.addEventListener('click', (event) => {
      const idx = Number(pad.dataset.cue);
      if (event.shiftKey) services.deckTools?.clearCue(idx);
      else services.deckTools?.triggerCue(idx);
      syncDeckTools();
    });
  }
  for (const clr of root.querySelectorAll('.cue-clear')) {
    clr.addEventListener('click', () => {
      const idx = Number(clr.dataset.cueClear);
      services.deckTools?.clearCue(idx);
      syncDeckTools();
    });
  }

  get('#bpm-tap').addEventListener('click', () => {
    services.deckTools?.tapBpm();
    syncDeckTools();
  });
  get('#bpm-reset').addEventListener('click', () => {
    services.deckTools?.resetBpm();
    syncDeckTools();
  });
  get('#bpm-lock').addEventListener('click', () => {
    try {
      const next = services.deckTools?.applyTargetBpm(bpmTargetEl.value);
      toolsStatusEl.textContent = `Matched speed to ${next}×.`;
      syncDeckTools();
    } catch (error) {
      toolsStatusEl.textContent = error.message;
    }
  });

  exportBtn.addEventListener('click', async () => {
    if (exportController) return;
    exportController = new AbortController();
    exportBtn.disabled = true;
    exportCancelBtn.hidden = false;
    try {
      const file = await actions.exportWav?.(
        exportController.signal,
        (_pct, msg) => {
          toolsStatusEl.textContent = msg;
        },
      );
      if (file) toolsStatusEl.textContent = `Saved ${file}.`;
    } catch (error) {
      toolsStatusEl.textContent =
        error?.name === 'AbortError'
          ? 'WAV export cancelled.'
          : error?.message || 'WAV export failed.';
    } finally {
      exportController = null;
      exportBtn.disabled = false;
      exportCancelBtn.hidden = true;
    }
  });
  exportCancelBtn.addEventListener('click', () => exportController?.abort());

  function stopRecording(message = '', refocus = false) {
    if (recordingAction === null) return;
    const action = recordingAction;
    recordingAction = null;
    services.keybinds?.setRecording(false);
    window.removeEventListener('keydown', onRecordKey, true);
    if (message) kbStatus.textContent = message;
    renderKeybinds(refocus ? action : null);
  }

  function onRecordKey(event) {
    if (recordingAction === null) return;
    if (
      ['Control', 'Shift', 'Alt', 'Meta', 'OS', 'CapsLock'].includes(event.key)
    )
      return;
    event.preventDefault();
    event.stopImmediatePropagation();
    event.stopPropagation();
    if (event.key === 'Escape') {
      stopRecording('Shortcut edit cancelled.', true);
      return;
    }
    if (
      (event.key === 'Backspace' || event.key === 'Delete') &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.shiftKey
    ) {
      try {
        services.keybinds?.set(recordingAction, '');
        stopRecording('Shortcut cleared.', true);
      } catch (error) {
        kbStatus.textContent = error.message;
      }
      return;
    }
    const chord = eventToChord(event);
    if (!chord) {
      kbStatus.textContent =
        'Use Alt, Ctrl, Meta, F1-F12, or Shift + arrow keys.';
      return;
    }
    try {
      const res = services.keybinds?.set(recordingAction, chord);
      const conflictNames = (res?.clearedFrom ?? []).map(
        (id) => KEYBIND_ACTIONS.find((a) => a.id === id)?.label || id,
      );
      const conflictNote = conflictNames.length
        ? ` Reassigned from ${conflictNames.join(', ')}.`
        : '';
      stopRecording(`Bound ${formatChord(chord)}.${conflictNote}`, true);
    } catch (error) {
      kbStatus.textContent = error.message;
    }
  }

  const KB_GROUPS = [
    { title: 'Playback', ids: ['tempoDown', 'tempoUp', 'tempoReset'] },
    { title: 'Mixer & DJ', ids: ['djMode', 'deckA', 'deckB'] },
    {
      title: 'Loops, Cues & Export',
      ids: [
        'loopToggle',
        'tapBpm',
        'cue1',
        'cue2',
        'cue3',
        'cue4',
        'exportWav',
      ],
    },
  ];

  function renderKeybinds(focusAction = null) {
    if (!services.keybinds) return;
    const map = services.keybinds.getAll();
    kbMount.replaceChildren();
    let buttonToFocus = null;
    for (const group of KB_GROUPS) {
      const heading = document.createElement('h4');
      heading.className = 'kb-group-title';
      heading.textContent = group.title;
      kbMount.append(heading);
      for (const id of group.ids) {
        const item = KEYBIND_ACTIONS.find((entry) => entry.id === id);
        if (!item) continue;
        const row = document.createElement('div');
        row.className = 'kb-row';
        const label = document.createElement('span');
        label.className = 'kb-name';
        label.textContent = item.label;
        const keyBtn = document.createElement('button');
        keyBtn.type = 'button';
        keyBtn.className = 'kb-key';
        keyBtn.dataset.action = item.id;
        const activeRec = recordingAction === item.id;
        keyBtn.dataset.recording = String(activeRec);
        keyBtn.textContent = activeRec
          ? 'Press keys…'
          : formatChord(map[item.id]);
        keyBtn.setAttribute(
          'aria-label',
          `${item.label}: ${formatChord(map[item.id])}. Click to change`,
        );
        if (focusAction === item.id) buttonToFocus = keyBtn;
        keyBtn.addEventListener('click', () => {
          if (activeRec) {
            stopRecording('Shortcut edit cancelled.', true);
            return;
          }
          stopRecording('');
          recordingAction = item.id;
          services.keybinds.setRecording(true);
          window.addEventListener('keydown', onRecordKey, true);
          kbStatus.textContent = `Press a chord for ${item.label}, or Esc to cancel.`;
          renderKeybinds(item.id);
        });
        const clr = document.createElement('button');
        clr.type = 'button';
        clr.className = 'kb-clear';
        clr.textContent = 'Clear';
        clr.setAttribute('aria-label', `Clear shortcut for ${item.label}`);
        clr.disabled = !map[item.id];
        clr.addEventListener('click', () => {
          stopRecording('');
          try {
            services.keybinds.set(item.id, '');
            kbStatus.textContent = `${item.label} cleared.`;
            renderKeybinds();
          } catch (error) {
            kbStatus.textContent = error.message;
          }
        });
        row.append(label, keyBtn, clr);
        kbMount.append(row);
      }
    }
    buttonToFocus?.focus();
  }

  get('#kb-reset').addEventListener('click', () => {
    stopRecording('');
    services.keybinds?.reset();
    kbStatus.textContent = 'Default shortcuts restored.';
    renderKeybinds();
  });

  function updateHudOnce() {
    const snap = services.wasmAudio?.dspSnapshot?.() ?? {
      engine: readPitchEngine(),
      mode: 'bypass',
      sampleRate: 0,
      latencyMs: 0,
      peakDb: -96,
      peakHoldDb: -96,
      clipped: false,
    };
    hudEngine.textContent = `${snap.engine} (${snap.mode})`;
    hudRate.textContent = `${snap.sampleRate} Hz · ${snap.latencyMs} ms`;
    const pct = Math.max(0, Math.min(100, ((snap.peakDb + 60) / 60) * 100));
    hudFill.style.transform = `scaleX(${(pct / 100).toFixed(3)})`;
    hudPeak.textContent = `${snap.peakDb.toFixed(1)} dB / ${snap.peakHoldDb.toFixed(1)} dB`;
    hudClip.dataset.clipped = String(snap.clipped);
    hudClip.textContent = snap.clipped ? 'CLIP (Reset)' : 'Clean';
    hudCrossfade.textContent = services.crossfade?.label() || 'Idle';
  }

  function hudVisible() {
    return (
      !ui.settings.hidden &&
      activeTab === 'audio' &&
      Boolean(diagnosticsGroup?.open) &&
      !document.hidden
    );
  }

  function hudTick() {
    hudFrame = 0;
    if (!hudVisible()) return;
    updateHudOnce();
    hudFrame = requestAnimationFrame(hudTick);
  }

  function ensureHud() {
    if (hudVisible()) {
      updateHudOnce();
      if (!hudFrame) hudFrame = requestAnimationFrame(hudTick);
    } else {
      if (hudFrame) {
        cancelAnimationFrame(hudFrame);
        hudFrame = 0;
      }
      services.wasmAudio?.releaseMeter?.();
    }
  }

  diagnosticsGroup?.addEventListener('toggle', ensureHud);
  hudClip.addEventListener('click', () => {
    services.wasmAudio?.resetPeakHold?.();
    updateHudOnce();
  });
  document.addEventListener('visibilitychange', ensureHud);

  function syncDeckTools() {
    const dj = services.djMode?.state?.();
    if (dj) {
      djToggleEl.checked = dj.enabled;
      djTargetEl.value = dj.target;
    }
    if (djTargetWrap) djTargetWrap.hidden = !dj?.enabled;
    const loop = services.deckTools?.loopState?.() ?? {
      active: false,
      a: null,
      b: null,
    };
    loopReadoutEl.textContent = loop.active
      ? `${formatTimestamp(loop.a)} -> ${formatTimestamp(loop.b)}`
      : loop.a !== null
        ? `A ${formatTimestamp(loop.a)}`
        : 'Off';
    const cues = services.deckTools?.cues?.() ?? [null, null, null, null];
    for (let i = 0; i < 4; i++) {
      const pad = get(`.cue-pad[data-cue="${i}"]`);
      const clr = get(`.cue-clear[data-cue-clear="${i}"]`);
      const val = cues[i];
      const set = val !== null && val !== undefined;
      pad.dataset.set = String(set);
      pad.textContent = `Cue ${i + 1}: ${set ? formatTimestamp(val) : 'Empty'}`;
      if (clr) clr.hidden = !set;
    }
    const bpm = services.deckTools?.bpmState?.();
    if (bpm) {
      bpmReadoutEl.textContent =
        bpm.effectiveBpm !== null
          ? `${bpm.effectiveBpm.toFixed(1)} BPM`
          : bpm.taps === 1
            ? '1 tap…'
            : 'No BPM';
    }
  }

  function sync(force = false) {
    if (!force && ui.settings.hidden) return;
    if (keepTempoEl) keepTempoEl.checked = readKeepTempo();
    if (keepPitchEl) keepPitchEl.checked = readKeepPitch();
    syncAppearanceExtras();
    bassSwapEl.checked = services.crossfade?.bassSwap?.() ?? false;
    cueEntryEl.checked = services.crossfade?.cueEntry?.() ?? false;
    pitchEngineEl.value = readPitchEngine();
    pitchOptionsUi.sync();
    syncFx();
    renderPresets();
    syncDeckTools();
    if (activeTab === 'shortcuts' && !ui.settings.hidden) renderKeybinds();
    if (hudVisible()) updateHudOnce();
  }

  return {
    sync,
    syncAppearance: syncAppearanceExtras,
    onTabChange(tabId) {
      activeTab = tabId;
      if (tabId === 'shortcuts') renderKeybinds();
      else stopRecording('');
      ensureHud();
    },
    onSettingsOpen() {
      sync(true);
      ensureHud();
    },
    onSettingsClose() {
      stopRecording('');
      if (hudFrame) {
        cancelAnimationFrame(hudFrame);
        hudFrame = 0;
      }
      services.wasmAudio?.releaseMeter?.();
    },
    dispose() {
      stopRecording('');
      exportController?.abort();
      if (hudFrame) {
        cancelAnimationFrame(hudFrame);
        hudFrame = 0;
      }
      services.wasmAudio?.releaseMeter?.();
      document.removeEventListener('visibilitychange', ensureHud);
    },
  };
}
