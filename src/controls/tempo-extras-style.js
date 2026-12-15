export const tempoExtrasStyle = `
.pitch-engine-label,
.extras-select-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-block: 6px;
}
.pitch-engine-label[hidden],
.extras-select-row[hidden] {
  display: none;
}
.settings .pitch-engine-label .tempo-choice,
.settings .extras-select-row .tempo-choice {
  width: clamp(168px, 52%, 236px);
  max-width: 236px;
}
.settings .pitch-engine-label .tempo-choice-list,
.settings .extras-select-row .tempo-choice-list {
  max-width: 260px;
}
.pitch-engine-label .tempo-choice-trigger > span,
.extras-select-row .tempo-choice-trigger > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.formant-shift-row {
  margin-block: 6px;
}
.settings-subsection {
  padding-top: 10px;
  margin-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--tempo-fg) 24%, transparent);
}
[data-motion-options] { padding-bottom:6px; border-bottom:1px solid color-mix(in srgb, var(--tempo-fg) 16%, transparent); }
[data-motion-options] .check-label { display:flex; align-items:center; gap:8px; margin-block:6px; }
#motion-note:not([hidden]) { display:block; font-size:12px; line-height:1.45; white-space:normal; opacity:.85; }
.settings-subsection:first-child {
  padding-top: 0;
  margin-top: 0;
  border-top: 0;
}
.settings-section-title {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
}
.settings-subtitle {
  margin: 8px 0 4px;
  padding: 0;
  font-size: 11px;
  font-weight: 700;
}
.diagnostics-group {
  margin-top: 10px;
  padding-top: 6px;
  border-top: 1px solid color-mix(in srgb, var(--tempo-fg) 24%, transparent);
}
.diagnostics-group > summary {
  font-weight: 600;
}
.crossfade-options,
.revamp-options {
  display: grid;
  gap: 6px;
  margin-top: 8px;
}
.revamp-options {
  padding-left: 12px;
  margin-bottom: 6px;
  border-left: 1px solid color-mix(in srgb, var(--tempo-fg) 16%, transparent);
}
.beta-badge {
  margin-left: 4px;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--tempo-accent) 45%, transparent);
  background: color-mix(in srgb, var(--tempo-accent) 14%, transparent);
  color: var(--tempo-accent-ink, var(--tempo-accent));
  font-size: 10px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.02em;
}
.accent-label .tempo-choice {
  width: 156px;
}
.star-speed-wrap {
  margin-top: 8px;
}
.artwork-color-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
}
.extras-stack {
  display: grid;
  gap: 8px;
  padding: 2px 0 4px;
}
.fx-row {
  display: grid;
  gap: 2px;
}
.fx-row label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.fx-row output {
  font-variant-numeric: tabular-nums;
  opacity: 0.9;
}
.fx-row input[type='range'] {
  width: 100%;
  accent-color: var(--tempo-accent);
}
.fx-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.fx-head-row .settings-section-title {
  margin: 0;
}
.glass-intensity-wrap {
  margin: 6px 0 8px;
}
.fx-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.settings .extras-btn,
.settings .preset-chip,
.settings .cue-pad,
.settings .cue-clear,
.settings .kb-key {
  min-height: 32px;
  padding: 4px 10px;
  border: 1px solid var(--tempo-border, #767676);
  border-radius: 7px;
  background: var(--tempo-btn-bg, #262626);
  font-variant-numeric: tabular-nums;
}
#fx-reset,
#preset-save,
#preset-undo,
#bpm-tap,
#bpm-reset,
#bpm-lock {
  min-height: 36px;
  text-align: center;
}
#fx-reset,
#preset-save {
  min-width: 114px;
}
#loop-a,
#loop-b,
#loop-clear {
  min-width: 68px;
  text-align: center;
}
.settings .kb-key {
  min-width: 124px;
  text-align: center;
}
.settings .extras-btn:hover:not(:disabled),
.settings .preset-chip:hover:not(:disabled),
.settings .cue-pad:hover:not(:disabled),
.settings .cue-clear:hover:not(:disabled),
.settings .kb-key:hover:not(:disabled),
.settings .kb-clear:hover:not(:disabled),
.settings .preset-del:hover:not(:disabled) {
  background: var(--tempo-hover, #2c2c2c);
}
.settings .extras-btn[aria-pressed='true'],
.settings .preset-chip[aria-pressed='true'],
.settings .cue-pad[data-set='true'],
.settings .kb-key[data-recording='true'] {
  border-color: var(--tempo-accent-ink, var(--tempo-accent));
  color: var(--tempo-accent-ink, var(--tempo-accent));
  font-weight: 600;
}
.tool-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.dj-row {
  justify-content: space-between;
}
.deck-disclosure {
  border-top: 1px solid color-mix(in srgb, var(--tempo-fg) 20%, transparent);
  padding-top: 6px;
  margin-top: 4px;
}
.deck-disclosure summary {
  cursor: pointer;
  font-weight: 600;
  min-height: 36px;
  display: flex;
  align-items: center;
}
.deck-disclosure summary::before {
  content: '▸';
  margin-right: 6px;
}
.deck-disclosure[open] summary::before {
  content: '▾';
}
.extras-note {
  margin: 0;
  font-size: 11px;
  opacity: 0.85;
}
.tool-section-label {
  font-weight: 600;
  margin-top: 2px;
}
.preset-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.preset-item {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: 2px;
}
.preset-chip {
  flex: 1 1 auto;
  text-align: center;
}
.settings .preset-del {
  min-height: 32px;
  min-width: 28px;
  padding: 2px 6px;
  border: 1px solid var(--tempo-border, #767676);
  border-radius: 7px;
  background: var(--tempo-btn-bg, #262626);
}
.preset-save-row input[type='text'] {
  flex: 1 1 120px;
  min-width: 0;
  min-height: 36px;
  padding: 4px 8px;
  border: 1px solid var(--tempo-track);
  border-radius: 7px;
  background: transparent;
}
.bpm-entry .tempo-number input {
  width: 64px;
  text-align: center;
}
.cue-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.cue-slot {
  display: flex;
  align-items: center;
  gap: 4px;
}
.cue-pad {
  flex: 1 1 auto;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cue-clear {
  flex: 0 0 auto;
  min-width: 28px;
}
.extras-status {
  margin: 0;
  font-size: 11px;
  opacity: 0.9;
}
.extras-status:empty,
.kb-status:empty {
  display: none;
}
.hud-grid {
  display: grid;
  gap: 6px;
  padding: 6px 0;
  font-variant-numeric: tabular-nums;
}
.hud-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.hud-meter-track {
  height: 6px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--tempo-fg) 22%, transparent);
  overflow: hidden;
}
.hud-meter-fill {
  height: 100%;
  width: 100%;
  transform-origin: left;
  transform: scaleX(0);
  background: var(--tempo-accent);
  transition: transform 60ms linear;
}
@media (prefers-reduced-motion: reduce) {
  .hud-meter-fill {
    transition: none;
  }
}
.settings .hud-clip[data-clipped='true'] {
  border-color: var(--tempo-accent-ink, var(--tempo-accent));
  color: var(--tempo-accent-ink, var(--tempo-accent));
  font-weight: 700;
}
.keybinds-mount {
  display: grid;
  gap: 6px;
  margin-block: 6px;
}
.kb-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 6px;
}
.kb-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.kb-group-title {
  font-size: 11px;
  font-weight: 700;
  opacity: 0.8;
  margin: 8px 0 2px;
}
.kb-group-title:first-child {
  margin-top: 2px;
}
.settings .kb-clear {
  min-height: 32px;
  min-width: 56px;
  padding: 4px 8px;
  text-align: center;
  border: 1px solid var(--tempo-border, #767676);
  border-radius: 7px;
  background: transparent;
}
.settings .kb-clear:disabled {
  opacity: 0.45;
  cursor: default;
}
.prism-tint-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 12%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 3.5%, transparent);
}
.prism-tint-row[hidden] {
  display: none;
}
.prism-tint-label {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.84;
}
.prism-mode-group {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tempo-fg) 6%, transparent);
}
.settings .prism-mode-btn {
  min-height: 22px;
  padding: 1px 7px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font-size: 10.5px;
  font-weight: 600;
}
.settings .prism-mode-btn[aria-pressed='true'] {
  background: var(--tempo-accent);
  color: var(--tempo-on-accent, #141414);
}
.prism-swatches {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.prism-swatches[hidden] {
  display: none;
}
.prism-swatches input[type='color'] {
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1.5px solid color-mix(in srgb, var(--tempo-fg) 26%, transparent);
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
}
.prism-swatches input[type='color']::-webkit-color-swatch-wrapper {
  padding: 0;
}
.prism-swatches input[type='color']::-webkit-color-swatch {
  border: 0;
  border-radius: 999px;
}
.bg-layers-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid color-mix(in srgb, var(--tempo-fg) 10%, transparent);
}
.bg-shaders-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.bg-layers-heading {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.72;
}
.fps-inline-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
}
.bg-shaders-bar:has([aria-expanded='true']) {
  position: relative;
  z-index: 3;
}
.settings .bg-shaders-bar .tempo-choice-list {
  background: var(--tempo-surface, #202020) !important;
  backdrop-filter: none !important;
}
.fps-inline-label .tempo-choice {
  width: 86px;
}
.fps-inline-label .tempo-choice-trigger {
  min-height: 26px;
  padding: 2px 7px;
  font-size: 11px;
}
.shader-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.shader-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 5px 8px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 10%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 3%, transparent);
  transition: border-color 140ms ease, background-color 140ms ease;
}
.shader-card[data-active='true'] {
  border-color: color-mix(in srgb, var(--tempo-accent) 44%, transparent);
  background: color-mix(in srgb, var(--tempo-accent) 7%, transparent);
}
.shader-row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.shader-toggle-label {
  align-items: center;
  gap: 8px;
  margin: 0;
  flex: 1 1 auto;
  min-width: 0;
}
.shader-title {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
}
.settings .shader-tune-btn {
  min-height: 22px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  flex: none;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 18%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 6%, transparent);
}
.settings .shader-tune-btn[aria-expanded='true'] {
  border-color: var(--tempo-accent);
  color: var(--tempo-accent-ink, var(--tempo-accent));
  background: color-mix(in srgb, var(--tempo-accent) 14%, transparent);
}
.settings .shader-tune-btn[hidden] {
  display: none;
}
.shader-params {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding-top: 5px;
  border-top: 1px solid color-mix(in srgb, var(--tempo-fg) 10%, transparent);
}
.shader-global {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 3px 8px;
  border-top: 0;
}
.shader-params[hidden] {
  display: none;
}
.shader-mini {
  display: grid;
  gap: 1px;
  min-width: 0;
}
.shader-mini-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 500;
}
.shader-mini-head output {
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
  font-size: 10.5px;
}
.shader-mini input[type='range'] {
  width: 100%;
  min-width: 0;
  height: 22px;
  accent-color: var(--tempo-accent);
}
.star-motion-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 6px;
  border-top: 1px solid color-mix(in srgb, var(--tempo-fg) 10%, transparent);
}
.copy-song-link[aria-expanded='true'],
.copy-song-link[data-feedback='copied'],
.copy-song-link[data-feedback='rendering'] {
  border-color: var(--tempo-accent);
  background: color-mix(in srgb, var(--tempo-accent) 12%, transparent);
}
@keyframes copy-link-render-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.52; }
}
.copy-song-link[data-feedback='rendering'] {
  animation: copy-link-render-pulse 1.5s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .copy-song-link[data-feedback='rendering'] { animation: none; }
}
.copy-link-menu {
  position: fixed;
  inset: auto;
  margin: 0;
  z-index: 2147483647;
  width: 262px;
  max-width: calc(100vw - 20px);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border: 1px solid var(--tempo-glass-border, var(--tempo-track));
  border-radius: 14px;
  color: var(--tempo-fg);
  font: inherit;
  line-height: 1.35;
  box-sizing: border-box;
}
.copy-link-menu[hidden] {
  display: none;
}
.copy-link-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 2px 4px;
}
.copy-link-title {
  font-size: 12px;
  font-weight: 700;
}
.copy-link-badge {
  padding: 2px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tempo-fg) 10%, transparent);
  color: var(--tempo-fg);
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.copy-link-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 16%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--tempo-fg) 6%, transparent);
  color: var(--tempo-fg);
  text-align: left;
  cursor: pointer;
}
.copy-link-option:hover:not(:disabled) {
  background: color-mix(in srgb, var(--tempo-fg) 12%, transparent);
  border-color: color-mix(in srgb, var(--tempo-fg) 30%, transparent);
}
.copy-link-option:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.copy-link-option-primary {
  border-color: color-mix(in srgb, var(--tempo-accent) 55%, transparent);
  background: color-mix(in srgb, var(--tempo-accent) 18%, transparent);
}
.copy-link-option-primary:hover:not(:disabled) {
  border-color: var(--tempo-accent);
  background: color-mix(in srgb, var(--tempo-accent) 26%, transparent);
}
.copy-link-option-embed {
  border-color: color-mix(in srgb, var(--tempo-accent) 32%, color-mix(in srgb, var(--tempo-fg) 16%, transparent));
  background: color-mix(in srgb, var(--tempo-accent) 8%, color-mix(in srgb, var(--tempo-fg) 5%, transparent));
}
.copy-link-option-embed:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--tempo-accent) 68%, transparent);
  background: color-mix(in srgb, var(--tempo-accent) 16%, transparent);
}
.copy-link-option-label {
  font-size: 12px;
  font-weight: 600;
}
.copy-link-option-sub {
  font-size: 10.5px;
  opacity: 0.78;
  font-variant-numeric: tabular-nums;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.copy-link-embed-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 7px 8px;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 14%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 5%, transparent);
}
.copy-link-embed-box[hidden] {
  display: none;
}
.copy-link-embed-status {
  margin: 0;
  font-size: 11px;
  line-height: 1.38;
  color: var(--tempo-fg);
  font-variant-numeric: tabular-nums;
}
.copy-link-embed-status[data-state='error'] {
  color: var(--tempo-danger, #ff6b6b);
}
.copy-link-embed-status[data-state='ready'] {
  color: var(--tempo-accent-ink, var(--tempo-accent));
  font-weight: 600;
}
@media (pointer: coarse) {
  .copy-link-option,
  .settings .extras-btn,
  .settings .preset-chip,
  .settings .cue-pad,
  .settings .cue-clear,
  .settings .kb-key,
  .settings .kb-clear,
  .settings .preset-del {
    min-height: 44px;
  }
}
`;
