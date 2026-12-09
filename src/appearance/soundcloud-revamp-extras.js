// Extra revamp polish modules:
// 1) Glassy themed artwork (opt-in toggle)
// 2) Uniform Home shelf container sizing & vertically centered headings
// 3) Viewport-centered liquid-glass Notifications & Messages popovers
// 4) Fixed & redesigned /messages two-pane glass messenger (zero right-edge clipping / zero double-box composer)
// 5) Floating in-place glass lightbox redesign for New Tracks ("Latest from people you follow") preview

export function buildRevampExtrasCss(ui, lightUi, host) {
  return `
      /* 19. GLASSY THEMED ARTWORK (opt-in toggle: data-tempo-artwork-glass="true") */
      ${host}[data-tempo-artwork-glass="true"] :is(
        .playableTile__artwork,
        .audibleTile__artwork,
        .systemPlaylistTile__artwork,
        .sound__artwork,
        .fullHero__artwork,
        .playbackSoundBadge__avatar,
        .trackItem__image,
        .compactTrackListItem__image,
        .soundBadge__artwork,
        .playlistBadge__artwork,
        .queueItemView__artwork
      ) {
        position: relative !important;
        border-radius: var(--tempo-r-md) !important;
        overflow: hidden !important;
        box-shadow:
          0 0 0 1px color-mix(in srgb, var(--tempo-revamp-accent) 28%, var(--tempo-revamp-hairline-strong)),
          0 10px 26px color-mix(in srgb, var(--tempo-revamp-accent) 14%, rgb(0 0 0 / 34%)) !important;
      }
      ${host}[data-tempo-artwork-glass="true"] :is(.playbackSoundBadge__avatar, .trackItem__image, .compactTrackListItem__image, .queueItemView__artwork) {
        border-radius: 8px !important;
        overflow: hidden !important;
        box-shadow: none !important;
      }
      ${host}[data-tempo-artwork-glass="true"] :is(
        .playableTile__artwork,
        .audibleTile__artwork,
        .systemPlaylistTile__artwork,
        .sound__artwork,
        .fullHero__artwork,
        .playbackSoundBadge__avatar
      )::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 2;
        background:
          linear-gradient(
            138deg,
            color-mix(in srgb, var(--tempo-revamp-accent) 18%, rgb(255 255 255 / 22%)) 0%,
            transparent 42%,
            color-mix(in srgb, var(--tempo-theme-accent2, var(--tempo-revamp-accent)) 18%, transparent) 100%
          );
        box-shadow:
          inset 0 0 0 1px color-mix(in srgb, var(--tempo-revamp-accent) 44%, rgb(255 255 255 / 26%)),
          inset 0 1px 0 rgb(255 255 255 / 42%);
        mix-blend-mode: screen;
        opacity: 0.78;
      }
      ${lightUi}[data-tempo-artwork-glass="true"] :is(
        .playableTile__artwork,
        .audibleTile__artwork,
        .systemPlaylistTile__artwork,
        .sound__artwork,
        .fullHero__artwork,
        .playbackSoundBadge__avatar
      )::after {
        mix-blend-mode: soft-light;
        opacity: 0.65;
        box-shadow:
          inset 0 1px 0 rgb(255 255 255 / 78%),
          inset 0 -1px 0 color-mix(in srgb, var(--tempo-revamp-accent) 24%, transparent);
      }

      /* 20. CONSISTENT HOME SHELF CONTAINERS & MATHEMATICALLY CENTERED HEADER BAND */
      ${host} .modular-home-mixed-selection,
      ${host} .modular-home-mixed-selection .lazyLoadingList__list {
        gap: 20px !important;
      }
      ${host} .mixedModularHome__item :is(.mixedSelectionModule, .selectionModule, .velvetCakeModule, .collectionSection, .playHistory, .homeSduiEmbed),
      ${host} .mixedModularHome__item:first-child :is(.mixedSelectionModule, .selectionModule, .velvetCakeModule, .collectionSection, .playHistory, .homeSduiEmbed) {
        width: 100% !important;
        min-width: 0 !important;
        padding: 22px 14px 18px !important;
        margin: 0 !important;
        border-radius: var(--tempo-r-lg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        background: var(--tempo-card-bg) !important;
        box-sizing: border-box !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) .mixedModularHome__item :is(.mixedSelectionModule, .selectionModule, .velvetCakeModule, .collectionSection, .playHistory, .homeSduiEmbed),
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) .mixedModularHome__item:first-child :is(.mixedSelectionModule, .selectionModule, .velvetCakeModule, .collectionSection, .playHistory, .homeSduiEmbed) {
        padding: 22px 14px 18px !important;
        margin: 0 !important;
        background: linear-gradient(180deg, color-mix(in srgb, var(--tempo-revamp-surface) 58%, transparent), color-mix(in srgb, var(--tempo-revamp-surface) 46%, transparent)) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim), 0 8px 22px rgb(0 0 0 / 24%) !important;
      }
      ${lightUi}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) .mixedModularHome__item :is(.mixedSelectionModule, .selectionModule, .velvetCakeModule, .collectionSection, .playHistory, .homeSduiEmbed) {
        background: linear-gradient(180deg, rgb(255 255 255 / 78%), rgb(255 255 255 / 64%)) !important;
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 92%), 0 6px 20px rgb(15 23 42 / 7%) !important;
      }
      /* Symmetric 22px above heading, 22px below heading (14px margin + 8px tile padding), 22px left aligned with artwork */
      ${host} :is(.mixedSelectionModule, .selectionModule) > :is(.mixedSelectionModule__titleText, .selectionModule__titleText, h2) {
        margin: 0 0 14px 0 !important;
        padding: 0 8px !important;
        font-size: 1.1875rem !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
        line-height: 1.2 !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} .mixedModularHome__item :is(.mixedSelectionModule__title, .selectionModule__title, .mixedSelectionModule__header, .selectionModule__header, .collectionSection__top, .playHistory__top) {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        min-height: 0 !important;
        margin: 0 0 14px 0 !important;
        padding: 0 8px !important;
        border: 0 !important;
      }
      ${host} .mixedModularHome__item :is(.mixedSelectionModule__title, .selectionModule__title, .mixedSelectionModule__header, .selectionModule__header, .collectionSection__top, .playHistory__top) :is(.mixedSelectionModule__titleText, .selectionModule__titleText, .collectionSection__heading, h2) {
        margin: 0 !important;
        padding: 0 !important;
        font-size: 1.1875rem !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
        line-height: 1.2 !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} .mixedModularHome__item :is(.mixedSelectionModule__description, .selectionModule__description):empty {
        display: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      ${host} .mixedModularHome__item :is(.mixedSelectionModule__content, .selectionModule__content, .tileGallery, .tileGallery__slider, .tileGallery__sliderPeekContainer, .tileGallery__sliderPanel) {
        margin-top: 0 !important;
        padding-top: 0 !important;
      }

      /* 21. CENTERED VIEWPORT POPOVERS FOR MESSAGES & NOTIFICATIONS */
      @keyframes tempo-popover-center-in {
        from { opacity: 0; transform: translate(-50%, calc(-50% + 10px)) scale(0.97); }
        to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
      }
      ${host} .dropdownMenu:has(.dropdownContent__container),
      ${host} .dropdownMenu:has(.notifications, .conversations, .notificationBadge, .conversationBadge) {
        position: fixed !important;
        top: 50% !important;
        left: 50% !important;
        right: auto !important;
        bottom: auto !important;
        transform: translate(-50%, -50%) !important;
        width: min(468px, calc(100vw - 32px)) !important;
        max-width: min(468px, calc(100vw - 32px)) !important;
        max-height: min(600px, 78dvh) !important;
        margin: 0 !important;
        z-index: 320 !important;
        border-radius: 18px !important;
        box-shadow:
          inset 0 1px 0 var(--tempo-revamp-rim),
          0 28px 80px rgb(0 0 0 / 62%),
          0 0 0 1px var(--tempo-revamp-hairline-strong) !important;
        animation: tempo-popover-center-in 180ms var(--tempo-ease-out) both !important;
      }
      ${host} .dropdownMenu:has(.dropdownContent__container) .dropdownContent,
      ${host} .dropdownMenu:has(.notifications, .conversations) .dropdownContent {
        animation: none !important;
        transform: none !important;
      }
      ${host} .dropdownMenu:has(.dropdownContent__container) .dropdownContent__container {
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
      }
      ${host} .dropdownMenu:has(.dropdownContent__container) .dropdownContent__main {
        max-height: min(460px, calc(78dvh - 104px)) !important;
        padding: 10px 12px !important;
        scrollbar-width: none !important;
      }
      ${host} .dropdownMenu:has(.dropdownContent__container) .dropdownContent__main::-webkit-scrollbar {
        display: none !important;
      }

      /* 22. FIXED & REDESIGNED /messages TWO-PANE GLASS MESSENGER */
      ${host} .l-container:has(.l-messages-left),
      ${host} .l-messages:has(.l-messages-left) {
        display: grid !important;
        grid-template-columns: minmax(260px, 316px) minmax(0, 1fr) !important;
        gap: 18px !important;
        align-items: start !important;
        width: 100% !important;
        max-width: 1180px !important;
        margin-inline: auto !important;
        box-sizing: border-box !important;
      }
      ${host} .l-messages:has(.l-messages-left) {
        padding: 0 !important;
        position: relative !important;
      }
      ${host} .l-messages-left,
      ${host} .l-messages-main {
        position: relative !important;
        top: auto !important;
        left: auto !important;
        right: auto !important;
        bottom: auto !important;
        float: none !important;
        margin: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
      }
      ${host} .l-messages-left {
        grid-column: 1 !important;
        grid-row: 1 !important;
        position: sticky !important;
        top: 20px !important;
        height: calc(100dvh - 134px) !important;
        padding: 14px !important;
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        overflow: hidden !important;
      }
      ${host} .l-messages-main {
        grid-column: 2 !important;
        grid-row: 1 !important;
        overflow: hidden !important;
      }
      @media (max-width: 1079px) {
        ${host} .l-container:has(.l-messages-left),
        ${host} .l-messages:has(.l-messages-left) {
          grid-template-columns: minmax(0, 1fr) !important;
          gap: 14px !important;
        }
        ${host} .l-messages-left {
          grid-column: 1 !important;
          grid-row: 1 !important;
          position: relative !important;
          top: auto !important;
          height: auto !important;
          max-height: 220px !important;
        }
        ${host} .l-messages-main {
          grid-column: 1 !important;
          grid-row: 2 !important;
        }
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.l-messages-left, .conversation) {
        background: linear-gradient(180deg, color-mix(in srgb, var(--tempo-revamp-surface) 62%, transparent), color-mix(in srgb, var(--tempo-revamp-surface) 48%, transparent)) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim), 0 10px 28px rgb(0 0 0 / 28%) !important;
      }
      ${host} .inbox__listWrapper {
        scrollbar-width: none !important;
      }
      ${host} .inbox__listWrapper::-webkit-scrollbar {
        display: none !important;
      }
      ${host} .conversation {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        padding: 0 20px 20px !important;
        min-height: calc(100dvh - 134px) !important;
        overflow: hidden !important;
      }
      ${host} .conversation__stickyHeader {
        margin-inline: -20px !important;
        padding: 14px 20px !important;
        border-radius: var(--tempo-r-lg) var(--tempo-r-lg) 0 0 !important;
        background: color-mix(in srgb, var(--tempo-revamp-surface) 82%, transparent) !important;
      }
      ${host} .conversationMessage {
        max-width: 100% !important;
        min-width: 0 !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      ${host} .conversationMessage :is(.sound, .playlist, .sound__content, .sound__waveform, .waveform) {
        max-width: 100% !important;
        min-width: 0 !important;
        overflow: hidden !important;
      }
      /* Kill ugly double-boxed composer (.composeMessage nested inside .conversation__form) */
      ${host} .conversation__form .composeMessage {
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      ${host} .conversation__form {
        margin-top: 16px !important;
        padding: 14px 16px !important;
        border-radius: var(--tempo-r-md) !important;
        background: color-mix(in srgb, var(--tempo-revamp-ink) 4%, var(--tempo-revamp-surface)) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
      }
      ${host} .conversation__form textarea {
        width: 100% !important;
        min-height: 64px !important;
        margin: 8px 0 10px !important;
        resize: vertical !important;
      }

      /* 23. NEW TRACKS GLASS OVERLAY ("Latest from people you follow" — non-destructive layout preservation) */
      ${host} [data-tempo-story-modal="true"] {
        background: color-mix(in srgb, var(--tempo-revamp-ground) 72%, transparent) !important;
        -webkit-backdrop-filter: blur(26px) saturate(145%) !important;
        backdrop-filter: blur(26px) saturate(145%) !important;
        animation: tempo-fade-only 160ms var(--tempo-ease-out) both !important;
      }
      ${lightUi} [data-tempo-story-modal="true"] {
        background: color-mix(in srgb, var(--tempo-revamp-ground) 80%, transparent) !important;
      }
      ${host} [data-tempo-story-modal="true"],
      ${host} [data-tempo-story-modal="true"] * {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      ${host} [data-tempo-story-modal="true"]::-webkit-scrollbar,
      ${host} [data-tempo-story-modal="true"] *::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
      ${host} [data-tempo-story-modal="true"] > div {
        background-color: transparent !important;
      }
      ${host} [data-tempo-story-sidebar="true"] {
        background: linear-gradient(180deg, color-mix(in srgb, var(--tempo-revamp-surface) 58%, transparent), color-mix(in srgb, var(--tempo-revamp-surface) 36%, transparent)) !important;
        border-right: 1px solid var(--tempo-revamp-hairline-strong) !important;
        box-shadow: inset -1px 0 0 var(--tempo-revamp-rim) !important;
      }
      ${lightUi} [data-tempo-story-sidebar="true"] {
        background: linear-gradient(180deg, rgb(255 255 255 / 78%), rgb(255 255 255 / 62%)) !important;
      }
      ${host} [data-tempo-story-heading="true"] {
        color: var(--tempo-revamp-ink) !important;
        letter-spacing: -0.015em !important;
      }
      ${host} [data-tempo-story-sidebar="true"] :is([aria-current="true"], [aria-selected="true"]) {
        background: color-mix(in srgb, var(--tempo-revamp-accent) 16%, transparent) !important;
        border: 1px solid color-mix(in srgb, var(--tempo-revamp-accent) 36%, transparent) !important;
        border-radius: 14px !important;
        opacity: 1 !important;
      }
      ${host} [data-tempo-story-sidebar="true"] :is([aria-current="true"], [aria-selected="true"]) * {
        opacity: 1 !important;
      }
      ${host} [data-tempo-story-modal="true"] :is(button[aria-label*="Close" i], button[title*="Close" i]) {
        border-radius: 999px !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        background: var(--tempo-revamp-glass-bar) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-bar) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim), 0 8px 20px rgb(0 0 0 / 32%) !important;
        color: var(--tempo-revamp-ink) !important;
        transition: border-color 140ms var(--tempo-ease-out), color 140ms var(--tempo-ease-out), transform 120ms var(--tempo-ease-out) !important;
      }
      @media (hover: hover) {
        ${host} [data-tempo-story-modal="true"] :is(button[aria-label*="Close" i], button[title*="Close" i]):hover {
          border-color: var(--tempo-revamp-accent) !important;
          color: var(--tempo-revamp-accent) !important;
          transform: scale(1.06);
        }
      }
      ${host} [data-tempo-story-modal="true"] img:not([alt*="Avatar" i]):not([sizes="24px"]) {
        border-radius: 16px !important;
        box-shadow:
          0 20px 54px rgb(0 0 0 / 48%),
          0 0 0 1px color-mix(in srgb, var(--tempo-revamp-accent) 26%, var(--tempo-revamp-hairline-strong)) !important;
      }

      /* 24. ARTIST PROFILE BANNER, GLASS USERINFOBAR, SQUARE TRACK THUMBNAILS & GLASS ACTION PILLS */
      ${host} .profileHeaderInfo {
        background: transparent !important;
        border: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      ${host} .sound__body {
        display: flex !important;
        align-items: center !important;
      }
      ${host} .sound__body > .sound__artwork {
        flex: none !important;
        align-self: center !important;
        width: 160px !important;
        height: 160px !important;
        min-width: 160px !important;
        max-width: 160px !important;
        min-height: 160px !important;
        max-height: 160px !important;
        aspect-ratio: 1 / 1 !important;
        margin: 0 18px 0 0 !important;
        padding: 0 !important;
        border-radius: var(--tempo-r-md) !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      @media (max-width: 640px) {
        ${host} .sound__body > .sound__artwork {
          width: 112px !important;
          height: 112px !important;
          min-width: 112px !important;
          max-width: 112px !important;
          min-height: 112px !important;
          max-height: 112px !important;
          margin-right: 14px !important;
        }
      }
      ${host} .sound__body > .sound__artwork :is(.sound__coverArt, .image, .image__full, .sc-artwork, img) {
        display: block !important;
        width: 100% !important;
        height: 100% !important;
        border-radius: inherit !important;
        object-fit: cover !important;
        background-size: cover !important;
        background-position: center !important;
      }
      ${host} .sound__content {
        flex: 1 1 auto !important;
        min-width: 0 !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) .userInfoBar {
        background: var(--tempo-revamp-glass-bar) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-bar) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim), 0 10px 28px rgb(0 0 0 / 28%) !important;
      }
      ${host}[data-tempo-solid-player="true"] .userInfoBar {
        background: var(--tempo-revamp-surface) !important;
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }
      ${host} .userInfoBar .g-tabs-link {
        height: 38px !important;
        border-radius: var(--tempo-r-sm) !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.userInfoBar__buttons, .sound__footer, .soundActions, .listenEngagement__actions) .sc-button:not(.sc-button-play, .sc-button-nostyle, .sc-button-cta, .sc-button-primary, .sc-button-selected, .sc-button-follow:not(.sc-button-selected)) {
        background: linear-gradient(180deg, color-mix(in srgb, var(--tempo-revamp-ink) 12%, transparent), color-mix(in srgb, var(--tempo-revamp-ink) 5%, transparent)) !important;
        border-color: color-mix(in srgb, var(--tempo-revamp-ink) 18%, transparent) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
      }
      ${lightUi}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.userInfoBar__buttons, .sound__footer, .soundActions, .listenEngagement__actions) .sc-button:not(.sc-button-play, .sc-button-nostyle, .sc-button-cta, .sc-button-primary, .sc-button-selected, .sc-button-follow:not(.sc-button-selected)) {
        background: linear-gradient(180deg, rgb(255 255 255 / 78%), rgb(255 255 255 / 48%)) !important;
        border-color: color-mix(in srgb, var(--tempo-revamp-ink) 14%, transparent) !important;
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 92%) !important;
      }
  `;
}
