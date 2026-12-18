import { controlsStyle } from './tempo-controls-style.js';
import { iconMarkup, LUCIDE, memoryButtonSvg } from './tempo-ui-icons.js';
import { themesPanelMarkup } from './tempo-themes-ui.js';
import { shadersPanelMarkup } from './tempo-shaders-ui.js';
import { onboardingMarkup } from './tempo-onboarding.js';
import {
  peakModeMarkup,
  pitchEngineOptionsMarkup,
  pitchOptionsMarkup,
  wavFormatMarkup,
} from './tempo-audio-ui.js';

function faderTicks() {
  return Array.from({ length: 16 }, (_, index) => {
    const y = (6 + (index / 15) * 132).toFixed(2);
    return `M25 ${y}h${index % 4 === 0 || index === 15 ? 6 : 3}`;
  }).join('');
}

export function controlsTemplate({
  MIN,
  MAX,
  SLIDER_MAX,
  SLIDER_STEP,
  SLIDER_STEPS,
  sliderTicks,
}) {
  return `
      <style>${controlsStyle}</style>
      <div class="controls" role="group" aria-label="Playback tempo">
        <div class="field"
          ><input
            id="rate-number"
            type="number"
            min="${MIN}"
            max="4"
            step="0.001"
            aria-label="Exact playback speed"
            aria-describedby="number-help"
          /><span class="unit" aria-hidden="true">×</span
          ><span class="error" hidden aria-label="Playback error">!</span></div
        >
        <div class="steppers">
          <button
            class="step step-up"
            type="button"
            aria-label="Increase speed by 0.025×; Shift for 0.01×"
            title="Increase tempo"
          >
            <svg viewBox="0 0 10 8" aria-hidden="true"><path d="m2 5 3-3 3 3" /></svg>
          </button>
          <button
            class="step step-down"
            type="button"
            aria-label="Decrease speed by 0.025×; Shift for 0.01×"
            title="Decrease tempo"
          >
            <svg viewBox="0 0 10 8" aria-hidden="true"><path d="m2 3 3 3 3-3" /></svg>
          </button>
        </div>
        <div class="slider-wrap"
          ><button id="rate-dial" type="button" role="slider" aria-label="Playback speed dial" aria-orientation="vertical"
            aria-valuemin="${MIN}" aria-valuemax="${MAX}" aria-valuenow="1" aria-describedby="dial-help" data-unity hidden>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path class="dial-track" d="M6.45 25.55a13.5 13.5 0 1 1 19.1 0"/>
              <path class="dial-fill" pathLength="100" d="M16 2.5a13.5 13.5 0 0 1 9.55 23.05"/>
              <path class="dial-zero" d="M16 1.5v2"/>
              <path class="dial-hand" d="M16 9v5"/>
            </svg>
          </button>
          <button id="vertical-toggle" type="button" popovertarget="tempo-fader" aria-label="Open vertical tempo slider" title="Tempo slider" hidden>${iconMarkup(LUCIDE.SlidersVertical, { size: 16, strokeWidth: 1.8 })}</button>
          <div id="tempo-fader"><output class="fader-value" aria-hidden="true">1×</output><div class="fader-rail"><input
            id="rate-slider"
            type="range"
            min="${MIN}"
            max="${SLIDER_MAX}"
            step="${SLIDER_STEP}"
            aria-label="Playback speed"
            aria-describedby="slider-help" />
          <svg class="ticks" viewBox="0 0 ${SLIDER_STEPS} 5" preserveAspectRatio="none" aria-hidden="true">
            <path d="${sliderTicks()}" />
            <path class="normal-tick" d="M${Math.round((1 - MIN) / SLIDER_STEP)} 0v5" />
          </svg>
          <span class="fader-normal" aria-hidden="true">1×</span>
          <svg class="fader-ticks" viewBox="0 0 32 144" aria-hidden="true"><path d="${faderTicks()}"/></svg>
          <span class="fader-level" style="--position:0.533333" aria-hidden="true">2×</span>
          <span class="fader-level" style="--position:0.266667" aria-hidden="true">3×</span>
          <span class="fader-limit fader-max" aria-hidden="true">4×</span>
          <span class="fader-limit fader-min" aria-hidden="true">.25×</span>
          </div>
          <button class="fader-reset" type="button">Reset</button>
          </div>
        </div>
        <label class="quick-key" title="Key shift in semitones"><span class="sr-only">Pitch</span><input id="quick-key-shift" type="number" min="-12" max="12" step="0.5" value="0" aria-label="Key shift in semitones"><span class="key-unit" aria-hidden="true">st</span></label>
        <button
          class="memory"
          type="button"
          aria-label="Remember tempo for this track"
          aria-pressed="false"
          aria-haspopup="dialog"
          aria-controls="tempo-settings"
          aria-expanded="false"
          >${memoryButtonSvg()}</button>
        <button class="copy-song-link" type="button" aria-label="Copy song link" title="Copy song link" aria-haspopup="menu" aria-controls="copy-link-menu" aria-expanded="false">
          ${iconMarkup(LUCIDE.Link2)}
          ${iconMarkup(LUCIDE.Check, { cls: 'check' })}
          ${iconMarkup(LUCIDE.TriangleAlert, { cls: 'warning' })}
        </button>
        <button
          class="settings-button"
          type="button"
          aria-label="Tempo settings"
          title="Settings"
          aria-haspopup="dialog"
          aria-controls="tempo-settings"
          aria-expanded="false"
        >${iconMarkup(LUCIDE.Settings, { size: 15, strokeWidth: 1.85 })}</button>
        <span class="sr-only" id="number-help">${MIN} to ${MAX}×. Double-click to reset.</span>
        <span class="sr-only" id="slider-help">Arrow keys use your default tempo increment. Double-click to reset.</span>
        <span class="sr-only" id="dial-help">Drag, scroll or use the arrow keys to adjust by your tempo increment. Hold Shift for fine steps. Page Up and Page Down move ten steps. Double-click to reset to 1×.</span>
        <span
          class="sr-only status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        ></span>
      </div>
      <div
        id="copy-link-menu"
        class="copy-link-menu"
        role="menu"
        popover="manual"
        aria-label="Copy song link options"
        hidden
      >
        <div class="copy-link-head">
          <strong class="copy-link-title">Copy song link</strong>
          <span class="copy-link-badge" id="copy-link-badge">1× · 0 st</span>
        </div>
        <button
          id="copy-link-tempo"
          class="copy-link-option copy-link-option-primary"
          type="button"
          role="menuitem"
        >
          <span class="copy-link-option-label">With tempo &amp; pitch</span>
          <span class="copy-link-option-sub" id="copy-link-tempo-sub">Site link with current speed &amp; pitch</span>
        </button>
        <button
          id="copy-link-embed"
          class="copy-link-option copy-link-option-embed"
          type="button"
          role="menuitem"
        >
          <span class="copy-link-option-label" id="copy-link-embed-label">Render Discord embed</span>
          <span class="copy-link-option-sub" id="copy-link-embed-sub">Render playable MP4 embed here (1 / 5 min)</span>
        </button>
        <div id="copy-link-embed-box" class="copy-link-embed-box" hidden>
          <p id="copy-link-embed-status" class="copy-link-embed-status" role="status"></p>
          <button
            id="copy-link-embed-copy"
            class="copy-link-option copy-link-option-primary"
            type="button"
            role="menuitem"
            hidden
          >
            <span class="copy-link-option-label">Copy rendered Discord link</span>
            <span class="copy-link-option-sub" id="copy-link-embed-url"></span>
          </button>
        </div>
        <button
          id="copy-link-default"
          class="copy-link-option"
          type="button"
          role="menuitem"
        >
          <span class="copy-link-option-label">Without modifications</span>
          <span class="copy-link-option-sub">Original SoundCloud URL only</span>
        </button>
      </div>
      <section
        id="tempo-settings"
        class="settings"
        role="dialog"
        aria-modal="true"
        popover="manual"
        aria-labelledby="settings-title"
        hidden
      >
        <header
          ><strong id="settings-title">Tempo settings</strong
          ><div class="settings-actions"
            ><button class="open-editor" type="button">Tempo editor</button
            ><button
              class="close-settings"
              type="button"
              aria-label="Close tempo settings"
              >Close</button
            ></div
          ></header
        >
        <p class="control-setup-intro" hidden
          >Set up your player controls, theme, and audio engine. Everything can
          be changed anytime in Settings.</p
        >
        <div class="settings-tabs" role="tablist" aria-label="Settings sections">
          <button
            class="settings-tab"
            id="tab-tracks"
            type="button"
            role="tab"
            data-settings-tab="tracks"
            aria-controls="settings-panel-tracks"
            aria-selected="true"
            tabindex="0"
          >
            Tracks
          </button>
          <button
            class="settings-tab"
            id="tab-dj"
            type="button"
            role="tab"
            data-settings-tab="dj"
            aria-controls="settings-panel-dj"
            aria-selected="false"
            tabindex="-1"
          >
            FX &amp; DJ
          </button>
          <button
            class="settings-tab"
            id="tab-audio"
            type="button"
            role="tab"
            data-settings-tab="audio"
            aria-controls="settings-panel-audio"
            aria-selected="false"
            tabindex="-1"
          >
            Audio
          </button>
          <button
            class="settings-tab"
            id="tab-themes"
            type="button"
            role="tab"
            data-settings-tab="themes"
            aria-controls="settings-panel-themes"
            aria-selected="false"
            tabindex="-1"
          >
            Themes
          </button>
          <button
            class="settings-tab"
            id="tab-appearance"
            type="button"
            role="tab"
            data-settings-tab="appearance"
            aria-controls="settings-panel-appearance"
            aria-selected="false"
            tabindex="-1"
          >
            Appearance
          </button>
          <button
            class="settings-tab"
            id="tab-shortcuts"
            type="button"
            role="tab"
            data-settings-tab="shortcuts"
            aria-controls="settings-panel-shortcuts"
            aria-selected="false"
            tabindex="-1"
          >
            Shortcuts
          </button>
        </div>
        <div class="settings-panels">
          <section
            id="settings-panel-tracks"
            class="settings-panel"
            role="tabpanel"
            aria-labelledby="tab-tracks"
            data-settings-panel="tracks"
          >
            <div class="quick-settings">
              <label class="check-label"
                ><input id="apply-saved" type="checkbox" checked />Apply saved
                tempos</label
              >
              <label class="check-label"
                ><input id="copy-tempo-links" type="checkbox" />Include tempo in
                copied links</label
              >
              <label class="check-label"
                ><input id="keep-tempo" type="checkbox" />Keep tempo between
                tracks</label
              >
              <label class="check-label"
                ><input id="keep-pitch" type="checkbox" checked />Keep pitch
                between tracks</label
              >
            </div>
            <div class="saved-search-box">
              ${iconMarkup(LUCIDE.Search, { size: 14, strokeWidth: 1.8, cls: 'saved-search-icon' })}
              <input
                id="saved-filter"
                type="search"
                placeholder="Find a saved track…"
                aria-label="Find a saved track"
              />
              <button
                class="saved-search-clear"
                type="button"
                aria-label="Clear saved track search"
                hidden
              >
                ${iconMarkup(LUCIDE.X, { size: 13, strokeWidth: 2 })}
              </button>
            </div>
            <p class="saved-count"></p>
            <div class="saved-list" role="region" aria-label="Saved tracks"></div>
            <button class="saved-more" type="button" hidden>Show 100 more</button>
            <button class="saved-undo" type="button" hidden>Undo removal</button>
            <details class="library-backup">
              <summary>Backup &amp; restore</summary>
              <div class="backup-actions">
                <button class="backup-export" type="button">Export backup</button>
                <button class="backup-import" type="button">Import backup</button>
              </div>
              <input
                class="backup-file"
                type="file"
                accept=".json,application/json"
                aria-label="Choose a Track Control backup"
                hidden
              />
              <div class="backup-preview" hidden>
                <p class="backup-summary"></p>
                <p class="backup-preferences"></p>
                <div class="backup-actions">
                  <button class="backup-confirm" type="button">Confirm import</button>
                  <button class="backup-cancel" type="button">Cancel</button>
                </div>
              </div>
            </details>
          </section>
          <section
            id="settings-panel-dj"
            class="settings-panel"
            role="tabpanel"
            aria-labelledby="tab-dj"
            data-settings-panel="dj"
            hidden
          >
            <div class="settings-subsection fx-panel">
              <div class="fx-head-row">
                <h3 class="settings-section-title">Master FX &amp; Space</h3>
                <button id="fx-reset" class="extras-btn" type="button">
                  Reset FX
                </button>
              </div>
              <div class="extras-stack">
                <div class="fx-row">
                  <label for="fx-bass"
                    >Sub / Bass shelf <output id="fx-bass-value">0 dB</output></label
                  >
                  <input id="fx-bass" type="range" min="0" max="12" step="0.5" value="0" />
                </div>
                <div class="fx-row">
                  <label for="fx-treble"
                    >Air / Treble shelf <output id="fx-treble-value">0 dB</output></label
                  >
                  <input id="fx-treble" type="range" min="-6" max="8" step="0.5" value="0" />
                </div>
                <div class="fx-row">
                  <label for="fx-filter"
                    >DJ filter <output id="fx-filter-value">Flat</output></label
                  >
                  <input
                    id="fx-filter"
                    type="range"
                    min="-100"
                    max="100"
                    step="1"
                    value="0"
                  />
                </div>
                <div class="fx-row">
                  <label for="fx-space"
                    >Reverb space
                    <output id="fx-space-value">0%</output></label
                  >
                  <input id="fx-space" type="range" min="0" max="100" step="1" value="0" />
                </div>
                <label class="extras-select-row" for="fx-room"
                  >Space acoustics
                  <select id="fx-room">
                    <option value="room">Room</option>
                    <option value="studio">Studio Booth</option>
                    <option value="plate">Plate</option>
                    <option value="hall">Concert Hall</option>
                    <option value="cathedral">Cathedral</option>
                    <option value="cavern">Cavern</option>
                  </select></label
                >
                <div class="fx-row">
                  <label for="fx-echo"
                    >Dub echo <output id="fx-echo-value">0%</output></label
                  >
                  <input id="fx-echo" type="range" min="0" max="60" step="1" value="0" />
                </div>
                <details class="deck-disclosure fx-advanced">
                  <summary><span>Tone, Width, Warmth &amp; Space Sculpt</span>${iconMarkup(LUCIDE.ChevronDown, { size: 14, strokeWidth: 2, cls: 'summary-chevron' })}</summary>
                  <div class="extras-stack">
                    <div class="fx-row">
                      <label for="fx-bass-freq"
                        >Sub focus <output id="fx-bass-freq-value">75 Hz</output></label
                      >
                      <input id="fx-bass-freq" type="range" min="55" max="140" step="5" value="75" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-mid"
                        >Presence / Mid <output id="fx-mid-value">0 dB</output></label
                      >
                      <input id="fx-mid" type="range" min="-6" max="6" step="0.5" value="0" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-filter-q"
                        >Filter resonance (Q) <output id="fx-filter-q-value">1.2</output></label
                      >
                      <input id="fx-filter-q" type="range" min="0.7" max="8" step="0.1" value="1.2" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-width"
                        >Stereo width <output id="fx-width-value">100%</output></label
                      >
                      <input id="fx-width" type="range" min="0" max="180" step="5" value="100" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-warmth"
                        >Tape warmth <output id="fx-warmth-value">0%</output></label
                      >
                      <input id="fx-warmth" type="range" min="0" max="100" step="1" value="0" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-space-tone"
                        >Reverb tone <output id="fx-space-tone-value">65%</output></label
                      >
                      <input id="fx-space-tone" type="range" min="0" max="100" step="1" value="65" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-space-predelay"
                        >Reverb pre-delay <output id="fx-space-predelay-value">12 ms</output></label
                      >
                      <input id="fx-space-predelay" type="range" min="0" max="80" step="2" value="12" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-echo-ms"
                        >Echo time <output id="fx-echo-ms-value">260 ms</output></label
                      >
                      <input id="fx-echo-ms" type="range" min="80" max="600" step="10" value="260" />
                    </div>
                    <div class="fx-row">
                      <label for="fx-echo-fb"
                        >Echo feedback <output id="fx-echo-fb-value">35%</output></label
                      >
                      <input id="fx-echo-fb" type="range" min="0" max="75" step="1" value="35" />
                    </div>
                  </div>
                </details>
                <div class="fx-actions">
                  <label class="check-label"
                    ><input id="fx-soft-clip" type="checkbox" />Soft-clip warm
                    ceiling</label
                  >
                </div>
              </div>
            </div>
            <div class="settings-subsection deck-tools-panel">
              <h3 class="settings-section-title">DJ &amp; Presets</h3>
              <div class="extras-stack">
                <div class="tool-row dj-row">
                  <label class="check-label"
                    ><input id="dj-mode-toggle" type="checkbox" />DJ click-to-deck
                    mode</label
                  >
                  <span class="dj-target-wrap" hidden>
                    <select id="dj-target" aria-label="DJ mode target deck">
                      <option value="auto">Auto A/B</option>
                      <option value="A">Deck A</option>
                      <option value="B">Deck B</option>
                    </select>
                  </span>
                </div>
                <span class="tool-section-label">Presets</span>
                <div
                  class="preset-list"
                  role="group"
                  aria-label="Tempo and FX presets"
                ></div>
                <div class="tool-row preset-save-row">
                  <input
                    id="preset-name"
                    type="text"
                    maxlength="40"
                    placeholder="Custom preset name…"
                    aria-label="Custom preset name"
                  />
                  <button id="preset-save" class="extras-btn" type="button">
                    Save preset
                  </button>
                  <button id="preset-undo" class="extras-btn" type="button" hidden>
                    Undo preset
                  </button>
                </div>
                <details class="deck-disclosure">
                  <summary><span>A-B Loop &amp; Hot Cues (per track)</span>${iconMarkup(LUCIDE.ChevronDown, { size: 14, strokeWidth: 2, cls: 'summary-chevron' })}</summary>
                  <div class="extras-stack">
                    <div class="tool-row">
                      <button id="loop-a" class="extras-btn" type="button">Set A</button>
                      <button id="loop-b" class="extras-btn" type="button">Set B</button>
                      <button id="loop-clear" class="extras-btn" type="button">Clear</button>
                      <span id="loop-readout">Off</span>
                    </div>
                    <div class="cue-grid">
                      <div class="cue-slot">
                        <button class="cue-pad" data-cue="0" type="button">
                          Cue 1: Empty
                        </button>
                        <button
                          class="cue-clear"
                          data-cue-clear="0"
                          type="button"
                          aria-label="Clear Cue 1"
                          hidden
                        >
                          ×
                        </button>
                      </div>
                      <div class="cue-slot">
                        <button class="cue-pad" data-cue="1" type="button">
                          Cue 2: Empty
                        </button>
                        <button
                          class="cue-clear"
                          data-cue-clear="1"
                          type="button"
                          aria-label="Clear Cue 2"
                          hidden
                        >
                          ×
                        </button>
                      </div>
                      <div class="cue-slot">
                        <button class="cue-pad" data-cue="2" type="button">
                          Cue 3: Empty
                        </button>
                        <button
                          class="cue-clear"
                          data-cue-clear="2"
                          type="button"
                          aria-label="Clear Cue 3"
                          hidden
                        >
                          ×
                        </button>
                      </div>
                      <div class="cue-slot">
                        <button class="cue-pad" data-cue="3" type="button">
                          Cue 4: Empty
                        </button>
                        <button
                          class="cue-clear"
                          data-cue-clear="3"
                          type="button"
                          aria-label="Clear Cue 4"
                          hidden
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </div>
                </details>
                <details class="deck-disclosure">
                  <summary><span>Tap / Sync BPM &amp; WAV Export</span>${iconMarkup(LUCIDE.ChevronDown, { size: 14, strokeWidth: 2, cls: 'summary-chevron' })}</summary>
                  <div class="extras-stack">
                    <div class="tool-row">
                      <button id="bpm-tap" class="extras-btn" type="button">Tap BPM</button>
                      <span id="bpm-readout">No BPM</span>
                      <button id="bpm-reset" class="extras-btn" type="button">Reset</button>
                      <span class="bpm-entry"
                        ><input
                          id="bpm-target"
                          type="number"
                          min="20"
                          max="300"
                          step="0.5"
                          placeholder="Target"
                          aria-label="Target BPM"
                      /></span>
                      <button id="bpm-lock" class="extras-btn" type="button">
                        Sync BPM
                      </button>
                    </div>
                    <div class="tool-row">
                      <button id="export-wav" class="extras-btn" type="button">
                        Export WAV
                      </button>
                      <button id="export-cancel" class="extras-btn" type="button" hidden>
                        Cancel
                      </button>
                    </div>
                    ${wavFormatMarkup()}
                    <p class="extras-note">
                      Renders with high-overlap pitch, active FX and selected WAV format.
                    </p>
                  </div>
                </details>
                <p id="tools-status" class="extras-status" role="status"></p>
              </div>
            </div>
          </section>
          <section
            id="settings-panel-audio"
            class="settings-panel advanced-audio"
            role="tabpanel"
            aria-labelledby="tab-audio"
            data-settings-panel="audio"
            hidden
          >
            <div class="settings-subsection">
              <h3 class="settings-section-title">Pitch &amp; Key</h3>
              <label class="key-shift-label"
                >Key shift
                <input
                  id="key-shift"
                  type="number"
                  min="-12"
                  max="12"
                  step="0.5"
                  value="0"
                />
                <span>st</span></label
              >
              <label class="check-label"
                ><input id="preserve-key" type="checkbox" />Preserve key by
                default</label
              >
              <p id="pitch-mode-help">Timelines can use their own pitch mode.</p>
              <label class="pitch-engine-label"
                >Pitch engine
                <select id="pitch-engine" aria-label="Pitch shifting engine">
                  ${pitchEngineOptionsMarkup()}
                </select></label
              >
              <label class="check-label"
                ><input id="use-wasm" type="checkbox" />High-quality pitch lock
                (WASM)</label
              >
              ${pitchOptionsMarkup()}
              <p id="wasm-status" role="status"></p>
              <details class="pitch-customization">
                <summary>Key shift limits &amp; arrows</summary>
                <div class="pitch-bounds">
                  <label
                    >Minimum
                    <input id="pitch-min" type="number" min="-12" max="12" step="0.5" value="-12" />
                    <span>st</span></label
                  >
                  <label
                    >Maximum
                    <input id="pitch-max" type="number" min="-12" max="12" step="0.5" value="12" />
                    <span>st</span></label
                  >
                  <label
                    >Default increment
                    <input id="pitch-step" type="number" min="0.001" max="12" step="0.1" value="0.5" />
                    <span>st</span></label
                  >
                </div>
                <label class="check-label"
                  ><input id="pitch-invert-arrows" type="checkbox" />Invert player
                  pitch arrows (up lowers pitch)</label
                >
              </details>
            </div>
            <div class="settings-subsection">
              <h3 class="settings-section-title">Output &amp; Volume</h3>
              <label class="check-label"
                ><input
                  id="peak-protection"
                  type="checkbox"
                  aria-describedby="peak-protection-help"
                />Peak protection</label
              >
              <p id="peak-protection-help">
                Softens loud peaks after pitch shifting. With this off, peaks can
                clip.
              </p>
              ${peakModeMarkup()}
              <label class="output-label" for="output-value"
                >Output level
                <span class="output-entry"
                  ><input
                    id="output-value"
                    type="number"
                    min="-24"
                    step="any"
                    value="-6"
                    aria-describedby="output-help"
                  /><span>dB</span></span
                ></label
              >
              <input
                id="output-level"
                type="range"
                min="-24"
                max="12"
                step="0.1"
                value="-6"
                aria-label="Output level in dB"
                aria-describedby="output-help"
              />
              <label class="output-label" for="output-max-db"
                >Volume cap
                <span class="output-entry"
                  ><input
                    id="output-max-db"
                    type="number"
                    min="-12"
                    step="any"
                    value="12"
                    aria-label="Maximum output slider level in dB"
                  /><span>dB</span></span
                ></label
              >
              <p id="output-help">
                Above 0 dB can clip and become very loud. Start low.
              </p>
              <p id="output-status" role="status"></p>
            </div>
            <div class="settings-subsection">
              <h3 class="settings-section-title">Crossfade</h3>
              <label class="check-label"
                ><input id="crossfade" type="checkbox" />Crossfade tracks</label
              >
              <div class="crossfade-options" hidden>
                <label class="output-label" for="crossfade-seconds"
                  >Overlap
                  <output id="crossfade-value">5 seconds</output></label
                >
                <input
                  id="crossfade-seconds"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value="5"
                  aria-label="Crossfade duration in seconds"
                />
                <label class="check-label"
                  ><input id="crossfade-bass-swap" type="checkbox" />Bass-swap
                  outgoing lows</label
                >
                <label class="check-label"
                  ><input id="crossfade-cue-entry" type="checkbox" />Start next track
                  at Cue 1</label
                >
              </div>
              <p id="crossfade-status" role="status"></p>
            </div>
            <details class="diagnostics-group">
              <summary>Diagnostics &amp; Live DSP</summary>
              <div class="crossfade-debug">
                <h4 class="settings-subtitle">Crossfade diagnostics</h4>
                <p id="crossfade-next-track"></p>
                <pre
                  id="crossfade-debug-output"
                  tabindex="0"
                  aria-label="Crossfade diagnostics"
                ></pre>
                <div class="tool-row">
                  <button id="crossfade-debug-refresh" type="button">Refresh</button>
                  <button id="crossfade-debug-copy" type="button">
                    Copy diagnostics
                  </button>
                </div>
                <p id="crossfade-debug-feedback" role="status"></p>
              </div>
              <div class="dsp-hud">
                <h4 class="settings-subtitle">Live DSP &amp; Peak meter</h4>
                <div class="hud-grid">
                  <div class="hud-row">
                    <span>Engine</span><span id="hud-engine">bypass</span>
                  </div>
                  <div class="hud-row">
                    <span>Sample rate &amp; latency</span
                    ><span id="hud-rate">0 Hz · 0 ms</span>
                  </div>
                  <div class="hud-meter-track" aria-hidden="true">
                    <div class="hud-meter-fill"></div>
                  </div>
                  <div class="hud-row">
                    <span>Peak / Hold</span
                    ><span id="hud-peak">-96 dB / -96 dB</span>
                  </div>
                  <div class="hud-row">
                    <span>Clip indicator</span
                    ><button id="hud-clip" class="extras-btn hud-clip" type="button">
                      Clean
                    </button>
                  </div>
                  <div class="hud-row">
                    <span>Crossfade queue</span><span id="hud-crossfade">Idle</span>
                  </div>
                </div>
              </div>
            </details>
          </section>
          ${themesPanelMarkup()}
          <section
            id="settings-panel-appearance"
            class="settings-panel appearance-settings"
            role="tabpanel"
            aria-labelledby="tab-appearance"
            data-settings-panel="appearance"
            hidden
          >
            <div class="appearance-grid">
              <div class="appearance-col">
                <div class="settings-subsection" data-motion-options>
                  <h3 class="settings-section-title">Motion</h3>
                  <label class="check-label"><input id="smooth-scroll" type="checkbox" />Smooth scrolling</label>
                  <label class="check-label"><input id="visual-motion" title="Also animates Latest previews" type="checkbox" />Animate shaders and visualizer</label>
                  <small id="motion-note" hidden></small>
                </div>
                <label class="check-label"
                  ><input id="show-key" type="checkbox" checked />Show semitone
                  adjustment in player</label
                >
                <label class="check-label show-mixer-label"
                  ><input id="show-mixer" type="checkbox" />Show two-deck mixer</label
                >
                <label class="control-style-label"
                  >Tempo control
                  <select id="control-style">
                    <option value="slider">Slider</option>
                    <option value="dial">Dial</option>
                    <option value="vertical">Vertical slider</option>
                  </select></label
                >
                ${onboardingMarkup()}
                <label class="increment-label"
                  >Default tempo increment
                  <input
                    id="tempo-increment"
                    type="number"
                    min="0.001"
                    max="1"
                    step="0.001"
                    value="0.025"
                    aria-label="Default tempo increment"
                  />
                  <span>×</span></label
                >
                <label class="check-label solid-player-label"
                  ><input id="solid-player" type="checkbox" />Solid player background</label
                >
                <label class="check-label artwork-glass-label"
                  ><input id="artwork-glass" type="checkbox" />Glassy themed artwork</label
                >
                <div class="artwork-color-pair">
                  <label class="check-label" title="Color-grade covers to match theme palette (overrides pitch/tempo hue shift)"
                    ><input id="artwork-theme-color" type="checkbox" />Theme artwork</label
                  >
                  <label class="check-label" title="Color-grade artist profile pictures to match theme palette"
                    ><input id="avatar-theme-color" type="checkbox" />Theme PFPs</label
                  >
                </div>
                <div class="settings-subsection revamp-section">
                  <label class="check-label"
                    ><input id="ui-revamp" type="checkbox" />Experimental SoundCloud UI</label
                  >
                  <div class="revamp-options" hidden>
                    <label class="check-label"
                      ><input id="ui-ambient-glow" type="checkbox" checked />Ambient
                      artwork glow</label
                    >
                    <label class="check-label"
                      ><input id="ui-hide-upsells" type="checkbox" />Hide Go+ &amp; Pro
                      promos</label
                    >
                  </div>
                </div>
                <div class="star-motion-group">
                  <label class="check-label star-motion-label"
                    ><input id="star-motion" type="checkbox" />Star motion</label
                  >
                  <div class="star-speed-wrap" hidden>
                    <label class="output-label" for="star-speed"
                      >Star speed <output id="star-speed-value">1.5×</output></label
                    >
                    <input
                      id="star-speed"
                      type="range"
                      min="0.5"
                      max="4"
                      step="0.25"
                      value="1.5"
                      aria-label="Star motion speed"
                    />
                  </div>
                </div>
              </div>
              <div class="effects-col" aria-label="Visual effects">
                <h3 class="settings-section-title effects-col-title">Effects</h3>
                <fieldset class="appearance-options glass-options" aria-label="Glass effect">
                  <legend class="settings-subtitle">Glass effect</legend>
                  <label
                    ><input type="radio" name="glass-style" value="crystal" checked />Clear Crystal</label
                  >
                  <label
                    ><input type="radio" name="glass-style" value="prism" />Prism Warp</label
                  >
                  <label
                    ><input type="radio" name="glass-style" value="dome" />Deep Dome</label
                  >
                  <label
                    ><input type="radio" name="glass-style" value="frost" />Frost Veil</label
                  >
                </fieldset>
                <div class="fx-row glass-intensity-wrap">
                  <label class="output-label" for="glass-intensity"
                    >Glass intensity <output id="glass-intensity-value">100%</output></label
                  >
                  <input
                    id="glass-intensity"
                    type="range"
                    min="0"
                    max="200"
                    step="5"
                    value="100"
                    aria-label="Glassmorphism intensity"
                  />
                </div>
                <div class="prism-tint-row" hidden>
                  <span class="prism-tint-label">Prism tint</span>
                  <div class="prism-mode-group" role="group" aria-label="Prism chromatic colors">
                    <button class="prism-mode-btn" type="button" data-prism-mode="rgb" aria-pressed="true">RGB</button>
                    <button class="prism-mode-btn" type="button" data-prism-mode="theme" aria-pressed="false">Theme</button>
                    <button class="prism-mode-btn" type="button" data-prism-mode="custom" aria-pressed="false">Custom</button>
                  </div>
                  <span class="prism-swatches" hidden>
                    <input id="prism-color-a" type="color" value="#ff2a85" aria-label="Prism tint color A" title="Leading prism edge color" />
                    <input id="prism-color-b" type="color" value="#00e5ff" aria-label="Prism tint color B" title="Trailing prism edge color" />
                  </span>
                </div>
                ${shadersPanelMarkup()}
              </div>
            </div>
          </section>
          <section
            id="settings-panel-shortcuts"
            class="settings-panel shortcuts"
            role="tabpanel"
            aria-labelledby="tab-shortcuts"
            data-settings-panel="shortcuts"
            hidden
          >
            <p>
              Double-click speed or slider: reset to 1×.<br />Shift-click arrows:
              0.01× steps.
            </p>
            <div class="keybinds-mount"></div>
            <p class="kb-status" role="status"></p>
            <button id="kb-reset" class="extras-btn" type="button">
              Reset defaults
            </button>
          </section>
        </div>
        <p class="settings-status" role="status" aria-live="polite"></p>
      </section>
    `;
}
