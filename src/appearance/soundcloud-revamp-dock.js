// Fluid Floating Optical Liquid Glass Player Dock + Dedicated Ultra-Compact Mini-Player
// Tier 1 (>= 1420px): Mathematically dead-centered transport (0px offset across all Tempo styles), expanding track metadata, max-width 1624px
// Tier 2 (780-1419px): Sleek 2-row studio console (Full expanding Now Playing + Transport top, Timeline + Tempo bottom)
// Tier 3 (561-779px): Compact 3-row studio deck synced with slim left rail
// Tier 4 (<= 560px width OR <= 430px height): Dedicated centered Mini-Player (hides header & page UI, keeps ambient FX)

export function buildRevampDockCss(lightUi, host) {
  return `
      /* 3. Floating Optical Liquid Glass Player Dock (fluidly synced with --tempo-rail-w) */
      ${host} .playControls.playControls {
        position: fixed !important;
        left: calc(var(--tempo-rail-w, 224px) + 14px) !important;
        right: 14px !important;
        bottom: 0 !important;
        width: auto !important;
        max-width: 1624px !important;
        height: auto !important;
        margin-inline: auto !important;
        border-radius: 20px !important;
        border: 0 !important;
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        overflow: visible !important;
        perspective: none !important;
        transform: none !important;
        filter: none !important;
        opacity: 1 !important;
        isolation: auto !important;
        --button-secondary-background-color: transparent;
        --button-secondary-disabled-background-color: transparent;
        --button-secondary-active-background-color: transparent;
        --button-secondary-loading-background-color: transparent;
      }
      ${host} :is(.playControls.playControls, .tempo-preview-surface) {
        -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-bar) !important;
        z-index: 90 !important;
      }
      ${host} .playControls.playControls:not(.m-visible),
      ${host}:is([data-tempo-solid-player="true"], [data-tempo-glass-off]) :is(.playControls.playControls, .tempo-preview-surface) {
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }
      ${host} .playControls.playControls.m-visible {
        visibility: visible !important;
        bottom: 12px !important;
      }
      @media (max-width: 1079px) {
        ${host} .playControls.playControls {
          left: calc(var(--tempo-rail-w, 192px) + 12px) !important;
          right: 12px !important;
        }
        ${host} .playControls.playControls.m-visible { bottom: 10px !important; }
      }
      /* Leave the strongest part of the spectrum below the labels and seek bar. */
      @media (min-height: 431px) and (min-width: 561px) {
        ${host} .playControls.playControls:has(.tempo-player-spectrum) {
          --tempo-spectrum-space: 8px;
        }
      }
      ${host} .playControls .tempo-player-spectrum {
        z-index: 0 !important;
        pointer-events: none !important;
      }
      /* SoundCloud can remove the tint element after the player hydrates. */
      ${host} .playControls:not(:has(.playControls__bg))::before,
      ${host} .playControls__bg.playControls__bg {
        content: "";
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        margin: 0 !important;
        border-radius: 20px !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        overflow: hidden !important;
        background: var(--tempo-revamp-glass-bar) !important;
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
        box-shadow: var(--tempo-revamp-shadow-dock) !important;
        pointer-events: none;
        z-index: 0 !important;
      }
      ${host}:is([data-tempo-solid-player="true"], [data-tempo-glass-off]) .playControls:not(:has(.playControls__bg))::before,
      ${host}:is([data-tempo-solid-player="true"], [data-tempo-glass-off]) .playControls__bg.playControls__bg {
        background: var(--tempo-revamp-surface) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
      }
      ${host} :is(.playControls__inner.playControls__inner, .playControls__wrapper.playControls__wrapper) {
        position: relative !important;
        z-index: 1 !important;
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
      ${host} .playControls.m-visible .playControls__inner.playControls__inner {
        transform: none !important;
        visibility: visible !important;
      }

      /* Tier 1 — Wide Desktop (>= 1420px): Exact 0px Dead-Centered Transport, Symmetric 10px Insets */
      ${host} .playControls__elements.playControls__elements,
      ${host} .playControls__elements.soundcloud-tempo-footer {
        position: relative !important;
        z-index: 2 !important;
        display: grid !important;
        grid-template-columns: 30px minmax(180px, 1fr) minmax(36px, 84px) 30px 40px 30px minmax(36px, 84px) minmax(180px, 1fr) 30px !important;
        column-gap: 8px !important;
        row-gap: 3px !important;
        align-items: center !important;
        width: 100% !important;
        max-width: none !important;
        height: auto !important;
        min-height: 68px !important;
        padding: 10px 12px calc(10px + var(--tempo-spectrum-space, 0px)) !important;
        margin: 0 !important;
        box-sizing: border-box !important;
      }
      ${host} .playControls__elements.playControls__elements > * { margin: 0 !important; order: 0 !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__castControl { display: none !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__soundBadge {
        grid-column: 1 / 3 !important;
        grid-row: 1 / 3 !important;
        align-self: center !important;
        justify-self: stretch !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        min-width: 0 !important;
        max-width: none !important;
        padding: 0 12px 0 0 !important;
        margin: 0 !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 3 !important; grid-row: 1 !important; justify-self: end !important; opacity: 0.76; }
      ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 4 !important; grid-row: 1 !important; justify-self: center !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 5 !important; grid-row: 1 !important; justify-self: center !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 6 !important; grid-row: 1 !important; justify-self: center !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 7 !important; grid-row: 1 !important; justify-self: start !important; opacity: 0.76; }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playControls__elements.playControls__elements > :is(.playControls__shuffle, .playControls__repeat):hover { opacity: 1; }
      }
      ${host} .playControls__elements.playControls__elements > .playControls__timeline {
        grid-column: 3 / 8 !important;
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
      ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control { grid-column: 8 !important; grid-row: 1 / 3 !important; align-self: center !important; justify-self: end !important; padding-left: 0 !important; box-sizing: border-box !important; }
      ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 9 !important; grid-row: 1 / 3 !important; align-self: center !important; justify-self: end !important; }

      /* Tier 2 — Medium Desktop (780px-1419px): Sleek 2-Row Studio Console */
      @media (max-width: 1419px) {
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer {
          grid-template-columns: minmax(180px, 1fr) minmax(0, auto) 28px 30px 40px 30px 28px 32px !important;
          column-gap: 6px !important;
          row-gap: 8px !important;
          min-height: 0 !important;
          padding: 12px 12px calc(12px + var(--tempo-spectrum-space, 0px)) !important;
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
      /* Tier 3 — Compact Window (561px-779px): Clean 3-Row Studio Deck alongside Slim Rail */
      @media (max-width: 779px) {
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer {
          grid-template-columns: 26px 26px 36px 26px 26px minmax(0, 1fr) 28px !important;
          column-gap: 4px !important;
          row-gap: 7px !important;
          padding: 9px 12px calc(9px + var(--tempo-spectrum-space, 0px)) !important;
        }
        ${host} .playControls__elements.playControls__elements > .playControls__soundBadge { grid-column: 1 / -1 !important; grid-row: 1 !important; padding-right: 0 !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 1 !important; grid-row: 2 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 2 !important; grid-row: 2 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 3 !important; grid-row: 2 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 4 !important; grid-row: 2 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 5 !important; grid-row: 2 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__timeline {
          grid-column: 6 !important;
          grid-row: 2 !important;
          align-self: center !important;
          width: 100% !important;
          padding: 0 4px 0 6px !important;
          border-top: 0 !important;
          border-bottom: 0 !important;
        }
        ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 7 !important; grid-row: 2 !important; justify-self: end !important; }
        ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control {
          grid-column: 1 / -1 !important;
          grid-row: 3 !important;
          align-self: center !important;
          justify-self: center !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          display: flex !important;
          justify-content: center !important;
          padding: 6px 0 0 !important;
          border-top: 1px solid var(--tempo-revamp-hairline) !important;
        }
      }
      /* Tier 4 — Dedicated Ultra-Compact Mini-Player (<= 560px width OR <= 430px height) */
      @media (max-width: 560px), (max-height: 430px) {
        ${host} .header.header,
        ${host} #content,
        ${host} .l-container:not(.playControls__wrapper),
        ${host} .webiIframeV2Layout {
          display: none !important;
        }
        ${host} body {
          padding: 0 !important;
          margin: 0 !important;
          overflow: hidden !important;
          height: 100dvh !important;
          min-height: 0 !important;
        }
        ${host} .playControls.playControls,
        ${host} .playControls.playControls.m-visible {
          position: fixed !important;
          top: 12px !important;
          bottom: 12px !important;
          left: 12px !important;
          right: 12px !important;
          margin: auto !important;
          width: calc(100% - 24px) !important;
          max-width: 480px !important;
          height: fit-content !important;
          max-height: calc(100dvh - 24px) !important;
          border-radius: var(--tempo-r-lg) !important;
          z-index: 95 !important;
        }
        ${host} .playControls__bg.playControls__bg { border-radius: var(--tempo-r-lg) !important; }
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer {
          grid-template-columns: minmax(28px, 1fr) 32px 32px 42px 32px 32px minmax(28px, 1fr) !important;
          column-gap: 6px !important;
          row-gap: 10px !important;
          min-height: 0 !important;
          padding: 14px clamp(10px, 50vw - 150px, 16px) !important;
        }
        ${host} .playControls__elements.playControls__elements > .playControls__soundBadge { grid-column: 1 / -1 !important; grid-row: 1 !important; padding-right: 0 !important; }
        ${host} .playbackSoundBadge__avatar { width: 52px !important; height: 52px !important; border-radius: 10px !important; }
        ${host} .playbackSoundBadge__avatar :is(.image, .sc-artwork) { width: 52px !important; height: 52px !important; border-radius: 10px !important; }
        ${host} .playbackSoundBadge__titleLink { font-size: 14.5px !important; }
        ${host} .playbackSoundBadge__lightLink { font-size: 12px !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__timeline {
          grid-column: 1 / -1 !important;
          grid-row: 2 !important;
          width: 100% !important;
          padding: 2px 0 !important;
          border-top: 0 !important;
          border-bottom: 0 !important;
        }
        ${host} .playControls__elements.playControls__elements > .playControls__shuffle { grid-column: 2 !important; grid-row: 3 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__prev { grid-column: 3 !important; grid-row: 3 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__play { grid-column: 4 !important; grid-row: 3 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__next { grid-column: 5 !important; grid-row: 3 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__repeat { grid-column: 6 !important; grid-row: 3 !important; justify-self: center !important; }
        ${host} .playControls__elements.playControls__elements > .playControls__volume { grid-column: 7 !important; grid-row: 3 !important; justify-self: end !important; }
        ${host} .playControls__elements.playControls__elements > #soundcloud-tempo-control {
          grid-column: 1 / -1 !important;
          grid-row: 4 !important;
          width: auto !important;
          min-width: 0 !important;
          max-width: 100% !important;
          justify-self: center !important;
          display: flex !important;
          justify-content: center !important;
          padding: 8px 0 0 !important;
          border-top: 1px solid var(--tempo-revamp-hairline) !important;
        }
      }
      @media (max-height: 290px) {
        ${host} .playControls.playControls,
        ${host} .playControls.playControls.m-visible { top: 6px !important; bottom: 6px !important; left: 8px !important; right: 8px !important; width: calc(100% - 16px) !important; }
        ${host} .playControls__elements.playControls__elements,
        ${host} .playControls__elements.soundcloud-tempo-footer { row-gap: 6px !important; padding: 10px 12px !important; }
        ${host} .playbackSoundBadge__avatar,
        ${host} .playbackSoundBadge__avatar :is(.image, .sc-artwork) { width: 40px !important; height: 40px !important; }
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
        box-sizing: border-box !important;
        color: var(--tempo-revamp-ink) !important;
        transition: transform 140ms var(--tempo-ease-out), opacity 140ms var(--tempo-ease-out);
      }
      ${host} .playControls :is(button.playbackSoundBadge__like, button.playbackSoundBadge__follow, .playbackSoundBadge__showQueue) {
        width: 28px !important;
        min-width: 28px !important;
        height: 28px !important;
        padding: 0 !important;
        box-sizing: border-box !important;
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
        height: 30px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      ${host} .playControls :is(.playControls__volume, .volume, .volume__iconWrapper, button.volume__button) {
        width: 30px !important;
        min-width: 30px !important;
        max-width: 30px !important;
        height: 30px !important;
        padding: 0 !important;
        margin: 0 !important;
        box-sizing: border-box !important;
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
        transition: transform 140ms var(--tempo-ease-out);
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
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        max-width: none !important;
        min-width: 0 !important;
      }
      /* Concentric inner radius (outer dock 20px - 12px inset = 8px exact curvature on all corners) */
      ${host} .playbackSoundBadge__avatar {
        flex: none !important;
        width: 52px !important;
        height: 52px !important;
        margin: 0 !important;
        border-radius: 8px !important;
        overflow: hidden !important;
        outline: none !important;
        background: transparent !important;
        box-shadow: inset 0 0 0 1px oklch(1 0 0 / 0.12);
      }
      ${lightUi} .playbackSoundBadge__avatar { box-shadow: inset 0 0 0 1px oklch(0 0 0 / 0.1); }
      ${host} .playbackSoundBadge__avatar :is(.image, .image__full, .sc-artwork, img) {
        display: block !important;
        width: 52px !important;
        height: 52px !important;
        border-radius: 8px !important;
        overflow: hidden !important;
      }
      ${host} .playbackSoundBadge__titleContextContainer,
      ${host} .soundcloud-tempo-footer .playbackSoundBadge__titleContextContainer {
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        gap: 1px !important;
        flex: 0 1 auto !important;
        container-type: normal !important;
        width: auto !important;
        min-width: 0 !important;
        max-width: 100% !important;
        margin: 0 !important;
        overflow: hidden !important;
      }
      ${host} .playbackSoundBadge__title { display: block !important; width: 100% !important; max-width: none !important; height: auto !important; overflow: hidden !important; }
      ${host} .playbackSoundBadge__titleLink { font-size: 13px !important; font-weight: 600 !important; line-height: 1.25 !important; letter-spacing: -0.01em; color: var(--tempo-revamp-ink) !important; display: block !important; width: 100% !important; max-width: none !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      ${host} .playbackSoundBadge__titleLink > span { display: inline !important; max-width: none !important; }
      ${host} .playbackSoundBadge__lightLink { font-size: 11.5px !important; line-height: 1.25 !important; height: auto !important; color: var(--tempo-revamp-muted) !important; display: block !important; width: 100% !important; max-width: none !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      ${host} .playbackSoundBadge__actions {
        display: inline-flex !important;
        align-items: center !important;
        gap: 2px;
        flex: 0 0 auto !important;
        margin-left: 4px !important;
        opacity: 0.85;
        transition: opacity 140ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playbackSoundBadge:hover .playbackSoundBadge__actions { opacity: 1; }
      }
      @media (max-width: 779px), (max-height: 430px) {
        ${host} .playbackSoundBadge__actions { margin-left: auto !important; }
      }
  `;
}
