// Frame-rate-independent inertial animated scrolling for SoundCloud.
// Zero idle overhead: rAF runs strictly while gliding after wheel/page input,
// yields to inner scrollable containers, pinch-zoom, and forced-colors mode.

function isScrollableAncestor(node, deltaY, win) {
  const doc = win.document;
  const getStyle = win.getComputedStyle;
  let el = node;
  while (el && el !== doc.body && el !== doc.documentElement) {
    if (el.nodeType === 1) {
      const style = getStyle ? getStyle(el) : null;
      const oy = style?.overflowY;
      if (
        (oy === 'auto' || oy === 'scroll' || oy === 'overlay') &&
        el.scrollHeight > el.clientHeight + 2
      ) {
        const atTop = el.scrollTop <= 0;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
      }
      if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
    }
    el = el.parentElement || el.getRootNode?.()?.host || null;
  }
  return false;
}

function isEditableTarget(node) {
  let el = node;
  while (el && el.nodeType === 1) {
    const tag = el.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      el.isContentEditable ||
      el.getAttribute?.('role') === 'dialog'
    ) {
      return true;
    }
    el = el.parentElement || el.getRootNode?.()?.host || null;
  }
  return false;
}

export function createSmoothScroll(win = window) {
  const doc = win?.document;
  if (!win || !doc || typeof win.addEventListener !== 'function') {
    return () => {};
  }
  const forced = win.matchMedia?.('(forced-colors: active)');
  let targetY = win.scrollY || 0;
  let currentY = targetY;
  let scrollLimit = 0;
  let rafId = 0;
  let lastTime = 0;
  let active = false;
  let wheelCacheTarget = null;
  let wheelCacheAt = 0;

  const maxScroll = () =>
    Math.max(
      0,
      (doc.scrollingElement || doc.documentElement).scrollHeight - win.innerHeight,
    );

  const jumpInstant = (y) => {
    try {
      win.scrollTo({ left: win.scrollX, top: y, behavior: 'instant' });
    } catch {
      win.scrollTo(win.scrollX, y);
    }
  };

  function stop() {
    if (rafId) {
      win.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    active = false;
  }

  function step(now) {
    rafId = 0;
    const dt = lastTime
      ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      : 1 / 60;
    lastTime = now;
    if (targetY < 0) targetY = 0;
    else if (targetY > scrollLimit) targetY = scrollLimit;

    // Lush inertial glide (~280ms settle, zero per-frame layout reads across 60-240Hz)
    const alpha = 1 - Math.exp(-8.4 * dt);
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.35) {
      currentY = targetY;
      jumpInstant(Math.round(currentY));
      active = false;
      return;
    }
    currentY += diff * alpha;
    jumpInstant(currentY);
    rafId = win.requestAnimationFrame(step);
  }

  function impulse(dy) {
    scrollLimit = maxScroll();
    if (scrollLimit <= 0) return false;
    if (!active) {
      currentY = win.scrollY || 0;
      targetY = currentY;
      lastTime = 0;
    }
    targetY = Math.max(0, Math.min(scrollLimit, targetY + dy));
    if (!active) {
      active = true;
      rafId = win.requestAnimationFrame(step);
    }
    return true;
  }

  function onWheel(event) {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      forced?.matches
    ) {
      return;
    }
    let dy = event.deltaY;
    if (event.deltaMode === 1) dy *= 36;
    else if (event.deltaMode === 2) dy *= win.innerHeight * 0.85;
    if (!dy || Math.abs(event.deltaX) > Math.abs(dy)) return;
    const path = event.composedPath ? event.composedPath() : [event.target];
    const hit = path[0];
    const now = win.performance?.now?.() ?? Date.now();
    if (hit !== wheelCacheTarget || now - wheelCacheAt > 140) {
      if (isScrollableAncestor(hit, dy, win)) {
        wheelCacheTarget = null;
        return;
      }
      wheelCacheTarget = hit;
      wheelCacheAt = now;
    }

    if (impulse(dy)) {
      event.preventDefault();
    }
  }

  function onKeydown(event) {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      forced?.matches
    ) {
      return;
    }
    const path = event.composedPath ? event.composedPath() : [event.target];
    if (isEditableTarget(path[0])) {
      if (active) stop();
      return;
    }
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      const stepPx = Math.round(win.innerHeight * 0.82) * (event.key === 'PageDown' ? 1 : -1);
      if (impulse(stepPx)) event.preventDefault();
      return;
    }
    if (active) stop();
  }

  function syncFromNative() {
    if (!active) {
      currentY = win.scrollY || 0;
      targetY = currentY;
    }
  }

  function cancelOnPointer() {
    if (active) stop();
  }

  win.addEventListener('wheel', onWheel, { passive: false });
  win.addEventListener('scroll', syncFromNative, { passive: true });
  win.addEventListener('pointerdown', cancelOnPointer, { passive: true });
  win.addEventListener('keydown', onKeydown, { passive: false });
  win.addEventListener('resize', syncFromNative, { passive: true });

  return () => {
    stop();
    win.removeEventListener('wheel', onWheel);
    win.removeEventListener('scroll', syncFromNative);
    win.removeEventListener('pointerdown', cancelOnPointer);
    win.removeEventListener('keydown', onKeydown);
    win.removeEventListener('resize', syncFromNative);
  };
}
