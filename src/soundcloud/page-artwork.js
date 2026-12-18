import { artworkFilter } from '../appearance/artwork-filter.js';

const trackCardSelector =
  '.playableTile, .sound, .queueItemView, .soundBadge, .trackItem, .compactTrackListItem';
const heroSelector = '.listenArtworkWrapper, .fullHero__artwork';
const trackCardTitleSelector =
  'a.playableTile__mainHeading, .playableTile__mainHeading a, a.soundTitle__title, a.queueItemView__title, .queueItemView__title a, a.soundBadge__titleLink, a.trackItem__trackTitle, a.compactTrackListItem__trackTitle, .compactTrackListItem__content a[href]';
const trackCardArtworkSelector =
  '.playableTile__artwork .image, .sound__coverArt .image, .queueItemView__artwork .image, .soundBadge__avatar .image, .soundBadge__artwork .image, .trackItem__image .image, .trackItem__artwork .image, .compactTrackListItem__image .image, .trackItem__image, .compactTrackListItem__image';

export function cardTrack(element, parseTrackKey) {
  const card = element.closest(trackCardSelector);
  return (
    card &&
    parseTrackKey(
      card.querySelector(trackCardTitleSelector)?.getAttribute('href'),
    )
  );
}

export function createPageArtwork({
  parseTrackKey,
  readSavedRate,
  formatRate,
  tempoLogo,
  readTrack,
  readEmbeddedPages,
}) {
  const pageArtwork = new Map();
  const playlistHeroes = new Map();
  const tracks = new Map();
  const savedRates = new Map();
  const changedTracks = new Set();
  const addedRoots = new Set();
  const updatedRoots = new Set();
  let pagePath;
  let pruneDetached = false;
  let lastPlayback;
  let artworkDirty = true;
  let artworkFrame = 0;

  function embeddedArtwork(image) {
    const artwork = image.parentElement;
    if (!artwork) return null;
    try {
      const url = new URL(image.currentSrc || image.src);
      if (url.protocol !== 'https:' || !url.hostname.endsWith('.sndcdn.com'))
        return null;
      if (url.pathname.startsWith('/artworks-')) return artwork;
      if (!url.pathname.startsWith('/avatars-')) return null;
      const title = image
        .closest('section[aria-label="Track header"]')
        ?.querySelector('h1')
        ?.textContent.replace(/\s+/gu, ' ')
        .trim();
      if (!title || image.alt.replace(/\s+/gu, ' ').trim() !== title)
        return null;
      const interactive =
        'a, button, input, select, textarea, [role="button"], [role="link"]';
      if (
        artwork.tagName !== 'DIV' ||
        artwork.textContent.trim() ||
        image.closest(interactive) ||
        artwork.querySelector(interactive) ||
        artwork.querySelectorAll('img').length !== 1
      )
        return null;
      const { width, height } = image.getBoundingClientRect();
      if (width >= 96 && height >= 96 && Math.abs(width - height) <= 1)
        return artwork;
      const size = image.sizes.match(/^\s*(\d+(?:\.\d+)?)px\s*$/)?.[1];
      return width === 0 && height === 0 && Number(size) >= 96 ? artwork : null;
    } catch {
      return null;
    }
  }

  function includingRoot(root, selector) {
    const children = root.querySelectorAll(selector);
    return root.matches?.(selector) ? [root, ...children] : children;
  }

  function collectCards(page, targets) {
    for (const link of includingRoot(page, 'a[href]')) {
      if (link.closest('.playControls')) {
        continue;
      }
      const key = parseTrackKey(link.getAttribute('href'));
      if (!key) {
        continue;
      }
      const visual = link.querySelector('.image, [style*="background-image"]');
      if (
        !visual &&
        !link.querySelector('img') &&
        !link.matches('[style*="background-image"], .image')
      ) {
        continue;
      }
      const artwork =
        visual && !['IMG', 'SVG'].includes(visual.tagName) ? visual : link;
      targets.set(artwork, key);
    }
    const playlistTrackKeys = new Set();
    for (const card of includingRoot(page, trackCardSelector)) {
      const key = cardTrack(card, parseTrackKey);
      if (key && card.matches('.trackItem')) {
        playlistTrackKeys.add(key);
      }
      const artwork = card.querySelector(trackCardArtworkSelector);
      if (key && artwork && !targets.has(artwork)) {
        targets.set(artwork, key);
      }
    }
    return playlistTrackKeys;
  }

  function collectArtworkTargets(page, targets, heroTargets) {
    const playlistTrackKeys = collectCards(page, targets);
    const pageKey =
      page === document
        ? parseTrackKey(location.href)
        : readEmbeddedPages().key(page);
    if (pageKey) {
      page
        .querySelectorAll(
          '.listenArtworkWrapper .image, .fullHero__artwork .image',
        )
        .forEach((artwork) => targets.set(artwork, pageKey));
      if (page !== document) {
        for (const image of page.querySelectorAll(
          'section[aria-label="Track header"] img',
        )) {
          const artwork = embeddedArtwork(image);
          if (artwork) targets.set(artwork, pageKey);
        }
      }
    } else {
      page
        .querySelectorAll(
          '.listenArtworkWrapper .image, .fullHero__artwork .image',
        )
        .forEach((artwork) => {
          if (!targets.has(artwork)) heroTargets.set(artwork, playlistTrackKeys);
        });
    }
  }

  function clearHue(entry) {
    if (entry.image) entry.image.style.filter = entry.nativeFilter;
    entry.image = null;
    entry.overlay?.remove();
    entry.overlay = null;
  }

  function applyHue(artwork, entry, hue) {
    const image = artwork.querySelector('.image__full, img');
    if (entry.image !== image) {
      clearHue(entry);
      entry.image = image;
      entry.nativeFilter = image?.style.filter || '';
    }
    if (image) {
      const filter = [entry.nativeFilter, hue].filter(Boolean).join(' ');
      if (image.style.filter !== filter) image.style.filter = filter;
    } else if (hue) {
      if (!entry.overlay) {
        const overlay = artwork.ownerDocument.createElement('span');
        overlay.className = 'soundcloud-tempo-page-hue';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.style.cssText =
          'position:absolute;inset:0;pointer-events:none;background-size:cover;background-position:center;z-index:1';
        entry.overlay = overlay;
        if (
          artwork.ownerDocument.defaultView.getComputedStyle(artwork)
            .position === 'static'
        ) {
          artwork.classList.add('soundcloud-tempo-page-position');
          entry.positioned = true;
        }
        artwork.append(overlay);
      }
      const background =
        artwork.ownerDocument.defaultView.getComputedStyle(
          artwork,
        ).backgroundImage;
      if (entry.overlay.style.backgroundImage !== background)
        entry.overlay.style.backgroundImage = background;
      if (entry.overlay.style.filter !== hue) entry.overlay.style.filter = hue;
    } else if (entry.overlay) {
      entry.overlay.remove();
      entry.overlay = null;
    }
  }

  function addArtwork(targets) {
    for (const [artwork, key] of targets) {
      if (!pageArtwork.has(artwork)) {
        artwork.classList.remove('soundcloud-tempo-page-position');
        artwork
          .querySelectorAll(
            ':scope > .soundcloud-tempo-page-indicator, :scope > .soundcloud-tempo-page-hue',
          )
          .forEach((badge) => badge.remove());
        const entry = { key, badge: null, positioned: false };
        pageArtwork.set(artwork, entry);
        if (!tracks.has(key)) tracks.set(key, new Map());
        tracks.get(key).set(artwork, entry);
        changedTracks.add(key);
      }
    }
  }

  function removeArtwork(artwork, entry) {
    clearHue(entry);
    entry.badge?.remove();
    if (entry.positioned) artwork.classList.remove('soundcloud-tempo-page-position');
    pageArtwork.delete(artwork);
    const covers = tracks.get(entry.key);
    covers.delete(artwork);
    if (!covers.size) {
      tracks.delete(entry.key);
      savedRates.delete(entry.key);
    }
  }

  function collectPageArtwork() {
    pagePath = location.pathname;
    const targets = new Map();
    const heroTargets = new Map();
    for (const page of [document, ...(readEmbeddedPages()?.documents() || [])])
      collectArtworkTargets(page, targets, heroTargets);
    for (const [artwork, entry] of pageArtwork) {
      if (targets.get(artwork) !== entry.key) removeArtwork(artwork, entry);
      else entry.small = undefined;
    }
    addArtwork(targets);
    for (const [artwork, entry] of playlistHeroes) {
      if (!heroTargets.has(artwork)) {
        clearHue(entry);
        if (entry.positioned) {
          artwork.classList.remove('soundcloud-tempo-page-position');
        }
        playlistHeroes.delete(artwork);
      }
    }
    for (const [artwork, keys] of heroTargets) {
      const existing = playlistHeroes.get(artwork);
      if (existing) existing.keys = keys;
      else playlistHeroes.set(artwork, { keys, positioned: false });
    }
    savedRates.clear();
  }

  // Track newly appended rows and playlist membership together. Edits to
  // existing cards are scoped incrementally so infinite-scroll hydration never
  // forces a full-page rescan or clears cached saved-rate lookups.
  function markDirty(records) {
    if (artworkDirty) return;
    if (!records || document.hidden || location.pathname !== pagePath) {
      artworkDirty = true;
      addedRoots.clear();
      updatedRoots.clear();
      return;
    }
    for (const { target, type, addedNodes, removedNodes } of records) {
      if (target.closest?.('.playControls')) continue;
      if (target.closest?.(heroSelector)) return markDirty();
      if (type === 'attributes') {
        const card = target.closest?.(trackCardSelector);
        if (card) updatedRoots.add(card);
        else if (target.tagName === 'A') updatedRoots.add(target);
        else return markDirty();
        continue;
      }
      const enclosingCard = target.closest?.(trackCardSelector);
      if (enclosingCard) {
        if (
          removedNodes.length &&
          playlistHeroes.size &&
          enclosingCard.matches('.trackItem')
        )
          return markDirty();
        if (addedNodes.length) addedRoots.add(enclosingCard);
        if (removedNodes.length) pruneDetached = true;
        continue;
      }
      if (target.closest?.('a')) {
        updatedRoots.add(target.closest('a'));
        continue;
      }
      for (const node of [...addedNodes, ...removedNodes]) {
        if (node.nodeType !== 1) continue;
        if (node.matches(heroSelector) || node.querySelector(heroSelector))
          return markDirty();
        if (
          !node.isConnected &&
          playlistHeroes.size &&
          (node.matches('.trackItem') || node.querySelector('.trackItem'))
        )
          return markDirty();
        if (node.isConnected) addedRoots.add(node);
        else pruneDetached = true;
      }
    }
  }

  function collectChangedRows() {
    if (pruneDetached) {
      for (const [artwork, entry] of pageArtwork)
        if (!artwork.isConnected) removeArtwork(artwork, entry);
    }
    if (updatedRoots.size) {
      const targets = new Map();
      for (const root of updatedRoots) {
        if (!root.isConnected) continue;
        collectCards(root, targets);
        for (const [artwork, entry] of pageArtwork) {
          if (
            (artwork === root || root.contains(artwork)) &&
            targets.get(artwork) !== entry.key
          ) {
            removeArtwork(artwork, entry);
          }
        }
      }
      addArtwork(targets);
    }
    if (!addedRoots.size) return;
    const targets = new Map();
    for (const root of addedRoots) {
      if (!root.isConnected) continue;
      const keys = collectCards(root, targets);
      if (!keys.size) continue;
      for (const [artwork, hero] of playlistHeroes) {
        if (artwork.ownerDocument === root.ownerDocument) {
          for (const key of keys) {
            if (!hero.keys.has(key)) hero.membershipChanged = true;
            hero.keys.add(key);
          }
        }
      }
    }
    addArtwork(targets);
  }

  function renderPageArtwork(full) {
    const {
      trackKey,
      rate,
      failure,
      shift = 0,
      preserve = false,
    } = readTrack();
    const playbackChanged =
      !lastPlayback ||
      lastPlayback.trackKey !== trackKey ||
      lastPlayback.rate !== rate ||
      lastPlayback.shift !== shift ||
      lastPlayback.preserve !== preserve ||
      lastPlayback.failed !== Boolean(failure);
    const targets = full ? pageArtwork : new Map();
    if (!full) {
      const keys = new Set(changedTracks);
      if (playbackChanged) {
        keys.add(trackKey);
        keys.add(lastPlayback?.trackKey);
      }
      for (const key of keys)
        for (const [artwork, entry] of tracks.get(key) || [])
          targets.set(artwork, entry);
    }
    changedTracks.clear();
    lastPlayback = {
      trackKey,
      rate,
      shift,
      preserve,
      failed: Boolean(failure),
    };
    // Measure visible badges before adding any of them to the DOM.
    const activeKey = !failure && rate !== 1 ? trackKey : '';
    for (const [artwork, entry] of targets) {
      if (!artwork.isConnected) {
        removeArtwork(artwork, entry);
        continue;
      }
      if (!savedRates.has(entry.key))
        savedRates.set(entry.key, readSavedRate(entry.key));
      const value = entry.key === activeKey ? rate : savedRates.get(entry.key);
      if (value === null || value === 1) continue;
      if (entry.small === undefined) {
        const width = artwork.getBoundingClientRect().width;
        entry.small = String(width > 0 && width <= 48);
      }
      if (!entry.badge?.isConnected && !entry.positioned)
        entry.positioned =
          artwork.ownerDocument.defaultView.getComputedStyle(artwork)
            .position === 'static';
    }
    const activeHue =
      trackKey && !failure ? artworkFilter(rate, shift, preserve) : '';
    for (const [artwork, entry] of playlistHeroes) {
      if (full || playbackChanged || entry.membershipChanged) {
        entry.membershipChanged = false;
        if (!artwork.isConnected) {
          playlistHeroes.delete(artwork);
          continue;
        }
        applyHue(artwork, entry, entry.keys.has(trackKey) ? activeHue : '');
      }
    }
    for (const [artwork, entry] of targets) {
      if (!artwork.isConnected) continue;
      applyHue(artwork, entry, entry.key === trackKey ? activeHue : '');
      const stored = savedRates.get(entry.key);
      const active = entry.key === activeKey;
      const value = active ? rate : stored;
      if (value === null || value === 1) {
        if (entry.badge && !entry.badge.hidden) {
          entry.badge.hidden = true;
        }
        continue;
      }
      if (!entry.badge?.isConnected) {
        const badge = artwork.ownerDocument.createElement('span');
        badge.className = 'soundcloud-tempo-page-indicator';
        badge.setAttribute('role', 'img');
        badge.attachShadow({ mode: 'open' }).innerHTML = `
          <style>
            :host {
              position: absolute;
              bottom: 3px;
              right: 3px;
              display: grid;
              place-items: center;
              width: 24px;
              height: 24px;
              box-sizing: border-box;
              border: 1px solid #ff7733;
              border-radius: 3px;
              background: #303030;
              color: #ff7733;
              --logo-cutout: #303030;
              z-index: 5;
              line-height: 0;
            }

            :host([data-active='true']) {
              background: #ff5500;
              color: #fff;
              --logo-cutout: #ff5500;
              border-color: #161616;
            }

            :host([data-small='true']) {
              width: 18px;
              height: 18px;
              bottom: 1px;
              right: 1px;
            }

            :host([hidden]) {
              display: none;
            }

            svg {
              width: 100%;
              height: 100%;
              pointer-events: none;
            }

            @media (forced-colors: active) {
              :host {
                background: Canvas;
                color: CanvasText;
                border-color: CanvasText;
              }
            }
          </style>
          ${tempoLogo()}
        `;
        if (entry.positioned) {
          artwork.classList.add('soundcloud-tempo-page-position');
        }
        artwork.append(badge);
        entry.badge = badge;
      }
      const label = active
        ? `Playing at ${formatRate(value)}`
        : `Saved tempo ${formatRate(value)}`;
      if (entry.badge.hidden) {
        entry.badge.hidden = false;
      }
      if (entry.badge.dataset.active !== String(active)) {
        entry.badge.dataset.active = String(active);
      }
      if (entry.badge.dataset.small !== entry.small) {
        entry.badge.dataset.small = entry.small;
      }
      if (entry.badge.title !== label) {
        entry.badge.title = label;
        entry.badge.setAttribute('aria-label', label);
      }
    }
  }

  function schedulePageArtwork() {
    if (artworkFrame) return;
    artworkFrame = requestAnimationFrame(() => {
      artworkFrame = 0;
      const full = artworkDirty;
      if (full) {
        artworkDirty = false;
        collectPageArtwork();
      } else collectChangedRows();
      addedRoots.clear();
      updatedRoots.clear();
      pruneDetached = false;
      renderPageArtwork(full);
    });
  }

  function refreshSaved(track) {
    if (track) {
      savedRates.delete(track);
      changedTracks.add(track);
    } else artworkDirty = true;
    schedulePageArtwork();
  }

  window.addEventListener('resize', () => {
    artworkDirty = true;
    schedulePageArtwork();
  });
  window.addEventListener('storage', (event) => {
    const prefix = 'soundcloud.tempo.track.';
    if (event.key === null) refreshSaved();
    else if (event.key?.startsWith(prefix)) {
      try {
        refreshSaved(decodeURIComponent(event.key.slice(prefix.length)));
      } catch {}
    }
  });

  return {
    schedule: schedulePageArtwork,
    refreshSaved,
    markDirty,
  };
}
