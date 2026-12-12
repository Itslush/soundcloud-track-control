export function observeHostMutations({ document, readControl, isAudio, apply, markDirty, scheduleRefresh }) {
  const relevantNodes =
    'a[href], audio, .image, .playControls, .playControls__elements, .playableTile, .sound, .queueItemView, .soundBadge, .trackItem, .compactTrackListItem';
  const ownedNodes =
    '#soundcloud-tempo-control, #soundcloud-tempo-artwork-indicator, .soundcloud-tempo-page-indicator, .tempo-dj-pills, #soundcloud-tempo-dj-style';
  const { Element, MutationObserver } = document.defaultView;
  function relevant(mutation) {
    if (mutation.type === 'attributes') return true;
    for (const node of [...mutation.addedNodes, ...mutation.removedNodes]) {
      if (!(node instanceof Element)) continue;
      if (node === readControl()) {
        if (!node.isConnected) return true;
        continue;
      }
      if (node.matches(ownedNodes)) {
        if (!node.isConnected && mutation.target.isConnected) {
          // A cloned cover's inert badge may have already been replaced.
          if (node.classList?.contains('soundcloud-tempo-page-indicator') &&
              mutation.target.querySelector(':scope > .soundcloud-tempo-page-indicator')) continue;
          return true;
        }
        continue;
      }
      if (node.matches(relevantNodes) || node.querySelector(relevantNodes)) return true;
    }
    return false;
  }
  new MutationObserver((mutations) => {
    if (!mutations.some(relevant)) return;
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (isAudio(node)) apply(node);
        else node.querySelectorAll('audio').forEach(apply);
      }
    }
    markDirty(mutations);
    scheduleRefresh();
  }).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['href'],
  });
}
