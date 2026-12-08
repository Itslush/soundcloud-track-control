import { lightThemeSelector } from './soundcloud-themes.js';
import { buildRevampDockCss } from './soundcloud-revamp-dock.js';
import { buildRevampPagesCss } from './soundcloud-revamp-pages.js';
import { buildRevampIconsCss } from './soundcloud-revamp-icons.js';
import { buildRevampNicheAndMotionCss } from './soundcloud-revamp-niche.js';

export function buildRevampCss() {
  const ui = 'html[data-tempo-ui="modern"]';
  const host = `${ui}:not([data-tempo-embedded="true"])`;
  const lightUi = `${lightThemeSelector('data-tempo-appearance')}[data-tempo-ui="modern"]`;

  return `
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

        /* 4 selectable charles-liquid-glass optical presets (Dock & Floating Popovers ONLY) */
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) 80%, transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 90%, transparent);
        --tempo-revamp-filter-bar-css: blur(12px) saturate(145%);
        --tempo-revamp-filter-bar: blur(12px) saturate(145%);
        --tempo-revamp-filter-panel-css: blur(14px) saturate(145%);
        --tempo-revamp-filter-panel: blur(14px) saturate(145%);
        --tempo-revamp-rim: rgb(255 255 255 / 7%);
        --tempo-revamp-shadow-dock: inset 0 1px 0 var(--tempo-revamp-rim), 0 14px 36px rgb(0 0 0 / 48%), 0 2px 8px rgb(0 0 0 / 28%);
        --tempo-revamp-shadow-popover: inset 0 1px 0 var(--tempo-revamp-rim), 0 18px 44px rgb(0 0 0 / 48%), 0 3px 10px rgb(0 0 0 / 24%);
        --tempo-revamp-ambient-alpha: 0.22;
        --tempo-revamp-ambient-alpha-2: 0.12;

        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        scroll-padding-top: 68px;
        scroll-padding-bottom: 108px;
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--tempo-revamp-ink) 20%, transparent) transparent;
      }
      ${ui}[data-tempo-optics="svg"] {
        --tempo-revamp-filter-bar: url(#tempo-crystal-bar) blur(3.5px) saturate(145%);
        --tempo-revamp-filter-panel: url(#tempo-crystal-panel) blur(6px) saturate(145%);
      }
      ${ui}[data-tempo-glass="prism"] {
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) 72%, transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 82%, transparent);
        --tempo-revamp-filter-bar-css: blur(3px) saturate(170%) contrast(1.04);
        --tempo-revamp-filter-bar: blur(3px) saturate(170%) contrast(1.04);
        --tempo-revamp-filter-panel-css: blur(4px) saturate(165%) contrast(1.04);
        --tempo-revamp-filter-panel: blur(4px) saturate(165%) contrast(1.04);
      }
      ${ui}[data-tempo-optics="svg"][data-tempo-glass="prism"] {
        --tempo-revamp-filter-bar: url(#tempo-prism-dock) blur(1.5px) saturate(160%);
        --tempo-revamp-filter-panel: url(#tempo-prism-panel) blur(3px) saturate(160%);
      }
      ${ui}[data-tempo-glass="dome"] {
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) 82%, transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 88%, transparent);
        --tempo-revamp-filter-bar-css: blur(22px) saturate(160%);
        --tempo-revamp-filter-bar: blur(22px) saturate(160%);
        --tempo-revamp-filter-panel-css: blur(24px) saturate(160%);
        --tempo-revamp-filter-panel: blur(24px) saturate(160%);
      }
      ${ui}[data-tempo-optics="svg"][data-tempo-glass="dome"] {
        --tempo-revamp-filter-bar: url(#tempo-dome-bar) blur(4px) saturate(155%);
        --tempo-revamp-filter-panel: url(#tempo-dome-panel) blur(5px) saturate(155%);
      }
      ${ui}[data-tempo-glass="frost"] {
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) 78%, transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 86%, transparent);
        --tempo-revamp-filter-bar-css: blur(18px) saturate(160%);
        --tempo-revamp-filter-bar: blur(18px) saturate(160%);
        --tempo-revamp-filter-panel-css: blur(18px) saturate(160%);
        --tempo-revamp-filter-panel: blur(18px) saturate(160%);
      }
      ${ui}[data-tempo-optics="svg"][data-tempo-glass="frost"] {
        --tempo-revamp-filter-bar: blur(18px) saturate(160%);
        --tempo-revamp-filter-panel: blur(18px) saturate(160%);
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
        --tempo-revamp-glass-bar: color-mix(in srgb, var(--tempo-revamp-surface) 86%, transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, var(--tempo-revamp-surface) 93%, transparent);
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
        --tempo-revamp-glass-bar: color-mix(in srgb, #ffffff 86%, transparent);
        --tempo-revamp-glass-panel: color-mix(in srgb, #ffffff 93%, transparent);
        --tempo-revamp-rim: rgb(255 255 255 / 80%);
        --tempo-revamp-shadow-dock: inset 0 1px 0 var(--tempo-revamp-rim), 0 12px 32px rgb(15 23 42 / 14%), 0 2px 6px rgb(15 23 42 / 8%);
        --tempo-revamp-shadow-popover: inset 0 1px 0 var(--tempo-revamp-rim), 0 16px 38px rgb(15 23 42 / 14%), 0 3px 8px rgb(15 23 42 / 8%);
        --tempo-revamp-ambient-alpha: 0.14;
        --tempo-revamp-ambient-alpha-2: 0.08;
      }

      /* Themed browser surfaces: selection, caret, scrollbars, keyboard focus rings */
      ${ui} ::selection {
        background: color-mix(in srgb, var(--tempo-revamp-accent) 30%, transparent);
        color: var(--tempo-revamp-ink);
      }
      ${ui} :is(input, textarea) { caret-color: var(--tempo-revamp-accent); }
      ${ui} ::-webkit-scrollbar { width: 8px; height: 8px; }
      ${ui} ::-webkit-scrollbar-track { background: transparent; }
      ${ui} ::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, var(--tempo-revamp-ink) 18%, transparent);
        border-radius: 999px;
        border: 2px solid transparent;
        background-clip: padding-box;
      }
      ${ui} ::-webkit-scrollbar-thumb:hover {
        background: color-mix(in srgb, var(--tempo-revamp-ink) 32%, transparent);
        border: 2px solid transparent;
        background-clip: padding-box;
      }
      ${ui} :is(a, button, input, select, [tabindex]):focus-visible {
        outline: 2px solid var(--tempo-revamp-accent) !important;
        outline-offset: 2px !important;
      }

      /* 2. Full-Width Matte App Shell + Docked Studio Rail (>= 1100px) */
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

      @media (min-width: 1100px) {
        ${host} { --header-height: 0px; }
        ${host} body { padding-left: 224px !important; }
        ${host} .l-container:not(.header__inner):not(.playControls__wrapper) {
          width: 100% !important;
          max-width: 1680px !important;
          min-width: 0 !important;
          margin-inline: auto !important;
          padding-inline: 28px !important;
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

        /* Solid Matte Docked Left Studio Rail (flush to viewport edge, zero Vista chrome, zero floating void) */
        ${host} .header.header {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          bottom: 0 !important;
          right: auto !important;
          width: 224px !important;
          height: 100dvh !important;
          border-radius: 0 !important;
          border: 0 !important;
          border-right: 1px solid var(--tempo-revamp-hairline) !important;
          background: var(--tempo-revamp-rail) !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          box-shadow: none !important;
          z-index: 80 !important;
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
          transition: background-color 140ms var(--tempo-revamp-ease), color 140ms var(--tempo-revamp-ease), transform 110ms var(--tempo-revamp-ease);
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
          padding: 0 36px 0 10px !important;
          border: 1px solid var(--tempo-revamp-border-input) !important;
          background: var(--tempo-input-bg) !important;
          box-shadow: none !important;
          color: var(--tempo-revamp-ink) !important;
          font-size: 13px !important;
          box-sizing: border-box !important;
        }
        ${host} .headerSearch__input:focus {
          border-color: var(--tempo-revamp-accent) !important;
        }
        ${host} .headerSearch__submit { top: 50% !important; transform: translateY(-50%); right: 6px !important; width: 24px !important; height: 24px !important; }
        ${host} .header__search .autocomplete { left: 0 !important; width: 340px !important; z-index: 200 !important; }

        /* 1-Click Logged-in Library Quick-Jumps (eliminates dead sidebar void) */
        ${host} .tempo-rail-library {
          order: -1;
          display: flex;
          flex-direction: column;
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
          gap: 1px;
        }
        ${host} .tempo-rail-library__link {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 32px;
          padding: 6px 10px;
          border-radius: var(--tempo-r-sm);
          font-size: 13px;
          font-weight: 500;
          color: var(--tempo-revamp-muted);
          text-decoration: none;
          transition: background-color 140ms var(--tempo-revamp-ease), color 140ms var(--tempo-revamp-ease);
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
          transition: background-color 140ms var(--tempo-revamp-ease), color 140ms var(--tempo-revamp-ease), border-color 140ms var(--tempo-revamp-ease);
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

      /* Tablet & narrow desktop (< 1100px): compact solid matte top bar */
      @media (max-width: 1099px) {
        ${host} .tempo-rail-library { display: none !important; }
        ${host} .l-container:not(.header__inner):not(.playControls__wrapper) {
          width: 100% !important;
          max-width: 1080px !important;
          min-width: 0 !important;
          padding-inline: 16px !important;
          box-sizing: border-box !important;
        }
        ${host} .header.header {
          height: 54px !important;
          background: var(--tempo-revamp-rail) !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
          box-shadow: none !important;
        }
        ${host} .header__inner.header__inner {
          height: 54px !important;
          width: 100% !important;
          max-width: 1080px !important;
          padding-inline: 16px !important;
          min-width: 0 !important;
          display: flex !important;
          align-items: center !important;
          gap: 10px;
          box-sizing: border-box !important;
          background: transparent !important;
          border: 0 !important;
        }
        ${host} :is(.header__left, .header__middle, .header__right) { display: flex !important; align-items: center !important; min-width: 0; background: transparent !important; }
        ${host} .header__left { flex: 0 0 auto; gap: 8px; }
        ${host} .header__middle { flex: 1 1 180px !important; min-width: 150px !important; max-width: 360px; overflow: hidden; margin-inline: auto; }
        ${host} .header__right { flex: 0 0 auto; gap: 6px; }
        ${host} .header__loginMenu, ${host} .header__userNav { display: flex !important; flex-wrap: nowrap !important; align-items: center !important; gap: 4px; flex-shrink: 0; }
        ${host} .header__userNavUsernameButton { display: inline-flex !important; align-items: center !important; gap: 6px !important; height: 32px !important; padding: 0 6px !important; margin: 0 !important; border-radius: var(--tempo-r-sm) !important; }
        ${host} :is(.header__userNavActivitiesButton, .header__userNavMessagesButton, .header__moreButton) { display: inline-flex !important; align-items: center !important; justify-content: center !important; width: 32px !important; height: 32px !important; padding: 0 !important; margin: 0 !important; border-radius: var(--tempo-r-sm) !important; color: var(--tempo-revamp-muted) !important; }
        ${host} .header__right > ul.header__navMenu { display: flex !important; align-items: center !important; margin: 0 !important; padding: 0 !important; }
        ${host} .header__loginMenu > :is(button, a) { flex-shrink: 0 !important; white-space: nowrap !important; height: 32px !important; padding: 0 12px !important; border-radius: var(--tempo-r-sm) !important; }
        ${host} .header__left .header__navMenu { display: flex !important; align-items: center !important; gap: 2px; padding: 0; background: transparent; }
        ${host} .header__left .header__navMenu > li > a { display: inline-flex !important; align-items: center !important; gap: 6px; height: 32px !important; line-height: 1.2 !important; width: auto !important; padding: 0 10px !important; border: 0 !important; border-radius: var(--tempo-r-sm) !important; background: transparent !important; font-size: 13px !important; font-weight: 600 !important; color: var(--tempo-revamp-muted) !important; }
        ${host} .header__left .header__navMenu > li > a.selected { background: var(--tempo-active-bg) !important; color: var(--tempo-revamp-ink) !important; }
        ${host} .headerSearch { width: 100% !important; min-width: 0 !important; padding: 0 !important; box-sizing: border-box !important; }
        ${host} .headerSearch__input { width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; height: 34px !important; border-radius: var(--tempo-r-sm) !important; padding: 0 36px 0 12px !important; border: 1px solid var(--tempo-revamp-border-input) !important; background: var(--tempo-input-bg) !important; color: var(--tempo-revamp-ink) !important; }
        ${host} .headerSearch__submit { top: 50% !important; transform: translateY(-50%); right: 6px !important; width: 24px !important; height: 24px !important; }
        ${host} .header__logoLink, ${host} .header__logoLink svg { color: var(--tempo-revamp-ink) !important; }
        ${host} .header__logoLink svg path { fill: currentColor !important; }
        ${host} body:has(> .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden)) {
          grid-template-rows: 54px minmax(0, 1fr) !important;
          height: 100dvh !important;
        }
        ${host} body:has(> .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden)) #content { display: none !important; }
        ${host} .webiIframeV2Layout:not(.fullScreen):not(.sc-hidden) {
          height: 100% !important;
          background: transparent !important;
        }
        ${host} :is(.header__upsellWrapper, .header__forArtistsButton, .header__soundInput, .header__upload, .header__right .uploadButton) { display: none !important; }
      }
      @media (max-width: 860px) {
        ${host} .header__middle { display: none !important; }
      }
      @media (max-width: 720px) {
        ${host} .header__right :is(.header__moreButton, .header__moreMenu) { display: none !important; }
        ${host} .header__logo { width: 42px !important; overflow: hidden !important; }
        ${host} .header__left .header__navMenu > li > a { padding: 0 8px !important; font-size: 12.5px !important; }
        ${host} .header__left .header__navMenu > li > a::before { display: none !important; }
      }

      /* Modern CSS Grid 2-column page layout (336px right rail fits Webi Insights cleanly) */
      ${host} :is(.l-container.l-content, .l-listen-wrapper, .l-main) { padding-bottom: 120px; }
      ${host} .l-fluid-fixed {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) 336px !important;
        gap: 28px !important;
        align-items: start !important;
        width: 100% !important;
        min-width: 0 !important;
      }
      ${host} .l-fluid-fixed > .l-main { width: auto !important; min-width: 0 !important; margin-right: 0 !important; padding-right: 0 !important; border-right: 0 !important; }
      ${host} .l-fluid-fixed > .l-sidebar-right { position: sticky !important; top: 20px !important; right: auto !important; bottom: auto !important; width: auto !important; min-width: 0 !important; margin: 0 !important; float: none !important; }
      @media (max-width: 1099px) {
        ${host} .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) 300px !important; gap: 22px !important; }
        ${host} .l-fluid-fixed > .l-sidebar-right { top: 70px !important; }
      }
      @media (max-width: 980px) {
        ${host} .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) !important; gap: 20px !important; }
        ${host} .l-fluid-fixed > .l-sidebar-right { position: static !important; top: auto !important; }
        ${host} :is(.l-container.l-content, .l-listen-wrapper, .l-main) { padding-bottom: 158px; }
      }

      ${buildRevampDockCss(lightUi, host)}
      ${buildRevampPagesCss(ui, lightUi, host)}
      ${buildRevampNicheAndMotionCss(ui, lightUi, host)}
      ${buildRevampIconsCss(ui)}
    }
  `;
}
