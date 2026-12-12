export function buildRevampPagesCss(ui, lightUi, host) {
  return `
      /* 4. Nuke 2014 black shrinkwrap boxes everywhere */
      ${ui} :is(
        .profileHeaderInfo__userName, .profileHeaderInfo__additional,
        .fullHero__title .soundTitle__title, .fullHero__title .soundTitle__username,
        .fullHero__title .soundTitle__usernameText,
        .visualSound__wrapper .soundTitle__title, .visualSound__wrapper .soundTitle__username,
        .visualSound__wrapper .soundTitle__usernameText,
        .g-type-shrinkwrap-block, .g-type-shrinkwrap-inline,
        .g-type-shrinkwrap-primary, .g-type-shrinkwrap-secondary,
        .g-type-shrinkwrap-large-primary, .g-type-shrinkwrap-large-secondary
      ) {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
      }
      ${ui} :is(
        .g-type-shrinkwrap-block, .g-type-shrinkwrap-inline,
        .g-type-shrinkwrap-primary, .g-type-shrinkwrap-secondary,
        .g-type-shrinkwrap-large-primary, .g-type-shrinkwrap-large-secondary
      )::before,
      ${ui} :is(
        .g-type-shrinkwrap-block, .g-type-shrinkwrap-inline,
        .g-type-shrinkwrap-primary, .g-type-shrinkwrap-secondary,
        .g-type-shrinkwrap-large-primary, .g-type-shrinkwrap-large-secondary
      )::after { display: none !important; background: transparent !important; }

      /* 5. UNIFIED HORIZONTAL UNDERLINE TABS (Library, Artist Profile, Network, Feed) */
      ${host} :is(.collectionNav.g-tabs, .userInfoBar .g-tabs, .networkTabs.g-tabs) {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 4px !important;
        padding: 0 !important;
        margin: 0 !important;
        border: 0 !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      ${host} :is(.collectionNav.g-tabs, .userInfoBar .g-tabs, .networkTabs.g-tabs) .g-tabs-item {
        margin: 0 !important;
        padding: 0 !important;
      }
      ${host} :is(.collectionNav.g-tabs, .userInfoBar .g-tabs, .networkTabs.g-tabs) .g-tabs-link {
        position: relative !important;
        display: inline-flex !important;
        align-items: center !important;
        height: 38px !important;
        padding: 0 12px !important;
        border: 0 !important;
        border-bottom: 2px solid transparent !important;
        border-radius: var(--tempo-r-sm) var(--tempo-r-sm) 0 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        font-size: 14px !important;
        font-weight: 600 !important;
        line-height: 1.2 !important;
        color: var(--tempo-revamp-muted) !important;
        transition: color 140ms var(--tempo-revamp-ease), background-color 140ms var(--tempo-revamp-ease), border-color 140ms var(--tempo-revamp-ease);
      }
      @media (hover: hover) {
        ${host} :is(.collectionNav.g-tabs, .userInfoBar .g-tabs, .networkTabs.g-tabs) .g-tabs-link:hover {
          color: var(--tempo-revamp-ink) !important;
          background: var(--tempo-btn-bg) !important;
        }
      }
      ${host} :is(.collectionNav.g-tabs, .userInfoBar .g-tabs, .networkTabs.g-tabs) .g-tabs-link.active,
      ${host} :is(.collectionNav.g-tabs, .userInfoBar .g-tabs, .networkTabs.g-tabs) .g-tabs-link.active:hover {
        color: var(--tempo-revamp-ink) !important;
        border-bottom-color: var(--tempo-revamp-accent) !important;
        background: transparent !important;
        box-shadow: none !important;
      }

      /* 6. HOME / DISCOVER: Clean Editorial Full-Width Shelves (zero nested boxes, zero hidden tracks) */
      ${host} .modular-home-mixed-selection,
      ${host} .modular-home-mixed-selection .lazyLoadingList__list {
        display: flex !important;
        flex-direction: column !important;
        gap: 28px !important;
        width: 100% !important;
      }
      ${host} .mixedModularHome__item {
        width: 100% !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      ${host} .mixedModularHome__item:empty,
      ${host} .mixedModularHome__item:not(:has(.mixedSelectionModule, .selectionModule, .velvetCakeModule, .latestUploadContainer, .homeSduiEmbed, .playableTile)) {
        display: none !important;
      }
      ${host} :is(.mixedSelectionModule, .selectionModule) {
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 22px 14px 18px !important;
        margin: 0 !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        box-shadow: none !important;
      }
      ${host} :is(.mixedSelectionModule__titleText, .selectionModule__titleText) {
        font-size: 1.1875rem !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
        line-height: 1.2 !important;
        margin: 0 !important;
        padding: 0 !important;
        color: var(--tempo-revamp-ink) !important;
      }
      /* Kill SoundCloud's asymmetric 16px left indent, 48px bottom gap & 208px height cap */
      ${host} :is(.mixedSelectionModule, .selectionModule) .tileGallery__slider {
        margin-left: 0 !important;
        padding: 0 !important;
      }
      ${host} :is(.mixedSelectionModule, .selectionModule) .tileGallery__sliderPanel:not(:has(.artistConnectItem)) {
        max-height: none !important;
        height: auto !important;
      }
      ${host} :is(.mixedSelectionModule, .selectionModule) .tileGallery__sliderPanelSlide {
        flex: 0 0 25% !important;
        width: 25% !important;
        padding: 0 14px 0 0 !important;
        margin: 0 !important;
        box-sizing: border-box !important;
      }
      @media (min-width: 1520px) {
        ${host} :is(.mixedSelectionModule, .selectionModule) .tileGallery__sliderPanelSlide {
          flex: 0 0 20% !important;
          width: 20% !important;
        }
      }
      @media (max-width: 1040px) {
        ${host} :is(.mixedSelectionModule, .selectionModule) .tileGallery__sliderPanelSlide {
          flex: 0 0 33.333% !important;
          width: 33.333% !important;
        }
      }
      @media (max-width: 740px) {
        ${host} :is(.mixedSelectionModule, .selectionModule) .tileGallery__sliderPanelSlide {
          flex: 0 0 50% !important;
          width: 50% !important;
        }
      }
      ${host} .tileGallery__sliderButton.tileGallery__sliderButton {
        position: absolute !important;
        z-index: 6 !important;
        width: 36px !important;
        height: 36px !important;
        min-width: 36px !important;
        padding: 0 !important;
        border-radius: 999px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: color-mix(in srgb, var(--tempo-revamp-surface) 78%, var(--tempo-revamp-raised)) !important;
        border: 1.5px solid color-mix(in srgb, var(--tempo-revamp-ink) 28%, transparent) !important;
        box-shadow: 0 8px 24px rgb(0 0 0 / 64%), 0 0 0 2px var(--tempo-revamp-ground) !important;
        color: var(--tempo-revamp-ink) !important;
        opacity: 0.98 !important;
      }
      ${lightUi} .tileGallery__sliderButton.tileGallery__sliderButton {
        background: var(--tempo-revamp-surface) !important;
        border-color: color-mix(in srgb, var(--tempo-revamp-ink) 26%, transparent) !important;
        box-shadow: 0 8px 22px rgb(15 23 42 / 24%), 0 0 0 2px var(--tempo-revamp-ground) !important;
      }
      ${host} :is(.tileGallery__slideForwardButton, .tileGallery__sliderButton.sc-button-next) { right: -14px !important; }
      ${host} :is(.tileGallery__slideBackwardButton, .tileGallery__sliderButton.sc-button-prev) { left: -14px !important; }
      @media (hover: hover) and (pointer: fine) {
        ${host} .tileGallery__sliderButton.tileGallery__sliderButton:hover {
          background: var(--tempo-revamp-surface) !important;
          border-color: var(--tempo-revamp-accent) !important;
          color: var(--tempo-revamp-accent) !important;
          opacity: 1 !important;
        }
      }

      /* 7. LIBRARY (/you/*): Full-Width Multi-Column Grids + Restyled Toolbar, Filter, View Toggle & Following */
      ${host} .l-collection > .l-nav { margin: 4px 0 14px !important; }
      ${host} .collectionSection__top,
      ${host} .playHistory__top {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 16px !important;
        padding: 4px 2px 18px !important;
        margin: 0 0 18px !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
      }
      ${host} :is(.collectionSection__subHeading, .playHistory__subHeading) {
        font-size: 0.9375rem !important;
        font-weight: 500 !important;
        color: var(--tempo-revamp-muted) !important;
        margin: 0 !important;
        line-height: 1.4 !important;
      }
      ${host} .collectionSection__heading {
        font-size: 1.125rem !important;
        font-weight: 700 !important;
        letter-spacing: -0.015em !important;
        color: var(--tempo-revamp-ink) !important;
        margin: 0 !important;
      }
      ${host} .collectionSection__filters {
        width: auto !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 14px !important;
      }
      ${host} .listDisplayToggle {
        display: inline-flex !important;
        align-items: center !important;
        gap: 10px !important;
      }
      ${host} .listDisplayToggle__title {
        font-size: 12.5px !important;
        font-weight: 500 !important;
        color: var(--tempo-revamp-muted) !important;
        margin: 0 !important;
      }
      ${host} .listDisplayToggle__options {
        display: inline-grid !important;
        grid-template-columns: 30px 30px !important;
        align-items: center !important;
        justify-items: center !important;
        gap: 2px !important;
        width: auto !important;
        min-width: 0 !important;
        height: 36px !important;
        padding: 2px !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        border-radius: var(--tempo-r-sm) !important;
        background: var(--tempo-input-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
      }
      ${host} .listDisplayToggle__options::before,
      ${host} .listDisplayToggle__options::after {
        content: none !important;
        display: none !important;
      }
      ${host} .listDisplayToggle__options > * {
        margin: 0 !important;
        padding: 0 !important;
        float: none !important;
      }
      ${host} :is(.listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle) {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 30px !important;
        height: 30px !important;
        min-width: 30px !important;
        max-width: 30px !important;
        min-height: 30px !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        border-radius: calc(var(--tempo-r-sm) - 3px) !important;
        background: transparent !important;
        box-shadow: none !important;
        color: var(--tempo-revamp-muted) !important;
        transition: background-color 140ms var(--tempo-revamp-ease), color 140ms var(--tempo-revamp-ease);
      }
      ${host} :is(.listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle) > :is(div, span) {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      ${host} :is(.listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle).sc-button-selected {
        background: color-mix(in srgb, var(--tempo-revamp-ink) 13%, transparent) !important;
        box-shadow: inset 0 1px 0 var(--tempo-revamp-rim) !important;
        color: var(--tempo-revamp-accent) !important;
      }
      ${lightUi} :is(.listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle).sc-button-selected {
        background: rgb(255 255 255 / 92%) !important;
        box-shadow: 0 1px 3px rgb(15 23 42 / 14%) !important;
      }
      /* Unified flat matte inputs site-wide (Library Filter, Forms — excludes Search which keeps 36px icon clearance) */
      ${host} :is(.textfield__input, .sc-input, input.sc-input-medium):not(.headerSearch__input) {
        height: 36px !important;
        min-width: 210px;
        padding: 0 14px !important;
        border-radius: var(--tempo-r-sm) !important;
        border: 1px solid var(--tempo-revamp-border-input) !important;
        background: var(--tempo-input-bg) !important;
        color: var(--tempo-revamp-ink) !important;
        font-size: 13px !important;
        box-shadow: none !important;
        box-sizing: border-box !important;
      }
      ${host} :is(.textfield__input, .sc-input)::placeholder {
        color: var(--tempo-revamp-muted) !important;
        opacity: 0.78;
      }
      ${host} .collectionSection__filterSelect .sc-button-dropdown {
        height: 34px !important;
        min-height: 34px !important;
        padding: 0 28px 0 12px !important;
        border-radius: var(--tempo-r-sm) !important;
      }

      /* CRITICAL FIX: Keep .collectionSection__list as block (NEVER grid!) and grid the real .badgeList > ul! */
      ${host} .collectionSection__list { display: block !important; width: 100% !important; }
      ${host} .badgeList,
      ${host} .badgeList.sc-mx-2x {
        margin-inline: 0 !important;
        width: 100% !important;
      }
      ${host} .badgeList > ul.lazyLoadingList__list {
        display: grid !important;
        grid-template-columns: repeat(auto-fill, minmax(174px, 1fr)) !important;
        gap: 20px 16px !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      ${host} .badgeList > ul.lazyLoadingList__list::before,
      ${host} .badgeList > ul.lazyLoadingList__list::after {
        content: none !important;
        display: none !important;
      }
      ${host} .badgeList > ul.lazyLoadingList__list > .badgeList__item {
        width: auto !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        float: none !important;
      }

      /* Flat matte album, playlist & artist tiles across Home, Discover & Library */
      ${host} .playableTile,
      ${host} .playableTile.sc-mb-6x {
        width: 100% !important;
        margin: 0 !important;
        padding: 8px !important;
        box-sizing: border-box !important;
        border-radius: var(--tempo-r-md) !important;
        background: transparent !important;
        border: 1px solid transparent !important;
        box-shadow: none !important;
        transition: background-color 150ms var(--tempo-revamp-ease), border-color 150ms var(--tempo-revamp-ease);
      }
      @media (hover: hover) {
        ${host} .playableTile:hover {
          background: var(--tempo-card-bg-hover) !important;
          border-color: var(--tempo-revamp-hairline) !important;
        }
      }
      ${host} .playableTile__artwork { width: 100% !important; }
      ${host} .playableTile__artwork :is(.image, .sc-artwork) {
        border-radius: var(--tempo-r-sm) !important;
        overflow: hidden;
        outline: 1px solid oklch(1 0 0 / 0.1);
        outline-offset: -1px;
        box-shadow: none;
      }
      ${lightUi} .playableTile__artwork :is(.image, .sc-artwork) { outline-color: oklch(0 0 0 / 0.1); }
      ${host} .playableTile__description { margin-top: 8px !important; }
      ${host} .playableTile__heading {
        font-size: 13.5px !important;
        font-weight: 600 !important;
        line-height: 1.3 !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} .playableTile__usernameHeading {
        font-size: 12.5px !important;
        line-height: 1.35 !important;
        color: var(--tempo-revamp-muted) !important;
      }

      /* Following Artist Grid Cards (.userBadgeListItem) */
      ${host} .userBadgeListItem {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        text-align: center !important;
        width: 100% !important;
        padding: 14px 10px !important;
        box-sizing: border-box !important;
        border-radius: var(--tempo-r-md) !important;
        border: 1px solid transparent !important;
        background: transparent !important;
        transition: background-color 150ms var(--tempo-revamp-ease), border-color 150ms var(--tempo-revamp-ease);
      }
      @media (hover: hover) {
        ${host} .userBadgeListItem:hover {
          background: var(--tempo-card-bg-hover) !important;
          border-color: var(--tempo-revamp-hairline) !important;
        }
      }
      ${host} .userBadgeListItem__artwork {
        width: 100% !important;
        max-width: 164px !important;
        padding-top: 0 !important;
        height: auto !important;
        aspect-ratio: 1 / 1 !important;
        position: relative !important;
      }
      ${host} .userBadgeListItem__image {
        position: absolute !important;
        inset: 0 !important;
        display: block !important;
        width: 100% !important;
        height: 100% !important;
      }
      ${host} .userBadgeListItem__artwork :is(.image, .sc-artwork, .image__full) {
        width: 100% !important;
        height: 100% !important;
        aspect-ratio: 1 / 1 !important;
        border-radius: 999px !important;
        overflow: hidden !important;
        background-size: cover !important;
        background-position: center !important;
        object-fit: cover !important;
        outline: 1px solid oklch(1 0 0 / 0.1);
        outline-offset: -1px;
      }
      ${lightUi} .userBadgeListItem__artwork :is(.image, .sc-artwork, .image__full) { outline-color: oklch(0 0 0 / 0.1); }
      ${host} .userBadgeListItem__title { width: 100% !important; margin-top: 10px !important; }
      ${host} .userBadgeListItem__heading { max-width: 100% !important; font-size: 13.5px !important; font-weight: 600 !important; color: var(--tempo-revamp-ink) !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }
      ${host} .userBadgeListItem__subtitle { font-size: 12px !important; font-variant-numeric: tabular-nums; color: var(--tempo-revamp-muted) !important; }

      /* 8. SEARCH RESULTS PAGE (/search): Fix 1240px title overflow, sticky filters & top alignment */
      ${host} .searchTitle {
        position: static !important;
        width: auto !important;
        max-width: none !important;
        height: auto !important;
        padding: 0 0 14px !important;
        margin: 0 !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        background: transparent !important;
      }
      ${host} .searchTitle__text { font-size: 1.375rem !important; font-weight: 700 !important; letter-spacing: -0.02em !important; color: var(--tempo-revamp-ink) !important; }
      @media (min-width: 900px) {
        ${host} .l-search.l-fixed-fluid {
          display: grid !important;
          grid-template-columns: 224px minmax(0, 1fr) !important;
          column-gap: 28px !important;
          row-gap: 18px !important;
          align-items: start !important;
        }
        ${host} .l-search .l-fixed-top { grid-column: 1 / -1 !important; position: static !important; }
        ${host} .l-search .l-fixed-left { position: static !important; width: auto !important; float: none !important; padding-top: 0 !important; margin-top: 0 !important; }
        ${host} .l-search .searchOptions__scrollable { position: sticky !important; top: 20px !important; width: auto !important; height: auto !important; padding-top: 0 !important; margin-top: 0 !important; max-height: calc(100dvh - 130px) !important; }
        ${host} .l-search .l-main { margin: 0 !important; padding-top: 0 !important; width: auto !important; min-width: 0 !important; }
        ${host} .l-search :is(.search, .search__listWrapper, .searchList, .resultCounts) { margin-top: 0 !important; padding-top: 0 !important; }
      }
      ${host} .g-nav-item {
        border-radius: var(--tempo-r-sm) !important;
        background: transparent !important;
        transition: background-color 140ms var(--tempo-revamp-ease);
      }
      ${host} :is(.searchOptions__navigationLink, .g-nav-link, .searchOptions__filter) {
        border-radius: var(--tempo-r-sm) !important;
        padding: 7px 10px !important;
        color: var(--tempo-revamp-muted) !important;
        background: transparent !important;
        font-weight: 500 !important;
      }
      @media (hover: hover) {
        ${host} :is(.g-nav-item:hover, .searchOptions__filter:hover) {
          background: var(--tempo-btn-bg) !important;
        }
        ${host} :is(.g-nav-item:hover .g-nav-link, .searchOptions__filter:hover) {
          color: var(--tempo-revamp-ink) !important;
        }
      }
      ${host} :is(
        .g-nav-item.active,
        .searchOptions__navigationItem.active,
        .searchOptions__filter.active
      ) {
        background: var(--tempo-active-bg) !important;
        color: var(--tempo-revamp-ink) !important;
      }
      ${host} :is(
        .g-nav-item.active > .g-nav-link,
        .searchOptions__navigationItem.active > .searchOptions__navigationLink
      ) {
        background: transparent !important;
        color: var(--tempo-revamp-ink) !important;
        font-weight: 600 !important;
      }
      ${host} .g-nav-item.active::after,
      ${host} .g-nav-item.active > .g-nav-link::after { display: none !important; }

      /* 9. TRACK, PLAYLIST & SYSTEM PLAYLIST (PICKS) HEROES: Split Cinema Stage */
      ${host} :is(.fullListenHero, .systemPlaylistHero.fullHero) {
        position: relative !important;
        margin: 4px auto 22px !important;
        border-radius: var(--tempo-r-lg) !important;
        overflow: hidden !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        background: var(--tempo-card-bg) !important;
        min-height: 320px !important;
        height: auto !important;
      }
      ${host} :is(.fullListenHero__background, .fullHero__background),
      ${host} .systemPlaylistHero > div:has(.backgroundGradient) {
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        z-index: 0 !important;
        pointer-events: none !important;
      }
      ${host} .systemPlaylistHero .backgroundGradient {
        position: absolute !important;
        inset: 0 !important;
        height: 100% !important;
        opacity: 0.34;
      }
      ${lightUi} .systemPlaylistHero .backgroundGradient { opacity: 0.18; }
      ${host} .systemPlaylistHero::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(125deg, color-mix(in srgb, var(--tempo-card-bg) 76%, transparent) 0%, color-mix(in srgb, var(--tempo-card-bg) 42%, transparent) 100%);
        z-index: 1;
        pointer-events: none;
      }
      ${host}[data-tempo-ambient="true"] :is(.fullListenHero__background, .fullHero__background) {
        background:
          radial-gradient(ellipse 65% 85% at 15% 24%, rgba(var(--tempo-ambient-rgb, var(--tempo-page-accent-rgb, 255,85,0)), var(--tempo-revamp-ambient-alpha)), transparent 65%),
          radial-gradient(ellipse 60% 80% at 86% 78%, rgba(var(--tempo-ambient-rgb-2, var(--tempo-ambient-rgb, var(--tempo-page-accent-rgb, 255,85,0))), var(--tempo-revamp-ambient-alpha-2)), transparent 68%),
          var(--tempo-card-bg) !important;
      }
      @media (min-width: 900px) {
        ${host} .fullHero__foreground,
        ${host} .systemPlaylistHero__foreground.fullHero__foreground {
          position: relative !important;
          z-index: 2 !important;
          display: grid !important;
          grid-template-columns: 268px minmax(0, 1fr) auto !important;
          grid-template-rows: auto 1fr auto !important;
          column-gap: 28px !important;
          row-gap: 16px !important;
          height: auto !important;
          min-height: 320px !important;
          padding: 26px 28px !important;
          box-sizing: border-box !important;
        }
        ${host} .fullHero__artwork {
          position: static !important;
          grid-column: 1 !important;
          grid-row: 1 / 4 !important;
          width: 268px !important;
          height: 268px !important;
          align-self: center !important;
          margin: 0 !important;
          overflow: hidden !important;
          border-radius: var(--tempo-r-md) !important;
        }
        ${host} .fullHero__artwork :is(.listenArtworkWrapper, .listenArtworkWrapper__artwork, .image, .sc-artwork, .image__full) {
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }
        ${host} .fullHero__title { position: static !important; grid-column: 2 !important; grid-row: 1 !important; width: auto !important; max-width: none !important; margin: 0 !important; align-items: center !important; }
        ${host} .fullHero__info { position: static !important; grid-column: 3 !important; grid-row: 1 !important; width: auto !important; text-align: right !important; margin: 0 !important; }
        ${host} .fullHero__tracksSummary { position: static !important; grid-column: 2 !important; grid-row: 2 !important; align-self: end !important; justify-self: start !important; width: auto !important; height: auto !important; margin: 0 !important; }
        ${host} .fullHero__playerArea {
          position: static !important;
          grid-column: 2 / 4 !important;
          grid-row: 3 !important;
          width: 100% !important;
          height: auto !important;
          margin: 0 !important;
          padding: 12px 14px !important;
          border-radius: var(--tempo-r-md) !important;
          background: color-mix(in srgb, var(--tempo-revamp-ground) 56%, transparent) !important;
          border: 1px solid var(--tempo-revamp-hairline) !important;
          box-sizing: border-box !important;
        }
        ${host} .systemPlaylistHero .fullHero__playerArea:empty,
        ${host} .systemPlaylistHero .fullHero__playerArea:not(:has(canvas)) { display: none !important; }
      }
      /* Redesigned horizontal Studio Matte Track Count pill (replaces giant 2014 black circle) */
      ${host} .systemPlaylistHero .genericTrackCount {
        display: inline-flex !important;
        align-items: baseline !important;
        gap: 8px !important;
        width: auto !important;
        height: auto !important;
        padding: 8px 14px !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-btn-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        color: var(--tempo-revamp-ink) !important;
        text-align: left !important;
        font-variant-numeric: tabular-nums !important;
      }
      ${host} .systemPlaylistHero :is(.genericTrackCount__title, .genericTrackCount__subtitle, .genericTrackCount__duration) {
        display: inline !important;
        padding: 0 !important;
        margin: 0 !important;
        line-height: 1.2 !important;
      }
      ${host} .systemPlaylistHero .genericTrackCount__title { font-size: 15px !important; font-weight: 700 !important; color: var(--tempo-revamp-ink) !important; }
      ${host} .systemPlaylistHero .genericTrackCount__subtitle { font-size: 12px !important; font-weight: 600 !important; text-transform: uppercase !important; letter-spacing: 0.04em !important; color: var(--tempo-revamp-muted) !important; }
      ${host} .systemPlaylistHero .genericTrackCount__duration { font-size: 12.5px !important; color: var(--tempo-revamp-muted) !important; padding-left: 8px !important; border-left: 1px solid var(--tempo-revamp-hairline-strong) !important; }
      ${host} :is(.fullHero__artwork .image, .listenArtworkWrapper .image) {
        border-radius: var(--tempo-r-md) !important;
        overflow: hidden;
        outline: 1px solid oklch(1 0 0 / 0.12);
        outline-offset: -1px;
        box-shadow: 0 18px 44px rgb(0 0 0 / 42%);
      }
      ${host} :is(.fullHero__title .soundTitle__title, .systemPlaylistHero .fullHero__titleTextLineBig) {
        font-size: 1.75rem !important;
        font-weight: 700 !important;
        letter-spacing: -0.015em !important;
        line-height: 1.2 !important;
        color: var(--tempo-revamp-ink) !important;
        padding: 0 !important;
      }
      ${host} :is(.fullHero__title .soundTitle__username, .fullHero__title .soundTitle__usernameText, .systemPlaylistHero .fullHero__titleTextLineSmall, .systemPlaylistHero .fullHero__titleTextLineSmall a) {
        font-size: 0.9375rem !important;
        font-weight: 600 !important;
        color: var(--tempo-revamp-muted) !important;
        padding: 0 !important;
      }
      ${host} :is(.fullHero__playButton .sc-button-play, .soundTitle__playButton .sc-button-play, .systemPlaylistHero__titleButton .sc-button-play) {
        background: var(--tempo-revamp-accent) !important;
        color: var(--tempo-revamp-accent-fg) !important;
        border-radius: 999px !important;
        box-shadow: 0 4px 14px rgb(0 0 0 / 28%) !important;
        transition: transform 140ms var(--tempo-revamp-ease), opacity 140ms var(--tempo-revamp-ease);
      }
      ${host} :is(.fullHero__playButton .sc-button-play, .soundTitle__playButton .sc-button-play, .systemPlaylistHero__titleButton .sc-button-play) svg :is(path, rect, polygon) {
        fill: var(--tempo-revamp-accent-fg) !important;
      }
      @media (hover: hover) and (pointer: fine) {
        ${host} :is(.fullHero__playButton .sc-button-play, .soundTitle__playButton .sc-button-play, .systemPlaylistHero__titleButton .sc-button-play):hover { transform: scale(1.05); }
      }
      ${lightUi} :is(.fullHero__waveform, .sound__waveform) .waveform__layer canvas:first-child { filter: invert(1) brightness(0.72) contrast(1.25); }
      ${lightUi} .visualSound__wrapper .sound__waveform .waveform__layer canvas { filter: none; }
      ${host} :is(.fullHero__tag, .sc-tag, .sc-tag-small) {
        border-radius: 999px !important;
        background: var(--tempo-btn-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        box-shadow: none !important;
        color: var(--tempo-revamp-muted) !important;
        padding: 3px 10px !important;
        font-size: 11.5px !important;
        font-weight: 600 !important;
      }

      /* 10. ARTIST PROFILE: Clean Stage + Matte Sticky Sub-bar + Hairline Stats */
      ${host} .profileHeader {
        position: relative !important;
        min-height: 272px !important;
        margin: 4px auto 0 !important;
        border-radius: var(--tempo-r-lg) !important;
        overflow: hidden !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        box-shadow: none;
      }
      ${host} .profileHeaderBackground,
      ${host} .profileHeaderBackground :is(.profileHeaderBackground__visual, .profileHeaderBackground__visualImage, .image, .image__full, img) {
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        max-width: none !important;
        height: 100% !important;
        background-size: cover !important;
        background-position: center !important;
        object-fit: cover !important;
      }
      ${host} .profileHeaderBackground::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgb(0 0 0 / 6%) 0%, rgb(0 0 0 / 34%) 54%, rgb(0 0 0 / 82%) 100%);
        pointer-events: none;
      }
      ${host} .profileHeader__info {
        position: relative !important;
        z-index: 2;
        display: flex !important;
        align-items: flex-end !important;
        min-height: 272px !important;
        padding: 24px 28px !important;
        box-sizing: border-box !important;
      }
      ${host} .profileHeaderInfo { display: flex !important; align-items: flex-end !important; gap: 22px !important; width: 100%; }
      ${host} .profileHeaderInfo__avatar { margin: 0 !important; flex: none !important; }
      ${host} .profileHeaderInfo__avatar :is(.image, .sc-artwork) {
        display: block !important;
        width: 140px !important;
        height: 140px !important;
        border-radius: 999px !important;
        box-shadow: 0 12px 32px rgb(0 0 0 / 48%), 0 0 0 2px rgb(255 255 255 / 24%) !important;
      }
      ${host} .profileHeaderInfo__content { padding-bottom: 4px; min-width: 0; }
      ${host} .profileHeaderInfo__userName {
        font-size: 2rem !important;
        font-weight: 800 !important;
        line-height: 1.1 !important;
        letter-spacing: -0.03em !important;
        color: #ffffff !important;
        padding: 0 !important;
        margin: 0 0 6px !important;
        text-shadow: 0 2px 18px rgb(0 0 0 / 64%) !important;
      }
      ${host} .profileHeaderInfo__additional {
        font-size: 0.875rem !important;
        font-weight: 500 !important;
        color: rgb(255 255 255 / 86%) !important;
        padding: 0 !important;
        text-shadow: 0 1px 10px rgb(0 0 0 / 60%) !important;
      }
      ${host} .creatorBadge__custom {
        border-radius: 999px !important;
        padding: 3px 10px !important;
        background: rgb(0 0 0 / 52%) !important;
        border: 1px solid rgb(255 255 255 / 24%) !important;
        color: #ffffff !important;
      }
      ${host} .userInfoBar {
        position: sticky !important;
        top: 10px !important;
        z-index: 25 !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 12px !important;
        min-height: 52px !important;
        margin: 14px 0 20px !important;
        padding: 6px 16px !important;
        border-radius: var(--tempo-r-lg) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        box-shadow: none !important;
        box-sizing: border-box !important;
      }
      @media (max-width: 1099px) {
        ${host} .userInfoBar { top: 10px !important; }
      }
      ${host} .userInfoBar .g-tabs { border-bottom: 0 !important; align-items: center !important; }
      ${host} .userInfoBar__buttons { display: flex !important; align-items: center !important; gap: 8px !important; padding: 0 !important; margin: 0 !important; }

      /* Clean 3-column hairline-divided stats (zero Vista bouncing stat tiles) */
      ${host} .infoStats {
        margin-bottom: 16px !important;
        padding: 12px 0 !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
      }
      ${host} :is(.infoStats__table, .infoStats__table tbody) { display: block !important; width: 100% !important; }
      ${host} .infoStats__table tr { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
      ${host} .infoStats__stat {
        display: block !important;
        width: auto !important;
        padding: 2px 8px !important;
        border: 0 !important;
        border-right: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        text-align: center !important;
      }
      ${host} .infoStats__stat:last-child { border-right: 0 !important; }
      ${host} .infoStats__statLink { display: flex !important; flex-direction: column-reverse !important; align-items: center !important; gap: 2px !important; }
      ${host} .infoStats__value { font-size: 1.125rem !important; font-weight: 700 !important; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--tempo-revamp-ink) !important; line-height: 1.2 !important; }
      ${host} .infoStats__title { font-size: 10.5px !important; font-weight: 600 !important; text-transform: uppercase !important; letter-spacing: 0.05em !important; color: var(--tempo-revamp-muted) !important; }
      ${host} .spotlight {
        margin-bottom: 20px !important;
        padding: 0 0 16px !important;
        border: 0 !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
      }

      /* 11. FEED, SEARCH & ARTIST TRACK CARDS (flat matte, zero ghost bars, zero recessed troughs) */
      ${host} .soundList__item:empty,
      ${host} .soundList__item:not(:has(.sound, .playlist, .activity, .userStreamItem, .soundBadge, .playableTile, .trackItem, .systemPlaylistTile)) {
        display: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        background: transparent !important;
      }
      ${host} .soundList__item:has(.sound, .playlist, .activity, .userStreamItem, .soundBadge),
      ${host} .searchList__item:has(.sound, .playlist, .userItem) {
        content-visibility: auto;
        contain-intrinsic-size: 0 210px;
        margin-bottom: 14px !important;
        padding: 16px 18px !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        box-shadow: none !important;
        transition: border-color 140ms var(--tempo-revamp-ease), background-color 140ms var(--tempo-revamp-ease);
      }
      @media (hover: hover) {
        ${host} .soundList__item:has(.sound, .playlist, .activity, .userStreamItem, .soundBadge):hover,
        ${host} .searchList__item:has(.sound, .playlist, .userItem):hover {
          border-color: var(--tempo-revamp-hairline-strong) !important;
          background: var(--tempo-card-bg-hover) !important;
        }
      }
      ${host} .sound__artwork :is(.image, .sc-artwork) {
        border-radius: var(--tempo-r-sm) !important;
        overflow: hidden;
        outline: 1px solid oklch(1 0 0 / 0.1);
        outline-offset: -1px;
        box-shadow: none;
      }
      ${lightUi} .sound__artwork :is(.image, .sc-artwork) { outline-color: oklch(0 0 0 / 0.1); }
      ${host} .visualSound__wrapper { border-radius: var(--tempo-r-sm) !important; overflow: hidden !important; position: relative !important; }
      ${host} .visualSound__wrapper::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgb(0 0 0 / 54%) 0%, rgb(0 0 0 / 16%) 46%, rgb(0 0 0 / 58%) 100%);
        pointer-events: none;
      }
      ${host} .visualSound__wrapper :is(.sound__header, .sound__waveform) { position: relative; z-index: 2; }
      ${host} .visualSound__wrapper :is(.soundTitle__title, .soundTitle__username, .soundTitle__usernameText, .soundTitle__uploadTime) {
        color: #ffffff !important;
        text-shadow: 0 1px 8px rgb(0 0 0 / 76%) !important;
      }
      ${host} .visualSound__wrapper .sc-tag { background: rgb(0 0 0 / 56%) !important; color: #ffffff !important; border-color: rgb(255 255 255 / 22%) !important; }

      /* Playlist track rows (subtle fill for active row — zero banned side stripe) */
      ${host} :is(.trackList__item, .compactTrackList__item) { border-radius: var(--tempo-r-sm) !important; border-bottom: 0 !important; margin-bottom: 2px; transition: background-color 120ms var(--tempo-revamp-ease); }
      @media (hover: hover) {
        ${host} :is(.trackList__item:hover, .compactTrackList__item:hover) { background: var(--tempo-btn-bg) !important; }
      }
      ${host} :is(.trackItem.active, .compactTrackListItem.active) {
        background: color-mix(in srgb, var(--tempo-revamp-accent) 12%, transparent) !important;
      }
      ${host} :is(.trackItem.active .trackItem__trackTitle, .compactTrackListItem.active .compactTrackListItem__trackTitle) {
        color: var(--tempo-revamp-accent) !important;
        font-weight: 600 !important;
      }
      ${host} :is(.trackItem__image, .compactTrackListItem__image) .image { border-radius: var(--tempo-r-xs) !important; overflow: hidden; }

      /* 12. SIDEBAR PANELS, NEW TRACKS CAROUSEL, COMMENTS, FLAT MATTE BUTTONS & OPTICAL POPOVERS */
      ${host} :is(.sidebarModule, .userSidebar .sidebarModule, .listenDetails__partialList, .listenEngagement__footer) {
        padding: 14px 16px !important;
        margin-bottom: 14px !important;
        border-radius: var(--tempo-r-md) !important;
        background: var(--tempo-card-bg) !important;
        border: 1px solid var(--tempo-revamp-hairline) !important;
        box-shadow: none !important;
      }
      ${host} .truncatedUserDescription {
        padding: 12px 0 !important;
        margin: 0 0 12px !important;
        border: 0 !important;
        border-bottom: 1px solid var(--tempo-revamp-hairline) !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      /* Zero double-boxing around same-origin Webi iframes (Insights / Artist Tools / Profile Rail) */
      ${host} .sidebarModule:has(.sidebarModule__webiEmbeddedModule) {
        padding: 0 !important;
        border: 0 !important;
        background: transparent !important;
        overflow: visible !important;
      }
      ${host} .sidebarModule__webiEmbeddedModule { margin: 0 !important; }
      ${host} .sidebarHeader { border-bottom: 1px solid var(--tempo-revamp-hairline) !important; padding-bottom: 8px !important; margin-bottom: 10px !important; }
      ${host} .sidebarHeader__actualTitle { font-size: 11px !important; font-weight: 700 !important; letter-spacing: 0.05em !important; text-transform: uppercase !important; color: var(--tempo-revamp-muted) !important; }
      ${host} :is(.soundBadge__artwork, .soundBadge__avatar) .image { border-radius: var(--tempo-r-sm) !important; overflow: hidden; }
      ${host} .artistShortcutsGallery .tileGallery__slider { margin-left: 0 !important; padding: 0 !important; }
      ${host} .artistShortcutTile__avatar { border-radius: 999px !important; overflow: hidden; outline: 1px solid oklch(1 0 0 / 0.12); outline-offset: -1px; }
      ${lightUi} .artistShortcutTile__avatar { outline-color: oklch(0 0 0 / 0.1); }
      ${host} .artistShortcutTile__username { font-size: 11.5px !important; color: var(--tempo-revamp-muted) !important; }
      ${host} .commentForm { border-radius: var(--tempo-r-md) !important; padding: 8px 10px !important; background: var(--tempo-card-bg) !important; border: 1px solid var(--tempo-revamp-hairline) !important; box-shadow: none !important; }
      ${host} .commentForm__input { border-radius: var(--tempo-r-sm) !important; border: 1px solid var(--tempo-revamp-border-input) !important; background: var(--tempo-input-bg) !important; box-shadow: none !important; padding-inline: 12px !important; }
      ${host} .commentItem { padding: 10px 12px !important; border-radius: var(--tempo-r-sm) !important; transition: background-color 120ms var(--tempo-revamp-ease); }
      @media (hover: hover) {
        ${host} .commentItem:hover { background: var(--tempo-btn-bg); }
      }

      /* Flat matte buttons site-wide (excludes footer controls & carousel arrows) */
      ${host} .sc-button:not(.sc-button-play, .sc-button-nostyle, .tileGallery__sliderButton, .playControls__control, .shuffleControl, .repeatControl, .volume__button, .playbackSoundBadge__like, .playbackSoundBadge__follow, .playbackSoundBadge__showQueue, .listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle) {
        border-radius: var(--tempo-r-sm) !important;
        background: var(--tempo-btn-bg) !important;
        color: var(--tempo-revamp-ink) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        box-shadow: none !important;
        font-weight: 600 !important;
        transition: background-color 140ms var(--tempo-revamp-ease), border-color 140ms var(--tempo-revamp-ease), transform 110ms var(--tempo-revamp-ease);
      }
      ${host} .sc-button:is(.sc-button-cta, .sc-button-primary, .signupButton, .sc-button-follow:not(.sc-button-selected)):not(.sc-button-play, .playbackSoundBadge__follow) {
        background: var(--tempo-revamp-accent) !important;
        color: var(--tempo-revamp-accent-fg) !important;
        border-color: transparent !important;
        box-shadow: none !important;
        font-weight: 700 !important;
      }
      ${host} .sc-button.sc-button-selected:not(.sc-button-play, .sc-button-nostyle, .tileGallery__sliderButton, .playControls__control, .playbackSoundBadge__like, .playbackSoundBadge__follow, .listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle) {
        background: color-mix(in srgb, var(--tempo-revamp-accent) 14%, transparent) !important;
        color: var(--tempo-revamp-accent) !important;
        border-color: color-mix(in srgb, var(--tempo-revamp-accent) 36%, transparent) !important;
        box-shadow: none !important;
      }
      @media (hover: hover) {
        ${host} .sc-button:not(.sc-button-play, .sc-button-nostyle, .tileGallery__sliderButton, .playControls__control, .shuffleControl, .repeatControl, .volume__button, .playbackSoundBadge__like, .playbackSoundBadge__follow, .playbackSoundBadge__showQueue, .listDisplayToggle__badgeToggle, .listDisplayToggle__listToggle):hover {
          background: var(--tempo-btn-bg-hover) !important;
          border-color: var(--tempo-revamp-border-input) !important;
        }
        ${host} .sc-button:is(.sc-button-cta, .sc-button-primary, .signupButton, .sc-button-follow:not(.sc-button-selected)):not(.sc-button-play, .playbackSoundBadge__follow):hover {
          background: var(--tempo-revamp-accent) !important;
          filter: brightness(1.08);
        }
      }
      ${host} .sc-button:not(.sc-button-play, .sc-button-nostyle, .tileGallery__sliderButton, .playControls__control, .shuffleControl, .repeatControl, .volume__button, .playbackSoundBadge__like, .playbackSoundBadge__follow, .playbackSoundBadge__showQueue):not(:disabled):active {
        transform: scale(0.96);
      }

      /* Optical Liquid Glass Popovers, Queue, Messages/Notifications Dropdowns, Menus & Modals */
      ${host} :is(.queue, .dropdownMenu, .dropdownContent, .moreActions, .headerMenu, .linkMenu, .modal__modal, .dialog, .autocomplete, .volume.expanded .volume__sliderWrapper) {
        background: var(--tempo-revamp-glass-panel) !important;
        -webkit-backdrop-filter: var(--tempo-revamp-filter-panel-css) !important;
        backdrop-filter: var(--tempo-revamp-filter-panel) !important;
        border: 1px solid var(--tempo-revamp-hairline-strong) !important;
        border-radius: var(--tempo-r-lg) !important;
        box-shadow: var(--tempo-revamp-shadow-popover) !important;
        overscroll-behavior: contain;
      }
      ${host} .dropdownMenu:has(.headerMenu, .dropdownContent__container) {
        overflow: hidden !important;
        padding: 0 !important;
        z-index: 120 !important;
      }
      ${host} .dropdownMenu :is(.headerMenu, .dropdownContent) {
        background: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border-radius: 0 !important;
      }
      ${host} .volume:not(.expanded) .volume__sliderWrapper { border: 0 !important; box-shadow: none !important; background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
      ${host} .queue { bottom: 92px !important; right: 14px !important; overflow: hidden !important; }
      @media (max-width: 1259px) {
        ${host} .queue { bottom: 118px !important; right: 12px !important; }
      }
      @media (max-width: 819px) {
        ${host} .queue { bottom: 156px !important; right: 10px !important; }
      }
      ${host} .queue__panel { border: 0 !important; border-radius: 0 !important; box-shadow: none !important; background: transparent !important; backdrop-filter: none !important; }
      @media (hover: hover) {
        ${host} .queueItemView:hover { background: var(--tempo-btn-bg) !important; border-radius: var(--tempo-r-sm); }
      }
      ${host} .volume.expanded .volume__sliderWrapper { border-radius: var(--tempo-r-md) !important; bottom: 42px !important; }

      /* 14. Optional toggles & accessibility safety rules */
      ${host}[data-tempo-hide-upsells="true"] :is(
        .header__upsellWrapper, .header__creatorUpsell, .header__fanUpsell, #extole_zone_global_header,
        .l-front-upsell, .goBanner, .upsellBanner, .streamHTUpsell, .trackMonetizationSidebarUpsell,
        .sidebarModule:has(a[href*="/checkout"]),
        .sidebarModule:has(a[href*="artists.soundcloud.com"]),
        .m-upsell, .listenEngagement__upsell, .announcementBanner, .announcements, .sc-banner
      ) { display: none !important; }
      ${host}[data-tempo-focus-feed="true"] .l-fluid-fixed { grid-template-columns: minmax(0, 1fr) !important; }
      ${host}[data-tempo-focus-feed="true"] :is(.l-sidebar-right, .l-sidebar-left) { display: none !important; }
      ${host}[data-tempo-focus-feed="true"] .l-fluid-fixed > .l-main { max-width: none !important; margin-inline: 0 !important; padding-inline: 0 !important; width: 100% !important; }

      @media (prefers-reduced-transparency: reduce) {
        ${host} :is(.playControls__bg.playControls__bg, .queue, .dropdownContent, .moreActions, .headerMenu, .linkMenu, .modal__modal, .dialog, .autocomplete, .volume.expanded .volume__sliderWrapper) {
          background: var(--tempo-revamp-surface) !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
        }
      }
      @media (max-width: 680px) {
        ${host} :is(.queue, .dropdownContent, .headerMenu, .linkMenu) {
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
          background: var(--tempo-revamp-surface) !important;
        }
      }
  `;
}
