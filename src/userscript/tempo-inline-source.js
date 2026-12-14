import { createCommunityPresets } from '../timeline/community-presets.js';
import { onPreviewPlaying, connectPreviewAudio } from '../appearance/story-player.js';
import { createMixerShortcut } from '../soundcloud/mixer-shortcut.js';
import { buildSliderTicks, clampRate, createInlineExtras, formatRate, migrateTrackStorage, parseTrackKey, readCrossfadeNextSettings, readKeepPitch, readKeepTempo, resolveNextTrackState } from './inline-extras.js';
import { readPeakProtection } from '../audio/pitch-quality.mjs';
import * as audioModules from '../audio/index.mjs';
import { syncTempoRange } from '../controls/tempo-range.js';
import { createTempoAppearance } from '../appearance/tempo-appearance.js';
import { findArtworkUrl } from '../appearance/soundcloud-themes.js';
import { createStretchNode } from '../soundcloud/tempo-dependency.js';
import { createOutputLevel } from '../soundcloud/tempo-output.js';
import { createWasmAudio } from '../soundcloud/tempo-wasm.js';
import { createBufferedPlayback } from '../soundcloud/tempo-buffered.js';
import { createCrossfade } from '../soundcloud/tempo-crossfade.js';
import { createCrossfadeClickHandler, installCrossfadeControls } from '../soundcloud/crossfade-controls.js';
import { createTrackVisuals } from '../soundcloud/tempo-track-visuals.js';
import { createTempoEditor } from '../timeline/tempo-editor.js';
import { createTempoStore } from '../library/tempo-library.js';
import { createTempoEmbeddedPages } from '../soundcloud/tempo-embedded-pages.js';
import { showReleaseNotice } from '../soundcloud/tempo-updates.js';
import { installFooterStyle } from '../soundcloud/footer-style.js';
import { createPageArtwork } from '../soundcloud/page-artwork.js';
import { createMediaGuards } from '../soundcloud/media-guards.js';
import { observeHostMutations } from '../soundcloud/host-mutations.js';
import { createMobilePlayer } from '../controls/tempo-mobile-player.js';
import { createMobileAvailability } from '../controls/mobile-availability.js';
import { createTempoControls } from '../controls/tempo-controls.js';
import { syncMixerTheme } from '../controls/tempo-mixer.js';
import { createFooterVisuals } from '../soundcloud/footer-visuals.js';
import { returnSitePalette } from '../appearance/soundcloud-themes.js';
import { installClipboardSharing } from '../sharing/clipboard.js';

