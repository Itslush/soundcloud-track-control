// Follow the measured player edge, including the two- and three-row layouts.
export function positionFollowDock(doc, strip, onResize) {
  const win = doc.defaultView;
  const root = doc.documentElement;
  let player,
    frame = 0;
  const adjust = () => {
    frame = 0;
    const bar = doc.querySelector('.playControls');
    if (bar !== player) {
      size.disconnect();
      visibility.disconnect();
      player = bar;
      if (bar) {
        size.observe(bar);
        visibility.observe(bar, {
          attributes: true,
          attributeFilter: ['class'],
        });
      }
      size.observe(strip);
    }
    const offset = player?.classList.contains('m-visible')
      ? Math.max(
          12,
          Math.round(win.innerHeight - player.getBoundingClientRect().top),
        )
      : 8;
    root.style.setProperty('--tempo-follow-bottom', offset + 'px');
    onResize();
  };
  function schedule() {
    if (!frame) frame = win.requestAnimationFrame(adjust);
  }
  const size = new win.ResizeObserver(schedule);
  const visibility = new win.MutationObserver(schedule);
  const layout = new win.MutationObserver(() => {
    if (!player?.isConnected) schedule();
  });
  layout.observe(doc.body, { childList: true, subtree: true });
  win.addEventListener('resize', schedule);
  win.addEventListener('transitionend', onTransition);
  function onTransition(event) {
    if (event.target === player && event.propertyName === 'bottom') schedule();
  }
  adjust();
  return () => {
    size.disconnect();
    visibility.disconnect();
    layout.disconnect();
    win.removeEventListener('resize', schedule);
    win.removeEventListener('transitionend', onTransition);
    win.cancelAnimationFrame(frame);
    root.style.removeProperty('--tempo-follow-bottom');
  };
}

function posterName(node) {
  return node?.textContent?.trim().toLowerCase();
}

export function previewArtist(event, slide, viewer) {
  const poster = posterName(
    slide.querySelector('.artistShortcutTile__username'),
  );
  const buttons = [...viewer.querySelectorAll('.artistNavigationItem__button')];
  const matches = (button) =>
    posterName(button?.querySelector('.artistNavigationItem__name')) === poster;
  const indexed = buttons[Number(slide.dataset.tileIndex)];
  const target = matches(indexed) ? indexed : buttons.find(matches);
  if (!target) return false;
  event.preventDefault();
  event.stopPropagation();
  if (!target.classList.contains('artistNavigationItem--isActive'))
    target.click();
  return true;
}

export function markPreviewArtist(strip, current) {
  const previous = strip.querySelector('[data-tempo-previewing]');
  const name = posterName(
    current?.querySelector('.artistNavigationItem__name'),
  );
  const index = current
    ? [
        ...current
          .closest('.artistShortcutsModal')
          .querySelectorAll('.artistNavigationItem__button'),
      ].indexOf(current)
    : -1;
  const indexed = strip.querySelector(`[data-tile-index="${index}"]`);
  const active =
    name &&
    (posterName(indexed?.querySelector('.artistShortcutTile__username')) ===
    name
      ? indexed
      : [...strip.querySelectorAll('.artistShortcutTile__username')]
          .find((el) => posterName(el) === name)
          ?.closest('.tileGallery__sliderPanelSlide'));
  if (previous === active) return;
  if (previous) {
    delete previous.dataset.tempoPreviewing;
    previous
      .querySelector('.artistShortcutTile__button')
      ?.removeAttribute('aria-current');
  }
  if (!active) return;
  active.dataset.tempoPreviewing = 'true';
  active
    .querySelector('.artistShortcutTile__button')
    ?.setAttribute('aria-current', 'true');
  const scroller = strip.querySelector('.tileGallery__slider');
  if (!scroller) return;
  const frame = scroller.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  if (item.left < frame.left) scroller.scrollLeft += item.left - frame.left;
  else if (item.right > frame.right)
    scroller.scrollLeft += item.right - frame.right;
}
