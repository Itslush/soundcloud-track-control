import { positionFollowDock, previewArtist } from './follow-dock.js';
import { mountStoryPlayer, scrollPeople, capturePreviewReturn } from './story-player.js';

// "New tracks" story bar enhancer:
// 1) Auto-hydrates every artist in SoundCloud's lazy tileGallery (including after SoundCloud
//    re-renders the gallery when closing an artist story overlay)
// 2) Lets the user star favorite artists so they sort to the front (unread first),
//    persisted in localStorage (`soundcloud.tempo.starredArtists`) with cross-tab sync.
// Zero idle timers: stays strictly event-driven via MutationObserver paused during own writes.

export const STARRED_STORAGE_KEY = 'soundcloud.tempo.starredArtists';
const MAX_STARRED = 500;
const MAX_STEPS = 160;
const SVG_NS = 'http://www.w3.org/2000/svg';
const STAR_PATH =
  'M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z';

export const artistKey = (name) =>
  String(name || '')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .trim()
    .toLowerCase();

export function readStarred(storage) {
  try {
    const list = JSON.parse(storage?.getItem(STARRED_STORAGE_KEY) || '[]');
    if (!Array.isArray(list)) return new Set();
    const out = new Set();
    for (const item of list) {
      if (typeof item !== 'string') continue;
      const key = artistKey(item);
      if (key && key.length <= 120) out.add(key);
      if (out.size >= MAX_STARRED) break;
    }
    return out;
  } catch {
    return new Set();
  }
}

export function writeStarred(storage, set) {
  try {
    const clean = [...set].map(artistKey).filter(Boolean).slice(0, MAX_STARRED);
    storage?.setItem(STARRED_STORAGE_KEY, JSON.stringify(clean));
  } catch {}
}

export function compareNewTrackSlides(a, b, starred) {
  const aStar = starred.has(artistKey(a.name)) ? 0 : 1;
  const bStar = starred.has(artistKey(b.name)) ? 0 : 1;
  if (aStar !== bStar) return aStar - bStar;
  const aUnread = a.unread ? 0 : 1;
  const bUnread = b.unread ? 0 : 1;
  if (aUnread !== bUnread) return aUnread - bUnread;
  return a.index - b.index;
}

function makeIcon(doc, pathData) {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = doc.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', pathData);
  svg.append(path);
  return svg;
}

