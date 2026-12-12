const assert = require('node:assert/strict');
const vm = require('node:vm');
const { test } = require('node:test');

const source = require('./module-fixture.cjs')([
  'appearance/tempo-appearance.js',
]);
const key = 'soundcloud.tempo.appearance';
const attribute = 'data-tempo-appearance';

function fixture({
  saved,
  blockedRead,
  blockedWrite,
  blockedAccess,
  rootReady = true,
  bodyReady = true,
} = {}) {
  const values = new Map(saved === undefined ? [] : [[key, saved]]);
  const changes = [];
  const errors = [];
  const notifications = [];
  const writes = [];
  const styles = [];
  const fields = [];
  const body = {
    prepend: (element) => fields.push(element),
    append: (element) => fields.push(element),
  };
  const frames = new Map();
  let frameId = 0,
    time = 0;
  const windowListeners = new Map();
  const documentListeners = new Map();
  const attributes = new Map();
  const storage = {
    getItem(name) {
      if (blockedRead) throw new Error('Storage unavailable');
      return values.get(name) ?? null;
    },
    setItem(name, value) {
      if (blockedWrite) throw new Error('Storage full');
      writes.push([name, value]);
      values.set(name, value);
    },
  };
  const root = {
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
    style: {
      props: new Map(),
      setProperty(k, v) {
        this.props.set(k, String(v));
      },
      removeProperty(k) {
        this.props.delete(k);
      },
    },
    append(element) {
      styles.push(element);
    },
  };
  const document = {
    documentElement: rootReady ? root : null,
    head: rootReady ? root : null,
    body: rootReady && bodyReady ? body : null,
    getElementById: () => null,
    createElement(name) {
      assert.ok(['style', 'div', 'canvas', 'svg'].includes(name));
      return {
        textContent: '',
        style: { setProperty() {} },
        children: [],
        getContext: () => null,
        setAttribute() {},
        append(child) {
          this.children.push(child);
        },
        remove() {
          const list = name === 'style' ? styles : fields;
          const index = list.indexOf(this);
          if (index >= 0) list.splice(index, 1);
        },
      };
    },
    addEventListener: (name, handler) => documentListeners.set(name, handler),
    removeEventListener: (name) => documentListeners.delete(name),
  };
  const window = {
    requestAnimationFrame: (fn) => {
      frames.set(++frameId, fn);
      return frameId;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
    location: { origin: 'https://soundcloud.com', protocol: 'https:' },
    document,
    localStorage: storage,
    addEventListener: (name, handler) => windowListeners.set(name, handler),
    removeEventListener: (name) => windowListeners.delete(name),
  };
  document.defaultView = window;
  if (blockedAccess)
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage access denied');
      },
    });
  const create = vm.runInNewContext(`${source}\ncreateTempoAppearance;`, {
    window,
    document,
  });
  const appearance = create({
    onChange(mode) {
      changes.push(mode);
      notifications.push('change');
    },
    onError(error) {
      errors.push(error);
      notifications.push('error');
    },
  });
  return {
    create,
    appearance,
    changes,
    errors,
    notifications,
    attributes,
    styles,
    fields,
    frames,
    step() {
      time += 1000 / 60;
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn(time));
    },
    position(layer = 0) {
      const style = fields[0].children[layer].style;
      const offset = style.transform
        .match(/translate3d\(([^,]+),([^,]+)/)
        .slice(1)
        .map(parseFloat);
      return style.backgroundPosition
        .split(' ')
        .map((value, i) => parseFloat(value) - 32 + offset[i]);
    },
    values,
    writes,
    windowListeners,
    documentListeners,
    document,
    window,
    root,
    storage,
    sync(event) {
      windowListeners.get('storage')?.({ storageArea: storage, ...event });
    },
    ready() {
      document.documentElement = root;
      document.head = root;
      document.body = body;
      documentListeners.get('DOMContentLoaded')?.();
    },
  };
}

test('native is the default and introduces no host styles or attributes', () => {
  const f = fixture();
  assert.equal(f.appearance.mode(), 'native');
  assert.equal(f.styles.length, 0);
  assert.equal(f.attributes.size, 0);
  assert.equal(f.writes.length, 0);
  assert.deepEqual(f.changes, []);
  assert.equal(f.appearance.setMode('native'), false);
  f.appearance.dispose();
  assert.equal(f.windowListeners.size, 0);
});

test('Light appearance restores from existing storage and returns to native', () => {
  const f = fixture({ saved: 'light' });
  assert.equal(f.appearance.mode(), 'light');
  assert.equal(f.attributes.get(attribute), 'light');
  assert.equal(f.styles.length, 1);
  assert.equal(f.writes.length, 0);
  assert.equal(f.appearance.setMode('native'), true);
  assert.equal(f.attributes.size, 0);
  assert.equal(f.values.get(key), 'native');
  f.appearance.dispose();
});

