// 4-Tier Responsive Floating Optical Liquid Glass Player Dock
// Tier 1 (>= 1260px): Dead-centered transport, symmetric wings, full track title, max-width 1380px
// Tier 2 (820-1259px): Sleek 2-row studio console (Now Playing + Transport top, Timeline + Tempo bottom)
// Tier 3 (560-819px): Balanced 3-row card with full-width timeline & centered tempo controls
// Tier 4 (<= 559px): Thumb-friendly mobile deck

export function buildRevampDockCss(lightUi, host) {
  return `
      /* 3. Floating Optical Liquid Glass Player Dock (centered across all 4 responsive sizes) */
      ${host} .playControls.playControls {
        position: fixed !important;
        left: 238px !important;
        right: 14px !important;
        bottom: 0 !important;
        width: auto !important;
        max-width: 1380px !important;
        height: auto !important;
        margin-inline: auto !important;
        border-radius: var(--tempo-r-lg) !important;
        border: 0 !important;
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        overflow: visible !important;
        z-index: 90 !important;
        --button-secondary-background-color: transparent;
        --button-secondary-disabled-background-color: transparent;
        --button-secondary-active-background-color: transparent;
        --button-secondary-loading-background-color: transparent;
      }
      ${host} .playControls.playControls.m-visible { bottom: 12px !important; }
      @media (max-width: 1099px) {
        ${host} .playControls.playControls { left: 12px !important; right: 12px !important; max-width: 1060px !important; }
        ${host} .playControls.playControls.m-visible { bottom: 10px !important; }
      }
      ${host} .playControls__bg.playControls__bg {
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        margin: 0 !important;
        border-radius: var(--tempo-r-lg) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        background: var(--tempo-revamp-glass-bar) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css);
        backdrop-filter: var(--tempo-revamp-filter-bar);
        box-shadow: var(--tempo-revamp-shadow-dock) !important;
        pointer-events: none;
      }
      ${host} :is(.playControls__inner.playControls__inner, .playControls__wrapper.playControls__wrapper) {
        position: relative !important;
        z-index: 1;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        height: auto !important;
        margin: 0 !important;
        padding: 0 !important;
        box-sizing: border-box !important;
        background: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
      }

      /* Tier 1 — Desktop & Wide (>= 1260px): Dead-Centered Transport, Symmetric Outer Wings */
      ${host} .playControls__elements.playControls__elements,
      ${host} .playControls__elements.soundcloud-tempo-footer {
        position: relative !important;
        z-index: 2;
        display: grid !important;
        grid-template-columns: minmax(256px, 1.06fr) minmax(72px, 144px) 30px 40px 30px minmax(72px, 144px) minmax(max-content, 1fr) 30px !important;
        column-gap: 8px !important;
        row-gap: 3px !important;
        align-items: center !important;
        width: 100% !important;
        max-width: none !important;
        height: auto !important;
        min-height: 68px !important;
        padding: 8px 18px !important;
        margin: 0 !important;
        box-sizing: border-box !important;
      }
      ${host} .playControls__elements.playControls__elements > * { margin: 0 !important; order: 0 !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__castControl { display: none !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__soundBadge {
        grid-column: 1 !important;
        grid-row: 1 / 3 !important;
        align-self: center !important;
        justify-self: start !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 340px !important;
        padding-right: 12px !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 2 !important; grid-row: 1 !important; justify-self: end !important; opacity: 0.76; }
      ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 3 !important; grid-row: 1 !important; justify-self: center !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 4 !important; grid-row: 1 !important; justify-self: center !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 5 !important; grid-row: 1 !important; justify-self: center !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 6 !important; grid-row: 1 !important; justify-self: start !important; opacity: 0.76; }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playControls__elements.playControls__elements > :is(.playControls__shuffle, .playControls__repeat):hover { opacity: 1; }
      }
      ${host} .playControls__elements.playControls__elements > .playControls__timeline {
        grid-column: 2 / 7 !important;
        grid-row: 2 !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        height: 16px !important;
        padding-inline: 18px !important;
        box-sizing: border-box !important;
        display: flex !important;
        align-items: center !important;
      }
      ${host} .playControls__timeline .playbackTimeline { width: 100% !important; display: flex !important; align-items: center !important; gap: 8px; }
      ${host} :is(.playbackTimeline__timePassed, .playbackTimeline__duration) {
        width: auto !important;
        min-width: 30px;
        font-size: 11px !important;
        font-weight: 600 !important;
        font-variant-numeric: tabular-nums;
        color: var(--tempo-revamp-muted) !important;
        border: 0 !important;
      }
      ${host} .playbackTimeline__timePassed { text-align: right !important; }
      ${host} .playbackTimeline__duration { text-align: left !important; }
      ${host} .playbackTimeline__progressWrapper { flex: 1 1 auto !important; min-width: 48px !important; margin: 0 !important; }
      ${host} .playbackTimeline__progressBackground {
        height: 3px !important;
        border-radius: 999px !important;
        background: color-mix(in srgb, var(--tempo-revamp-ink) 16%, transparent) !important;
        box-shadow: none !important;
        transition: transform 150ms var(--tempo-ease-out);
      }
      ${host} .playbackTimeline__progressBar { height: 3px !important; border-radius: 999px !important; transition: transform 150ms var(--tempo-ease-out); }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playbackTimeline__progressWrapper:hover :is(.playbackTimeline__progressBackground, .playbackTimeline__progressBar) { transform: scaleY(1.65); }
      }
      ${host} .playbackTimeline__progressHandle {
        width: 11px !important;
        height: 11px !important;
        border-radius: 999px !important;
        margin-top: -3.5px !important;
        box-shadow: 0 1px 4px rgb(0 0 0 / 42%) !important;
      }
      ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control { grid-column: 7 !important; grid-row: 1 / 3 !important; align-self: center !important; justify-self: end !important; padding-left: 16px !important; box-sizing: border-box !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 8 !important; grid-row: 1 / 3 !important; align-self: center !important; justify-self: end !important; }

      /* Tier 2 — Medium Desktop & Tablet Landscape (820px-1259px): Sleek 2-Row Studio Console */
      @media (max-width: 1259px) {
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer {
          grid-template-columns: minmax(180px, 1fr) minmax(0, auto) 28px 30px 40px 30px 28px 32px !important;
          column-gap: 6px !important;
          row-gap: 8px !important;
          min-height: 0 !important;
          padding: 9px 16px 10px !important;
          flex-wrap: nowrap !important;
        }
        ${host} .playControls__elements.playControls__elements > .playControls__soundBadge { grid-column: 1 / 3 !important; grid-row: 1 !important; min-width: 0 !important; max-width: none !important; padding-right: 12px !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 3 !important; grid-row: 1 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 4 !important; grid-row: 1 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 5 !important; grid-row: 1 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 6 !important; grid-row: 1 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 7 !important; grid-row: 1 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 8 !important; grid-row: 1 !important; justify-self: end !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__timeline {
          grid-column: 1 / 2 !important;
          grid-row: 2 !important;
          align-self: stretch !important;
          width: calc(100% + 6px) !important;
          padding: 8px 20px 0 0 !important;
          height: auto !important;
          border-top: 1px solid var(--tempo-revamp-hairline) !important;
        }
        ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control {
          grid-column: 2 / -1 !important;
          grid-row: 2 !important;
          align-self: stretch !important;
          justify-self: end !important;
          width: 100% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: flex-end !important;
          min-width: max-content !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 8px 0 0 12px !important;
          border-top: 1px solid var(--tempo-revamp-hairline) !important;
        }
      }
      /* Tier 3 — Compact Tablet & Narrow Window (<= 819px): Balanced Centered 3-Row Deck */
      @media (max-width: 819px) {
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer {
          grid-template-columns: minmax(0, 1fr) 28px 30px 40px 30px 28px 32px !important;
        }
        ${host} .playControls__elements.playControls__elements > .playControls__soundBadge { grid-column: 1 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 2 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 3 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 4 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 5 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 6 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 7 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__timeline {
          grid-column: 1 / -1 !important;
          grid-row: 2 !important;
          align-self: center !important;
          width: 100% !important;
          padding: 2px 0 8px !important;
          border-top: 0 !important;
          border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        }
        ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control {
          grid-column: 1 / -1 !important;
          grid-row: 3 !important;
          align-self: center !important;
          justify-self: center !important;
          width: auto !important;
          max-width: 100% !important;
          min-width: 0 !important;
          display: flex !important;
          justify-content: center !important;
          padding: 2px 0 0 !important;
          border-top: 0 !important;
        }
      }
      /* Tier 4 — Mobile (<= 559px): Full-Width Thumb-Friendly Stacked Deck */
      @media (max-width: 559px) {
        ${host} .playControls.playControls { left: 8px !important; right: 8px !important; border-radius: var(--tempo-r-md) !important; }
        ${host} .playControls.playControls.m-visible { bottom: 8px !important; }
        ${host} .playControls__bg.playControls__bg { border-radius: var(--tempo-r-md) !important; }
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer { grid-template-columns: repeat(6, minmax(0, 1fr)) !important; row-gap: 7px !important; padding: 9px 12px 10px !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__soundBadge { grid-column: 1 / -1 !important; grid-row: 1 !important; padding-right: 0 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__timeline { grid-column: 1 / -1 !important; grid-row: 2 !important; padding: 0 !important; border-bottom: 0 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 1 !important; grid-row: 3 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 2 !important; grid-row: 3 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 3 !important; grid-row: 3 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 4 !important; grid-row: 3 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 5 !important; grid-row: 3 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 6 !important; grid-row: 3 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control { grid-column: 1 / -1 !important; grid-row: 4 !important; padding: 4px 0 0 !important; }
        ${host} .playbackSoundBadge__actions { margin-left: auto !important; }
      }

      /* 100% transparent footer icon controls + Borderless Apple Music Play + Guaranteed Track Name */
      ${host} .playControls :is(
        .playControls__control, button.playControls__prev, button.playControls__next,
        button.shuffleControl, button.repeatControl, .playControls__shuffle, .playControls__repeat,
        .playControls__volume, .volume, button.volume__button, button.playbackSoundBadge__like,
        button.playbackSoundBadge__follow, .playbackSoundBadge__showQueue,
        .playbackSoundBadge__actions, .playbackSoundBadge__actions button, .playbackSoundBadge__actions a,
        .queue__hide, .queue__clear
      ) {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
      }
      ${host} .playControls :is(
        button.playControls__prev, button.playControls__next, button.shuffleControl,
        button.repeatControl, button.volume__button, button.playbackSoundBadge__like,
        button.playbackSoundBadge__follow, .playbackSoundBadge__showQueue,
        .playbackSoundBadge__actions button
      ) {
        height: 28px !important;
        min-width: 28px !important;
        padding: 0 5px !important;
        border-radius: 999px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        color: var(--tempo-revamp-ink) !important;
        transition: background-color 140ms var(--tempo-ease-out), transform 140ms var(--tempo-ease-out), opacity 140ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playControls :is(
          button.playControls__prev, button.playControls__next, button.shuffleControl,
          button.repeatControl, button.volume__button, button.playbackSoundBadge__like,
          button.playbackSoundBadge__follow, .playbackSoundBadge__showQueue,
          .playbackSoundBadge__actions button
        ):hover { background: var(--tempo-btn-bg-hover) !important; }
      }
      ${host} .playControls :is(
        button.playControls__prev, button.playControls__next, button.shuffleControl,
        button.repeatControl, button.volume__button, button.playbackSoundBadge__like,
        button.playbackSoundBadge__follow, .playbackSoundBadge__showQueue,
        .playbackSoundBadge__actions button
      ):not(:disabled):active { transform: scale(0.96); }
      ${host} .playControls :is(.playControls__shuffle, .playControls__repeat, .playControls__volume) {
        height: 28px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      ${host} .playControls button.playControls__play {
        flex: none !important;
        width: 38px !important;
        min-width: 38px !important;
        max-width: 38px !important;
        height: 38px !important;
        min-height: 38px !important;
        padding: 0 !important;
        border: 0 !important;
        border-radius: 999px !important;
        background: transparent !important;
        background-color: transparent !important;
        color: var(--tempo-play-fg) !important;
        box-shadow: none !important;
        transition: background-color 140ms var(--tempo-ease-out), transform 140ms var(--tempo-ease-out), color 140ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playControls button.playControls__play:hover {
          background: var(--tempo-btn-bg-hover) !important;
          transform: scale(1.06);
        }
      }
      ${host} .playControls button.playControls__play:not(:disabled):active { transform: scale(0.92); }
      ${host} .playbackSoundBadge {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        width: 100% !important;
        min-width: 0 !important;
      }
      ${host} .playbackSoundBadge__avatar {
        flex: none !important;
        width: 42px !important;
        height: 42px !important;
        margin: 0 !important;
        border-radius: var(--tempo-r-sm) !important;
        overflow: hidden;
        outline: 1px solid oklch(1 0 0 / 0.1);
        outline-offset: -1px;
      }
      ${lightUi} .playbackSoundBadge__avatar { outline-color: oklch(0 0 0 / 0.1); }
      ${host} .playbackSoundBadge__avatar :is(.image, .sc-artwork) { width: 42px !important; height: 42px !important; border-radius: var(--tempo-r-sm) !important; }
      ${host} .playbackSoundBadge__titleContextContainer {
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        gap: 1px !important;
        width: auto !important;
        flex: 0 1 auto !important;
        min-width: 48px !important;
        max-width: 224px !important;
        margin: 0 !important;
        overflow: hidden !important;
      }
      @media (max-width: 1259px) {
        ${host} .playbackSoundBadge__titleContextContainer { max-width: 320px !important; }
      }
      ${host} .playbackSoundBadge__title { display: block !important; width: 100% !important; height: auto !important; overflow: hidden !important; }
      ${host} .playbackSoundBadge__titleLink { font-size: 13px !important; font-weight: 600 !important; line-height: 1.25 !important; letter-spacing: -0.01em; color: var(--tempo-revamp-ink) !important; display: block !important; width: 100% !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      ${host} .playbackSoundBadge__lightLink { font-size: 11.5px !important; line-height: 1.25 !important; height: auto !important; color: var(--tempo-revamp-muted) !important; display: block !important; width: 100% !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      ${host} .playbackSoundBadge__actions {
        display: inline-flex !important;
        align-items: center !important;
        gap: 2px;
        flex: none !important;
        opacity: 0.85;
        transition: opacity 140ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playbackSoundBadge:hover .playbackSoundBadge__actions { opacity: 1; }
      }
  `;
}
