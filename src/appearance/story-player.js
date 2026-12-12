import { createIconElement, LUCIDE } from '../controls/tempo-ui-icons.js';

const viewers = new WeakMap();

// SoundCloud plays each excerpt on a detached media element. Keep its stream,
// completion handler and read receipts, and control it through our player.
export function onPreviewPlaying({ target }) {
  viewers.get(target.ownerDocument)?.(target);
}

export function scrollPeople(event) {
  if (event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY) return;
  const el = event.currentTarget;
  if (el.scrollWidth <= el.clientWidth + 1) return;
  if (
    event.deltaY < 0
      ? el.scrollLeft <= 0
      : el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
  )
    return;
  event.preventDefault();
  el.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
}

const clock = (seconds) =>
  Math.floor(seconds / 60) +
  ':' +
  String(Math.floor(seconds % 60)).padStart(2, '0');

export function mountStoryPlayer(doc) {
  const root = doc.querySelector('.artistShortcutsModal');
  if (!root) return;

  const transport = doc.createElement('div');
  transport.className = 'tempo-preview';
  const elapsed = doc.createElement('span');
  const duration = doc.createElement('span');
  const seek = doc.createElement('input');
  seek.type = 'range';
  seek.min = '0';
  seek.step = '0.1';
  seek.setAttribute('aria-label', 'Preview position');
  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.append(
    createIconElement(doc, LUCIDE.Play),
    createIconElement(doc, LUCIDE.Pause),
  );
  transport.append(toggle, elapsed, seek, duration);

  let artist, clip, audio, listeners, list;
  function paint() {
    if (!audio) return;
    const length = audio.duration;
    const ready = Number.isFinite(length) && length > 0;
    const now = Math.max(0, audio.currentTime || 0);
    const paused = audio.paused || audio.ended;
    toggle.dataset.paused = String(paused);
    toggle.setAttribute(
      'aria-label',
      paused ? 'Play preview' : 'Pause preview',
    );
    seek.disabled = !ready;
    seek.max = ready ? String(length) : '1';
    seek.value = ready ? String(now) : '0';
    seek.style.setProperty(
      '--progress',
      (ready ? (now / length) * 100 : 0) + '%',
    );
    elapsed.textContent = clock(now);
    duration.textContent = ready ? clock(length) : '–:––';
    seek.setAttribute(
      'aria-valuetext',
      elapsed.textContent + ' of ' + duration.textContent,
    );
  }

  function release() {
    listeners?.abort();
    transport.remove();
    audio = null;
  }

  function sync() {
    if (!root.isConnected) return dispose();
    const people = root.querySelector('.artistNavigation__list');
    if (people !== list) {
      list?.removeEventListener('wheel', scrollPeople);
      list = people;
      list?.addEventListener('wheel', scrollPeople, { passive: false });
    }
    const current = root.querySelector('.artistNavigationItem--isActive');
    const next = root.querySelector(
      '.story__artwork:not(.m-blocked) .story__artwork__anchor',
    );
    const key = next?.href;
    if (artist !== current || clip !== key) {
      release();
      if (artist !== current) {
        artist?.removeAttribute('aria-current');
        artist = current;
        artist?.setAttribute('aria-current', 'true');
        artist?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
      clip = key;
    }
  }

  function connect(media) {
    sync();
    const pane = root.querySelector('.artistShortcutsLayout__stories');
    if (
      !root.isConnected ||
      !pane ||
      !clip ||
      media.paused ||
      media.ended ||
      media.closest('.playControls')
    )
      return;
    if (audio === media || (audio && !audio.paused && !audio.ended)) return;
    const name = artist?.querySelector('.artistNavigationItem__name');
    const title = pane
      .querySelector('.story__track__title')
      ?.textContent?.trim();
    const credit = pane
      .querySelector('.story__track__artist')
      ?.textContent?.trim();
    if (name && title)
      name.dataset.tempoPost = credit ? credit + ' · ' + title : title;
    release();
    audio = media;
    listeners = new AbortController();
    for (const type of [
      'timeupdate',
      'durationchange',
      'play',
      'pause',
      'ended',
    ]) {
      audio.addEventListener(type, paint, { signal: listeners.signal });
    }
    audio.addEventListener('emptied', release, { signal: listeners.signal });
    paint();
    pane.append(transport);
  }
  function playPause() {
    if (!audio) return;
    if (audio.paused) audio.play().catch(paint);
    else audio.pause();
  }
  toggle.addEventListener('click', playPause);
  seek.addEventListener('input', () => {
    if (audio && !seek.disabled) audio.currentTime = seek.valueAsNumber;
  });
  function keydown(event) {
    if (!audio || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.target === seek && event.key.startsWith('Arrow')) {
      event.stopPropagation();
    }
    if (
      event.code !== 'Space' ||
      event.target.closest?.('button, input, textarea, [contenteditable]')
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) playPause();
  }

  const observer = new MutationObserver((records) => {
    if (records.some((record) => !transport.contains(record.target))) sync();
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'href'],
  });
  // Watch removal of the portal without observing unrelated page mutations.
  for (let parent = root.parentElement; parent; parent = parent.parentElement) {
    observer.observe(parent, { childList: true });
  }
  function dispose() {
    observer.disconnect();
    list?.removeEventListener('wheel', scrollPeople);
    artist?.removeAttribute('aria-current');
    for (const name of root.querySelectorAll('[data-tempo-post]'))
      delete name.dataset.tempoPost;
    doc.removeEventListener('keydown', keydown, true);
    if (viewers.get(doc) === connect) viewers.delete(doc);
    release();
  }
  doc.addEventListener('keydown', keydown, true);
  viewers.set(doc, connect);
  sync();
  return dispose;
}
