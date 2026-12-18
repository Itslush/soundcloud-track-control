import { buildAccountCss } from './account-style.js';
import { buildTrackDetailCss } from './track-detail-style.js';
import { buildPlaylistCss } from './playlist-style.js';
import { buildTrackViewsCss } from './track-views-style.js';
import { expandRightmostIs } from './css-expand.js';
import { buildRevampDockCss } from './soundcloud-revamp-dock.js';
import { buildRevampPagesCss } from './soundcloud-revamp-pages.js';
import { buildRevampIconsCss } from './soundcloud-revamp-icons.js';
import { buildRevampNicheAndMotionCss } from './soundcloud-revamp-niche.js';
import { buildRevampExtrasCss } from './soundcloud-revamp-extras.js';

export function buildRevampCss(inFrame = false) {
  const ui = 'html[data-tempo-ui="modern"]';
  const host = `${ui}:not([data-tempo-embedded="true"])`;
  const lightUi = 'html[data-tempo-light-theme="true"][data-tempo-ui="modern"]';

  return expandRightmostIs(`
    @media (forced-colors: none) {
      /* 1. Studio Matte Design System + Selective Optical Liquid Glass (Dock & Popovers only) */
      ${ui} {
        --header-height: 54px;
        --tempo-revamp-surface: var(--tempo-page-surface, #161618);
        --tempo-revamp-ground: var(--tempo-page-ground, #0e0e10);
        --tempo-revamp-rail: color-mix(in srgb, var(--tempo-revamp-surface) 88%, var(--tempo-revamp-ground));
        --tempo-revamp-ink: var(--tempo-page-ink, #f4f4f6);
        --tempo-revamp-muted: var(--tempo-page-muted, #a4a4ad);
        --tempo-revamp-accent: var(--tempo-page-accent, #ff5500);
        --tempo-revamp-accent-fg: #0b0c10;
        --tempo-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
        --tempo-ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
        --tempo-ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
        --tempo-revamp-ease: var(--tempo-ease-out);

        /* Concentric radius scale (R-11) */
        --tempo-r-xs: 6px;
        --tempo-r-sm: 8px;
        --tempo-r-md: 12px;
        --tempo-r-lg: 16px;

        /* Structural hairlines & flat matte controls (zero glossy bevels or inset troughs) */
        --tempo-revamp-hairline: color-mix(in srgb, var(--tempo-revamp-ink) 9%, transparent);
        --tempo-revamp-hairline-strong: color-mix(in srgb, var(--tempo-revamp-ink) 15%, transparent);
        --tempo-revamp-border-input: color-mix(in srgb, var(--tempo-revamp-ink) 22%, transparent);
        --tempo-btn-bg: color-mix(in srgb, var(--tempo-revamp-ink) 7%, transparent);
        --tempo-btn-bg-hover: color-mix(in srgb, var(--tempo-revamp-ink) 12%, transparent);
        --tempo-active-bg: color-mix(in srgb, var(--tempo-revamp-ink) 11%, transparent);
        --tempo-input-bg: color-mix(in srgb, var(--tempo-revamp-ink) 4.5%, var(--tempo-revamp-ground));
        --tempo-card-bg: color-mix(in srgb, var(--tempo-revamp-surface) 96%, var(--tempo-revamp-ground));
        --tempo-card-bg-hover: color-mix(in srgb, var(--tempo-revamp-ink) 4.5%, var(--tempo-revamp-surface));

        /* Apple Music borderless dock Play/Pause glyph (no stark white circle) */
        --tempo-play-bg: transparent;
        --tempo-play-fg: var(--tempo-revamp-ink);

        /* 4 selectable charles-liquid-glass optical presets (scaled live by --tempo-glass-i: 0..2) */
        --tempo-bar-alpha: 58%;
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) var(--tempo-bar-alpha), transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 64%, transparent);
        --tempo-revamp-glass-card: color-mix(in srgb, var(--tempo-revamp-surface) 54%, transparent);
        --tempo-revamp-glass-rail: color-mix(in srgb, var(--tempo-revamp-rail) 68%, transparent);
        --tempo-revamp-filter-bar-css: blur(calc(14px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-bar: blur(calc(14px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel-css: blur(calc(16px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: blur(calc(16px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-card: blur(calc(8px * var(--tempo-glass-i, 1))) saturate(calc(100% + 28% * var(--tempo-glass-i, 1)));
        --tempo-revamp-rim: rgb(255 255 255 / 16%);
        --tempo-revamp-shadow-dock: inset 0 1px 0 var(--tempo-revamp-rim), 0 14px 36px rgb(0 0 0 / 48%), 0 2px 8px rgb(0 0 0 / 28%);
        --tempo-revamp-shadow-popover: inset 0 1px 0 var(--tempo-revamp-rim), 0 18px 44px rgb(0 0 0 / 48%), 0 3px 10px rgb(0 0 0 / 24%);
        --tempo-revamp-ambient-alpha: 0.22;
        --tempo-revamp-ambient-alpha-2: 0.12;

        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        scroll-padding-top: 24px;
        scroll-padding-bottom: 108px;
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      ${ui}[data-tempo-optics="svg"] {
        --tempo-revamp-filter-bar: url(#tempo-crystal-bar) blur(calc(5.5px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: url(#tempo-crystal-panel) blur(calc(7px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
      }
      ${ui}[data-tempo-glass="prism"] {
        --tempo-bar-alpha: 20%;
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 28%, transparent);
        --tempo-revamp-glass-card: color-mix(in srgb, var(--tempo-revamp-surface) 24%, transparent);
        --tempo-revamp-glass-rail: color-mix(in srgb, var(--tempo-revamp-rail) 30%, transparent);
        --tempo-revamp-rim: rgb(255 255 255 / 44%);
        --tempo-revamp-shadow-dock: inset 0 1px 0 rgb(255 255 255 / 48%), inset 0 0 0 1px rgb(255 255 255 / 14%), 0 16px 40px rgb(0 0 0 / 38%), 0 2px 8px rgb(0 0 0 / 22%);
        --tempo-revamp-shadow-popover: inset 0 1px 0 rgb(255 255 255 / 48%), inset 0 0 0 1px rgb(255 255 255 / 14%), 0 20px 48px rgb(0 0 0 / 42%), 0 3px 10px rgb(0 0 0 / 20%);
        --tempo-revamp-filter-bar-css: blur(calc(1.2px * var(--tempo-glass-i, 1))) saturate(calc(100% + 40% * var(--tempo-glass-i, 1))) contrast(1.04);
        --tempo-revamp-filter-bar: blur(calc(1.2px * var(--tempo-glass-i, 1))) saturate(calc(100% + 40% * var(--tempo-glass-i, 1))) contrast(1.04);
        --tempo-revamp-filter-panel-css: blur(calc(1.5px * var(--tempo-glass-i, 1))) saturate(calc(100% + 40% * var(--tempo-glass-i, 1))) contrast(1.04);
        --tempo-revamp-filter-panel: blur(calc(1.5px * var(--tempo-glass-i, 1))) saturate(calc(100% + 40% * var(--tempo-glass-i, 1))) contrast(1.04);
        --tempo-revamp-filter-card: blur(calc(2px * var(--tempo-glass-i, 1))) saturate(calc(100% + 28% * var(--tempo-glass-i, 1)));
      }
      ${ui}[data-tempo-optics="svg"][data-tempo-glass="prism"] {
        --tempo-revamp-filter-bar: blur(calc(0.5px * var(--tempo-glass-i, 1))) url(#tempo-prism-dock) saturate(calc(100% + 35% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: blur(calc(0.6px * var(--tempo-glass-i, 1))) url(#tempo-prism-panel) saturate(calc(100% + 35% * var(--tempo-glass-i, 1)));
      }
      ${ui}[data-tempo-glass="dome"] {
        --tempo-bar-alpha: 60%;
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 66%, transparent);
        --tempo-revamp-glass-card: color-mix(in srgb, var(--tempo-revamp-surface) 58%, transparent);
        --tempo-revamp-glass-rail: color-mix(in srgb, var(--tempo-revamp-rail) 72%, transparent);
        --tempo-revamp-rim: rgb(255 255 255 / 22%);
        --tempo-revamp-filter-bar-css: blur(calc(24px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-bar: blur(calc(24px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel-css: blur(calc(26px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: blur(calc(26px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
      }
      ${ui}[data-tempo-optics="svg"][data-tempo-glass="dome"] {
        --tempo-revamp-filter-bar: url(#tempo-dome-bar) blur(calc(6px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: url(#tempo-dome-panel) blur(calc(6.5px * var(--tempo-glass-i, 1))) saturate(calc(100% + 65% * var(--tempo-glass-i, 1)));
      }
      ${ui}[data-tempo-glass="frost"] {
        --tempo-bar-alpha: 56%;
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 62%, transparent);
        --tempo-revamp-glass-card: color-mix(in srgb, var(--tempo-revamp-surface) 54%, transparent);
        --tempo-revamp-glass-rail: color-mix(in srgb, var(--tempo-revamp-rail) 68%, transparent);
        --tempo-revamp-filter-bar-css: blur(calc(20px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-bar: blur(calc(20px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel-css: blur(calc(20px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: blur(calc(20px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
      }
      ${ui}[data-tempo-optics="svg"][data-tempo-glass="frost"] {
        --tempo-revamp-filter-bar: blur(calc(20px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
        --tempo-revamp-filter-panel: blur(calc(20px * var(--tempo-glass-i, 1))) saturate(calc(100% + 70% * var(--tempo-glass-i, 1)));
      }
      ${lightUi} {
        --tempo-revamp-accent-fg: #ffffff;
        --tempo-revamp-rail: color-mix(in srgb, var(--tempo-revamp-surface) 94%, var(--tempo-revamp-ground));
        --tempo-revamp-hairline: color-mix(in srgb, var(--tempo-revamp-ink) 9%, transparent);
        --tempo-revamp-hairline-strong: color-mix(in srgb, var(--tempo-revamp-ink) 15%, transparent);
        --tempo-revamp-border-input: color-mix(in srgb, var(--tempo-revamp-ink) 26%, transparent);
        --tempo-btn-bg: color-mix(in srgb, var(--tempo-revamp-ink) 5.5%, transparent);
        --tempo-btn-bg-hover: color-mix(in srgb, var(--tempo-revamp-ink) 10%, transparent);
        --tempo-active-bg: color-mix(in srgb, var(--tempo-revamp-ink) 8%, transparent);
        --tempo-input-bg: color-mix(in srgb, var(--tempo-revamp-surface) 100%, #ffffff);
        --tempo-card-bg: var(--tempo-revamp-surface);
        --tempo-card-bg-hover: color-mix(in srgb, var(--tempo-revamp-ink) 3%, var(--tempo-revamp-surface));
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) calc(var(--tempo-bar-alpha) + 8%), transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 72%, transparent);
        --tempo-revamp-glass-card: color-mix(in srgb, var(--tempo-revamp-surface) 68%, transparent);
        --tempo-revamp-glass-rail: color-mix(in srgb, var(--tempo-revamp-rail) 78%, transparent);
        --tempo-revamp-rim: rgb(255 255 255 / 80%);
        --tempo-revamp-shadow-dock: inset 0 1px 0 var(--tempo-revamp-rim), 0 12px 32px rgb(15 23 42 / 14%), 0 2px 6px rgb(15 23 42 / 8%);
        --tempo-revamp-shadow-popover: inset 0 1px 0 var(--tempo-revamp-rim), 0 16px 38px rgb(15 23 42 / 14%), 0 3px 8px rgb(15 23 42 / 8%);
        --tempo-revamp-ambient-alpha: 0.14;
        --tempo-revamp-ambient-alpha-2: 0.08;
      }

      /* Native SoundCloud theme: follow SoundCloud's real active Dark vs Light mode on body */
      ${ui}:not([data-tempo-appearance]) body.theme-dark,
      ${ui}:not([data-tempo-appearance]).mui-theme-dark body {
        --tempo-revamp-ground: #111113;
        --tempo-revamp-surface: #18181b;
        --tempo-revamp-rail: #141416;
        --tempo-revamp-ink: #f4f4f6;
        --tempo-revamp-muted: #a1a1aa;
        --tempo-revamp-accent: var(--tempo-page-accent, #ff5500);
        --tempo-card-bg: #18181b;
        --tempo-card-bg-hover: color-mix(in srgb, #f4f4f6 4.5%, #18181b);
        --tempo-input-bg: #141417;
      }
      ${ui}:not([data-tempo-appearance]):not(.mui-theme-dark) body:not(.theme-dark) {
        --tempo-revamp-ground: #f5f5f7;
        --tempo-revamp-surface: #ffffff;
        --tempo-revamp-rail: #fafafc;
        --tempo-revamp-ink: #121212;
        --tempo-revamp-muted: #59595e;
        --tempo-revamp-accent: var(--tempo-page-accent, #b23c00);
        --tempo-revamp-accent-fg: #ffffff;
        --tempo-revamp-hairline: color-mix(in srgb, var(--tempo-revamp-ink) 9%, transparent);
        --tempo-revamp-hairline-strong: color-mix(in srgb, var(--tempo-revamp-ink) 15%, transparent);
        --tempo-revamp-border-input: color-mix(in srgb, var(--tempo-revamp-ink) 26%, transparent);
        --tempo-btn-bg: color-mix(in srgb, var(--tempo-revamp-ink) 5.5%, transparent);
        --tempo-btn-bg-hover: color-mix(in srgb, var(--tempo-revamp-ink) 10%, transparent);
        --tempo-active-bg: color-mix(in srgb, var(--tempo-revamp-ink) 8%, transparent);
        --tempo-input-bg: #ffffff;
        --tempo-card-bg: #ffffff;
        --tempo-card-bg-hover: color-mix(in srgb, var(--tempo-revamp-ink) 3%, #ffffff);
        --tempo-play-fg: var(--tempo-revamp-ink);
        --tempo-revamp-glass-bar: color-mix(in srgb, #ffffff calc(var(--tempo-bar-alpha) + 20%), transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, #ffffff 93%, transparent);
        --tempo-revamp-rim: rgb(255 255 255 / 80%);
        --tempo-revamp-shadow-dock: inset 0 1px 0 var(--tempo-revamp-rim), 0 12px 32px rgb(15 23 42 / 14%), 0 2px 6px rgb(15 23 42 / 8%);
        --tempo-revamp-shadow-popover: inset 0 1px 0 var(--tempo-revamp-rim), 0 16px 38px rgb(15 23 42 / 14%), 0 3px 8px rgb(15 23 42 / 8%);
        --tempo-revamp-ambient-alpha: 0.14;
        --tempo-revamp-ambient-alpha-2: 0.08;
      }

      /* Hide page scrollbar cleanly while animated scroll handles navigation */
      ${ui}, ${ui} body {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      ${ui}::-webkit-scrollbar, ${ui} body::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
      ${ui} body::selection {
        background: color-mix(in srgb, var(--tempo-revamp-accent) 30%, transparent);
        color: var(--tempo-revamp-ink);
      }
      ${ui} :is(input, textarea) { caret-color: var(--tempo-revamp-accent); }
      ${ui} :is(.header, .dropdownContent__main, .inbox__listWrapper, .queue__scrollable, .searchOptions__scrollable, .autocomplete, .modal__modal, .dialog)::-webkit-scrollbar { width: 6px; height: 6px; }
      ${ui} :is(.header, .dropdownContent__main, .inbox__listWrapper, .queue__scrollable, .searchOptions__scrollable, .autocomplete, .modal__modal, .dialog)::-webkit-scrollbar-track { background: transparent; }
      ${ui} :is(.header, .dropdownContent__main, .inbox__listWrapper, .queue__scrollable, .searchOptions__scrollable, .autocomplete, .modal__modal, .dialog)::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, var(--tempo-revamp-ink) 18%, transparent);
        border-radius: 999px;
      }
      ${ui} :is(a, button, input, textarea, select, [tabindex]):is(:focus, :focus-visible) {
        outline: none !important;
      }
      @media (forced-colors: active) {
        ${ui} :is(a, button, input, textarea, select, [tabindex]):focus-visible {
          outline: 2px solid Highlight !important;
          outline-offset: 2px !important;
        }
      }

      /* 2. Full-Width App Shell + Persistent Fluid Left Studio Rail (> 560px) */
      ${host} {
        --header-height: 0px;
        --tempo-rail-w: 224px;
      }
      @media (max-width: 1079px) {
        ${host} { --tempo-rail-w: 192px; }
      }
      @media (max-width: 759px) {
        ${host} { --tempo-rail-w: 164px; }
      }
      ${host} body {
        width: 100% !important;
        box-sizing: border-box !important;
        overflow-x: clip;
      }
      ${host}[data-tempo-ambient="true"] body {
        background-image:
          radial-gradient(ellipse 70% 340px at 30% 0, rgba(var(--tempo-ambient-rgb, var(--tempo-theme-wash, var(--tempo-page-accent-rgb, 255,85,0))), 0.06), transparent 72%);
        background-repeat: no-repeat;
      }
      ${ui} :is(.sc-border-light-right, .sc-border-light-bottom, .sc-border-light-top, .sc-border-light) {
        border-color: var(--tempo-revamp-hairline) !important;
      }

      @media (min-width: 561px) and (min-height: 431px) {
        ${host} body { padding-left: var(--tempo-rail-w, 224px) !important; }
        ${host} .l-container:not(.header__inner):not(.playControls__wrapper) {
          width: 100% !important;
          max-width: 1680px !important;
          min-width: 0 !important;
          margin-inline: auto !important;
          padding-inline: clamp(14px, 2.2vw, 28px) !important;
          box-sizing: border-box !important;
        }
        ${host} .l-container.l-content { padding-top: 20px !important; }
        ${host} .l-main .l-content { width: auto !important; max-width: none !important; min-width: 0 !important; margin: 0 !important; padding: 0 !important; }
        /* Flush full-height Webi track iframe with zero top blank strip */
        ${host} body:has(> .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden)) {
          grid-template-rows: 0 minmax(0, 1fr) !important;
          height: 100dvh !important;
        }
        ${host} body:has(> .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden)) > #app {
          height: 0 !important;
          min-height: 0 !important;
          overflow: visible !important;
        }
        ${host} body:has(> .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden)) #content { display: none !important; }
        ${host} body:has(> .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden)) #app :is(.l-container.l-content, .l-listen-wrapper, .l-main) {
          padding-top: 0 !important;
          padding-bottom: 0 !important;
        }
        ${host} .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden) {
          height: 100% !important;
          background: transparent !important;
        }

        /* Optical Glass Left Studio Rail (persists gracefully down to 561px — never strips Search or '...') */
        ${host} .header.header {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          bottom: 0 !important;
          right: auto !important;
          width: var(--tempo-rail-w, 224px) !important;
          height: 100dvh !important;
          border-radius: 0 !important;
          border: 0 !important;
          border-right: 1px solid var(--tempo-revamp-hairline-strong) !important;
          background: var(--tempo-revamp-glass-rail) !important;
          -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
          backdrop-filter: var(--tempo-revamp-filter-panel) !important;
          box-shadow: inset -1px 0 0 var(--tempo-revamp-rim) !important;
          z-index: 80 !important;
        }
        ${host}[data-tempo-solid-player="true"] .header.header {
          background: var(--tempo-revamp-rail) !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
          box-shadow: none !important;
        }
        ${host} .header__inner.header__inner {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 14px !important;
          width: 100% !important;
          max-width: none !important;
          min-width: 0 !important;
          height: 100% !important;
          padding: 16px 12px 14px !important;
          box-sizing: border-box !important;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
        }
        ${host} .header__left {
          order: -3;
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 14px !important;
          width: 100% !important;
          background: transparent !important;
        }
        ${host} :is(.header__left, .header__middle, .header__right) { flex-shrink: 0 !important; }
        ${host} .header__logo { width: 100% !important; float: none !important; padding: 0 10px !important; margin: 0 !important; box-sizing: border-box !important; }
        ${host} .header__logoLink {
          height: 30px !important;
          width: auto !important;
          max-width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          background-color: transparent !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-start !important;
          color: var(--tempo-revamp-ink) !important;
          overflow: visible !important;
        }
        ${host} .header__logoLink svg {
          display: block !important;
          height: 22px !important;
          width: auto !important;
          max-width: 100% !important;
          color: var(--tempo-revamp-ink) !important;
        }
        ${host} .header__logoLink svg path { fill: currentColor !important; }
        ${host} .header__navWrapper { width: 100% !important; float: none !important; }
        ${host} .header__left .header__navMenu {
          float: none !important;
          width: 100% !important;
          box-sizing: border-box !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 2px !important;
          padding: 0 !important;
          margin: 0 !important;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
        }
        ${host} .header__left .header__navMenu > li { width: 100% !important; float: none !important; margin: 0 !important; }
        ${host} .header__left .header__navMenu > li > a {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 10px !important;
          width: 100% !important;
          min-height: 36px !important;
          height: auto !important;
          line-height: 1.25 !important;
          margin: 0 !important;
          padding: 8px 10px !important;
          box-sizing: border-box !important;
          border: 0 !important;
          border-radius: var(--tempo-r-sm) !important;
          background: transparent !important;
          box-shadow: none !important;
          font-size: 13.5px !important;
          font-weight: 600 !important;
          color: var(--tempo-revamp-muted) !important;
          transition: transform 110ms var(--tempo-revamp-ease);
        }
        @media (hover: hover) {
          ${host} .header__left .header__navMenu > li > a:hover {
            color: var(--tempo-revamp-ink) !important;
            background: var(--tempo-btn-bg) !important;
          }
        }
        ${host} .header__left .header__navMenu > li > a.selected {
          background: var(--tempo-active-bg) !important;
          color: var(--tempo-revamp-ink) !important;
          box-shadow: none !important;
        }
        ${host} .header__left .header__navMenu > li > a:not(:disabled):active { transform: scale(0.97); }

        /* Search right under Primary Nav */
        ${host} .header__middle {
          order: -2;
          width: 100% !important;
          flex: none !important;
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
        }
        ${host} .header__search, ${host} .headerSearch {
          position: relative !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          float: none !important;
          box-sizing: border-box !important;
        }
        ${host} .headerSearch__input {
          width: 100% !important;
          height: 34px !important;
          border-radius: var(--tempo-r-sm) !important;
          padding: 0 12px 0 34px !important;
          border: 1px solid color-mix(in srgb, var(--tempo-revamp-ink) 12%, transparent) !important;
          background: color-mix(in srgb, var(--tempo-revamp-ink) 6.5%, transparent) !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
          box-shadow: inset 0 1px 0 color-mix(in srgb, #ffffff 8%, transparent) !important;
          color: var(--tempo-revamp-ink) !important;
          font-size: 13px !important;
          font-weight: 450 !important;
          letter-spacing: -0.005em !important;
          outline: none !important;
          box-sizing: border-box !important;
          transition:
            background-color 160ms var(--tempo-ease-out),
            border-color 160ms var(--tempo-ease-out),
            box-shadow 160ms var(--tempo-ease-out) !important;
        }
        ${host} .headerSearch__input::placeholder {
          color: var(--tempo-revamp-muted) !important;
          opacity: 0.72 !important;
        }
        ${host} .headerSearch__input::-webkit-search-cancel-button {
          cursor: pointer;
          opacity: 0.52;
          filter: grayscale(1) brightness(1.8);
          transition: opacity 140ms var(--tempo-ease-out);
        }
        ${host} .headerSearch__input::-webkit-search-cancel-button:hover {
          opacity: 0.9;
        }
        ${lightUi} .headerSearch__input {
          border-color: color-mix(in srgb, var(--tempo-revamp-ink) 12%, transparent) !important;
          background: rgb(255 255 255 / 66%) !important;
          box-shadow: inset 0 1px 0 rgb(255 255 255 / 88%) !important;
        }
        ${lightUi} .headerSearch__input::-webkit-search-cancel-button {
          filter: grayscale(1) opacity(0.55);
        }
        ${host} .headerSearch__input:hover {
          border-color: color-mix(in srgb, var(--tempo-revamp-ink) 20%, transparent) !important;
          background: color-mix(in srgb, var(--tempo-revamp-ink) 9.5%, transparent) !important;
        }
        ${lightUi} .headerSearch__input:hover {
          background: rgb(255 255 255 / 84%) !important;
        }
        ${host} .headerSearch__input:is(:focus, :focus-visible) {
          outline: none !important;
          border-color: color-mix(in srgb, var(--tempo-revamp-ink) 28%, transparent) !important;
          background: color-mix(in srgb, var(--tempo-revamp-ink) 11.5%, transparent) !important;
          box-shadow:
            inset 0 1px 0 color-mix(in srgb, #ffffff 12%, transparent),
            0 4px 16px rgb(0 0 0 / 24%) !important;
        }
        ${lightUi} .headerSearch__input:is(:focus, :focus-visible) {
          border-color: color-mix(in srgb, var(--tempo-revamp-ink) 24%, transparent) !important;
          background: #ffffff !important;
          box-shadow:
            inset 0 1px 0 #ffffff,
            0 4px 14px rgb(15 23 42 / 9%) !important;
        }
        ${host} .headerSearch__submit {
          position: absolute !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          top: 50% !important;
          left: 9px !important;
          right: auto !important;
          transform: translateY(-50%) !important;
          width: 20px !important;
          height: 20px !important;
          margin: 0 !important;
          padding: 0 !important;
          border: 0 !important;
          border-radius: var(--tempo-r-xs) !important;
          line-height: 0 !important;
          background: transparent !important;
          color: var(--tempo-revamp-muted) !important;
          opacity: 0.8 !important;
          outline: none !important;
          transition:
            color 140ms var(--tempo-ease-out),
            opacity 140ms var(--tempo-ease-out) !important;
        }
        ${host} .headerSearch:is(:hover, :focus-within) .headerSearch__submit {
          color: var(--tempo-revamp-ink) !important;
          opacity: 1 !important;
        }
        ${host} .header__search .autocomplete { left: 0 !important; width: 340px !important; z-index: 200 !important; }

        /* 1-Click Logged-in Library Quick-Jumps (eliminates dead sidebar void) */
        ${host} .tempo-rail-library {
          order: -1;
          display: flex;
          flex-direction: column;
          flex: 0 1 auto;
          min-height: 0;
          overflow-y: auto;
          gap: 4px;
          padding-top: 12px;
          border-top: 1px solid var(--tempo-revamp-hairline);
        }
        ${host} .tempo-rail-library__heading {
          padding: 0 10px 4px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--tempo-revamp-muted);
        }
        ${host} .tempo-rail-library__list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          gap: 1px;
        }
        ${host} .tempo-rail-library__link {
          display: flex;
          box-sizing: border-box;
          align-items: center;
          gap: 10px;
          min-height: 32px;
          padding: 6px 10px;
          border-radius: var(--tempo-r-sm);
          font-size: 13px;
          font-weight: 500;
          color: var(--tempo-revamp-muted);
          text-decoration: none;
        }
        @media (hover: hover) {
          ${host} .tempo-rail-library__link:hover {
            color: var(--tempo-revamp-ink);
            background: var(--tempo-btn-bg);
          }
        }
        ${host} .tempo-rail-library__link.is-active {
          color: var(--tempo-revamp-ink);
          background: var(--tempo-active-bg);
          font-weight: 600;
        }

        /* Cohesive Logged-in & Logged-out Sidebar Footer (kills bare text & 200px '...' bar) */
        ${host} .header__right {
          margin-top: auto !important;
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          gap: 6px !important;
          padding-top: 12px !important;
          border-top: 1px solid var(--tempo-revamp-hairline) !important;
          width: 100% !important;
          background: transparent !important;
        }
        ${host} .header__right > :is(.header__upsellWrapper, .header__forArtistsButton, .header__soundInput, .header__upload, .header__loginMenu) {
          float: none !important;
          flex: 1 0 100% !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          height: auto !important;
          box-sizing: border-box !important;
        }
        ${host} .header__upsellWrapper { display: flex !important; flex-direction: column !important; gap: 4px !important; }
        ${host} .header__right :is(.header__creatorUpsell, .header__fanUpsell, .header__forArtistsButton, .uploadButton),
        ${host} .header__right .header__upload > a {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 9px !important;
          width: 100% !important;
          min-height: 32px !important;
          height: 32px !important;
          margin: 0 !important;
          padding: 0 10px !important;
          box-sizing: border-box !important;
          border-radius: var(--tempo-r-sm) !important;
          border: 1px solid transparent !important;
          background: transparent !important;
          box-shadow: none !important;
          color: var(--tempo-revamp-muted) !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          line-height: 1.2 !important;
          text-align: left !important;
        }
        ${host} .header__right :is(.uploadButton, .header__upload > a) {
          background: var(--tempo-btn-bg) !important;
          border-color: var(--tempo-revamp-hairline) !important;
          color: var(--tempo-revamp-ink) !important;
          font-weight: 600 !important;
        }
        ${host} .header__right a:is(.header__creatorUpsell, .header__fanUpsell) {
          color: var(--tempo-revamp-accent) !important;
          font-weight: 600 !important;
        }
        @media (hover: hover) {
          ${host} .header__right :is(.header__creatorUpsell, .header__fanUpsell, .header__forArtistsButton, .uploadButton, .header__upload a):hover {
            background: var(--tempo-btn-bg-hover) !important;
            color: var(--tempo-revamp-ink) !important;
            border-color: var(--tempo-revamp-hairline-strong) !important;
          }
        }
        ${host} .header__loginMenu {
          display: flex !important;
          flex-wrap: nowrap !important;
          gap: 6px !important;
        }
        ${host} .header__loginMenu > :is(button, a) {
          flex: 1 1 auto !important;
          min-width: 0 !important;
          height: 32px !important;
          margin: 0 !important;
          padding: 0 10px !important;
          box-sizing: border-box !important;
          border-radius: var(--tempo-r-sm) !important;
          font-size: 12.5px !important;
          white-space: nowrap !important;
          justify-content: center !important;
        }

        /* Single-Row Compact Account Bar: [Avatar + Name] [Bell] [Mail] [...] */
        ${host} .header__userNav {
          float: none !important;
          flex: 1 1 auto !important;
          min-width: 0 !important;
          width: auto !important;
          display: flex !important;
          align-items: center !important;
          gap: 2px !important;
          margin: 4px 0 0 !important;
          padding: 0 !important;
        }
        ${host} .header__userNavUsernameButton {
          flex: 1 1 auto !important;
          min-width: 0 !important;
          height: 32px !important;
          padding: 0 6px !important;
          margin: 0 !important;
          border-radius: var(--tempo-r-sm) !important;
          display: flex !important;
          align-items: center !important;
          gap: 8px !important;
          color: var(--tempo-revamp-ink) !important;
        }
        ${host} .header__userNavAvatar { flex: none !important; margin: 0 !important; }
        ${host} .header__userNavUsername {
          display: block !important;
          min-width: 0 !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
          font-size: 12.5px !important;
          font-weight: 600 !important;
          color: var(--tempo-revamp-ink) !important;
        }
        ${host} :is(.header__userNavActivitiesButton, .header__userNavMessagesButton) {
          flex: none !important;
          width: 30px !important;
          height: 30px !important;
          padding: 0 !important;
          margin: 0 !important;
          border-radius: var(--tempo-r-sm) !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          color: var(--tempo-revamp-muted) !important;
        }
        ${host} .header__right > ul.header__navMenu {
          float: none !important;
          flex: none !important;
          width: auto !important;
          margin: 4px 0 0 !important;
          padding: 0 !important;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
        }
        ${host} .header__right > ul.header__navMenu > li { width: auto !important; margin: 0 !important; }
        ${host} .header__moreButton {
          width: 30px !important;
          height: 30px !important;
          padding: 0 !important;
          margin: 0 !important;
          border-radius: var(--tempo-r-sm) !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          color: var(--tempo-revamp-muted) !important;
          background: transparent !important;
        }
        @media (hover: hover) {
          ${host} :is(.header__userNavUsernameButton, .header__userNavActivitiesButton, .header__userNavMessagesButton, .header__moreButton):hover {
            background: var(--tempo-btn-bg) !important;
            color: var(--tempo-revamp-ink) !important;
          }
        }
      }

      /* Graceful slim-rail scaling (561px - 1079px): preserves Search, Library, and '...' menu cleanly */
      @media (min-width: 561px) and (max-width: 1079px) and (min-height: 431px) {
        ${host} .header__inner.header__inner { padding: 14px 10px 12px !important; gap: 10px !important; }
        ${host} .header__left .header__navMenu > li > a { padding: 7px 8px !important; font-size: 13px !important; gap: 8px !important; }
        ${host} .headerSearch__input { height: 30px !important; padding: 0 10px 0 29px !important; font-size: 12.5px !important; }
        ${host} .headerSearch__submit { left: 7px !important; width: 18px !important; height: 18px !important; }
        ${host} .tempo-rail-library__link { padding: 5px 8px; font-size: 12.5px; gap: 8px; }
        ${host} .header__userNavUsername { display: none !important; }
        ${host} .header__userNavUsernameButton { flex: 0 0 auto !important; padding: 0 4px !important; }
        ${host} .header__userNav { justify-content: space-between !important; }
      }
      @media (min-width: 561px) and (max-width: 759px) and (min-height: 431px) {
        ${host} .header__inner.header__inner { padding: 12px 8px 10px !important; gap: 8px !important; }
        ${host} .header__logo { padding: 0 6px !important; }
        ${host} .header__right > :is(.header__upsellWrapper, .header__forArtistsButton) { display: none !important; }
      }

      /* Modern CSS Grid 2-column page layout (336px right rail fits Webi Insights cleanly) */
      ${host} :is(.l-container.l-content, .l-listen-wrapper, .l-main) { padding-bottom: var(--tempo-dock-clearance, 120px); }
      @media (max-width: 1419px) {
        ${host} { --tempo-dock-clearance: 164px; scroll-padding-bottom: var(--tempo-dock-clearance); }
      }
      @media (max-width: 779px) {
        ${host} { --tempo-dock-clearance: 196px; }
      }
      ${host} .l-fluid-fixed {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) 336px !important;
        gap: 28px !important;
        align-items: start !important;
        width: 100% !important;
        min-width: 0 !important;
      }
      ${host} .l-fluid-fixed > .l-main { width: auto !important; min-width: 0 !important; margin-inline: 0 !important; padding-inline: 0 !important; border-right: 0 !important; }
      ${host} .l-fluid-fixed > .l-sidebar-right { position: sticky !important; top: 20px !important; right: auto !important; bottom: auto !important; width: auto !important; min-width: 0 !important; margin: 0 !important; float: none !important; }
      @media (max-width: 1099px) {
        ${host} .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) 300px !important; gap: 22px !important; }
        ${host} .l-fluid-fixed > .l-sidebar-right { top: 70px !important; }
      }
      @media (max-width: 980px) {
        ${host} .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) !important; gap: 20px !important; }
        ${host} .l-fluid-fixed > .l-sidebar-right { position: static !important; top: auto !important; }
      }

      ${buildRevampDockCss(lightUi, host)}
      ${buildRevampPagesCss(ui, lightUi, host)}
      ${buildRevampNicheAndMotionCss(ui, lightUi, host)}
      ${buildRevampExtrasCss(ui, lightUi, host)}
      ${buildRevampIconsCss(ui)}
      ${buildTrackDetailCss(ui, host, inFrame)}
      ${buildAccountCss(host)}
      ${buildPlaylistCss(host)}
      ${buildTrackViewsCss(host)}
    }
  `);
}
