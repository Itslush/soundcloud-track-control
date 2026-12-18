import { isPalette, paletteColors } from '../../src/sharing/share-palette.js';
import { cardSize } from './card.mjs';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createShareStore, parseRenderCode } from './store.mjs';
import { ServiceError } from '../errors.mjs';
import config from '../../scripts/config.cjs';

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
const base = '/soundcloud-tempo-control/';
export const EMBED_RATE_LIMIT_MS = 5 * 60 * 1000;
const SOUNDCLOUD_ORIGINS = new Set([
  'https://soundcloud.com',
  'https://m.soundcloud.com',
]);

function formatWait(seconds) {
  const s = Math.max(1, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
}
export function embedHtml({ id, data, publicOrigin, siteUrl }) {
  const media = `${publicOrigin}${base}media/${id}`;
  const profile = parseRenderCode(data.code);
  const isSet = Array.isArray(profile.tracks);
  const website = new URL(isSet ? 'set/' : 'share/', siteUrl);
  if (isSet) website.searchParams.set('render', id);
  if (isSet && isPalette(data.theme))
    website.searchParams.set('palette', data.theme);
  website.hash = (isSet ? 'scs=' : 'sct=') + data.code;
  const tracks = isSet ? profile.tracks : [profile];
  const range = (values, unit) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    return min === max ? `${min}${unit}` : `${min}${unit} to ${max}${unit}`;
  };
  const tempo = range(
    tracks.flatMap((track) => track.points.map((point) => point.r)),
    '×',
  );
  const semitone = range(
    tracks.flatMap(
      (track) =>
        track.pitchPoints?.map((point) => point.k) || [track.keyShift ?? 0],
    ),
    ' st',
  );
  const adjustments = `Tempo: ${tempo}${tracks.some((track) => track.points.length > 1) ? ' timeline' : ''} · Semitone: ${semitone}${tracks.some((track) => track.pitchPoints) ? ' timeline' : ''}`;
  const mode = isSet
    ? `${tracks.length} tracks · Crossfade: ${range(profile.overlaps, ' s')}`
    : profile.pitch === 'preserve'
      ? 'Preserve key'
      : 'Natural pitch';
  const title = escape(data.title);
  const { accent } = paletteColors(data.theme);
  const { width, height } =
    !isSet && isPalette(data.theme) ? cardSize : { width: 640, height: 640 };
  const clean = (value) =>
    String(value)
      .replace(/\s+/gu, ' ')
      .trim()
      .slice(0, 125)
      .replace(/[<>@]/g, '')
      .replace(/[\\*_~|`[\]()#]/g, '\\$&')
      .replace(/:\/\//g, ':\u200b//');
  const component = {
    type: 17,
    accent_color: parseInt(accent.slice(1), 16),
    components: [
      {
        type: 10,
        content:
          '## ' + clean(data.title) + '\n' + clean(data.artist) + ' · ' + mode,
      },
      {
        type: 12,
        items: [{ media: { url: media + '.mp4' }, description: adjustments }],
      },
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 5,
            label: isSet ? 'Open set' : 'Open in Track Control',
            url: publicOrigin + base + 'listen/' + id,
          },
        ],
      },
    ],
  };
  const payload = JSON.stringify({ component }).replaceAll('<', '\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<meta name="theme-color" content="${accent}">
<script id="discord:component-embed" type="application/json">${payload}</script>
<meta property="og:type" content="video.other"><meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(data.artist)} · ${escape(mode)} · ${escape(adjustments)}">
<meta property="og:url" content="${publicOrigin}${base}listen/${id}">
<meta property="og:image" content="${media}.jpg"><meta property="og:image:width" content="${width}"><meta property="og:image:height" content="${height}">
<meta property="og:video" content="${media}.mp4"><meta property="og:video:secure_url" content="${media}.mp4">
<meta property="og:video:type" content="video/mp4"><meta property="og:video:width" content="${width}"><meta property="og:video:height" content="${height}">
<meta name="twitter:card" content="player"><meta name="twitter:player:stream" content="${media}.mp4"><meta name="twitter:player:stream:content_type" content="video/mp4">
</head><body><a href="${escape(website.href)}">Open shared ${isSet ? 'set' : 'track'}</a><script>location.replace(${JSON.stringify(website.href).replaceAll('<', '\\u003c')})</script></body></html>`;
}

function send(response, status, body, type = 'application/json') {
  const text = type === 'application/json' ? JSON.stringify(body) : body;
  response.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': 'no-store',
  });
  response.end(response.req.method === 'HEAD' ? undefined : text);
}