test('mode changes reuse one stylesheet and persist only actual user changes', () => {
  const f = fixture();
  assert.equal(f.appearance.setMode('charcoal'), true);
  const style = f.styles[0];
  assert.equal(f.attributes.get(attribute), 'charcoal');
  assert.equal(f.appearance.setMode('oled'), true);
  assert.equal(f.styles.length, 1);
  assert.equal(f.styles[0], style);
  assert.equal(f.attributes.get(attribute), 'oled');
  assert.equal(f.appearance.setMode('oled'), false);
  assert.deepEqual(f.changes, ['charcoal', 'oled']);
  assert.deepEqual(f.writes, [
    [key, 'charcoal'],
    [key, 'oled'],
  ]);
  f.appearance.setMode('native');
  assert.equal(f.styles.length, 0);
  assert.equal(f.attributes.has(attribute), false);
  assert.equal(f.values.get(key), 'native');
  f.appearance.dispose();
});

test('saved modes apply without writing or announcing initialization', () => {
  for (const saved of ['native', 'charcoal', 'oled']) {
    const f = fixture({ saved });
    assert.equal(f.appearance.mode(), saved);
    assert.equal(f.styles.length, saved === 'native' ? 0 : 1);
    assert.deepEqual(f.changes, []);
    assert.deepEqual(f.writes, []);
    f.appearance.dispose();
  }
});

test('unknown saved values fall back to native without overwriting storage', () => {
  for (const saved of ['', 'dark', 'CHARCOAL', '<style>']) {
    const f = fixture({ saved });
    assert.equal(f.appearance.mode(), 'native');
    assert.equal(f.styles.length, 0);
    assert.equal(f.values.get(key), saved);
    f.appearance.dispose();
  }
});

test('inaccessible or full storage does not block a session-only theme', () => {
  for (const options of [
    { blockedRead: true },
    { blockedWrite: true },
    { blockedAccess: true },
  ]) {
    const f = fixture(options);
    f.appearance.setMode('oled');
    assert.equal(f.appearance.mode(), 'oled');
    assert.equal(f.attributes.get(attribute), 'oled');
    f.appearance.dispose();
    assert.equal(f.attributes.has(attribute), false);
  }
});

test('storage events synchronize local preference without echoing writes', () => {
  const f = fixture();
  f.sync({ key, newValue: 'charcoal' });
  f.sync({ key, newValue: 'oled' });
  assert.equal(f.appearance.mode(), 'oled');
  assert.deepEqual(f.changes, ['charcoal', 'oled']);
  assert.deepEqual(f.writes, []);
  f.sync({ key: 'unrelated', newValue: 'native' });
  f.sync({ key, newValue: 'native', storageArea: {} });
  assert.equal(f.appearance.mode(), 'oled');
  f.sync({ key: null, newValue: null });
  assert.equal(f.appearance.mode(), 'native');
  assert.equal(f.styles.length, 0);
  f.appearance.dispose();
});

test('removed and invalid synced preferences restore the native surface', () => {
  for (const newValue of [null, 'unknown']) {
    const f = fixture({ saved: 'charcoal' });
    f.sync({ key, newValue });
    assert.equal(f.appearance.mode(), 'native');
    assert.equal(f.styles.length, 0);
    assert.equal(f.attributes.has(attribute), false);
    f.appearance.dispose();
  }
});

test('document-start initialization waits once without polling', () => {
  const f = fixture({ saved: 'charcoal', rootReady: false });
  assert.equal(f.styles.length, 0);
  f.appearance.setMode('oled');
  f.ready();
  assert.equal(f.styles.length, 1);
  assert.equal(f.attributes.get(attribute), 'oled');
  f.appearance.dispose();
  assert.equal(f.documentListeners.size, 0);
});

test('disposal before the root exists cancels pending initialization', () => {
  const f = fixture({ saved: 'oled', rootReady: false });
  f.appearance.dispose();
  f.ready();
  assert.equal(f.styles.length, 0);
  assert.equal(f.attributes.size, 0);
  assert.equal(f.windowListeners.size, 0);
  assert.equal(f.appearance.setMode('charcoal'), false);
});

test('native restoration preserves preexisting attributes and foreign changes', () => {
  const f = fixture();
  f.attributes.set(attribute, 'external');
  f.appearance.setMode('charcoal');
  f.appearance.setMode('native');
  assert.equal(f.attributes.get(attribute), 'external');
  f.appearance.setMode('oled');
  f.attributes.set(attribute, 'another-owner');
  f.appearance.dispose();
  assert.equal(f.attributes.get(attribute), 'another-owner');
  assert.equal(f.styles.length, 0);
  f.appearance.dispose();
  assert.equal(f.attributes.get(attribute), 'another-owner');
});

test('invalid options and modes fail without changing host state', () => {
  const f = fixture();
  assert.throws(() => f.create({ onChange: true }), /Invalid appearance/);
  assert.throws(() => f.create({ onError: true }), /Invalid appearance/);
  for (const mode of [undefined, null, {}, 'dark', 'OLED'])
    assert.throws(() => f.appearance.setMode(mode), /Invalid appearance mode/);
  assert.equal(f.attributes.size, 0);
  assert.equal(f.styles.length, 0);
  f.appearance.dispose();
});

