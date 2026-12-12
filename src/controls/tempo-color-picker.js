import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
} from '@floating-ui/dom';

function fromHex(hex, previousHue = 0) {
  const [r, g, b] = hex.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b);
  if (!span) return { h: previousHue, s: 0, v: max / 255 };
  const sector =
    max === r
      ? (g - b) / span
      : max === g
        ? 2 + (b - r) / span
        : 4 + (r - g) / span;
  return {
    h: (sector * 60 + 360) % 360,
    s: span / max,
    v: max / 255,
  };
}

function toHex({ h, s, v }) {
  const channel = (n) => {
    const k = (n + h / 60) % 6;
    const c = v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return '#' + channel(5) + channel(3) + channel(1);
}

export function initColorPicker(root) {
  const settings = root.querySelector('#tempo-settings');
  const panel = settings.ownerDocument.createElement('div');
  panel.id = 'tempo-palette';
  panel.popover = 'auto';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'palette-title');
  panel.innerHTML = `
    <div class="palette-heading">
      <strong id="palette-title"></strong>
      <button type="button" class="palette-restore">Restore</button>
    </div>
    <div class="palette-plane">
      <input type="range" min="0" max="100" aria-label="Saturation">
      <input type="range" min="0" max="100" aria-label="Brightness">
      <span></span>
    </div>
    <input class="palette-hue" type="range" min="0" max="360" aria-label="Hue">
    <div class="palette-footer">
      <span aria-hidden="true"></span>
      <input class="palette-hex" type="text" aria-label="Hex color" maxlength="7"
        spellcheck="false" autocomplete="off" placeholder="#RRGGBB">
      <button type="button" class="palette-done">Done</button>
    </div>`;
  settings.append(panel);
  const plane = panel.querySelector('.palette-plane');
  const [sat, brightness, hue] = panel.querySelectorAll('input[type="range"]');
  const hex = panel.querySelector('.palette-hex');
  const restore = panel.querySelector('.palette-restore');
  let field, original, color, stopPositioning;
  let pending = 0;

  function preview(editing = false) {
    cancelAnimationFrame(pending);
    pending = 0;
    const value = toHex(color);
    panel.style.setProperty('--swatch', value);
    plane.style.setProperty('--hue', color.h);
    plane.style.setProperty('--x', color.s * 100 + '%');
    plane.style.setProperty('--y', (1 - color.v) * 100 + '%');
    sat.value = Math.round(color.s * 100);
    brightness.value = Math.round(color.v * 100);
    hue.value = Math.round(color.h);
    sat.setAttribute('aria-valuetext', sat.value + '%');
    brightness.setAttribute('aria-valuetext', brightness.value + '%');
    hue.setAttribute('aria-valuetext', hue.value + '°');
    if (!editing) hex.value = value.toUpperCase();
    hex.removeAttribute('aria-invalid');
    restore.disabled = value === original;
    if (field.value === value) return;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function place(event) {
    const rect = plane.getBoundingClientRect();
    color.s = Math.max(0, Math.min(1, (event.clientX - rect.x) / rect.width));
    color.v = Math.max(
      0,
      Math.min(1, (rect.bottom - event.clientY) / rect.height),
    );
    if (!pending) pending = requestAnimationFrame(() => preview());
  }

  plane.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    plane.setPointerCapture(event.pointerId);
    sat.focus({ preventScroll: true });
    place(event);
  });
  plane.addEventListener('pointermove', (event) => {
    if (plane.hasPointerCapture(event.pointerId)) place(event);
  });
  plane.addEventListener('keydown', (event) => {
    const arrows = {
      ArrowRight: [sat, 1],
      ArrowLeft: [sat, -1],
      ArrowUp: [brightness, 1],
      ArrowDown: [brightness, -1],
    };
    if (!Object.hasOwn(arrows, event.key)) return;
    event.preventDefault();
    const [axis, direction] = arrows[event.key];
    axis.valueAsNumber += direction * (event.shiftKey ? 10 : 1);
    axis.dispatchEvent(new Event('input'));
  });
  for (const [input, key, scale] of [
    [sat, 's', 100],
    [brightness, 'v', 100],
    [hue, 'h', 1],
  ]) {
    input.addEventListener('input', () => {
      color[key] = input.valueAsNumber / scale;
      preview();
    });
  }
  function parseHex(commit) {
    let digits = hex.value.trim().replace(/^#/, '');
    if (commit && /^[a-f\d]{3}$/i.test(digits))
      digits = digits.replace(/./g, '$&$&');
    if (!/^[a-f\d]{6}$/i.test(digits)) {
      if (commit) {
        hex.setAttribute('aria-invalid', 'true');
        hex.focus();
      }
      return false;
    }
    color = fromHex(digits, color.h);
    preview(!commit);
    return true;
  }
  hex.addEventListener('input', () => parseHex(false));
  hex.addEventListener('focus', () => hex.select());
  function reset() {
    color = fromHex(original);
    preview();
  }
  restore.addEventListener('click', reset);
  function finish() {
    if (pending) preview();
    if (!parseHex(true)) return;
    const trigger = field;
    panel.hidePopover();
    trigger.focus({ preventScroll: true });
  }
  panel.querySelector('.palette-done').addEventListener('click', finish);
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      const first = restore.disabled ? sat : restore;
      const last = panel.querySelector('.palette-done');
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      reset();
      finish();
    } else if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
      event.preventDefault();
      finish();
    }
  });
  panel.addEventListener('beforetoggle', (event) => {
    if (event.newState !== 'closed') return;
    stopPositioning?.();
    if (pending) preview();
    field.setAttribute('aria-expanded', 'false');
    if (field.value !== original)
      field.dispatchEvent(new Event('change', { bubbles: true }));
    field = null;
  });
  settings.addEventListener('beforetoggle', (event) => {
    if (event.newState === 'closed' && field) panel.hidePopover();
  });

  for (const input of settings.querySelectorAll('input[type="color"]')) {
    input.setAttribute('aria-haspopup', 'dialog');
    input.setAttribute('aria-controls', panel.id);
    input.setAttribute('aria-expanded', 'false');
    const open = (event) => {
      event.preventDefault();
      if (field === input) return panel.hidePopover();
      if (field) panel.hidePopover();
      field = input;
      original = input.value;
      panel.querySelector('strong').textContent =
        input.getAttribute('aria-label');
      input.setAttribute('aria-expanded', 'true');
      reset();
      panel.showPopover({ source: input });
      stopPositioning = autoUpdate(input, panel, async () => {
        const { x, y } = await computePosition(input, panel, {
          strategy: 'fixed',
          placement: 'bottom',
          middleware: [
            offset(10),
            flip(),
            shift({ boundary: settings, padding: 8 }),
          ],
        });
        if (field === input)
          Object.assign(panel.style, { left: x + 'px', top: y + 'px' });
      });
      sat.focus({ preventScroll: true });
    };
    input.addEventListener('click', open);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        if (event.repeat) event.preventDefault();
        else open(event);
      }
    });
  }
}
