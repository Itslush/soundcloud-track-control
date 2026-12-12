// Both hosts use the same four-pixel rhythm and 70/30 peak-to-reflection ratio.
const waveformMask = `
  mask-image: repeating-linear-gradient(to right, #000 0 2px, transparent 2px 4px),
    linear-gradient(to bottom, #000 0%, #000c 69%, #0003 70%, transparent 100%);
  mask-composite: intersect;
`;

export function buildTrackDetailCss(ui, host, inFrame) {
  const track = `${host} .fullListenHero:not(:has(.fullHero__tracksSummary))`;
  const embedded = `${ui}[data-tempo-embedded="true"]:not([data-tempo-widget="true"])`;
  const hero = `${embedded} section[aria-label="Track header"]`;
  const content = `${embedded} main > .MuiStack-root > .MuiStack-root:has(aside[aria-label="Track sidebar"])`;
  const coverRow = `${hero} > .MuiStack-root:only-child > .MuiStack-root:has(> .MuiBox-root:last-child):has(canvas)`;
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
      ${waveformMask}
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
    ${hero}, ${track} .fullHero__foreground {
      border-radius:20px !important; padding:clamp(16px,2vw,28px) !important;
      background-image:radial-gradient(ellipse at 9% 12%,color-mix(in srgb,var(--tempo-revamp-accent) 15%,transparent),transparent 65%) !important;
    }
    ${hero} :is(h1,.MuiTypography-h1), ${track} .fullHero__title :is(h1,.soundTitle__title) {
      font-size:clamp(24px,3vw,48px) !important; font-weight:780 !important;
      line-height:1.08 !important; letter-spacing:-.03em !important; overflow-wrap:anywhere; text-wrap:pretty;
    }
    ${host} .fullHero__title .soundTitle__title span {
      font-size:inherit !important; font-weight:inherit !important; line-height:inherit !important;
      letter-spacing:inherit; white-space:inherit; text-wrap:inherit;
    }
    ${hero} :is(canvas, svg) { max-width:100%; }
    ${hero} :is(.MuiOutlinedInput-root, .MuiInputBase-root) { border-radius:14px !important; }
    ${hero} .MuiStack-root > .MuiBox-root:has(canvas):not(:has(h1)) {
      border-radius:14px; background:color-mix(in srgb,var(--tempo-revamp-ink) 4%,transparent);
      box-shadow:inset 0 0 0 1px var(--tempo-revamp-hairline);
    }
    ${content} { align-items:flex-start !important; gap:20px !important; padding:0 !important; }
    ${content} > .MuiStack-root:first-child { min-width:0; flex:1; gap:16px !important; }
    ${content} > :first-child > .MuiStack-root:has(h2),
    ${content} aside[aria-label="Track sidebar"] > .MuiStack-root,
    ${host} .l-listen-wrapper:not(:has(.trackList)) :is(.listenDetails__partialInfo,.commentsList,.sidebarModule:not(:empty)) {
      padding:clamp(14px,1.4vw,22px) !important; margin-block:0 12px !important; box-sizing:border-box !important;
      border:1px solid var(--tempo-revamp-hairline) !important; border-radius:18px !important;
      background:var(--tempo-revamp-glass-panel) !important;
      backdrop-filter:var(--tempo-revamp-filter-card) !important;
    }
    ${embedded}[data-tempo-glass-off] main :is(aside[aria-label="Track sidebar"] > .MuiStack-root, .MuiStack-root:has(> .MuiStack-root h2):not(:has(aside))) {
      backdrop-filter:none !important;
    }
    ${content} :is(.MuiStack-root,.MuiBox-root):has(> .MuiDivider-root) {
      padding:0 !important; min-height:0 !important;
      background:transparent !important; border:0 !important; box-shadow:none !important;
    }
    ${content} aside[aria-label="Track sidebar"] { gap:4px !important; min-width:0; }
    ${inFrame ? buildFrameDetails(embedded, hero, content) : ''}
    ${content} h2, ${host} .l-listen-wrapper .commentsList__header {
      color:var(--tempo-revamp-ink) !important; background:none !important; font-size:17px !important;
      text-transform:none !important; line-height:1.35 !important; letter-spacing:-.015em !important;
      font-weight:700 !important; margin:0 !important; padding:0 !important;
    }
    @media (min-width:900px) {
      ${coverRow} { flex-direction:row-reverse !important; gap:clamp(20px,2.4vw,36px) !important; align-items:center !important; }
      ${coverRow} > .MuiStack-root:first-child { flex:1; min-width:0; gap:20px !important; }
      ${coverRow} > .MuiBox-root:last-child {
        width:clamp(236px,25vw,360px) !important; height:auto !important; aspect-ratio:1; flex:none !important;
        margin:0 !important; border-radius:16px; overflow:hidden;
      }
      ${coverRow} > .MuiBox-root:last-child img { width:100% !important; height:100% !important; object-fit:cover; }
      ${track} .fullHero__foreground {
        grid-template-columns:clamp(192px,20vw,316px) minmax(0,1fr) auto !important;
        grid-template-rows:auto minmax(100px,1fr) !important;
      }
      ${track} .fullHero__artwork {
        grid-column:1 !important; grid-row:1 / 3 !important; aspect-ratio:1; align-self:center;
        width:100% !important; height:auto !important; overflow:hidden; border-radius:16px;
      }
      ${track} .fullHero__artwork :is(.listenArtworkWrapper,.listenArtworkWrapper__artwork,.image,.sc-artwork) {
        width:100% !important; height:100% !important;
      }
      ${track} .fullHero__title { grid-column:2 !important; grid-row:1 !important; min-width:0 !important; }
      ${track} .fullHero__title .soundTitle__usernameHeroContainer { margin-top:10px !important; }
      ${track} .fullHero__info { grid-column:3 !important; grid-row:1 !important; }
      ${track} .fullHero__playerArea { grid-column:2 / 4 !important; grid-row:2 !important; align-self:center !important; }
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
      ${track} .fullHero__playerArea { position: static !important; grid-column: 1 / 3 !important; grid-row: 3 !important; width: 100% !important; box-sizing: border-box !important; }
    }
    @media (max-width: 980px) {
      ${host} .l-listen-wrapper .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) !important; }
      ${host} .l-listen-wrapper :is(.l-about-main, .l-about-rows, .l-about-row, .l-about-top) { width: 100% !important; box-sizing: border-box !important; }
      ${host} .l-listen-wrapper :is(.listenEngagement, .listenDetails) { width: 100% !important; }
    }
  `;
}

// Rules for the embedded document must stay out of the parent selector
// index. Otherwise replacing the elapsed-time spans also invalidates the
// page's icons, comment rows and profile panels on every second of playback.
function buildFrameDetails(embedded, hero, content) {
  const slider = `${embedded} [role="slider"]:has(> svg > defs > [id^="waveform-progress-"])`;
  const bars = `${slider} > svg`;
  const metrics = `${embedded} aside .MuiBox-root:has(> :nth-child(3):last-child):has(.MuiTypography-h2 + .MuiTypography-micro)`;
  return `
    /* Keep the native midpoint and pointer coordinates. 5/7 of the slot
       puts the mask's 70% line at 50% of the original slider height. */
    ${bars} {
      height:71.42857% !important;
      ${waveformMask}
    }
    ${bars} > g > g {
      transform-box:view-box;
      transform-origin:top;
      transform:scaleY(1.4);
    }
    ${bars} > g > g[fill]:nth-child(n+3) {
      transform-origin:bottom;
      transform:scaleY(.6);
    }
    /* Close WebI's old 1 px gaps before applying the common mask.
       Leave the two clip rectangles and the fractional progress bar intact. */
    ${bars} > g > g[fill] > rect { width:3px; }
    ${bars} g[fill] { fill:var(--tempo-revamp-ink) !important; fill-opacity:.72; }
    ${bars} g[clip-path*="-played"], ${bars} g > rect[fill] {
      fill:var(--tempo-revamp-accent) !important; fill-opacity:1;
    }
    ${slider} > [role="presentation"]:first-of-type {
      background-color:var(--tempo-revamp-hairline) !important;
    }
    ${slider} > [role="presentation"] + [role="presentation"] {
      background-color:var(--tempo-revamp-accent) !important;
    }
    ${metrics} {
      display:grid !important; grid-template-columns:repeat(3,minmax(0,1fr)) !important;
      gap:0 !important; padding:4px; border-radius:14px;
      background:linear-gradient(115deg,color-mix(in srgb,var(--tempo-revamp-accent) 9%,transparent),color-mix(in srgb,var(--tempo-revamp-ink) 4%,transparent));
      border:1px solid var(--tempo-revamp-hairline);
    }
    ${metrics} > *, ${metrics} > a > .MuiStack-root {
      min-width:0; margin:0 !important; border:0 !important; box-shadow:none !important;
      border-radius:10px !important; background:transparent !important;
      font-variant-numeric:tabular-nums; text-decoration:none !important;
    }
    ${metrics} > * { position:relative; }
    ${metrics} > * + *::before {
      content:""; position:absolute; inset:24% auto 24% 0; width:1px;
      background:var(--tempo-revamp-hairline-strong); pointer-events:none;
    }
    ${metrics} .MuiStack-root { padding:9px 2px !important; align-items:center; gap:4px; }
    ${metrics} .MuiTypography-h2 {
      color:var(--tempo-revamp-ink) !important; font-size:clamp(16px,1.5vw,20px) !important;
      line-height:1.15; font-weight:710;
    }
    ${metrics} .MuiTypography-micro {
      color:var(--tempo-revamp-muted) !important; font-size:11px !important;
      letter-spacing:.015em !important; text-transform:none !important; line-height:1.25;
    }
    ${metrics} > a:is(:hover,:focus-visible) {
      background:color-mix(in srgb,var(--tempo-revamp-accent) 14%,transparent) !important;
    }
    ${content} ul[aria-label="Comments"] > li { padding-block:14px !important; border-bottom:1px solid var(--tempo-revamp-hairline); }
    ${content} ul[aria-label="Comments"] > li:last-child { border-bottom:0; }
    ${content} ul[aria-label="Comments"] > li:is(:hover,:focus-within) {
      background:color-mix(in srgb,var(--tempo-revamp-ink) 4%,transparent); border-radius:10px;
    }
    /* WebI portals the profile outside the comments list. The listener's own card has no actions. */
    ${embedded} .MuiTooltip-tooltip:has(> .MuiStack-root > .MuiStack-root > a[href] + .MuiStack-root .MuiTypography-h3) {
      --tempo-profile-bg:color-mix(in srgb,var(--tempo-revamp-surface) 38%,var(--tempo-revamp-glass-panel));
      box-sizing:border-box; width:min(340px,100vw - 24px); max-width:none;
      padding:14px; color:var(--tempo-revamp-ink); background:var(--tempo-profile-bg);
      border:1px solid var(--tempo-revamp-hairline-strong); border-radius:var(--tempo-r-lg);
      box-shadow:var(--tempo-revamp-shadow-popover);
      -webkit-backdrop-filter:var(--tempo-revamp-filter-panel-css);
      backdrop-filter:var(--tempo-revamp-filter-panel-css);
      &:is([data-tempo-glass-off] *) {
        --tempo-profile-bg:var(--tempo-card-bg);
        -webkit-backdrop-filter:none; backdrop-filter:none;
      }
      @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))) {
        --tempo-profile-bg:var(--tempo-card-bg);
      }
      & .MuiTooltip-arrow { color:var(--tempo-profile-bg); }
      & .MuiTooltip-arrow::before { background:currentColor; box-shadow:inset 0 0 0 1px var(--tempo-revamp-hairline-strong); }
      & > .MuiStack-root { min-width:0 !important; padding:0 !important; gap:14px; }
      & > .MuiStack-root > .MuiStack-root { margin:0; gap:12px; align-items:center; }
      & > .MuiStack-root > .MuiStack-root > a[href] {
        display:block !important; flex:0 0 52px; height:52px; overflow:hidden; border-radius:50%;
        box-shadow:0 0 0 1px var(--tempo-revamp-hairline-strong);
      }
      & a[href] > :is(div,span,img) { width:100% !important; height:100% !important; object-fit:cover; }
      & a[href] + .MuiStack-root { flex:1; min-width:0; gap:3px; margin:0; }
      & .MuiStack-root > .MuiBox-root { min-width:0; }
      & .MuiTypography-h3 { display:block; font-size:15px; line-height:20px; color:var(--tempo-revamp-ink); font-weight:700; }
      & .MuiTypography-caption { color:var(--tempo-revamp-muted); font-size:12px; line-height:17px; }
      & > .MuiStack-root > .MuiStack-root + .MuiStack-root { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
      & .MuiButton-root { margin:0; min-width:0; min-height:34px; padding:6px 10px; }
      & .MuiButton-contained { background:var(--tempo-revamp-accent) !important; color:var(--tempo-revamp-accent-fg) !important; }
      & .MuiButton-outlined:hover { background:var(--tempo-btn-bg-hover) !important; }
      & .MuiButton-contained:hover { filter:brightness(1.09); }
    }
    @media (max-width:899px) {
      ${content} { flex-direction:column !important; }
      ${content} > *, ${content} aside[aria-label="Track sidebar"] { width:100% !important; max-width:100% !important; }
      ${hero} h1 { font-size:22px !important; }
    }
  `;
}
