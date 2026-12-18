import { readTempoIncrement } from './tempo-increment.js';

// Tempo is stored to three decimal places. A fine step must still change it.
export function dialStep(increment, fine) {
  const step = fine ? increment / 5 : increment;
  return Math.max(0.001, Math.round(step * 1000) / 1000);
}

export function bindTempoDial(dial, playback, actions) {
  const adjust = (ticks, step) => {
    const next = actions.clamp(playback.rate + ticks * step);
    if (next !== playback.rate) actions.setRate(next);
  };
  let drag;
  dial.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    dial.focus({ preventScroll: true });
    dial.setPointerCapture(event.pointerId);
    const increment = readTempoIncrement();
    drag = {
      pointer: event.pointerId,
      track: playback.trackKey,
      y: event.clientY,
      increment,
      // Keep the familiar 160px per 1× at the default, with room for larger steps.
      pixels: Math.max(4, Math.min(16, 160 * increment)),
    };
  });
  dial.addEventListener('pointermove', (event) => {
    if (drag?.pointer !== event.pointerId) return;
    if (drag.track !== actions.currentTrackKey()) {
      drag = null;
      return;
    }
    const ticks = Math.trunc((drag.y - event.clientY) / drag.pixels);
    if (!ticks) return;
    drag.y -= ticks * drag.pixels;
    adjust(ticks, dialStep(drag.increment, event.shiftKey));
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    dial.addEventListener(name, (event) => {
      if (drag?.pointer === event.pointerId) drag = null;
    });
  }
  let lastWheel = 0,
    direction = 0,
    travel = 0;
  dial.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || drag) return;
      const delta = event.deltaY || (event.shiftKey && event.deltaX);
      if (!delta) return;
      event.preventDefault();
      event.stopPropagation();
      const next = -Math.sign(delta);
      const fresh = event.timeStamp - lastWheel > 150 || next !== direction;
      direction = next;
      lastWheel = event.timeStamp;
      // High-resolution touchpads send many small deltas for a single nudge.
      travel += Math.abs(delta);
      if (!fresh && !event.deltaMode && travel < 40) return;
      travel = 0;
      adjust(direction, dialStep(readTempoIncrement(), event.shiftKey));
    },
    { passive: false },
  );
  dial.addEventListener('dblclick', () => actions.setRate(1));
}

export const tempoDialStyle = `
  #rate-dial {
    display: block;
    position: relative;
    width: 32px;
    height: 32px;
    margin: auto;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    touch-action: none;
    cursor: ns-resize;
    user-select: none;
  }
  #rate-dial svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    pointer-events: none;
  }
  #rate-dial::before {
    content: '';
    position: absolute;
    inset: 5.5px;
    border-radius: inherit;
    border: 1px solid var(--tempo-capsule-border);
    background: linear-gradient(160deg, color-mix(in srgb, var(--tempo-fg) 12%, transparent), transparent),
      color-mix(in srgb, var(--tempo-surface) 85%, transparent);
    box-shadow: inset 0 1px 1px rgb(255 255 255 / 9%), 0 1px 2px rgb(0 0 0 / 16%);
  }
  #rate-dial:is(:hover, :focus-visible)::before {
    border-color: color-mix(in srgb, var(--tempo-fg) 32%, transparent);
  }
  #rate-dial .dial-track { stroke: color-mix(in srgb, var(--tempo-fg) 24%, transparent); }
  #rate-dial .dial-fill {
    stroke: var(--tempo-accent);
    stroke-dasharray: 100 120;
    stroke-dashoffset: var(--dial-unfilled, 105);
    transform-origin: center;
  }
  #rate-dial[data-unity] .dial-fill {
    stroke-dashoffset: 105;
  }
  #rate-dial[data-slower] .dial-fill { transform: scaleX(-1); }
  #rate-dial .dial-hand {
    stroke: var(--tempo-accent);
    stroke-width: 2.4;
    transform-origin: center;
    transform: rotate(var(--dial-angle, 0deg));
  }
  #rate-dial .dial-zero { stroke: var(--tempo-fg); stroke-width: 1.5; }
`;
