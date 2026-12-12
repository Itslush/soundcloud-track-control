// Animate only while input is settling, keeping each scroll container independent.
export function createSmoothScroll(win = window, allowed) {
  const doc = win?.document;
  if (!win || !doc || typeof win.addEventListener !== 'function')
    return () => {};
  const forced = win.matchMedia?.('(forced-colors: active)');
  const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const enabled = allowed || (() => !reduced?.matches);
  const states = new Map();
  let rafId = 0;
  let lastTime = 0;
  let preciseUntil = 0;

  function stop() {
    if (rafId) win.cancelAnimationFrame(rafId);
    rafId = 0;
    lastTime = 0;
    states.clear();
  }

  function step(now) {
    rafId = 0;
    if (forced?.matches || !enabled()) return stop();
    const dt = lastTime
      ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      : 1 / 60;
    lastTime = now;
    const alpha = 1 - Math.exp(-16 * dt);
    for (const [element, state] of states) {
      if (element !== win && element.isConnected === false) {
        states.delete(element);
        continue;
      }
      const actual = element === win ? win.scrollY || 0 : element.scrollTop;
      // Respect anchor navigation, virtual lists and native scrollbar drags.
      if (Math.abs(actual - state.current) > 1.5) {
        states.delete(element);
        continue;
      }
      const diff = state.target - state.current;
      state.current =
        Math.abs(diff) < 0.35 ? state.target : state.current + diff * alpha;
      if (element === win) {
        try {
          win.scrollTo({
            left: win.scrollX,
            top: state.current,
            behavior: 'instant',
          });
        } catch {
          win.scrollTo(win.scrollX, state.current);
        }
      } else if (element.scrollTo)
        element.scrollTo({ top: state.current, behavior: 'instant' });
      else element.scrollTop = state.current;
      if (state.current === state.target) states.delete(element);
    }
    if (states.size) rafId = win.requestAnimationFrame(step);
    else lastTime = 0;
  }

  function pathFor(event) {
    if (event.composedPath) return event.composedPath();
    const path = [];
    let node = event.target;
    while (node) {
      path.push(node);
      node = node.parentElement || node.getRootNode?.()?.host || null;
    }
    return path;
  }

  function protectedTarget(path) {
    return path.some(
      (el) =>
        el?.nodeType === 1 &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ||
          el.isContentEditable ||
          el.matches?.(
            '[role="slider"], .waveform, .playbackTimeline__progressWrapper',
          )),
    );
  }

  function targetFor(path, dy) {
    for (const el of path) {
      if (!el || el === doc.documentElement || el === doc.scrollingElement)
        break;
      if (
        el === doc.body &&
        (!el.clientHeight || el.clientHeight > win.innerHeight)
      )
        break;
      if (el.nodeType !== 1) continue;
      const style = win.getComputedStyle(el);
      if (!['auto', 'scroll', 'overlay'].includes(style.overflowY)) continue;
      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      if (max > 0) {
        if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop < max - 1))
          return [el, max];
        if (
          style.overscrollBehaviorY === 'contain' ||
          style.overscrollBehaviorY === 'none'
        )
          return null;
      }
    }
    const root = doc.scrollingElement || doc.documentElement;
    const max = Math.max(0, root.scrollHeight - win.innerHeight);
    const current = win.scrollY || 0;
    return max > 0 && ((dy < 0 && current > 0) || (dy > 0 && current < max - 1))
      ? [win, max]
      : null;
  }

  function impulse(path, dy, page = false) {
    const found = targetFor(path, dy);
    if (!found) return false;
    const [element, max] = found;
    if (page)
      dy =
        Math.sign(dy) *
        Math.round(
          (element === win ? win.innerHeight : element.clientHeight) * 0.82,
        );
    let state = states.get(element);
    const current = element === win ? win.scrollY || 0 : element.scrollTop;
    // Reverse from the visible position, without fighting leftover momentum.
    if (!state || Math.abs(current - state.current) > 1.5 ||
        (state.target - current) * dy < 0) {
      state = { current, target: current };
      states.set(element, state);
    }
    state.target = Math.max(0, Math.min(max, state.target + dy));
    if (!rafId) rafId = win.requestAnimationFrame(step);
    return true;
  }

  function onWheel(event) {
    if (
      event.defaultPrevented ||
      event.cancelable === false ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      forced?.matches ||
      !enabled()
    )
      return;
    let dy = event.deltaY;
    if (event.deltaMode === 1) dy *= 36;
    else if (event.deltaMode === 2) dy *= win.innerHeight * 0.85;
    if (!dy || Math.abs(event.deltaX) >= Math.abs(dy)) return;
    // Precision devices already supply momentum in a stream of pixel deltas.
    // Let the browser composite those gestures without a second easing curve.
    if (event.deltaMode === 0) {
      const now = event.timeStamp || 0;
      if (Math.abs(dy) < 40 || !Number.isInteger(dy) || now < preciseUntil) {
        preciseUntil = now + 90;
        if (rafId) stop();
        return;
      }
    }
    const path = pathFor(event);
    if (
      path.some(
        (el) =>
          el?.matches?.('[data-tempo-new-tracks-hero] .tileGallery__slider') &&
          (dy < 0
            ? el.scrollLeft > 0
            : el.scrollLeft + el.clientWidth < el.scrollWidth - 1),
      )
    )
      return;
    if (!protectedTarget(path) && impulse(path, dy)) event.preventDefault();
  }

  function onKeydown(event) {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      forced?.matches ||
      !enabled()
    )
      return;
    const path = pathFor(event);
    if (protectedTarget(path)) return;
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      const dy = event.key === 'PageDown' ? 1 : -1;
      if (impulse(path, dy, true)) event.preventDefault();
    } else stop();
  }

  win.addEventListener('wheel', onWheel, { passive: false, capture: true });
  win.addEventListener('popstate', stop);
  win.addEventListener('pagehide', stop);
  win.addEventListener('pointerdown', stop, { passive: true });
  win.addEventListener('keydown', onKeydown, { passive: false });
  forced?.addEventListener?.('change', stop);
  reduced?.addEventListener?.('change', stop);
  return () => {
    stop();
    win.removeEventListener('wheel', onWheel, true);
    win.removeEventListener('popstate', stop);
    win.removeEventListener('pagehide', stop);
    win.removeEventListener('pointerdown', stop);
    win.removeEventListener('keydown', onKeydown);
    forced?.removeEventListener?.('change', stop);
    reduced?.removeEventListener?.('change', stop);
  };
}
