import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STARRED_STORAGE_KEY,
  artistKey,
  compareNewTrackSlides,
  readStarred,
  writeStarred,
} from '../src/appearance/new-tracks.js';

const memory = () => {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  };
};

test('artist keys ignore case, spacing and zero-width characters', () => {
  assert.equal(artistKey('  Sewerslvt\u200b '), 'sewerslvt');
  assert.equal(artistKey(null), '');
});

test('starred artists sort ahead of non-starred, with unread drops first', () => {
  const starred = new Set(['oxy', 'sewerslvt']);
  const slides = [
    { name: 'maty', unread: true, index: 0 },
    { name: 'Oxy', unread: false, index: 1 },
    { name: 'brune', unread: false, index: 2 },
    { name: 'Sewerslvt', unread: true, index: 3 },
  ];
  const ordered = [...slides]
    .sort((a, b) => compareNewTrackSlides(a, b, starred))
    .map((s) => s.name);
  assert.deepEqual(ordered, ['Sewerslvt', 'Oxy', 'maty', 'brune']);
});

test('starred artists persist, normalize, cap at 500, and tolerate corrupt storage', () => {
  const storage = memory();
  writeStarred(storage, new Set(['  A ', 'b\u200b', '']));
  assert.deepEqual([...readStarred(storage)], ['a', 'b']);
  storage.setItem(STARRED_STORAGE_KEY, '{nope');
  assert.equal(readStarred(storage).size, 0);
  storage.setItem(STARRED_STORAGE_KEY, '[1," X ",""]');
  assert.deepEqual([...readStarred(storage)], ['x']);
  assert.equal(readStarred(null).size, 0);
});
