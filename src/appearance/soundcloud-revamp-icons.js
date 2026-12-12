// Replaces dated SoundCloud 2012 glyphs with one unified, consistent 1.85px-stroke
// SVG mask system (pure CSS, currentColor-adaptive, 0 DOM mutation).

function svgMask(body, fill = false) {
  const attrs = fill
    ? 'fill="#000"'
    : 'fill="none" stroke="#000" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${attrs}>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const ICONS = Object.freeze({
  play: svgMask(
    '<path d="M6.6 4.75c0-1.42 1.56-2.3 2.78-1.56l11.2 6.8c1.16.71 1.16 2.4 0 3.11l-11.2 6.8c-1.22.74-2.78-.14-2.78-1.56V4.75Z"/>',
    true,
  ),
  pause: svgMask(
    '<rect x="5.5" y="4.2" width="4.6" height="15.6" rx="2.1"/><rect x="13.9" y="4.2" width="4.6" height="15.6" rx="2.1"/>',
    true,
  ),
  prev: svgMask(
    '<path d="M19 5.8a1.3 1.3 0 0 0-2.02-1.08l-8.4 5.7a1.3 1.3 0 0 0 0 2.16l8.4 5.7A1.3 1.3 0 0 0 19 17.2V5.8Z"/><rect x="4.8" y="4.8" width="2.4" height="14.4" rx="1.2"/>',
    true,
  ),
  next: svgMask(
    '<path d="M5 5.8a1.3 1.3 0 0 1 2.02-1.08l8.4 5.7a1.3 1.3 0 0 1 0 2.16l-8.4 5.7A1.3 1.3 0 0 1 5 17.2V5.8Z"/><rect x="16.8" y="4.8" width="2.4" height="14.4" rx="1.2"/>',
    true,
  ),
  shuffle: svgMask(
    '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
  ),
  repeat: svgMask(
    '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  ),
  repeatOne: svgMask(
    '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/>',
  ),
  volume: svgMask(
    '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  ),
  volumeMuted: svgMask(
    '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>',
  ),
  heart: svgMask(
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  ),
  heartFilled: svgMask(
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    true,
  ),
  userPlus: svgMask(
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>',
  ),
  userCheck: svgMask(
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
  ),
  queue: svgMask(
    '<path d="M21 15V6"/><path d="M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"/><path d="M12 12H3"/><path d="M16 6H3"/><path d="M12 18H3"/>',
  ),
  repost: svgMask(
    '<path d="m2 9 3-3 3 3"/><path d="M13 18H7a2 2 0 0 1-2-2V6"/><path d="m22 15-3 3-3-3"/><path d="M11 6h6a2 2 0 0 1 2 2v10"/>',
  ),
  share: svgMask(
    '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>',
  ),
  link: svgMask(
    '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>',
  ),
  listPlus: svgMask(
    '<path d="M11 12H3"/><path d="M16 6H3"/><path d="M16 18H3"/><path d="M18 9v6"/><path d="M21 12h-6"/>',
  ),
  more: svgMask(
    '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    true,
  ),
  search: svgMask(
    '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/>',
  ),
  home: svgMask(
    '<path d="m3 10 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
  ),
  feed: svgMask(
    '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  ),
  library: svgMask(
    '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  ),
  disc: svgMask(
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  ),
  users: svgMask(
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  ),
  clock: svgMask(
    '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  ),
  bell: svgMask(
    '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  ),
  mail: svgMask(
    '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  ),
  upload: svgMask(
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  ),
  studio: svgMask(
    '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
  ),
  upgrade: svgMask(
    '<circle cx="12" cy="12" r="9"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/>',
  ),
  grid: svgMask(
    '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/>',
  ),
  list: svgMask(
    '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  ),
});

function iconRule(ui, selector, mask, size = 15, extra = '') {
  return `
      ${ui} ${selector} > :is(div, span):has(svg) { position: relative !important; min-width: ${size}px !important; min-height: ${size}px !important; }
      ${ui} ${selector} > :is(div, span):has(svg) svg { opacity: 0 !important; }
      ${ui} ${selector} > :is(div, span):has(svg)::after {
        content: '';
        position: absolute;
        inset: 0;
        margin: auto;
        width: ${size}px;
        height: ${size}px;
        background-color: currentColor;
        -webkit-mask: ${mask} center / contain no-repeat;
        mask: ${mask} center / contain no-repeat;
        pointer-events: none;
        ${extra}
      }`;
}

function leadingGlyph(ui, selector, mask, size = 16) {
  return `
      ${ui} ${selector}::before {
        content: '';
        flex: none;
        width: ${size}px;
        height: ${size}px;
        background-color: currentColor;
        -webkit-mask: ${mask} center / contain no-repeat;
        mask: ${mask} center / contain no-repeat;
        opacity: 0.78;
      }`;
}

export function buildRevampIconsCss(ui) {
  return `
      /* Unified 1.85px-stroke icon masks across transport, rail, library, account & engagement */
      ${iconRule(ui, 'button.playControls__play:not(.playing)', ICONS.play, 24, 'transform: translateX(1.5px);')}
      ${iconRule(ui, 'button.playControls__play.playing', ICONS.pause, 22)}
      ${ui} [data-tempo-story] button.playControls__play > svg { display:none !important; }
      ${ui} [data-tempo-story] button.playControls__play:has(> svg)::after {
        content:''; display:block; margin:auto; width:20px; height:20px; background:currentColor; mask:${ICONS.play} center / contain no-repeat;
      }
      ${ui} [data-tempo-story] button.playControls__play.playing:has(> svg)::after { mask-image:${ICONS.pause}; }
      ${iconRule(ui, 'button.playControls__prev', ICONS.prev, 15)}
      ${iconRule(ui, 'button.playControls__next', ICONS.next, 15)}
      ${iconRule(ui, 'button.shuffleControl', ICONS.shuffle, 15)}
      ${iconRule(ui, 'button.repeatControl:not(.m-one)', ICONS.repeat, 15)}
      ${iconRule(ui, 'button.repeatControl.m-one', ICONS.repeatOne, 15)}
      ${iconRule(ui, '.volume:not(.muted) button.volume__button', ICONS.volume, 16)}
      ${iconRule(ui, '.volume.muted button.volume__button', ICONS.volumeMuted, 16)}
      ${iconRule(ui, '.sc-button-like:not(.sc-button-selected)', ICONS.heart, 15)}
      ${iconRule(ui, '.sc-button-like.sc-button-selected', ICONS.heartFilled, 15)}
      ${iconRule(ui, '.sc-button-follow:not(.sc-button-selected)', ICONS.userPlus, 15)}
      ${iconRule(ui, '.sc-button-follow.sc-button-selected', ICONS.userCheck, 15)}
      ${iconRule(ui, '.playbackSoundBadge__showQueue', ICONS.queue, 16)}
      ${iconRule(ui, '.sc-button-repost', ICONS.repost, 15)}
      ${iconRule(ui, '.sc-button-share', ICONS.share, 14)}
      ${iconRule(ui, '.sc-button-copylink', ICONS.link, 15)}
      ${iconRule(ui, '.sc-button-queue', ICONS.listPlus, 15)}
      ${iconRule(ui, '.sc-button-more', ICONS.more, 15)}
      ${iconRule(ui, '.headerSearch__submit', ICONS.search, 15)}
      ${iconRule(ui, '.header__userNavActivitiesButton', ICONS.bell, 16)}
      ${iconRule(ui, '.header__userNavMessagesButton', ICONS.mail, 16)}
      ${iconRule(ui, '.header__moreButton', ICONS.more, 16)}
      ${iconRule(ui, '.listDisplayToggle__badgeToggle', ICONS.grid, 15)}
      ${iconRule(ui, '.listDisplayToggle__listToggle', ICONS.list, 15)}

      /* Leading icons for rail nav, logged-in creator links & Library quick-jumps */
      ${leadingGlyph(ui, '.header__navMenu > li > a[href*="/discover"]', ICONS.home, 16)}
      ${leadingGlyph(ui, '.header__navMenu > li > a[href*="/feed"]', ICONS.feed, 16)}
      ${leadingGlyph(ui, '.header__navMenu > li > a[href*="/you/"]', ICONS.library, 16)}
      ${leadingGlyph(ui, '.header__creatorUpsell', ICONS.upgrade, 15)}
      ${leadingGlyph(ui, '.header__fanUpsell', ICONS.upgrade, 15)}
      ${leadingGlyph(ui, '.header__forArtistsButton', ICONS.studio, 15)}
      ${leadingGlyph(ui, '.uploadButton', ICONS.upload, 15)}
      ${leadingGlyph(ui, '.tempo-rail-library__link[data-tempo-rail-item="likes"]', ICONS.heart, 14)}
      ${leadingGlyph(ui, '.tempo-rail-library__link[data-tempo-rail-item="sets"]', ICONS.queue, 14)}
      ${leadingGlyph(ui, '.tempo-rail-library__link[data-tempo-rail-item="albums"]', ICONS.disc, 14)}
      ${leadingGlyph(ui, '.tempo-rail-library__link[data-tempo-rail-item="following"]', ICONS.users, 14)}
      ${leadingGlyph(ui, '.tempo-rail-library__link[data-tempo-rail-item="history"]', ICONS.clock, 14)}

      ${ui} :is(.header__navMenu > li > a.selected, .tempo-rail-library__link.is-active)::before {
        opacity: 1;
        color: var(--tempo-revamp-accent);
      }

      /* Unified redesigned circular Play/Pause buttons site-wide (replaces dated 2012 white/orange triangles) */
      ${ui} :is(a, button).sc-button-play:not(.playControls__play) {
        position: relative !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 999px !important;
        background: var(--tempo-revamp-accent) !important;
        background-image: none !important;
        color: var(--tempo-revamp-accent-fg) !important;
        border: 0 !important;
        box-shadow: 0 8px 22px rgb(0 0 0 / 38%), inset 0 1px 0 rgb(255 255 255 / 24%) !important;
        font-size: 0 !important;
        line-height: 0 !important;
        text-indent: -9999px !important;
        overflow: hidden !important;
        transition: transform 160ms var(--tempo-ease-out), filter 140ms var(--tempo-ease-out), box-shadow 160ms var(--tempo-ease-out) !important;
      }
      ${ui} :is(a, button).sc-button-play:not(.playControls__play)::before {
        display: none !important;
        content: none !important;
      }
      ${ui} :is(a, button).sc-button-play:not(.playControls__play) :is(svg, span, div) {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      ${ui} :is(a, button).sc-button-play:not(.playControls__play)::after {
        content: '' !important;
        position: absolute !important;
        inset: 0 !important;
        margin: auto !important;
        width: 44% !important;
        height: 44% !important;
        min-width: 12px !important;
        min-height: 12px !important;
        max-width: 26px !important;
        max-height: 26px !important;
        background-color: var(--tempo-revamp-accent-fg) !important;
        -webkit-mask: ${ICONS.play} center / contain no-repeat !important;
        mask: ${ICONS.play} center / contain no-repeat !important;
        transform: translateX(7%) !important;
        pointer-events: none !important;
      }
      ${ui} :is(a, button).sc-button-play:is(.sc-button-pause, .playing):not(.playControls__play)::after {
        -webkit-mask: ${ICONS.pause} center / contain no-repeat !important;
        mask: ${ICONS.pause} center / contain no-repeat !important;
        transform: none !important;
      }
      @media (hover: hover) and (pointer: fine) {
        ${ui} :is(a, button).sc-button-play:not(.playControls__play):hover {
          transform: scale(1.06) !important;
          filter: brightness(1.08) !important;
          box-shadow: 0 10px 26px rgb(0 0 0 / 46%), inset 0 1px 0 rgb(255 255 255 / 30%) !important;
        }
      }
      ${ui} :is(a, button).sc-button-play:not(.playControls__play):active {
        transform: scale(0.95) !important;
      }
      /* Keep artwork tile play button dead-center even when DJ pills sit on the artwork */
      ${ui} .playableTile__playButton {
        display: grid !important;
        place-items: center !important;
      }

      /* Accent highlight for active playback & engagement states */
      ${ui} :is(
        button.shuffleControl.m-shuffling,
        button.repeatControl.m-one,
        button.repeatControl.m-all,
        .playbackSoundBadge__showQueue.m-queueVisible,
        .playControls .sc-button-like.sc-button-selected,
        .playControls .sc-button-follow.sc-button-selected,
        .sc-button-like.sc-button-selected,
        .sc-button-repost.sc-button-selected
      ) {
        color: var(--tempo-revamp-accent) !important;
        opacity: 1 !important;
      }
  `;
}
