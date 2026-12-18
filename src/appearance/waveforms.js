import { captureSoundCloudRuntime } from '../audio/soundcloud-host-clock.mjs';

const SCENE = '.waveform__scene';

// SoundCloud normally redraws only when the window changes width. A layout
// switch can resize the same canvases without a window resize.
function waveformEvents(win) {
  if (!Array.isArray(win.webpackJsonp)) return;
  const { cache } = captureSoundCloudRuntime(win.webpackJsonp, win.crypto);
  for (const entry of Object.values(cache)) {
    const host = Object.getOwnPropertyDescriptor(entry, 'exports')?.value;
    if (!host) continue;
    const events = Object.getOwnPropertyDescriptor(host, '_events')?.value;
    if (
      Array.isArray(events?.['resize:x:debounced']) &&
      events['resize:x:debounced'].some(({ context }) =>
        context?.el?.matches?.('.waveform__scene > canvas.sceneLayer'),
      )
    )
      return events;
  }
}

function openProfile(event) {
  const avatar = event.target.closest?.(
    '.commentPopover.visible .commentPopover__avatar',
  );
  if (!avatar || event.defaultPrevented || event.button !== 0) return;
  const link = avatar
    .closest('.commentPopover')
    .querySelector('.commentPopover__username[href]');
  if (
    !link?.getAttribute('href') ||
    link.origin !== avatar.ownerDocument.location.origin
  )
    return;
  event.preventDefault();
  event.stopPropagation();
  if (event.ctrlKey || event.metaKey || event.shiftKey) {
    link.ownerDocument.defaultView.open(link.href, '_blank', 'noopener');
  } else link.click();
}

export function installWaveforms(doc) {
  const win = doc.defaultView;
  if (!win?.ResizeObserver || !doc.body) return () => {};
  let events;
  function refresh(scenes) {
    const stale = new Set();
    for (const scene of scenes) {
      const canvas = scene.querySelector('canvas.sceneLayer');
      if (!canvas || !canvas.offsetWidth || !canvas.offsetHeight) continue;
      const ratio = canvas.height / canvas.offsetHeight;
      if (!ratio || Math.abs(canvas.width - canvas.offsetWidth * ratio) > 2)
        stale.add(scene);
    }
    if (!stale.size) return;
    try {
      events ||= waveformEvents(win);
      if (!events) return;
      for (const { context } of events['resize:x:debounced'] || []) {
        const canvas = context?.el;
        if (
          !stale.has(canvas?.parentElement) ||
          !canvas.matches('canvas.sceneLayer')
        )
          continue;
        if (
          typeof context.initCanvasDimensions !== 'function' ||
          typeof context.onCanvasResize !== 'function'
        )
          continue;
        context.initCanvasDimensions();
        context.onCanvasResize();
      }
      for (const { context } of events['resize:debounced'] || []) {
        const el = context?.el;
        if (
          el?.matches?.('.commentPopover, .commentPlaceholder') &&
          stale.has(el.parentElement?.querySelector(SCENE))
        )
          context.resetCachedDimensions?.();
      }
    } catch {
      // Keep native playback and the normal window-resize path on unknown hosts.
      events = undefined;
    }
  }

  const size = new win.ResizeObserver((entries) =>
    refresh(entries.map((entry) => entry.target)),
  );
  doc.querySelectorAll(SCENE).forEach((scene) => size.observe(scene));
  const layers = new win.MutationObserver((records) => {
    for (const { target, addedNodes } of records) {
      if (addedNodes.length && target.classList?.contains('waveform__scene'))
        size.observe(target);
    }
  });
  layers.observe(doc.body, { subtree: true, childList: true });
  // The host ignores the first 50 ms of hover. A stationary pointer gets no second move.
  let hover;
  function showComment(event) {
    const target = event.target;
    if (
      event.buttons ||
      !target.classList?.contains('commentPopover__playableArea') ||
      !event.isTrusted
    )
      return;
    win.clearTimeout(hover);
    const { clientX, clientY } = event;
    hover = win.setTimeout(() => {
      if (
        doc.elementFromPoint(clientX, clientY) !== target ||
        !target.matches(':hover')
      )
        return;
      if (!target.closest('.commentPopover.visible'))
        target.dispatchEvent(
          new win.MouseEvent('mousemove', { bubbles: true, clientX, clientY }),
        );
    }, 70);
  }
  doc.addEventListener('mousemove', showComment, { passive: true });
  doc.addEventListener('click', openProfile, true);
  return () => {
    size.disconnect();
    layers.disconnect();
    win.clearTimeout(hover);
    doc.removeEventListener('mousemove', showComment);
    doc.removeEventListener('click', openProfile, true);
    refresh(doc.querySelectorAll(SCENE));
  };
}
