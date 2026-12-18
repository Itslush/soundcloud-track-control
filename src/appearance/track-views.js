const STORAGE_KEY = 'soundcloud.tempo.trackView';
const ROWS =
  ':scope > ul > .systemPlaylistTrackList__item, :scope > .trackList__item, :scope > ul > .trackList__item, :scope > .soundList__item, :scope > ul > .soundList__item';
const VIEWS = ['default', 'grid', 'compact'];

// Playlist rows use tiny background images. Leave them in place as a fallback
// while the browser lazy-loads the corresponding cover in grid view.
function mountGridCovers(list, win) {
  const selector = '.trackItem__image .image__full';
  function refresh(art) {
    const source = art.style.backgroundImage.match(
      /^url\("(https:\/\/i\d+\.sndcdn\.com\/[\w-]+)-(?:t50x50|large)\.(jpe?g|png|webp)"\)$/,
    );
    const cover = art.querySelector('.tempo-grid-cover');
    const url = source && source[1] + '-t500x500.' + source[2];
    if (cover?.src === url) return;
    cover?.remove();
    if (!url) return;
    const image = art.ownerDocument.createElement('img');
    image.className = 'tempo-grid-cover';
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.onerror = () => image.remove();
    image.src = url;
    art.append(image);
  }
  const observer = new win.MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target.matches(selector))
        refresh(record.target);
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1 || node.classList.contains('tempo-grid-cover'))
          continue;
        if (node.matches(selector)) refresh(node);
        else node.querySelectorAll(selector).forEach(refresh);
      }
    }
  });
  list.querySelectorAll(selector).forEach(refresh);
  observer.observe(list, {
    childList: true,
    subtree: true,
    attributeFilter: ['style'],
  });
  return () => {
    observer.disconnect();
    list
      .querySelectorAll('.tempo-grid-cover')
      .forEach((image) => image.remove());
  };
}

