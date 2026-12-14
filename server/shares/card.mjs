import { open, readFile, writeFile } from 'node:fs/promises';
import { paletteColors } from '../../src/sharing/share-palette.js';
import { downloadMedia } from './download.mjs';

export const cardSize = { width: 960, height: 480 };
const coverSize = 392;
const rgb = (hex) => Buffer.from(hex.slice(1), 'hex');
const ff = (hex) => '0x' + hex.slice(1);
export function cardColors(theme) {
  const { ground, surface, accent, secondary } = paletteColors(theme);
  const [r, g, b] = rgb(ground);
  const light = 299 * r + 587 * g + 114 * b > 140000;
  return {
    ground,
    surface,
    accent,
    secondary,
    ink: light ? '#121214' : '#fafafa',
    muted: light ? '#36363e' : '#c6c6d0',
  };
}

// Sample the adjusted stereo audio at fixed intervals. Memory and I/O are independent of track length.
async function envelope(filename) {
  const pcm = await open(filename, 'r');
  try {
    const { size } = await pcm.stat();
    const samples = new Float32Array(4096);
    const levels = [];
    for (let i = 0; i < 60; i++) {
      const offset =
        8 * Math.max(0, Math.floor(((i + 0.5) * size) / (8 * 60)) - 1024);
      const { bytesRead } = await pcm.read(
        samples,
        0,
        samples.byteLength,
        offset,
      );
      let energy = 0;
      for (let j = 0; j < bytesRead / 4; j++) energy += samples[j] ** 2;
      levels.push(Math.sqrt(energy / Math.max(1, bytesRead / 4)));
    }
    const peak = Math.max(0.001, ...levels);
    return levels.map((level) => Math.round(3 + (41 * level) / peak));
  } finally {
    await pcm.close();
  }
}

async function coverImage(file, artwork, convert) {
  if (!artwork) return;
  try {
    await downloadMedia(artwork, file('artwork.image'), {
      maxBytes: 5 * 1024 * 1024,
      signal: AbortSignal.timeout(15000),
    });
    await convert([
      '-max_alloc',
      '67108864',
      '-protocol_whitelist',
      'file,pipe',
      '-i',
      file('artwork.image'),
      '-vf',
      'scale=392:392:force_original_aspect_ratio=increase,crop=392:392',
      '-frames:v',
      '1',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      file('cover.rgb'),
    ]);
    return await readFile(file('cover.rgb'));
  } catch {
    // Expired or missing art should never invalidate the audio.
    return undefined;
  }
}

function paint(palette, cover, bars) {
  const { width, height } = cardSize;
  const pixels = Buffer.alloc(width * height * 3);
  const ground = rgb(palette.ground),
    surface = rgb(palette.surface),
    a = rgb(palette.accent),
    b = rgb(palette.secondary);
  const mix = (u, v, t) => Math.round(u + (v - u) * t);
  const column = (x, y, h, t) => {
    for (let j = -h; j <= h; j++)
      for (let dx = 0; dx < 4; dx++) {
        if (Math.abs(j) === h && (dx === 0 || dx === 3)) continue;
        const pos = ((y + j) * width + x + dx) * 3;
        for (let k = 0; k < 3; k++) pixels[pos + k] = mix(a[k], b[k], t);
      }
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const pos = (y * width + x) * 3;
      const dx = x - 239.5,
        dy = y - 239.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const glow = Math.max(0, 1 - dist / 545) ** 2;
      const edge =
        Math.max(0, Math.abs(dx) - 176) ** 2 +
        Math.max(0, Math.abs(dy) - 176) ** 2;
      if (cover && edge <= 400) {
        const offset = ((y - 44) * coverSize + x - 44) * 3;
        cover.copy(pixels, pos, offset, offset + 3);
        continue;
      }
      for (let k = 0; k < 3; k++) {
        let color = mix(
          mix(ground[k], surface[k], (x / width) * 0.44),
          mix(a[k], b[k], y / height),
          glow * 0.84,
        );
        if (!cover && dist < 196)
          color =
            dist < 9
              ? ground[k]
              : dist < 61
                ? mix(a[k], b[k], y / height)
                : Math.round(
                    21 + 7 * Math.cos(dist * 2) + 18 * (dx / dist) ** 8,
                  );
        pixels[pos + k] = color;
      }
    }
  bars.forEach((h, i) => column(500 + 7 * i, 185, h, i / 59));
  [5, 10, 15, 8, 4].forEach((h, i) => column(500 + 7 * i, 68, h, i / 4));
  return pixels;
}

export async function renderCard(file, profile, track, duration, convert) {
  const palette = cardColors(profile.theme);
  const cover = await coverImage(file, track.artwork, convert);
  await writeFile(
    file('card.rgb'),
    paint(palette, cover, await envelope(file('adjusted.pcm'))),
  );
  const pathForFilter = (filename) =>
    filename
      .replaceAll('\\', '/')
      .replaceAll(':', '\\:')
      .replaceAll("'", "\\'");
  const font =
    process.env.SHARE_FONT_PATH ||
    (process.platform === 'win32'
      ? 'C:/Windows/Fonts/arial.ttf'
      : '/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf');
  const range = (values, suffix) => {
    const low = Math.min(...values),
      high = Math.max(...values);
    const value = (n) => String(Number(n.toFixed(3))).replace('-', '−');
    return (
      (low === high ? value(low) : value(low) + ' – ' + value(high)) + suffix
    );
  };
  const tempo = range(
    profile.points.map((p) => p.r),
    '×',
  );
  const pitch = range(
    profile.pitchPoints?.map((p) => p.k) || [profile.keyShift || 0],
    ' st',
  );
  const seconds = Math.round(duration);
  const time =
    Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const filters = [];
  async function text(value, x, y, size, color = palette.ink) {
    const filename = file('label-' + filters.length + '.txt');
    await writeFile(filename, value);
    filters.push(
      "drawtext=fontfile='" +
        pathForFilter(font) +
        "':textfile='" +
        pathForFilter(filename) +
        "':expansion=none:fontcolor=" +
        ff(color) +
        ':fontsize=' +
        size +
        ':x=' +
        x +
        ':y=' +
        y,
    );
  }
  await text('Track Control', 548, 55, 26);
  await text(time, '916-text_w', 56, 24, palette.muted);
  await text('Tempo', 500, 282, 22, palette.muted);
  await text('Pitch', 723, 282, 22, palette.muted);
  for (const [x, value] of [
    [500, tempo],
    [723, pitch],
  ])
    await text(value, x, 318, Math.min(49, Math.floor(296 / value.length)));
  await text(
    (profile.pitch === 'preserve' ? 'Preserve key' : 'Natural pitch') +
      (profile.points.length > 1 || profile.pitchPoints?.length > 1
        ? '   /   Timeline'
        : ''),
    500,
    406,
    21,
    palette.muted,
  );
  await convert([
    '-f',
    'rawvideo',
    '-video_size',
    cardSize.width + 'x' + cardSize.height,
    '-pix_fmt',
    'rgb24',
    '-i',
    file('card.rgb'),
    '-vf',
    filters.join(','),
    '-frames:v',
    '1',
    '-q:v',
    '2',
    '-update',
    '1',
    file('poster.jpg'),
  ]);
}
