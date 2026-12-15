// Real-time SVG 4-stop gradient-map color grading for track artworks and artist PFPs.
// Harmonizes cover photography into the active theme's exact ground / accent / accent2
// palette with 0 ms/frame JS cost and zero :has() style invalidation storms.
// Container-first classification ensures track thumbnails that reuse an artist's avatar
// URL still follow Theme artwork (and never leak under Theme PFPs alone).

const SVG_NS = 'http://www.w3.org/2000/svg';
const STYLE_ID = 'soundcloud-tempo-grade-style';
const SVG_CLASS = 'soundcloud-tempo-grade-svg';

const ARTWORK_CONTAINERS = `
  .playableTile:not(.m-artist) .playableTile__artwork,
  .audibleTile__artwork,
  .systemPlaylistTile__artwork,
  .collectionItem__artwork,
  .sound__artwork,
  .sound__coverArt,
  .visualSound__wrapper,
  .fullHero__artwork,
  .systemPlaylistHero__artwork,
  .listenArtworkWrapper,
  .playbackSoundBadge__avatar,
  .trackItem__image,
  .trackItem__artwork,
  .compactTrackListItem__image,
  .soundBadge__avatar,
  .soundBadge__artwork,
  .playlistBadge__artwork,
  .playlist__artwork,
  .queueItemView__artwork,
  .queueFallback__artwork,
  .chartTrack__artwork,
  .spotlight__artwork,
  .activity__artwork,
  .searchItem__artwork,
  .station__artwork,
  .relatedSounds__artwork,
  .notificationBadge__target,
  [data-tempo-story-modal="true"]
`;

const AVATAR_CONTAINERS = `
  .artistShortcutTile__avatar,
  .userAvatarBadge__avatar,
  .userBadgeListItem__artwork,
  .userBadge__avatar,
  .conversationBadge__avatar,
  .conversationMessage__avatar,
  .notificationBadge__avatar,
  .profileHeaderInfo__avatar,
  .header__userNavButton,
  .commentItem__avatar,
  .commentForm__avatar,
  .userItem__avatar,
  .userAvatar,
  .userNetworkItem__avatar,
  .userCard__avatar,
  .repost__avatar,
  .creatorSubscription__avatar,
  .playableTile.m-artist .playableTile__artwork,
  .MuiAvatar-root,
  [data-tempo-story-sidebar="true"],
  .image__rounded
`;

const AW = `:where(${ARTWORK_CONTAINERS})`;
const AV = `:where(${AVATAR_CONTAINERS})`;

