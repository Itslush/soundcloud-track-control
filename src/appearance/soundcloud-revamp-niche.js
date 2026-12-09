// Studio Matte redesign for niche SoundCloud pages (Messages, Notifications, Settings,
// Modals, Empty States, Top-of-Home New Tracks Bar) + Emil Kowalski / better-motion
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
      ${trackEmbed} body { padding-bottom: 112px !important; }
      ${trackEmbed} main { max-width: 1620px !important; margin-inline: auto !important; padding: 18px 28px 36px !important; box-sizing: border-box !important; background: transparent !important; }
      @media (max-width: 1099px) { ${trackEmbed} main { padding: 14px 16px 32px !important; } }
      ${trackEmbed} section[aria-label="Track header"] { background: var(--tempo-card-bg) !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline) !important; border-radius: var(--tempo-r-lg) !important; box-shadow: none !important; overflow: hidden !important; }
      ${trackEmbed}[data-tempo-ambient="true"] section[aria-label="Track header"] {
        background:
          radial-gradient(ellipse 65% 85% at 14% 24%, rgba(var(--tempo-ambient-rgb, var(--tempo-page-accent-rgb, 255,85,0)), var(--tempo-revamp-ambient-alpha)), transparent 64%),
          radial-gradient(ellipse 58% 80% at 86% 76%, rgba(var(--tempo-ambient-rgb-2, var(--tempo-ambient-rgb, var(--tempo-page-accent-rgb, 255,85,0))), var(--tempo-revamp-ambient-alpha-2)), transparent 68%),
          var(--tempo-card-bg) !important;
      }
      ${trackEmbed} section[aria-label="Track header"] h1 { color: var(--tempo-revamp-ink) !important; font-weight: 800 !important; letter-spacing: -0.025em !important; line-height: 1.15 !important; }
      ${trackEmbed} section[aria-label="Track header"] :is(a, p, span, time) { color: inherit; }
      ${trackEmbed} section[aria-label="Track header"] button:is([aria-label*="Play" i], [aria-label*="Pause" i]) { background: var(--tempo-revamp-accent) !important; color: var(--tempo-revamp-accent-fg) !important; border: 0 !important; box-shadow: 0 6px 18px rgb(0 0 0 / 24%) !important; transition: transform 140ms var(--tempo-ease-out), filter 140ms var(--tempo-ease-out) !important; }
      ${trackEmbed} section[aria-label="Track header"] button:is([aria-label*="Play" i], [aria-label*="Pause" i]) svg { color: var(--tempo-revamp-accent-fg) !important; fill: currentColor !important; }
      @media (hover: hover) and (pointer: fine) {
        ${trackEmbed} section[aria-label="Track header"] button:is([aria-label*="Play" i], [aria-label*="Pause" i]):hover { transform: scale(1.05); filter: brightness(1.08); }
      }
      ${trackEmbed} section[aria-label="Track header"] img:not([alt*="Avatar" i]):not([sizes="24px"]) { border-radius: var(--tempo-r-md) !important; outline: 1px solid oklch(1 0 0 / 0.12); outline-offset: -1px; box-shadow: 0 14px 36px rgb(0 0 0 / 34%); }
      ${lightTrackEmbed} section[aria-label="Track header"] img:not([alt*="Avatar" i]):not([sizes="24px"]) { outline-color: oklch(0 0 0 / 0.1); box-shadow: 0 12px 30px rgb(15 23 42 / 14%); }
      ${lightTrackEmbed} section[aria-label="Track header"] canvas { filter: invert(1) brightness(0.72) contrast(1.25); }
      ${trackEmbed} section[aria-label="Track header"] .MuiOutlinedInput-root { background: var(--tempo-input-bg) !important; color: var(--tempo-revamp-ink) !important; border-radius: var(--tempo-r-md) !important; outline: 1px solid var(--tempo-revamp-border-input) !important; }
      ${trackEmbed} section[aria-label="Track header"] input::placeholder { color: var(--tempo-revamp-muted) !important; opacity: 0.9 !important; }
      ${trackEmbed} section[aria-label="Track header"] :is(.MuiIconButton-root, .MuiButton-outlined, .MuiToggleButton-root):not([aria-label*="Play" i]):not([aria-label*="Pause" i]) { background: var(--tempo-btn-bg) !important; border: 1px solid var(--tempo-revamp-hairline-strong) !important; color: var(--tempo-revamp-ink) !important; transition: background-color 140ms var(--tempo-ease-out), border-color 140ms var(--tempo-ease-out), transform 140ms var(--tempo-ease-out) !important; }
      @media (hover: hover) and (pointer: fine) {
        ${trackEmbed} section[aria-label="Track header"] :is(.MuiIconButton-root, .MuiButton-outlined, .MuiToggleButton-root):not([aria-label*="Play" i]):not([aria-label*="Pause" i]):hover { background: var(--tempo-btn-bg-hover) !important; border-color: var(--tempo-revamp-border-input) !important; }
      }
      ${trackEmbed} :is(.MuiPaper-root, .MuiCard-root, .MuiStack-root:has(> .MuiDivider-root)) { background-color: var(--tempo-card-bg) !important; background-image: none !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline) !important; border-radius: var(--tempo-r-md) !important; box-shadow: none !important; }
      ${trackEmbed} .MuiDivider-root { border-color: var(--tempo-revamp-hairline) !important; }
      ${trackEmbed} .MuiButton-root:not([aria-label*="Play" i]):not([aria-label*="Pause" i]) { border-radius: var(--tempo-r-sm) !important; box-shadow: none !important; font-weight: 600 !important; }
      ${trackEmbed} .MuiButton-outlined { background: var(--tempo-btn-bg) !important; color: var(--tempo-revamp-ink) !important; border: 1px solid var(--tempo-revamp-hairline-strong) !important; }
      ${trackEmbed} .MuiButton-containedPrimary { background: var(--tempo-revamp-accent) !important; color: var(--tempo-revamp-accent-fg) !important; }
      ${trackEmbed} ul[aria-label="Comments"] > li { padding: 10px 12px !important; border-radius: var(--tempo-r-sm) !important; transition: background-color 140ms var(--tempo-ease-out); }
      @media (hover: hover) and (pointer: fine) {
        ${trackEmbed} ul[aria-label="Comments"] > li:hover { background: var(--tempo-btn-bg) !important; }
      }
      ${trackEmbed} :is([aria-label*="See all plays" i], [aria-label*="See all likes" i], [aria-label*="See all reposts" i], .MuiStack-root:has(> .MuiTypography-h2 + .MuiTypography-micro)) { border: 1px solid var(--tempo-revamp-hairline) !important; border-radius: var(--tempo-r-md) !important; font-variant-numeric: tabular-nums !important; }
      ${trackEmbed} .MuiTypography-h2 { font-variant-numeric: tabular-nums !important; letter-spacing: -0.02em !important; }
      ${trackEmbed}[data-tempo-hide-upsells="true"] :is(a[href*="/checkout"], a[href*="checkout.soundcloud"], a[href*="/pro"], [class*="upsell" i]) { display: none !important; }

      /* 15. TOP-OF-HOME "NEW TRACKS" STORY BAR (promoted from right sidebar on /discover) */
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] {
        position: relative !important;
        padding: 14px 18px 12px !important;
        margin: 0 0 22px !important;
        min-height: 0 !important;
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        box-shadow: none !important;
        overflow: hidden !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .sidebarHeader {
        border-bottom: 0 !important;
        padding: 0 148px 0 0 !important;
        margin: 0 0 10px !important;
        min-height: 26px !important;
        display: flex !important;
        align-items: center !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .sidebarContent,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutsGallery {
        padding: 0 !important;
        margin: 0 !important;
        min-height: 0 !important;
        height: auto !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__slider {
        background: transparent !important;
        margin: 0 !important;
        padding: 6px 2px 4px !important;
        min-height: 0 !important;
        height: auto !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        overflow-anchor: none !important;
        scrollbar-width: none;
        scroll-snap-type: x proximity;
        overscroll-behavior-x: contain;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__slider::-webkit-scrollbar { display: none; }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPeek { display: none !important; }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPeekContainer,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPanel {
        transform: none !important;
        transition: none !important;
        width: max-content !important;
        min-width: 100% !important;
        flex-wrap: nowrap !important;
        gap: 14px !important;
        max-height: none !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"][data-tempo-nt-expanded="true"] .tileGallery__slider {
        overflow-x: visible !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"][data-tempo-nt-expanded="true"] .tileGallery__sliderPeekContainer,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"][data-tempo-nt-expanded="true"] .tileGallery__sliderPanel {
        width: 100% !important;
        flex-wrap: wrap !important;
        row-gap: 14px !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPanelSlide {
        position: relative !important;
        flex: 0 0 auto !important;
        width: 72px !important;
        padding: 0 !important;
        margin: 0 !important;
        scroll-snap-align: start;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPanelSlide[data-tempo-star-divider="true"] {
        margin-right: 12px !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPanelSlide[data-tempo-star-divider="true"]::after {
        content: "";
        position: absolute;
        top: 10px;
        right: -13px;
        width: 1px;
        height: 44px;
        background: var(--tempo-revamp-hairline-strong);
        pointer-events: none;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__button {
        max-width: 72px !important;
        width: 72px !important;
        height: auto !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 7px !important;
        text-align: center !important;
        background: transparent !important;
        border: 0 !important;
        color: inherit !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      ${host} .artistShortcutTile__avatar,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__avatar {
        position: relative !important;
        width: 60px !important;
        height: 60px !important;
        aspect-ratio: 1 / 1 !important;
        border-radius: 999px !important;
        overflow: visible !important;
        margin: 0 !important;
        box-shadow: none !important;
        outline: 0 !important;
        transition: transform 200ms var(--tempo-ease-out);
      }
      /* Properly aligned concentric half-circle arc outline (sweeps smoothly across upper-left) */
      ${host} .artistShortcutTile__avatar::before,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__avatar::before {
        content: "";
        position: absolute;
        inset: -4px;
        border-radius: 999px;
        padding: 2px;
        background: conic-gradient(
          from 195deg,
          transparent 0deg,
          color-mix(in srgb, var(--tempo-revamp-accent) 95%, transparent) 16deg,
          var(--tempo-revamp-accent) 100deg,
          color-mix(in srgb, var(--tempo-revamp-accent) 95%, transparent) 178deg,
          transparent 196deg,
          transparent 360deg
        );
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        mask-composite: exclude;
        pointer-events: none;
        transition: transform 240ms var(--tempo-ease-out);
      }
      ${host} .artistShortcutTile__avatar :is(.image, .image__full, .sc-artwork, img),
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__avatar :is(.image, .image__full, .sc-artwork, img) {
        display: block !important;
        width: 60px !important;
        height: 60px !important;
        max-width: 60px !important;
        max-height: 60px !important;
        margin: 0 !important;
        border-radius: 999px !important;
        overflow: hidden !important;
        outline: 1px solid oklch(1 0 0 / 0.12);
        outline-offset: -1px;
      }
      ${lightUi} .artistShortcutTile__avatar :is(.image, .image__full, .sc-artwork, img),
      ${lightUi} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__avatar :is(.image, .image__full, .sc-artwork, img) {
        outline-color: oklch(0 0 0 / 0.1);
      }
      ${host} .artistShortcutTile__badge,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__badge {
        position: absolute !important;
        left: auto !important;
        right: -2px !important;
        top: -2px !important;
        z-index: 3 !important;
      }
      ${host} [data-tempo-starred="true"] .artistShortcutTile__avatar::before,
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] [data-tempo-starred="true"] .artistShortcutTile__avatar::before {
        background: conic-gradient(
          from 195deg,
          transparent 0deg,
          color-mix(in srgb, #f5b942 95%, transparent) 16deg,
          #f5b942 100deg,
          color-mix(in srgb, #f5b942 95%, transparent) 178deg,
          transparent 196deg,
          transparent 360deg
        );
      }
      ${lightUi} [data-tempo-starred="true"] .artistShortcutTile__avatar::before,
      ${lightUi} .sidebarModule[data-tempo-new-tracks-hero="true"] [data-tempo-starred="true"] .artistShortcutTile__avatar::before {
        background: conic-gradient(
          from 195deg,
          transparent 0deg,
          color-mix(in srgb, #d97706 95%, transparent) 16deg,
          #d97706 100deg,
          color-mix(in srgb, #d97706 95%, transparent) 178deg,
          transparent 196deg,
          transparent 360deg
        );
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .artistShortcutTile:hover .artistShortcutTile__avatar::before,
        ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile:hover .artistShortcutTile__avatar::before {
          transform: rotate(12deg);
        }
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .artistShortcutTile__username {
        width: 72px !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        color: var(--tempo-revamp-ink) !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tempo-nt-star {
        position: absolute;
        top: -2px;
        left: 2px;
        z-index: 3;
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        padding: 0;
        border: 1.5px solid var(--tempo-card-bg);
        border-radius: 999px;
        background: var(--tempo-revamp-ground);
        color: var(--tempo-revamp-muted);
        opacity: 0;
        cursor: pointer;
        transition: opacity 140ms var(--tempo-ease-out), transform 140ms var(--tempo-ease-out), color 140ms var(--tempo-ease-out);
      }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tempo-nt-star svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] [data-tempo-starred="true"] .tempo-nt-star { opacity: 1; color: #f5b942; }
      ${lightUi} .sidebarModule[data-tempo-new-tracks-hero="true"] [data-tempo-starred="true"] .tempo-nt-star { color: #d97706; }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] [data-tempo-starred="true"] .tempo-nt-star svg { fill: currentColor; }
      ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tempo-nt-star:focus-visible { opacity: 1; outline: 2px solid var(--tempo-revamp-accent); outline-offset: 1px; }
      @media (hover: hover) and (pointer: fine) {
        ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tileGallery__sliderPanelSlide:hover .tempo-nt-star { opacity: 1; }
        ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tempo-nt-star:hover { transform: scale(1.12); color: #f5b942; }
      }
      @media (hover: none) {
        ${host} .sidebarModule[data-tempo-new-tracks-hero="true"] .tempo-nt-star { opacity: 0.85; }
      }
      ${host} .tempo-nt-controls {
        position: absolute;
        top: 12px;
        right: 16px;
        z-index: 4;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      ${host} .tempo-nt-starred-count {
        font-size: 11px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: #f5b942;
        padding: 3px 8px;
        border-radius: 999px;
        background: color-mix(in srgb, #f5b942 12%, transparent);
        border: 1px solid color-mix(in srgb, #f5b942 28%, transparent);
      }
      ${lightUi} .tempo-nt-starred-count { color: #b45309; background: color-mix(in srgb, #d97706 12%, transparent); border-color: color-mix(in srgb, #d97706 30%, transparent); }
      ${host} .tempo-nt-expand {
        height: 26px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--tempo-revamp-hairline-strong);
        background: var(--tempo-btn-bg);
        color: var(--tempo-revamp-ink);
        font-size: 11.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        transition: background-color 140ms var(--tempo-ease-out), transform 140ms var(--tempo-ease-out);
      }
      ${host} .tempo-nt-arrow {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        padding: 0;
        border: 1px solid var(--tempo-revamp-hairline-strong);
        border-radius: 999px;
        background: var(--tempo-btn-bg);
        color: var(--tempo-revamp-ink);
        cursor: pointer;
        transition: transform 140ms var(--tempo-ease-out), background-color 140ms var(--tempo-ease-out), opacity 140ms var(--tempo-ease-out);
      }
      ${host} .tempo-nt-arrow[hidden], ${host} .tempo-nt-expand[hidden], ${host} .tempo-nt-starred-count[hidden] { display: none !important; }
      ${host} .tempo-nt-arrow:disabled { opacity: 0.32; cursor: default; }
      ${host} .tempo-nt-arrow svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      ${host} :is(.tempo-nt-arrow, .tempo-nt-expand):not(:disabled):active { transform: scale(0.94); }
      @media (hover: hover) and (pointer: fine) {
        ${host} :is(.tempo-nt-arrow, .tempo-nt-expand):not(:disabled):hover { background: var(--tempo-btn-bg-hover); }
      }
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

      /* 16. MESSAGES (/messages): Studio Matte 2-Column Split-Pane Inbox */
      ${host} .l-container:has(.l-messages-left)::before,
      ${host} .l-container:has(.l-messages-left)::after {
        content: none !important;
        display: none !important;
      }
      @media (min-width: 900px) {
        ${host} .l-container:has(.l-messages-left) {
          display: grid !important;
          grid-template-columns: 332px minmax(0, 1fr) !important;
          gap: 20px !important;
          align-items: start !important;
        }
        ${host} .l-container:has(.l-messages-left) > .l-messages-left,
        ${host} .l-messages-left {
          grid-column: 1 !important;
          grid-row: 1 !important;
          position: sticky !important;
          top: 20px !important;
          left: auto !important;
          bottom: auto !important;
          width: 100% !important;
          height: calc(100dvh - 128px) !important;
          border-radius: var(--tempo-r-lg) !important;
          background: var(--tempo-card-bg) !important;
          border: 1px solid var(--tempo-revamp-hairline) !important;
          box-sizing: border-box !important;
          padding: 14px !important;
          overflow: hidden !important;
        }
        ${host} .l-messages-main {
          grid-column: 2 !important;
          grid-row: 1 !important;
          padding-left: 0 !important;
          min-width: 0 !important;
          width: 100% !important;
        }
      }
      @media (max-width: 1099px) and (min-width: 900px) {
        ${host} .l-messages-left { top: 70px !important; height: calc(100dvh - 178px) !important; }
      }
      @media (max-width: 899px) {
        ${host} .l-messages-left {
          position: static !important;
          width: 100% !important;
          height: auto !important;
          max-height: 360px !important;
          margin-bottom: 16px !important;
          border-radius: var(--tempo-r-lg) !important;
          background: var(--tempo-card-bg) !important;
          border: 1px solid var(--tempo-revamp-hairline) !important;
          padding: 12px !important;
          box-sizing: border-box !important;
        }
        ${host} .l-messages-main { padding-left: 0 !important; }
      }
      ${host} .inbox {
        position: relative !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        min-height: 0 !important;
      }
      ${host} .send-message-button-container {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        flex: none !important;
        padding: 2px 4px 12px !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
      }
      ${host} .inbox__listWrapper {
        position: relative !important;
        top: auto !important;
        bottom: auto !important;
        left: auto !important;
        right: auto !important;
        flex: 1 1 auto !important;
        min-height: 0 !important;
        padding: 8px 2px 4px !important;
        overflow-y: auto !important;
      }
      ${host} .inboxItem {
        border-radius: var(--tempo-r-md) !important;
        margin-bottom: 4px !important;
        border: 1px solid transparent !important;
        transition: background-color 140ms var(--tempo-ease-out), border-color 140ms var(--tempo-ease-out);
      }
      ${host} .inboxItem.active {
        background: var(--tempo-active-bg) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .inboxItem:hover { background: var(--tempo-btn-bg) !important; }
      }
      ${host} .conversationBadge {
        display: flex !important;
        align-items: center !important;
        padding: 10px 12px !important;
        gap: 10px !important;
      }
      ${host} .conversationBadge__content { flex: 1 1 auto !important; min-width: 0 !important; }
      ${host} .conversationBadge__top {
        display: flex !important;
        align-items: baseline !important;
        justify-content: space-between !important;
        gap: 8px !important;
        margin-bottom: 2px !important;
      }
      ${host} .conversationBadge__senderName, ${host} .conversationBadge__username { font-weight: 600 !important; color: var(--tempo-revamp-ink) !important; }
      ${host} .conversationBadge__time { font-size: 11.5px !important; font-variant-numeric: tabular-nums; color: var(--tempo-revamp-muted) !important; }
      ${host} .conversationBadge__dot, ${host} .conversationBadge__indicator { background-color: var(--tempo-revamp-accent) !important; }
      ${host} .conversation {
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: var(--tempo-r-lg) !important;
        padding: 0 22px 22px !important;
        min-height: calc(100dvh - 128px) !important;
        box-sizing: border-box !important;
      }
      ${host} .conversation__stickyHeader {
        position: sticky !important;
        top: 0 !important;
        left: auto !important;
        right: auto !important;
        width: auto !important;
        margin-inline: -22px !important;
        padding: 14px 22px !important;
        background: var(--tempo-card-bg) !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        box-shadow: none !important;
        z-index: 10 !important;
      }
      ${host} .conversation__messages { padding-top: 16px !important; }
      ${host} .conversationMessage {
        position: relative !important;
        padding: 12px 14px !important;
        margin-bottom: 8px !important;
        border-radius: var(--tempo-r-md) !important;
        background: color-mix(in srgb, var(--tempo-revamp-ink) 3%, transparent) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
      }
      ${host} .conversationMessage__time { position: absolute !important; top: 12px !important; right: 14px !important; font-size: 11.5px !important; font-variant-numeric: tabular-nums; color: var(--tempo-revamp-muted) !important; }
      ${host} .conversationMessage__body { color: var(--tempo-revamp-ink) !important; line-height: 1.5 !important; }
      ${host} .conversation__form, ${host} .composeMessage {
        margin-top: 16px !important;
        padding: 14px !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-input-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
      }
      ${host} :is(.conversation__form, .composeMessage) textarea {
        background: var(--tempo-revamp-ground) !important;
        border: 1px solid var(--tempo-revamp-border-input) !important;
        border-radius: var(--tempo-r-sm) !important;
        color: var(--tempo-revamp-ink) !important;
        padding: 10px 12px !important;
        box-sizing: border-box !important;
      }
      ${host} :is(.sc-button, button).composeMessage__sendButton {
        background: var(--tempo-revamp-accent) !important;
        color: var(--tempo-revamp-accent-fg) !important;
        border-color: transparent !important;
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

      /* One-shot container entrances (never animate items inside menus/dropdowns) */
      ${host} .playControls.m-visible { animation: tempo-dock-in 260ms var(--tempo-ease-drawer) both; }
      ${host} .queue { transform-origin: bottom right; animation: tempo-queue-in 220ms var(--tempo-ease-drawer) both; }
      ${host} :is(.dropdownContent, .moreActions, .headerMenu, .linkMenu, .autocomplete) {
        transform-origin: top left;
        animation: tempo-popover-in 170ms var(--tempo-ease-out) both;
      }
      ${host} .volume.expanded .volume__sliderWrapper {
        transform-origin: bottom center;
        animation: tempo-popover-in 170ms var(--tempo-ease-out) both;
      }
      ${host} :is(.modal__modal, .dialog) {
        transform-origin: center;
        animation: tempo-modal-in 210ms var(--tempo-ease-out) both;
      }

      /* Page Hero lead + subtle support overlap (<= 280ms total, never blocks interaction) */
      ${host} :is(.fullListenHero, .systemPlaylistHero, .profileHeader, .sidebarModule[data-tempo-new-tracks-hero="true"]),
      ${ui}[data-tempo-embedded="true"]:not([data-tempo-widget="true"]) section[aria-label="Track header"] {
        animation: tempo-rise-in 260ms var(--tempo-ease-out) both;
      }
      ${host} :is(.fullHero__artwork, .profileHeaderInfo) {
        animation: tempo-rise-in 220ms var(--tempo-ease-out) 50ms both;
      }

      /* Non-uniform shrinking-gap wave on first 4 Home shelves (<= 290ms total) */
      ${host} .mixedModularHome__item { animation: tempo-rise-in 230ms var(--tempo-ease-out) both; }
      ${host} .mixedModularHome__item:nth-child(2) { animation-delay: 45ms; }
      ${host} .mixedModularHome__item:nth-child(3) { animation-delay: 80ms; }
      ${host} .mixedModularHome__item:nth-child(4) { animation-delay: 105ms; }
      ${host} .mixedModularHome__item:nth-child(n+5) { animation-delay: 105ms; }

      /* Pointer-gated artwork micro-zoom & floating Play reveal (composite-only) */
      ${host} :is(.playableTile__artwork, .sound__artwork, .userBadgeListItem__artwork) :is(.image__full, .sc-artwork, img) {
        transition: transform 240ms var(--tempo-ease-out);
      }
      ${host} .playableTile__playButton {
        transition: transform 180ms var(--tempo-ease-out), opacity 160ms var(--tempo-ease-out);
      }
      ${host} .playbackTimeline__progressHandle {
        transition: transform 160ms var(--tempo-ease-out), opacity 150ms var(--tempo-ease-out);
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} .playableTile:hover .playableTile__artwork :is(.image__full, .sc-artwork, img) { transform: scale(1.035); }
        ${host} .userBadgeListItem:hover .userBadgeListItem__artwork :is(.image__full, .sc-artwork, img) { transform: scale(1.04); }
        ${host} .artistShortcutTile:hover .artistShortcutTile__avatar { transform: scale(1.06); }
        ${host} .soundList__item:hover .sound__artwork :is(.image__full, .sc-artwork, img) { transform: scale(1.03); }
        ${host} .tileGallery__sliderButton:hover { transform: scale(1.07); }
        ${host} .playbackTimeline__progressWrapper:hover .playbackTimeline__progressHandle { transform: scale(1.15); }
      }
      ${host} .tileGallery__sliderButton {
        transition: transform 160ms var(--tempo-ease-out), background-color 140ms var(--tempo-ease-out), border-color 140ms var(--tempo-ease-out);
      }
      ${host} .tileGallery__sliderButton:not(:disabled):active { transform: scale(0.94); }
      ${host} :is(.g-tabs-link, .tempo-rail-library__link, .inboxItem, .artistShortcutTile):not(:disabled):active { transform: scale(0.97); }

      /* Reduced-motion compliance: drop travel & entrance scaling, keep gentle fade + brief press */
      @media (prefers-reduced-motion: reduce) {
        ${ui} :is(
          .playControls.m-visible, .queue, .dropdownContent, .moreActions, .headerMenu, .linkMenu,
          .autocomplete, .volume.expanded .volume__sliderWrapper, .modal__modal, .dialog,
          .fullListenHero, .systemPlaylistHero, .profileHeader, .fullHero__artwork, .profileHeaderInfo,
          .mixedModularHome__item, .sidebarModule[data-tempo-new-tracks-hero="true"],
          section[aria-label="Track header"]
        ) {
          animation-name: tempo-fade-only !important;
          animation-duration: 140ms !important;
          animation-delay: 0ms !important;
        }
        ${host} :is(.playableTile:hover, .userBadgeListItem:hover, .artistShortcutTile:hover, .soundList__item:hover) :is(.image__full, .sc-artwork, img, .artistShortcutTile__avatar) {
          transform: none !important;
        }
      }

      /* Synchronized Liquid Glass surfaces when Oil Spill or layered background FX are active:
         Fixed floating chrome (Dock, Rail, Popovers, Settings) keeps live optical SVG backdrop-filter.
         Scrolling page cards sit over the already-smooth Oil Spill/Aurora canvas, so translucent
         specular glass tints + top light rims achieve the same frosted-glass look with ZERO per-card
         backdrop-filter GPU readbacks during scrolling! */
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
        .tileGallery__sliderButton.tileGallery__sliderButton,
        .tempo-nt-toggle,
        .tempo-nt-arrow
      ) {
        background: var(--tempo-revamp-glass-bar) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-bar) !important;
        border-color: var(--tempo-revamp-hairline-strong) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
      }
      ${host}:is([data-tempo-oil-spill="true"], [data-tempo-bg-fx="true"]) :is(
        .headerSearch__input,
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
        .headerSearch__input,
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
