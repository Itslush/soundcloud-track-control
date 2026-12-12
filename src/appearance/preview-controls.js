const clock = (seconds) =>
  Math.floor(seconds / 60) +
  ':' +
  String(Math.floor(seconds % 60)).padStart(2, '0');

export function usePreviewControls(root, audio, close) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const bar = doc.querySelector('.playControls');
  if (!bar) return;
  const play = bar.querySelector('.playControls__play');
  const prev = bar.querySelector('.playControls__prev');
  const next = bar.querySelector('.playControls__next');
  const elapsed = bar.querySelector('.playbackTimeline__timePassed');
  const duration = bar.querySelector('.playbackTimeline__duration');
  const seek = bar.querySelector('.playbackTimeline__progressWrapper');
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const restore = [];
  function remember(el, ...names) {
    if (!el) return;
    for (const name of names) {
      const value = el.getAttribute(name);
      restore.push(() =>
        value == null ? el.removeAttribute(name) : el.setAttribute(name, value),
      );
    }
  }
  const visible = bar.classList.contains('m-visible');
  const playing = play?.classList.contains('playing');
  bar.classList.add('m-visible');
  bar.dataset.tempoStory = 'true';
  for (const button of [play, prev, next]) {
    remember(button, 'aria-label', 'title', 'disabled', 'aria-disabled');
    button?.removeAttribute('disabled');
    button?.removeAttribute('aria-disabled');
  }
  function label(button, text) {
    if (
      !button ||
      (button.title === text && button.getAttribute('aria-label') === text)
    )
      return;
    button.setAttribute('aria-label', text);
    button.title = text;
  }
  label(prev, 'Previous preview');
  label(next, 'Next preview');
  remember(
    seek,
    'role',
    'tabindex',
    'aria-label',
    'aria-valuemin',
    'aria-valuemax',
    'aria-valuenow',
    'aria-valuetext',
  );
  seek?.setAttribute('role', 'slider');
  seek?.setAttribute('aria-label', 'Preview position');
  seek?.setAttribute('aria-valuemin', '0');
  if (seek) seek.tabIndex = 0;
  function paint() {
    const length = Number.isFinite(audio.duration) ? audio.duration : 0;
    const now = Math.max(0, audio.currentTime || 0);
    const paused = audio.paused || audio.ended;
    play?.classList.toggle('playing', !paused);
    label(play, paused ? 'Play preview' : 'Pause preview');
    if (elapsed) elapsed.dataset.clipTime = clock(now);
    if (duration) duration.dataset.clipTime = length ? clock(length) : '–:––';
    if (!seek) return;
    seek.setAttribute('aria-valuemax', String(length));
    seek.setAttribute('aria-valuenow', String(Math.min(now, length)));
    seek.setAttribute('aria-valuetext', clock(now) + ' of ' + clock(length));
    seek.style.setProperty(
      '--clip-position',
      (length ? Math.min(now / length, 1) * 100 : 0) + '%',
    );
  }
  function toggle() {
    if (audio.paused) audio.play().catch(paint);
    else audio.pause();
    paint();
  }
  function stop(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  function move(time) {
    if (!Number.isFinite(audio.duration) || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, audio.duration));
    paint();
  }
  function scrub(event) {
    const rect = seek.getBoundingClientRect();
    move((audio.duration * (event.clientX - rect.left)) / rect.width);
  }
  const hit = (el, event) => el && event.composedPath().includes(el);
  function pointer(event) {
    if (event.button > 0 || !hit(seek, event)) return;
    if (
      event.type === 'pointermove' &&
      !seek.hasPointerCapture(event.pointerId)
    )
      return;
    stop(event);
    if (event.type === 'pointerdown') {
      seek.setPointerCapture(event.pointerId);
      seek.focus({ preventScroll: true });
    }
    scrub(event);
  }
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'mousedown'])
    win.addEventListener(type, pointer, options);
  win.addEventListener(
    'click',
    (event) => {
      if (hit(seek, event)) return pointer(event);
      const button = [play, prev, next].find((el) => hit(el, event));
      if (!button) return;
      stop(event);
      if (button === play) toggle();
      else
        root
          .querySelector(
            button === next
              ? '.story__navigation__right'
              : '.story__navigation__left',
          )
          ?.click();
    },
    options,
  );
  win.addEventListener(
    'keydown',
    (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing)
        return;
      if (event.key === 'Tab' && root.contains(event.target)) {
        event.stopPropagation();
        return;
      }
      const target = event.composedPath()[0];
      if (
        target.closest?.(
          'input, textarea, select, [contenteditable], [role="dialog"]',
        )
      )
        return;
      if (event.key === 'Escape') {
        stop(event);
        close();
      } else if (
        hit(seek, event) &&
        ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
      ) {
        stop(event);
        move(
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? audio.duration
              : audio.currentTime + (event.key === 'ArrowLeft' ? -1 : 1),
        );
      } else if (event.code === 'Space' && !target.closest?.('button,a')) {
        stop(event);
        if (!event.repeat) toggle();
      }
    },
    options,
  );
  for (const type of ['timeupdate', 'durationchange', 'play', 'pause', 'ended'])
    audio.addEventListener(type, paint, options);
  paint();
  return () => {
    controller.abort();
    for (const reset of restore) reset();
    if (!visible) bar.classList.remove('m-visible');
    play?.classList.toggle('playing', Boolean(playing));
    delete bar.dataset.tempoStory;
    if (elapsed) delete elapsed.dataset.clipTime;
    if (duration) delete duration.dataset.clipTime;
    seek?.style.removeProperty('--clip-position');
  };
}