export const THEME_GRADE_CSS = `
/* 1. Track & playlist artwork grading (every rule class/tag-bucketed — zero universal bucket scans) */
html[data-tempo-artwork-color="true"] ${AW} .image__full:where(:not(.image__rounded)),
html[data-tempo-artwork-color="true"] ${AW} img:where(:not([alt*="Avatar" i])),
html[data-tempo-artwork-color="true"] ${AW} .sc-artwork:where([style*="background-image"], :empty):where(:not(.image__rounded)),
html[data-tempo-artwork-color="true"] ${AW} .image:where(:empty):where(:not(.image__rounded)),
html[data-tempo-artwork-color="true"] .image__full:where(.sc-artwork:not(.image__rounded)),
html[data-tempo-artwork-color="true"] img:where([src*="artworks-"], [src*="visuals-"], [src*="playlist-"]):where(:not([alt*="Avatar" i])),
html[data-tempo-artwork-color="true"] .sc-artwork:where([style*="artworks-"], [style*="visuals-"], [style*="playlist-"]),
html[data-tempo-artwork-color="true"] .image:where([style*="artworks-"], [style*="visuals-"], [style*="playlist-"]),
html[data-tempo-artwork-color="true"] :where(section[aria-label="Track header"]) img:where(:not([alt*="Avatar" i]):not([sizes="24px"]):not([sizes="32px"])),
html[data-tempo-artwork-color="true"] .soundcloud-tempo-crossfade-artwork,
html[data-tempo-artwork-color="true"] .soundcloud-tempo-page-hue {
  filter: url(#tempo-theme-grade) !important;
}

/* 2. Artist & user PFP grading (class/tag-bucketed) */
html[data-tempo-avatar-color="true"] ${AV} .image__full,
html[data-tempo-avatar-color="true"] ${AV} img,
html[data-tempo-avatar-color="true"] ${AV} .sc-artwork:where([style*="background-image"], :empty),
html[data-tempo-avatar-color="true"] ${AV} .image:where(:empty),
html[data-tempo-avatar-color="true"] .image__rounded:where(.image__full, .sc-artwork[style*="background-image"], :empty),
html[data-tempo-avatar-color="true"] img:where([alt*="Avatar" i], [src*="avatars-"], [src*="default_avatar"]),
html[data-tempo-avatar-color="true"] :where(section[aria-label="Track header"]) img:where([sizes="24px"], [sizes="32px"]),
html[data-tempo-avatar-color="true"] .sc-artwork:where([style*="avatars-"], [style*="default_avatar"]),
html[data-tempo-avatar-color="true"] .image:where([style*="avatars-"], [style*="default_avatar"]) {
  filter: url(#tempo-theme-grade) !important;
}

/* 3. Keep actual artist/user PFPs clean when ONLY Theme artwork is on (0,3,1 / 0,2,2 beats rule 1) */
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) ${AV} .image__full,
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) ${AV} img,
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) ${AV} .sc-artwork:where([style*="background-image"], :empty),
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) ${AV} .image:where(:empty),
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) .image__rounded,
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) img:where([alt*="Avatar" i]),
html[data-tempo-artwork-color="true"]:not([data-tempo-avatar-color="true"]) :where(section[aria-label="Track header"]) img:where([sizes="24px"], [sizes="32px"]) {
  filter: none !important;
}

/* 4. Keep square track/playlist thumbnails clean when ONLY Theme PFPs is on (0,3,1 / 0,2,2 beats rule 2) */
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) ${AW} .image__full:where(:not(.image__rounded)),
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) ${AW} img:where(:not([alt*="Avatar" i])),
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) ${AW} .sc-artwork:where([style*="background-image"], :empty):where(:not(.image__rounded)),
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) ${AW} .image:where(:empty):where(:not(.image__rounded)),
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) :where(section[aria-label="Track header"]) img:where(:not([alt*="Avatar" i]):not([sizes="24px"]):not([sizes="32px"])) {
  filter: none !important;
}

/* 5. Re-assert PFP grading inside story modal header/sidebar when ONLY Theme PFPs is on (0,4,1 / 0,3,2) */
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) [data-tempo-story-modal="true"] .image__rounded,
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) [data-tempo-story-modal="true"] img:where([alt*="Avatar" i]),
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) [data-tempo-story-modal="true"] :where([data-tempo-story-sidebar="true"]) .image__full,
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) [data-tempo-story-modal="true"] :where([data-tempo-story-sidebar="true"]) img,
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) [data-tempo-story-modal="true"] :where([data-tempo-story-sidebar="true"]) .sc-artwork:where([style*="background-image"], :empty),
html[data-tempo-avatar-color="true"]:not([data-tempo-artwork-color="true"]) [data-tempo-story-modal="true"] :where([data-tempo-story-sidebar="true"]) .image:where(:empty) {
  filter: url(#tempo-theme-grade) !important;
}

@media (forced-colors: active) {
  html[data-tempo-artwork-color="true"] *,
  html[data-tempo-avatar-color="true"] * {
    filter: none !important;
  }
}
`;

function parseColor(raw, fallback) {
  const s = String(raw || '').trim();
  if (!s) return fallback;
  const rgb = s.match(/\d+/g);
  if ((s.startsWith('rgb') || /^\d+\s*,\s*\d+\s*,\s*\d+$/.test(s)) && rgb && rgb.length >= 3) {
    return [Number(rgb[0]) / 255, Number(rgb[1]) / 255, Number(rgb[2]) / 255];
  }
  const h = s.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (/^[0-9a-fA-F]{6}$/.test(f)) {
    return [
      parseInt(f.slice(0, 2), 16) / 255,
      parseInt(f.slice(2, 4), 16) / 255,
      parseInt(f.slice(4, 6), 16) / 255,
    ];
  }
  return fallback;
}

