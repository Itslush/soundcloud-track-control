import {
  PITCH_OPTIONS_STORAGE,
  normalizePitchOptions,
  readPeakProtection,
  readPitchOptions,
} from '../audio/pitch-quality.mjs';
import { syncTempoRange } from './tempo-range.js';

export function pitchEngineOptionsMarkup() {
  return `
    <option value="auto">Auto (hybrid)</option>
    <option value="punch">Punch (transient)</option>
    <option value="punch-wide">Punch wide (-12 to +4 st)</option>
    <option value="smooth">Smooth (spectral)</option>
    <option value="split">Split bass (lows + spectral)</option>
  `;
}

export function pitchOptionsMarkup() {
  return `
    <label class="pitch-engine-label"
      >Window overlap
      <select id="pitch-quality" aria-label="Spectral window overlap">
        <option value="low">Low CPU</option>
        <option value="fast">Short window (52 ms)</option>
        <option value="default">Default (77 ms)</option>
        <option value="high">High overlap (112 ms)</option>
      </select></label
    >
    <label class="pitch-engine-label"
      >High-frequency lock
      <select id="pitch-tonality" aria-label="High-frequency phase lock cutoff">
        <option value="5500">5.5 kHz (softer highs)</option>
        <option value="8000">8 kHz (default)</option>
        <option value="14000">14 kHz (tighter highs)</option>
      </select></label
    >
    <label class="check-label"
      ><input id="preserve-formants" type="checkbox" />Preserve formants</label
    >
    <div class="fx-row formant-shift-row">
      <label for="formant-shift"
        >Formant shift <output id="formant-shift-value">0 st</output></label
      >
      <input
        id="formant-shift"
        type="range"
        min="-12"
        max="12"
        step="0.5"
        value="0"
        aria-label="Formant shift in semitones"
      />
    </div>
    <label class="pitch-engine-label formant-base-row" hidden
      >Formant base
      <select id="formant-base" aria-label="Formant base frequency">
        <option value="0">Auto</option>
        <option value="110">Low voice (110 Hz)</option>
        <option value="165">Mid voice (165 Hz)</option>
        <option value="230">High voice (230 Hz)</option>
      </select></label
    >
  `;
}

export function peakModeMarkup() {
  return `
    <label class="pitch-engine-label peak-mode-row"
      >Peak mode
      <select id="peak-mode" aria-label="Peak protection mode">
        <option value="soft">Soft clip (default)</option>
        <option value="soft-4x">Soft clip (4× oversampled)</option>
        <option value="limiter">Lookahead limiter</option>
      </select></label
    >
  `;
}

export function wavFormatMarkup() {
  return `
    <label class="extras-select-row"
      >WAV format
      <select id="export-wav-format" aria-label="WAV export format">
        <option value="16">16-bit (dithered)</option>
        <option value="24">24-bit PCM</option>
      </select></label
    >
  `;
}

function formatFormantShift(value) {
  const num = Number(value) || 0;
  return `${num > 0 ? '+' : ''}${num} st`;
}

export function initPitchOptionsUi({ root, ui, services, actions }) {
  const get = (selector) => root.querySelector(selector);
  const qualityEl = get('#pitch-quality');
  const tonalityEl = get('#pitch-tonality');
  const preserveFormantsEl = get('#preserve-formants');
  const formantShiftEl = get('#formant-shift');
  const formantShiftOut = get('#formant-shift-value');
  const formantBaseRow = get('.formant-base-row');
  const formantBaseEl = get('#formant-base');
  const peakModeRow = get('.peak-mode-row');
  const peakModeEl = get('#peak-mode');
  const peakToggleEl = get('#peak-protection');
  const wavFormatEl = get('#export-wav-format');

  function readFromInputs() {
    return normalizePitchOptions({
      quality: qualityEl?.value,
      tonalityHz: Number(tonalityEl?.value),
      preserveFormants: Boolean(preserveFormantsEl?.checked),
      formantShift: Number(formantShiftEl?.value),
      formantBaseHz: Number(formantBaseEl?.value),
      peakMode: peakModeEl?.value,
      wavBitDepth: Number(wavFormatEl?.value),
    });
  }

  let draft = null;

  function updateFormantDisplay(opts) {
    if (formantShiftOut)
      formantShiftOut.value = formatFormantShift(opts.formantShift);
    const showBase =
      opts.preserveFormants || Math.abs(opts.formantShift) >= 1e-4;
    if (formantBaseRow) formantBaseRow.hidden = !showBase;
  }

  function apply(next, persist = true) {
    const clean = normalizePitchOptions(next);
    services.wasmAudio?.setPitchOptions?.(clean);
    if (persist) {
      draft = null;
      try {
        localStorage.setItem(PITCH_OPTIONS_STORAGE, JSON.stringify(clean));
        ui.settingsStatus.textContent = '';
      } catch {
        ui.settingsStatus.textContent = 'Pitch setting could not be saved.';
      }
      services.crossfade?.settingsChanged();
      actions.updateAll();
      sync();
    } else {
      draft = clean;
      updateFormantDisplay(clean);
      actions.updateAll();
    }
  }

  function sync() {
    const opts = draft ?? readPitchOptions();
    if (qualityEl) qualityEl.value = opts.quality;
    if (tonalityEl) tonalityEl.value = String(opts.tonalityHz);
    if (preserveFormantsEl) preserveFormantsEl.checked = opts.preserveFormants;
    if (formantShiftEl) {
      formantShiftEl.value = String(opts.formantShift);
      syncTempoRange(formantShiftEl);
    }
    updateFormantDisplay(opts);
    if (formantBaseEl) formantBaseEl.value = String(opts.formantBaseHz);
    if (peakModeRow) {
      const enabled = peakToggleEl ? peakToggleEl.checked : readPeakProtection();
      peakModeRow.hidden = !enabled;
    }
    if (peakModeEl) peakModeEl.value = opts.peakMode;
    if (wavFormatEl) wavFormatEl.value = String(opts.wavBitDepth);
    if (!draft) ui.syncFields?.();
  }

  for (const el of [
    qualityEl,
    tonalityEl,
    preserveFormantsEl,
    formantBaseEl,
    peakModeEl,
    wavFormatEl,
  ]) {
    el?.addEventListener('change', () => apply(readFromInputs(), true));
  }

  if (formantShiftEl) {
    formantShiftEl.addEventListener('input', () => {
      syncTempoRange(formantShiftEl);
      apply(readFromInputs(), false);
    });
    formantShiftEl.addEventListener('change', () => {
      syncTempoRange(formantShiftEl);
      apply(readFromInputs(), true);
    });
    formantShiftEl.addEventListener('dblclick', () => {
      formantShiftEl.value = '0';
      syncTempoRange(formantShiftEl);
      apply(readFromInputs(), true);
    });
  }

  peakToggleEl?.addEventListener('change', () => {
    if (peakModeRow) peakModeRow.hidden = !peakToggleEl.checked;
  });

  sync();
  return { sync };
}
