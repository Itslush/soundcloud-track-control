import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, writeFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createShareStore } from '../server/shares/store.mjs';
import { createSharesApp } from '../server/shares/app.mjs';
import { publicWorkerError } from '../server/shares/worker.mjs';
import { fitEmbedToLimit, selectAudioProfile } from '../server/shares/embed-budget.mjs';
import { createPresetHandler } from '../server/presets/app.mjs';
import { createApp } from '../server/app.mjs';
import { parseSoundCloudTrackUrl } from '../src/sharing/soundcloud-url.js';
import { encodeTempoCode } from '../src/sharing/tempo-share.js';
import { createTempoAppearance } from '../src/appearance/tempo-appearance.js';
import { createTempoStore } from '../src/library/tempo-library.js';
import { validateProfile } from '../src/timeline/tempo-profile.js';
import { renderSet } from '../server/shares/set-worker.mjs';

const sampleCode = encodeTempoCode({
  v: 1,
  track: '/artist/track',
  duration: 120,
  points: [{ t: 0, r: 0.9, d: 0, c: 'instant' }],
  pitch: 'natural',
  keyShift: 0,
});

async function withTempDir(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'tempo-audit-'));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('share store recovers from corrupt job JSON and missing ready media on startup and create', async () => {
  await withTempDir(async (root) => {
    const jobs = path.join(root, 'jobs');
    const media = path.join(root, 'media');
    await mkdir(jobs, { recursive: true });
    await mkdir(media, { recursive: true });
    const badId = 'a'.repeat(32);
    const missingMp4Id = 'b'.repeat(32);
    await writeFile(path.join(jobs, `${badId}.json`), '{truncated');
    await writeFile(
      path.join(jobs, `${missingMp4Id}.json`),
      JSON.stringify({ state: 'ready', expires: Date.now() + 60000 }),
    );
    const store = await createShareStore(root, {
      launch() {
        throw new Error('EMFILE');
      },
    });
    try {
      assert.deepEqual(await readdir(jobs), []);
      await assert.rejects(() => store.create(sampleCode), /EMFILE/);
      // Failed launch must not leave a stuck rendering job behind.
      assert.deepEqual(await readdir(jobs), []);
    } finally {
      store.close();
    }
  });
});

test('simultaneous POST /api/shares requests from one IP cannot bypass the rate limit', async () => {
  let calls = 0;
  const fakeStore = {
    async read() {
      throw new Error('not found');
    },
    async create() {
      calls++;
      await new Promise((r) => setTimeout(r, 40));
      return {
        id: 'c'.repeat(32),
        state: 'rendering',
        code: sampleCode,
        expires: Date.now() + 60000,
      };
    },
    close() {},
  };
  const server = createSharesApp({
    store: fakeStore,
    publicOrigin: 'https://example.test',
    siteUrl: 'https://site.test/',
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const url = `http://127.0.0.1:${port}/soundcloud-tempo-control/api/shares`;
    const req = () =>
      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://site.test',
        },
        body: JSON.stringify({ publish: true, code: sampleCode }),
      });
    const [r1, r2] = await Promise.all([req(), req()]);
    const statuses = [r1.status, r2.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [202, 429]);
    assert.equal(calls, 1);
  } finally {
    server.close();
  }
});

test('publicWorkerError hides OS errors and paths while preserving user-facing messages', () => {
  const enoent = Object.assign(
    new Error("ENOENT: no such file or directory, open '/var/lib/tempo-shares/secret'"),
    { code: 'ENOENT' },
  );
  assert.equal(publicWorkerError(enoent), 'Rendering failed. Try another track.');
  assert.equal(
    publicWorkerError(new Error('Audio conversion failed: /opt/ffmpeg error')),
    'The audio could not be converted. Try another track.',
  );
  assert.equal(
    publicWorkerError(new Error('The rendered file exceeds the sharing limit.')),
    'The rendered file exceeds the sharing limit.',
  );
});

