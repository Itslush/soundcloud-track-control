import { markPreviewArtist } from './follow-dock.js';
import { usePreviewControls } from './preview-controls.js';

const viewers = new WeakMap();
const lastPlayer = new WeakMap();

// SoundCloud plays each excerpt on a detached media element. Keep its stream,
// completion handler and read receipts, and control it through our player.
export function onPreviewPlaying({ target }, selectClip) {
  const doc = target.ownerDocument;
  const connect = viewers.get(doc);
  if (connect) connect(target, selectClip);
  else lastPlayer.set(doc, new WeakRef(target));
}

// Detached clips can bypass SoundCloud's audio graph. Reuse its running
// context for pitch processing only when the clip can legally feed Web Audio.
export function connectPreviewAudio(audio, context, routed) {
  if (routed || !audio.currentSrc || context?.state !== 'running') return;
  const url = new URL(audio.currentSrc);
  if (
    url.protocol !== 'data:' &&
    url.origin !== location.origin &&
    !audio.crossOrigin
  )
    return;
  try {
    context.createMediaElementSource(audio).connect(context.destination);
  } catch {
    // The host may already own the media source.
  }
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

const closeSelector = '.artistShortcutsModalContent__closeButton';
const badge = (doc) =>
  doc.querySelector('.playControls .playbackSoundBadge__titleLink')?.pathname;

export function capturePreviewReturn(doc) {
  const main = lastPlayer.get(doc)?.deref();
  if (!main) return {};
  return {
    main,
    track: badge(doc),
    src: main.currentSrc,
    time: main.currentTime,
    playing: !main.paused && !main.ended,
  };
}

export function mountStoryPlayer(doc, strip, previous) {
  const root = doc.querySelector('.artistShortcutsModal');
  if (!root) return;

  const shell =
    root.closest('.fullScreenOverlay') ||
    root.closest('.artistShortcutsContentContainer') ||
    root;
  shell.dataset.tempoPreviewShell = 'true';
  strip.dataset.tempoPreviewOpen = 'true';
  const { main } = previous;
  let artist,
    clip,
    audio,
    restoreControls,
    select,
    disposed = false,
    returning = false;
  function release() {
    restoreControls?.();
    restoreControls = null;
    audio?.removeEventListener('emptied', release);
    audio = null;
  }

  function sync() {
    if (!root.isConnected) return dispose();
    const button = root.querySelector(closeSelector);
    if (button && !button.dataset.tempoClose) {
      button.dataset.tempoClose = 'true';
      button.title = main
        ? 'Close preview and return to track'
        : 'Close preview';
      button.setAttribute('aria-label', button.title);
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
        markPreviewArtist(strip, current);
      }
      clip = key;
    }
  }

  function connect(media, selectClip) {
    sync();
    if (returning) return;
    if (media === main) {
      if (root.isConnected && !shell.classList.contains('m-animateOut'))
        closePreview(false);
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
    if (audio === media) return;
    if (audio && !audio.paused && !audio.ended) return;
    release();
    audio = media;
    select = selectClip;
    select(clip, audio, main);
    restoreControls = usePreviewControls(root, audio, closePreview);
    audio.addEventListener('emptied', release);
  }

  const observer = new MutationObserver(sync);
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
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    delete shell.dataset.tempoPreviewShell;
    delete strip.dataset.tempoPreviewOpen;
    markPreviewArtist(strip, null);
    artist?.removeAttribute('aria-current');
    doc.removeEventListener('click', onClick, true);
    if (viewers.get(doc) === connect) viewers.delete(doc);
    audio?.pause();
    release();
    select?.(null);
    if (
      !returning ||
      !main ||
      main.currentSrc !== previous.src ||
      badge(doc) !== previous.track
    )
      return;
    if (Math.abs(main.currentTime - previous.time) > 0.25)
      main.currentTime = previous.time;
    if (previous.playing && main.paused) main.play().catch(() => {});
    if (!previous.playing && !main.paused) main.pause();
  }
  function onClick(event) {
    if (root.contains(event.target) && event.target.closest(closeSelector)) {
      returning = !yielding;
      audio?.pause();
      // Let SoundCloud close its portal and perform its own resume first.
      doc.defaultView.setTimeout(dispose, 0);
      return;
    }
    if (root.contains(event.target) || strip.contains(event.target)) return;
    if (event.target.closest?.('.commentPopover, .commentPlaceholder')) return;
    if (
      event.target.closest?.(
        '.playButton, .sc-button-play, .playableTile__playButton, .sound__waveform, .waveform',
      )
    )
      closePreview(false);
  }
  let yielding = false;
  function closePreview(restore = true) {
    yielding = !restore;
    root.querySelector(closeSelector)?.click();
  }
  doc.addEventListener('click', onClick, true);
  viewers.set(doc, connect);
  sync();
  return dispose;
}