export function installTrackViews(doc) {
  const win = doc.defaultView;
  if (!win || !doc.body) return () => {};
  let view = 'default';
  let hasSavedView = false;
  try {
    const saved = win.localStorage.getItem(STORAGE_KEY);
    if (VIEWS.includes(saved)) {
      view = saved;
      hasSavedView = true;
    }
  } catch {}
  let list = null;
  let toolbar = null;
  let frame = 0;
  let query = '';
  let likes = false;
  let releaseCovers;
  let releaseArtClick;
  const playlist = () => list?.matches('.trackList, .systemPlaylistTrackList');

  function bindGridArtworkPlay(target) {
    const onClick = (event) => {
      if (
        view !== 'grid' ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const el = event.target;
      if (!el?.closest) return;
      if (
        el.closest(
          '.playButton, .sc-button-play, .sc-button-pause, button, .tempo-dj-pill, .tempo-dj-pills',
        )
      )
        return;
      const art = el.closest(
        '.sound__artwork, .sound__coverArt, .trackItem__image, .playableTile__artwork',
      );
      if (!art || !target.contains(art)) return;
      const card = art.closest(
        '.soundList__item, .trackList__item, .systemPlaylistTrackList__item, .playableTile',
      );
      const playBtn = card?.querySelector(
        '.soundTitle__playButton .playButton, .soundTitle__playButton .sc-button-play, .soundTitle__playButton .sc-button-pause, .trackItem__play .playButton, .trackItem__play .sc-button-play, .trackItem__play .sc-button-pause, .playableTile__playButton .playButton, .playableTile__playButton .sc-button-play, .playableTile__playButton .sc-button-pause, .sc-button-play, .sc-button-pause',
      );
      if (!playBtn) return;
      event.preventDefault();
      event.stopPropagation();
      playBtn.click();
    };
    target.addEventListener('click', onClick, true);
    return () => target.removeEventListener('click', onClick, true);
  }

  function clearList() {
    if (!list) return;
    releaseCovers?.();
    releaseCovers = undefined;
    releaseArtClick?.();
    releaseArtClick = undefined;
    list.removeAttribute('data-tempo-track-view');
    list
      .querySelector('.listDisplayToggle')
      ?.removeAttribute('data-tempo-track-toggle-hidden');
    list
      .querySelectorAll('[data-tempo-track-filtered]')
      .forEach((item) => item.removeAttribute('data-tempo-track-filtered'));
    toolbar?.remove();
    list = null;
    toolbar = null;
    query = '';
  }

  function update() {
    if (!list || !toolbar) return;
    if (list.dataset.tempoTrackView !== view) list.dataset.tempoTrackView = view;
    if (view === 'grid' && playlist()) {
      releaseCovers ??= mountGridCovers(list, win);
    } else if (releaseCovers) {
      releaseCovers();
      releaseCovers = undefined;
    }
    toolbar.querySelectorAll('button[data-view]').forEach((button) => {
      const selected = String(button.dataset.view === view);
      if (button.getAttribute('aria-pressed') !== selected) button.setAttribute('aria-pressed', selected);
    });
    if (likes) return;
    const status = toolbar.querySelector('[data-track-status]');
    if (!query && !status.textContent) return;
    const items = list.querySelectorAll(ROWS);
    let matches = 0;
    for (const item of items) {
      const title = item.querySelector(
        '.trackItem__trackTitle, .soundTitle__title, .soundBadge__titleLink, .playableTile__mainHeading',
      );
      const artist = item.querySelector(
        '.trackItem__username, .soundTitle__username, .soundBadge__username, .playableTile__usernameHeading',
      );
      const searchable =
        title &&
        `${title.textContent} ${artist?.textContent || ''}`.toLocaleLowerCase();
      const filtered = Boolean(
        query && searchable && !searchable.includes(query),
      );
      if (filtered && !item.hasAttribute('data-tempo-track-filtered')) item.dataset.tempoTrackFiltered = 'true';
      else if (!filtered) item.removeAttribute('data-tempo-track-filtered');
      if (searchable && !filtered) matches++;
    }
    const message = query
      ? `${matches} loaded ${matches === 1 ? 'track' : 'tracks'} match`
      : '';
    if (status.textContent !== message) status.textContent = message;
  }

  function nativeView() {
    if (!likes || !list) return;
    const toggle = list.querySelector(
      view === 'grid'
        ? '.listDisplayToggle__badgeToggle'
        : '.listDisplayToggle__listToggle',
    );
    if (toggle && !toggle.classList.contains('sc-button-selected'))
      toggle.click();
  }

  function mount(target, isLikes) {
    list = target;
    likes = isLikes;
    if (!hasSavedView)
      view =
        likes &&
        !list.querySelector('.listDisplayToggle__listToggle.sc-button-selected')
          ? 'grid'
          : 'default';
    toolbar = doc.createElement('div');
    toolbar.className = 'tempo-track-views';
    toolbar.innerHTML = `<div class="tempo-track-views__choices" role="group" aria-label="Track layout">
      <button type="button" data-view="default">Default</button><button type="button" data-view="grid">Grid</button><button type="button" data-view="compact">Compact</button>
      </div><label class="tempo-track-views__filter"><span>Filter loaded tracks</span><input type="search" placeholder="Filter loaded tracks" aria-label="Filter loaded tracks"></label><span class="tempo-track-views__status" data-track-status role="status" aria-live="polite"></span>`;
    if (likes) {
      const toggle = list.querySelector('.listDisplayToggle');
      toggle?.setAttribute('data-tempo-track-toggle-hidden', 'true');
      toolbar.querySelector('.tempo-track-views__filter').remove();
      toolbar.querySelector('[data-track-status]').remove();
      (list.querySelector('.collectionSection__filters') || list).append(
        toolbar,
      );
    } else {
      if (playlist()) {
        toolbar.classList.add('tempo-playlist-tools');
        toolbar.querySelector('[data-view="default"]').textContent = 'List';
        toolbar.querySelector('input').placeholder = 'Find a track or artist';
      }
      list.before(toolbar);
    }
    toolbar.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-view]');
      if (!button || !VIEWS.includes(button.dataset.view)) return;
      view = button.dataset.view;
      hasSavedView = true;
      try {
        win.localStorage.setItem(STORAGE_KEY, view);
      } catch {}
      update();
      nativeView();
    });
    toolbar.querySelector('input')?.addEventListener('input', (event) => {
      query = event.target.value.trim().toLocaleLowerCase();
      update();
    });
    releaseArtClick = bindGridArtworkPlay(list);
    update();
    nativeView();
  }

  function sync() {
    frame = 0;
    observer.disconnect();
    const isLikes = /^\/you\/likes\/?$/.test(win.location.pathname);
    const set =
      doc.querySelector(
        '.systemPlaylistHero, .fullListenHero .fullHero__tracksSummary',
      ) &&
      doc.querySelector(
        '.l-listen-wrapper .trackList, .systemPlaylistTrackList, .trackList:has(.trackItem)',
      );
    const target =
      set ||
      (isLikes
        ? doc.querySelector('.collectionSection:has(.listDisplayToggle)')
        : doc.querySelector('.profileHeader')
          ? [...doc.querySelectorAll('.soundList')].find(
              (candidate) =>
                !candidate.parentElement?.closest('.soundList') &&
                candidate.querySelector(
                  ':scope > .soundList__item .sound, :scope > ul > .soundList__item .sound',
                ),
            )
          : null);
    if (list !== target || (list && !toolbar?.isConnected)) {
      clearList();
      if (target) mount(target, isLikes);
    } else update();
    observer.observe(doc.body, { childList: true, subtree: true });
  }

  const observer = new win.MutationObserver((records) => {
    const relevant =
      (list && (!list.isConnected || !toolbar?.isConnected)) ||
      records.some((record) => {
        if (list)
          return (
            !likes &&
            record.target.matches?.(
              'ul.soundList, .soundList > ul, .trackList__list, .systemPlaylistTrackList__list, .systemPlaylistTrackList',
            )
          );
        return (
          record.target.matches?.(
            'ul.soundList, .soundList > ul, .trackList__list, .systemPlaylistTrackList__list, .systemPlaylistTrackList',
          ) ||
          [...record.addedNodes].some(
            (node) =>
              node.nodeType === 1 &&
              (node.matches(
                '.profileHeader, .soundList, .collectionSection, .listDisplayToggle, .trackList, .systemPlaylistHero, .systemPlaylistTrackList, .fullHero__tracksSummary',
              ) ||
                node.querySelector(
                  '.profileHeader, .soundList, .collectionSection, .listDisplayToggle, .trackList, .systemPlaylistHero, .systemPlaylistTrackList, .fullHero__tracksSummary',
                )),
          )
        );
      });
    if (!relevant || frame) return;
    if (list?.isConnected && toolbar?.isConnected && !query &&
        records.every(record => record.target === list || list.contains(record.target))) return;
    frame = win.requestAnimationFrame(sync);
  });
  const onStorage = (event) => {
    if (event.key !== STORAGE_KEY) return;
    hasSavedView = VIEWS.includes(event.newValue);
    view = hasSavedView ? event.newValue : likes ? 'grid' : 'default';
    update();
    nativeView();
  };
  win.addEventListener('storage', onStorage);
  sync();
  return () => {
    observer.disconnect();
    if (frame) win.cancelAnimationFrame(frame);
    win.removeEventListener('storage', onStorage);
    clearList();
  };
}
