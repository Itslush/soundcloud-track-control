// Claim a title only while its owner is active. SoundCloud recycles controls
// and changes titles in place (Play/Pause, Like/Unlike, live slider values).
export function installTooltips(doc) {
  const view = doc.defaultView;
  if (!view?.MutationObserver || !doc.addEventListener) return;
  const tip = doc.createElement('div');
  tip.setAttribute('role', 'tooltip');
  tip.className = 'tempo-tooltip';
  tip.style.cssText = `
    position:fixed;inset:auto;z-index:2147483647;margin:0;
    pointer-events:none;box-sizing:border-box;width:max-content;
    max-width:min(270px,calc(100vw - 16px));overflow-wrap:anywhere;
    padding:5px 8px;border:1px solid #ffffff0c;border-radius:6px;
    background:#252529;color:#fafafa;box-shadow:0 3px 12px #0003;
    text-align:start;white-space:pre-line;font:500 12px/16px system-ui,sans-serif;
  `;
  let active;
  let timer;
  function hide() {
    view.clearTimeout(timer);
    tip.remove();
  }
  function release() {
    hide();
    if (!active) return;
    observer.disconnect();
    const { owner, title, named } = active;
    if (owner.getAttribute('title') === '') owner.setAttribute('title', title);
    if (named && owner.getAttribute('aria-label') === title)
      owner.removeAttribute('aria-label');
    active = null;
  }
  function place() {
    if (!active?.owner.isConnected || !doc.body) return release();
    const rect = active.owner.getBoundingClientRect();
    if (!rect.width || !rect.height) return release();
    tip.textContent = active.title.trim();
    if (!tip.isConnected) {
      if (tip.showPopover) tip.popover = 'manual';
      doc.body.append(tip);
      tip.showPopover?.();
    }
    const { width, height } = tip.getBoundingClientRect();
    const left = rect.left + (rect.width - width) / 2;
    const top =
      rect.bottom + height + 16 <= view.innerHeight
        ? rect.bottom + 8
        : rect.top - height - 8;
    tip.style.left =
      Math.round(Math.max(8, Math.min(view.innerWidth - width - 8, left))) +
      'px';
    tip.style.top = Math.round(Math.max(8, top)) + 'px';
  }
  const observer = new view.MutationObserver(() => {
    if (!active) return;
    const { owner, title, named } = active;
    const next = owner.getAttribute('title');
    if (!next?.trim()) return release();
    if (named && owner.getAttribute('aria-label') === title)
      owner.setAttribute('aria-label', next);
    active.title = next;
    suppress(owner);
    if (tip.isConnected && title !== next) place();
  });
  function suppress(owner) {
    observer.disconnect();
    owner.setAttribute('title', '');
    observer.observe(owner, { attributes: true, attributeFilter: ['title'] });
  }
  function enter(event) {
    if (event.pointerType === 'touch') return;
    const keyboard = event.type === 'focusin';
    const path = event.composedPath();
    // Moves between two controls in the same shadow tree never reach document.
    for (const node of path) {
      if (node.nodeType === 11 && !roots.has(node)) watch(node);
    }
    if (keyboard && !path[0].matches?.(':focus-visible')) return;
    const owner = path.find((el) => el.hasAttribute?.('title'));
    if (owner && owner === active?.owner) return;
    release();
    const title = owner?.getAttribute('title');
    if (!title?.trim()) return;
    const named =
      !owner.hasAttribute('aria-label') &&
      !owner.hasAttribute('aria-labelledby') &&
      !owner.textContent?.trim() &&
      owner.matches(
        'button, a, input, select, textarea, [role="button"], [role="slider"]',
      );
    active = { owner, title, named, keyboard };
    if (named) owner.setAttribute('aria-label', title);
    suppress(owner);
    timer = view.setTimeout(place, keyboard ? 80 : 320);
  }
  function leave(event) {
    if (!active || active.keyboard !== (event.type === 'focusout')) return;
    if (event.relatedTarget && active.owner.contains(event.relatedTarget))
      return;
    release();
  }
  const events = {
    pointerover: enter,
    pointerout: leave,
    focusin: enter,
    focusout: leave,
    pointerdown: hide,
    pointercancel: release,
    scroll: hide,
    keydown: (event) => {
      if (event.key === 'Escape') hide();
    },
  };
  const roots = new WeakSet();
  const controller = new view.AbortController();
  function watch(root) {
    roots.add(root);
    for (const [type, handler] of Object.entries(events))
      root.addEventListener(type, handler, {
        capture: true,
        signal: controller.signal,
      });
  }
  watch(doc);
  view.addEventListener('blur', release);
  view.addEventListener('resize', release);
  return () => {
    release();
    controller.abort();
    view.removeEventListener('blur', release);
    view.removeEventListener('resize', release);
  };
}
