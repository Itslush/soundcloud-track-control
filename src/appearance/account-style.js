export function buildAccountCss(host) {
  const scroll = `${host} :is(.tempo-rail-library,.inbox__listWrapper,.l-footer[data-tempo-links],.headerMenu,.queue__scrollableInner)`;
  return `
    ${scroll} { scrollbar-width:thin; scrollbar-color:color-mix(in srgb,var(--tempo-revamp-ink) 24%,transparent) transparent; }
    @supports selector(::-webkit-scrollbar) {
      ${scroll} { scrollbar-width:auto !important; scrollbar-color:auto !important; }
      ${scroll}::-webkit-scrollbar { width:5px !important; height:5px !important; background:transparent !important; }
      ${scroll}::-webkit-scrollbar-track { background:transparent !important; }
      ${scroll}::-webkit-scrollbar-button { display:none !important; width:0 !important; height:0 !important; }
      ${scroll}::-webkit-scrollbar-thumb {
        border-radius:12px; background:color-mix(in srgb,var(--tempo-revamp-ink) 24%,transparent) !important;
      }
      ${scroll}::-webkit-scrollbar-thumb:hover { background:var(--tempo-revamp-muted) !important; }
    }
    @media (max-height:650px) {
      ${host} .header__inner .header__right { padding-top:5px !important; gap:3px !important; }
      ${host} .header__inner .tempo-rail-library { padding-top:6px; }
    }

    ${host} .dropdownMenu:has(.profileMenu__listener) {
      position:fixed !important; inset:auto auto 58px 12px !important; transform:none !important;
      width:min(278px,calc(100vw - 24px)) !important; max-height:calc(100dvh - 74px);
      overflow-y:auto !important; border-radius:18px !important;
      background:var(--tempo-revamp-glass-panel) !important;
    }
    ${host} .headerMenu.profileMenu { width:auto !important; min-width:0 !important; }
    ${host} .headerMenu .profileMenu__listener { margin:0 !important; padding:9px !important; }
    ${host} .profileMenu__listener li { margin:0 !important; height:auto !important; }
    ${host} .profileMenu__listener li:first-child::before,
    ${host} .profileMenu__listener li:has(a[href="/people"])::before,
    ${host} .profileMenu__listener li:has(.profileMenu__premium)::before {
      content:'Listening'; display:block; font-size:11px; font-weight:700; letter-spacing:.045em;
      color:var(--tempo-revamp-muted); padding:7px 10px 4px;
    }
    ${host} .profileMenu__listener li:has(a[href="/people"])::before,
    ${host} .profileMenu__listener li:has(.profileMenu__premium)::before {
      content:'Discover'; margin-top:5px; padding-top:10px; border-top:1px solid var(--tempo-revamp-hairline);
    }
    ${host} .profileMenu__listener li:has(.profileMenu__premium)::before { content:'Artist tools'; }
    ${host} .headerMenu .profileMenu__listener .headerMenu__link {
      display:flex !important; align-items:center; gap:10px; min-height:36px;
      box-sizing:border-box; font-size:13px !important; padding:8px 10px !important; border-radius:10px !important;
    }
    ${host} .profileMenu__listener .headerMenu__link svg { margin:0 !important; color:var(--tempo-revamp-muted); }
    ${host} .headerMenu .profileMenu__listener .headerMenu__link:is(:hover,:focus-visible) {
      color:var(--tempo-revamp-ink) !important;
      background:color-mix(in srgb,var(--tempo-revamp-accent) 15%,transparent) !important;
    }
    ${host} .profileMenu__listener .headerMenu__link[href*=".soundcloud.com/"]::after {
      content:'↗'; margin-left:auto; color:var(--tempo-revamp-muted);
    }
    ${host} .tempo-site-links {
      order:-1; cursor:pointer; font:inherit; border:0; background:none; text-align:left; flex:1 0 100% !important;
      width:100% !important; min-height:30px;
    }
    ${host} .header__right:has(> .tempo-site-links) {
      border-top:0 !important; padding-top:0 !important;
    }
    ${host} .header__right > .tempo-site-links {
      position:relative; margin-bottom:13px;
    }
    ${host} .header__right > .tempo-site-links::after {
      content:''; position:absolute; inset:auto 0 -7px; height:1px;
      background:var(--tempo-revamp-hairline); pointer-events:none;
    }
    ${host} .l-footer[data-tempo-links]:not(:popover-open) { display:none !important; }
    ${host} .l-footer[data-tempo-links]:popover-open {
      display:flex !important; flex-wrap:wrap; gap:0;
      position:fixed !important; inset:auto auto 18px calc(var(--tempo-rail-w) + 10px) !important;
      width:min(352px,calc(100vw - var(--tempo-rail-w) - 24px)) !important;
      max-height:calc(100dvh - 36px); overflow:auto;
      box-sizing:border-box; padding:10px !important; margin:0 !important; font-size:0 !important;
      color:transparent !important; background:var(--tempo-revamp-glass-panel) !important;
      border:1px solid var(--tempo-revamp-hairline-strong) !important; border-radius:16px !important;
      backdrop-filter:var(--tempo-revamp-filter-panel-css) !important; box-shadow:var(--tempo-revamp-shadow-popover);
    }
    ${host} .l-footer[data-tempo-links] a {
      display:block; flex:1 0 50%; box-sizing:border-box; font-size:13px !important; line-height:18px;
      padding:10px; color:var(--tempo-revamp-ink) !important; border-radius:8px; text-decoration:none;
    }
    ${host} .l-footer[data-tempo-links] a:is(:hover,:focus-visible) { background:var(--tempo-btn-bg-hover); }
    ${host} .l-footer[data-tempo-links] .footer__localeSelector { flex:1 0 100%; margin:4px 0 0 !important; padding-top:4px; border-top:1px solid var(--tempo-revamp-hairline); }
    ${host} .l-footer[data-tempo-links] .localeSelector_language { color:var(--tempo-revamp-accent); }

    /* Use the same image box and two-line caption for artists and releases. */
    ${host} .tileGallery__sliderPanelSlide :is(.userBadgeListItem,.playableTile,.systemPlaylistTile) {
      width:100% !important; padding:10px !important; margin:0 !important;
      border:1px solid transparent !important; border-radius:14px !important; box-sizing:border-box;
    }
    ${host} .tileGallery__sliderPanelSlide :is(.userBadgeListItem,.playableTile,.systemPlaylistTile):is(:hover,:focus-within) {
      background:var(--tempo-btn-bg) !important; border-color:var(--tempo-revamp-hairline) !important;
      backdrop-filter:var(--tempo-revamp-filter-card) !important;
    }
    ${host}:not([data-tempo-glass-off]) :is(.l-container,#content,.tileGallery__sliderPanelSlide)
      :is(.userBadgeListItem,.userBadgeListItem__wrapper,.systemPlaylistTile,.playableTile,.soundList__item,.soundBadge,.userTile):is(:hover,:focus-within) {
      background:linear-gradient(112deg,color-mix(in srgb,var(--tempo-revamp-accent) 10%,transparent),transparent 80%),
        color-mix(in srgb,var(--tempo-revamp-ink) 5%,transparent) !important;
      border-color:var(--tempo-revamp-hairline) !important;
      backdrop-filter:var(--tempo-revamp-filter-card) !important;
      box-shadow:inset 0 0 0 1px var(--tempo-revamp-hairline) !important;
      border-radius:12px !important;
    }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem {
      display:grid !important; grid-template-columns:minmax(0,1fr) auto; gap:0 6px;
      text-align:left !important; container:artist / inline-size;
    }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__artwork {
      grid-area:1 / 1 / 2 / -1; width:100% !important; max-width:none !important;
      margin:0 0 8px !important; aspect-ratio:1; overflow:hidden; border-radius:12px;
      background:linear-gradient(145deg,var(--tempo-btn-bg),transparent);
    }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__image {
      inset:5% !important; width:90% !important; height:90% !important; border-radius:50%; overflow:hidden;
    }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__title { grid-area:2 / 1; min-width:0; margin:0 !important; }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__subtitle { grid-area:3 / 1; margin:0 !important; }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__action { grid-area:2 / 2 / 4; margin:0 !important; }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__heading { display:block; }
    ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__action .sc-button-follow { min-height:28px; padding:4px 9px !important; border-radius:16px !important; }
    @container artist (max-width:185px) {
      ${host} .tileGallery__sliderPanelSlide .userBadgeListItem__action { grid-area:1 / 1 / 2 / -1; place-self:end; z-index:2; margin:0 4px 12px !important; }
      ${host} .tileGallery__sliderPanelSlide :is(.userBadgeListItem__title,.userBadgeListItem__subtitle) { grid-column:1/-1; }
    }

  `;
}
