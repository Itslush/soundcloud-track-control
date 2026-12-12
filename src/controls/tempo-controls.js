import { createTempoExtrasUi } from './tempo-extras-ui.js';
import { createSettingsTabs, positionSettingsPanel } from './tempo-settings-tabs.js';
import { initMixerDock, isMixerVisible, mixerDockHeight, readShowMixer, setMixerVisible } from './tempo-mixer.js';
import { controlsTemplate } from './tempo-controls-template.js';
import { enhanceTempoFields } from './tempo-fields.js';
import { positionFloatingMenu } from './tempo-floating.js';
import { bindTempoDial, dialStep } from './tempo-dial.js';
import { syncTempoRange } from './tempo-range.js';
import { readTempoIncrement, validTempoIncrement, tempoIncrementKey } from './tempo-increment.js';
import { readPitchSettings, validPitchSettings, pitchSettingsKey } from './tempo-pitch-settings.js';
import { createTempoLibrary } from '../library/tempo-library.js';
import { createOpticalGlassSvg } from '../appearance/optical-glass.js';
import { peakProtectionKey, readPeakProtection } from '../audio/pitch-quality.mjs';

export function createTempoControls({
  playback,
  settings,
  services,
  actions,
  limits,
  version,
  website,
  onCreate,
}) {
  const { MIN, MAX, SLIDER_MAX, SLIDER_STEP, SLIDER_STEPS, sliderTicks } =
    limits;
  const STYLE_STORAGE = 'soundcloud.tempo.controlStyle';
  const SHOW_KEY_STORAGE = 'soundcloud.tempo.showKey';
  const KEY_SHIFT_STORAGE = 'soundcloud.tempo.keyShift';
  const WASM_STORAGE = 'soundcloud.tempo.useWasm';
  const PITCH_STORAGE = 'soundcloud.tempo.preserveKey';
  const COPY_STORAGE = 'soundcloud.tempo.copyLinks';
  const SAVED_STORAGE = 'soundcloud.tempo.applySaved';
  let ui;
  let savedRefreshFrame = 0;
  let settingsTabs;
  function createView() {
    const host = document.createElement('span');
    host.id = 'soundcloud-tempo-control';
    host.style.cssText = `
      display: flex;
      align-items: center;
      flex: 0 0 314px;
      min-width: 314px;
      margin-inline: 4px;
    `;
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = controlsTemplate({
      MIN, MAX, SLIDER_MAX, SLIDER_STEP, SLIDER_STEPS, sliderTicks,
    });
    const opticsSvg = createOpticalGlassSvg(document, 'tempo-shadow');
    if (opticsSvg) { root.append(opticsSvg); host.dataset.tempoOptics = 'svg'; }
    const get = (selector) => root.querySelector(selector);
    ui = {
      host,
      root,
      rateNumber: get('#rate-number'),
      slider: get('#rate-slider'),
      dial: get('#rate-dial'),
      verticalToggle: get('#vertical-toggle'),
      fader: get('#tempo-fader'),
      stepUp: get('.step-up'),
      stepDown: get('.step-down'),
      memory: get('.memory'),
      copySong: get('.copy-song-link'),
      settingsButton: get('.settings-button'),
      error: get('.error'),
      unit: get('.unit'),
      status: get('.status'),
      editTrack: playback.trackKey,
      editingNumber: false,
      settings: get('.settings'),
      savedToggle: get('#apply-saved'),
      copyToggle: get('#copy-tempo-links'),
      pitchToggle: get('#preserve-key'),
      savedFilter: get('#saved-filter'),
      savedClear: get('.saved-search-clear'),
      savedList: get('.saved-list'),
      savedCount: get('.saved-count'),
      settingsStatus: get('.settings-status'),
      wasmStatus: get('#wasm-status'),
      outputSlider: get('#output-level'),
      outputValue: get('#output-value'),
      outputMaxInput: get('#output-max-db'),
      outputStatus: get('#output-status'),
      wasmToggle: get('#use-wasm'),
      peakToggle: get('#peak-protection'),
      quickShift: get('#quick-key-shift'),
      shiftField: get('#key-shift'),
      faderValue: get('.fader-value'),
      incrementInput: get('#tempo-increment'),
      crossfadeToggle: get('#crossfade'),
      crossfadeOptions: get('.crossfade-options'),
      crossfadeSeconds: get('#crossfade-seconds'),
      crossfadeValue: get('#crossfade-value'),
      crossfadeStatus: get('#crossfade-status'),
    };
    Object.assign(ui, {
      render,
      syncControlStyle,
      closeSettings,
      openSettings,
      positionSettings,
      populateSavedTracks,
      scheduleSavedTracks,
      selectSettingsTab: (tabId) => settingsTabs?.select(tabId),
    });
    onCreate(ui);
    syncControlStyle();
    ui.fader.addEventListener('beforetoggle', (event) => {
      if (event.newState !== 'open') return;
      const rect = ui.verticalToggle.getBoundingClientRect();
      const footerTop =
        ui.host.closest('.playControls')?.getBoundingClientRect().top ??
        rect.top;
      ui.fader.style.left = `${Math.max(8, Math.min(innerWidth - 104, rect.x + rect.width / 2 - 48))}px`;
      ui.fader.style.bottom = `${innerHeight - Math.min(rect.top, footerTop) + 8}px`;
    });
    ui.fader.addEventListener('toggle', (event) => {
      const open = event.newState === 'open';
      ui.verticalToggle.setAttribute('aria-expanded', String(open));
      if (open) ui.slider.focus();
    });
    window.addEventListener('resize', () => {
      if (ui.fader.matches(':popover-open')) ui.fader.hidePopover();
    });
    get('.fader-reset').addEventListener('click', () => actions.setRate(1));
    const starMotion = get('#star-motion');
    const starSpeed = get('#star-speed');
    const starSpeedWrap = get('.star-speed-wrap');
    const syncStarSpeed = () => {
      const enabled = starMotion.checked;
      starSpeed.disabled = !enabled;
      if (starSpeedWrap) starSpeedWrap.hidden = !enabled;
    };
    starMotion.checked = services.appearance.motion() === 'on';
    syncStarSpeed();
    starMotion.addEventListener('change', () => {
      services.appearance.setMotion(starMotion.checked ? 'on' : 'off');
      syncStarSpeed();
    });
    starSpeed.value = String(services.appearance.speed());
    syncTempoRange(starSpeed);
    get('#star-speed-value').value = `${services.appearance.speed()}×`;
    starSpeed.addEventListener('input', () =>
      services.appearance.setSpeed(Number(starSpeed.value)),
    );
    get('#control-style').addEventListener('change', (event) => {
      try {
        localStorage.setItem(STYLE_STORAGE, event.target.value);
      } catch {
        ui.settingsStatus.textContent = 'Control style could not be saved.';
      }
      syncControlStyle();
    });
    const shiftInput = get('#key-shift');
    for (const id of ['#crossfade', '#crossfade-seconds'])
      get(id).addEventListener('change', () => {
        try {
          const enabled = get('#crossfade').checked;
          const wrap = get('.crossfade-options');
          if (wrap) wrap.hidden = !enabled;
          services.crossfade.set(
            enabled,
            Number(get('#crossfade-seconds').value),
            {
              bassSwap: get('#crossfade-bass-swap')?.checked ?? false,
              cueEntry: get('#crossfade-cue-entry')?.checked ?? false,
            },
          );
        } catch (error) {
          ui.settingsStatus.textContent = `Crossfade could not be saved. ${error.message}`;
          render();
        }
      });
    get('#crossfade-seconds').addEventListener('input', () => {
      get('#crossfade-value').value =
        `${get('#crossfade-seconds').value} seconds`;
    });
    const refreshCrossfadeDebug = () => {
      let nextPath = '';
      try {
        const url = new URL(services.crossfade.nextTrack());
        if (
          url.protocol === 'https:' &&
          ['soundcloud.com', 'www.soundcloud.com'].includes(url.hostname)
        )
          nextPath = url.pathname;
      } catch {}
      get('#crossfade-next-track').textContent = nextPath
        ? `Next queued: ${nextPath}`
        : 'Next queued: unavailable';
      const report = JSON.stringify(
        { version: version, ...services.crossfade.diagnostics() },
        null,
        2,
      );
      get('#crossfade-debug-output').textContent = report;
      return report;
    };
    get('.diagnostics-group')?.addEventListener('toggle', () => {
      if (get('.diagnostics-group')?.open) refreshCrossfadeDebug();
    });
    get('#crossfade-debug-refresh').addEventListener(
      'click',
      refreshCrossfadeDebug,
    );
    get('#crossfade-debug-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(refreshCrossfadeDebug());
        get('#crossfade-debug-feedback').textContent =
          'Diagnostics copied. No track links or account details included.';
      } catch {
        get('#crossfade-debug-feedback').textContent =
          'Could not copy. Select the diagnostics above and copy them manually.';
      }
    });
    get('#show-key').addEventListener('change', (event) => {
      try {
        localStorage.setItem(SHOW_KEY_STORAGE, String(event.target.checked));
      } catch {
        ui.settingsStatus.textContent = 'Key visibility could not be saved.';
      }
      syncControlStyle();
    });
    shiftInput.value = String(playback.keyShift);
    for (const input of [shiftInput, get('#quick-key-shift')])
      input.addEventListener('change', () => {
        const next = Number(input.value);
        const bounds = readPitchSettings();
        if (
          input.value === '' ||
          !Number.isFinite(next) ||
          next < bounds.min ||
          next > bounds.max
        ) {
          input.value = String(
            services.timeline.keyShift() ?? playback.keyShift,
          );
          return;
        }
        try {
          if (settings.keepPitch !== false && !actions.previewing())
            localStorage.setItem(KEY_SHIFT_STORAGE, String(next));
        } catch {
          input.value = String(
            services.timeline.keyShift() ?? playback.keyShift,
          );
          ui.settingsStatus.textContent = 'Key shift could not be saved.';
          ui.status.textContent = 'Key shift could not be saved.';
          return;
        }
        actions.syncTrack();
        actions.keyShiftChanged(next);
        services.crossfade?.settingsChanged();
        services.timeline.setKeyShift(next);
        actions.updateAll();
      });
    ui.syncFields = enhanceTempoFields(ui.root, { positionMenu: positionFloatingMenu });
    get('#tempo-increment').addEventListener('change', (event) => {
      const increment = Number(event.target.value);
      if (!validTempoIncrement(increment)) {
        ui.settingsStatus.textContent =
          'Choose a tempo increment from 0.001 to 1.';
      } else {
        try {
          localStorage.setItem(tempoIncrementKey, String(increment));
          ui.settingsStatus.textContent = '';
        } catch {
          ui.settingsStatus.textContent = 'Tempo increment could not be saved.';
        }
      }
      event.target.value = String(readTempoIncrement());
      render();
    });
    const syncPitchControls = () => {
      const settings = readPitchSettings();
      get('#pitch-invert-arrows').checked = settings.invertArrows;
      for (const name of ['min', 'max', 'step'])
        get('#pitch-' + name).value = String(settings[name]);
      for (const input of [shiftInput, get('#quick-key-shift')]) {
        input.min = String(settings.min);
        input.max = String(settings.max);
        input.step = String(settings.step);
        input.toggleAttribute('data-invert-arrows', settings.invertArrows);
      }
      ui.syncFields();
    };
    for (const name of ['min', 'max', 'step', 'invert-arrows'])
      get('#pitch-' + name).addEventListener('change', () => {
        const settings = Object.fromEntries(
          ['min', 'max', 'step'].map((name) => [
            name,
            Number(get('#pitch-' + name).value),
          ]),
        );
        settings.invertArrows = get('#pitch-invert-arrows').checked;
        if (!validPitchSettings(settings)) {
          ui.settingsStatus.textContent =
            'Choose a pitch range inside −12 to +12 and a step between 0.001 and 12.';
          syncPitchControls();
          return;
        }
        try {
          localStorage.setItem(pitchSettingsKey, JSON.stringify(settings));
          ui.settingsStatus.textContent = '';
        } catch {
          ui.settingsStatus.textContent = 'Pitch controls could not be saved.';
        }
        syncPitchControls();
        render();
      });
    ui.syncPitchControls = syncPitchControls;
    syncPitchControls();
    bindTempoDial(ui.dial, playback, actions);
    const stepTempo = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const limit =
        event.currentTarget === ui.slider ? Number(ui.slider.max) : MAX;
      const current = Math.min(playback.rate, limit);
      const increment = readTempoIncrement();
      const dial = event.currentTarget === ui.dial;
      const scale = event.shiftKey ? 0.2 : 1;
      const step = dial ? dialStep(increment, event.shiftKey) : increment * scale;
      const page = dial ? step * 10 : 0.25 * scale;
      const changes = {
        ArrowUp: step,
        ArrowRight: step,
        ArrowDown: -step,
        ArrowLeft: -step,
        PageUp: page,
        PageDown: -page,
      };
      if (event.key === 'Home' || event.key === 'End' || event.key in changes) {
        event.preventDefault();
        actions.setRate(
          Math.min(
            limit,
            event.key === 'Home'
              ? MIN
              : event.key === 'End'
                ? limit
                : current + changes[event.key],
          ),
        );
      }
    };
    ui.dial.addEventListener('keydown', stepTempo);
    ui.slider.addEventListener('keydown', stepTempo);
    for (const input of root.querySelectorAll('[name="appearance"]')) {
      input.checked = input.value === services.appearance.mode();
      input.addEventListener('change', () => {
        if (!input.checked) return;
        try {
          services.appearance.setMode(input.value);
        } catch {
          for (const option of root.querySelectorAll('[name="appearance"]'))
            option.checked = option.value === services.appearance.mode();
          ui.settingsStatus.textContent = 'Theme could not be saved.';
        }
      });
    }
    ui.library = createTempoLibrary({
      root,
      store: services.tempoStore,
      edit: (track) => services.timeline.open(track),
      changed: actions.savedTrackChanged,
      imported: () => {
        actions.importSettings();
        shiftInput.value = String(playback.keyShift);
        if (website) setMixerVisible(readShowMixer(), false);
      },
    });
    ui.wasmToggle.checked = settings.useWasm;
    ui.wasmToggle.addEventListener('change', () => {
      try {
        localStorage.setItem(WASM_STORAGE, String(ui.wasmToggle.checked));
        actions.wasmChanged(ui.wasmToggle.checked);
        services.crossfade?.settingsChanged();
        actions.updateAll();
      } catch {
        ui.wasmToggle.checked = settings.useWasm;
        ui.settingsStatus.textContent = 'Audio setting could not be saved.';
      }
    });
    ui.peakToggle.checked = readPeakProtection();
    ui.peakToggle.addEventListener('change', () => {
      try {
        localStorage.setItem(peakProtectionKey, String(ui.peakToggle.checked));
      } catch {
        ui.settingsStatus.textContent =
          'Peak protection changed for this session. The preference could not be saved.';
      }
      actions.syncPeakProtection(ui.peakToggle.checked);
    });
    services.outputLevel.syncUI();
    const setOutput = (event) => {
      try {
        services.outputLevel.set(event.target.value);
        ui.settingsStatus.textContent = '';
        render();
      } catch (error) {
        ui.settingsStatus.textContent = error.message;
        services.outputLevel.syncUI();
      }
    };
    ui.outputSlider.addEventListener('input', setOutput);
    ui.outputValue.addEventListener('change', setOutput);
    root.addEventListener('input', (event) => {
      if (event.target.matches("input[type='range']"))
        syncTempoRange(event.target);
    });
    let copyTimer;
    ui.copySong.addEventListener('click', async () => {
      const track = actions.currentTrackKey();
      if (!track) return;
      const url = 'https://soundcloud.com' + track;
      const link = services.timeline.shareLink(url);
      let copied = false;
      try {
        await navigator.clipboard.writeText(link);
        copied = true;
      } catch {}
      if (track !== actions.currentTrackKey()) return;
      const message = copied
        ? link === url ? 'Song link copied' : 'Song link copied with tempo'
        : 'Could not copy. Allow clipboard access and try again.';
      actions.announce(message);
      ui.copySong.title = message;
      ui.copySong.dataset.feedback = copied ? 'copied' : 'error';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        delete ui.copySong.dataset.feedback;
        ui.copySong.title = 'Copy song link';
      }, 1600);
    });
    ui.copyToggle.checked = actions.copyLinksEnabled();
    ui.copyToggle.addEventListener('change', () => {
      try {
        localStorage.setItem(COPY_STORAGE, String(ui.copyToggle.checked));
      } catch {
        ui.copyToggle.checked = actions.copyLinksEnabled();
        ui.settingsStatus.textContent = 'Could not save setting.';
      }
    });
    ui.settingsButton.addEventListener('click', () => {
      ui.copyToggle.checked = actions.copyLinksEnabled();
      if (ui.settings.hidden) {
        openSettings(ui.settingsButton);
      } else {
        closeSettings(true);
      }
    });
    get('.open-editor').addEventListener('click', () =>
      services.timeline.open(),
    );
    const showMixerLabel = get('.show-mixer-label');
    const showMixerInput = get('#show-mixer');
    if (website) {
      const buildSet = document.createElement('button');
      buildSet.type = 'button';
      buildSet.className = 'build-set';
      buildSet.textContent = 'Build a set';
      buildSet.addEventListener('click', () => {
        const original = playback.trackKey
          ? 'https://soundcloud.com' + playback.trackKey
          : '';
        const shared = services.timeline.shareLink(original, true);
        const destination = new URL('set/', website);
        if (shared !== original) destination.hash = new URL(shared).hash;
        window.open(destination.href, '_blank', 'noopener,noreferrer');
      });
      get('.settings-actions').prepend(buildSet);
      showMixerInput.checked = initMixerDock(
        website,
        playback,
        (visible) => {
          showMixerInput.checked = Boolean(visible);
          positionSettings();
        },
        services.djMode && {
          getState: () => services.djMode.state(),
          onToggle: () => services.djMode.toggle(),
          onCycleTarget: () => services.djMode.cycleTarget(),
        },
      );
      showMixerInput.addEventListener('change', () => {
        const saved = setMixerVisible(showMixerInput.checked, true);
        if (!saved) {
          ui.settingsStatus.textContent =
            'Mixer preference changed for this session. Allow site storage to remember it.';
        }
      });
    } else {
      showMixerLabel.hidden = true;
    }
    ui.pitchToggle.setAttribute('aria-describedby', 'pitch-mode-help');
    ui.pitchToggle.disabled = !actions.supportsPitch();
    if (ui.pitchToggle.disabled) {
      get('#pitch-mode-help').textContent =
        'Pitch preservation is unavailable in this browser. Natural mode remains active.';
    }
    ui.pitchToggle.addEventListener('change', () => {
      try {
        if (!actions.previewing()) localStorage.setItem(PITCH_STORAGE, String(ui.pitchToggle.checked));
        actions.pitchChanged(ui.pitchToggle.checked);
        services.crossfade?.settingsChanged();
        actions.updateAll();
        ui.settingsStatus.textContent = services.timeline.pitchMode()
          ? 'Default saved. This timeline keeps its own pitch mode.'
          : settings.preserveKey ||
              (services.timeline.keyShift() ?? playback.keyShift)
            ? services.wasmAudio.label()
            : 'Natural pitch restored.';
      } catch {
        ui.pitchToggle.checked = settings.preserveKey;
        ui.settingsStatus.textContent =
          'Could not save audio mode. Allow site storage and retry.';
      }
    });
    ui.memory.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openSettings();
    });
    ui.memory.addEventListener('keydown', (event) => {
      if (
        event.key === 'ContextMenu' ||
        (event.shiftKey && event.key === 'F10') ||
        (event.altKey && event.key === 'Enter')
      ) {
        event.preventDefault();
        event.stopPropagation();
        openSettings();
      }
    });
    get('.close-settings').addEventListener('click', () => closeSettings(true));
    ui.savedFilter.addEventListener('input', () => {
      if (ui.savedClear) ui.savedClear.hidden = !ui.savedFilter.value;
      populateSavedTracks();
    });
    ui.savedClear?.addEventListener('click', () => {
      ui.savedFilter.value = '';
      ui.savedClear.hidden = true;
      populateSavedTracks();
      ui.savedFilter.focus();
    });
    ui.savedToggle.addEventListener('change', () => {
      try {
        localStorage.setItem(SAVED_STORAGE, String(ui.savedToggle.checked));
        actions.savedPreferenceChanged(ui.savedToggle.checked);
        services.timeline.changeTrack('');
        services.timeline.changeTrack(playback.trackKey);
        actions.updateAll();
        ui.settingsStatus.textContent = settings.applySaved
          ? 'Saved tempos enabled.'
          : 'Saved tempos off.';
      } catch {
        ui.savedToggle.checked = settings.applySaved;
        ui.settingsStatus.textContent =
          'Could not save this preference. Allow site storage and retry.';
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (
        !event.composedPath().includes(ui.settings) &&
        !event.composedPath().includes(ui.memory) &&
        !event.composedPath().includes(ui.settingsButton)
      ) {
        closeSettings();
      }
    });
    ui.slider.addEventListener('input', () => actions.setRate(ui.slider.value));
    for (const [button, direction] of [
      [ui.stepUp, 1],
      [ui.stepDown, -1],
    ]) {
      let timer;
      let repeated = false;
      let pressedTrack = '';
      const stop = () => clearTimeout(timer);
      button.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) {
          return;
        }
        stop();
        repeated = false;
        button.setPointerCapture(event.pointerId);
        const startingTrack = actions.currentTrackKey();
        pressedTrack = startingTrack;
        const step = event.shiftKey ? 0.01 : readTempoIncrement();
        const repeat = () => {
          if (
            actions.currentTrackKey() !== startingTrack ||
            !button.isConnected ||
            button.disabled
          ) {
            stop();
            return;
          }
          repeated = true;
          actions.setRate(playback.rate + direction * step);
          timer = setTimeout(repeat, 100);
        };
        timer = setTimeout(repeat, 400);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, stop);
      }
      window.addEventListener('blur', stop);
      document.addEventListener('visibilitychange', stop);
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        if (event.detail !== 0 && pressedTrack !== actions.currentTrackKey()) {
          return;
        }
        if (repeated && event.detail !== 0) {
          repeated = false;
          return;
        }
        actions.setRate(
          playback.rate +
            direction * (event.shiftKey ? 0.01 : readTempoIncrement()),
        );
      });
    }
    ui.slider.addEventListener('dblclick', () => actions.setRate(1));
    ui.rateNumber.addEventListener('dblclick', () => {
      actions.setRate(1);
      ui.rateNumber.value = String(playback.rate);
    });
    ui.slider.addEventListener('pointerdown', () => {
      if (ui.root.activeElement === ui.rateNumber) {
        ui.rateNumber.blur();
      }
      if (playback.rate > Number(ui.slider.max)) {
        actions.setRate(Number(ui.slider.max));
      }
    });
    for (const type of [
      'pointerdown',
      'mousedown',
      'touchstart',
      'click',
      'dblclick',
    ]) {
      ui.slider.addEventListener(type, (event) => event.stopPropagation());
    }
    ui.rateNumber.addEventListener('focus', () => {
      ui.editTrack = playback.trackKey;
    });
    ui.rateNumber.addEventListener('input', () => {
      ui.editingNumber = true;
    });
    const commitNumber = () => {
      const draft = ui.rateNumber.value;
      ui.editingNumber = false;
      const editingTrack = ui.editTrack;
      const changed = actions.syncTrack();
      if (!changed && editingTrack === playback.trackKey) {
        actions.setRate(draft);
      } else {
        actions.updateAll();
      }
      ui.rateNumber.value = String(playback.rate);
      render();
    };
    ui.rateNumber.addEventListener('change', commitNumber);
    ui.rateNumber.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        commitNumber();
        stepTempo(event);
      }
    });
    ui.rateNumber.addEventListener('blur', () => {
      ui.editingNumber = false;
      ui.rateNumber.value = String(playback.rate);
    });
    ui.memory.addEventListener('click', (event) =>
      playback.trackKey
        ? actions.rememberTrack(event.shiftKey)
        : openSettings(),
    );
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && ui.fader.matches(':popover-open')) {
        event.preventDefault();
        event.stopPropagation();
        ui.fader.hidePopover();
        ui.verticalToggle.focus();
        return;
      }
      if (event.key === 'Escape' && !ui.settings.hidden) {
        event.preventDefault();
        event.stopPropagation();
        closeSettings(true);
        return;
      }
      if (
        ui.settings.contains(event.target) ||
        services.timeline?.contains(event.target)
      ) {
        event.stopPropagation();
        return;
      }
      if (actions.handleShortcut(event)) {
        ui.rateNumber.value = String(playback.rate);
        return;
      }
      if (event.target === ui.rateNumber && event.key === 'Enter') {
        event.preventDefault();
        commitNumber();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        ui.rateNumber.value = String(playback.rate);
        const quickShift = ui.root.querySelector('#quick-key-shift');
        if (quickShift)
          quickShift.value = String(
            Math.round(
              (services.timeline.keyShift() ?? playback.keyShift) * 1000,
            ) / 1000,
          );
        ui.root.activeElement?.blur();
      }
      event.stopPropagation();
    });
    ui.extras = createTempoExtrasUi({
      ui,
      root,
      playback,
      settings,
      services,
      actions,
    });
    settingsTabs = createSettingsTabs({
      root,
      settings: ui.settings,
      onTabChange: (tabId) => ui.extras?.onTabChange?.(tabId),
    });
    render();
    return ui;
  }

  function readControlStyle() {
    try {
      const value = localStorage.getItem(STYLE_STORAGE);
      return ['slider', 'dial', 'vertical'].includes(value) ? value : 'slider';
    } catch {
      return 'slider';
    }
  }

  function syncControlStyle() {
    if (!ui) return;
    const style = readControlStyle();
    let showKey = true;
    try {
      showKey = localStorage.getItem(SHOW_KEY_STORAGE) !== 'false';
    } catch {}
    ui.root.querySelector('.quick-key').hidden = !showKey;
    ui.root.querySelector('#show-key').checked = showKey;
    ui.root.querySelector('.controls').classList.toggle('hide-key', !showKey);
    const keySpace = showKey ? 0 : 104;
    ui.host.style.flexBasis = `${(style === 'slider' ? 436 : 314) - keySpace}px`;
    ui.host.style.minWidth = `${(style === 'slider' ? 356 : 314) - keySpace}px`;
    ui.host.style.setProperty('--tempo-compact-width', `${352 - keySpace}px`);
    ui.root.querySelector('.slider-wrap').dataset.style = style;
    ui.root.querySelector('#control-style').value = style;
    ui.slider.hidden = style === 'dial';
    ui.slider.max = String(style === 'vertical' ? MAX : SLIDER_MAX);
    ui.dial.hidden = style !== 'dial';
    ui.verticalToggle.hidden = style !== 'vertical';
    if (style === 'vertical') ui.fader.setAttribute('popover', 'auto');
    else {
      if (ui.fader.matches(':popover-open')) ui.fader.hidePopover();
      ui.fader.removeAttribute('popover');
    }
    ui.slider.setAttribute(
      'aria-orientation',
      style === 'vertical' ? 'vertical' : 'horizontal',
    );
    render();
  }

  function closeSettings(restoreFocus = false) {
    if (!ui) {
      return;
    }
    settingsTabs?.setChooserMode(false);
    if (ui.settings.hasAttribute('data-choosing-style')) {
      try {
        localStorage.setItem(
          STYLE_STORAGE,
          ui.root.querySelector('#control-style').value,
        );
      } catch {
        actions.announce(
          'Control style could not be saved. Allow site storage to remember your choice.',
        );
      }
      ui.settings.removeAttribute('data-choosing-style');
      ui.root.querySelector('.control-setup-intro').hidden = true;
      ui.root.querySelector('#settings-title').textContent = 'Tempo settings';
      const close = ui.root.querySelector('.close-settings');
      close.textContent = 'Close';
      close.setAttribute('aria-label', 'Close tempo settings');
    }
    ui.settings.hidden = true;
    ui.settings.hidePopover?.();
    ui.memory.setAttribute('aria-expanded', 'false');
    ui.settingsButton.setAttribute('aria-expanded', 'false');
    if (restoreFocus) {
      (ui.settingsTrigger || ui.settingsButton).focus();
    }
    ui.extras?.onSettingsClose();
  }

  function positionSettings() {
    if (!ui || ui.settings.hidden) return;
    positionSettingsPanel(ui.settings, {
      dockHeight: website ? mixerDockHeight() : 0,
    });
  }

  function openSettings(trigger = ui.memory) {
    ui.settingsTrigger = trigger;
    ui.settings.hidden = false;
    ui.memory.setAttribute('aria-expanded', 'true');
    ui.settingsButton.setAttribute('aria-expanded', 'true');
    ui.savedToggle.checked = settings.applySaved;
    ui.pitchToggle.checked = settings.preserveKey;
    const showMixerInput = ui.root.querySelector('#show-mixer');
    if (website && showMixerInput) showMixerInput.checked = isMixerVisible();
    ui.settingsStatus.textContent = '';
    ui.savedFilter.value = '';
    if (ui.savedClear) ui.savedClear.hidden = true;
    ui.library.clearPreview();
    populateSavedTracks();
    positionSettings();
    if (ui.settings.showPopover && !ui.settings.matches(':popover-open')) {
      ui.settings.showPopover();
    }
    ui.extras?.onSettingsOpen();
    render();
    const choosing = ui.settings.hasAttribute('data-choosing-style');
    settingsTabs?.setChooserMode(choosing);
    if (choosing) {
      settingsTabs?.select('appearance');
    } else if (settingsTabs?.active() === 'tracks') {
      ui.savedToggle.focus();
    } else {
      ui.root.querySelector('.settings-tab[aria-selected="true"]')?.focus();
    }
  }

  function populateSavedTracks() {
    ui.library.render();
  }

  function scheduleSavedTracks() {
    if (!ui || ui.settings.hidden || savedRefreshFrame) return;
    savedRefreshFrame = requestAnimationFrame(() => {
      savedRefreshFrame = 0;
      if (!ui.settings.hidden) populateSavedTracks();
    });
  }

  function render() {
    if (!ui) return;
    const settingsOpen = !ui.settings.hidden;
    const increment = readTempoIncrement();
    const setAttr = (el, k, v) => {
      if (el.getAttribute(k) !== v) el.setAttribute(k, v);
    };
    setAttr(ui.stepUp, 'aria-label', `Increase speed by ${increment}×; Shift for 0.01×`);
    setAttr(ui.stepDown, 'aria-label', `Decrease speed by ${increment}×; Shift for 0.01×`);
    const text = actions.formatRate(playback.rate);
    const shift = services.timeline.keyShift() ?? playback.keyShift;
    services.trackVisuals.pitch(
      playback.trackKey && !playback.failure ? shift : 0,
      playback.trackKey && !playback.failure ? playback.rate : 1,
      actions.preservesKey(),
    );
    const pitch = 12 * Math.log2(playback.rate) + shift;
    const pitchText = `${pitch > 0 ? '+' : ''}${pitch.toFixed(2)} st`;
    const description = actions.preservesKey()
      ? `${text} · Preserve key${shift ? ` · key shift ${shift > 0 ? '+' : ''}${shift} st` : ''}`
      : `${text} · natural pitch ${pitchText}`;
    const sliderRate = actions.clamp(
      Math.round(Math.min(playback.rate, Number(ui.slider.max)) / 0.025) * 0.025,
    );
    ui.stepUp.disabled = playback.rate >= MAX;
    ui.stepDown.disabled = playback.rate <= MIN;
    if (ui.slider.valueAsNumber !== sliderRate) ui.slider.value = String(sliderRate);
    syncTempoRange(ui.slider);
    if (!ui.dial.hidden) {
      setAttr(ui.dial, 'aria-valuenow', String(playback.rate));
      setAttr(ui.dial, 'aria-valuetext', description);
      setAttr(ui.dial, 'title', `Drag or scroll · ${increment}× per step · Shift for ${dialStep(increment, true)}× · Double-click to reset`);
      const angle = Math.log2(playback.rate) * 67.5;
      if (ui.dial.style.getPropertyValue('--dial-angle') !== `${angle}deg`) {
        ui.dial.style.setProperty('--dial-angle', `${angle}deg`);
        ui.dial.style.setProperty('--dial-unfilled', String(100 - Math.abs(angle) / 135 * 100));
        ui.dial.toggleAttribute('data-slower', angle < 0);
      }
    }
    const quickText = String(Math.round(shift * 1000) / 1000);
    let quickChanged = false;
    if (ui.root.activeElement !== ui.quickShift && ui.quickShift.value !== quickText) {
      ui.quickShift.value = quickText;
      quickChanged = true;
    }
    if (ui.root.activeElement !== ui.shiftField && ui.shiftField.value !== String(shift))
      ui.shiftField.value = String(shift);
    if (quickChanged && !settingsOpen) ui.syncFields?.();
    if (ui.faderValue.textContent !== text) ui.faderValue.textContent = text;
    const sliderDescription =
      playback.rate > Number(ui.slider.max)
        ? `Slider limit ${actions.formatRate(SLIDER_MAX)}; current speed ${description}. Use the number field for speeds above 2×`
        : `${description} · slider steps 0.025×`;
    setAttr(ui.slider, 'aria-valuetext', sliderDescription);
    if (ui.slider.title !== 'Tempo · double-click to reset')
      ui.slider.title = 'Tempo · double-click to reset';
    const rateText = String(playback.rate);
    if (
      (ui.root.activeElement !== ui.rateNumber || !ui.editingNumber) &&
      ui.rateNumber.value !== rateText
    )
      ui.rateNumber.value = rateText;
    const numTitle = playback.failure || 'Exact tempo · double-click to reset';
    if (ui.rateNumber.title !== numTitle) ui.rateNumber.title = numTitle;
    setAttr(ui.rateNumber, 'aria-invalid', String(Boolean(playback.failure)));
    ui.unit.hidden = Boolean(playback.failure);
    ui.error.hidden = !playback.failure;
    if (ui.error.title !== playback.failure) ui.error.title = playback.failure;
    const state =
      playback.savedRate === null
        ? 'unsaved'
        : playback.savedRate === playback.rate
          ? 'saved'
          : 'modified';
    const memState = playback.storageFailure ? 'error' : state;
    const noTrack = !playback.trackKey;
    if (ui.copySong.disabled !== noTrack) ui.copySong.disabled = noTrack;
    if (ui.memory.dataset.state !== memState) ui.memory.dataset.state = memState;
    setAttr(ui.memory, 'aria-pressed', String(playback.savedRate !== null));
    let label = noTrack
      ? 'Settings'
      : state === 'saved'
        ? 'Forget saved tempo'
        : state === 'modified'
          ? 'Update saved tempo'
          : 'Save tempo';
    if (playback.storageFailure) label = playback.storageFailure;
    if (ui.memory.title !== label) ui.memory.title = label;
    setAttr(ui.memory, 'aria-label', label);
    const wasmLabel =
      services.bufferedAudio?.label() || services.wasmAudio.label();
    if (ui.wasmStatus.textContent !== wasmLabel)
      ui.wasmStatus.textContent = wasmLabel;
    if (settingsOpen) {
      ui.pitchToggle.checked = settings.preserveKey;
      if (ui.root.activeElement !== ui.incrementInput)
        ui.incrementInput.value = String(increment);
      if (ui.root.activeElement !== ui.shiftField)
        ui.shiftField.value = String(shift);
      const crossfadeOn = services.crossfade?.enabled() ?? false;
      ui.crossfadeToggle.checked = crossfadeOn;
      if (ui.crossfadeOptions) ui.crossfadeOptions.hidden = !crossfadeOn;
      ui.crossfadeSeconds.value = String(services.crossfade?.seconds() ?? 5);
      ui.crossfadeSeconds.disabled = !crossfadeOn;
      syncTempoRange(ui.crossfadeSeconds);
      ui.crossfadeValue.value = `${services.crossfade?.seconds() ?? 5} seconds`;
      ui.crossfadeStatus.textContent = services.crossfade?.label() ?? '';
      ui.outputStatus.textContent =
        services.outputLevel.value() > 0 &&
        ![...services.references].some((ref) => {
          const audio = ref.deref();
          return audio && services.wasmAudio.hasGraph(audio);
        })
          ? "Boost needs the player's audio connection. Start playback; reload SoundCloud if it stays unavailable."
          : '';
      ui.syncFields?.();
      ui.extras?.sync();
    }
    actions.afterRender(
      `${text} · ${actions.preservesKey() ? 'Preserve key' : pitchText}`,
    );
  }

  return createView();
}
