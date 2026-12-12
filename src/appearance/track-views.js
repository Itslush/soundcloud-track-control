const STORAGE_KEY = 'soundcloud.tempo.trackView';
const ROWS = ':scope > .soundList__item, :scope > ul > .soundList__item';
const VIEWS = ['default', 'grid', 'compact'];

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

  function clearList() {
    if (!list) return;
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
    list.dataset.tempoTrackView = view;
    toolbar.querySelectorAll('button[data-view]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
    if (likes) return;
    const status = toolbar.querySelector('[data-track-status]');
    if (!query && !status.textContent) return;
    const items = list.querySelectorAll(ROWS);
    let matches = 0;
    for (const item of items) {
      const title = item.querySelector(
        '.soundTitle__title, .soundBadge__titleLink, .playableTile__mainHeading',
      );
      const artist = item.querySelector(
        '.soundTitle__username, .soundBadge__username, .playableTile__usernameHeading',
      );
      const searchable =
        title &&
        `${title.textContent} ${artist?.textContent || ''}`.toLocaleLowerCase();
      const filtered = Boolean(
        query && searchable && !searchable.includes(query),
      );
      if (filtered) item.dataset.tempoTrackFiltered = 'true';
      else item.removeAttribute('data-tempo-track-filtered');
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
    } else list.before(toolbar);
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
    update();
    nativeView();
  }

  function sync() {
    frame = 0;
    observer.disconnect();
    const isLikes = /^\/you\/likes\/?$/.test(win.location.pathname);
    const target = isLikes
      ? doc.querySelector('.collectionSection:has(.listDisplayToggle)')
      : doc.querySelector('.profileHeader')
        ? [...doc.querySelectorAll('.soundList')].find(
            (candidate) =>
              !candidate.parentElement?.closest('.soundList') &&
              candidate.querySelector(
                ':scope > .soundList__item .sound, :scope > ul > .soundList__item .sound',
              ),
          )
        : null;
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
            !likes && record.target.matches?.('ul.soundList, .soundList > ul')
          );
        return (
          record.target.matches?.('ul.soundList, .soundList > ul') ||
          [...record.addedNodes].some(
            (node) =>
              node.nodeType === 1 &&
              (node.matches(
                '.profileHeader, .soundList, .collectionSection, .listDisplayToggle',
              ) ||
                node.querySelector(
                  '.profileHeader, .soundList, .collectionSection, .listDisplayToggle',
                )),
          )
        );
      });
    if (relevant && !frame) frame = win.requestAnimationFrame(sync);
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
