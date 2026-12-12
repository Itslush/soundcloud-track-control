export function buildStoryCss(host) {
  const panel = `${host} .artistShortcutsModal`;
  const strip = `${host} .sidebarModule[data-tempo-new-tracks-hero="true"]`;
  return `
    ${strip} [data-tempo-unread="false"] .artistShortcutTile__avatar::before {
      background: var(--tempo-revamp-hairline-strong) !important;
      opacity: .6;
    }
    ${strip} [data-tempo-unread="false"] .artistShortcutTile__avatar::after {
      content: "✓" / "Viewed";
      position: absolute;
      bottom: 1px;
      right: 0;
      z-index: 2;
      background: var(--tempo-revamp-surface);
      border: 1px solid var(--tempo-revamp-hairline-strong);
      color: var(--tempo-revamp-ink);
      border-radius: 50%;
      width: 18px;
      font: 700 12px/18px system-ui;
      text-align: center;
    }
    ${strip}[data-tempo-caught-up="true"] .sidebarHeader::after {
      content: "All caught up";
      color: var(--tempo-revamp-muted);
      font-size: 12px;
      margin-inline-start: 10px;
    }
    ${panel} {
      display: block;
      position: absolute;
      inset: 0;
      margin: auto;
      box-sizing: border-box;
      width: min(810px, 100% - 32px);
      height: min(736px, 100% - 32px);
      color: var(--tempo-revamp-ink);
      background: color-mix(in srgb, var(--tempo-revamp-surface) 86%, transparent);
      border: 1px solid var(--tempo-revamp-hairline-strong);
      border-radius: var(--tempo-r-lg);
      backdrop-filter: var(--tempo-revamp-filter-panel);
      box-shadow: var(--tempo-revamp-shadow-popover), 0 0 0 150vmax rgb(0 0 0 / 55%);
    }
    ${panel} .artistShortcutsModalContent {
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      height: 100%;
      width: 100%;
      padding: 0;
      animation: none;
    }
    ${panel} .modal__heading {
      position: static;
      margin: 0;
      padding: 17px 58px 17px 20px;
      font-weight: 650;
      font-size: 17px;
      line-height: 22px;
      color: inherit;
      border-bottom: 1px solid var(--tempo-revamp-hairline);
    }
    ${panel} .artistsShortcutsLayout__actionButtonBar { top: 8px; right: 10px; }
    ${panel} .artistShortcutsModalContent__closeButton { color: inherit; background: var(--tempo-btn-bg); }
    ${panel} .modal__body {
      display: grid;
      grid-template-columns: minmax(204px, 32%) minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
      padding: 0;
      min-height: 0;
    }
    ${panel} .artistShortcutsLayout__navigation {
      width: auto;
      min-width: 0;
      min-height: 0;
      margin: 0;
      padding: 8px;
      border-right: 1px solid var(--tempo-revamp-hairline);
    }
    ${panel} .artistNavigation__list {
      min-height: 0;
      max-height: 100%;
      overflow: hidden auto;
      overscroll-behavior: contain;
      scrollbar-width: thin !important;
      scrollbar-color: var(--tempo-revamp-hairline-strong) transparent;
    }
    ${panel} .artistNavigation__listItem { padding: 1px 0; }
    ${panel} .artistNavigationItem__button {
      width: 100%;
      border-radius: var(--tempo-r-md);
      color: inherit;
      cursor: pointer;
    }
    ${panel} .artistNavigationItem__button:hover { background: var(--tempo-btn-bg-hover); }
    ${panel} .artistNavigationItem--isActive {
      background: color-mix(in srgb, var(--tempo-revamp-accent) 15%, transparent);
      box-shadow: inset 3px 0 var(--tempo-revamp-accent);
    }
    ${panel} .artistNavigationItem__row { opacity: 1; }
    ${panel} .artistNavigationItem__avatar { flex: none; }
    ${panel} .artistNavigationItem__badge { display: none; }
    ${panel} .artistNavigationItem__name {
      color: inherit;
      margin: 0 0 0 12px;
      line-height: 19px;
      font-size: 14px;
    }
    ${panel} .artistNavigationItem__name::after {
      content: "New";
      display: block;
      color: color-mix(in srgb, var(--tempo-revamp-accent) 60%, var(--tempo-revamp-ink));
      font-weight: 500;
      font-size: 12px;
    }
    ${panel} .artistNavigationItem--isRead .artistNavigationItem__name::after {
      content: "Viewed";
      color: var(--tempo-revamp-muted);
    }
    ${panel} .artistNavigationItem__name[data-tempo-post]::before {
      content: attr(data-tempo-post);
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 12px;
      font-weight: 400;
      line-height: 17px;
      color: var(--tempo-revamp-muted);
      order: 1;
    }
    ${panel} .artistNavigationItem__name[data-tempo-post] {
      display: flex;
      flex-direction: column;
    }
    ${panel} .artistNavigationItem__name[data-tempo-post]::after { order: 2; font-size: 11px; line-height: 16px; }
    ${panel} .artistShortcutsLayout__stories {
      display: grid;
      position: relative;
      grid-template-columns: minmax(0,1fr) 48px 56px 48px minmax(0,1fr);
      grid-template-rows: minmax(0,1fr) 48px auto;
      margin: 0;
      padding: 18px clamp(14px, 3vw, 36px) 14px;
      color: inherit;
      overflow: auto;
    }
    ${panel} .artistShortcutsLayout__stories__wrapper {
      grid-area: 1 / 1 / 2 / -1;
      width: 100%;
      min-height: 220px;
      animation: none;
    }
    ${panel} .storyItemViewerHeader { flex: none; }
    ${panel} .storyItemViewerHeader__username { font-size: 14px; font-weight: 650; }
    ${panel} .storyItemViewerHeader__info { min-width: 0; }
    ${panel} .storyItemViewerHeader__username, ${panel} .story__track :is(.story__track__title, .story__track__artist) {
      display: block;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
      padding: 0;
      background: transparent;
      color: var(--tempo-revamp-ink);
      box-shadow: none;
    }
    ${panel} .storyItemInfo__timeIndicator, ${panel} .storyItemInfo__text,
    ${panel} .story__caption { color: var(--tempo-revamp-muted); }
    ${panel} .storyItemProgress__progressbar-placeholder { background: var(--tempo-revamp-hairline-strong); }
    ${panel} .storyItemProgress__progressbar-current { background: var(--tempo-revamp-accent); }
    ${panel} .story__caption { margin-top: 6px; overflow-y: auto; max-height: 40px; }
    ${panel} .story__animatedContainer { flex: 1; min-height: 96px; height: auto; margin: 12px 0 0; animation: none; }
    ${panel} .story__artwork { background: none; border-radius: 0; }
    ${panel} .story__artwork__anchor {
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
    }
    ${panel} .story__artwork .artwork {
      height: 100%;
      width: auto;
      max-width: 100%;
      aspect-ratio: 1;
      border-radius: var(--tempo-r-md);
      object-fit: contain;
    }
    ${panel} .story__track {
      position: static;
      grid-row: 2;
      width: 100%;
      text-align: center;
    }
    ${panel} .story__track .story__track__title { font-size: 19px; line-height: 25px; }
    ${panel} .story__track .story__track__artist { font: inherit; font-size: 14px; line-height: 21px; color: var(--tempo-revamp-muted); }
    ${panel} .story__artwork__anchor:hover .story__track__title { text-decoration: underline; }
    ${panel} .story__playButtonWrapper { display: none !important; }
    ${panel} .storyFooter { margin: 6px 0; padding: 0; }
    ${panel} .storyFooter__moreActionsContainer { z-index: 2; }
    ${panel} .artistShortcutsLayout__error { grid-column: 1 / -1; }
    ${panel} .story__navigation__button {
      grid-row: 2;
      place-self: center;
      height: 40px;
      min-height: 0;
      width: 40px;
      margin: 0;
      border-radius: 50%;
    }
    ${panel} .story__navigation__left { grid-column: 2; }
    ${panel} .story__navigation__right { grid-column: 4; }
    ${panel} .tempo-preview { display: contents; }
    ${panel} .tempo-preview button {
      grid-area: 2 / 3;
      place-self: center;
      display: grid;
      place-items: center;
      background: var(--tempo-revamp-ink);
      color: var(--tempo-revamp-surface);
      border: 0;
      border-radius: 50%;
      height: 44px;
      width: 44px;
      cursor: pointer;
    }
    ${panel} .tempo-preview :is([data-paused="true"] svg:last-child, [data-paused="false"] svg:first-child) { display: none; }
    ${panel} .tempo-preview svg { fill: currentColor; }
    ${panel} .tempo-preview input {
      grid-area: 3 / 1 / 4 / -1;
      margin: 0 44px;
      align-self: center;
      width: calc(100% - 88px);
      min-width: 0;
      height: 24px;
      cursor: pointer;
      accent-color: var(--tempo-revamp-accent);
      appearance: none;
      background: linear-gradient(to right, var(--tempo-revamp-accent) var(--progress), var(--tempo-revamp-hairline-strong) var(--progress)) center / 100% 3px no-repeat;
      padding: 0;
      border: 0;
    }
    ${panel} .tempo-preview input::-webkit-slider-thumb {
      appearance: none;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--tempo-revamp-accent);
    }
    ${panel} .tempo-preview input::-moz-range-thumb { background: var(--tempo-revamp-accent); border: 0; }
    ${panel} .tempo-preview span { grid-row: 3; line-height: 28px; font-size: 12px; font-variant-numeric: tabular-nums; }
    ${panel} .tempo-preview span:first-of-type { grid-column: 1; }
    ${panel} .tempo-preview span:last-of-type { grid-column: -2; justify-self: end; }
    ${panel} :is(button, input, a):focus-visible { outline: 2px solid var(--tempo-revamp-accent); outline-offset: -2px; }
    ${host}:is([data-tempo-solid-player="true"], [data-tempo-glass-off]) .artistShortcutsModal {
      backdrop-filter: none;
      background: var(--tempo-revamp-surface);
    }
    @media (max-width: 860px) {
      ${strip} .sidebarHeader { padding-right: 0 !important; flex-wrap: wrap; }
      ${strip} .tempo-nt-controls { position: static; margin-top: 6px; }
    }
    @media (max-width: 680px) {
      ${panel} { width: calc(100% - 12px); height: calc(100% - 12px); }
      ${panel} .modal__body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
      ${panel} .artistShortcutsLayout__navigation { border: 0; padding: 4px; }
      ${panel} .artistNavigation__list {
      min-height: 0;
      max-height: 100%; display: flex; overflow: auto hidden; }
      ${panel} .artistNavigation__listItem { flex: 0 0 168px; }
      ${panel} .artistNavigationItem--isActive { box-shadow: inset 0 -2px var(--tempo-revamp-accent); }
    }
    @media (max-height: 610px) {
      ${panel} .artistNavigationItem__name[data-tempo-post]::before {
      content: attr(data-tempo-post);
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 12px;
      font-weight: 400;
      line-height: 17px;
      color: var(--tempo-revamp-muted);
      order: 1;
    }
    ${panel} .artistNavigationItem__name[data-tempo-post] {
      display: flex;
      flex-direction: column;
    }
    ${panel} .artistNavigationItem__name[data-tempo-post]::after { order: 2; font-size: 11px; line-height: 16px; }
    ${panel} .artistShortcutsLayout__stories { padding-block: 6px; grid-template-rows: minmax(245px, 1fr) 46px auto; }
      ${panel} .story__caption { max-height: 20px; }
      ${panel} .story__animatedContainer { margin-top: 4px; }
      ${panel} .story__artwork__anchor { gap: 4px; }
    }
  `;
}