test('unsaved changes report persistence failure after applying and notifying', () => {
  for (const options of [{ blockedWrite: true }, { blockedAccess: true }]) {
    const f = fixture(options);
    f.appearance.setMode('charcoal');
    assert.equal(f.appearance.mode(), 'charcoal');
    assert.equal(f.attributes.get(attribute), 'charcoal');
    assert.equal(f.errors.length, 1);
    assert.deepEqual(f.notifications, ['change', 'error']);
    f.appearance.setMode('native');
    assert.equal(f.appearance.mode(), 'native');
    assert.equal(f.attributes.size, 0);
    assert.equal(f.styles.length, 0);
    assert.equal(f.errors.length, 2);
    f.appearance.dispose();
  }
});

test('DOM application failure rolls back before preference or callback changes', () => {
  const f = fixture();
  f.root.setAttribute = () => {
    throw new Error('DOM unavailable');
  };
  assert.throws(() => f.appearance.setMode('oled'), /DOM unavailable/);
  assert.equal(f.appearance.mode(), 'native');
  assert.equal(f.styles.length, 0);
  assert.equal(f.attributes.size, 0);
  assert.equal(f.writes.length, 0);
  assert.equal(f.changes.length, 0);
  f.appearance.dispose();
});

test('the scoped stylesheet covers observed interactive theme tokens without altering light roles', () => {
  const f = fixture({ saved: 'oled' });
  const css = f.styles[0].textContent;
  for (const name of ['primary', 'secondary', 'tertiary'])
    for (const state of [
      '',
      'disabled-',
      'selected-',
      'selected-active-',
      'loading-',
      'active-',
    ])
      for (const property of ['background', 'font'])
        assert.ok(css.includes(`--button-${name}-${state}${property}-color:`));
  for (const name of ['standard', 'primary', 'secondary'])
    for (const state of ['', 'hover-', 'active-', 'disabled-'])
      assert.ok(css.includes(`--link-${name}-${state}color:`));
  for (const name of [
    'default',
    'placeholder',
    'focused',
    'invalid',
    'disabled',
  ])
    for (const property of ['background', 'font'])
      assert.ok(css.includes(`--input-${name}-${property}-color:`));
  assert.doesNotMatch(
    css,
    /--(?:white|background-light|font-light|input-invalid-border)-color\s*:/,
  );
  assert.match(css, /html\[data-tempo-appearance\]\s*\{/);
  f.appearance.dispose();
});

test('stars drift without changing host geometry, pause when hidden and respect reduced motion', () => {
  const f = fixture({ saved: 'charcoal' });
  const css = f.styles[0].textContent;
  assert.match(css, /@media \(forced-colors: none\)/);
  assert.match(css, /--tempo-page-accent: #ff5500/);
  assert.match(css, /--tempo-page-ground: #000/);
  assert.doesNotMatch(
    css,
    /(?<![\w-])(?:filter|transition|width|height|padding|margin|font-family)\s*:/,
  );
  assert.doesNotMatch(css, /(?:^|[\s,])\*\s*[{,:]/);
  const svg = decodeURIComponent(css.match(/data:image\/svg\+xml,([^\"]+)/)[1]);
  assert.equal((svg.match(/<use /g) || []).length, 22);
  for (const shape of ['#ray', '#diamond', '#pair'])
    assert.ok(svg.includes(`href="${shape}"`));
  assert.doesNotMatch(svg, /filter|blur|animate|script|image|foreignObject/);
  assert.equal((css.match(/url\(/g) || []).length, 4);
  assert.match(css, /--tempo-page-accent: #b23c00/);
  assert.match(css, /color-scheme: light/);
  assert.ok(css.length < 23000);
  assert.doesNotMatch(css, /tempo-star-drift/);
  assert.equal(f.appearance.speed(), 1.5);
  f.step();
  f.step();
  assert.ok(Math.abs(Math.hypot(...f.position()) - 10 / 60) < 1e-8);
  assert.ok(Math.abs(Math.hypot(...f.position(1)) - (10 / 60) * 0.4) < 1e-8);
  assert.equal(f.fields[0].children.length, 2);
  f.document.hidden = true;
  f.documentListeners.get('visibilitychange')();
  assert.equal(f.frames.size, 0);
  f.document.hidden = false;
  f.documentListeners.get('visibilitychange')();
  assert.equal(f.styles[0].textContent, css);
  f.appearance.dispose();
  assert.equal(f.frames.size, 0);
  assert.equal(f.fields.length, 0);
});

test('stars wait for the body and cancel deferred mounting on disposal', () => {
  const f = fixture({ saved: 'oled', bodyReady: false });
  assert.equal(f.fields.length, 0);
  f.ready();
  assert.equal(f.fields.length, 1);
  assert.equal(f.frames.size, 1);
  f.appearance.dispose();
  assert.equal(f.fields.length, 0);
  const cancelled = fixture({ saved: 'charcoal', bodyReady: false });
  cancelled.appearance.dispose();
  cancelled.ready();
  assert.equal(cancelled.fields.length, 0);
  assert.equal(cancelled.frames.size, 0);
});

test('star motion crosses texture rebases continuously without growing the layer', () => {
  const f = fixture({ saved: 'oled' });
  f.step();
  let previous = f.position(),
    rebases = 0,
    background;
  for (let frame = 0; frame < 3600; frame++) {
    f.step();
    const next = f.position();
    assert.ok(
      Math.hypot(...next.map((value, i) => value - previous[i])) <=
        10 / 60 + 1e-6,
    );
    const style = f.fields[0].children[0].style;
    if (background !== style.backgroundPosition) rebases++;
    background = style.backgroundPosition;
    previous = next;
  }
  assert.ok(rebases > 1 && rebases < 100, String(rebases));
  assert.equal(f.fields.length, 1);
  f.appearance.dispose();
});

test('explicit star motion persists, synchronizes and restores the system default', () => {
  const f = fixture({ saved: 'oled' });
  const initial = f.styles[0].textContent;
  assert.equal(f.appearance.motion(), 'on');
  f.appearance.setMotion('on');
  assert.equal(f.values.get('soundcloud.tempo.starMotion'), 'on');
  assert.equal(f.frames.size, 1);
  f.sync({ key: 'soundcloud.tempo.starMotion', newValue: 'off' });
  assert.equal(f.appearance.motion(), 'off');
  assert.equal(f.frames.size, 0);
  f.appearance.setMode('native');
  assert.equal(f.styles.length, 0);
  f.appearance.setMode('oled');
  assert.equal(f.frames.size, 0);
  f.appearance.setMotion('system');
  assert.equal(f.styles[0].textContent, initial);
  assert.throws(() => f.appearance.setMotion('fast'), /Invalid star motion/);
  f.appearance.setSpeed(4);
  assert.equal(f.appearance.speed(), 4);
  assert.equal(f.values.get('soundcloud.tempo.starSpeed'), '4');
  f.step();
  const before = f.position();
  f.step();
  assert.ok(
    Math.abs(
      Math.hypot(...f.position().map((value, i) => value - before[i])) -
        ((100 / 15) * 4) / 60,
    ) < 1e-8,
  );
  f.sync({ key: 'soundcloud.tempo.starSpeed', newValue: '0.5' });
  assert.equal(f.appearance.speed(), 0.5);
  f.sync({ key: 'soundcloud.tempo.starSpeed', newValue: null });
  assert.equal(f.appearance.speed(), 1.5);
  for (const value of [0, 5, NaN, Infinity])
    assert.throws(() => f.appearance.setSpeed(value), /Star speed/);
  f.appearance.dispose();
});

test('foreground, muted labels and orange retain readable charcoal contrast', () => {
  const luminance = (hex) => {
    const values = hex.match(/\w\w/g).map((pair) => parseInt(pair, 16) / 255);
    const channels = values.map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
    return channels.reduce(
      (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index],
      0,
    );
  };
  for (const foreground of ['f4f4f4', 'b2b2b2', 'ff5500'])
    for (const background of ['111111', '202020', '000000', '0b0b0b'])
      assert.ok(
        (luminance(foreground) + 0.05) / (luminance(background) + 0.05) >= 4.5,
      );
});

test('explicit document attachments inherit current and future modes', () => {
  const f = fixture({ saved: 'charcoal' });
  const first = fixture();
  const second = fixture();
  const releaseFirst = f.appearance.attachDocument(first.document);
  const releaseSecond = f.appearance.attachDocument(second.document);
  for (const item of [f, first, second]) {
    assert.equal(item.attributes.get(attribute), 'charcoal');
    assert.equal(item.styles.length, 1);
    assert.equal(item.styles[0].textContent, f.styles[0].textContent);
  }
  f.appearance.setMode('oled');
  for (const item of [f, first, second])
    assert.equal(item.attributes.get(attribute), 'oled');
  f.sync({ key, newValue: 'native' });
  for (const item of [f, first, second]) {
    assert.equal(item.attributes.has(attribute), false);
    assert.equal(item.styles.length, 0);
  }
  f.appearance.setMode('charcoal');
  releaseFirst();
  releaseFirst();
  assert.equal(first.attributes.has(attribute), false);
  assert.equal(first.styles.length, 0);
  assert.equal(second.attributes.get(attribute), 'charcoal');
  releaseSecond();
  for (const item of [f, first, second]) item.appearance.dispose();
});

test('native attachment stays untouched until a non-native mode is selected', () => {
  const f = fixture();
  const child = fixture();
  const release = f.appearance.attachDocument(child.document);
  assert.equal(child.styles.length, 0);
  assert.equal(child.attributes.size, 0);
  f.appearance.setMode('oled');
  assert.equal(child.attributes.get(attribute), 'oled');
  release();
  assert.equal(child.attributes.size, 0);
  f.appearance.setMode('charcoal');
  assert.equal(child.styles.length, 0);
  f.appearance.dispose();
  child.appearance.dispose();
});

test('document cleanup preserves previous attributes and foreign ownership', () => {
  const f = fixture({ saved: 'oled' });
  const child = fixture();
  child.attributes.set(attribute, 'existing');
  let release = f.appearance.attachDocument(child.document);
  release();
  assert.equal(child.attributes.get(attribute), 'existing');
  release = f.appearance.attachDocument(child.document);
  child.attributes.set(attribute, 'foreign');
  release();
  assert.equal(child.attributes.get(attribute), 'foreign');
  assert.equal(child.styles.length, 0);
  f.appearance.dispose();
  child.appearance.dispose();
});

test('navigation retires the old document without touching its replacement', () => {
  const f = fixture({ saved: 'charcoal' });
  const previous = fixture();
  const replacement = fixture();
  const releasePrevious = f.appearance.attachDocument(previous.document);
  previous.window.document = replacement.document;
  replacement.document.defaultView = previous.window;
  const releaseReplacement = f.appearance.attachDocument(replacement.document);
  f.appearance.setMode('oled');
  assert.equal(previous.attributes.size, 0);
  assert.equal(previous.styles.length, 0);
  assert.equal(replacement.attributes.get(attribute), 'oled');
  releasePrevious();
  assert.equal(replacement.attributes.get(attribute), 'oled');
  releaseReplacement();
  for (const item of [f, previous, replacement]) item.appearance.dispose();
});

test('cross-origin, inaccessible and stale documents are rejected', () => {
  const f = fixture({ saved: 'charcoal' });
  const child = fixture();
  child.window.location.origin = 'https://example.com';
  assert.throws(
    () => f.appearance.attachDocument(child.document),
    /Invalid appearance document/,
  );
  assert.equal(child.styles.length, 0);
  child.window.location.origin = f.window.location.origin;
  child.window.document = {};
  assert.throws(
    () => f.appearance.attachDocument(child.document),
    /Invalid appearance document/,
  );
  const inaccessible = {};
  Object.defineProperty(inaccessible, 'defaultView', {
    get() {
      throw new Error('Permission denied');
    },
  });
  for (const doc of [null, {}, inaccessible, f.document])
    assert.throws(
      () => f.appearance.attachDocument(doc),
      /Invalid appearance document/,
    );
  f.appearance.dispose();
  child.appearance.dispose();
});

test('the attachment limit is bounded and cleanup frees admission', () => {
  const f = fixture();
  const children = Array.from({ length: 17 }, () => fixture());
  const releases = children
    .slice(0, 16)
    .map((child) => f.appearance.attachDocument(child.document));
  assert.throws(
    () => f.appearance.attachDocument(children[16].document),
    /Invalid appearance document/,
  );
  assert.throws(
    () => f.appearance.attachDocument(children[0].document),
    /Invalid appearance document/,
  );
  releases[0]();
  const releaseLast = f.appearance.attachDocument(children[16].document);
  f.appearance.dispose();
  for (const release of [...releases, releaseLast]) release();
  assert.throws(
    () => f.appearance.attachDocument(children[0].document),
    /Invalid appearance document/,
  );
  for (const child of children) child.appearance.dispose();
});

test('a failed attachment rolls back without disturbing the current document', () => {
  const f = fixture({ saved: 'charcoal' });
  const child = fixture();
  const setAttribute = child.root.setAttribute;
  child.root.setAttribute = () => {
    throw new Error('Child DOM unavailable');
  };
  assert.throws(
    () => f.appearance.attachDocument(child.document),
    /Child DOM unavailable/,
  );
  assert.equal(child.styles.length, 0);
  assert.equal(child.attributes.size, 0);
  assert.equal(f.attributes.get(attribute), 'charcoal');
  child.root.setAttribute = setAttribute;
  const release = f.appearance.attachDocument(child.document);
  release();
  f.appearance.dispose();
  child.appearance.dispose();
});

test('mode application failure rolls back documents already changed', () => {
  const f = fixture({ saved: 'charcoal' });
  const child = fixture();
  const release = f.appearance.attachDocument(child.document);
  const setAttribute = child.root.setAttribute;
  child.root.setAttribute = (name, value) => {
    if (value === 'oled') throw new Error('Child mode unavailable');
    setAttribute(name, value);
  };
  assert.throws(() => f.appearance.setMode('oled'), /Child mode unavailable/);
  assert.equal(f.appearance.mode(), 'charcoal');
  assert.equal(f.attributes.get(attribute), 'charcoal');
  assert.equal(child.attributes.get(attribute), 'charcoal');
  assert.equal(f.writes.length, 0);
  release();
  f.appearance.dispose();
  child.appearance.dispose();
});

test('disposal restores all attached documents and makes their cleanup inert', () => {
  const f = fixture({ saved: 'oled' });
  const first = fixture();
  const second = fixture();
  const releases = [first, second].map((child) =>
    f.appearance.attachDocument(child.document),
  );
  f.appearance.dispose();
  for (const item of [f, first, second]) {
    assert.equal(item.styles.length, 0);
    assert.equal(item.attributes.size, 0);
  }
  for (const release of releases) {
    release();
    release();
  }
  first.appearance.dispose();
  second.appearance.dispose();
});

test('new themes, accent overrides, adaptive artwork and experimental UI mount lazily and clean up completely', () => {
  const f = fixture();
  const props = new Map();
  f.root.style = {
    setProperty: (k, v) => props.set(k, v),
    removeProperty: (k) => props.delete(k),
  };
  for (const mode of ['frost', 'tape', 'abyss', 'adaptive']) {
    assert.equal(f.appearance.setMode(mode), true);
    assert.equal(f.attributes.get(attribute), mode);
    assert.equal(f.styles.length, 1);
  }
  f.appearance.updateArtwork(
    'https://i1.sndcdn.com/artworks-test-t500x500.jpg',
    'track-1',
  );
  assert.ok(props.has('--tempo-adaptive-accent'));
  assert.ok(props.has('--tempo-ambient-rgb'));
  assert.ok(props.has('--tempo-ambient-rgb-2'));

  assert.equal(f.appearance.setAccent('cyan'), true);
  assert.equal(f.attributes.get('data-tempo-accent'), 'cyan');
  assert.throws(() => f.appearance.setAccent('neon'), /Invalid accent mode/);

  // Experimental UI mounts a separate stylesheet only when enabled.
  assert.equal(f.appearance.uiRevamp(), false);
  assert.equal(f.styles.length, 1);
  assert.equal(f.appearance.setUiRevamp(true), true);
  assert.equal(f.styles.length, 2);
  assert.equal(f.attributes.get('data-tempo-ui'), 'modern');
  assert.equal(f.attributes.get('data-tempo-ambient'), 'true');
  assert.match(f.styles[1].textContent, /content-visibility:\s*auto/);
  assert.match(f.styles[1].textContent, /prefers-reduced-transparency/);

  assert.equal(f.appearance.setHideUpsells(true), true);
  assert.equal(f.appearance.setAmbientGlow(false), true);
  assert.equal(f.attributes.get('data-tempo-hide-upsells'), 'true');
  assert.equal(f.attributes.get('data-tempo-focus-feed'), 'true');
  assert.equal(f.attributes.has('data-tempo-ambient'), false);

  // Toggling Experimental UI off unmounts the revamp stylesheet and attributes.
  assert.equal(f.appearance.setUiRevamp(false), true);
  assert.equal(f.styles.length, 1);
  assert.equal(f.attributes.has('data-tempo-ui'), false);
  assert.equal(f.attributes.has('data-tempo-hide-upsells'), false);
  assert.equal(f.attributes.has('data-tempo-focus-feed'), false);

  // Returning to native + auto accent leaves zero stylesheets or inline vars.
  assert.equal(f.appearance.setAccent('auto'), true);
  assert.equal(f.appearance.setMode('native'), true);
  assert.equal(f.styles.length, 0);
  assert.equal(f.attributes.size, 0);
  assert.equal(props.size, 0);

  // Cross-tab sync updates revamp and accent without writing back.
  const writesBefore = f.writes.length;
  f.sync({ key: 'soundcloud.tempo.uiRevamp', newValue: 'true' });
  f.sync({ key: 'soundcloud.tempo.accent', newValue: 'mint' });
  assert.equal(f.appearance.uiRevamp(), true);
  assert.equal(f.appearance.accent(), 'mint');
  assert.equal(f.styles.length, 2);
  assert.equal(f.writes.length, writesBefore);

  f.appearance.dispose();
  assert.equal(f.styles.length, 0);
  assert.equal(f.attributes.size, 0);
});

test('new theme palettes preserve WCAG AA foreground and accent contrast', () => {
  const luminance = (hex) => {
    const values = hex.match(/\w\w/g).map((pair) => parseInt(pair, 16) / 255);
    const channels = values.map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
    return channels.reduce(
      (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index],
      0,
    );
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const themes = [
    { bg: ['e9eef5', 'f7f9fc'], fg: ['0f172a', '475569', '0052cc'] },
    { bg: ['f4efe6', 'fcfaf5'], fg: ['1c1814', '5c5349', 'b83718'] },
    { bg: ['edf2ec', 'f8faf7'], fg: ['132219', '465e50', '156c47'] },
    { bg: ['f6eef1', 'fdf9fb'], fg: ['24141b', '644654', 'b8185a'] },
    { bg: ['f1ece3', 'faf7f2'], fg: ['1f1a14', '5a5044', '9c3410'] },
    { bg: ['080b16', '101628'], fg: ['edf2ff', '9aa8cc', '7aa2ff'] },
    { bg: ['120e0b', '1d1712'], fg: ['f6eee3', 'b9a995', 'ff9f1c'] },
    { bg: ['040b0f', '0a171f'], fg: ['e8f5f8', '8daab8', '2ee6a6'] },
    { bg: ['110810', '1c101b'], fg: ['f9edf6', 'c29fb9', 'ff6ea8'] },
    { bg: ['0e141c', '16202c'], fg: ['edf4fc', '9cb2c9', '72c8ff'] },
    { bg: ['120d0a', '1e1611'], fg: ['f7ede4', 'bfa997', 'f49f52'] },
    { bg: ['09110d', '122019'], fg: ['eaf6ef', '97b7a6', '4be08a'] },
    { bg: ['12090c', '1e1015'], fg: ['faedf1', 'c49ba9', 'ff6b85'] },
    { bg: ['14171c', '1f242c'], fg: ['eff3f8', 'a8b3c2', '8eb4f0'] },
    { bg: ['0d0a06', '18120a'], fg: ['fbf2e2', 'c3ad8d', 'ffb84d'] },
    { bg: ['090814', '131126'], fg: ['f5eefc', 'afa4c9', 'ff6eb4'] },
    { bg: ['13141c', '1d1f2b'], fg: ['f4f5fa', 'a8adc7', 'bd93f9'] },
    { bg: ['11111b', '1b1b2b'], fg: ['eff1fc', 'a6adc8', 'cba6f7'] },
    { bg: ['0f111a', '181c2b'], fg: ['eef2ff', '9ea9cc', '7aa2f7'] },
    { bg: ['071310', '0f211c'], fg: ['e9f7f2', '95b8ac', '34d399'] },
    { bg: ['140f0c', '211914'], fg: ['f8efe8', 'c2ab9b', 'f09456'] },
    { bg: ['120a14', '1f1222'], fg: ['f8eef9', 'be9fc4', 'e382f5'] },
    { bg: ['12161c', '1c222b'], fg: ['eff4fa', 'a5b2c4', '8ec5fc'] },
    { bg: ['f2eff9', 'fbfaff'], fg: ['1d1630', '53486e', '5b3cc4'] },
    { bg: ['faf1ea', 'fffaf6'], fg: ['24170f', '634c3d', 'b03a0e'] },
    { bg: ['ebf4f4', 'f8fcfc'], fg: ['102325', '435f62', '0b6969'] },
    { bg: ['f0ebe1', 'faf7f1'], fg: ['211b13', '5b5041', '8a4b14'] },
  ];
  for (const theme of themes)
    for (const fg of theme.fg)
      for (const bg of theme.bg)
        assert.ok(ratio(fg, bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg, bg)}`);
});

test('all 4 optical glass styles persist, sync across tabs, and reject invalid values', () => {
  const f = fixture({ saved: 'charcoal' });
  assert.equal(f.appearance.glassStyle(), 'crystal');
  assert.equal(f.appearance.setUiRevamp(true), true);
  assert.equal(f.attributes.get('data-tempo-glass'), 'crystal');
  for (const style of ['prism', 'dome', 'frost', 'crystal']) {
    assert.equal(f.appearance.setGlassStyle(style), true);
    assert.equal(f.appearance.glassStyle(), style);
    assert.equal(f.values.get('soundcloud.tempo.glassStyle'), style);
    assert.equal(f.attributes.get('data-tempo-glass'), style);
  }
  assert.throws(() => f.appearance.setGlassStyle('matte'), /Invalid glass style/);
  const writesBefore = f.writes.length;
  f.sync({ key: 'soundcloud.tempo.glassStyle', newValue: 'dome' });
  assert.equal(f.appearance.glassStyle(), 'dome');
  assert.equal(f.attributes.get('data-tempo-glass'), 'dome');
  assert.equal(f.writes.length, writesBefore);
  f.appearance.dispose();
  assert.equal(f.attributes.has('data-tempo-glass'), false);
});

test('glassIntensity, solidPlayer and oilSpill persist, sync across tabs, and clean up cleanly', () => {
  const f = fixture({ saved: 'charcoal' });
  assert.equal(f.appearance.glassIntensity(), 100);
  assert.equal(f.appearance.solidPlayer(), false);
  assert.equal(f.appearance.oilSpill(), false);

  assert.equal(f.appearance.setUiRevamp(true), true);
  assert.equal(f.appearance.setGlassIntensity(155), true);
  assert.equal(f.appearance.glassIntensity(), 155);
  assert.equal(f.values.get('soundcloud.tempo.glassIntensity'), '155');
  assert.equal(f.root.style.props.get('--tempo-glass-i'), '1.55');
  assert.throws(
    () => f.appearance.setGlassIntensity(250),
    /Glass intensity/,
  );

  assert.equal(f.appearance.setSolidPlayer(true), true);
  assert.equal(f.appearance.solidPlayer(), true);
  assert.equal(f.attributes.get('data-tempo-solid-player'), 'true');
  assert.equal(f.values.get('soundcloud.tempo.solidPlayer'), 'true');

  assert.equal(f.appearance.setArtworkGlass(true), true);
  assert.equal(f.appearance.artworkGlass(), true);
  assert.equal(f.attributes.get('data-tempo-artwork-glass'), 'true');
  assert.equal(f.values.get('soundcloud.tempo.artworkGlass'), 'true');

  assert.equal(f.appearance.setArtworkColor(true), true);
  assert.equal(f.appearance.artworkColor(), true);
  assert.equal(f.attributes.get('data-tempo-artwork-color'), 'true');
  assert.equal(f.values.get('soundcloud.tempo.artworkColor'), 'true');

  assert.equal(f.appearance.setAvatarColor(true), true);
  assert.equal(f.appearance.avatarColor(), true);
  assert.equal(f.attributes.get('data-tempo-avatar-color'), 'true');
  assert.equal(f.values.get('soundcloud.tempo.avatarColor'), 'true');

  assert.equal(
    f.appearance.setPrismColors({ mode: 'custom', a: '#ff00aa', b: '#00ffd5' }),
    true,
  );
  assert.deepEqual(
    { ...f.appearance.prismColors() },
    { mode: 'custom', a: '#ff00aa', b: '#00ffd5' },
  );

  assert.equal(
    f.appearance.setCustomTheme({ ground: '#f2f4f8', surface: '#ffffff', accent: '#1255cc', accent2: '#06b6d4' }),
    true,
  );
  assert.equal(f.appearance.setMode('custom'), true);
  assert.equal(f.attributes.get('data-tempo-appearance'), 'custom');
  assert.equal(f.attributes.get('data-tempo-light-theme'), 'true');
  assert.equal(f.appearance.setMode('charcoal'), true);
  assert.equal(f.attributes.has('data-tempo-light-theme'), false);

  assert.equal(f.appearance.setOilSpill(true), true);
  assert.equal(f.appearance.oilSpill(), true);
  assert.equal(f.attributes.get('data-tempo-oil-spill'), 'true');
  assert.equal(f.attributes.get('data-tempo-bg-fx'), 'true');
  assert.equal(f.values.get('soundcloud.tempo.oilSpill'), 'true');
  // Composable background shaders stack cleanly with individual intensity/size/speed, theme sync, and FPS cap.
  assert.equal(
    f.appearance.setBgFx({
      syncTheme: false,
      fpsLimit: 300,
      renderScale: 0.3,
      audioResponse: 2.4,
      visualGain: 1.15,
      aurora: { enabled: true, speed: 0.55 },
      prism: { enabled: true, intensity: 145, size: 1.4, speed: 1.8 },
      ripple: { enabled: true, intensity: 90, size: 0.8, speed: 1.2 },
    }),
    true,
  );
  const bgState = f.appearance.bgFx();
  assert.equal(bgState.syncTheme, false);
  assert.equal(bgState.fpsLimit, 300);
  assert.equal(bgState.renderScale, 0.5);
  assert.equal(bgState.audioResponse, 2);
  assert.equal(bgState.aurora.speed, 0.55);
  assert.equal(JSON.parse(f.values.get('soundcloud.tempo.bgShaders')).visualGain, 1.15);
  assert.deepEqual({ ...bgState.oil }, { enabled: true, intensity: 100, size: 1, speed: 1 });
  assert.deepEqual({ ...bgState.prism }, { enabled: true, intensity: 145, size: 1.4, speed: 1.8 });
  assert.deepEqual({ ...bgState.ripple }, { enabled: true, intensity: 90, size: 0.8, speed: 1.2 });
  assert.equal(bgState.plasma.enabled, false);
  assert.equal(bgState.vortex.enabled, false);
  assert.equal(f.values.get('soundcloud.tempo.bgSyncTheme'), 'false');
  assert.equal(f.values.get('soundcloud.tempo.bgFpsLimit'), '300');
  assert.equal(f.attributes.get('data-tempo-bg-fx'), 'true');

  // Cross-tab sync updates without echoing writes.
  const writesBefore = f.writes.length;
  f.sync({ key: 'soundcloud.tempo.glassIntensity', newValue: '60' });
  f.sync({ key: 'soundcloud.tempo.solidPlayer', newValue: 'false' });
  f.sync({ key: 'soundcloud.tempo.bgSyncTheme', newValue: 'true' });
  f.sync({ key: 'soundcloud.tempo.bgFpsLimit', newValue: '144' });
  f.sync({
    key: 'soundcloud.tempo.bgShaders',
    newValue: JSON.stringify({
      oil: { enabled: false, intensity: 100, size: 1, speed: 1 },
      prism: { enabled: false, intensity: 100, size: 1, speed: 1 },
      ripple: { enabled: false, intensity: 100, size: 1, speed: 1 },
      plasma: { enabled: false, intensity: 100, size: 1, speed: 1 },
      vortex: { enabled: false, intensity: 100, size: 1, speed: 1 },
    }),
  });
  assert.equal(f.appearance.glassIntensity(), 60);
  assert.equal(f.appearance.solidPlayer(), false);
  assert.equal(f.appearance.oilSpill(), false);
  const syncedBg = f.appearance.bgFx();
  assert.equal(syncedBg.renderScale, 1);
  assert.equal(syncedBg.visualGain, 1);
  assert.equal(syncedBg.aurora.enabled, false);
  assert.equal(syncedBg.syncTheme, true);
  assert.equal(syncedBg.fpsLimit, 144);
  assert.equal(syncedBg.oil.enabled, false);
  assert.equal(syncedBg.prism.enabled, false);
  assert.equal(syncedBg.ripple.enabled, false);
  assert.equal(f.root.style.props.get('--tempo-glass-i'), '0.60');
  assert.equal(f.attributes.has('data-tempo-solid-player'), false);
  assert.equal(f.attributes.has('data-tempo-oil-spill'), false);
  assert.equal(f.attributes.has('data-tempo-bg-fx'), false);
  assert.equal(f.writes.length, writesBefore);

  f.appearance.dispose();
  assert.equal(f.root.style.props.has('--tempo-glass-i'), false);
  assert.equal(f.attributes.has('data-tempo-solid-player'), false);
  assert.equal(f.attributes.has('data-tempo-oil-spill'), false);
  assert.equal(f.attributes.has('data-tempo-bg-fx'), false);
});
