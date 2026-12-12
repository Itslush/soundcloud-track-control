import { markPreviewArtist } from './follow-dock.js';
import { createIconElement, LUCIDE } from '../controls/tempo-ui-icons.js';

const viewers = new WeakMap();
const lastPlayer = new WeakMap();

// SoundCloud plays each excerpt on a detached media element. Keep its stream,
// completion handler and read receipts, and control it through our player.
export function onPreviewPlaying({ target }) {
  const doc = target.ownerDocument;
  const connect = viewers.get(doc);
  if (connect) connect(target);
  else lastPlayer.set(doc, new WeakRef(target));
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

export function mountStoryPlayer(doc, strip) {
  const root = doc.querySelector('.artistShortcutsModal');
  if (!root) return;

  const shell =
    root.closest('.fullScreenOverlay') ||
    root.closest('.artistShortcutsContentContainer') ||
    root;
  shell.dataset.tempoPreviewShell = 'true';
  strip.dataset.tempoPreviewOpen = 'true';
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

  const main = lastPlayer.get(doc)?.deref();
  let artist, clip, audio, listeners;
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
        markPreviewArtist(strip, current);
      }
      clip = key;
    }
  }

  function connect(media) {
    sync();
    if (media === main) {
      if (root.isConnected && !shell.classList.contains('m-animateOut'))
        closePreview();
      return;
    }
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
    if (audio) return;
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
    if (event.key === 'Tab' && root.contains(event.target)) {
      // The dock is no longer a dialog. Let Tab move into the rest of Home.
      event.stopPropagation();
      return;
    }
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
    delete shell.dataset.tempoPreviewShell;
    delete strip.dataset.tempoPreviewOpen;
    markPreviewArtist(strip, null);
    doc.removeEventListener('click', yieldToPlayer, true);
    artist?.removeAttribute('aria-current');
    doc.removeEventListener('keydown', keydown, true);
    if (viewers.get(doc) === connect) viewers.delete(doc);
    release();
  }
  function yieldToPlayer(event) {
    if (root.contains(event.target) || strip.contains(event.target)) return;
    if (event.target.closest?.('.commentPopover, .commentPlaceholder')) return;
    if (
      !event.target.closest?.(
        '.playControls__play, .playControls__next, .playControls__prev, .playButton, .playableTile__playButton, .sound__waveform, .waveform, .playbackTimeline__progressWrapper',
      )
    )
      return;
    closePreview();
    // Closing a story can already resume the track before its play toggle runs.
    if (event.target.closest('.playControls__play') && main && !main.paused) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
  function closePreview() {
    audio?.pause();
    root.querySelector('.artistShortcutsModalContent__closeButton')?.click();
  }
  doc.addEventListener('click', yieldToPlayer, true);
  doc.addEventListener('keydown', keydown, true);
  viewers.set(doc, connect);
  sync();
  return dispose;
}
