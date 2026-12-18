export function buildPlaylistCss(host) {
  const list = `${host} :is(.trackList,.systemPlaylistTrackList)[data-tempo-track-view]`;
  const hero = `${host} :is(.systemPlaylistHero, .fullListenHero:has(.fullHero__tracksSummary))`;
  const privacy = `${host} :is(.systemPlaylistHero,.fullListenHero) .fullHero__title .sc-label-private`;
  const shelf = `${host} :is(.l-hero-fluid-fixed:has(> .l-hero-banner .systemPlaylistHero),
    div:has(> .l-listen-hero .fullHero__tracksSummary):has(> .l-listen-wrapper .trackList))`;
  return `
    ${hero} {
      min-height:0 !important;
      isolation:isolate;
      background: var(--tempo-revamp-glass-panel) !important;
      -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
      backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
      box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
    }
    ${host} .systemPlaylistHero::after {
      background: color-mix(in srgb, var(--tempo-revamp-surface) 24%, transparent) !important;
    }
    ${host}[data-tempo-glass-off] :is(.systemPlaylistHero, .fullListenHero:has(.fullHero__tracksSummary)) {
      background: var(--tempo-card-bg) !important;
      -webkit-backdrop-filter: none !important;
      backdrop-filter: none !important;
    }
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      ${hero} { background: var(--tempo-card-bg) !important; }
      ${host} :is(.trackList__item,.systemPlaylistTrackList__item):has(.trackItem):is(:hover, :focus-within) { background: var(--tempo-card-bg-hover) !important; }
    }
    ${host} .l-hero-content:has(.systemPlaylistDetails) {
      display:block !important; grid-template-columns:minmax(0,1fr) !important; gap:20px;
    }
    ${host} .l-hero-content:has(.systemPlaylistDetails) > :is(.l-main,.l-sidebar-right) {
      float:none !important; width:100% !important; max-width:100% !important; margin:0 !important; padding:0 !important;
      min-width:0 !important; border:0 !important; box-sizing:border-box;
    }
    ${host} .systemPlaylistDetails__controls {
      display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between;
      background:var(--tempo-revamp-glass-bar); border-radius:14px; padding:12px !important;
      backdrop-filter:var(--tempo-revamp-filter-bar-css);
    }
    ${host} .systemPlaylistHero .fullHero__title {
      display:flex !important; flex-direction:row-reverse; gap:16px; justify-content:space-between;
    }
    ${host} .systemPlaylistHero .fullHero__titleButton { margin:0 !important; float:none !important; }
    ${host} .systemPlaylistHero .fullHero__titleText { flex:1; min-width:0; }
    ${host} .systemPlaylistHero .fullHero__titleTextText {
      font-size:clamp(23px,2.4vw,46px) !important; line-height:1.15 !important;
      letter-spacing:-.03em; overflow-wrap:anywhere; white-space:normal;
    }
    ${hero} .fullHero__foreground {
      position: relative !important;
      z-index: 2 !important;
      display: grid !important;
      --cover:clamp(146px, 15vw, 224px);
      grid-template-columns:calc(var(--cover) * 1.34) minmax(0,1fr) !important;
      align-content:center;
      grid-template-rows: 1fr auto auto 1fr !important;
      gap: 12px 28px !important;
      height: auto !important;
      min-height: 0 !important;
      padding: clamp(16px, 2.5vw, 28px) !important;
      box-sizing: border-box !important;
    }
    ${hero} .fullHero__artwork {
      position: relative !important;
      inset: auto !important;
      grid-column: 1 !important;
      grid-row: 1 / 5 !important;
      align-self: center !important;
      width: min(100%, var(--cover)) !important;
      height: auto !important;
      aspect-ratio: 1 !important;
      margin: 0 !important;
      overflow: visible !important;
      border-radius:14px; box-shadow:0 12px 24px #0004;
    }
    ${hero} .fullHero__artwork::before {
      content:''; position:absolute; inset:3% -31% 3% auto; aspect-ratio:1; z-index:-1;
      border-radius:50%; box-shadow:0 6px 15px #0004,inset 0 0 0 2px #ffffff20;
      background:radial-gradient(circle,#111 3%,var(--tempo-revamp-accent) 3.3% 28%,transparent 29%),
        repeating-radial-gradient(circle,transparent 0 2px,#ffffff0c 2px 3px),
        conic-gradient(from 25deg,#151516,#414148 12%,#101011 24%,#19191e 42%,#46464d 55%,#111 72%,#151516);
    }
    ${hero} .fullHero__artwork :is(.listenArtworkWrapper, .listenArtworkWrapper__artwork) {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    ${hero} .fullHero__artwork :is(.image, .sc-artwork) { width: 100% !important; height: 100% !important; }
    ${hero} :is(.fullHero__title, .fullHero__info, .fullHero__tracksSummary, .fullHero__playerArea) {
      position: static !important;
      grid-column: 2 !important;
      width: auto !important;
      max-width: 100% !important;
      min-width: 0 !important;
      height: auto !important;
      margin: 0 !important;
      text-align: left !important;
    }
    ${hero} .fullHero__title { grid-row: 1 / 3 !important; align-self:end !important; }
    ${hero} .fullHero__title .soundTitle__titleContainer { display:flex !important; align-items:center !important; gap:16px; }
    ${hero} .fullHero__title .soundTitle__playButton { order:1; margin:0 0 0 auto !important; flex:none; }
    ${hero} .fullHero__title .soundTitle__usernameTitleContainer {
      min-width:0; flex:1; position:static !important; margin:0 !important; padding:0 !important;
    }
    ${hero} .fullHero__title .soundTitle__title { position:static !important; }
    ${hero} .soundTitle__usernameHeroContainer { margin-top:8px !important; }
    ${hero} .fullHero__title :is(.soundTitle__title, .fullHero__titleTextLineBig) {
      font-size:clamp(23px,2.4vw,46px) !important; font-weight:800 !important; line-height:1.13 !important;
      letter-spacing:-.035em; white-space:normal !important; text-wrap:balance;
    }
    ${hero} .fullHero__title .soundTitle__username { margin-top:6px !important; font-size:14px !important; }
    ${hero} .fullHero__title :is(.fullHero__titleTextTitle, .soundTitle__titleHeroContainer):has(> .sc-label-private) {
      display:flex !important; flex-direction:column; align-items:flex-start; gap:6px;
    }
    ${privacy} {
      order:-1; display:inline-flex !important; align-items:center;
      position:static !important; float:none; margin:0 !important; padding:0 !important;
      background:transparent !important; color:var(--tempo-revamp-muted) !important;
      font-family:inherit; font-size:12px !important; line-height:16px !important;
      font-weight:600; letter-spacing:normal !important; text-transform:none; white-space:nowrap !important;
    }
    ${privacy} > div, ${privacy} svg {
      display:flex; width:14px !important; height:14px !important;
      color:color-mix(in srgb,var(--tempo-revamp-accent) 70%,var(--tempo-revamp-ink));
    }
    ${privacy} > :is(div, svg) { margin:0 4px 0 0 !important; }
    ${privacy} div svg { margin:0 !important; }
    ${hero} .fullHero__tracksSummary .genericTrackCount {
      display:flex !important; width:fit-content !important; height:auto !important;
      align-items:baseline !important; gap:7px; padding:0 !important; border:0 !important;
      border-radius:0 !important; background:none !important;
    }
    ${hero} .genericTrackCount :is(.genericTrackCount__title,.genericTrackCount__subtitle,.genericTrackCount__duration) {
      font-size:13px !important; line-height:20px !important; text-transform:none !important; letter-spacing:normal !important;
    }
    ${hero} .fullHero__playerArea:empty { display:none !important; }
    ${hero} .fullHero__playerArea:has(canvas) { align-self:center; }
    ${hero} .fullHero__info { grid-row: 3 !important; justify-self:end; align-self:center; }
    ${hero} .fullHero__tracksSummary { grid-row: 3 !important; align-self: start !important; }
    ${hero} .fullHero__playerArea { grid-row: 4 !important; }
    ${hero} :is(.fullHero__titleTextLineBig, .soundTitle__title) { overflow-wrap: anywhere !important; }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item):has(.trackItem) {
      background: transparent !important;
      border: 0 !important;
      border-radius: var(--tempo-r-sm) !important;
      box-shadow: none !important;
      padding: 0 10px !important;
    }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item):has(.trackItem.active) {
      background: color-mix(in srgb, var(--tempo-revamp-accent) 12%, transparent) !important;
    }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item):has(.trackItem):is(:hover, :focus-within) {
      background: color-mix(in srgb, var(--tempo-revamp-ink) 7%, transparent) !important;
      -webkit-backdrop-filter: var(--tempo-revamp-filter-card) !important;
      backdrop-filter: var(--tempo-revamp-filter-card) !important;
      box-shadow: inset 0 1px 0 var(--tempo-revamp-hairline-strong) !important;
    }
    ${host}[data-tempo-glass-off] :is(.trackList__item,.systemPlaylistTrackList__item):has(.trackItem):is(:hover, :focus-within) {
      background: var(--tempo-card-bg-hover) !important;
      -webkit-backdrop-filter: none !important;
      backdrop-filter: none !important;
    }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item) .trackItem { background: transparent !important; min-width: 0 !important; }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item) .trackItem__content { min-width: 0 !important; }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item) :is(.trackItem__username, .trackItem__number, .trackItem__playCount) { color: var(--tempo-revamp-muted) !important; }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item) .trackItem__trackTitle { color: var(--tempo-revamp-ink) !important; }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item) .trackItem__image .image { overflow: hidden !important; }
    ${host} :is(.trackList__item,.systemPlaylistTrackList__item) .trackItem__actions { background: transparent !important; }
    ${host} .userBadgeListItem:hover .userBadgeListItem__artwork :is(.image, .sc-artwork, .image__full, img) { transform: none !important; }
    ${host} .l-listen-wrapper:has(.trackList):not(:has(.l-sidebar-right :is(a, button, .sidebarModule))) {
      grid-template-columns: minmax(0, 1fr) !important;
    }
    ${host} .l-listen-wrapper:has(.trackList):not(:has(.l-sidebar-right :is(a, button, .sidebarModule))) .l-about-main {
      width: 100% !important;
      min-width: 0 !important;
    }
    ${host} .tempo-playlist-tools { margin:12px 0 !important; }
    ${list} {
      --thumb:46px; container:playlist / inline-size;
      border:1px solid var(--tempo-revamp-hairline);
      border-radius:var(--tempo-r-lg);
      background:var(--tempo-revamp-glass-panel);
      backdrop-filter:var(--tempo-revamp-filter-panel-css);
      padding:8px; box-sizing:border-box;
    }
    ${list} :is(.trackList__item,.systemPlaylistTrackList__item) { height:auto !important; margin:0 !important; }
    ${list} [data-tempo-track-filtered] { display:none !important; }
    ${list} .trackItem {
      display:grid !important; align-items:center;
      grid-template-columns:30px var(--thumb) minmax(0,1fr) auto;
      gap:14px; padding:8px 0 !important; height:auto !important; width:100% !important;
      margin:0 !important; inset:auto !important; box-sizing:border-box;
    }
    ${list} .trackItem__numberWrapper { grid-area:1 / 1; width:auto !important; margin:0 !important; text-align:center; font-variant-numeric:tabular-nums; }
    ${list} .trackItem__image {
      position:relative; grid-area:1 / 2; padding:0 !important; margin:0 !important;
      width:var(--thumb) !important; height:var(--thumb) !important;
    }
    ${list} .trackItem__image :is(.image,.sc-artwork) { width:100% !important; height:100% !important; border-radius:8px !important; }
    ${list} .trackItem__play {
      position:absolute !important; inset:0 !important; width:auto !important; height:auto !important;
      margin:0 !important; align-content:center; text-align:center;
    }
    ${list} .trackItem__play .playButton { position:relative !important; inset:auto !important; margin:auto !important; }
    ${list} .trackItem__content {
      grid-area:1 / 3; display:flex !important; flex-direction:column; gap:3px; align-items:start;
      width:auto !important; margin:0 !important;
    }
    ${list} .trackItem__content > .trackItem__separator { display:none !important; }
    ${list} .trackItem__number:has(> .trackItem__separator) { font-size:0 !important; }
    ${list} .trackItem__number > .trackItem__separator { font-size:13px !important; margin:0 !important; }
    ${list} .tempo-grid-cover { width:100%; height:100%; object-fit:cover; pointer-events:none; display:block; }
    ${list} .trackItem__number { display:block !important; width:auto !important; max-width:none !important; padding:0 !important; margin:0 !important; overflow:visible !important; }
    ${list} .trackItem__content a { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:18px !important; }
    ${list} .trackItem__trackTitle { order:-1; font-weight:700; font-size:14px !important; }
    ${list} .trackItem__username { font-size:12px !important; }
    ${list} .trackItem__additional { grid-area:1 / 4; margin:0 !important; }
    ${list} :is(.trackList__item,.systemPlaylistTrackList__item):has(.trackItem.active) { box-shadow:inset 3px 0 var(--tempo-revamp-accent) !important; }
    ${list} .trackItem.active .trackItem__trackTitle { color:var(--tempo-revamp-accent) !important; }
    ${list}[data-tempo-track-view="compact"] { --thumb:30px; }
    ${list}[data-tempo-track-view="compact"] .trackItem { padding:5px 0 !important; }
    ${list}[data-tempo-track-view="compact"] .trackItem__content { flex-direction:row; gap:10px; }
    ${list}[data-tempo-track-view="grid"] :is(.trackList__list,.systemPlaylistTrackList__list) {
      display:grid !important; grid-template-columns:repeat(auto-fill,minmax(min(204px,100%),1fr)); gap:8px;
    }
    ${list}[data-tempo-track-view="grid"] :is(.trackList__list,.systemPlaylistTrackList__list)::before,
    ${list}[data-tempo-track-view="grid"] :is(.trackList__list,.systemPlaylistTrackList__list)::after { display:none !important; }
    ${list}[data-tempo-track-view="grid"] :is(.trackList__item,.systemPlaylistTrackList__item) { min-width:0; padding:10px !important; }
    ${list}[data-tempo-track-view="grid"] .trackItem { grid-template-columns:24px minmax(0,1fr); gap:8px; padding:0 !important; }
    ${list}[data-tempo-track-view="grid"] .trackItem__image { grid-area:1 / 1 / 2 / -1; width:100% !important; height:auto !important; aspect-ratio:1; cursor:pointer; }
    ${list}[data-tempo-track-view="grid"] .trackItem__image .image { position:absolute !important; inset:0; }
    ${list}[data-tempo-track-view="grid"] .trackItem__numberWrapper { grid-area:2 / 1; }
    ${list}[data-tempo-track-view="grid"] .trackItem__content { grid-area:2 / 2; }
    ${list}[data-tempo-track-view="grid"] .trackItem__additional { grid-area:3 / 1 / 4 / -1; min-height:32px; }
    ${list}[data-tempo-track-view="grid"] .trackItem__actions .sc-button-group { display:flex; flex-wrap:wrap; gap:4px; }
    ${list}[data-tempo-track-view="grid"] .trackItem__actions .sc-button { min-width:28px !important; margin:0 !important; }
    @container playlist (max-width:540px) {
      ${list}:not([data-tempo-track-view="grid"]) .trackItem { grid-template-columns:var(--thumb) minmax(0,1fr); gap:6px; }
      ${list}:not([data-tempo-track-view="grid"]) .trackItem__numberWrapper { display:none; }
      ${list}:not([data-tempo-track-view="grid"]) .trackItem__image { grid-area:1 / 1; }
      ${list}:not([data-tempo-track-view="grid"]) .trackItem__content { grid-area:1 / 2; }
      ${list}:not([data-tempo-track-view="grid"]) .trackItem__additional { grid-area:2 / 1 / 3 / -1; }
    }
    @media (max-width: 1100px) {
      ${host} .l-listen-wrapper:has(.trackList) { grid-template-columns: minmax(0, 1fr) !important; }
      ${host} .l-listen-wrapper:has(.trackList) .l-about-main { width: 100% !important; min-width: 0 !important; }
      ${host} .l-listen-wrapper:has(.trackList) .l-sidebar-right { position: static !important; width: auto !important; min-width: 0 !important; }
    }
    ${host} .systemPlaylistDetails { width:100% !important; max-width:none !important; margin:0 !important; }
    ${host} .l-hero-content:has(.systemPlaylistDetails) > .l-sidebar-right:empty { display:none !important; }
    ${host} .systemPlaylistDetails__controls {
      gap:10px; border:1px solid var(--tempo-revamp-hairline);
      background:var(--tempo-revamp-glass-panel) !important;
    }
    ${list} .trackItem__numberWrapper { font-variant-numeric:tabular-nums; text-align:center; }
    ${list}[data-tempo-track-view="default"] .trackItem { padding-block:10px !important; }
    ${list}[data-tempo-track-view="default"] .trackItem__image { border-radius:9px !important; }
    ${list}[data-tempo-track-view="default"] li + li .trackItem {
      border-top:1px solid color-mix(in srgb,var(--tempo-revamp-ink) 6%,transparent) !important;
    }
    @media (min-width:1101px) {
      ${shelf} {
        display:grid !important; grid-template-columns:clamp(266px,24vw,368px) minmax(0,1fr) !important;
        grid-auto-rows:max-content; gap:16px clamp(16px,2vw,32px); align-items:start;
      }
      ${shelf}::before, ${shelf}::after { display:none !important; }
      ${shelf} > :is(.l-hero-banner,.l-listen-hero) {
        grid-column:1; grid-row:1; height:auto !important; width:100% !important; min-width:0;
        margin:0 !important; padding:0 !important; box-sizing:border-box;
      }
      ${shelf} > :is(.l-hero-content,.l-listen-wrapper) {
        grid-column:2; grid-row:1 / span 2;
        min-width:0; width:100% !important; margin:0 !important; padding:0 !important;
        grid-template-columns:minmax(0,1fr) !important; box-sizing:border-box;
      }
      ${shelf} > .l-listen-hero-upsell { grid-column:1; }
      ${shelf} .l-listen-wrapper > :is(.l-about-main,.l-sidebar-right) {
        float:none !important; position:static !important; min-width:0; width:100% !important;
        margin:0 !important; padding:0 !important; border:0 !important; box-sizing:border-box;
      }
      ${shelf} .fullHero {
        width:100% !important; height:auto !important; min-height:0 !important; margin:0 !important;
        border:1px solid var(--tempo-revamp-hairline-strong) !important; border-radius:22px !important;
        box-sizing:border-box;
      }
      ${shelf} .fullHero .fullHero__foreground {
        display:flex !important; flex-direction:column !important;
        align-items:stretch !important; gap:14px !important; padding:16px !important; width:100% !important;
      }
      ${shelf} .fullHero .fullHero__artwork {
        order:-2; width:100% !important; max-width:none !important; border-radius:14px !important; overflow:hidden !important;
      }
      ${shelf} .fullHero .fullHero__artwork::before { display:none !important; }
      ${shelf} .fullHero .fullHero__title {
        order:-1; align-self:stretch !important; align-items:start; gap:10px; margin:4px 2px 0 !important;
      }
      ${shelf} .fullHero .fullHero__title :is(.soundTitle__title,.fullHero__titleTextLineBig,.fullHero__titleTextText) {
        font-size:clamp(20px,1.6vw,29px) !important; letter-spacing:-.025em !important;
        display:block; white-space:normal !important; line-height:1.16 !important; overflow-wrap:anywhere; text-wrap:pretty;
      }
      ${shelf} .fullHero .fullHero__titleTextLineBig { margin:0 0 8px !important; }
      ${shelf} .fullHero .fullHero__title :is(.sc-button-play, .fullHero__titleButton button) {
        width:46px !important; height:46px !important; min-width:46px !important; flex:none;
      }
      ${shelf} .fullHero .fullHero__playerArea {
        width:100% !important; align-self:stretch !important; box-sizing:border-box !important; padding:8px !important;
      }
      ${shelf} .fullHero .soundTitle__playButton { width:46px !important; height:46px !important; }
      ${shelf} .fullHero .fullHero__tracksSummary {
        border-top:1px solid var(--tempo-revamp-hairline); padding:14px 0 2px; align-self:stretch !important;
      }
      ${shelf} .fullHero .fullHero__info:empty {display:none !important;}
      ${shelf} .fullHero .fullHero__info { align-self:start !important; }
    }
    @media (min-width:1101px) and (min-height:830px) {
      ${shelf} > :is(.l-hero-banner,.l-listen-hero) { position:sticky !important; top:20px !important; }
    }
    @media (max-width: 980px) {
      ${hero} .fullHero__foreground { grid-template-columns: minmax(86px, 29%) minmax(0,1fr) !important; gap:10px 16px !important; }
      ${hero} .fullHero__artwork::before { display:none; }
      ${hero} .fullHero__info { grid-row:4 !important; justify-self:start; }
      ${hero} .fullHero__title .soundTitle__titleContainer { flex-wrap:wrap; gap:8px; }
      ${hero} .fullHero__artwork { grid-row: 1 / 4 !important; }
      ${hero} .fullHero__playerArea { grid-column: 1 / -1 !important; grid-row:5 !important; }
      ${hero} :is(.fullHero__titleTextLineBig, .soundTitle__title) { font-size: 1.25rem !important; }
    }
  `;
}
