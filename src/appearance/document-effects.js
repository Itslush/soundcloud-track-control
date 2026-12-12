import { createSmoothScroll } from './smooth-scroll.js';

// React may replace root attributes and head resources after the frame loads.
// Observe those surfaces without subscribing to the waveform or clock.
export function watchFrameTheme(entry, refresh) {
  const doc = entry.document;
  if (!doc.defaultView?.MutationObserver || entry.themeGuard || entry.widget) return;
  const root = doc.documentElement;
  const guard = new doc.defaultView.MutationObserver(() => {
    if (entry.themeGuard !== guard || !doc.documentElement) return;
    if (
      entry.root !== doc.documentElement ||
      root.getAttribute('data-tempo-embedded') !== 'true' ||
      (entry.revampStyle && root.getAttribute('data-tempo-ui') !== 'modern') ||
      (entry.applied !== 'native' &&
        root.getAttribute('data-tempo-appearance') !== entry.applied)
    ) refresh();
    for (const style of [entry.style, entry.revampStyle])
      if (style && !style.isConnected)
        (doc.head || doc.documentElement).append(style);
  });
  guard.observe(root, {
    attributes: true,
    attributeFilter: ['data-tempo-appearance', 'data-tempo-ui', 'data-tempo-embedded'],
    childList: true,
  });
  if (doc.head) guard.observe(doc.head, { childList: true });
  guard.observe(doc, { childList: true });
  entry.themeGuard = guard;
}

export function syncScroll(entry, enabled) {
  const view = entry.document.defaultView;
  if (enabled && view && entry.wantsScroll) {
    entry.smoothScroll ||= createSmoothScroll(view, () => true);
  } else {
    entry.smoothScroll?.();
    entry.smoothScroll = undefined;
  }
}

export function forwardFrameScroll(entry, primary, share) {
  if (share && !entry.widget && !entry.forwardScroll) {
    entry.forwardScroll = () => primary.oil?.onScroll();
    entry.document.addEventListener('scroll', entry.forwardScroll, {
      capture: true,
      passive: true,
    });
  } else if (!share && entry.forwardScroll) {
    entry.document.removeEventListener('scroll', entry.forwardScroll, true);
    entry.forwardScroll = undefined;
  }
}
