export function buildPlaylistCss(host) {
  const hero = `${host} :is(.systemPlaylistHero, .fullListenHero:has(.fullHero__tracksSummary))`;
  return `
    ${hero} {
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
      ${host} .trackList__item:has(.trackItem):is(:hover, :focus-within) { background: var(--tempo-card-bg-hover) !important; }
    }
    ${hero} .fullHero__foreground {
      position: relative !important;
      z-index: 2 !important;
      display: grid !important;
      grid-template-columns: minmax(140px, 240px) minmax(0, 1fr) !important;
      grid-template-rows: auto auto 1fr auto !important;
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
      width: 100% !important;
      height: auto !important;
      aspect-ratio: 1 !important;
      margin: 0 !important;
      overflow: hidden !important;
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
    ${hero} .fullHero__title { grid-row: 1 !important; }
    ${hero} .fullHero__info { grid-row: 2 !important; }
    ${hero} .fullHero__tracksSummary { grid-row: 3 !important; align-self: start !important; }
    ${hero} .fullHero__playerArea { grid-row: 4 !important; }
    ${hero} :is(.fullHero__titleTextLineBig, .soundTitle__title) { overflow-wrap: anywhere !important; }
    ${host} .trackList__item:has(.trackItem) {
      background: transparent !important;
      border: 0 !important;
      border-radius: var(--tempo-r-sm) !important;
      box-shadow: none !important;
      padding: 0 10px !important;
    }
    ${host} .trackList__item:has(.trackItem.active) {
      background: color-mix(in srgb, var(--tempo-revamp-accent) 12%, transparent) !important;
    }
    ${host} .trackList__item:has(.trackItem):is(:hover, :focus-within) {
      background: color-mix(in srgb, var(--tempo-revamp-ink) 7%, transparent) !important;
      -webkit-backdrop-filter: var(--tempo-revamp-filter-card) !important;
      backdrop-filter: var(--tempo-revamp-filter-card) !important;
      box-shadow: inset 0 1px 0 var(--tempo-revamp-hairline-strong) !important;
    }
    ${host}[data-tempo-glass-off] .trackList__item:has(.trackItem):is(:hover, :focus-within) {
      background: var(--tempo-card-bg-hover) !important;
      -webkit-backdrop-filter: none !important;
      backdrop-filter: none !important;
    }
    ${host} .trackList__item .trackItem { background: transparent !important; min-width: 0 !important; }
    ${host} .trackList__item .trackItem__content { min-width: 0 !important; }
    ${host} .trackList__item :is(.trackItem__username, .trackItem__number, .trackItem__playCount) { color: var(--tempo-revamp-muted) !important; }
    ${host} .trackList__item .trackItem__trackTitle { color: var(--tempo-revamp-ink) !important; }
    ${host} .trackList__item .trackItem__image .image { overflow: hidden !important; }
    ${host} .trackList__item .trackItem__actions { background: transparent !important; }
    ${host} .userBadgeListItem:hover .userBadgeListItem__artwork :is(.image, .sc-artwork, .image__full, img) { transform: none !important; }
    ${host} .l-listen-wrapper:has(.trackList):not(:has(.l-sidebar-right :is(a, button, .sidebarModule))) {
      grid-template-columns: minmax(0, 1fr) !important;
    }
    ${host} .l-listen-wrapper:has(.trackList):not(:has(.l-sidebar-right :is(a, button, .sidebarModule))) .l-about-main {
      width: 100% !important;
      min-width: 0 !important;
    }
    @media (max-width: 1100px) {
      ${host} .l-listen-wrapper:has(.trackList) { grid-template-columns: minmax(0, 1fr) !important; }
      ${host} .l-listen-wrapper:has(.trackList) .l-about-main { width: 100% !important; min-width: 0 !important; }
      ${host} .l-listen-wrapper:has(.trackList) .l-sidebar-right { position: static !important; width: auto !important; min-width: 0 !important; }
    }
    @media (max-width: 600px) {
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      ${hero} { background: var(--tempo-card-bg) !important; }
      ${host} .trackList__item:has(.trackItem):is(:hover, :focus-within) { background: var(--tempo-card-bg-hover) !important; }
    }
    ${hero} .fullHero__foreground { grid-template-columns: minmax(90px, 32%) minmax(0, 1fr) !important; gap: 10px 16px !important; }
      ${hero} .fullHero__artwork { grid-row: 1 / 4 !important; }
      ${hero} .fullHero__playerArea { grid-column: 1 / -1 !important; }
      ${hero} :is(.fullHero__titleTextLineBig, .soundTitle__title) { font-size: 1.25rem !important; }
    }
  `;
}
