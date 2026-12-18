export function buildTrackViewsCss(host) {
  const grid = `${host} .soundList[data-tempo-track-view="grid"]`;
  const compact = `${host} :is(.soundList[data-tempo-track-view="compact"], .collectionSection[data-tempo-track-view="compact"] .soundList)`;
  const tiles = `:is(${grid} > ul, ${grid}:is(ul))`;
  return `
    ${host} .profileHeader { min-height:clamp(240px, 20vw, 320px) !important; }
    ${host} .profileHeader__info { min-height:clamp(240px, 20vw, 320px) !important; padding:clamp(20px, 2.2vw, 32px) !important; }
    ${host} .profileHeaderInfo { gap:clamp(14px, 1.5vw, 24px) !important; }
    ${host} .profileHeaderInfo__avatar :is(.image, .sc-artwork) { width:clamp(112px, 9vw, 160px) !important; height:clamp(112px, 9vw, 160px) !important; }
    ${host} .profileHeaderInfo__userName { font-size:clamp(1.5rem, 2.2vw, 2rem) !important; overflow-wrap:anywhere; }
    ${host} .dropbar:has(.userDropbar) {
      top:8px !important; left:calc(var(--tempo-rail-w,224px) + 16px) !important; right:16px !important;
      width:auto !important; max-width:none !important; margin-inline:0 !important;
    }
    ${host} .dropbar__content:has(.userDropbar) {
      width:100% !important; box-sizing:border-box; border-radius:var(--tempo-r-lg);
      background:var(--tempo-revamp-glass-bar, var(--tempo-revamp-surface)) !important; border:1px solid var(--tempo-revamp-hairline-strong);
      backdrop-filter:var(--tempo-revamp-filter-bar, blur(16px)) !important;
    }
    ${host} .userDropbar { width:auto !important; background:transparent !important; border:0 !important; }
    ${host} .tempo-track-views { scroll-margin-top:90px; }
    ${host} .listDisplayToggle[data-tempo-track-toggle-hidden] { display:none !important; }
    ${host} .collectionSection .tempo-track-views { margin:0; }
    ${host} .tempo-track-views { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; margin:0 0 16px; }
    ${host} .tempo-track-views__choices { display:inline-flex; gap:2px; padding:3px; border:1px solid var(--tempo-revamp-hairline, #777); border-radius:8px; background:var(--tempo-revamp-glass-panel, var(--tempo-card-bg, #252525)); backdrop-filter:var(--tempo-revamp-filter-panel, blur(16px)); }
    ${host} .tempo-track-views button { border:0; border-radius:5px; padding:7px 10px; background:transparent; color:inherit; font:inherit; cursor:pointer; }
    ${host} .tempo-track-views button[aria-pressed="true"] { background:var(--tempo-btn-bg, #555); color:var(--tempo-revamp-accent, #ff5500); font-weight:700; }
    ${host} .tempo-track-views :is(button,input):focus-visible { outline:none; }
    ${host} .tempo-track-views__filter { flex:1 1 180px; min-width:0; }
    ${host} .tempo-track-views__filter > span { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    ${host} .tempo-track-views__filter input { box-sizing:border-box; width:100%; min-width:0; padding:8px 10px; border:1px solid var(--tempo-revamp-hairline, #777); border-radius:6px; background:var(--tempo-revamp-glass-panel, var(--tempo-card-bg, #252525)); backdrop-filter:var(--tempo-revamp-filter-panel, blur(16px)); color:inherit; font:inherit; }
    ${host} .tempo-track-views__status { flex-basis:100%; font-size:12px; }
    ${host} .tempo-track-views__status:empty { display:none; }
    ${host} .soundList__item[data-tempo-track-filtered="true"] { display:none !important; }
    ${tiles} { display:grid !important; grid-template-columns:repeat(auto-fill,minmax(min(100%, 260px),1fr)); gap:14px; }
    ${tiles}::before, ${tiles}::after { display:none !important; content:none !important; }
    ${tiles} > .soundList__item { width:auto !important; min-width:0; margin:0 !important; padding:12px !important; }
    ${host} .dialog:has(.userDialogBadge) .dialog__arrow { display:none !important; }
    ${host} .dialog .userDialogBadge { background:transparent !important; text-align:center; }
    ${host} .dialog .userDialogBadge__avatar { display:flex; justify-content:center; margin:0 auto 10px; }
    ${host} .soundList .sound__content > .sound__waveform { position:relative; z-index:1; }
    /* Keep a single input line in the track row even while SoundCloud toggles .visible. */
    ${host} .soundList .sound__content > .commentForm.commentForm__transition {
      margin:28px 0 0 !important; padding:0 16px !important; height:auto !important;
      background:transparent !important; border:0 !important; box-shadow:none !important;
      backdrop-filter:none !important; visibility:visible !important;
      opacity:.8 !important; transition:opacity 140ms ease !important;
    }
    ${host} .soundList .sound__content > .commentForm:is(.visible,:focus-within,:hover) { opacity:1 !important; }
    ${host} .soundList .sound__content > .commentForm .commentForm__wrapper {
      min-height:38px; height:auto !important; padding:0 !important;
      background:transparent !important; opacity:1 !important; transition:none !important;
    }
    ${host} .soundList .sound__header,
    ${host} .soundList .soundTitle,
    ${host} .soundList .soundTitle__titleContainer,
    ${host} .soundList .soundTitle__playButton { overflow:visible !important; }
    ${grid} :is(.userStreamItem, .sound, .sound__body, .sound__content) { padding:0 !important; overflow:visible !important; }
    ${grid} .userStreamItem { margin:0 !important; }
    ${grid} .sound__body { display:flex !important; flex-direction:column; }
    ${grid} .sound__artwork { float:none !important; width:100% !important; min-width:0 !important; max-width:none !important; height:auto !important; min-height:0 !important; max-height:none !important; aspect-ratio:1; margin:0 0 12px !important; cursor:pointer; }
    ${grid} .sound__coverArt { display:block; width:100% !important; aspect-ratio:1; cursor:pointer; }
    ${grid} .sound__coverArt > .image { width:100% !important; height:100% !important; transition:filter 140ms ease; }
    @media (hover:hover) and (pointer:fine) {
      ${grid} .sound__artwork:hover .sound__coverArt > .image { filter:brightness(1.06); }
    }
    ${grid} .sound__content { width:100% !important; min-width:0; margin:0 !important; }
    ${grid} .sound__header { padding-inline:0 !important; margin-bottom:6px !important; }
    ${grid} :is(.sound__waveform,.commentForm,.visuals,.visualSound__progress) { display:none !important; }
    ${grid} .visualSound__wrapper { position:static !important; width:100% !important; min-width:0 !important; height:auto !important; min-height:0 !important; padding:0 !important; margin:0 !important; background:transparent !important; overflow:visible !important; }
    ${grid} .visualSound__wrapper::before, ${grid} .visualSound__wrapper::after { display:none !important; content:none !important; }
    ${grid} .visualSound .sound__header { min-height:0 !important; margin:0 0 6px !important; padding:0 !important; }
    ${grid} .visualSound .g-type-shrinkwrap-block { display:block !important; padding:0 !important; margin:0 !important; background:transparent !important; }
    ${grid} .visualSound .soundTitle__username { color:var(--tempo-revamp-muted, inherit) !important; font-weight:400 !important; }
    ${grid} .visualSound .soundTitle__title { color:var(--tempo-revamp-ink, inherit) !important; }
    ${grid} .compactTrackList { max-height:144px; overflow:auto; max-width:100%; }
    ${grid} .soundTitle__titleContainer { display:grid !important; grid-template-columns:40px minmax(0,1fr); align-items:center; gap:10px; padding-left:4px !important; box-sizing:border-box !important; }
    ${grid} .soundTitle__playButton { position:static !important; float:none !important; left:auto !important; top:auto !important; transform:none !important; width:40px !important; height:40px !important; margin:0 !important; overflow:visible !important; }
    ${grid} .soundTitle__playButton .playButton.playButton { position:relative !important; display:flex !important; align-items:center !important; justify-content:center !important; width:40px !important; height:40px !important; margin:0 !important; padding:0 !important; }
    ${grid} .soundTitle__playButton .playButton.playButton:focus-visible { outline:none !important; }
    ${grid} .soundTitle__additionalContainer, ${grid} .sc-button-group button[aria-label] .sc-button-label { display:none !important; }
    ${grid} .soundTitle__usernameTitleContainer { min-width:0; margin:0 !important; min-height:56px; }
    ${grid} .soundTitle__secondary { font-size:12px !important; line-height:18px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    ${grid} .soundTitle__title { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; line-height:19px !important; }
    ${grid} .sound__soundActions { padding:0 !important; width:100%; margin-top:4px !important; }
    ${grid} .soundActions { flex-wrap:wrap; align-items:center; gap:4px; }
    ${grid} .soundActions .sc-button-group { display:flex; flex-wrap:wrap; gap:4px; margin:0 !important; }
    ${grid} .soundActions .sc-button-group button[aria-label] { display:inline-flex !important; align-items:center !important; justify-content:center !important; width:32px !important; min-width:32px !important; height:32px !important; padding:0 !important; margin:0 !important; }
    ${grid} .sound__footerRight { margin:2px 0 0 !important; padding:0 !important; }
    ${host} :is(.soundList[data-tempo-track-view="compact"], .collectionSection[data-tempo-track-view="compact"] .soundList) .soundList__item { padding:10px 12px !important; margin-bottom:6px !important; }
    ${host} :is(.soundList[data-tempo-track-view="compact"], .collectionSection[data-tempo-track-view="compact"] .soundList) .sound__artwork { width:64px !important; min-width:64px !important; max-width:64px !important; height:64px !important; min-height:64px !important; max-height:64px !important; }
    ${host} :is(.soundList[data-tempo-track-view="compact"], .collectionSection[data-tempo-track-view="compact"] .soundList) .sound__artwork :is(.sound__coverArt,.image) { width:64px !important; height:64px !important; }
    ${compact} :is(.sound__waveform,.commentForm,.visuals,.visualSound__progress) { display:none !important; }
    ${compact} .visualSound__wrapper { position:static !important; width:auto !important; min-width:0 !important; flex:1 1 auto !important; height:auto !important; min-height:0 !important; padding:0 !important; margin:0 !important; background:transparent !important; overflow:visible !important; }
    ${compact} .visualSound__wrapper::before, ${compact} .visualSound__wrapper::after { display:none !important; content:none !important; }
    ${compact} .visualSound .g-type-shrinkwrap-block { display:block !important; padding:0 !important; margin:0 !important; background:transparent !important; }
    ${compact} .visualSound .soundTitle__username { color:var(--tempo-revamp-muted, inherit) !important; font-weight:400 !important; }
    ${compact} .visualSound .soundTitle__title { color:var(--tempo-revamp-ink, inherit) !important; }
    ${host} :is(.soundList[data-tempo-track-view="compact"], .collectionSection[data-tempo-track-view="compact"] .soundList) .sound__content { margin-left:0 !important; width:auto !important; }
    ${host} :is(.soundList[data-tempo-track-view="compact"], .collectionSection[data-tempo-track-view="compact"] .soundList) .sound__header { margin-bottom:0 !important; }
    ${host} :is(.soundList[data-tempo-track-view="grid"], .soundList[data-tempo-track-view="compact"], .soundList[data-tempo-track-view="default"], .collectionSection[data-tempo-track-view="compact"] .soundList) .sound__footer { display:flex !important; flex-wrap:wrap !important; gap:4px 10px; align-items:center; }
    ${host} :is(.soundList[data-tempo-track-view="grid"], .soundList[data-tempo-track-view="compact"], .soundList[data-tempo-track-view="default"], .collectionSection[data-tempo-track-view="compact"] .soundList) :is(.sound__soundActions,.sound__footerRight) { float:none !important; position:static !important; max-width:100%; }
    @media (max-width:600px) { ${host} .tempo-track-views__filter { flex-basis:100%; } }
    @media (max-width:560px) { ${host} .dropbar:has(.userDropbar) { left:12px !important; right:12px !important; } }
  `;
}
