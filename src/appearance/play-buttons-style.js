// SoundCloud positions and reveals the controls. Only replace their icon and surface.
export function buildPlayButtonsCss(ui, icons) {
  const control = `${ui} :is(
    :is(a,button,[role="button"]):is(.sc-button-play,.sc-button-pause,.playButton),
    :is(button.MuiButtonBase-root,section[aria-label="Track header"] button,.fullHero__titleButton button):is([aria-label="Play" i],[aria-label="Pause" i])
  ):not(.playControls__play,[aria-busy="true"])`;
  return `
    ${ui} :is(.playableTile__playButton,.soundBadge__playButton,.trackItem__play,.selectionPlaylistBanner__playButton) {
      --tempo-play-contrast:radial-gradient(closest-side,color-mix(in srgb,var(--tempo-revamp-ground) 70%,transparent) 20%,transparent);
    }
    /* A text baseline adds 5px below the inline icon inside the centered tile wrapper. */
    ${ui} .playableTile__playButton > :is(.playButton,.sc-button-play) { vertical-align:top !important; }
    ${control} {
      --tempo-track-icon:${icons.play};
      --tempo-track-icon-size:63%;
      --tempo-track-offset:6%;
      contain:paint;
      box-sizing:border-box !important; padding:0 !important;
      background:var(--tempo-play-contrast,none) var(--tempo-play-bg,transparent) !important;
      border:0 !important; border-radius:50% !important; box-shadow:none !important;
      color:var(--tempo-play-fg,var(--tempo-revamp-ink)) !important;
      font-size:0 !important; line-height:0 !important;
      transition:background-color 140ms var(--tempo-ease-out),color 140ms var(--tempo-ease-out);
      &:is(.sc-button-pause,.playing,[aria-label="Pause" i]) {
        --tempo-track-icon:${icons.pause};
        --tempo-track-icon-size:58%;
        --tempo-track-offset:0%;
      }
      &::before { content:none !important; }
      & > :is(svg,div,span):not([role="progressbar"]) { opacity:0 !important; pointer-events:none; }
      &::after {
        content:'' !important; display:block !important; position:absolute !important;
        inset:0 !important; margin:auto !important;
        width:var(--tempo-track-icon-size) !important; height:var(--tempo-track-icon-size) !important;
        background:currentColor !important;
        -webkit-mask:var(--tempo-track-icon) center / contain no-repeat !important;
        mask:var(--tempo-track-icon) center / contain no-repeat !important;
        transform:translateX(var(--tempo-track-offset)) !important; pointer-events:none;
        transition:scale 140ms var(--tempo-ease-out);
      }
      &:focus-visible { outline:2px solid var(--tempo-revamp-accent); outline-offset:2px; }
      @media (hover:hover) and (pointer:fine) {
        &:enabled:hover, &[href]:hover { background-color:var(--tempo-btn-bg-hover) !important; }
        &:hover::after { scale:1.06; }
      }
      &:active::after { scale:.92; }
    }
  `;
}
