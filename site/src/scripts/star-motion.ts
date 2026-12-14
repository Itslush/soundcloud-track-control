import {
  animateStarLayers,
  createStarMotion,
} from '../../../src/appearance/star-motion.js';

const field = document.querySelector('.space-accent');
const pattern = field?.querySelector('pattern');
const toggle = document.querySelector<HTMLButtonElement>('#site-star-motion');
const status = document.querySelector('#site-star-status');

if (field && pattern) {
  const forced = matchMedia('(forced-colors: active)');
  const key = 'soundcloud.tempo.siteStarMotion';
  let choice: string | null = null;
  try {
    choice = localStorage.getItem(key);
  } catch {}
  let visible = false;
  const layer = field.querySelector('svg');
  const drift = layer?.animate
    ? animateStarLayers([layer])
    : createStarMotion((x, y) => {
        pattern.setAttribute(
          'patternTransform',
          `translate(${x % 960} ${y % 840})`,
        );
      });

  function sync() {
    const enabled = choice !== 'off';
    const active = visible && !document.hidden && enabled && !forced.matches;
    field!.toggleAttribute('data-visible', active);
    toggle?.setAttribute('aria-pressed', String(enabled));
    if (toggle) toggle.textContent = `Star motion: ${enabled ? 'On' : 'Off'}`;
    drift(active ? 1.5 : 0);
    // pause() normally settles on the next compositor frame. Hold the
    // current position immediately when the listener switches motion off.
    if (!enabled && layer?.getAnimations) {
      for (const animation of layer.getAnimations()) {
        if (animation.pending && animation.playState === 'paused')
          animation.currentTime = animation.currentTime ?? 0;
      }
    }
  }

  toggle?.addEventListener('click', () => {
    choice = toggle.getAttribute('aria-pressed') === 'true' ? 'off' : 'on';
    sync();
    try {
      localStorage.setItem(key, choice);
      if (status) status.textContent = '';
    } catch {
      if (status)
        status.textContent =
          'Changed for this visit. Your browser could not save the setting.';
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    choice = event.key === null ? null : event.newValue;
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(field);
  document.addEventListener('visibilitychange', sync);
  forced.addEventListener('change', sync);
  window.addEventListener('pagehide', () => drift(0));
  window.addEventListener('pageshow', sync);
}
