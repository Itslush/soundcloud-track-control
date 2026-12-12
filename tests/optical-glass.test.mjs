import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createOpticalGlassSvg,
  supportsSvgBackdrop,
  updateOpticalGlassIntensity,
} from '../src/appearance/optical-glass.js';

function withGlobals(overrides, fn) {
  const prev = new Map();
  for (const [key, value] of Object.entries(overrides)) {
    prev.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  try {
    return fn();
  } finally {
    for (const [key, desc] of prev) {
      if (desc) Object.defineProperty(globalThis, key, desc);
      else delete globalThis[key];
    }
  }
}

function makeFakeDocument() {
  let encodes = 0;
  return {
    encodes: () => encodes,
    createElement(tag) {
      if (tag !== 'canvas') return { tag, style: {}, attrs: new Map() };
      return {
        width: 0,
        height: 0,
        getContext() {
          return {
            createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
            putImageData() {},
          };
        },
        toDataURL() {
          encodes += 1;
          return `data:image/png;base64,MAP${encodes}`;
        },
      };
    },
    createElementNS(ns, tag) {
      const attrs = new Map();
      const classes = new Set();
      return {
        namespaceURI: ns,
        tagName: tag,
        style: { cssText: '' },
        innerHTML: '',
        attrs,
        classList: { add: (name) => classes.add(name), has: (name) => classes.has(name) },
        setAttribute: (k, v) => attrs.set(k, String(v)),
      };
    },
  };
}

test('supportsSvgBackdrop gates SVG backdrop filters strictly to Chromium', () => {
  const supports = { supports: (prop, val) => prop === 'backdrop-filter' && val === 'url(#x)' };
  assert.equal(
    withGlobals(
      { CSS: supports, navigator: { userAgent: 'Mozilla/5.0 Chrome/136.0.0.0 Safari/537.36' } },
      () => supportsSvgBackdrop(),
    ),
    true,
  );
  assert.equal(
    withGlobals(
      { CSS: supports, navigator: { userAgent: 'Mozilla/5.0 Gecko/20100101 Firefox/138.0' } },
      () => supportsSvgBackdrop(),
    ),
    false,
  );
  assert.equal(
    withGlobals(
      { CSS: supports, navigator: { userAgent: 'Mozilla/5.0 Version/18.0 Safari/605.1.15' } },
      () => supportsSvgBackdrop(),
    ),
    false,
  );
  assert.equal(
    withGlobals(
      { CSS: { supports: () => false }, navigator: { userAgent: 'Chrome/136.0.0.0' } },
      () => supportsSvgBackdrop(),
    ),
    false,
  );
});

test('createOpticalGlassSvg builds Clear Crystal and RGB Prism Warp defs and caches maps', () => {
  const doc = makeFakeDocument();
  const supports = { supports: () => true };
  const ua = { userAgent: 'Mozilla/5.0 Chrome/136.0.0.0 Safari/537.36' };
  withGlobals({ CSS: supports, navigator: ua, document: doc }, () => {
    const first = createOpticalGlassSvg(doc, 'tempo');
    assert.ok(first);
    assert.equal(first.attrs.get('aria-hidden'), 'true');
    assert.equal(first.attrs.get('width'), '0');
    assert.equal(first.attrs.get('height'), '0');
    assert.equal(first.classList.has('soundcloud-tempo-optics'), true);
    for (const id of [
      'tempo-wave-bars',
      'tempo-crystal-bar',
      'tempo-crystal-panel',
      'tempo-prism-dock',
      'tempo-prism-panel',
      'tempo-dome-bar',
      'tempo-dome-panel',
    ]) {
      assert.match(first.innerHTML, new RegExp(`id="${id}"`));
    }
    assert.equal((first.innerHTML.match(/<feColorMatrix /g) || []).length, 7);
    assert.equal((first.innerHTML.match(/operator="arithmetic"/g) || []).length, 4);
    assert.equal(doc.encodes(), 4);

    // Repeated mounts reuse cached displacement maps with zero extra canvas encodes.
    const second = createOpticalGlassSvg(doc, 'tempo-shadow');
    assert.ok(second);
    assert.doesNotMatch(second.innerHTML, /tempo-wave-bars/);
    assert.match(second.innerHTML, /id="tempo-shadow-prism-panel"/);
    assert.equal(doc.encodes(), 4);
  });

  // Non-Chromium browsers cleanly skip SVG optical mount and keep CSS crystal fallback.
  withGlobals(
    { CSS: supports, navigator: { userAgent: 'Firefox/138.0' }, document: doc },
    () => {
      assert.equal(createOpticalGlassSvg(doc, 'tempo'), null);
    },
  );
});

test('updateOpticalGlassIntensity scales feDisplacementMap scale and feGaussianBlur stdDeviation cleanly', () => {
  const makeFilterChild = (baseAttr, baseVal) => {
    const attrs = new Map([[baseAttr, String(baseVal)]]);
    return {
      getAttribute: (k) => attrs.get(k) ?? null,
      setAttribute: (k, v) => attrs.set(k, String(v)),
      attrs,
    };
  };
  const disp = makeFilterChild('data-base-scale', 42);
  const blur = makeFilterChild('data-base-blur', 0.4);
  const mockSvg = {
    querySelectorAll(sel) {
      if (sel.includes('data-base-scale')) return [disp];
      if (sel.includes('data-base-blur')) return [blur];
      return [];
    },
  };
  updateOpticalGlassIntensity(mockSvg, 150);
  assert.equal(disp.attrs.get('scale'), '63.00');
  assert.equal(blur.attrs.get('stdDeviation'), '0.60');
  updateOpticalGlassIntensity(mockSvg, 0);
  assert.equal(disp.attrs.get('scale'), '0.00');
  assert.equal(blur.attrs.get('stdDeviation'), '0.00');
  updateOpticalGlassIntensity(mockSvg, 500);
  assert.equal(disp.attrs.get('scale'), '84.00');
  assert.equal(blur.attrs.get('stdDeviation'), '0.80');
});
