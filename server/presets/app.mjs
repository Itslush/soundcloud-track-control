import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { isIP } from 'node:net';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { validateProfile } from '../../src/timeline/tempo-profile.js';

const base = '/soundcloud-tempo-control/api/presets/';
const hex = /^[a-f0-9]{64}$/;
const origins = new Set(['https://soundcloud.com', 'https://m.soundcloud.com']);
const allowedKeys = (object, keys) =>
  object &&
  typeof object === 'object' &&
  !Array.isArray(object) &&
  Object.keys(object).every((key) => keys.includes(key));
const hash = (value) => createHash('sha256').update(value).digest('hex');
const avatarUrl =
  /^https:\/\/i[0-9]+\.sndcdn\.com\/avatars-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/;

// The byline is self-attributed. Only the hashed voter token controls a preset.
function publicAuthor(value) {
  if (!allowedKeys(value, ['handle', 'name', 'avatar'])) return null;
  const { handle, name, avatar } = value;
  if (
    typeof handle !== 'string' ||
    !/^[A-Za-z0-9_-]{1,64}$/.test(handle) ||
    typeof name !== 'string' ||
    !name.trim() ||
    name.length > 80 ||
    /[<>\p{Cc}\p{Cs}\p{Bidi_Control}]/u.test(name) ||
    (avatar !== undefined &&
      (typeof avatar !== 'string' ||
        avatar.length > 300 ||
        !avatarUrl.test(avatar)))
  )
    return null;
  return { handle, name: name.trim(), avatar };
}

function cleanProfile(value) {
  if (
    !allowedKeys(value, [
      'v',
      'duration',
      'points',
      'pitch',
      'keyShift',
      'pitchPoints',
    ]) ||
    !Array.isArray(value.points) ||
    !value.points.every((p) => allowedKeys(p, ['t', 'r', 'd', 'c'])) ||
    (value.pitchPoints !== undefined &&
      (!Array.isArray(value.pitchPoints) ||
        !value.pitchPoints.every((p) => allowedKeys(p, ['t', 'k', 'd', 'c']))))
  )
    throw new Error('Invalid profile');
  const { track, ...profile } = validateProfile(
    { ...value, track: 'preset' },
    (key) => key,
  );
  return profile;
}

function canonicalProfile(profile) {
  if (
    profile.points.every((p) => p.r === profile.points[0].r) &&
    (!profile.pitchPoints ||
      profile.pitchPoints.every((p) => p.k === profile.pitchPoints[0].k))
  ) {
    return JSON.stringify({
      rate: profile.points[0].r,
      pitch: profile.pitch ?? 'natural',
      keyShift: profile.pitchPoints
        ? profile.pitchPoints[0].k
        : (profile.keyShift ?? 0),
    });
  }
  return JSON.stringify(profile);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 32768) {
        chunks.length = 0;
        reject(413);
        req.resume();
      } else chunks.push(chunk);
    });
    req.on('end', () => {
      if (size > 32768) return;
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(400);
      }
    });
    req.on('error', () => reject(400));
    req.on('aborted', () => reject(400));
  });
}

