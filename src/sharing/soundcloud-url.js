const TRACK_HOSTS = new Set([
  'soundcloud.com',
  'www.soundcloud.com',
  'm.soundcloud.com',
  'on.soundcloud.com',
]);
const RESERVED_FIRST = new Set([
  'discover',
  'search',
  'you',
  'settings',
  'upload',
  'charts',
]);
const RESERVED_SECOND = new Set([
  'sets',
  'likes',
  'reposts',
  'tracks',
  'albums',
  'popular-tracks',
]);

export function parseSoundCloudTrackUrl(value) {
  if (typeof value !== 'string' || value.length > 2048)
    return { ok: false, reason: 'invalid' };
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    !TRACK_HOSTS.has(url.hostname)
  )
    return { ok: false, reason: 'invalid' };
  const parts = url.pathname.split('/').filter(Boolean);
  const short = url.hostname === 'on.soundcloud.com';
  if (
    parts.length !== (short ? 1 : 2) ||
    parts.some((part) => !/^[\w-]+$/.test(part)) ||
    (!short && (RESERVED_FIRST.has(parts[0]) || RESERVED_SECOND.has(parts[1])))
  )
    return { ok: false, reason: 'not-track' };
  const path = '/' + parts.join('/');
  const origin = short ? 'https://on.soundcloud.com' : 'https://soundcloud.com';
  return {
    ok: true,
    short,
    path: short ? null : path,
    url: origin + path,
  };
}
