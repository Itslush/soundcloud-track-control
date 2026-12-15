import { buildMessagesCss } from './messages-style.js';
import { buildStoryCss } from './story-player-style.js';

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
            color-mix(in srgb, var(--tempo-revamp-accent) 16%, rgb(255 255 255 / 20%)) 0%,
            rgb(255 255 255 / 4%) 28%,
            transparent 46%,
            color-mix(in srgb, var(--tempo-theme-accent2, var(--tempo-revamp-accent)) 14%, transparent) 100%
          );
        box-shadow:
          inset 0 0 0 1px color-mix(in srgb, var(--tempo-revamp-accent) 42%, rgb(255 255 255 / 24%)),
          inset 0 1px 0 rgb(255 255 255 / 38%);
      }
      ${lightUi}[data-tempo-artwork-glass="true"] :is(
        .playableTile__artwork,
        .audibleTile__artwork,
        .systemPlaylistTile__artwork,
        .sound__artwork,
        .fullHero__artwork,
        .playbackSoundBadge__avatar
      )::after {
        background:
          linear-gradient(
            138deg,
            rgb(255 255 255 / 34%) 0%,
            rgb(255 255 255 / 6%) 32%,
            transparent 50%,
            color-mix(in srgb, var(--tempo-revamp-accent) 12%, transparent) 100%
          );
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
        animation: tempo-popover-center-in 180ms var(--tempo-ease-out) backwards !important;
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

      ${buildMessagesCss(host)}

      ${buildStoryCss(host)}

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
