export function buildStoryCss(host) {
  const panel = `${host} .artistShortcutsModal`;
  const strip = `${host} .sidebarModule[data-tempo-new-tracks-hero="true"]`;
  return `
    ${host} { --tempo-clip-h: 64px; --tempo-follow-start: calc(var(--tempo-rail-w, 224px) + 42px); }
    ${host}:has(.tempo-rail-library__link.is-active) .header__left .header__navMenu > li > a.selected[data-menu-name="library"] {
      background: transparent !important; color: var(--tempo-revamp-muted) !important; font-weight: 600 !important;
    }
    ${host}:has(.tempo-rail-library__link.is-active) .header__left .header__navMenu > li > a.selected[data-menu-name="library"]::before { color: var(--tempo-revamp-muted) !important; }
    ${panel} {
      position: fixed !important;
      inset: auto 42px var(--tempo-follow-bottom, 10px) var(--tempo-follow-start) !important;
      width: auto !important;
      max-width: 484px !important;
      min-width: 0;
      margin: 0 auto !important;
      color: var(--tempo-revamp-ink) !important;
      box-sizing: border-box;
      background: var(--tempo-revamp-glass-bar) !important;
      border: 1px solid var(--tempo-revamp-hairline-strong) !important;
      border-bottom: 0 !important;
      -webkit-backdrop-filter: var(--tempo-revamp-filter-bar-css) !important;
      backdrop-filter: var(--tempo-revamp-filter-bar) !important;
      box-shadow: none !important;
      transform: none !important;
    }
    ${host}[data-tempo-effects-motion="on"] .artistShortcutsModal {
      animation: tempo-preview-arrive 155ms 70ms ease-out both !important;
    }
    @keyframes tempo-preview-arrive { from { opacity:0; translate:0 6px; } to { opacity:1; translate:0 0; } }
    ${host}:is([data-tempo-solid-player="true"], [data-tempo-glass-off]) .artistShortcutsModal:not([data-joined]) {
      background: var(--tempo-revamp-surface) !important;
      backdrop-filter: none !important;
    }
    ${strip} {
      position: relative !important;
      display: grid !important;
      grid-template-columns: auto minmax(0, 1fr) 30px 30px;
      align-items: center;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      padding: 8px 12px !important;
      margin: 0 0 16px !important;
      border-radius: var(--tempo-r-lg) !important;
      overflow: hidden !important;
    }
    ${strip} :is(.sidebarHeader, .tileGallery__sliderButton, .tileGallery__sliderPeek, .artistShortcutTile__badge),
    ${strip} [hidden] { display: none !important; }
    ${strip}[data-tempo-nt-expanded="true"] { grid-template-columns: auto minmax(0, 1fr); align-items:start; }
    ${strip}[data-tempo-nt-expanded="true"] :is(.tileGallery__sliderPeekContainer, .tileGallery__sliderPanel) {
      width: 100% !important; height: auto !important;
    }
    ${strip}[data-tempo-nt-expanded="true"] .tileGallery__sliderPanel {
      display:grid !important; grid-template-columns:repeat(auto-fill, minmax(64px, 1fr));
      justify-items:center; padding: 1px 0; gap: 8px;
    }
    ${strip}[data-tempo-nt-expanded="true"] .tileGallery__sliderPanelSlide[data-tempo-star-divider] { margin-right:0 !important; }
    ${strip}[data-tempo-nt-expanded="true"] [data-tempo-star-divider]::after { display:none; }
    ${strip} .tempo-nt-heading {
      grid-area: 1 / 1;
      align-self: start;
      display: grid;
      grid-template-columns: max-content auto;
      align-items: baseline;
      align-content: center;
      column-gap: 6px;
      box-sizing: border-box;
      min-height: 60px;
      margin: 8px 10px 8px 5px;
      padding-inline-end: 12px;
      border-inline-end: 1px solid var(--tempo-revamp-hairline-strong);
      font-size: 14px;
      line-height: 18px;
      font-weight: 650;
      white-space: nowrap;
    }
    ${strip} .tempo-nt-controls { display: contents; }
    ${strip} button {
      font: inherit;
      border: 0;
      color: inherit;
      background: transparent;
      cursor: pointer;
      box-shadow: none;
    }
    ${strip} :is(.tempo-nt-expand, .tempo-nt-arrow) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 32px;
      padding: 0 7px;
      border-radius: 18px;
      grid-row: 1;
    }
    ${strip} .tempo-nt-expand {
      grid-area: 2 / 1 / 3 / -1;
      justify-content: flex-start;
      height: 32px;
      margin: 0 -6px -6px;
      padding: 0 6px;
      gap: 3px;
      color: var(--tempo-revamp-muted);
      font-size: 12px;
      font-weight: 500;
      border: none !important;
      background: transparent !important;
      box-shadow: none !important;
      border-radius: 6px;
    }
    ${strip} .tempo-nt-expand:is(:hover, :focus-visible) { color: var(--tempo-revamp-ink); }
    ${strip} .tempo-nt-unread {
      font-size: 12px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--tempo-revamp-muted);
    }
    ${strip}[data-tempo-caught-up="true"] .tempo-nt-unread { grid-column: 1 / -1; }
    ${strip}[data-tempo-caught-up="true"] .tempo-nt-expand { grid-row: 3; }
    ${strip} .tempo-nt-arrow { grid-column: 3; width: 30px; }
    ${strip} .tempo-nt-arrow:last-child { grid-column: 4; }
    ${strip} .tempo-nt-arrow:disabled { opacity: .35; cursor: default; }
    ${strip} .tempo-nt-controls svg {
      width: 14px;
      height: 14px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    ${strip} .tempo-nt-expand[aria-expanded="true"] svg { transform: rotate(180deg); }
    ${strip} .artistShortcutsGallery {
      grid-area: 1 / 2 !important;
      padding: 0 !important;
      width: 100%;
      min-width: 0;
      height: auto !important;
      overflow: hidden;
    }
    ${strip} .tileGallery, ${strip} .tileGallery__slider {
      padding: 0 !important;
      height: auto !important;
      margin: 0 !important;
      background: transparent !important;
    }
    ${strip}:has(.tempo-nt-arrow:last-child:enabled:not([hidden])) .tileGallery__slider {
      mask-image: linear-gradient(to left, transparent, black 24px);
    }
    ${strip} .tileGallery__slider {
      overflow: auto hidden !important;
      overflow-anchor: none;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
    }
    ${strip} :is(.tileGallery__sliderPeekContainer, .tileGallery__sliderPanel) {
      position: relative !important;
      left: auto !important;
      display: flex !important;
      flex-wrap: nowrap !important;
      align-items: center;
      transform: none !important;
      transition: none !important;
      width: max-content !important;
      max-width: none !important;
      height: 76px !important;
      gap: 8px;
    }
    ${strip} .tileGallery__sliderPanelSlide {
      flex: 0 0 auto;
      position: relative !important;
      width: 64px !important;
      min-width: 64px;
      max-width: 64px;
      height: 74px !important;
      margin: 0 !important;
      padding: 0 !important;
      border-radius: 24px;
    }
    ${strip} .tileGallery__sliderPanelSlide[data-tempo-star-divider] { margin-right: 9px !important; }
    ${strip} [data-tempo-star-divider]::after {
      content: '';
      position: absolute;
      right: -9px;
      top: 4px;
      bottom: 4px;
      border-right: 1px solid var(--tempo-revamp-hairline-strong);
    }
    ${strip} :is(.artistShortcutTile, .artistShortcutTile__button) {
      display: flex !important;
      align-items: center;
      flex-direction: column;
      width: 64px !important;
      max-width: 100% !important;
      height: 74px !important;
      min-width: 0;
      box-sizing: border-box;
      border-radius: 24px;
      gap: 4px;
      margin: 0 !important;
    }
    ${strip} .artistShortcutTile__button { padding: 4px 0 !important; }
    ${strip} .artistShortcutTile__avatar {
      display: block;
      position: relative;
      box-sizing: border-box !important;
      padding: 2px !important;
      margin: 0 !important;
      width: 46px !important;
      height: 46px !important;
      border: 2px solid var(--tempo-revamp-accent);
      border-radius: 50%;
      flex: none;
    }
    ${strip} .artistShortcutTile__avatar :is(.image, .image__full, .sc-artwork, img) {
      width: 100% !important;
      height: 100% !important;
      object-fit: cover;
      border-radius: 50%;
    }
    ${strip} .artistShortcutTile__username, ${strip} .artistShortcutTile__username span {
      font-size: 12px !important;
      font-weight: 600 !important;
      line-height: 18px !important;
      color: inherit !important;
      max-width: 64px;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    ${strip} [data-tempo-unread="false"] .artistShortcutTile__avatar { border-color: var(--tempo-revamp-hairline-strong); }
    ${strip} [data-tempo-unread="false"] .artistShortcutTile__avatar::after {
      content: "✓" / "Viewed";
      position: absolute;
      bottom: -3px;
      right: -5px;
      color: var(--tempo-revamp-ink);
      background: var(--tempo-revamp-surface);
      border-radius: 50%;
      width: 15px;
      font: 700 11px/15px system-ui;
      text-align: center;
    }
    ${strip} .tempo-nt-star {
      display: grid;
      place-items: center;
      position: absolute;
      left: 0;
      top: 0;
      z-index: 2;
      opacity: 0;
      width: 20px;
      min-width: 0;
      height: 20px;
      padding: 0;
      background: var(--tempo-revamp-surface);
      border-radius: 50%;
    }
    ${strip} .tempo-nt-star svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
    ${strip} .tempo-nt-star[aria-pressed="true"] svg { fill: #ffbf46; stroke: #8d5a00; stroke-width: 1.2; }
    ${strip} :is(.tileGallery__sliderPanelSlide:is(:hover,:focus-within) .tempo-nt-star, .tempo-nt-star[aria-pressed="true"]) { opacity: 1; }
    ${strip} :is(.tileGallery__sliderPanelSlide:hover, .tempo-nt-arrow:enabled:hover) { background: var(--tempo-btn-bg-hover); }
    ${strip} [data-tempo-previewing] { background: color-mix(in srgb, var(--tempo-revamp-accent) 18%, transparent); }
    ${strip} button:focus-visible, ${panel} :is(button,input,a):focus-visible {
      outline: 2px solid var(--tempo-revamp-accent) !important;
      outline-offset: -2px;
    }

    /* Let Home receive pointer and scroll events outside the clip controls. */
    ${host} body.g-overflow-hidden:has([data-tempo-preview-shell]:not(.m-hasStackingOverlays)) { overflow-y: auto !important; }
    ${host} [data-tempo-preview-shell]:not(.artistShortcutsModal),
    ${host} [data-tempo-preview-shell] .artistShortcutsContentContainer {
      pointer-events: none !important;
      background: transparent !important;
      backdrop-filter: none !important;
    }
    ${panel} {
      pointer-events: auto;
      height: var(--tempo-clip-h) !important;
      border-radius: 20px 20px 0 0;
      overflow: visible !important;
      padding: 0 48px 0 10px;
      container: preview / inline-size;
    }
    ${host} .tempo-preview-surface + .playControls.playControls {
      -webkit-backdrop-filter:none !important;
      backdrop-filter:none !important;
    }
    ${host} .tempo-preview-surface + .playControls .playControls__bg.playControls__bg,
    ${host} .tempo-preview-surface + .playControls.playControls::before {
      display:none !important;
    }
    ${host} .tempo-preview-surface {
      position:fixed; pointer-events:none;
      background:var(--tempo-revamp-glass-bar);
    }
    ${host}:is([data-tempo-solid-player="true"], [data-tempo-glass-off]) .tempo-preview-surface {
      background:var(--tempo-revamp-surface);
    }
    @media (prefers-reduced-transparency: reduce) {
      ${host} .tempo-preview-surface { background:var(--tempo-revamp-surface); }
    }
    ${host} .tempo-preview-surface svg {
      display:block; width:100%; height:100%; fill:none; stroke:var(--tempo-revamp-hairline-strong); stroke-width:2;
    }
    ${panel}.artistShortcutsModal[data-joined="true"] {
      inset:auto auto var(--preview-bottom) var(--preview-center) !important;
      transform:translateX(-50%) !important;
      margin:0 !important;
      width:var(--preview-width) !important;
      border:0 !important; background:transparent !important;
      -webkit-backdrop-filter:none !important; backdrop-filter:none !important;
    }
    ${panel} :is(.modal__heading, .artistShortcutsLayout__navigation, .story__caption,
      .story__playButtonWrapper, .storyItemViewerHeader__top, .storyFooter, .story__navigation__button) { display: none !important; }
    ${panel} :is(.artistShortcutsModalContent, .modal__body, .artistShortcutsLayout__stories__wrapper) {
      display: contents;
      animation: none;
    }
    ${panel} .artistShortcutsLayout__stories {
      display: grid;
      grid-template-columns: 48px minmax(0, 1fr);
      grid-template-rows: 1fr 1fr;
      gap: 0 8px;
      height: 100%;
      margin: 0;
      padding: 0;
      align-items: center;
    }
    ${panel} .artistsShortcutsLayout__actionButtonBar {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
    }
    ${panel} .artistShortcutsModalContent__closeButton {
      position: relative; display: grid; place-items: center;
      width: 34px !important; height: 34px !important; padding: 0 !important;
      background: transparent !important; color: var(--tempo-revamp-muted) !important;
      border: 0 !important; border-radius: 50% !important; font-size: 0 !important;
      transition: background-color 140ms, color 140ms;
    }
    ${panel} .artistShortcutsModalContent__closeButton:hover {
      background: var(--tempo-btn-bg-hover) !important; color: var(--tempo-revamp-ink) !important;
    }
    ${panel} .artistShortcutsModalContent__closeButton > * { display: none !important; }
    ${panel} .artistShortcutsModalContent__closeButton::before,
    ${panel} .artistShortcutsModalContent__closeButton::after {
      content: "" !important; position: absolute; inset: 0; margin: auto;
      width: 16px; height: 1.6px; background: currentColor !important;
      border-radius: 2px; transform: rotate(45deg); mask: none;
    }
    ${panel} .artistShortcutsModalContent__closeButton::after { transform: rotate(-45deg); }
    ${panel} .story__animatedContainer {
      grid-area: 1 / 1 / 3 / 3;
      height: 48px;
      min-height: 0;
      margin: 0;
      animation: none;
    }
    ${panel} .story__artwork { height: 100%; background: none; display: block; overflow: hidden; }
    ${panel} .story__artwork__anchor { display: grid; grid-template-columns: 48px minmax(0, 1fr); gap: 8px; height: 100%; }
    ${panel} .story__artwork .artwork { width: 48px; height: 48px; object-fit: cover; border-radius: 9px; }
    ${panel} .story__track { position: static; grid-column: 2; display: flex; gap: 6px; height: 26px; align-items: center; }
    ${panel} .story__track > div { min-width: 0; }
    ${panel} :is(.story__track__title, .story__track__artist, .storyItemViewerHeader__username, .storyItemInfo__timeIndicator) {
      display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      font-size: 14px; line-height: 20px; font-weight: 650; color: var(--tempo-revamp-ink);
      background: transparent; padding: 0; box-shadow: none;
    }
    ${panel} .story__track .story__track__artist { flex: 0 0 auto; max-width: 34%; font-weight: 500; font-size: 12px; color: var(--tempo-revamp-muted); }
    ${panel} .story__artwork__anchor:hover .story__track__title { text-decoration: underline; }
    ${panel} .storyItemViewerHeader { grid-area: 2 / 2; min-width: 0; z-index: 1; align-self: start; }
    ${panel} .storyItemViewerHeader__bottom > :not(.storyItemViewerHeader__info) { display: none; }
    ${panel} .storyItemViewerHeader__info { display: flex; align-items: center; flex-direction: row; gap: 5px; min-width: 0; margin: 0; }
    ${panel} :is(.storyItemViewerHeader__username, .storyItemInfo__timeIndicator, .storyItemInfo__text) {
      font-size: 12px; font-weight: 400; color: var(--tempo-revamp-muted); line-height: 20px;
    }
    ${panel} .storyItemViewerHeader__username { max-width: 50%; flex-shrink: 0; }
    ${panel} .storyItemInfo__timeIndicator {
      display:flex; align-items:center; min-width:0; line-height:20px;
    }
    ${panel} .storyItemInfo__icon {
      display:block; flex:none; width:15px; height:15px; margin:0 5px 0 0;
      align-self:center; background-position:center; background-size:contain;
    }
    ${panel} .storyItemInfo__text { min-width:0; overflow:hidden; text-overflow:ellipsis; }
    ${panel} .storyItemInfo__timeIndicator time { flex:none; }
    ${panel} :is(.artistShortcutsLayout__loading, .artistShortcutsLayout__error) {
      position: static; grid-area: 1 / 1 / 3 / -1; display: flex; align-items: center; justify-content: center; gap: 8px;
    }
    ${host} .playControls[data-tempo-story] [data-clip-time] {
      font-size: 0 !important;
    }
    ${host} [data-clip-time] > * { display:none !important; }
    ${host} [data-clip-time]::after { content:attr(data-clip-time); font-size:11px; }
    ${host} [data-tempo-story] .playbackTimeline__progressWrapper {
      cursor: pointer; touch-action:none;
      background: linear-gradient(to right, var(--tempo-revamp-accent) var(--clip-position), var(--tempo-revamp-hairline-strong) var(--clip-position)) center / 100% 3px no-repeat !important;
    }
    ${host} [data-tempo-story] .playbackTimeline__progressWrapper > * { visibility: hidden !important; }
    ${host} [data-tempo-story] .playbackTimeline__progressWrapper:is(:hover,:focus-visible)::after {
      content: ""; position:absolute; top:50%; left:var(--clip-position); transform:translate(-50%,-50%);
      width:10px; height:10px; border-radius:50%; background:var(--tempo-revamp-accent);
    }
    @media (max-width: 860px) {
      ${strip} .artistShortcutTile__username { max-width: 66px; }
      ${strip} .tempo-nt-heading { margin-inline: 1px 6px; padding-inline-end: 9px; }
    }
    @media (max-width: 560px), (max-height: 430px) {
      ${host} { --tempo-follow-start: 10px; }
      ${panel} { bottom: 8px !important; }
    }
  `;
}