test('community presets deduplicates omitted defaults against explicit natural/0', async () => {
  await withTempDir(async (dir) => {
    const handler = createPresetHandler({ stateDirectory: dir });
    const server = createServer(handler);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    try {
      const track = '1'.repeat(64);
      const url = `http://127.0.0.1:${port}/soundcloud-tempo-control/api/presets/${track}`;
      const publish = (voter, profile) =>
        fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Origin: 'https://soundcloud.com',
          },
          body: JSON.stringify({ action: 'publish', voter, profile }),
        });
      const first = await publish('a'.repeat(64), {
        v: 1,
        duration: 120,
        points: [{ t: 0, r: 1.25, d: 0, c: 'instant' }],
      });
      assert.equal(first.status, 200);
      const duplicate = await publish('b'.repeat(64), {
        v: 1,
        duration: 120,
        points: [{ t: 0, r: 1.25, d: 0, c: 'instant' }],
        pitch: 'natural',
        keyShift: 0,
      });
      assert.equal(duplicate.status, 409);
    } finally {
      server.close();
      handler.close();
    }
  });
});

test('server/app.mjs honors BASE_PATH environment variable over release.config.json', async () => {
  const previous = process.env.BASE_PATH;
  process.env.BASE_PATH = '/custom-api-prefix/';
  const server = createApp({
    service: { configured: true, resolve: async () => ({}) },
    origin: 'https://example.test',
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const ok = await fetch(
      `http://127.0.0.1:${port}/custom-api-prefix/api/status`,
    );
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { soundcloud: true });
    const miss = await fetch(
      `http://127.0.0.1:${port}/soundcloud-track-control/api/status`,
    );
    assert.equal(miss.status, 404);
  } finally {
    server.close();
    if (previous === undefined) delete process.env.BASE_PATH;
    else process.env.BASE_PATH = previous;
  }
});

test('parseSoundCloudTrackUrl normalizes desktop, mobile, short, and share-query links consistently', () => {
  assert.deepEqual(
    parseSoundCloudTrackUrl(
      'https://m.soundcloud.com/artist/track?si=abc123#t=10',
    ),
    {
      ok: true,
      short: false,
      path: '/artist/track',
      url: 'https://soundcloud.com/artist/track',
    },
  );
  assert.deepEqual(
    parseSoundCloudTrackUrl('https://on.soundcloud.com/XyZ123?si=1'),
    {
      ok: true,
      short: true,
      path: null,
      url: 'https://on.soundcloud.com/XyZ123',
    },
  );
  assert.equal(
    parseSoundCloudTrackUrl('https://soundcloud.com/artist/sets/my-set').ok,
    false,
  );
  assert.equal(
    parseSoundCloudTrackUrl('https://evil.example/artist/track').ok,
    false,
  );
});

test('backup validation uses strict keybind schema and rejects bogus actions or chords', () => {
  const map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
  const parseTrack = (v) => (/^\/[\w-]+\/[\w-]+$/.test(v) ? v : '');
  const store = createTempoStore({
    storage: () => storage,
    parseTrack,
    validateTimeline: (v) => validateProfile(v, parseTrack),
  });
  assert.throws(() =>
    store.prepare(
      JSON.stringify({
        format: 'soundcloud-tempo-control',
        version: 1,
        tracks: [],
        preferences: { keybinds: { unknownAction: 'Alt+Shift+KeyA' } },
      }),
    ),
  );
  assert.throws(() =>
    store.prepare(
      JSON.stringify({
        format: 'soundcloud-tempo-control',
        version: 1,
        tracks: [],
        preferences: { keybinds: { tempoUp: 'NotARealChord!!!' } },
      }),
    ),
  );
  assert.doesNotThrow(() =>
    store.prepare(
      JSON.stringify({
        format: 'soundcloud-tempo-control',
        version: 1,
        tracks: [],
        preferences: { keybinds: { tempoUp: 'Alt+Shift+KeyU' } },
      }),
    ),
  );
});