export function createSharesApp({
  store,
  publicOrigin,
  siteUrl = config.readConfig().siteUrl,
  trustProxy = false,
}) {
  const allowedOrigin = new URL(siteUrl).origin;
  const allowedOrigins = new Set([allowedOrigin, ...SOUNDCLOUD_ORIGINS]);
  const limits = new Map();
  const app = createServer(async (request, response) => {
    const reqOrigin = request.headers.origin;
    const corsOrigin =
      reqOrigin && allowedOrigins.has(reqOrigin) ? reqOrigin : allowedOrigin;
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Access-Control-Allow-Origin', corsOrigin);
    response.setHeader('Access-Control-Expose-Headers', 'Retry-After');
    response.setHeader('Vary', 'Origin');
    try {
      const url = new URL(request.url, publicOrigin);
      const route = url.pathname;
      if (reqOrigin && !allowedOrigins.has(reqOrigin))
        throw new ServiceError(403, 'Request origin is not allowed.');
      if (
        request.method === 'OPTIONS' &&
        (route === base + 'api/shares' ||
          new RegExp(`^${base}api/shares/[a-f0-9]{32}/?$`).test(route))
      ) {
        response.setHeader('Access-Control-Allow-Methods', 'POST, GET');
        response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        return send(response, 204, '');
      }
      if (request.method === 'POST' && route === base + 'api/shares') {
        const contentType = String(request.headers['content-type'] || '')
          .split(';')[0]
          .trim()
          .toLowerCase();
        if (
          !reqOrigin ||
          !allowedOrigins.has(reqOrigin) ||
          contentType !== 'application/json'
        )
          throw new ServiceError(
            403,
            'Create links from SoundCloud or the shared-track page.',
          );
        const peer = request.socket.remoteAddress;
        const forwarded = request.headers['x-real-ip'];
        const ip =
          trustProxy &&
          ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer) &&
          typeof forwarded === 'string' &&
          isIP(forwarded)
            ? forwarded
            : peer;
        const now = Date.now();
        for (const [key, item] of limits)
          if (item.until <= now) limits.delete(key);
        if (!limits.has(ip) && limits.size >= 2048)
          throw new ServiceError(503, 'Sharing is busy. Try again later.');
        const existingLimit = limits.get(ip);
        if (existingLimit && existingLimit.until > now) {
          const waitSec = Math.max(
            1,
            Math.ceil((existingLimit.until - now) / 1000),
          );
          response.setHeader('Retry-After', String(waitSec));
          throw new ServiceError(
            429,
            `Rate limited to 1 embed every 5 minutes. Try again in ${formatWait(waitSec)}.`,
            { retryAfter: waitSec },
          );
        }
        const reservation = { until: now + EMBED_RATE_LIMIT_MS };
        limits.set(ip, reservation);
        let created = false;
        try {
          let body = '';
          for await (const chunk of request) {
            body += chunk.toString('utf8');
            if (Buffer.byteLength(body) > 20000)
              throw new ServiceError(413, 'Sharing settings are too large.');
          }
          let value;
          try {
            value = JSON.parse(body);
          } catch {
            throw new ServiceError(400, 'Invalid sharing request.');
          }
          if (value?.publish !== true)
            throw new ServiceError(
              400,
              'Confirm that this audio may be published.',
            );
          const data = await store.create(
            value.code,
            value.theme,
            value.style,
          );
          created = true;
          return send(
            response,
            data.state === 'ready' ? 200 : 202,
            publicStatus(data.id, data),
          );
        } finally {
          if (!created && limits.get(ip) === reservation) limits.delete(ip);
        }
      }
      const match = new RegExp(
        `^${base}(api/shares|listen)/([a-f0-9]{32})/?$`,
      ).exec(route);
      if (match && ['GET', 'HEAD'].includes(request.method)) {
        const data = await store.read(match[2]);
        if (match[1] === 'api/shares')
          return send(response, 200, publicStatus(match[2], data));
        if (data.state !== 'ready')
          throw new ServiceError(409, 'This track is not ready to share.');
        return send(
          response,
          200,
          embedHtml({ id: match[2], data, publicOrigin, siteUrl }),
          'text/html; charset=utf-8',
        );
      }
      throw new ServiceError(404, 'Link not found.');
    } catch (error) {
      if (response.headersSent || response.destroyed) return response.destroy();
      send(response, error instanceof ServiceError ? error.status : 500, {
        error:
          error instanceof ServiceError
            ? error.message
            : 'Sharing is unavailable. Try again later.',
        ...(error instanceof ServiceError && error.retryAfter
          ? { retryAfter: error.retryAfter }
          : {}),
      });
    }
  });
  function publicStatus(id, data) {
    return {
      id,
      state: data.state,
      expires: data.expires,
      ...(data.state === 'ready'
        ? {
            url: `${publicOrigin}${base}listen/${id}`,
            ...(data.title ? { title: data.title } : {}),
            ...(isPalette(data.theme) ? { theme: data.theme } : {}),
          }
        : {}),
      ...(data.state === 'failed' ? { error: data.error } : {}),
    };
  }
  app.requestTimeout = 15000;
  app.headersTimeout = 10000;
  return app;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const store = await createShareStore(
    process.env.SHARE_ROOT || '/var/lib/tempo-shares',
  );
  const app = createSharesApp({
    store,
    publicOrigin: process.env.SHARE_ORIGIN,
    trustProxy: true,
  });
  app.listen(Number(process.env.PORT || 4324), '127.0.0.1');
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.on(signal, () => {
      store.close();
      app.close();
    });
}
