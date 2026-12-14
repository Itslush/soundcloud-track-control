export function createStarMotion(paint, view = window) {
  let frame = 0;
  let previous = null;
  let speed = 0;
  let x = 0;
  let y = 0;
  let elapsed = 0;
  let period = 6 + Math.random() * 10;
  let heading = Math.random() * Math.PI * 2;
  let turn = (Math.random() - 0.5) * Math.PI * 1.6;

  function animate(time) {
    const dt = previous === null ? 0 : Math.min((time - previous) / 1000, 0.05);
    previous = time;
    elapsed += dt * speed;
    if (elapsed >= period) {
      heading = (heading + turn) % (Math.PI * 2);
      elapsed -= period;
      period = 6 + Math.random() * 10;
      turn = (Math.random() - 0.5) * Math.PI * 1.6;
    }
    const t = elapsed / period;
    const angle = heading + turn * t * t * (3 - 2 * t);
    // Whole-tile wrapping keeps long visits from exposing an edge.
    x = (x + Math.cos(angle) * (100 / 15) * speed * dt) % 19200;
    y = (y + Math.sin(angle) * (100 / 15) * speed * dt) % 16800;
    paint(x, y);
    frame = view.requestAnimationFrame(animate);
  }

  return function setSpeed(next) {
    view.cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
    speed = next;
    if (speed > 0) frame = view.requestAnimationFrame(animate);
  };
}

export function createStarLayers(stars, distant, view) {
  if (typeof stars.animate !== 'function') {
    const paintStars = (layer, x, y) => {
      const baseX = Math.floor(x / 32) * 32;
      const baseY = Math.floor(y / 32) * 32;
      const position = `${baseX + 32}px ${baseY + 32}px`;
      if (layer.style.backgroundPosition !== position)
        layer.style.backgroundPosition = position;
      layer.style.transform = `translate3d(${x - baseX}px, ${y - baseY}px, 0)`;
    };
    return createStarMotion((x, y) => {
      paintStars(stars, x, y);
      paintStars(distant, x * 0.4, y * 0.4);
    }, view);
  }

  return animateStarLayers([stars, distant]);
}

export function animateStarLayers(layers) {
  // The field has a 32px gutter. A closed path inside it can run entirely
  // on the compositor, without moving or repainting the SVG background tiles.
  const paths = layers.map((_, layer) =>
    Array.from({ length: 65 }, (_, i) => {
      const t = (i * Math.PI) / 32;
      const depth = layer ? 0.4 : 1;
      const x = 28 * depth * Math.sin(t);
      const y = 14 * depth * Math.sin(2 * t);
      return { transform: `translate3d(${x}px,${y}px,0)` };
    }),
  );
  let animations,
    speed = 0;
  return (next) => {
    if (speed === next) return;
    if (!animations && !next) return;
    if (!animations)
      animations = layers.map((node, i) =>
        node.animate(paths[i], { duration: 25600, iterations: Infinity }),
      );
    for (const animation of animations) {
      if (!next) animation.pause();
      else {
        animation.updatePlaybackRate(next);
        if (!speed) animation.play();
      }
    }
    speed = next;
  };
}
