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
  let bar, closed, opened, animation, stroke;
  const motion = () => doc.documentElement.dataset.tempoEffectsMotion === 'on';
  function draw(from, to) {
    animation?.cancel();
    stroke?.cancel();
    const path = (d) => 'path("' + d.replace(/\s+/g, ' ') + '")';
    surface.style.clipPath = path(to);
    edge.setAttribute('d', to);
    if (!from || !motion()) return;
    const timing = { duration: 230, easing: 'cubic-bezier(.22,.72,.24,1)' };
    animation = surface.animate({ clipPath: [path(from), path(to)] }, timing);
    stroke = edge.animate({ d: [path(from), path(to)] }, timing);
  }
  function fit() {
    const next = doc.querySelector('.playControls.m-visible');
    if (!next || !panel.isConnected) {
      surface.remove();
      if (bar) size.unobserve(bar);
      bar = null;
      opened = null;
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
    const max = parseFloat(win.getComputedStyle(panel).maxWidth) || rect.width;
    const width = Math.max(0, Math.min(rect.width - 80, max));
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
    // A composited player traps backdrop sampling in Edge. Keep the glass
    // immediately behind the controls, at the same level as the closed dock.
    if (surface.nextElementSibling !== bar) {
      if (
        bar.previousElementSibling?.classList.contains('tempo-preview-surface')
      )
        bar.previousElementSibling.remove();
      bar.before(surface);
    }
    Object.assign(surface.style, {
      left: rect.left + 'px',
      top: rect.top - top + 'px',
      width: rect.width + 'px',
      height: rect.height + top + 'px',
    });
    panel.dataset.joined = 'true';
    panel.style.setProperty(
      '--preview-center',
      rect.left + rect.width / 2 + 'px',
    );
    panel.style.setProperty('--preview-width', width + 'px');
    panel.style.setProperty(
      '--preview-bottom',
      win.innerHeight - rect.top + 'px',
    );
    const left = (rect.width - width) / 2;
    const shape = (rise) =>
      outline(rect.width, rect.height, top, left, rect.width - left, rise);
    closed = shape(0);
    const nextPath = shape(top);
    if (nextPath === opened) return;
    draw(opened ? null : closed, nextPath);
    opened = nextPath;
  }
  const size = new win.ResizeObserver(fit);
  size.observe(panel);
  const mount = new win.MutationObserver(() => {
    if (
      !surface.isConnected ||
      surface.nextElementSibling !== bar ||
      !bar?.matches('.m-visible')
    )
      fit();
  });
  win.addEventListener('resize', fit);
  fit();
  return () => {
    mount.disconnect();
    size.disconnect();
    win.removeEventListener('resize', fit);
    delete panel.dataset.joined;
    if (!opened || !motion() || !surface.isConnected) return surface.remove();
    if (animation?.playState === 'running') {
      animation.reverse();
      stroke.reverse();
    } else {
      draw(opened, closed);
    }
    animation.finished.then(
      () => surface.remove(),
      () => surface.remove(),
    );
  };
}
