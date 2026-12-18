// Studio Matte redesign for niche SoundCloud pages (Messages, Notifications, Settings,
// Modals, Empty States) + Emil Kowalski / better-motion
// composite-only choreographed animation system.

import { LIGHT_THEMES } from './soundcloud-themes.js';

export function buildRevampNicheAndMotionCss(ui, lightUi, host) {
  const widget = `${ui}[data-tempo-widget="true"]`;
  const trackEmbed = `${ui}[data-tempo-embedded="true"]:not([data-tempo-widget="true"])`;
  const lightAttrs = [...LIGHT_THEMES].map((m) => `[data-tempo-appearance="${m}"]`).join(',');
  const lightTrackEmbed = `${trackEmbed}:is(${lightAttrs},:not([data-tempo-appearance]):not(.mui-theme-dark))`;

  return `
      /* 13. SAME-ORIGIN WEBI WIDGET IFRAMES & EMBEDDED TRACK PAGE (/n/<artist>/<track>) */
      ${widget}, ${widget} body { background: transparent !important; background-color: transparent !important; color: var(--tempo-revamp-ink) !important; }
      ${widget} :is(.MuiPaper-root, .MuiCard-root) { background: var(--tempo-card-bg) !important; background-image: none !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline) !important; border-radius: var(--tempo-r-md) !important; box-shadow: none !important; }
      ${widget} .MuiButton-contained { background: var(--tempo-revamp-accent) !important; color: var(--tempo-revamp-accent-fg) !important; border-radius: var(--tempo-r-sm) !important; box-shadow: none !important; font-weight: 700 !important; }
      ${widget} .MuiButton-outlined { background: var(--tempo-btn-bg) !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline-strong) !important; border-radius: var(--tempo-r-sm) !important; box-shadow: none !important; }
      ${widget} .MuiDivider-root { border-color: var(--tempo-revamp-hairline) !important; }
      ${widget} :is(a[href*="/checkout"], a[href*="checkout.soundcloud"], a[href*="/pro"]) { background: color-mix(in srgb, var(--tempo-revamp-accent) 12%, var(--tempo-card-bg)) !important; border: 1px solid color-mix(in srgb, var(--tempo-revamp-accent) 26%, transparent) !important; border-radius: var(--tempo-r-sm) !important; color: var(--tempo-revamp-ink) !important; }
      ${widget}[data-tempo-hide-upsells="true"] :is(a[href*="/checkout"], a[href*="checkout.soundcloud"], a[href*="/pro"], [class*="upsell" i], [class*="upgrade" i]) { display: none !important; }

      ${trackEmbed}, ${trackEmbed} body { background-color: var(--tempo-revamp-ground) !important; color: var(--tempo-revamp-ink) !important; }
      /* Webi scrolls inside a fixed-height body. Leave room at the end of
         the content, never between the scroll viewport and the player. */
      ${trackEmbed} body { padding-bottom: 0 !important; }
      ${trackEmbed} { --tempo-track-clearance:112px; }
      /* The iframe's viewport excludes the host's left rail. */
      @media (width < calc(1420px - 224px)) { ${trackEmbed} { --tempo-track-clearance:164px; } }
      @media (width < 596px) { ${trackEmbed} { --tempo-track-clearance:196px; } }
      ${trackEmbed}, ${trackEmbed} :is(#root, main) { scroll-padding-bottom:var(--tempo-track-clearance); }
      ${trackEmbed}[data-tempo-bg-fx], ${trackEmbed}[data-tempo-bg-fx] :is(body, #root, #app, #__next),
      ${trackEmbed}[data-tempo-bg-fx] div:has(> div > div img[src*="brokenTape"]):has(> div > div h1) {
        background:transparent !important;
        background-color:transparent !important;
      }
      /* Theme SoundCloud's Next.js "Oops. Something went wrong." / 404 cassette error screens */
      ${trackEmbed} div:has(> div img[src*="brokenTape"]):has(> div h1) {
        background: var(--tempo-revamp-glass-panel) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        border-radius: 20px !important;
        padding: 32px 36px !important;
        box-shadow: var(--tempo-revamp-shadow-popover) !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${trackEmbed} img[src*="brokenTape"] {
        border-radius: 12px;
        mix-blend-mode: lighten;
      }
      ${lightTrackEmbed} img[src*="brokenTape"] {
        mix-blend-mode: multiply;
      }
      ${trackEmbed} div:has(> div img[src*="brokenTape"]):has(> div h1) :is(h1, h2, h3, p) {
        color: var(--tempo-revamp-ink) !important;
      }
      ${trackEmbed} div:has(> div img[src*="brokenTape"]):has(> div h1) h3 {
        color: var(--tempo-revamp-muted) !important;
      }
      ${trackEmbed} div:has(> div img[src*="brokenTape"]):has(> div h1) .MuiButton-contained {
        background: var(--tempo-revamp-accent) !important;
        color: var(--tempo-revamp-accent-fg) !important;
        border-radius: 999px !important;
        font-weight: 700 !important;
      }
      ${host}[data-tempo-bg-fx] :is(iframe.webiIframeV2Layout, .webiIframeV2Layout iframe) { background:transparent !important; }
      ${trackEmbed} main { max-width: 1620px !important; margin-inline: auto !important; padding: 18px 28px var(--tempo-track-clearance) !important; box-sizing: border-box !important; background: transparent !important; }
      @media (max-width: 1099px) { ${trackEmbed} main { padding: 14px 16px var(--tempo-track-clearance) !important; } }
      ${trackEmbed} section[aria-label="Track header"] { background: var(--tempo-revamp-glass-panel) !important; -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important; backdrop-filter: var(--tempo-revamp-filter-panel-css) !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline) !important; border-radius: var(--tempo-r-lg) !important; box-shadow: none !important; overflow: hidden !important; }
      ${trackEmbed}[data-tempo-ambient="true"] section[aria-label="Track header"] {
        background:
          radial-gradient(ellipse 65% 85% at 14% 24%, rgba(var(--tempo-ambient-rgb, var(--tempo-page-accent-rgb, 255,85,0)), var(--tempo-revamp-ambient-alpha)), transparent 64%),
          radial-gradient(ellipse 58% 80% at 86% 76%, rgba(var(--tempo-ambient-rgb-2, var(--tempo-ambient-rgb, var(--tempo-page-accent-rgb, 255,85,0))), var(--tempo-revamp-ambient-alpha-2)), transparent 68%),
          var(--tempo-revamp-glass-panel) !important;
      }
      ${trackEmbed} section[aria-label="Track header"] h1 { color: var(--tempo-revamp-ink) !important; font-weight: 800 !important; letter-spacing: -0.025em !important; line-height: 1.15 !important; }
      ${trackEmbed} section[aria-label="Track header"] :is(a, p, span, time) { color: inherit; }
      ${trackEmbed} section[aria-label="Track header"] img:not([alt*="Avatar" i]):not([sizes="24px"]) { border-radius: var(--tempo-r-md) !important; outline: 1px solid oklch(1 0 0 / 0.12); outline-offset: -1px; box-shadow: 0 14px 36px rgb(0 0 0 / 34%); }
      ${lightTrackEmbed} section[aria-label="Track header"] img:not([alt*="Avatar" i]):not([sizes="24px"]) { outline-color: oklch(0 0 0 / 0.1); box-shadow: 0 12px 30px rgb(15 23 42 / 14%); }
      ${lightTrackEmbed} section[aria-label="Track header"] canvas { filter: invert(1) brightness(0.72) contrast(1.25); }
      ${trackEmbed} section[aria-label="Track header"] .MuiOutlinedInput-root { background: var(--tempo-input-bg) !important; color: var(--tempo-revamp-ink) !important; border-radius: var(--tempo-r-md) !important; outline: 1px solid var(--tempo-revamp-border-input) !important; }
      ${trackEmbed} section[aria-label="Track header"] input::placeholder { color: var(--tempo-revamp-muted) !important; opacity: 0.9 !important; }
      ${trackEmbed} section[aria-label="Track header"] :is(.MuiIconButton-root, .MuiButton-outlined, .MuiToggleButton-root):not([aria-label*="Play" i]):not([aria-label*="Pause" i]) { background: var(--tempo-btn-bg) !important; border: 1px solid var(--tempo-revamp-hairline-strong) !important; color: var(--tempo-revamp-ink) !important; transition: background-color 140ms var(--tempo-ease-out), border-color 140ms var(--tempo-ease-out), transform 140ms var(--tempo-ease-out) !important; }
      @media (hover: hover) and (pointer: fine) {
        ${trackEmbed} section[aria-label="Track header"] :is(.MuiIconButton-root, .MuiButton-outlined, .MuiToggleButton-root):not([aria-label*="Play" i]):not([aria-label*="Pause" i]):hover { background: var(--tempo-btn-bg-hover) !important; border-color: var(--tempo-revamp-border-input) !important; }
      }
      ${trackEmbed} :is(.MuiPaper-root, .MuiCard-root) {
        background: var(--tempo-revamp-glass-panel) !important;
        color: var(--tempo-revamp-ink) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: var(--tempo-r-md) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
      }
      ${trackEmbed} :is(.MuiPaper-root, .MuiCard-root):is(li, li *, [role="listitem"] *) {
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }
      ${trackEmbed} .MuiStack-root:has(> .MuiDivider-root) {
        background: transparent !important; border: 0 !important; box-shadow: none !important;
      }
      ${trackEmbed}[data-tempo-glass-off] :is(section[aria-label="Track header"], .MuiPaper-root, .MuiCard-root) {
        background: var(--tempo-card-bg) !important;
        -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
      }
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
        ${trackEmbed} :is(section[aria-label="Track header"], .MuiPaper-root, .MuiCard-root),
        ${trackEmbed}[data-tempo-ambient="true"] section[aria-label="Track header"] { background: var(--tempo-card-bg) !important; }
      }
      ${trackEmbed} .MuiDivider-root { border-color: var(--tempo-revamp-hairline) !important; }
      ${trackEmbed} .MuiButton-root:not([aria-label*="Play" i]):not([aria-label*="Pause" i]) { border-radius: var(--tempo-r-sm) !important; box-shadow: none !important; font-weight: 600 !important; }
      ${trackEmbed} .MuiButton-outlined { background: var(--tempo-btn-bg) !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline-strong) !important; }
      ${trackEmbed} .MuiButton-containedPrimary { background: var(--tempo-revamp-accent) !important; color: var(--tempo-revamp-accent-fg) !important; }
      ${trackEmbed} ul[aria-label="Comments"] > li { padding: 10px 12px !important; border-radius: var(--tempo-r-sm) !important; transition: background-color 140ms var(--tempo-ease-out); }
      @media (hover: hover) and (pointer: fine) {
        ${trackEmbed} ul[aria-label="Comments"] > li:hover { background: var(--tempo-btn-bg) !important; }
      }
      ${trackEmbed} .MuiTypography-h2 { font-variant-numeric: tabular-nums !important; letter-spacing: -0.02em !important; }
      ${trackEmbed} :is(.MuiMenu-paper, .MuiPopover-paper, .MuiDialog-paper) {
        background: var(--tempo-revamp-glass-panel) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
        color: var(--tempo-revamp-ink) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        border-radius: var(--tempo-r-lg) !important;
        box-shadow: var(--tempo-revamp-shadow-popover) !important;
      }
      ${trackEmbed} :is(.MuiTabs-root, .MuiAppBar-root) { background: transparent !important; border-color: var(--tempo-revamp-hairline) !important; color: var(--tempo-revamp-ink) !important; box-shadow: none !important; }
      ${trackEmbed} .MuiTab-root { color: var(--tempo-revamp-muted) !important; font-weight: 600 !important; text-transform: none !important; }
      ${trackEmbed} .MuiTab-root.Mui-selected { color: var(--tempo-revamp-ink) !important; }
      ${trackEmbed} .MuiTabs-indicator { background-color: var(--tempo-revamp-accent) !important; }
      ${trackEmbed} :is(.MuiChip-root, .MuiAlert-root) {
        background: var(--tempo-btn-bg) !important;
        color: var(--tempo-revamp-ink) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        border-radius: var(--tempo-r-sm) !important;
      }
      ${trackEmbed} :is(.MuiOutlinedInput-root, .MuiFilledInput-root, .MuiInputBase-root) {
        background: var(--tempo-input-bg) !important;
        color: var(--tempo-revamp-ink) !important;
        border-radius: var(--tempo-r-sm) !important;
      }
      ${trackEmbed} .MuiOutlinedInput-notchedOutline { border-color: var(--tempo-revamp-border-input) !important; }
      ${trackEmbed} :is(.MuiAccordion-root, .MuiTableContainer-root) {
        background: var(--tempo-card-bg) !important;
        color: var(--tempo-revamp-ink) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: var(--tempo-r-md) !important;
        box-shadow: none !important;
      }
      ${trackEmbed} .MuiTableCell-root { color: var(--tempo-revamp-ink) !important; border-color: var(--tempo-revamp-hairline) !important; }
      @media (hover: hover) and (pointer: fine) {
        ${trackEmbed} :is(.MuiListItemButton-root, .MuiMenuItem-root):hover { background: var(--tempo-btn-bg) !important; }
      }
      ${trackEmbed}[data-tempo-hide-upsells="true"] :is(a[href*="/checkout"], a[href*="checkout.soundcloud"], a[href*="/pro"], [class*="upsell" i]) { display: none !important; }

      /* Global 1:1 circular avatar guard (kills stretched oval PFPs everywhere) */
      ${host} :is(.image__rounded, .userAvatarBadge__avatar, .conversationBadge .image, .conversationMessage__avatar .image, .notificationBadge .image) {
        aspect-ratio: 1 / 1 !important;
        border-radius: 999px !important;
        overflow: hidden !important;
      }
      ${host} :is(.image__rounded, .artistShortcutTile__avatar, .userAvatarBadge__avatar, .conversationBadge .image, .conversationMessage__avatar .image, .notificationBadge .image) :is(.image__full, .sc-artwork, img) {
        aspect-ratio: 1 / 1 !important;
        border-radius: 999px !important;
        background-size: cover !important;
        background-position: center !important;
        object-fit: cover !important;
      }

      ${host} .minorProtectionBanner__container {
        width: auto !important;
        max-width: 100% !important;
        padding: 14px 18px !important;
        margin-bottom: 16px !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
      }
      ${host} .noConversations, ${host} .conversation:has(.noSuchConversation__body) {
        margin-top: 0 !important;
        padding: 72px 24px !important;
        align-items: center !important;
        text-align: center !important;
      }
      ${host} .noConversations__writeOne {
        background: var(--tempo-btn-bg) !important;
        color: var(--tempo-revamp-accent) !important;
        border-radius: var(--tempo-r-xs) !important;
        padding: 2px 8px !important;
        font-weight: 600 !important;
      }

      /* 17. MESSAGES & NOTIFICATIONS DROPDOWN POPOVERS + /notifications + /settings + EMPTY STATES */
      ${host} .dropdownContent__container {
        background: transparent !important;
        padding: 0 !important;
        min-width: 340px !important;
        max-width: min(410px, calc(100vw - 24px)) !important;
      }
      ${host} .dropdownContent__header {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 13px 16px 11px !important;
        margin: 0 !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        background: transparent !important;
      }
      ${host} .dropdownContent__header :is(h2, .sc-text-h3) {
        margin: 0 !important;
        font-size: 14px !important;
        font-weight: 700 !important;
        letter-spacing: -0.015em !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} .dropdownContent__headerButton {
        font-size: 12px !important;
        font-weight: 600 !important;
        color: var(--tempo-revamp-muted) !important;
        padding: 3px 9px !important;
        border-radius: 999px !important;
        background: var(--tempo-btn-bg) !important;
        transition: background-color 140ms var(--tempo-ease-out), color 140ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .dropdownContent__headerButton:hover { background: var(--tempo-btn-bg-hover) !important; color: var(--tempo-revamp-ink) !important; }
      }
      ${host} .dropdownContent__main {
        padding: 8px !important;
        max-height: min(390px, 60dvh) !important;
        overflow-y: auto !important;
      }
      ${host} .dropdownContent__list { list-style: none !important; margin: 0 !important; padding: 0 !important; display: flex !important; flex-direction: column !important; gap: 3px !important; }
      ${host} .dropdownContent__listItem {
        border: 0 !important;
        border-radius: var(--tempo-r-md) !important;
        padding: 2px !important;
        margin: 0 !important;
        transition: background-color 140ms var(--tempo-ease-out);
      }
      ${host} .dropdownContent__listItem :is(.conversationBadge, .notificationBadge, .activityBadge) {
        padding: 9px 11px !important;
        border-radius: var(--tempo-r-md) !important;
        background: transparent !important;
        border: 0 !important;
        gap: 11px !important;
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .dropdownContent__listItem:hover { background: var(--tempo-btn-bg) !important; }
      }
      ${host} .dropdownContent__footerLink {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 11px 16px !important;
        margin: 0 !important;
        border-top: 1px solid var(--tempo-revamp-hairline) !important;
        background: color-mix(in srgb, var(--tempo-revamp-ink) 3%, transparent) !important;
        color: var(--tempo-revamp-ink) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        text-align: center !important;
        transition: background-color 140ms var(--tempo-ease-out), color 140ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .dropdownContent__footerLink:hover {
          background: color-mix(in srgb, var(--tempo-revamp-accent) 12%, transparent) !important;
          color: var(--tempo-revamp-accent) !important;
        }
      }
      /* Clean icon-only .sc-button centering (incl. queueItemView__like) + borderless .moreActions menu rows */
      ${host} .queueItemView.m-active .queueItemView__like,
      ${host} .queueItemView.m-dimmed .queueItemView__like {
        display: inline-flex !important;
      }
      ${host} .queueItemView__actions {
        width: auto !important;
        align-items: center !important;
        gap: 4px !important;
      }
      ${host} .sc-button.sc-button-icon:not(.sc-button-play, .sc-button-pause, .playButton, .sc-button-nostyle, .moreActions__button, .tileGallery__sliderButton, .playControls__control, .shuffleControl, .repeatControl, .volume__button, .playbackSoundBadge__like, .playbackSoundBadge__follow, .playbackSoundBadge__showQueue, .listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle) {
        align-items: center !important;
        justify-content: center !important;
        padding: 0 !important;
        min-width: 30px !important;
        width: 30px !important;
        height: 30px !important;
        min-height: 30px !important;
        box-sizing: border-box !important;
      }
      ${host} .sc-button.sc-button-icon:not(.sc-button-play, .sc-button-pause, .playButton, .playbackSoundBadge__showQueue) > div {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 16px !important;
        height: 16px !important;
        margin: 0 !important;
        padding: 0 !important;
        flex: none !important;
      }
      ${host} .sc-button.sc-button-icon > .sc-button-label.sc-visuallyhidden {
        margin: 0 !important;
      }
      ${host} .moreActions {
        padding: 6px !important;
        box-sizing: border-box !important;
      }
      ${host} .moreActions__group {
        display: flex !important;
        flex-direction: column !important;
        gap: 2px !important;
      }
      ${host} :is(.moreActions__button, .moreActions__link) {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 10px !important;
        width: 100% !important;
        min-height: 34px !important;
        padding: 7px 10px !important;
        margin: 0 !important;
        border: 0 !important;
        border-radius: var(--tempo-r-sm) !important;
        background: transparent !important;
        color: var(--tempo-revamp-ink) !important;
        box-shadow: none !important;
        font-weight: 500 !important;
        box-sizing: border-box !important;
      }
      ${host} .moreActions__button > div {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex: none !important;
        margin: 0 !important;
      }
      ${host} .moreActions__button > span {
        margin-left: 0 !important;
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} :is(.moreActions__button, .moreActions__link):hover {
          background: var(--tempo-btn-bg) !important;
          border-color: transparent !important;
        }
      }
      ${host} .moreActions__button.sc-button-selected {
        background: color-mix(in srgb, var(--tempo-revamp-accent) 14%, transparent) !important;
        color: var(--tempo-revamp-accent) !important;
      }
      ${host} .headerMenu__list { padding: 6px !important; margin: 0 !important; }
      ${host} .headerMenu__link {
        border-radius: var(--tempo-r-sm) !important;
        padding: 8px 12px !important;
        color: var(--tempo-revamp-ink) !important;
        font-weight: 500 !important;
        transition: background-color 130ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .headerMenu__link:hover { background: var(--tempo-btn-bg) !important; }
      }
      ${host} .activitiesListFull {
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: var(--tempo-r-lg) !important;
        padding: 10px 12px !important;
      }
      ${host} .activitiesListFull__item {
        padding: 10px 14px !important;
        border-radius: var(--tempo-r-md) !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        transition: background-color 140ms var(--tempo-ease-out);
      }
      ${host} .activitiesListFull__item:last-child { border-bottom: 0 !important; }
      @media (hover: hover) and (pointer: fine) {
        ${host} .activitiesListFull__item:hover { background: var(--tempo-btn-bg) !important; }
      }
      ${host} .notificationBadge--unreadIndicator { background-color: var(--tempo-revamp-accent) !important; }
      ${host} .settingsMain .g-form-section {
        padding: 20px 22px !important;
        margin-bottom: 18px !important;
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
      }
      ${host} .settingsMain .g-form-section-head {
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        padding-bottom: 10px !important;
        margin-bottom: 16px !important;
      }
      ${host} .settingsMain :is(select, textarea) {
        border-radius: var(--tempo-r-sm) !important;
        border: 1px solid var(--tempo-revamp-border-input) !important;
        background: var(--tempo-input-bg) !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} .g-tabs.settingsMain__tabs {
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        margin-bottom: 20px !important;
      }
      ${host} :is(.g-empty-state, .emptyNetworkPage, .emptyList) {
        padding: 48px 24px !important;
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        text-align: center !important;
      }
      /* Private track badges/banners, Charts, Stations, Upload, Tags, Search People & Settings */
      ${host} .sc-label-private {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        padding: 3px 10px !important;
        border-radius: 999px !important;
        background: color-mix(in srgb, var(--tempo-revamp-accent) 16%, var(--tempo-card-bg)) !important;
        border: 1px solid color-mix(in srgb, var(--tempo-revamp-accent) 38%, transparent) !important;
        color: var(--tempo-revamp-ink) !important;
        font-size: 11.5px !important;
        font-weight: 650 !important;
      }
      ${host} :is(.secretTokenBanner, .privateTrackBanner, .listenEngagement__secretLink, .secretLinkField) {
        padding: 12px 16px !important;
        margin-bottom: 14px !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} :is(.g-box-full, .l-settings .settingsMain__content, .accountSettings, .connectedApps, .subscriptionSettings, .stationHeader, .stationInfo, .tagHeader, .uploadMain__chooserContainer, .chooseFiles, .quotaMeter, .editTrackItem, .userNetworkTop) {
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        color: var(--tempo-revamp-ink) !important;
        box-shadow: none !important;
      }
      ${host} :is(.chartsMain__filters, .chartTracks, .stationTrackList) {
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        padding: 12px !important;
      }
      ${host} :is(.chartTrack, .userItem) {
        padding: 12px 14px !important;
        border-radius: var(--tempo-r-md) !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        background: transparent !important;
        transition: background-color 140ms var(--tempo-ease-out);
      }
      ${host} :is(.chartTrack, .userItem):last-child { border-bottom: 0 !important; }
      ${host} .chartTrack__position { color: var(--tempo-revamp-muted) !important; font-variant-numeric: tabular-nums; font-weight: 700 !important; }
      @media (hover: hover) and (pointer: fine) {
        ${host} :is(.chartTrack, .userItem):hover { background: var(--tempo-card-bg-hover) !important; }
      }

      /* 18. TASTEFUL COMPOSITE-ONLY MOTION SYSTEM (Emil Kowalski / better-motion / choreograph) */
      ${ui}[data-tempo-switching="true"] *,
      ${ui}[data-tempo-switching="true"] *::before,
      ${ui}[data-tempo-switching="true"] *::after {
        transition-duration: 0s !important;
      }

      @keyframes tempo-rise-in {
        from { opacity: 0; transform: translate3d(0, 10px, 0); }
        to { opacity: 1; transform: translate3d(0, 0, 0); }
      }
      @keyframes tempo-dock-in {
        from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.985); }
        to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      @keyframes tempo-popover-in {
        from { opacity: 0; transform: translate3d(0, 6px, 0) scale(0.96); }
        to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      @keyframes tempo-queue-in {
        from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.975); }
        to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      @keyframes tempo-modal-in {
        from { opacity: 0; transform: scale(0.98); }
        to { opacity: 1; transform: scale(1); }
      }
      @keyframes tempo-fade-only {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      /* One-shot container entrances (use backwards—never forwards/both—so finished animations never pin a Backdrop Root or zombie compositor layer) */
      ${host} .playControls.m-visible { animation: tempo-dock-in 260ms var(--tempo-ease-drawer) backwards; }
      ${host} .queue { transform-origin: bottom right; animation: tempo-queue-in 220ms var(--tempo-ease-drawer) backwards; }
      ${host} :is(.dropdownContent, .moreActions, .headerMenu, .linkMenu, .autocomplete) {
        transform-origin: top left;
        animation: tempo-popover-in 170ms var(--tempo-ease-out) backwards;
      }
      ${host} .volume.expanded .volume__sliderWrapper {
        transform-origin: bottom center;
        animation: tempo-popover-in 170ms var(--tempo-ease-out) backwards;
      }
      ${host} :is(.modal__modal, .dialog) {
        transform-origin: center;
        animation: tempo-modal-in 210ms var(--tempo-ease-out) backwards;
      }

      /* Page Hero lead + subtle support overlap (<= 280ms total, never blocks interaction) */
      ${host} :is(.fullListenHero, .systemPlaylistHero, .profileHeader),
      ${ui}[data-tempo-embedded="true"]:not([data-tempo-widget="true"]) section[aria-label="Track header"] {
        animation: tempo-rise-in 260ms var(--tempo-ease-out) backwards;
      }
      ${host} :is(.fullHero__artwork, .profileHeaderInfo) {
        animation: tempo-rise-in 220ms var(--tempo-ease-out) 50ms backwards;
      }

      /* Non-uniform shrinking-gap wave on first 3 above-the-fold Home shelves only (zero mid-scroll GPU layer spikes) */
      ${host} .mixedModularHome__item { content-visibility: auto; contain-intrinsic-size: auto 340px; }
      ${host} .mixedModularHome__item:nth-child(-n+3) { animation: tempo-rise-in 230ms var(--tempo-ease-out) backwards; }
      ${host} .mixedModularHome__item:nth-child(2) { animation-delay: 45ms; }
      ${host} .mixedModularHome__item:nth-child(3) { animation-delay: 80ms; }

      /* Pointer-gated tactile micro-motion on compact controls (skip dense grid artwork & tile play-button transitions to prevent nested GPU layer thrashing) */
      ${host} .playbackTimeline__progressHandle {
        transition: transform 160ms var(--tempo-ease-out), opacity 150ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host}:not([data-tempo-avatar-color="true"]) .artistShortcutTile:hover .artistShortcutTile__avatar { transform: scale(1.06); }
        ${host} .tileGallery__sliderButton:hover { transform: scale(1.07); }
        ${host} .playbackTimeline__progressWrapper:hover .playbackTimeline__progressHandle { transform: scale(1.15); }
      }
      ${host} .tileGallery__sliderButton {
        transition: transform 160ms var(--tempo-ease-out);
      }
      ${host} .tileGallery__sliderButton:not(:disabled):active { transform: scale(0.94); }
      ${host} :is(.g-tabs-link, .tempo-rail-library__link, .inboxItem, .artistShortcutTile):not(:disabled):active { transform: scale(0.97); }

      /* Reduced-motion compliance: drop travel & entrance scaling, keep gentle fade + brief press */
      @media (prefers-reduced-motion: reduce) {
        ${ui} :is(
          .playControls.m-visible, .queue, .dropdownContent, .moreActions, .headerMenu, .linkMenu,
          .autocomplete, .volume.expanded .volume__sliderWrapper, .modal__modal, .dialog,
          .fullListenHero, .systemPlaylistHero, .profileHeader, .fullHero__artwork, .profileHeaderInfo,
          .mixedModularHome__item,
          section[aria-label="Track header"]
        ) {
          animation-name: tempo-fade-only !important;
          animation-duration: 140ms !important;
          animation-delay: 0ms !important;
        }
        ${host} .artistShortcutTile:hover .artistShortcutTile__avatar {
          transform: none !important;
        }
      }

      /* Static and animated backgrounds both show through the translucent
         lists. Reserve live backdrop sampling for the dock, rail and popovers. */
      ${host}:not([data-tempo-glass-off]) :is(
        .sidebarModule, .mixedSelectionModule, .selectionModule, .listenEngagement,
        .commentForm, .collectionSection, .playHistory, .infoStats, .searchOptions,
        .soundList__item, .userStreamItem, .trackList__item, .systemPlaylistTile, .soundBadge
      ) {
        -webkit-backdrop-filter:none !important;
        backdrop-filter:none !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .sidebarModule,
        .mixedSelectionModule,
        .selectionModule,
        .listenEngagement,
        .commentForm,
        .collectionSection,
        .playHistory,
        .infoStats,
        .searchOptions
      ) {
        background: linear-gradient(180deg, color-mix(in srgb, var(--tempo-revamp-surface) 58%, transparent), color-mix(in srgb, var(--tempo-revamp-surface) 46%, transparent)) !important;
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        border-radius: var(--tempo-r-lg) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim), 0 8px 22px rgb(0 0 0 / 24%) !important;
        box-sizing: border-box !important;
        contain: layout style;
      }
      ${lightUi}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .sidebarModule,
        .mixedSelectionModule,
        .selectionModule,
        .listenEngagement,
        .commentForm,
        .collectionSection,
        .playHistory,
        .infoStats,
        .searchOptions
      ) {
        background: linear-gradient(180deg, rgb(255 255 255 / 78%), rgb(255 255 255 / 64%)) !important;
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 92%), 0 6px 20px rgb(15 23 42 / 7%) !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .soundList__item,
        .userStreamItem,
        .trackList__item,
        .systemPlaylistTile,
        .soundBadge
      ) {
        background: var(--tempo-revamp-glass-card, var(--tempo-revamp-glass-panel)) !important;
        background-color: var(--tempo-revamp-glass-card, var(--tempo-revamp-glass-panel)) !important;
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        border-radius: var(--tempo-r-lg) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
        box-sizing: border-box !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.mixedSelectionModule, .selectionModule) {
        padding: 22px 14px 18px !important;
        margin: 0 !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.collectionSection, .playHistory) {
        padding: 22px 24px !important;
        margin-bottom: 22px !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.sidebarModule:not([data-tempo-new-tracks-hero="true"]), .listenEngagement, .commentForm, .infoStats, .searchOptions) {
        padding: 16px 20px !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.soundList__item, .userStreamItem) {
        padding: 16px !important;
        margin-bottom: 14px !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.trackList__item, .soundBadge) {
        padding: 10px 14px !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) .systemPlaylistTile {
        padding: 12px !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .tileGallery__sliderButton.tileGallery__sliderButton
      ) {
        background: var(--tempo-revamp-glass-bar) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-bar) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .collectionSection .textfield__input,
        .collectionSection .sc-input,
        .collectionSection .listDisplayToggle__options,
        .playHistory .textfield__input,
        .playHistory .sc-input
      ) {
        background: linear-gradient(180deg, color-mix(in srgb, var(--tempo-revamp-ink) 12%, transparent), color-mix(in srgb, var(--tempo-revamp-ink) 4.5%, transparent)) !important;
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
        border-color: color-mix(in srgb, var(--tempo-revamp-ink) 18%, transparent) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim), inset 0 -1px 0 color-mix(in srgb, var(--tempo-revamp-ink) 5%, transparent), 0 4px 12px rgb(0 0 0 / 18%) !important;
      }
      ${lightUi}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .collectionSection .textfield__input,
        .collectionSection .sc-input,
        .collectionSection .listDisplayToggle__options,
        .playHistory .textfield__input,
        .playHistory .sc-input
      ) {
        background: linear-gradient(180deg, rgb(255 255 255 / 76%), rgb(255 255 255 / 46%)) !important;
        border-color: color-mix(in srgb, var(--tempo-revamp-ink) 16%, transparent) !important;
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 94%), 0 2px 10px rgb(15 23 42 / 7%) !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(.mixedSelectionModule, .selectionModule) .playableTile {
        background: transparent !important;
        border-color: transparent !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) .playableTile:hover {
        background: color-mix(in srgb, var(--tempo-revamp-ink) 7%, transparent) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
      }
  `;
}
