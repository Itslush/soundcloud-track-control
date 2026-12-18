import { dialStep } from './tempo-dial.js';
import { readTempoIncrement } from './tempo-increment.js';
import { syncTempoRange } from './tempo-range.js';

function setAttr(element, name, value) {
  if (element.getAttribute(name) !== value) {
    element.setAttribute(name, value);
  }
}

export function renderTempoControls({
  ui,
  playback,
  settings,
  services,
  actions,
  limits,
}) {
  if (!ui) return;

  const { MIN, MAX, SLIDER_MAX } = limits;

  const settingsOpen = !ui.settings.hidden;
  const increment = readTempoIncrement();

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

  if (ui.slider.valueAsNumber !== sliderRate) {
    ui.slider.value = String(sliderRate);
  }
  syncTempoRange(ui.slider);

  if (!ui.dial.hidden) {
    setAttr(ui.dial, 'aria-valuenow', String(playback.rate));
    setAttr(ui.dial, 'aria-valuetext', description);
    setAttr(
      ui.dial,
      'title',
      `Drag or scroll · ${increment}× per step · Shift for ${dialStep(increment, true)}× · Double-click to reset`,
    );

    const angle = Math.log2(playback.rate) * 67.5;
    if (ui.dial.style.getPropertyValue('--dial-angle') !== `${angle}deg`) {
      ui.dial.style.setProperty('--dial-angle', `${angle}deg`);
      ui.dial.style.setProperty(
        '--dial-unfilled',
        String(100 - (Math.abs(angle) / 135) * 100),
      );
      ui.dial.toggleAttribute('data-slower', angle < 0);
      ui.dial.toggleAttribute('data-unity', Math.abs(angle) < 1e-4);
    }
  }

  const quickText = String(Math.round(shift * 1000) / 1000);
  let quickChanged = false;

  if (ui.root.activeElement !== ui.quickShift && ui.quickShift.value !== quickText) {
    ui.quickShift.value = quickText;
    quickChanged = true;
  }

  if (ui.root.activeElement !== ui.shiftField && ui.shiftField.value !== String(shift)) {
    ui.shiftField.value = String(shift);
  }

  if (quickChanged && !settingsOpen) {
    ui.syncFields?.();
  }

  if (ui.faderValue.textContent !== text) {
    ui.faderValue.textContent = text;
  }

  const sliderDescription =
    playback.rate > Number(ui.slider.max)
      ? `Slider limit ${actions.formatRate(SLIDER_MAX)}; current speed ${description}. Use the number field for speeds above 2×`
      : `${description} · slider steps 0.025×`;

  setAttr(ui.slider, 'aria-valuetext', sliderDescription);
  if (ui.slider.title !== 'Tempo · double-click to reset') {
    ui.slider.title = 'Tempo · double-click to reset';
  }

  const rateText = String(playback.rate);
  if (
    (ui.root.activeElement !== ui.rateNumber || !ui.editingNumber) &&
    ui.rateNumber.value !== rateText
  ) {
    ui.rateNumber.value = rateText;
  }

  const numTitle = playback.failure || 'Exact tempo · double-click to reset';
  if (ui.rateNumber.title !== numTitle) {
    ui.rateNumber.title = numTitle;
  }

  setAttr(ui.rateNumber, 'aria-invalid', String(Boolean(playback.failure)));
  ui.unit.hidden = Boolean(playback.failure);
  ui.error.hidden = !playback.failure;
  if (ui.error.title !== playback.failure) {
    ui.error.title = playback.failure;
  }

  const state =
    playback.savedRate === null
      ? 'unsaved'
      : playback.savedRate === playback.rate
        ? 'saved'
        : 'modified';
  const memState = playback.storageFailure ? 'error' : state;
  const noTrack = !playback.trackKey;

  if (ui.copySong.disabled !== noTrack) {
    ui.copySong.disabled = noTrack;
  }

  if (noTrack) {
    ui.copyLinkMenu?.close(false);
  } else {
    ui.copyLinkMenu?.syncIfOpen();
  }

  if (ui.memory.dataset.state !== memState) {
    ui.memory.dataset.state = memState;
  }
  setAttr(ui.memory, 'aria-pressed', String(playback.savedRate !== null));

  let label = noTrack
    ? 'Settings'
    : state === 'saved'
      ? 'Forget saved tempo'
      : state === 'modified'
        ? 'Update saved tempo'
        : 'Save tempo';
  if (playback.storageFailure) {
    label = playback.storageFailure;
  }

  if (ui.memory.title !== label) {
    ui.memory.title = label;
  }
  setAttr(ui.memory, 'aria-label', label);

  const wasmLabel = services.wasmAudio.label();
  if (ui.wasmStatus.textContent !== wasmLabel) {
    ui.wasmStatus.textContent = wasmLabel;
  }

  if (settingsOpen) {
    ui.pitchToggle.checked = settings.preserveKey;

    if (ui.root.activeElement !== ui.incrementInput) {
      ui.incrementInput.value = String(increment);
    }
    if (ui.root.activeElement !== ui.shiftField) {
      ui.shiftField.value = String(shift);
    }

    const crossfadeOn = services.crossfade?.enabled() ?? false;
    ui.crossfadeToggle.checked = crossfadeOn;
    if (ui.crossfadeOptions) {
      ui.crossfadeOptions.hidden = !crossfadeOn;
    }

    ui.crossfadeSeconds.value = String(services.crossfade?.seconds() ?? 5);
    ui.crossfadeSeconds.disabled = !crossfadeOn;
    syncTempoRange(ui.crossfadeSeconds);
    ui.crossfadeValue.value = `${services.crossfade?.seconds() ?? 5} seconds`;
    ui.crossfadeStatus.textContent = services.crossfade?.label() ?? '';

    const needsAudioConnection =
      services.outputLevel.value() > 0 &&
      ![...services.references].some((ref) => {
        const audio = ref.deref();
        return audio && services.wasmAudio.hasGraph(audio);
      });

    ui.outputStatus.textContent = needsAudioConnection
      ? "Boost needs the player's audio connection. Start playback; reload SoundCloud if it stays unavailable."
      : '';

    ui.syncFields?.();
    ui.extras?.sync();
  }

  actions.afterRender(
    `${text} · ${actions.preservesKey() ? 'Preserve key' : pitchText}`,
  );
}
