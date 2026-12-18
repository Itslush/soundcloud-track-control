export const tempoThemesStyle = `
#settings-panel-themes {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
#settings-panel-themes[hidden] {
  display: none;
}
.theme-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.theme-active-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 13%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 4%, transparent);
}
.theme-active-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.theme-active-eyebrow {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.6;
}
.theme-active-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.theme-active-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--tempo-fg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.theme-active-cat {
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tempo-accent) 16%, transparent);
  color: var(--tempo-accent-ink, var(--tempo-accent));
  flex: none;
}
.theme-accent-row {
  margin: 0 !important;
  gap: 8px;
  flex: none;
}
.theme-toolbar {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.theme-search-wrap {
  display: block;
  width: 100%;
}
.theme-search-input {
  width: 100%;
  box-sizing: border-box;
  min-height: 32px;
  padding: 6px 10px;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 15%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 4%, transparent);
  color: var(--tempo-fg);
  font: 500 12px/1.2 inherit;
}
.theme-search-input::placeholder {
  color: var(--tempo-fg);
  opacity: 0.5;
}
.theme-search-input:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--tempo-fg) 32%, transparent);
}
.theme-cats {
  display: flex;
  gap: 5px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.theme-cats::-webkit-scrollbar {
  display: none;
}
.settings .theme-cat-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 27px;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 13%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 4%, transparent);
  color: var(--tempo-fg);
  white-space: nowrap;
}
.settings .theme-cat-btn small {
  opacity: 0.6;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.settings .theme-cat-btn[aria-pressed='true'] {
  background: color-mix(in srgb, var(--tempo-accent) 18%, transparent);
  border-color: var(--tempo-accent);
  color: var(--tempo-accent-ink, var(--tempo-accent));
}
.custom-theme-studio {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--tempo-accent) 42%, transparent);
  background: color-mix(in srgb, var(--tempo-accent) 7%, transparent);
}
.custom-theme-studio[hidden] {
  display: none;
}
.custom-theme-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.custom-theme-title {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.settings .custom-theme-reset {
  min-height: 24px;
  padding: 2px 9px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 999px;
}
.custom-theme-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(86px,1fr));
  gap: 6px;
}
.swatch-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 4px 7px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 14%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 4%, transparent);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.swatch-field input[type='color'] {
  flex: none;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1.5px solid color-mix(in srgb, var(--tempo-fg) 26%, transparent);
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  overflow: hidden;
}
.swatch-field input[type='color']::-webkit-color-swatch-wrapper {
  padding: 0;
}
.swatch-field input[type='color']::-webkit-color-swatch {
  border: 0;
  border-radius: 999px;
}
.swatch-field:has([aria-expanded='true']), .swatch-field:hover {
  background: color-mix(in srgb, var(--tempo-fg) 9%, transparent);
  border-color: color-mix(in srgb,var(--tempo-fg) 32%, transparent);
}
.settings input[type='color'][aria-expanded='true'] {
  outline: none;
}
#tempo-palette {
  position: fixed;
  inset: auto;
  width: min(250px, calc(100dvw - 16px));
  max-height: calc(100dvh - 16px);
  overflow: auto;
  padding: 12px;
  margin: 0;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 18%, transparent);
  color: var(--tempo-fg);
  --palette-base: color-mix(in srgb, var(--tempo-surface, #202020) 32%, var(--tempo-selection-fg, #141414));
  background: var(--palette-base);
  box-shadow: 0 14px 40px rgb(0 0 0 / 32%), inset 0 1px rgb(255 255 255 / 5%);
  font: inherit;
}
#tempo-palette .palette-heading, #tempo-palette .palette-footer {
  display: flex;
  align-items: center;
  gap: 8px;
}
#tempo-palette .palette-heading {
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 11.5px;
}
#tempo-palette .palette-restore {
  padding: 0;
  font-size: 11px;
  min-height: 18px;
  border: none;
  background: none;
}
#tempo-palette .palette-restore:disabled { opacity: .48; }
#tempo-palette .palette-plane {
  position: relative;
  height: clamp(72px, 17dvh, 132px);
  cursor: crosshair;
  touch-action: none;
  border-radius: 7px;
  background:
    linear-gradient(transparent, black),
    linear-gradient(to right, white, transparent),
    hsl(var(--hue) 100% 50%);
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 10%);
}
#tempo-palette .palette-plane input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
#tempo-palette .palette-plane span {
  position: absolute;
  pointer-events: none;
  top: var(--y);
  left: var(--x);
  transform: translate(-50%, -50%);
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--swatch);
  border: 2px solid white;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 50%), 0 2px 6px rgb(0 0 0 / 38%);
}
#tempo-palette .palette-plane:has(:focus-visible),
#tempo-palette .palette-hue:focus-visible {
  outline: none;
}
#tempo-palette input.palette-hue {
  width: 100%;
  height: 30px;
  margin: 4px 0;
  border: none;
  padding: 0;
  background: none;
}
#tempo-palette .palette-hue::-webkit-slider-runnable-track {
  height: 9px;
  background: linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red);
}
#tempo-palette .palette-hue::-moz-range-track {
  height: 9px;
  background: linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red);
}
#tempo-palette .palette-hue::-webkit-slider-thumb {
  margin-top: -3px;
  width: 15px;
  height: 15px;
  border: 2px solid white;
  background: transparent;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 35%), 0 1px 5px rgb(0 0 0 / 28%);
}
#tempo-palette .palette-footer span {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  background: var(--swatch);
  box-shadow: inset 0 0 0 1px color-mix(in srgb,var(--tempo-fg) 25%,transparent);
}
#tempo-palette .palette-hex {
  flex: 1;
  min-width: 0;
  height: 30px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 16%, transparent);
  background: color-mix(in srgb,var(--tempo-fg) 5%,transparent);
  color: inherit;
  font: 600 12px/1 ui-monospace,monospace;
  padding: 0 9px;
  border-radius: 7px;
}
#tempo-palette .palette-hex:focus { border-color: var(--tempo-fg); }
#tempo-palette .palette-hex[aria-invalid] { border-color: #ef6262; }
#tempo-palette .palette-done {
  height: 30px;
  border-radius: 7px;
  padding: 0 12px;
  background: var(--tempo-fg);
  color: var(--palette-base);
  border: 0;
}
.theme-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}
.theme-gallery legend {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.theme-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 7px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 12%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 3.5%, transparent);
  cursor: pointer;
  user-select: none;
  transition: border-color 140ms ease, transform 120ms ease, background-color 140ms ease, box-shadow 140ms ease;
}
.theme-card[hidden] {
  display: none;
}
.theme-card:hover {
  border-color: color-mix(in srgb, var(--tempo-fg) 28%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 7%, transparent);
}
.theme-card:active {
  transform: scale(0.985);
}
.theme-card input[type='radio'] {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.theme-card-thumb,
.theme-card-foot {
  pointer-events: none;
}
.theme-card:has(input:checked) {
  border-color: var(--tempo-accent);
  background: color-mix(in srgb, var(--tempo-accent) 12%, transparent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--tempo-accent) 42%, transparent);
}
.theme-card:has(input:focus-visible) {
  outline: none;
  border-color: color-mix(in srgb, var(--tempo-fg) 34%, transparent);
}
.theme-card-thumb {
  position: relative;
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr);
  height: 74px;
  border-radius: 8px;
  overflow: hidden;
  background:
    radial-gradient(circle at 86% 14%, color-mix(in srgb, var(--tp-accent2) 22%, transparent) 0%, transparent 56%),
    radial-gradient(circle at 18% 90%, color-mix(in srgb, var(--tp-accent) 16%, transparent) 0%, transparent 54%),
    var(--tp-ground);
  border: 1px solid color-mix(in srgb, var(--tp-ink) 16%, transparent);
}
.theme-card-rail {
  background: var(--tp-surface);
  border-right: 1px solid color-mix(in srgb, var(--tp-ink) 12%, transparent);
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px 5px;
}
.theme-card-rail i {
  display: block;
  height: 3.5px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--tp-muted) 52%, transparent);
}
.theme-card-rail i:first-child {
  width: 100%;
  height: 5px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--tp-accent) 88%, transparent);
}
.theme-card-rail i:nth-child(2) {
  width: 78%;
}
.theme-card-rail i:nth-child(3) {
  width: 60%;
}
.theme-card-stage {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 5px;
  padding: 6px;
  min-width: 0;
}
.theme-card-track {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 6px;
  border-radius: 6px;
  background: var(--tp-surface);
  border: 1px solid color-mix(in srgb, var(--tp-ink) 11%, transparent);
  min-width: 0;
}
.theme-card-art {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--tp-accent) 34%, var(--tp-raised)), color-mix(in srgb, var(--tp-accent2) 26%, var(--tp-raised)));
  border: 1px solid color-mix(in srgb, var(--tp-ink) 14%, transparent);
}
.theme-card-meta {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.theme-card-row {
  display: flex;
  align-items: center;
  gap: 4px;
}
.theme-card-play {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: var(--tp-accent);
}
.theme-card-lines {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 2.5px;
  min-width: 0;
}
.theme-card-lines i {
  display: block;
  border-radius: 99px;
}
.theme-card-lines i:first-child {
  width: 82%;
  height: 3.5px;
  background: var(--tp-ink);
  opacity: 0.9;
}
.theme-card-lines i:last-child {
  width: 54%;
  height: 2.5px;
  background: var(--tp-muted);
  opacity: 0.85;
}
.theme-card-wave {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 10px;
}
.theme-card-wave i {
  flex: 1 1 0;
  border-radius: 1.5px;
  background: color-mix(in srgb, var(--tp-muted) 45%, transparent);
}
.theme-card-wave i.is-on {
  background: var(--tp-accent);
}
.theme-card-wave i:nth-child(1) { height: 45%; }
.theme-card-wave i:nth-child(2) { height: 80%; }
.theme-card-wave i:nth-child(3) { height: 60%; }
.theme-card-wave i:nth-child(4) { height: 100%; }
.theme-card-wave i:nth-child(5) { height: 70%; }
.theme-card-wave i:nth-child(6) { height: 85%; }
.theme-card-wave i:nth-child(7) { height: 50%; }
.theme-card-wave i:nth-child(8) { height: 72%; }
.theme-card-wave i:nth-child(9) { height: 40%; }
.theme-card-dock {
  height: 11px;
  border-radius: 999px;
  background: var(--tp-surface);
  border: 1px solid color-mix(in srgb, var(--tp-ink) 14%, transparent);
  display: flex;
  align-items: center;
  padding: 0 5px;
}
.theme-card-dock i {
  display: block;
  width: 58%;
  height: 2.5px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--tp-accent), var(--tp-accent2));
}
.theme-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 0 2px;
}
.theme-card-name {
  font-size: 12px;
  font-weight: 650;
  color: var(--tempo-fg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.theme-card-swatches {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex: 0 0 auto;
}
.theme-card-swatches i {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 22%, transparent);
}
.theme-card-swatches .sw-g { background: var(--tp-ground); }
.theme-card-swatches .sw-s { background: var(--tp-surface); }
.theme-card-swatches .sw-a { background: var(--tp-accent); }
.theme-empty {
  margin: 8px 0;
  text-align: center;
  font-size: 12px;
  opacity: 0.65;
}
@media (max-width: 440px) {
  .theme-gallery {
    grid-template-columns: 1fr;
  }
}
`;
