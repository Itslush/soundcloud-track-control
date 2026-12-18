export const tempoLiquidGlassStyle = `
  :host, .tempo-editor {
    --tempo-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --tempo-glass-bg: color-mix(in srgb, var(--tempo-surface, #202020) 88%, transparent);
    --tempo-prism-bg: color-mix(in srgb, var(--tempo-surface, #202020) 74%, transparent);
    --tempo-glass-border: color-mix(in srgb, var(--tempo-fg, #f4f4f4) 14%, transparent);
    --tempo-glass-rim: color-mix(in srgb, #ffffff 14%, transparent);
    --tempo-glass-lip-top: color-mix(in srgb, #ffffff 16%, transparent);
    --tempo-glass-lip-bottom: color-mix(in srgb, #ffffff 6%, transparent);
    --tempo-glass-shadow:
      inset 0 1px 0 var(--tempo-glass-lip-top),
      0 20px 48px rgb(0 0 0 / 48%),
      0 4px 12px rgb(0 0 0 / 24%);
    --tempo-capsule-border: color-mix(in srgb, var(--tempo-fg, #f4f4f4) 14%, transparent);
    scrollbar-width: thin;
    scrollbar-color: var(--tempo-track) transparent;
  }

  /* 4-way optical glass surfaces (scaled live by --tempo-glass-i: 0..2) */
  .settings,
  .tempo-editor:not(.tempo-editor-inline),
  .tempo-choice-list,
  .copy-link-menu {
    background: var(--tempo-glass-bg);
    -webkit-backdrop-filter: blur(calc(8px * var(--tempo-glass-i, 1))) saturate(calc(100% + 45% * var(--tempo-glass-i, 1)));
    backdrop-filter: blur(calc(8px * var(--tempo-glass-i, 1))) saturate(calc(100% + 45% * var(--tempo-glass-i, 1)));
    border-color: var(--tempo-glass-border);
    box-shadow: var(--tempo-glass-shadow);
    overscroll-behavior: contain;
  }
  :host([data-tempo-optics='svg']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, .copy-link-menu) {
    backdrop-filter: url(#tempo-shadow-crystal-panel) blur(calc(6px * var(--tempo-glass-i, 1))) saturate(calc(100% + 45% * var(--tempo-glass-i, 1)));
  }

  /* Prism Warp: crisp charles-liquid-glass RGB chromatic dispersion rim + clear optical interior */
  :host([data-tempo-glass='prism']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, #tempo-fader[popover], .copy-link-menu) {
    background: color-mix(in srgb, var(--tempo-surface, #202020) 68%, transparent);
    -webkit-backdrop-filter: blur(calc(1.5px * var(--tempo-glass-i, 1))) saturate(calc(100% + 45% * var(--tempo-glass-i, 1))) contrast(1.04);
    backdrop-filter: blur(calc(1.5px * var(--tempo-glass-i, 1))) saturate(calc(100% + 45% * var(--tempo-glass-i, 1))) contrast(1.04);
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #ffffff 42%, transparent),
      inset 0 0 0 1px color-mix(in srgb, #ffffff 14%, transparent),
      0 22px 54px rgb(0 0 0 / 48%);
  }
  :host([data-tempo-optics='svg'][data-tempo-glass='prism']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, #tempo-fader[popover], .copy-link-menu) {
    backdrop-filter: blur(calc(0.6px * var(--tempo-glass-i, 1))) url(#tempo-shadow-prism-panel) saturate(calc(100% + 35% * var(--tempo-glass-i, 1)));
  }

  /* Deep Dome: heavy sculpted frosted core + deep curved lens bend at rim */
  :host([data-tempo-glass='dome']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, #tempo-fader[popover], .copy-link-menu) {
    background: color-mix(in srgb, var(--tempo-surface, #202020) 84%, transparent);
    -webkit-backdrop-filter: blur(calc(22px * var(--tempo-glass-i, 1))) saturate(calc(100% + 60% * var(--tempo-glass-i, 1)));
    backdrop-filter: blur(calc(22px * var(--tempo-glass-i, 1))) saturate(calc(100% + 60% * var(--tempo-glass-i, 1)));
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #ffffff 20%, transparent),
      inset 0 -1px 0 color-mix(in srgb, #ffffff 8%, transparent),
      0 26px 56px rgb(0 0 0 / 50%);
  }
  :host([data-tempo-optics='svg'][data-tempo-glass='dome']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, #tempo-fader[popover], .copy-link-menu) {
    backdrop-filter: url(#tempo-shadow-dome-panel) blur(calc(6px * var(--tempo-glass-i, 1))) saturate(calc(100% + 60% * var(--tempo-glass-i, 1)));
  }

  /* Frost Veil: measured charles-liquid-glass frost.css satin veil (0 edge warp) */
  :host([data-tempo-glass='frost']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, #tempo-fader[popover], .copy-link-menu) {
    background: color-mix(in srgb, var(--tempo-surface, #202020) 82%, transparent);
    -webkit-backdrop-filter: blur(calc(16px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
    backdrop-filter: blur(calc(16px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
    box-shadow: var(--tempo-glass-shadow);
  }
  :host([data-tempo-optics='svg'][data-tempo-glass='frost']) :is(.settings, .tempo-editor:not(.tempo-editor-inline), .tempo-choice-list, #tempo-fader[popover], .copy-link-menu) {
    backdrop-filter: blur(calc(16px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
  }

  /* Floating vertical tempo fader popover (inherits active glass; Prism Warp when Crystal default) */
  #tempo-fader[popover] {
    background: var(--tempo-prism-bg);
    -webkit-backdrop-filter: blur(calc(8px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
    backdrop-filter: blur(calc(8px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
    border-color: var(--tempo-glass-border);
    box-shadow: var(--tempo-glass-shadow);
    overscroll-behavior: contain;
    border-radius: 14px;
    padding: 10px;
  }
  :host([data-tempo-optics='svg']:not([data-tempo-glass='dome']):not([data-tempo-glass='frost'])) #tempo-fader[popover] {
    backdrop-filter: url(#tempo-shadow-prism-panel) blur(calc(4px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
  }

  .settings {
    border-radius: 14px;
    padding: 12px;
  }

  .tempo-editor:not(.tempo-editor-inline) {
    border-radius: 14px;
    padding: 14px;
  }

  .tempo-choice-list {
    border-radius: 10px;
    padding: 4px;
    transform-origin: top left;
    transition: opacity 150ms var(--tempo-ease-out), transform 150ms var(--tempo-ease-out);
  }
  .tempo-choice-list[data-side='top'] {
    transform-origin: bottom left;
  }

  /* Tactile button & trigger feedback */
  :is(:host, .tempo-editor) button {
    -webkit-tap-highlight-color: transparent;
    transition:
      border-color 140ms var(--tempo-ease-out),
      transform 110ms var(--tempo-ease-out);
  }
  :is(:host, .tempo-editor) button:not(:disabled):active {
    transform: scale(0.97);
  }

  /* Replace default browser checkboxes with Apple/Radix style toggle switches */
  :is(.settings, .tempo-editor) input[type='checkbox'] {
    appearance: none;
    -webkit-appearance: none;
    position: relative;
    flex: none;
    width: 34px;
    height: 20px;
    margin: 0;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--tempo-fg) 26%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--tempo-fg) 18%, transparent);
    cursor: pointer;
    vertical-align: middle;
    transition:
      background-color 160ms var(--tempo-ease-out),
      border-color 160ms var(--tempo-ease-out);
  }
  :is(.settings, .tempo-editor) input[type='checkbox']::before {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 1px 2px rgb(0 0 0 / 32%);
    transition: transform 180ms var(--tempo-ease-out);
  }
  :is(.settings, .tempo-editor) input[type='checkbox']:checked {
    background: var(--tempo-accent);
    border-color: var(--tempo-accent);
  }
  :is(.settings, .tempo-editor) input[type='checkbox']:checked::before {
    transform: translateX(14px);
  }
  :is(.settings, .tempo-editor) input[type='checkbox']:disabled {
    opacity: 0.45;
    cursor: default;
  }

  /* Compact switch inside 44px-max saved track rows */
  .saved-row input[type='checkbox'] {
    width: 28px;
    height: 16px;
  }
  .saved-row input[type='checkbox']::before {
    top: 1px;
    left: 1px;
    width: 12px;
    height: 12px;
  }
  .saved-row input[type='checkbox']:checked::before {
    transform: translateX(12px);
  }

  /* Segmented capsule buttons replacing native radio circles in Appearance */
  .settings .appearance-options {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    padding: 0;
    margin: 6px 0 8px;
    border-radius: 0;
    background: transparent;
    border: 0;
  }
  .settings .appearance-options legend {
    margin-bottom: 6px;
    padding: 0;
    font-weight: 500;
  }
  .settings .appearance-options label {
    position: relative;
    justify-content: center;
    min-height: 30px;
    padding: 4px 6px;
    border-radius: 9px;
    border: 1px solid color-mix(in srgb, var(--tempo-fg) 10%, transparent);
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--tempo-fg) 8%, transparent) 0%,
      color-mix(in srgb, var(--tempo-fg) 3%, transparent) 100%
    );
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #ffffff 10%, transparent),
      0 1px 2px rgb(0 0 0 / 22%);
    font-weight: 500;
    text-align: center;
    cursor: pointer;
    user-select: none;
    transition:
      background 150ms var(--tempo-ease-out),
      border-color 150ms var(--tempo-ease-out),
      color 150ms var(--tempo-ease-out),
      box-shadow 150ms var(--tempo-ease-out),
      transform 110ms var(--tempo-ease-out);
  }
  .settings .appearance-options label:active {
    transform: translateY(1px) scale(0.98);
    box-shadow: inset 0 1px 3px rgb(0 0 0 / 42%);
  }
  .settings .appearance-options input[type='radio'] {
    appearance: none;
    -webkit-appearance: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    border: 0;
    opacity: 0;
    cursor: pointer;
  }
  .settings .appearance-options label:has(input:checked) {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--tempo-fg) 18%, var(--tempo-surface)) 0%,
      color-mix(in srgb, var(--tempo-fg) 8%, var(--tempo-surface)) 100%
    );
    border-color: color-mix(in srgb, var(--tempo-accent-ink, var(--tempo-accent)) 52%, transparent);
    color: var(--tempo-fg);
    font-weight: 600;
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #ffffff 28%, transparent),
      inset 0 -1px 1px rgb(0 0 0 / 34%),
      0 4px 12px rgb(0 0 0 / 32%),
      0 1px 2px rgb(0 0 0 / 24%);
  }
  .settings .appearance-options label:has(input:focus-visible) {
    outline: none;
    border-color: color-mix(in srgb, var(--tempo-fg) 32%, transparent);
  }

  /* Custom search field & disclosure chrome */
  .saved-search-box {
    position: relative;
    display: flex;
    align-items: center;
  }
  .saved-search-icon {
    position: absolute;
    left: 10px;
    width: 14px;
    height: 14px;
    opacity: 0.65;
    pointer-events: none;
  }
  .settings input[type='search'] {
    padding: 7px 28px 7px 30px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--tempo-fg) 5%, transparent);
  }
  .settings input[type='search']::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
  }
  .saved-search-clear {
    position: absolute;
    right: 4px;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    min-height: 24px !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 5px;
    background: transparent !important;
    opacity: 0.72;
  }
  .saved-search-clear:hover {
    opacity: 1;
    background: color-mix(in srgb, var(--tempo-fg) 10%, transparent) !important;
  }

  :is(.settings, .tempo-editor) summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    list-style: none;
    border-radius: 6px;
    user-select: none;
  }
  :is(.settings, .tempo-editor) summary::-webkit-details-marker {
    display: none;
  }
  .settings .deck-disclosure summary::before {
    display: none;
  }
  :is(.settings, .tempo-editor) summary .summary-chevron,
  .tempo-editor details > summary::after,
  .settings details > summary::after {
    flex: none;
    transition: transform 160ms var(--tempo-ease-out);
  }
  .settings details:not(.deck-disclosure) > summary:not(:has(svg))::after,
  .tempo-editor details > summary:not(:has(svg))::after {
    content: '';
    width: 6px;
    height: 6px;
    margin-right: 4px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    transform: rotate(-45deg);
  }
  .settings details[open]:not(.deck-disclosure) > summary:not(:has(svg))::after,
  .tempo-editor details[open] > summary:not(:has(svg))::after {
    transform: rotate(45deg);
  }
  .settings .deck-disclosure[open] summary svg {
    transform: rotate(180deg);
  }

  @media (max-width: 380px) {
    .settings .appearance-options {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  /* Coarse touch targets */
  @media (pointer: coarse) {
    :is(.settings, .tempo-editor) input[type='checkbox'] {
      width: 44px;
      height: 26px;
    }
    :is(.settings, .tempo-editor) input[type='checkbox']::before {
      width: 20px;
      height: 20px;
    }
    :is(.settings, .tempo-editor) input[type='checkbox']:checked::before {
      transform: translateX(18px);
    }
    .saved-row input[type='checkbox'] {
      width: 34px;
      height: 20px;
    }
    .saved-row input[type='checkbox']::before {
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
    }
    .saved-row input[type='checkbox']:checked::before {
      transform: translateX(14px);
    }
    .settings .appearance-options label {
      min-height: 44px;
    }
  }

  @media (hover: none) {
    :is(:host, .tempo-editor) button:hover {
      background: transparent;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    #tempo-fader[popover],
    .settings,
    .tempo-editor:not(.tempo-editor-inline),
    .tempo-choice-list,
    .copy-link-menu {
      background: var(--tempo-surface);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :is(:host, .tempo-editor) button,
    :is(.settings, .tempo-editor) input[type='checkbox'],
    :is(.settings, .tempo-editor) input[type='checkbox']::before,
    .settings .appearance-options label,
    .field,
    .steppers,
    .quick-key,
    .quick-key .tempo-number-arrows,
    .tempo-choice-list {
      transition: none;
    }
    :is(:host, .tempo-editor) button:not(:disabled):active {
      transform: none;
    }
  }

  @media (forced-colors: active) {
    #tempo-fader[popover],
    .settings,
    .tempo-editor:not(.tempo-editor-inline),
    .tempo-choice-list,
    .copy-link-menu {
      background: Canvas;
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
      box-shadow: none;
      border-color: ButtonText;
    }
    :is(.settings, .tempo-editor) input[type='checkbox'] {
      background: Canvas;
      border: 2px solid ButtonText;
    }
    :is(.settings, .tempo-editor) input[type='checkbox']::before {
      background: ButtonText;
    }
    :is(.settings, .tempo-editor) input[type='checkbox']:checked {
      background: Highlight;
      border-color: Highlight;
    }
    :is(.settings, .tempo-editor) input[type='checkbox']:checked::before {
      background: HighlightText;
    }
    .settings .appearance-options label:has(input:checked) {
      background: Highlight;
      color: HighlightText;
    }
  }
`;
