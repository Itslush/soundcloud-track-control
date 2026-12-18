export function observeHostMutations({
  document,
  readControl,
  isAudio,
  apply,
  markDirty,
  scheduleRefresh,
  scheduleArtwork = scheduleRefresh,
}) {
  const playerNodes = '.playControls, .playControls__elements, audio';
  const artworkNodes =
    'a[href], .image, .playableTile, .sound, .queueItemView, .soundBadge, .trackItem, .compactTrackListItem';
  const ownedNodes =
    '#soundcloud-tempo-control, #soundcloud-tempo-artwork-indicator, .soundcloud-tempo-page-indicator, .tempo-dj-pills, #soundcloud-tempo-dj-style';
  const { Element, MutationObserver } = document.defaultView;

  new MutationObserver((mutations) => {
    let needsRefresh = false;
    let needsArtwork = false;
    const control = readControl();
    if (!control?.isConnected) needsRefresh = true;

    for (const mutation of mutations) {
      if (mutation.type === 'attributes') {
        if (mutation.target?.closest?.('.playControls')) needsRefresh = true;
        else needsArtwork = true;
        continue;
      }
      if (!needsRefresh && mutation.target?.closest?.('.playControls')) {
        needsRefresh = true;
      }
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node === control) continue;
        if (node.matches(ownedNodes)) continue;
        if (isAudio(node)) {
          apply(node);
          needsRefresh = true;
          continue;
        }
        const audios = node.getElementsByTagName
          ? node.getElementsByTagName('audio')
          : node.querySelectorAll('audio');
        if (audios.length) {
          for (const audio of audios) apply(audio);
          needsRefresh = true;
        }
        if (
          !needsRefresh &&
          (node.matches(playerNodes) || node.querySelector(playerNodes))
        ) {
          needsRefresh = true;
        }
        if (
          !needsArtwork &&
          (node.matches(artworkNodes) || node.querySelector(artworkNodes))
        ) {
          needsArtwork = true;
        }
      }
      for (const node of mutation.removedNodes) {
        if (!(node instanceof Element)) continue;
        if (node === control) {
          if (!node.isConnected) needsRefresh = true;
          continue;
        }
        if (node.matches(ownedNodes)) {
          if (!node.isConnected && mutation.target.isConnected) {
            if (
              node.classList?.contains('soundcloud-tempo-page-indicator') &&
              mutation.target.querySelector(
                ':scope > .soundcloud-tempo-page-indicator',
              )
            )
              continue;
            needsArtwork = true;
          }
          continue;
        }
        if (
          !needsRefresh &&
          (node.matches(playerNodes) || node.querySelector(playerNodes))
        ) {
          needsRefresh = true;
        }
        if (
          !needsArtwork &&
          (node.matches(artworkNodes) || node.querySelector(artworkNodes))
        ) {
          needsArtwork = true;
        }
      }
    }

    if (!needsRefresh && !needsArtwork) return;
    markDirty(mutations);
    if (needsRefresh) scheduleRefresh();
    else scheduleArtwork();
  }).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['href'],
  });
}
