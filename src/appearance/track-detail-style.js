export function buildTrackDetailCss(ui, host) {
  const track = `${host} .fullListenHero:not(:has(.fullHero__tracksSummary))`;
  const embedded = `${ui}[data-tempo-embedded="true"]:not([data-tempo-widget="true"])`;
  return `
    ${track} {
      margin-bottom: 28px !important;
      background: var(--tempo-revamp-glass-panel) !important;
      -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
      backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
      box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
    }
    ${host}[data-tempo-glass-off] .fullListenHero:not(:has(.fullHero__tracksSummary)) {
      background: var(--tempo-card-bg) !important;
      -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
    }
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      ${track} { background: var(--tempo-card-bg) !important; }
    }
    ${track} .fullHero__playerArea {
      background: color-mix(in srgb, var(--tempo-revamp-ink) 4%, transparent) !important;
      border: 1px solid var(--tempo-revamp-hairline) !important;
      border-radius: 14px !important; padding: 18px !important;
    }
    ${track} .fullHero__waveform { width: 100% !important; }
    ${host} .waveform__scene .waveformCommentsNode.loaded { filter:none !important; opacity:.9; }
    ${host} .fullHero__waveform .waveform__scene .waveformCommentsNode.loaded { opacity:.42; }
    ${host} :is(.fullHero__waveform,.sound__waveform) .waveform:is(:hover,:focus-within) .waveformCommentsNode.loaded { opacity:1; }
    ${host} .waveform .commentPopover.smallAvatar { top:calc(70% - 5px); height:20px; }
    ${host} .waveform .commentPopover.visible .commentPopover__avatar {
      cursor:pointer; box-shadow:0 0 0 2px var(--tempo-revamp-surface), 0 0 0 3px var(--tempo-revamp-accent);
    }
    ${host} .waveform .commentPopover.smallAvatar .commentPopover__avatar { top:-21px; width:24px; height:24px; margin-left:-4px; }
    ${host} .waveform .commentPopover.visible .commentPopover__avatar::after { content:''; position:absolute; inset:-4px; }
    ${host} .waveform .commentPopover :is(.commentPopover__username,.commentPopover__body) {
      margin-top:5px; background:var(--tempo-revamp-surface); color:var(--tempo-revamp-ink); line-height:20px;
    }
    ${host} .waveform .commentPopover .commentPopover__username { font-weight:700; color:var(--tempo-revamp-accent); }
    ${host} .waveform .commentPopover .commentPopover__username:is(:hover,:focus-visible) { text-decoration:underline; }
    ${host} :is(.fullHero__waveform, .sound__waveform) .waveform__scene > canvas.sceneLayer:first-child,
    ${embedded} section[aria-label="Track header"] canvas:first-of-type:not([class*="comment" i]) {
      mask-image: repeating-linear-gradient(to right, #000 0 2px, transparent 2px 4px),
        linear-gradient(to bottom, #000 0%, #000c 69%, #0003 70%, transparent 100%);
      mask-composite: intersect;
    }
    ${host}[data-tempo-optics="svg"] :is(.fullHero__waveform, .sound__waveform) .waveform__scene > canvas.sceneLayer:first-child,
    ${embedded}[data-tempo-optics="svg"] section[aria-label="Track header"] canvas:first-of-type:not([class*="comment" i]) {
      filter: url(#tempo-wave-bars) !important;
    }
    ${track} .soundTitle__title { text-wrap: balance; }
    ${track} .fullHero__tag { margin-top: 8px !important; }
    ${host} .listenEngagement { margin-top: 0 !important; }
    ${host} .listenEngagement__commentForm { margin-bottom: 10px !important; }
    ${host} .commentsList__header { margin-top: 24px !important; }
    ${host} .commentsList__item { padding-block: 8px !important; }
    ${host} .listenDetails .sc-tag { margin: 3px 4px 3px 0 !important; }
    ${embedded} section[aria-label="Track header"] {
      border-radius: var(--tempo-r-lg) !important;
      padding: clamp(16px, 2vw, 28px) !important;
    }
    ${embedded} section[aria-label="Track header"] h1 { font-size: clamp(1.45rem, 2.2vw, 2.1rem) !important; }
    ${embedded} section[aria-label="Track header"] :is(canvas, svg) { max-width: 100%; }
    ${embedded} section[aria-label="Track header"] :is(.MuiOutlinedInput-root, .MuiInputBase-root) { border-radius: 14px !important; }
    ${embedded} section[aria-label="Track header"] .MuiTypography-h1 { font-weight: 750 !important; line-height: 1.14; letter-spacing: -.025em; }
    ${embedded} :is(.MuiStack-root, .MuiBox-root):has(> .MuiDivider-root) {
      padding: 0 0 8px !important;
      box-sizing: border-box !important;
      min-height: 0 !important;
    }
    ${embedded} ul[aria-label="Comments"] > li { padding-block: 16px !important; }
    @media (min-width: 561px) {
      ${track} .fullHero__foreground {
        grid-template-columns: minmax(0, 1fr) auto 268px !important;
        grid-template-rows: auto minmax(100px, 1fr) !important;
      }
      ${track} .fullHero__artwork { grid-column: 3 !important; grid-row: 1 / 3 !important; }
      ${track} .fullHero__title { grid-column: 1 !important; grid-row: 1 !important; min-width: 0 !important; }
      ${track} .fullHero__info { grid-column: 2 !important; grid-row: 1 !important; }
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      ${track} { background: var(--tempo-card-bg) !important; }
    }
    ${track} .fullHero__playerArea { grid-column: 1 / 3 !important; grid-row: 2 !important; align-self: center !important; }
    }
    @media (max-width: 899px) {
      ${track} .fullHero__foreground { padding: 20px !important; }
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      ${track} { background: var(--tempo-card-bg) !important; }
    }
    ${track} .fullHero__playerArea { padding: 12px !important; }
      ${embedded} section[aria-label="Track header"] { padding: 16px !important; }
    }
    @media (min-width: 561px) and (max-width: 899px) {
      ${track} .fullHero__foreground {
        display: grid !important; position: relative !important; box-sizing: border-box !important;
        grid-template-columns: minmax(0, 1fr) 140px !important;
        grid-template-rows: auto auto !important; gap: 16px !important; height: auto !important;
      }
      ${track} .fullHero__artwork { position: static !important; width: 140px !important; height: 140px !important; grid-column: 2 !important; grid-row: 1 !important; }
      ${track} .fullHero__artwork :is(.listenArtworkWrapper, .listenArtworkWrapper__artwork, .image, .sc-artwork, .image__full) { width: 100% !important; height: 100% !important; }
      ${track} .fullHero__title { position: static !important; grid-column: 1 !important; grid-row: 1 !important; width: auto !important; min-width: 0 !important; }
      ${track} .fullHero__info { position: static !important; grid-column: 1 !important; grid-row: 2 !important; width: auto !important; text-align: left !important; }
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      ${track} { background: var(--tempo-card-bg) !important; }
    }
    ${track} .fullHero__playerArea { position: static !important; grid-column: 1 / 3 !important; grid-row: 3 !important; width: 100% !important; box-sizing: border-box !important; }
    }
    @media (max-width: 980px) {
      ${host} .l-listen-wrapper .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) !important; }
      ${host} .l-listen-wrapper :is(.l-about-main, .l-about-rows, .l-about-row, .l-about-top) { width: 100% !important; box-sizing: border-box !important; }
      ${host} .l-listen-wrapper :is(.listenEngagement, .listenDetails) { width: 100% !important; }
    }
  `;
}
