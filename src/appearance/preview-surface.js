// A single path clips both the glass and the inside stroke. The player and
// SoundCloud's portal keep their own controls, hit testing and focus order.
function outline(w, h, top, left, right, rise) {
  const corner = Math.min(20, h / 2);
  const bend = Math.min(20, left - corner, rise / 2);
  const y = top - rise;
  const bottom = top + h;
  return `M ${corner} ${top}
    H ${left - bend} Q ${left} ${top} ${left} ${top - bend}
    V ${y + bend} Q ${left} ${y} ${left + bend} ${y}
    H ${right - bend} Q ${right} ${y} ${right} ${y + bend}
    V ${top - bend} Q ${right} ${top} ${right + bend} ${top}
    H ${w - corner} Q ${w} ${top} ${w} ${top + corner}
    V ${bottom - corner} Q ${w} ${bottom} ${w - corner} ${bottom}
    H ${corner} Q 0 ${bottom} 0 ${bottom - corner}
    V ${top + corner} Q 0 ${top} ${corner} ${top} Z`;
}

export function previewSurface(panel) {
  const doc = panel.ownerDocument;
  const win = doc.defaultView;
  const surface = doc.createElement('div');
  surface.className = 'tempo-preview-surface';
  surface.setAttribute('aria-hidden', 'true');
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const edge = doc.createElementNS(svg.namespaceURI, 'path');
  svg.append(edge);
  surface.append(svg);
  let bar, closed, opened, animation;
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  function draw(from, to) {
    animation?.cancel();
    edge.getAnimations().forEach((a) => a.cancel());
    const path = (d) => 'path("' + d.replace(/\s+/g, ' ') + '")';
    surface.style.clipPath = path(to);
    edge.setAttribute('d', to);
    if (!from || reduced.matches) return;
    const timing = { duration: 230, easing: 'cubic-bezier(.22,.72,.24,1)' };
    animation = surface.animate({ clipPath: [path(from), path(to)] }, timing);
    edge.animate({ d: [path(from), path(to)] }, timing);
  }
  function fit() {
    const next = doc.querySelector('.playControls.m-visible');
    if (!next || !panel.isConnected) {
      surface.remove();
      if (bar) size.unobserve(bar);
      bar = null;
      mount.disconnect();
      mount.observe(doc.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class'],
      });
      delete panel.dataset.joined;
      return;
    }
    const rect = next.getBoundingClientRect();
    const top = panel.offsetHeight;
    if (!rect.height || !top) return;
    if (bar !== next) {
      if (bar) size.unobserve(bar);
      bar = next;
      size.observe(bar);
      mount.disconnect();
      mount.observe(bar, {
        childList: true,
        attributes: true,
        attributeFilter: ['class'],
      });
      for (
        let parent = bar.parentElement;
        parent;
        parent = parent.parentElement
      )
        mount.observe(parent, { childList: true });
    }
    if (surface.parentNode !== bar) {
      bar.querySelector('.tempo-preview-surface')?.remove();
      bar.prepend(surface);
    }
    panel.dataset.joined = 'true';
    panel.style.setProperty(
      '--preview-center',
      rect.left + rect.width / 2 + 'px',
    );
    panel.style.setProperty(
      '--preview-width',
      Math.max(0, rect.width - 80) + 'px',
    );
    panel.style.setProperty(
      '--preview-bottom',
      win.innerHeight - rect.top + 'px',
    );
    const left = (rect.width - panel.getBoundingClientRect().width) / 2;
    const shape = (rise) =>
      outline(rect.width, rect.height, top, left, rect.width - left, rise);
    closed = shape(0);
    const nextPath = shape(top);
    if (nextPath === opened) return;
    surface.style.top = -top + 'px';
    draw(opened ? null : closed, nextPath);
    opened = nextPath;
  }
  const size = new win.ResizeObserver(fit);
  size.observe(panel);
  const mount = new win.MutationObserver(() => {
    if (!surface.isConnected || !bar?.matches('.m-visible')) fit();
  });
  win.addEventListener('resize', fit);
  fit();
  return () => {
    mount.disconnect();
    size.disconnect();
    win.removeEventListener('resize', fit);
    delete panel.dataset.joined;
    if (!opened || reduced.matches || !surface.isConnected)
      return surface.remove();
    draw(opened, closed);
    animation.finished.then(
      () => surface.remove(),
      () => surface.remove(),
    );
  };
}