function mix3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function buildFilterMarkup(ground, surface, accent, accent2, isLight) {
  // 4-stop perceptual duotone gradient map:
  // deep shadow -> themed low-mid -> primary theme accent -> luminous tinted highlight
  const s0 = isLight
    ? mix3([0.08, 0.08, 0.1], accent, 0.35)
    : [ground[0] * 0.55, ground[1] * 0.55, ground[2] * 0.55];
  const s1 = isLight
    ? mix3(accent, accent2, 0.3)
    : mix3(surface, accent2, 0.48);
  const s2 = isLight
    ? mix3(mix3(accent, accent2, 0.45), [0.96, 0.96, 0.98], 0.42)
    : mix3(accent, accent2, 0.28);
  const s3 = isLight
    ? mix3(ground, [1, 1, 1], 0.62)
    : mix3([1, 1, 1], accent, 0.22);

  const table = (ch) =>
    [s0[ch], s1[ch], s2[ch], s3[ch]]
      .map((v) => clamp01(v).toFixed(3))
      .join(' ');

  return `<defs><filter id="tempo-theme-grade" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feColorMatrix type="matrix" values="0.28 0.62 0.10 0 0 0.19 0.72 0.09 0 0 0.19 0.62 0.19 0 0 0 0 0 1 0" result="lum"/>` +
    `<feComponentTransfer in="lum">` +
    `<feFuncR type="table" tableValues="${table(0)}"/>` +
    `<feFuncG type="table" tableValues="${table(1)}"/>` +
    `<feFuncB type="table" tableValues="${table(2)}"/>` +
    `</feComponentTransfer>` +
    `</filter></defs>`;
}

function readDocPalette(doc) {
  const cs = doc.defaultView?.getComputedStyle?.(doc.documentElement);
  const prop = (a, b) =>
    cs?.getPropertyValue(a)?.trim() || (b ? cs?.getPropertyValue(b)?.trim() : '');
  const ground = parseColor(prop('--tempo-page-ground', '--tempo-revamp-ground'), [0.06, 0.06, 0.08]);
  const surface = parseColor(prop('--tempo-page-surface', '--tempo-revamp-surface'), [0.12, 0.12, 0.15]);
  const accent = parseColor(prop('--tempo-page-accent', '--tempo-revamp-accent'), [1, 0.33, 0]);
  const accent2 = parseColor(prop('--tempo-theme-accent2', '--tempo-ambient-rgb-2'), accent);
  const isLight =
    doc.documentElement?.getAttribute('data-tempo-light-theme') === 'true' ||
    0.2126 * ground[0] + 0.7152 * ground[1] + 0.0722 * ground[2] > 0.52;
  return { ground, surface, accent, accent2, isLight };
}

export function syncThemeGrade(doc, active) {
  if (!doc) return;
  const existingSvg = doc.querySelector?.(`.${SVG_CLASS}`);
  const existingStyle = doc.getElementById?.(STYLE_ID);
  if (!active) {
    existingSvg?.remove();
    existingStyle?.remove();
    return;
  }
  if (!existingStyle && (doc.head || doc.documentElement)) {
    const st = doc.createElement('style');
    st.id = STYLE_ID;
    st.textContent = THEME_GRADE_CSS;
    (doc.head || doc.documentElement).append(st);
  }
  const host = doc.body || doc.documentElement;
  if (!host) return;
  const p = readDocPalette(doc);
  const sig = `${p.ground.join(',')}|${p.surface.join(',')}|${p.accent.join(',')}|${p.accent2.join(',')}|${p.isLight}`;
  let svg = existingSvg;
  if (!svg) {
    svg = doc.createElementNS
      ? doc.createElementNS(SVG_NS, 'svg')
      : doc.createElement('svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.classList?.add(SVG_CLASS);
    svg.style.cssText =
      'position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;';
    host.append(svg);
  } else if (doc.body && svg.parentNode !== doc.body) {
    doc.body.append(svg);
  }
  if (svg.getAttribute?.('data-grade-sig') !== sig) {
    svg.setAttribute?.('data-grade-sig', sig);
    svg.innerHTML = buildFilterMarkup(p.ground, p.surface, p.accent, p.accent2, p.isLight);
  }
}
