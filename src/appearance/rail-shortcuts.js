// Adds compact 1-click Library shortcuts (Likes, Playlists, Albums, Following, History)
// inside the left Studio Rail when logged into SoundCloud with Experimental UI active.
// Zero idle timers: updates active state only on navigation/click and unmounts cleanly.

import { installSiteLinks } from './site-links.js';
import { installWaveforms } from './waveforms.js';
import { installTrackViews } from './track-views.js';
import { createNewTracks } from './new-tracks.js';

const ITEMS = [
  ['likes', 'Likes', '/you/likes'],
  ['sets', 'Playlists', '/you/sets'],
  ['albums', 'Albums', '/you/albums'],
  ['following', 'Following', '/you/following'],
  ['history', 'History', '/you/history'],
];

export function createRailShortcuts(doc) {
  const win = doc?.defaultView;
  if (!doc || !win || typeof doc.querySelector !== 'function') return () => {};
  let nav = null;
  let observer = null;
  let homeObserver = null;
  let homeFrame = 0;
  let promotedMod = null;
  let promotedAnchor = null;
  const newTracks = createNewTracks(doc, win);
  const removeViews = installTrackViews(doc);
  const removeWaveforms = installWaveforms(doc);

  function isHomePath() {
    const path = win.location?.pathname || '';
    return path === '/' || path === '/discover' || path === '/discover/';
  }

  function restoreNewTracks(keepPreview = false) {
    newTracks.detach(keepPreview);
    if (promotedMod) {
      delete promotedMod.dataset.tempoNewTracksHero;
      if (promotedAnchor?.isConnected && promotedMod.isConnected) {
        promotedAnchor.parentNode.insertBefore(promotedMod, promotedAnchor);
      } else if (promotedMod.isConnected) promotedMod.remove();
      promotedMod = null;
    }
    promotedAnchor?.remove();
    promotedAnchor = null;
    homeObserver?.disconnect();
    homeObserver = null;
    if (homeFrame) {
      win.cancelAnimationFrame?.(homeFrame);
      homeFrame = 0;
    }
  }

  function promoteNewTracks() {
    if (!isHomePath()) {
      restoreNewTracks();
      return;
    }
    if (
      promotedMod &&
      (!promotedMod.isConnected || !promotedAnchor?.isConnected)
    )
      restoreNewTracks(true);
    const main = doc.querySelector('.l-fluid-fixed > .l-main');
    if (
      promotedMod?.isConnected &&
      main &&
      promotedMod.parentNode === main
    ) {
      homeObserver?.disconnect();
      homeObserver = null;
      return;
    }
    const gallery = doc.querySelector(
      '.l-sidebar-right .artistShortcutsGallery',
    );
    const mod = gallery?.closest('.sidebarModule');
    if (!mod || !main || !mod.parentNode || mod.parentNode === main) {
      if (!homeObserver && typeof MutationObserver === 'function') {
        const root = doc.querySelector('#content') || doc.body;
        if (root) {
          let misses = 0;
          homeObserver = new MutationObserver(() => {
            if (homeFrame) return;
            homeFrame = win.requestAnimationFrame(() => {
              homeFrame = 0;
              promoteNewTracks();
              if (!promotedMod && ++misses >= 20) {
                homeObserver?.disconnect();
                homeObserver = null;
              }
            });
          });
          homeObserver.observe(root, { childList: true, subtree: true });
        }
      }
      return;
    }
    promotedAnchor = doc.createComment('tempo-new-tracks-anchor');
    mod.parentNode.insertBefore(promotedAnchor, mod);
    mod.dataset.tempoNewTracksHero = 'true';
    main.prepend(mod);
    promotedMod = mod;
    newTracks.attach(mod);
    homeObserver?.disconnect();
    homeObserver = null;
    if (homeFrame) {
      win.cancelAnimationFrame?.(homeFrame);
      homeFrame = 0;
    }
  }

  function syncActive() {
    if (!nav) return;
    const path = win.location?.pathname || '';
    for (const link of nav.querySelectorAll('a[data-tempo-rail-item]')) {
      const href = link.getAttribute('href') || '';
      const active = path === href || path.startsWith(`${href}/`);
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  function syncSearchPlaceholder() {
    const input = doc.querySelector('.headerSearch__input');
    if (!input) return;
    const current = input.getAttribute('placeholder') || '';
    if (current && current !== 'Search' && !input.hasAttribute('data-tempo-orig-placeholder')) {
      input.setAttribute('data-tempo-orig-placeholder', current);
      input.setAttribute('placeholder', 'Search');
    }
  }

  function restoreSearchPlaceholder() {
    const input = doc.querySelector('.headerSearch__input[data-tempo-orig-placeholder]');
    if (!input) return;
    input.setAttribute('placeholder', input.getAttribute('data-tempo-orig-placeholder'));
    input.removeAttribute('data-tempo-orig-placeholder');
  }

  function mount() {
    syncSearchPlaceholder();
    if (nav?.isConnected) return syncActive();
    const headerInner = doc.querySelector('.header__inner');
    const loggedIn = doc.querySelector('.header__userNav');
    if (!headerInner || !loggedIn) return;
    const middle = headerInner.querySelector('.header__middle');
    nav = doc.createElement('nav');
    nav.className = 'tempo-rail-library';
    nav.setAttribute('aria-label', 'Library shortcuts');
    const heading = doc.createElement('div');
    heading.className = 'tempo-rail-library__heading';
    heading.textContent = 'Library';
    const list = doc.createElement('ul');
    list.className = 'tempo-rail-library__list';
    for (const [id, label, href] of ITEMS) {
      const li = doc.createElement('li');
      const a = doc.createElement('a');
      a.className = 'tempo-rail-library__link';
      a.dataset.tempoRailItem = id;
      a.href = href;
      a.textContent = label;
      li.append(a);
      list.append(li);
    }
    nav.append(heading, list);
    if (middle?.nextSibling) headerInner.insertBefore(nav, middle.nextSibling);
    else headerInner.append(nav);
    syncActive();
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  let timer = 0;

  function onNavigate() {
    if (!nav?.isConnected) mount();
    else syncActive();
    promoteNewTracks();
  }

  function onClick() {
    onNavigate();
    if (timer) win.clearTimeout(timer);
    timer = win.setTimeout(() => {
      timer = 0;
      onNavigate();
    }, 80);
  }

  mount();
  const removeSiteLinks = installSiteLinks(doc);
  promoteNewTracks();
  if (!nav && typeof MutationObserver === 'function' && doc.body) {
    observer = new MutationObserver(() => mount());
    observer.observe(doc.body, { childList: true, subtree: true });
  }
  win.addEventListener('popstate', onNavigate);
  win.navigation?.addEventListener?.('navigatesuccess', onNavigate);
  doc.addEventListener('click', onClick, false);

  return () => {
    if (timer) win.clearTimeout(timer);
    timer = 0;
    observer?.disconnect();
    observer = null;
    restoreNewTracks();
    restoreSearchPlaceholder();
    removeSiteLinks();
    removeViews();
    removeWaveforms();
    win.removeEventListener('popstate', onNavigate);
    win.navigation?.removeEventListener?.('navigatesuccess', onNavigate);
    doc.removeEventListener('click', onClick, false);
    nav?.remove();
    nav = null;
  };
}