export function createPresetHandler({
  stateDirectory = process.env.STATE_DIRECTORY ||
    path.join(process.cwd(), 'data'),
} = {}) {
  mkdirSync(stateDirectory, { recursive: true });
  const db = new DatabaseSync(path.join(stateDirectory, 'presets.sqlite'));
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS presets (id INTEGER PRIMARY KEY AUTOINCREMENT, track TEXT NOT NULL, owner TEXT NOT NULL, profile TEXT NOT NULL, canonical TEXT NOT NULL, author TEXT, UNIQUE(track, owner), UNIQUE(track, canonical));
    CREATE INDEX IF NOT EXISTS presets_track ON presets(track);
    CREATE TABLE IF NOT EXISTS votes (preset INTEGER NOT NULL REFERENCES presets(id) ON DELETE CASCADE, voter TEXT NOT NULL, PRIMARY KEY(preset, voter));`);
  if (
    !db
      .prepare(
        "SELECT 1 FROM pragma_table_info('presets') WHERE name = 'author'",
      )
      .get()
  )
    db.exec('ALTER TABLE presets ADD COLUMN author TEXT');
  const limits = new Map();
  const count = (sql, ...args) => db.prepare(sql).get(...args).n;
  let totalPresets = count('SELECT count(*) AS n FROM presets');
  let totalVotes = count('SELECT count(*) AS n FROM votes');

  function list(track, voter) {
    const rows = db
      .prepare(
        `SELECT p.id, p.profile, p.author, p.owner = ? AS mine,
      (SELECT count(*) FROM votes WHERE preset = p.id) AS votes,
      EXISTS(SELECT 1 FROM votes WHERE preset = p.id AND voter = ?) AS voted
      FROM presets p WHERE p.track = ? ORDER BY votes DESC, p.id DESC LIMIT 8`,
      )
      .all(voter, voter, track);
    if (voter && !rows.some((row) => row.mine)) {
      const own = db
        .prepare(
          `SELECT p.id, p.profile, p.author, 1 AS mine,
        (SELECT count(*) FROM votes WHERE preset = p.id) AS votes,
        EXISTS(SELECT 1 FROM votes WHERE preset = p.id AND voter = ?) AS voted
        FROM presets p WHERE p.track = ? AND p.owner = ?`,
        )
        .get(voter, track, voter);
      if (own) rows.push(own);
    }
    return {
      authors: true,
      items: rows.map((row) => ({
        id: row.id,
        profile: JSON.parse(row.profile),
        ...(row.author && { author: JSON.parse(row.author) }),
        votes: row.votes,
        voted: Boolean(row.voted),
        mine: Boolean(row.mine),
      })),
    };
  }

  function rateLimit(req) {
    const now = Date.now();
    for (const [ip, entry] of limits) if (entry.until <= now) limits.delete(ip);
    const peer = req.socket.remoteAddress || '';
    const forwarded = req.headers['x-real-ip'];
    const ip =
      ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer) &&
      typeof forwarded === 'string' &&
      isIP(forwarded)
        ? forwarded
        : peer;
    if (!limits.has(ip) && limits.size >= 4096) return false;
    const entry = limits.get(ip) || { count: 0, until: now + 60000 };
    limits.set(ip, entry);
    return ++entry.count <= 60;
  }

  async function handler(req, res) {
    const send = (status, body) => {
      if (res.writableEnded || res.destroyed) return;
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(JSON.stringify(body));
    };
    const origin = req.headers.origin;
    res.setHeader('Vary', 'Origin');
    if (origin && !origins.has(origin))
      return send(403, { error: 'Origin not allowed' });
    if (origin) res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
      });
      return res.end();
    }
    if (req.method === 'GET' && req.url === base + 'status')
      return send(200, { ok: true, authors: true });
    const track = req.url?.startsWith(base) ? req.url.slice(base.length) : '';
    if (!hex.test(track)) return send(404, { error: 'Not found' });
    if (req.method !== 'POST')
      return send(405, { error: 'Method not allowed' });
    if (
      !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')
    )
      return send(415, { error: 'JSON required' });
    if (Number(req.headers['content-length']) > 32768) {
      req.resume();
      return send(413, { error: 'Request too large' });
    }
    let input;
    try {
      input = await readJson(req);
    } catch (status) {
      return send(status === 413 ? 413 : 400, {
        error: status === 413 ? 'Request too large' : 'Invalid JSON',
      });
    }
    const keys = {
      list: ['action', 'voter'],
      publish: ['action', 'voter', 'profile', 'author'],
      credit: ['action', 'voter', 'id', 'author'],
      vote: ['action', 'voter', 'id', 'up'],
      remove: ['action', 'voter', 'id'],
    };
    const permitted =
      typeof input?.action === 'string' && Object.hasOwn(keys, input.action)
        ? keys[input.action]
        : null;
    if (
      !permitted ||
      !allowedKeys(input, permitted) ||
      (input.voter !== undefined &&
        (typeof input.voter !== 'string' || !hex.test(input.voter))) ||
      (input.action !== 'list' && !input.voter)
    )
      return send(400, { error: 'Invalid request' });
    const voter = input.voter ? hash(input.voter) : '';
    if (input.action !== 'list' && !rateLimit(req)) {
      res.setHeader('Retry-After', '60');
      return send(429, { error: 'Too many requests' });
    }
    try {
      let byline = null;
      if (
        (input.action === 'publish' && input.author !== undefined) ||
        (input.action === 'credit' && input.author !== null)
      ) {
        const author = publicAuthor(input.author);
        if (author === null) return send(400, { error: 'Invalid author' });
        byline = JSON.stringify(author);
      }
      if (input.action === 'publish') {
        let profile;
        try {
          profile = cleanProfile(input.profile);
        } catch {
          return send(400, { error: 'Invalid profile' });
        }
        const canonical = canonicalProfile(profile);
        if (
          db
            .prepare(
              'SELECT 1 FROM presets WHERE track = ? AND (owner = ? OR canonical = ?)',
            )
            .get(track, voter, canonical)
        )
          return send(409, { error: 'Preset already exists' });
        if (
          totalPresets >= 100000 ||
          count('SELECT count(*) AS n FROM presets WHERE track = ?', track) >=
            256
        )
          return send(503, { error: 'Preset storage is full' });
        db.prepare(
          'INSERT INTO presets (track, owner, profile, canonical, author) VALUES (?, ?, ?, ?, ?)',
        ).run(track, voter, JSON.stringify(profile), canonical, byline);
        totalPresets++;
      } else if (input.action !== 'list') {
        if (
          !Number.isSafeInteger(input.id) ||
          input.id < 1 ||
          (input.action === 'vote' && typeof input.up !== 'boolean')
        )
          return send(400, { error: 'Invalid request' });
        const row = db
          .prepare('SELECT owner FROM presets WHERE track = ? AND id = ?')
          .get(track, input.id);
        if (!row) return send(404, { error: 'Preset not found' });
        if (input.action !== 'vote' && row.owner !== voter)
          return send(403, { error: 'Not your preset' });
        if (input.action === 'credit') {
          db.prepare(
            'UPDATE presets SET author = ? WHERE track = ? AND id = ? AND owner = ?',
          ).run(byline, track, input.id, voter);
        } else if (input.action === 'remove') {
          const cascadedVotes = count(
            'SELECT count(*) AS n FROM votes WHERE preset = ?',
            input.id,
          );
          const removed = db
            .prepare('DELETE FROM presets WHERE id = ?')
            .run(input.id);
          if (removed.changes) {
            totalPresets = Math.max(0, totalPresets - removed.changes);
            totalVotes = Math.max(0, totalVotes - cascadedVotes);
          }
        } else if (input.up) {
          const alreadyVoted = Boolean(
            db
              .prepare('SELECT 1 FROM votes WHERE preset = ? AND voter = ?')
              .get(input.id, voter),
          );
          if (!alreadyVoted && totalVotes >= 1000000)
            return send(503, { error: 'Vote storage is full' });
          const inserted = db
            .prepare(
              'INSERT OR IGNORE INTO votes (preset, voter) VALUES (?, ?)',
            )
            .run(input.id, voter);
          if (inserted.changes) totalVotes += inserted.changes;
        } else {
          const removed = db
            .prepare('DELETE FROM votes WHERE preset = ? AND voter = ?')
            .run(input.id, voter);
          if (removed.changes)
            totalVotes = Math.max(0, totalVotes - removed.changes);
        }
      }
      return send(200, list(track, voter));
    } catch {
      return send(500, { error: 'Service unavailable' });
    }
  }
  handler.close = () => db.close();
  return handler;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const handler = createPresetHandler();
  const server = createServer(handler);
  server.requestTimeout = 15000;
  server.listen(Number(process.env.PORT || 4326), '127.0.0.1');
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.once(signal, () => server.close(() => handler.close()));
}