(() => {
  'use strict';
  const KEY = '__soundCloudTempoControlV1';
  if (window[KEY]) return;
  window[KEY] = true;
  const VERSION = __TEMPO_VERSION__, WEBSITE = __TEMPO_WEBSITE__, COPY_STORAGE = 'soundcloud.tempo.copyLinks';
  if (returnSitePalette(WEBSITE, window)) return;
  function copyLinksEnabled() {
    try { return localStorage.getItem(COPY_STORAGE) === 'true'; } catch { return false; }
  }
  const PITCH_STORAGE = 'soundcloud.tempo.preserveKey', WASM_STORAGE = 'soundcloud.tempo.useWasm';
  let timeline = null, clipboardSharing = null, bufferedAudio = null, crossfade = null, extras = null, badgeAnimations = [], appearance = null, community = null;
  const trackVisuals = createTrackVisuals({ document, readTrack: () => currentTrackKey() });
  const MIN = 0.25, MAX = 4, SLIDER_MAX = 2, SLIDER_STEP = 0.025, SLIDER_STEPS = Math.round((SLIDER_MAX - MIN) / SLIDER_STEP);
  const TRACK_STORAGE = 'soundcloud.tempo.track.';
  migrateTrackStorage();
  const SAVED_STORAGE = 'soundcloud.tempo.applySaved', STYLE_STORAGE = 'soundcloud.tempo.controlStyle', SHOW_KEY_STORAGE = 'soundcloud.tempo.showKey', KEY_SHIFT_STORAGE = 'soundcloud.tempo.keyShift';
  const TRACK_LINK = '.playControls__soundBadge .playbackSoundBadge__titleLink';
  const { references, discover, isAudio, applyNative, installGuards, supportsPitch } = createMediaGuards({
    onPlaying(event) {
      latestAudio = new WeakRef(event.target);
      onPreviewPlaying(event, selectPreview);
      appearance?.wakeSpectrum();
    },
    apply,
    handleShortcut: (event) => extras?.handleShortcut(event) ?? false,
    readUI: () => ui,
    readServices: () => ({ outputLevel, wasmAudio, bufferedAudio, crossfade }),
    readPlayback: () => ({ preserve: preservesKey(), useWasm, keyShift: timeline.keyShift() ?? keyShift, rate }),
  });
  let ui, mobilePlayer, wasmAudio = null, controlSetupShown = false, mountQueued = false, failure = '', storageFailure = '';
  const mobileAvailability = createMobileAvailability({ document, website: WEBSITE });
  let rate = 1, savedRate = null, trackKey = '', lastTrackKey = '', latestAudio, previewKey, prior;
  let applySaved = readSavedSetting(), keepTempo = readKeepTempo(), keepPitch = readKeepPitch();
  let keyShift = keepPitch ? readKeyShift() : 0, preserveKey = readPitchSetting(), useWasm = readWasmSetting();
  const defaultKeyShift = () => (keepPitch ? readKeyShift() : 0);

  function syncPeakProtection(enabled = readPeakProtection()) {
    if (ui) ui.peakToggle.checked = enabled;
    wasmAudio.setPeakProtection(enabled);
  }

  function readWasmSetting() {
    try {
      return localStorage.getItem(WASM_STORAGE) !== 'false';
    } catch {
      return true;
    }
  }

  function preservesKey() {
    const mode = timeline?.pitchMode();
    return mode ? mode === 'preserve' : preserveKey;
  }
  let embeddedPages;
  const pageArtwork = createPageArtwork({
    parseTrackKey,
    readSavedRate,
    formatRate,
    tempoLogo,
    readTrack: () => ({
      trackKey,
      rate,
      failure,
      shift: timeline?.keyShift() ?? keyShift,
      preserve: preservesKey(),
    }),
    readEmbeddedPages: () => embeddedPages,
  });

  function readSavedSetting() {
    try {
      return localStorage.getItem(SAVED_STORAGE) !== 'false';
    } catch {
      return true;
    }
  }

  function readKeyShift() {
    try {
      const value = Number(localStorage.getItem(KEY_SHIFT_STORAGE));
      return Number.isFinite(value) && Math.abs(value) <= 12 ? value : 0;
    } catch {
      return 0;
    }
  }

  function syncControlStyle() {
    ui?.syncControlStyle();
  }

  function readPitchSetting() {
    try {
      return supportsPitch() && localStorage.getItem(PITCH_STORAGE) === 'true';
    } catch {
      return false;
    }
  }

  const clamp = (value) => clampRate(value, MIN, MAX);
  const sliderTicks = () => buildSliderTicks(SLIDER_STEPS, MIN, SLIDER_STEP);

  const footerVisuals = createFooterVisuals({
    readUI: () => ui,
    readPlayback: () => ({ rate, trackKey, failure }),
    themeChanged: () => mobilePlayer?.refresh(),
  });
  function tempoLogo() {
    return footerVisuals.tempoLogo();
  }
  function selectPreview(url, audio, main) {
    if (url) {
      prior ??= { trackKey, rate, keyShift, preserveKey, restore: timeline.savePreviewReturn() };
      previewKey = parseTrackKey(url);
      connectPreviewAudio(audio, wasmAudio.contextFor?.(main), wasmAudio.hasGraph(audio));
    } else {
      previewKey = null;
      syncTrack();
      if (prior?.trackKey === trackKey) {
        ({ rate, keyShift, preserveKey } = prior);
        prior.restore();
      }
      prior = null;
    }
    updateAll();
  }
  function currentTrackKey() {
    if (previewKey) return previewKey;
    const anchor = document.querySelector(TRACK_LINK);
    const href = anchor?.getAttribute('href');
    return parseTrackKey(clipboardSharing?.originalLink(anchor) ?? href);
  }

  function storageKey(key) {
    return TRACK_STORAGE + encodeURIComponent(key);
  }

  function readSavedEntry(key) {
    try {
      const saved = tempoStore.speed(key);
      return saved?.enabled ? saved : null;
    } catch {
      storageFailure =
        'Track memory is unavailable. Allow site storage and reload.';
      return null;
    }
  }

  function readSavedRate(key) {
    return readSavedEntry(key)?.rate ?? null;
  }

  function announce(message) {
    if (ui && ui.status.textContent !== message) {
      ui.status.textContent = message;
    }
  }

  function syncTrack() {
    const next = currentTrackKey();
    if (next === trackKey) {
      if (appearance?.needsArtwork?.()) {
        appearance.updateArtwork(
          findArtworkUrl(document),
          next || location.pathname,
        );
      }
      return false;
    }
    bufferedAudio?.changeTrack(trackKey, next);
    for (const animation of badgeAnimations) animation.cancel();
    badgeAnimations = [];
    if (
      trackKey &&
      next &&
      crossfade?.diagnostics().stage !== 'buffered-overlap' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      badgeAnimations = [
        ...document.querySelectorAll(
          '.playControls__soundBadge .playbackSoundBadge__avatar, .playControls__soundBadge .playbackSoundBadge__titleContextContainer',
        ),
      ].map((element) =>
        element.animate([{ opacity: 0.25 }, { opacity: 1 }], {
          duration: 240,
          easing: 'ease-out',
        }),
      );
    }
    trackKey = next;
    timeline?.changeTrack(next);
    community?.sync();
    extras?.deckTools?.syncTrack();
    appearance?.updateArtwork(findArtworkUrl(document), next || location.pathname);
    if (!next) {
      savedRate = null;
      render();
      return false;
    }
    storageFailure = '';
    const saved = readSavedEntry(next);
    savedRate = saved?.rate ?? null;
    if (next === lastTrackKey) {
      render();
      return false;
    }
    lastTrackKey = next;
    ({ rate, keyShift, preserveKey } = resolveNextTrackState({ applySaved, saved, currentRate: rate, clamp, keepTempo, keepPitch, readKeyShift, readPitchSetting }));
    if (ui) {
      delete ui.memory.dataset.feedback;
      ui.editTrack = next;
      ui.rateNumber.value = String(rate);
      ui.pitchToggle.checked = preserveKey;
      for (const el of ui.root.querySelectorAll('#quick-key-shift, #key-shift'))
        el.value = String(keyShift);
    }
    announce(
      savedRate === null
        ? keepTempo && rate !== 1
          ? `New track. Kept ${formatRate(rate)}.`
          : 'New track. Normal speed.'
        : `Playback speed: ${formatRate(rate)}.`,
    );
    render();
    return true;
  }

  function rememberTrack(forget = false) {
    if (ui) {
      delete ui.memory.dataset.feedback;
    }
    if (syncTrack()) {
      updateAll();
      return;
    }
    if (!trackKey) {
      return;
    }
    const currentShift = timeline.keyShift() ?? keyShift;
    const currentPreserve = preservesKey();
    const existing = tempoStore.speed(trackKey);
    const baseShift = defaultKeyShift();
    const matchesPitch =
      (existing?.keyShift ?? baseShift) === currentShift &&
      (existing?.preserve ?? readPitchSetting()) === currentPreserve;
    const remove =
      savedRate !== null && (forget || (savedRate === rate && matchesPitch));
    try {
      tempoStore.set(
        trackKey,
        'speed',
        remove
          ? null
          : {
              rate,
              enabled: true,
              ...(currentShift !== baseShift && {
                keyShift: currentShift,
              }),
              ...(currentPreserve !== readPitchSetting() && {
                preserve: currentPreserve,
              }),
            },
      );
      savedRate = remove ? null : rate;
      pageArtwork.refreshSaved(trackKey);
      clearTimeout(ui.feedbackTimer);
      ui.memory.dataset.feedback = remove ? '' : 'saved';
      ui.feedbackTimer = setTimeout(
        () => delete ui.memory.dataset.feedback,
        1000,
      );
      storageFailure = '';
      announce(
        remove
          ? 'Saved tempo removed. Playback is unchanged; next visit starts at 1×.'
          : `Remembered ${formatRate(rate)} for this track.`,
      );
    } catch (error) {
      console.warn('[SoundCloud Tempo] Could not save track tempo.', error);
      storageFailure =
        'Could not save track tempo. Allow site storage or free space, then click to retry.';
      announce(storageFailure);
    }
    render();
  }

  function closeSettings(restoreFocus = false) {
    ui?.closeSettings(restoreFocus);
  }
  function positionSettings() {
    ui?.positionSettings();
  }
  function openSettings(trigger) {
    ui?.openSettings(trigger);
  }
  function scheduleSavedTracks() {
    ui?.scheduleSavedTracks();
  }

  function apply(audio) {
    if (!isAudio(audio)) {
      return;
    }
    syncTrack();
    discover(audio);
    timeline?.observe(audio);
    const automated = timeline?.value();
    if (automated !== null && automated !== undefined) {
      rate = automated;
    }
    try {
      if (!bufferedAudio?.sync(audio)) applyNative(audio);
    } catch (error) {
      if (!failure) {
        console.warn('[SoundCloud Tempo]', error);
      }
      failure = 'Could not change playback rate. Reload SoundCloud and retry.';
      announce(failure);
      render();
    }
  }

  function updateAll() {
    syncTrack();
    for (const reference of references) {
      const audio = reference.deref();
      if (!audio) references.delete(reference);
      else apply(audio);
    }
    render();
    timeline?.wake();
  }

  function setRate(value) {
    crossfade?.settingsChanged();
    if (syncTrack()) {
      updateAll();
      return;
    }
    if (String(value).trim() === '') {
      return;
    }
    const number = Number(value);
    if (!Number.isFinite(number)) {
      return;
    }
    rate = clamp(number);
    timeline?.suspend();
    failure = '';
    updateAll();
    if (!failure) announce(`Playback speed ${formatRate(rate)}.`);
  }

  const handleShortcut = (event) => extras?.handleShortcut(event) ?? false;

  function createUi() {
    ui = createTempoControls({
      playback: {
        get rate() {
          return rate;
        },
        get trackKey() {
          return trackKey;
        },
        get keyShift() {
          return keyShift;
        },
        get savedRate() {
          return savedRate;
        },
        get failure() {
          return failure;
        },
        get storageFailure() {
          return storageFailure;
        },
      },
      settings: {
        get applySaved() { return applySaved; },
        get keepTempo() { return keepTempo; },
        get keepPitch() { return keepPitch; },
        get preserveKey() { return preserveKey; },
        get useWasm() { return useWasm; },
      },
      services: {
        appearance,
        crossfade,
        timeline,
        outputLevel,
        wasmAudio,
        bufferedAudio,
        tempoStore,
        references,
        trackVisuals,
        get keybinds() {
          return extras?.keybinds;
        },
        get djMode() {
          return extras?.djMode;
        },
        get deckTools() {
          return extras?.deckTools;
        },
      },
      limits: { MIN, MAX, SLIDER_MAX, SLIDER_STEP, SLIDER_STEPS, sliderTicks },
      version: VERSION,
      website: WEBSITE,
      onCreate(view) {
        ui = view;
      },
      actions: {
        setRate,
        syncPeakProtection,
        currentTrackKey,
        previewing: () => Boolean(previewKey),
        updateAll,
        handleShortcut,
        rememberTrack,
        syncTrack,
        copyLinksEnabled,
        preservesKey,
        formatRate,
        clamp,
        announce,
        supportsPitch,
        applyPreset: (preset) => extras?.applyPreset(preset),
        undoPreset: () => extras?.undoPreset(),
        canUndoPreset: () => extras?.canUndoPreset(),
        exportWav: (signal, onProgress) =>
          extras?.exportWav(signal, onProgress),
        keyShiftChanged(value) { keyShift = value; },
        keepTempoChanged(value) { keepTempo = value; },
        keepPitchChanged(value) {
          keepPitch = value;
          if (value) try { localStorage.setItem(KEY_SHIFT_STORAGE, String(keyShift)); } catch {}
        },
        wasmChanged(value) { useWasm = value; },
        pitchChanged(value) { preserveKey = value; },
        savedPreferenceChanged(value) {
          applySaved = value;
          const saved = trackKey ? readSavedEntry(trackKey) : null;
          ({ rate, keyShift, preserveKey } = resolveNextTrackState({ applySaved, saved, currentRate: rate, clamp, keepTempo, keepPitch, readKeyShift, readPitchSetting }));
        },
        savedTrackChanged(track, type) {
          pageArtwork.refreshSaved(track);
          if (type === 'timeline') timeline.refreshSaved(track);
          if (track === trackKey) {
            const saved = readSavedEntry(trackKey);
            savedRate = saved?.rate ?? null;
            if (type === 'speed' && applySaved) {
              ({ rate, keyShift, preserveKey } = resolveNextTrackState({ applySaved, saved, currentRate: rate, clamp, keepTempo, keepPitch, readKeyShift, readPitchSetting }));
              if (ui) ui.pitchToggle.checked = preserveKey;
            }
          }
          updateAll();
        },
        importSettings() {
          syncPeakProtection();
          pageArtwork.refreshSaved();
          ui.syncPitchControls?.();
          applySaved = readSavedSetting();
          keepTempo = readKeepTempo();
          keepPitch = readKeepPitch();
          const saved = trackKey ? readSavedEntry(trackKey) : null;
          savedRate = saved?.rate ?? null;
          ({ rate, keyShift, preserveKey } = resolveNextTrackState({ applySaved, saved, currentRate: 1, clamp, keepTempo, keepPitch, readKeyShift, readPitchSetting }));
          timeline.clearKeyOverride();
          syncControlStyle();
          useWasm = readWasmSetting();
          ui.savedToggle.checked = applySaved;
          ui.pitchToggle.checked = preserveKey;
          ui.wasmToggle.checked = useWasm;
          ui.copyToggle.checked = copyLinksEnabled();
          outputLevel.reload();
          crossfade.reload();
          appearance.reloadFromStorage?.();
          extras?.importSettings();
          timeline.refreshSaved(trackKey);
          updateAll();
        },
        afterRender(description) {
          syncArtworkIndicator(description);
          pageArtwork.schedule();
          mobilePlayer?.refresh();
        },
      },
    });
  }

  function syncTheme() {
    footerVisuals.syncTheme();
  }

  function syncArtworkIndicator(description) {
    footerVisuals.syncArtworkIndicator(description);
  }

  function mount() {
    mobileAvailability.update();
    appearance?.syncPlayer();
    const bar = document.querySelector('.playControls__elements');
    if (!bar) {
      return;
    }
    installFooterStyle();
    if (!ui) {
      createUi();
      mobilePlayer = createMobilePlayer({
        host: ui.host,
        root: ui.root,
        document,
        media: references,
        changeRate: setRate,
        openSettings,
        cancelTransition: () => crossfade?.cancel('manual transport'),
        readTrack: currentTrackKey,
      });
    }
    bar.classList.add('soundcloud-tempo-footer');
    if (ui.host.parentNode !== bar) {
      closeSettings();
      bar.querySelectorAll('#soundcloud-tempo-control').forEach((node) => {
        if (node !== ui.host) {
          node.remove();
        }
      });
      const volume = bar.querySelector('.playControls__volume');
      bar.insertBefore(
        ui.host,
        volume || bar.querySelector('.playControls__soundBadge'),
      );
      syncTheme();
      showReleaseNotice(ui, VERSION, WEBSITE);
    }
    community ||= createCommunityPresets({
      document, timeline, currentTrack: () => trackKey,
      originalHref: () => {
        const anchor = document.querySelector(TRACK_LINK);
        return clipboardSharing?.originalLink(anchor) ?? anchor?.getAttribute('href');
      },
      enabledUi: () => Boolean(appearance?.uiRevamp()),
    });
    community.sync();
    if (!controlSetupShown) {
      controlSetupShown = true;
      try {
        if (localStorage.getItem(STYLE_STORAGE)) return;
      } catch {
        return;
      }
      if (
        new URLSearchParams(location.search).has('sct') ||
        location.hash.startsWith('#sct=')
      )
        return;
      ui.settings.setAttribute('data-choosing-style', '');
      ui.root.querySelector('.control-setup-intro').hidden = false;
      ui.root.querySelector('#settings-title').textContent =
        'Choose your tempo control';
      ui.selectSettingsTab?.('appearance');
      const close = ui.root.querySelector('.close-settings');
      close.textContent = 'Use this style';
      close.setAttribute('aria-label', 'Use this style');
      openSettings(ui.settingsButton);
      ui.root.querySelector('#control-style').nextElementSibling?.focus();
    }
  }

  function render() {
    ui?.render();
  }

  function scheduleRefresh() {
    if (mountQueued) return;
    mountQueued = true;
    queueMicrotask(() => {
      mountQueued = false;
      mount();
      updateAll();
    });
  }
  timeline = createTempoEditor({
    pitchControlsChanged: () => ui?.syncPitchControls?.(),
    get applySaved() {
      return applySaved;
    },
    get keyShift() {
      return timeline.keyShift() ?? keyShift;
    },
    get copyLinks() {
      return copyLinksEnabled();
    },
    get pitchMode() {
      return preservesKey() ? 'preserve' : 'natural';
    },
    get defaultPitchMode() {
      return preserveKey ? 'preserve' : 'natural';
    },
    get ready() {
      return Boolean(ui);
    },
    get rate() {
      return rate;
    },
    get root() {
      return ui.root;
    },
    get host() {
      return ui.host;
    },
    parseTrack: parseTrackKey,
    snapshotSession: () => ({ rate, keyShift, preserveKey }),
    restoreSession: (snapshot) => {
      if (!snapshot) return;
      ({ rate, keyShift, preserveKey } = snapshot);
      if (ui) ui.pitchToggle.checked = preserveKey;
      crossfade?.settingsChanged();
    },
    refresh: updateAll,
    normal: () => setRate(1),
    closeSettings,
    message: (text) => {
      ui.settingsStatus.textContent = text;
    },
  });
  const tempoStore = createTempoStore({
    storage: () => localStorage,
    parseTrack: parseTrackKey,
    validateTimeline: timeline.validate,
  });
  appearance = createTempoAppearance({
    onChange() {
      if (!ui) return;
      for (const input of ui.root.querySelectorAll('[name="appearance"]'))
        input.checked = input.value === appearance.mode();
      const moving = appearance.motion() === 'on';
      ui.root.querySelector('#star-motion').checked = moving;
      const starWrap = ui.root.querySelector('.star-speed-wrap');
      if (starWrap) starWrap.hidden = !moving;
      ui.root.querySelector('#star-speed').value = String(appearance.speed());
      ui.root.querySelector('#star-speed').disabled = !moving;
      syncTempoRange(ui.root.querySelector('#star-speed'));
      ui.root.querySelector('#star-speed-value').value =
        `${appearance.speed()}×`;
      ui.settingsStatus.textContent = '';
      ui.extras?.syncAppearance?.();
      appearance.updateArtwork(findArtworkUrl(document), trackKey || location.pathname);
      syncTheme();
      syncMixerTheme();
      community?.sync();
    },
    onError() {
      if (ui)
        ui.settingsStatus.textContent =
          'Theme applied for this tab. Could not save it.';
    },
    readAudio: () => wasmAudio?.readSpectrum?.(latestAudio) ?? null,
    releaseAudio: () => wasmAudio?.releaseSpectrum?.(),
  });
  const mixerShortcut = createMixerShortcut({
    parseTrack: parseTrackKey,
    embeddedKey: (doc) => embeddedPages.key(doc),
    keybinds: {
      matchAction: (event, action) =>
        extras?.keybinds?.matchAction(event, action) ?? false,
      get: (action) => extras?.keybinds?.get(action) ?? '',
    },
  });
  for (const type of ['pointerover', 'focusin'])
    document.addEventListener(type, mixerShortcut.pointer, true);
  document.addEventListener('keydown', mixerShortcut.keydown, true);
  embeddedPages = createTempoEmbeddedPages({
    mixerPointer: mixerShortcut.pointer,
    mixerKeydown: mixerShortcut.keydown,
    parseTrack: parseTrackKey,
    playerClick: (event) => crossfadeClick(event),
    currentTrack: () => trackKey,
    copyLinks: copyLinksEnabled,
    shareLink: (text) => timeline.shareLink(text),
    djMode(doc) {
      extras?.djMode?.attachDocument(doc);
      return () => extras?.djMode?.detachDocument(doc);
    },
    appearance(doc, options) {
      try {
        return appearance.attachDocument(doc, options);
      } catch {
        if (!options?.widget && ui && appearance.mode() !== 'native')
          ui.settingsStatus.textContent =
            'Theme unavailable in this track view.';
      }
    },
    changed: () => {
      pageArtwork.markDirty();
      pageArtwork.schedule();
    },
  });
  const outputLevel = createOutputLevel({ references, readUI: () => ui });
  wasmAudio = createWasmAudio({
    audioModules,
    peakProtection: readPeakProtection(),
    outputLevel,
    seekOutput: (audio, context, source) =>
      bufferedAudio?.seekOutput(audio, context, source),
    createStretchNode,
    preservesKey,
    readKeyShift: () => timeline.keyShift() ?? keyShift,
    readUseWasm: () => useWasm,
    references,
    updateAll,
    apply,
    discover,
    onGraphReady: (audio) => {
      bufferedAudio?.graphReady(audio);
      if (!audio.paused) { crossfade?.select(audio); appearance?.wakeSpectrum(); }
    },
  });
  bufferedAudio = createBufferedPlayback({
    modules: audioModules,
    graph: wasmAudio,
    readSettings: (audio) => ({
      track: trackKey,
      rate,
      mode: preservesKey() ? 'preserve' : 'natural',
      wasm: useWasm,
      schedule: timeline.playbackSchedule(audio),
    }),
    media: function* () {
      for (const reference of references) {
        const audio = reference.deref();
        if (audio) yield audio;
      }
    },
    applyNative,
    onState: render,
    recoverNative(audio) {
      timeline?.suspend();
      rate = 0.25;
      applyNative(audio);
    },
    onFailure(message) {
      failure = message;
      announce(message);
    },
  });
  crossfade = createCrossfade({
    modules: audioModules,
    graph: wasmAudio,
    sourceFor: (audio) => bufferedAudio.sourceFor(audio),
    resolveSource: (audio, options) =>
      bufferedAudio.resolveSource(audio, options),
    sourceStats: () => bufferedAudio.sourceStats(),
    preloadNext: (audio, options) => bufferedAudio.preloadNext(audio, options),
    isCurrentTrack: (audio, track) =>
      bufferedAudio.isCurrentTrack(audio, track),
    readNextSettings: (url) =>
      readCrossfadeNextSettings(url, {
        parseTrackKey,
        tempoStore,
        applySaved,
        readSavedEntry,
        readPitchSetting,
        readKeyShift,
        keepTempo,
        keepPitch,
        currentRate: rate,
      }),
    readNextRate: (url) => {
      const key = parseTrackKey(url);
      if (!key) return 4;
      const savedTimeline = tempoStore.timeline(key);
      if (savedTimeline?.enabled)
        return Math.max(
          ...savedTimeline.data.points.map((point) => Math.max(0.25, point.r)),
        );
      const fallback = keepTempo ? rate : 1;
      return applySaved ? (readSavedRate(key) ?? fallback) : fallback;
    },
    readTrack: () => currentTrackKey(),
    applySyncRate: applyNative,
    readSettings: (audio) => ({
      rate,
      preserve: preservesKey(),
      shift: timeline.keyShift() ?? keyShift,
      variable:
        timeline.playbackSchedule(audio)?.isConstantFrom(audio.currentTime) ===
        false,
    }),
    nextButton: () => {
      const button = document.querySelector('.playControls__next');
      const repeatOne = document.querySelector('.playControls__repeat.m-one');
      return button &&
        !button.disabled &&
        button.getAttribute('aria-disabled') !== 'true' &&
        !repeatOne
        ? button
        : null;
    },
    onState: render,
    onVisual(state) {
      trackVisuals.overlap(state);
      mobilePlayer?.overlap(state);
    },
  });
  crossfade.reload();
  const crossfadeClick = createCrossfadeClickHandler({
    crossfade,
    parseTrack: parseTrackKey,
    currentTrack: currentTrackKey,
    embeddedKey: (doc) => embeddedPages.key(doc),
  });
  installCrossfadeControls(document, crossfadeClick, crossfade);
  extras = createInlineExtras({
    tempoStore,
    outputLevel,
    wasmAudio,
    bufferedAudio,
    getCrossfade: () => crossfade,
    timeline,
    audioModules,
    createStretchNode,
    parseTrackKey,
    getEmbeddedPages: () => embeddedPages,
    currentTrackKey,
    references,
    readState: () => ({
      rate,
      keyShift: () => timeline.keyShift() ?? keyShift,
      preservesKey,
    }),
    mutations: {
      setRate,
      setPresetState(next) {
        rate = clamp(next.rate);
        keyShift = next.keyShift;
        preserveKey = next.preserve;
        if (ui) ui.pitchToggle.checked = preserveKey;
      },
      updateAll,
      announce,
      render,
    },
    storageKeys: {
      KEY_SHIFT_STORAGE,
      PITCH_STORAGE,
      TRACK_STORAGE,
      WASM_STORAGE,
      SAVED_STORAGE,
      STYLE_STORAGE,
      SHOW_KEY_STORAGE,
      syncPeakProtection,
      scheduleSavedTracks,
      scheduleArtwork: () => pageArtwork.schedule(),
      syncControlStyle,
      trackStorageKey: () => storageKey(trackKey),
      reloadWasm: () => {
        useWasm = readWasmSetting();
        if (ui) ui.wasmToggle.checked = useWasm;
        crossfade.settingsChanged();
        updateAll();
      },
      reloadPitch: () => {
        preserveKey = readPitchSetting();
        if (ui) ui.pitchToggle.checked = preserveKey;
        crossfade.settingsChanged();
        updateAll();
      },
      reloadSaved: () => {
        applySaved = readSavedSetting();
        if (ui) ui.savedToggle.checked = applySaved;
        timeline.changeTrack('');
        timeline.changeTrack(trackKey);
        const saved = trackKey ? readSavedEntry(trackKey) : null;
        ({ rate, keyShift, preserveKey } = resolveNextTrackState({ applySaved, saved, currentRate: rate, clamp, keepTempo, keepPitch, readKeyShift, readPitchSetting }));
        updateAll();
      },
      reloadKeepTempo: () => {
        keepTempo = readKeepTempo();
        crossfade.settingsChanged();
        render();
      },
      reloadKeepPitch: () => {
        keepPitch = readKeepPitch();
        crossfade.settingsChanged();
        render();
      },
      reloadPitchUi: () => {
        ui?.syncPitchControls?.();
        mobilePlayer?.refresh();
      },
      reloadKeyShift: () => {
        if (!keepPitch) return;
        keyShift = readKeyShift();
        timeline.clearKeyOverride();
        crossfade.settingsChanged();
        if (ui) ui.root.querySelector('#key-shift').value = String(keyShift);
        updateAll();
      },
      reloadTrack: () => {
        storageFailure = '';
        const saved = trackKey ? readSavedEntry(trackKey) : null;
        savedRate = saved?.rate ?? null;
        if (applySaved) {
          ({ rate, keyShift, preserveKey } = resolveNextTrackState({ applySaved, saved, currentRate: rate, clamp, keepTempo, keepPitch, readKeyShift, readPitchSetting }));
          if (ui) ui.pitchToggle.checked = preserveKey;
        }
        updateAll();
      },
    },
  });
  window.addEventListener('pagehide', () => {
    crossfade.dispose();
    community?.dispose();
    extras?.dispose();
  });
  installGuards();
  clipboardSharing = installClipboardSharing({
    copyLinksEnabled,
    shareLink: timeline.shareLink,
  });
  observeHostMutations({
    document, readControl: () => ui?.host, isAudio, apply,
    markDirty: pageArtwork.markDirty, scheduleRefresh,
  });
  window.addEventListener('storage', (event) => extras?.handleStorage(event));
  window.addEventListener('resize', syncTheme);
  window.addEventListener('resize', positionSettings);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    pageArtwork.markDirty();
    scheduleRefresh();
    syncTheme();
  });
  let themeFrame = 0;
  function scheduleThemeSync() {
    if (themeFrame) return;
    themeFrame = requestAnimationFrame(() => {
      themeFrame = 0;
      syncTheme();
    });
  }
  const themeObserver = new MutationObserver(scheduleThemeSync);
  function observeTheme() {
    for (const element of [document.documentElement, document.body]) {
      if (element)
        themeObserver.observe(element, {
          attributes: true,
          attributeFilter: [
            'class',
            'style',
            'data-theme',
            'data-tempo-appearance',
            'data-tempo-accent',
            'data-tempo-ui',
          ],
        });
    }
  }
  document.addEventListener('DOMContentLoaded', observeTheme, { once: true });
  observeTheme();
  window
    .matchMedia?.('(prefers-color-scheme: dark)')
    .addEventListener('change', syncTheme);
  document.querySelectorAll('audio').forEach(discover);
  mount();
  updateAll();
})();