export function createNewTracks(doc, win) {
  let mod = null;
  let observer = null;
  let storyObserver = null;
  let storyTimer = 0;
  let pendingTimer = 0;
  let retryTimer = 0;
  let hydrated = false;
  let expanded = false;
  let stopPositioning;
  let controls = null;
  let badgeEl = null;
  let expandBtn = null;
  let prevBtn = null;
  let nextBtn = null;
  let scrollEl = null;
  let storage = null;
  let starred = new Set();

  const gallery = () => mod?.querySelector('.tileGallery') || null;
  const slider = () => mod?.querySelector('.tileGallery__slider') || null;
  const panel = () => mod?.querySelector('.tileGallery__sliderPanel') || null;

  function triggerGalleryControl(g, buttonSel, peekSel) {
    const target = g.querySelector(buttonSel) || g.querySelector(peekSel);
    if (!target) return false;
    if (typeof target.click === 'function') {
      target.click();
    } else if (typeof win.MouseEvent === 'function') {
      target.dispatchEvent(
        new win.MouseEvent('click', { bubbles: true, cancelable: true }),
      );
    }
    return true;
  }

  function slideInfo(slide, fallbackIndex) {
    const name =
      slide
        .querySelector('.artistShortcutTile__username')
        ?.textContent?.trim() || '';
    const unread = Boolean(slide.querySelector('.artistShortcutTile__badge'));
    const rawIdx = Number(slide.dataset.tileIndex);
    const index = Number.isFinite(rawIdx) ? rawIdx : fallbackIndex;
    return { slide, name, unread, index };
  }

  function syncScrollListener() {
    const el = slider();
    if (el === scrollEl) return;
    scrollEl?.removeEventListener('scroll', onScroll);
    scrollEl?.removeEventListener('wheel', scrollPeople);
    scrollEl = el;
    scrollEl?.addEventListener('wheel', scrollPeople, { passive: false });
    scrollEl?.addEventListener('scroll', onScroll, { passive: true });
  }

  function updateControls() {
    if (!mod || !controls) return;
    syncScrollListener();
    const el = slider();
    const unread = mod.querySelectorAll('[data-tempo-unread="true"]').length;
    if (badgeEl) {
      const label = unread
        ? String(unread)
        : mod.dataset.tempoCaughtUp === 'true'
          ? 'All caught up'
          : '';
      if (badgeEl.textContent !== label) badgeEl.textContent = label;
    }
    if (expandBtn) {
      const label = expanded ? 'One row' : 'Show all';
      if (expandBtn.firstChild.nodeValue !== label)
        expandBtn.firstChild.nodeValue = label;
      expandBtn.setAttribute('aria-expanded', String(expanded));
      expandBtn.title = expanded ? 'Show one row' : 'Show all artists';
      expandBtn.hidden = !expanded && !overflowing(el);
    }
    updateArrows(el);
  }

  function overflowing(el) {
    return el && el.scrollWidth > el.clientWidth + 6;
  }

  function updateArrows(el) {
    const showArrows = !expanded && overflowing(el);
    if (prevBtn && nextBtn) {
      prevBtn.hidden = !showArrows;
      nextBtn.hidden = !showArrows;
      if (showArrows) {
        prevBtn.disabled = el.scrollLeft <= 2;
        nextBtn.disabled = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      }
    }
  }

  function withObserverPaused(fn) {
    observer?.disconnect();
    try {
      return fn();
    } finally {
      if (observer && mod) {
        observer.observe(mod, { childList: true, subtree: true });
      }
    }
  }

  function decorateAndSort() {
    if (!mod) return 0;
    const p = panel();
    if (!p) return 0;
    const rawSlides = [
      ...p.querySelectorAll(':scope > .tileGallery__sliderPanelSlide'),
    ];
    const items = rawSlides.map((s, idx) => slideInfo(s, idx));
    let mountedCount = 0;

    for (const item of items) {
      const { slide, name, unread } = item;
      if (!name) continue;
      mountedCount++;
      const key = artistKey(name);
      const on = starred.has(key);
      slide.dataset.tempoStarred = on ? 'true' : 'false';
      slide.dataset.tempoUnread = unread ? 'true' : 'false';
      let star = slide.querySelector(':scope > .tempo-nt-star');
      if (!star) {
        star = doc.createElement('button');
        star.type = 'button';
        star.className = 'tempo-nt-star';
        star.append(makeIcon(doc, STAR_PATH));
        star.addEventListener('click', onStarClick);
        slide.append(star);
      }
      star.dataset.key = key;
      star.setAttribute('aria-pressed', String(on));
      star.setAttribute(
        'aria-label',
        `${on ? 'Unstar' : 'Star'} ${name} in New tracks`,
      );
      star.title = on ? `Unstar ${name}` : `Star ${name} for priority`;
    }

    mod.dataset.tempoCaughtUp = String(
      items.length > 0 &&
        mountedCount === items.length &&
        items.every((item) => !item.unread),
    );
    const sorted = [...items].sort((a, b) =>
      compareNewTrackSlides(a, b, starred),
    );
    let orderChanged = false;
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].slide !== rawSlides[i]) {
        orderChanged = true;
        break;
      }
    }
    if (orderChanged) {
      for (const item of sorted) p.append(item.slide);
    }

    const lastStarredIdx = sorted.reduce(
      (last, item, idx) =>
        item.name && starred.has(artistKey(item.name)) ? idx : last,
      -1,
    );
    for (let i = 0; i < sorted.length; i++) {
      const divider =
        lastStarredIdx >= 0 &&
        i === lastStarredIdx &&
        i < sorted.length - 1 &&
        Boolean(sorted[i + 1].name);
      if (divider) sorted[i].slide.dataset.tempoStarDivider = 'true';
      else delete sorted[i].slide.dataset.tempoStarDivider;
    }

    updateControls();
    return mountedCount;
  }

  function onStarClick(event) {
    event.preventDefault();
    event.stopPropagation();
    const key = event.currentTarget?.dataset?.key;
    if (!key) return;
    starred = readStarred(storage);
    const adding = !starred.has(key);
    if (adding) starred.add(key);
    else starred.delete(key);
    writeStarred(storage, starred);
    withObserverPaused(() => decorateAndSort());
    if (adding && !expanded) {
      const el = slider();
      if (el && el.scrollLeft > 40)
        el.scrollTo?.({ left: 0, behavior: 'smooth' });
    }
  }

  function onScroll() {
    updateArrows(scrollEl);
  }

  function onStorage(event) {
    if (!mod || (event.key && event.key !== STARRED_STORAGE_KEY)) return;
    starred = readStarred(storage);
    withObserverPaused(() => decorateAndSort());
  }

  function mountControls() {
    if (!mod) return;
    if (!controls?.isConnected) {
      controls = doc.createElement('div');
      controls.className = 'tempo-nt-controls';

      badgeEl = doc.createElement('span');
      badgeEl.className = 'tempo-nt-unread';

      expandBtn = doc.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'tempo-nt-expand';
      expandBtn.append('All', makeIcon(doc, 'M5 9l7 7 7-7'));
      const heading = doc.createElement('div');
      heading.className = 'tempo-nt-heading';
      heading.append('Latest ', badgeEl, expandBtn);
      expandBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        expanded = !expanded;
        if (mod) mod.dataset.tempoNtExpanded = expanded ? 'true' : 'false';
        updateControls();
      });

      prevBtn = doc.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'tempo-nt-arrow';
      prevBtn.setAttribute('aria-label', 'Scroll New tracks back');
      prevBtn.append(makeIcon(doc, 'M15 5l-7 7 7 7'));
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const el = slider();
        el?.scrollBy?.({
          left: -Math.max(240, el.clientWidth * 0.8),
          behavior: 'smooth',
        });
      });

      nextBtn = doc.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'tempo-nt-arrow';
      nextBtn.setAttribute('aria-label', 'Scroll New tracks forward');
      nextBtn.append(makeIcon(doc, 'M9 5l7 7-7 7'));
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const el = slider();
        el?.scrollBy?.({
          left: Math.max(240, el.clientWidth * 0.8),
          behavior: 'smooth',
        });
      });

      controls.append(heading, prevBtn, nextBtn);
      // Sibling of .sidebarHeader (never nested inside <a>)
      mod.append(controls);
    }
    syncScrollListener();
  }

  function countEmptySlides(p) {
    let empty = 0;
    for (const s of p.querySelectorAll(
      ':scope > .tileGallery__sliderPanelSlide',
    )) {
      if (!s.querySelector('.artistShortcutTile__username')) empty++;
    }
    return empty;
  }

  function needsWork() {
    if (!mod) return false;
    const p = panel();
    if (!p) return false;
    const slides = p.querySelectorAll(
      ':scope > .tileGallery__sliderPanelSlide',
    );
    if (!slides.length) return false;
    if (!controls?.isConnected) return true;
    for (const s of slides) {
      if (!s.querySelector('.artistShortcutTile__username')) return true;
      if (!s.querySelector(':scope > .tempo-nt-star')) return true;
      const unread = Boolean(s.querySelector('.artistShortcutTile__badge'));
      if (s.dataset.tempoUnread !== (unread ? 'true' : 'false')) return true;
    }
    return false;
  }

  function hydrate(retry = 0) {
    if (!mod) return;
    if (retryTimer) {
      win.clearTimeout(retryTimer);
      retryTimer = 0;
    }
    const g = gallery();
    const p = panel();
    if (!g || !p) return;
    const total = p.querySelectorAll(
      ':scope > .tileGallery__sliderPanelSlide',
    ).length;
    if (total === 0) return;

    withObserverPaused(() => {
      const freshSlider = slider() !== scrollEl;
      // SoundCloud's tileGallery mounts slides synchronously on each forward click;
      // step forward until all slides are mounted, then walk offset back to 0.
      let steps = 0;
      while (
        steps < MAX_STEPS &&
        (g.classList.contains('m-hasItemsForward') || countEmptySlides(p) > 0)
      ) {
        const beforeEmpty = countEmptySlides(p);
        const hadForward = g.classList.contains('m-hasItemsForward');
        if (
          !triggerGalleryControl(
            g,
            '.tileGallery__slideForwardButton',
            '.tileGallery__sliderPeekForward',
          )
        ) {
          break;
        }
        steps++;
        const afterEmpty = countEmptySlides(p);
        const stillForward = g.classList.contains('m-hasItemsForward');
        if (afterEmpty === beforeEmpty && stillForward === hadForward) break;
      }

      const remainingEmpty = countEmptySlides(p);

      // Reset SoundCloud's internal offset back to 0 cleanly
      let back = 0;
      while (back < MAX_STEPS && g.classList.contains('m-hasItemsBackward')) {
        if (
          !triggerGalleryControl(
            g,
            '.tileGallery__slideBackwardButton',
            '.tileGallery__sliderPeekBackward',
          )
        ) {
          break;
        }
        back++;
      }

      if (remainingEmpty > 0 && retry < 8) {
        retryTimer = win.setTimeout(() => hydrate(retry + 1), 120);
      }

      const mounted = decorateAndSort();
      mountControls();
      if ((!hydrated || freshSlider) && mounted > 0) {
        hydrated = true;
        mod.dataset.tempoNtReady = 'true';
        slider()?.scrollTo?.({ left: 0, behavior: 'instant' });
      }
      updateControls();
    });
  }

  let disposeViewer, opening;

  function watchForStoryOpen() {
    disposeViewer?.();
    storyObserver?.disconnect();
    win.clearTimeout(storyTimer);
    opening?.cancel();
    opening = capturePreviewReturn(doc);
    const cancelOpen = () => {
      storyObserver?.disconnect();
      opening?.cancel();
      opening = null;
    };
    const mount = () => {
      if (!mod || !opening) return;
      disposeViewer = mountStoryPlayer(doc, mod, opening);
      if (!disposeViewer) return;
      opening = null;
      storyObserver?.disconnect();
      win.clearTimeout(storyTimer);
    };
    mount();
    if (disposeViewer) return;
    storyObserver = new MutationObserver(mount);
    storyObserver.observe(doc.body, { childList: true, subtree: true });
    storyTimer = win.setTimeout(cancelOpen, 4000);
  }

  function onModClick(event) {
    if (event.target?.closest?.('.tempo-nt-star, .tempo-nt-controls')) return;
    const slide = event.target?.closest?.('.tileGallery__sliderPanelSlide');
    if (!slide) return;
    const viewer = doc.querySelector('.artistShortcutsModal');
    if (viewer && previewArtist(event, slide, viewer)) return;
    watchForStoryOpen();
  }

  function attach(target) {
    if (mod === target) return;
    detach(true);
    mod = target;
    storage = win.localStorage;
    starred = readStarred(storage);
    hydrated = false;
    expanded = false;
    mod.dataset.tempoNtExpanded = 'false';
    if (!opening && doc.querySelector('.artistShortcutsModal') && !disposeViewer?.retarget(mod))
      watchForStoryOpen();
    mod.addEventListener('click', onModClick, true);
    win.addEventListener('storage', onStorage);
    stopPositioning = positionFollowDock(doc, mod, updateControls);

    // Stay attached (paused during our own writes) so if SoundCloud wipes & re-renders
    // .tileGallery after closing an artist story modal, we immediately re-hydrate all slides.
    if (typeof MutationObserver === 'function') {
      observer = new MutationObserver(() => {
        if (pendingTimer || !mod || !needsWork()) return;
        pendingTimer = win.setTimeout(() => {
          pendingTimer = 0;
          if (mod && needsWork()) hydrate();
        }, 0);
      });
      observer.observe(mod, { childList: true, subtree: true });
    }
    hydrate();
  }

  function detach(keepPreview = false) {
    if (pendingTimer) win.clearTimeout(pendingTimer);
    if (retryTimer) win.clearTimeout(retryTimer);
    if (!keepPreview) {
      win.clearTimeout(storyTimer);
      storyTimer = 0;
      storyObserver?.disconnect();
      storyObserver = null;
      opening?.cancel();
      opening = null;
    }
    pendingTimer = 0;
    retryTimer = 0;
    observer?.disconnect();
    observer = null;
    if (!keepPreview && disposeViewer && doc.documentElement.dataset.tempoUi === 'modern') {
      doc
        .querySelector(
          '.artistShortcutsModal .artistShortcutsModalContent__closeButton',
        )
        ?.click();
    }
    if (!keepPreview) {
      disposeViewer?.();
      disposeViewer = null;
    }
    if (!mod) return;
    mod.removeEventListener('click', onModClick, true);
    win.removeEventListener('storage', onStorage);
    stopPositioning?.();
    stopPositioning = null;
    scrollEl?.removeEventListener('scroll', onScroll);
    scrollEl?.removeEventListener('wheel', scrollPeople);
    scrollEl = null;

    const p = panel();
    for (const star of mod.querySelectorAll('.tempo-nt-star')) star.remove();
    if (p) {
      const slides = [
        ...p.querySelectorAll(':scope > .tileGallery__sliderPanelSlide'),
      ];
      for (const s of slides) {
        delete s.dataset.tempoStarred;
        delete s.dataset.tempoUnread;
        delete s.dataset.tempoStarDivider;
      }
      slides.sort(
        (a, b) =>
          (Number(a.dataset.tileIndex) || 0) -
          (Number(b.dataset.tileIndex) || 0),
      );
      for (const s of slides) p.append(s);
    }
    controls?.remove();
    controls = null;
    badgeEl = null;
    expandBtn = null;
    prevBtn = null;
    nextBtn = null;
    delete mod.dataset.tempoNtReady;
    delete mod.dataset.tempoCaughtUp;
    delete mod.dataset.tempoNtExpanded;
    hydrated = false;
    expanded = false;
    mod = null;
  }

  return { attach, detach };
}
