// Frame-rate-independent inertial wheel smoothing for discrete mouse wheels.
// Zero idle overhead: rAF only runs while actively gliding after wheel input,
// yields to inner scrollable containers, trackpad micro-deltas, pinch-zoom, and reduced motion.

function isScrollableAncestor(node, deltaY, win) {
  const doc = win.document;
  const getStyle = win.getComputedStyle;
  let el = node;
  while (el && el !== doc.body && el !== doc.documentElement) {
    if (el.nodeType === 1) {
      const style = getStyle ? getStyle(el) : null;
      const oy = style?.overflowY;
      if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && el.scrollHeight > el.clientHeight + 2) {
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

export function createSmoothScroll(win = window) {
  const doc = win?.document;
  if (!win || !doc || typeof win.addEventListener !== 'function') {
    return () => {};
  }
  const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let targetY = win.scrollY || 0;
  let currentY = targetY;
  let rafId = 0;
  let lastTime = 0;
  let active = false;

  const maxScroll = () =>
    Math.max(
      0,
      (doc.scrollingElement || doc.documentElement).scrollHeight - win.innerHeight,
    );

  function stop() {
    if (rafId) {
      win.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    active = false;
  }

  function step(now) {
    rafId = 0;
    const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
    lastTime = now;
    const limit = maxScroll();
    if (targetY < 0) targetY = 0;
    else if (targetY > limit) targetY = limit;

    // Exponential decay (~11.5/s): buttery ~180ms settle regardless of 60/120/240Hz refresh.
    const alpha = 1 - Math.exp(-11.5 * dt);
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.45) {
      currentY = targetY;
      win.scrollTo(win.scrollX, Math.round(currentY));
      active = false;
      return;
    }
    currentY += diff * alpha;
    win.scrollTo(win.scrollX, currentY);
    rafId = win.requestAnimationFrame(step);
  }

  function onWheel(event) {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      reduced?.matches
    ) {
      return;
    }
    // Convert deltaMode (0=px, 1=lines, 2=page) into pixels.
    let dy = event.deltaY;
    if (event.deltaMode === 1) dy *= 32;
    else if (event.deltaMode === 2) dy *= win.innerHeight * 0.85;
    if (!dy || Math.abs(event.deltaX) > Math.abs(dy)) return;
    // Let native smooth precision trackpads pass through untouched (tiny sub-18px ticks).
    if (event.deltaMode === 0 && Math.abs(dy) < 18 && !active) return;
    const path = event.composedPath ? event.composedPath() : [event.target];
    if (isScrollableAncestor(path[0], dy, win)) return;

    const limit = maxScroll();
    if (limit <= 0) return;
    event.preventDefault();
    if (!active) {
      currentY = win.scrollY || 0;
      targetY = currentY;
      lastTime = 0;
    }
    // Slightly gentler per-notch impulse so rough 100px mouse steps glide instead of jumping.
    const stepScale = Math.abs(dy) >= 80 ? 0.88 : 1;
    targetY = Math.max(0, Math.min(limit, targetY + dy * stepScale));
    if (!active) {
      active = true;
      rafId = win.requestAnimationFrame(step);
    }
  }

  function syncFromNative() {
    if (!active) {
      currentY = win.scrollY || 0;
      targetY = currentY;
    }
  }

  function cancelOnUserNav() {
    if (active) stop();
  }

  win.addEventListener('wheel', onWheel, { passive: false });
  win.addEventListener('scroll', syncFromNative, { passive: true });
  win.addEventListener('pointerdown', cancelOnUserNav, { passive: true });
  win.addEventListener('keydown', cancelOnUserNav, { passive: true });
  win.addEventListener('resize', syncFromNative, { passive: true });

  return () => {
    stop();
    win.removeEventListener('wheel', onWheel);
    win.removeEventListener('scroll', syncFromNative);
    win.removeEventListener('pointerdown', cancelOnUserNav);
    win.removeEventListener('keydown', cancelOnUserNav);
    win.removeEventListener('resize', syncFromNative);
  };
}