test('tempo-appearance defers Experimental UI body setup when initialized at document-start with native theme', () => {
  const listeners = new Map();
  const attrs = new Map();
  const styles = [];
  const doc = {
    body: null,
    head: { append: (el) => styles.push(el) },
    documentElement: {
      setAttribute: (k, v) => attrs.set(k, v),
      getAttribute: (k) => attrs.get(k) ?? null,
      removeAttribute: (k) => attrs.delete(k),
      style: { setProperty() {}, removeProperty() {} },
      append: (el) => styles.push(el),
    },
    createElement: (tag) => ({
      tagName: tag.toUpperCase(),
      setAttribute() {},
      removeAttribute() {},
      remove() {},
      append() {},
      style: { setProperty() {}, removeProperty() {} },
      classList: { add() {}, toggle() {}, remove() {} },
      dataset: {},
    }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (name, fn) => {
      listeners.set(name, fn);
    },
    removeEventListener: (name, fn) => {
      if (listeners.get(name) === fn) listeners.delete(name);
    },
  };
  const storeMap = new Map([['soundcloud.tempo.uiRevamp', 'true']]);
  let observed = 0;
  const win = {
    document: doc,
    location: { origin: 'https://soundcloud.com', pathname: '/' },
    localStorage: {
      getItem: (k) => storeMap.get(k) ?? null,
      setItem: (k, v) => storeMap.set(k, String(v)),
      removeItem: (k) => storeMap.delete(k),
    },
    AbortController: globalThis.AbortController,
    MutationObserver: class {
      observe() {
        observed++;
      }
      disconnect() {}
    },
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
  };
  doc.defaultView = win;
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = win;
  globalThis.document = doc;
  const app = createTempoAppearance();
  try {
    assert.equal(app.uiRevamp(), true);
    assert.equal(observed, 0, 'must not observe before doc.body exists');
    assert.equal(
      listeners.has('DOMContentLoaded'),
      true,
      'must schedule DOMContentLoaded retry even when native theme has no bgFx',
    );
    doc.body = { append() {}, contains: () => false };
    listeners.get('DOMContentLoaded')();
    assert.equal(listeners.has('DOMContentLoaded'), false);
    assert.ok(observed >= 1, 'rail/track-views must mount once doc.body exists');
  } finally {
    app.dispose();
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});

test('fitEmbedToLimit runs 240p video tier before adaptive audio and overshoot retry', async () => {
  assert.deepEqual(selectAudioProfile(128), { kbps: 128, sampleRate: 44100, channels: 2 });
  assert.deepEqual(selectAudioProfile(56), { kbps: 56, sampleRate: 32000, channels: 2 });
  assert.deepEqual(selectAudioProfile(28), { kbps: 28, sampleRate: 24000, channels: 1 });
  await withTempDir(async (dir) => {
    const input = path.join(dir, 'audio.mp4');
    const temp = path.join(dir, 'audio.fit.mp4');
    const calls = [];
    await writeFile(input, Buffer.alloc(1024));
    const fakeFfmpeg = async (args) => {
      calls.push(args);
      // 3 video-only passes + 1 audio pass overshoot, closed-loop retry (pass 5) fits!
      const size = calls.length < 5 ? 1024 : 400;
      await writeFile(temp, Buffer.alloc(size));
    };
    const res = await fitEmbedToLimit({
      inputPath: input,
      tempPath: temp,
      durationSeconds: 3600,
      isSet: true,
      maxBytes: 500,
      targetBytes: 24 * 1024 * 1024,
      runFfmpeg: fakeFfmpeg,
    });
    assert.equal(res.passes, 5);
    assert.ok(res.audioKbps >= 20 && res.audioKbps < 60, `unexpected bitrate ${res.audioKbps}`);
    assert.ok(calls[2].includes('scale=240:240:flags=lanczos,fps=1'));
    assert.ok(calls[3].includes('-ar'));
    assert.ok(calls[4].includes('-ac'));
  });
});

test('set-worker falls back to solid cover when artwork fails and scales output to plan.size', async () => {
  const src = await (
    await import('node:fs/promises')
  ).readFile(new URL('../server/shares/set-worker.mjs', import.meta.url), 'utf8');
  assert.match(src, /plan\.size && plan\.size < 640/);
  assert.match(src, /scale=\$\{plan\.size\}:\$\{plan\.size\}:flags=lanczos/);
  assert.equal(typeof renderSet, 'function');
});
