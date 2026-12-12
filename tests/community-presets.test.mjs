import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createPresetHandler } from '../server/presets/app.mjs';

const track = 'a'.repeat(64);
const voter = (n) => n.toString(16).padStart(64, '0');
const profile = (rate, duration = 180) => ({
  v: 1,
  duration,
  points: [{ t: 0, r: rate, d: 0, c: 'instant' }],
  pitch: 'natural',
  keyShift: 0,
});

async function fixture(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'tempo-presets-'));
  const handler = createPresetHandler({ stateDirectory: dir });
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    handler.close();
    await rm(dir, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}/soundcloud-tempo-control/api/presets/`;
  const post = async (
    value,
    { path: suffix = track, origin = 'https://soundcloud.com', ip } = {},
  ) => {
    const response = await fetch(base + suffix, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: origin,
        ...(ip ? { 'X-Real-IP': ip } : {}),
      },
      body: JSON.stringify(value),
    });
    return {
      status: response.status,
      headers: response.headers,
      body: await response.json(),
    };
  };
  return { base, post, dir };
}

test('publishing, canonical duplicate detection, ownership and idempotent votes', async (t) => {
  const { post, dir } = await fixture(t);
  let result = await post({
    action: 'publish',
    voter: voter(1),
    profile: profile(1.25),
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.items[0], {
    id: 1,
    profile: profile(1.25),
    votes: 0,
    voted: false,
    mine: true,
  });
  assert.equal(
    (
      await post({
        action: 'publish',
        voter: voter(2),
        profile: profile(1.25, 300),
      })
    ).status,
    409,
  );
  assert.equal(
    (await post({ action: 'publish', voter: voter(1), profile: profile(1.5) }))
      .status,
    409,
  );
  const repeated = profile(1.25, 300);
  repeated.points.push({ t: 200, r: 1.25, d: 0, c: 'linear' });
  assert.equal(
    (await post({ action: 'publish', voter: voter(2), profile: repeated }))
      .status,
    409,
  );
  for (const up of [true, true])
    result = await post({ action: 'vote', voter: voter(2), id: 1, up });
  assert.equal(result.body.items[0].votes, 1);
  assert.equal(result.body.items[0].voted, true);
  assert.equal(
    (await post({ action: 'remove', voter: voter(2), id: 1 })).status,
    403,
  );
  for (const up of [false, false])
    result = await post({ action: 'vote', voter: voter(2), id: 1, up });
  assert.equal(result.body.items[0].votes, 0);
  assert.equal(result.body.items[0].voted, false);
  const db = new DatabaseSync(path.join(dir, 'presets.sqlite'), {
    readOnly: true,
  });
  const stored = JSON.stringify(db.prepare('SELECT * FROM presets').all());
  assert.equal(stored.includes(voter(1)), false);
  assert.equal(stored.includes('preset\"'), false);
  db.close();
  assert.deepEqual(
    (await post({ action: 'remove', voter: voter(1), id: 1 })).body.items,
    [],
  );
});

test('ranked results return eight plus an omitted own submission', async (t) => {
  const { post } = await fixture(t);
  for (let i = 1; i <= 10; i++)
    assert.equal(
      (
        await post({
          action: 'publish',
          voter: voter(i),
          profile: profile(0.5 + i / 10),
        })
      ).status,
      200,
    );
  const ranked = await post({
    action: 'vote',
    voter: voter(11),
    id: 2,
    up: true,
  });
  assert.equal(ranked.body.items.length, 8);
  assert.equal(ranked.body.items[0].id, 2);
  assert.deepEqual(
    ranked.body.items.slice(1).map((item) => item.id),
    [10, 9, 8, 7, 6, 5, 4],
  );
  const own = await post({ action: 'list', voter: voter(1) });
  assert.equal(own.body.items.length, 9);
  assert.equal(own.body.items.at(-1).id, 1);
  assert.equal(own.body.items.at(-1).mine, true);
  const anonymous = await post({ action: 'list' });
  assert.equal(anonymous.body.items.length, 8);
  assert.ok(anonymous.body.items.every((item) => !item.mine && !item.voted));
});

test('strict inputs, CORS, health, bounds, and per-IP write limit', async (t) => {
  const { post, base } = await fixture(t);
  const status = await fetch(base + 'status', {
    headers: { Origin: 'https://m.soundcloud.com' },
  });
  assert.equal(status.status, 200);
  assert.equal(
    status.headers.get('access-control-allow-origin'),
    'https://m.soundcloud.com',
  );
  assert.equal(
    (
      await fetch(base + track, {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://soundcloud.com',
          'Access-Control-Request-Method': 'POST',
        },
      })
    ).status,
    204,
  );
  assert.equal(
    (await post({ action: 'list' }, { origin: 'https://evil.example' })).status,
    403,
  );
  assert.equal(
    (
      await post(
        { action: 'list' },
        { path: 'https://soundcloud.com/user/song' },
      )
    ).status,
    404,
  );
  assert.equal((await post({ action: '__proto__' })).status, 400);
  assert.equal((await post({ action: { toString: 1 } })).status, 400);
  assert.equal(
    (
      await post(
        { action: 'vote', voter: voter(1), id: 1, up: true },
        { path: 'b'.repeat(64) },
      )
    ).status,
    404,
  );
  assert.equal(
    (
      await post({
        action: 'publish',
        voter: voter(1),
        profile: { ...profile(1), duration: 0 },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await post({
        action: 'publish',
        voter: voter(1),
        profile: { ...profile(1), title: 'secret' },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await post({
        action: 'publish',
        voter: voter(1),
        profile: {
          ...profile(1),
          points: [
            { t: 0, r: 1, d: 0, c: 'instant', url: 'https://soundcloud.com/' },
          ],
        },
      })
    ).status,
    400,
  );
  assert.equal((await post({ action: 'vote', id: 1, up: true })).status, 400);
  assert.equal(
    (await post({ action: 'list', extra: 'x'.repeat(33000) })).status,
    413,
  );
  for (let i = 0; i < 60; i++)
    assert.equal(
      (
        await post(
          { action: 'vote', voter: voter(1), id: 1, up: false },
          { ip: '192.0.2.1' },
        )
      ).status,
      404,
    );
  const limited = await post(
    { action: 'vote', voter: voter(1), id: 1, up: false },
    { ip: '192.0.2.1' },
  );
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after'), '60');
  assert.equal(
    (await post({ action: 'list' }, { ip: '192.0.2.1' })).status,
    200,
  );
});
