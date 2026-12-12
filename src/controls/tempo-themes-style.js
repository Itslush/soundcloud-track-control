export const tempoThemesStyle = `
#settings-panel-themes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
#settings-panel-themes[hidden] {
  display: none;
}
.theme-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.theme-cats {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.settings .theme-cat-btn {
  min-height: 28px;
  padding: 3px 9px;
  font-size: 11.5px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 14%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 5%, transparent);
  color: var(--tempo-fg);
}
.settings .theme-cat-btn small {
  opacity: 0.65;
  margin-left: 2px;
  font-weight: 600;
}
.settings .theme-cat-btn[aria-pressed='true'] {
  background: color-mix(in srgb, var(--tempo-accent) 18%, transparent);
  border-color: var(--tempo-accent);
  color: var(--tempo-accent-ink, var(--tempo-accent));
}
.theme-accent-row {
  margin-bottom: 0;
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
  outline: 1.5px solid var(--tempo-fg);
  outline-offset: 2px;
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
  outline: 1px solid var(--tempo-fg);
  outline-offset: 3px;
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
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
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
  gap: 5px;
  padding: 5px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 12%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 4%, transparent);
  cursor: pointer;
  user-select: none;
  transition: border-color 140ms ease, transform 120ms ease, background-color 140ms ease;
}
.theme-card[hidden] {
  display: none;
}
.theme-card:hover {
  border-color: color-mix(in srgb, var(--tempo-fg) 28%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 8%, transparent);
}
.theme-card:active {
  transform: scale(0.97);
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
  background: color-mix(in srgb, var(--tempo-accent) 14%, transparent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--tempo-accent) 42%, transparent);
}
.theme-card:has(input:focus-visible) {
  outline: 2px solid var(--tempo-accent);
  outline-offset: 1px;
}
.theme-card-thumb {
  position: relative;
  display: grid;
  grid-template-columns: 18px 1fr;
  height: 38px;
  border-radius: 6px;
  overflow: hidden;
  background:
    radial-gradient(circle at 86% 18%, color-mix(in srgb, var(--tp-accent2) 34%, transparent) 0%, transparent 62%),
    radial-gradient(circle at 22% 88%, color-mix(in srgb, var(--tp-accent) 26%, transparent) 0%, transparent 58%),
    var(--tp-ground);
  border: 1px solid color-mix(in srgb, var(--tp-ink) 16%, transparent);
}
.theme-card-rail {
  background: var(--tp-surface);
  border-right: 1px solid color-mix(in srgb, var(--tp-ink) 12%, transparent);
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 4px 3px;
}
.theme-card-rail::before {
  content: '';
  height: 3px;
  width: 10px;
  border-radius: 99px;
  background: var(--tp-accent);
}
.theme-card-rail::after {
  content: '';
  height: 2.5px;
  width: 8px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--tp-muted) 65%, transparent);
}
.theme-card-body {
  position: relative;
  padding: 4px 5px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.theme-card-dots {
  display: flex;
  gap: 3px;
}
.theme-card-dots i {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--tp-raised);
  box-shadow: -1px -0.5px 0 0.5px var(--tp-accent);
}
.theme-card-dots i:nth-child(2) {
  box-shadow: -1px -0.5px 0 0.5px var(--tp-accent2);
}
.theme-card-dock {
  height: 6px;
  border-radius: 3px;
  background: var(--tp-surface);
  border: 1px solid color-mix(in srgb, var(--tp-ink) 14%, transparent);
  position: relative;
}
.theme-card-dock::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 50%;
  transform: translateY(-50%);
  width: 48%;
  height: 2px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--tp-accent), var(--tp-accent2));
}
.theme-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 0 2px;
}
.theme-card-name {
  font-size: 11px;
  font-weight: 650;
  color: var(--tempo-fg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.theme-card-swatches {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
}
.theme-card-swatches i {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--tp-ground) 75%, transparent);
}
.theme-card-swatches .sw-1 {
  background: var(--tp-accent);
}
.theme-card-swatches .sw-2 {
  background: var(--tp-accent2);
  margin-left: -2px;
}
@media (max-width: 520px) {
  .theme-gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
`;
