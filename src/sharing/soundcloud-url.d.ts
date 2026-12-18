export type ParsedSoundCloudTrackUrl =
  | { ok: true; short: boolean; path: string | null; url: string }
  | { ok: false; reason: 'invalid' | 'not-track' };

export function parseSoundCloudTrackUrl(
  value: string,
): ParsedSoundCloudTrackUrl;
