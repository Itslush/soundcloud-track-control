export function syncTempoRange(input) {
  const minimum = Number(input.min) || 0;
  const span = Number(input.max) - minimum;
  const value = span > 0 ? (input.valueAsNumber - minimum) / span : 0;
  const fill = `${Math.max(0, Math.min(1, value || 0)) * 100}%`;
  if (input.style.getPropertyValue('--range-fill') !== fill)
    input.style.setProperty('--range-fill', fill);
}

export const tempoRangeStyle = `
  input[type='range'] {
    --range-thumb-opacity: 1;
    --range-rail-bg: color-mix(in srgb, var(--tempo-fg, #f4f4f4) 16%, transparent);
    --range-fill-grad: linear-gradient(
      90deg,
      color-mix(in srgb, var(--tempo-accent, #ff5500) 76%, var(--tempo-fg, #fff) 14%),
      var(--tempo-accent, #ff5500)
    );
    appearance: none;
    -webkit-appearance: none;
    display: block;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    height: 32px;
    margin: 0;
    padding: 0;
    border: 0;
    background:
      linear-gradient(
        to right,
        var(--tempo-accent, #ff5500) 0%,
        var(--tempo-accent, #ff5500) var(--range-fill, 0%),
        transparent var(--range-fill, 0%)
      ) center / calc(100% - 12px) 2.5px no-repeat,
      linear-gradient(var(--range-rail-bg), var(--range-rail-bg))
      center / calc(100% - 12px) 2.5px no-repeat;
    cursor: pointer;
    touch-action: none;
  }
  input[type='range']::-webkit-slider-runnable-track {
    height: 2px;
    border-radius: 999px;
    background: transparent;
  }
  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    -webkit-appearance: none;
    box-sizing: border-box;
    width: 12px;
    height: 12px;
    margin-top: -5px;
    border: 2px solid var(--tempo-accent, #ff5500);
    border-radius: 999px;
    background: radial-gradient(
      circle at 35% 30%,
      #ffffff 0%,
      color-mix(in srgb, #ffffff 82%, var(--tempo-surface, #202020)) 100%
    );
    box-shadow:
      0 2px 7px rgb(0 0 0 / 38%),
      inset 0 1px 1px rgb(255 255 255 / 90%),
      0 0 0 0 color-mix(in srgb, var(--tempo-accent, #ff5500) 32%, transparent);
    opacity: var(--range-thumb-opacity);
    transition:
      opacity 120ms ease-out,
      transform 120ms cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 140ms ease-out;
  }
  input[type='range']:not(:disabled):hover::-webkit-slider-thumb {
    transform: scale(1.08);
    box-shadow:
      0 2px 8px rgb(0 0 0 / 42%),
      inset 0 1px 1px rgb(255 255 255 / 92%),
      0 0 0 3px color-mix(in srgb, var(--tempo-accent, #ff5500) 24%, transparent);
  }
  input[type='range']:not(:disabled):active::-webkit-slider-thumb {
    transform: scale(1.18);
    box-shadow:
      0 2px 10px rgb(0 0 0 / 46%),
      inset 0 1px 1px rgb(255 255 255 / 95%),
      0 0 0 5px color-mix(in srgb, var(--tempo-accent, #ff5500) 32%, transparent);
  }
  input[type='range']::-moz-range-track {
    height: 2px;
    border-radius: 999px;
    background: transparent;
  }
  input[type='range']::-moz-range-progress {
    height: 2px;
    border-radius: 999px;
    background: transparent;
  }
  input[type='range']::-moz-range-thumb {
    box-sizing: border-box;
    width: 12px;
    height: 12px;
    border: 2px solid var(--tempo-accent, #ff5500);
    border-radius: 999px;
    background: radial-gradient(
      circle at 35% 30%,
      #ffffff 0%,
      color-mix(in srgb, #ffffff 82%, var(--tempo-surface, #202020)) 100%
    );
    box-shadow:
      0 2px 7px rgb(0 0 0 / 38%),
      inset 0 1px 1px rgb(255 255 255 / 90%);
    opacity: var(--range-thumb-opacity);
    transition:
      opacity 120ms ease-out,
      transform 120ms cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 140ms ease-out;
  }
  input[type='range']:not(:disabled):active::-moz-range-thumb {
    transform: scale(1.18);
  }
  input[type='range']:disabled {
    opacity: .42;
    cursor: default;
  }
  @media (hover: hover) and (pointer: fine) {
    input[type='range']:not(:hover):not(:focus-visible):not(:active) {
      --range-thumb-opacity: 0;
    }
  }
  @media (any-pointer: coarse), (forced-colors: active) {
    input[type='range'] {
      --range-thumb-opacity: 1 !important;
    }
  }
  @media (forced-colors: active) {
    input[type='range'] {
      forced-color-adjust: none;
      --tempo-accent: Highlight;
      --tempo-track: GrayText;
      --tempo-surface: Canvas;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    input[type='range']::-webkit-slider-thumb { transition: none; }
    input[type='range']::-moz-range-thumb { transition: none; }
  }
`;
