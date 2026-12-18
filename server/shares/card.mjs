import { open, readFile, writeFile } from 'node:fs/promises';
import {
  normalizeCardStyle,
  paletteColors,
} from '../../src/sharing/share-palette.js';
import { downloadMedia } from './download.mjs';

export const cardSize = { width: 960, height: 480 };
const coverSize = 392;
const rgb = (hex) => Buffer.from(hex.slice(1), 'hex');
const ff = (hex) => '0x' + hex.slice(1);
const luminance = ([r, g, b]) => 299 * r + 587 * g + 114 * b;

export function cardColors(theme) {
  const { ground, surface, accent, secondary } = paletteColors(theme);
  const light = luminance(rgb(ground)) > 140000;
  return {
    ground,
    surface,
    accent,
    secondary,
    light,
    ink: light ? '#141418' : '#f4f4f6',
    muted: light ? '#545460' : '#9c9ca8',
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
    return levels.map((level) => Math.max(0.08, level / peak));
  } finally {
    await pcm.close();
  }
}

function hiResArtworkUrl(url) {
  if (typeof url !== 'string') return '';
  const upgraded = url.replace(
    /-(?:large|t\d+x\d+|badge|small|tiny)\.(jpe?g|png|webp)(\?.*)?$/i,
    '-t500x500.$1$2',
  );
  return upgraded !== url ? upgraded : '';
}

async function coverImage(file, artwork, convert) {
  if (!artwork) return;
  const candidates = [hiResArtworkUrl(artwork), artwork].filter(Boolean);
  for (const url of candidates) {
    try {
      await downloadMedia(url, file('artwork.image'), {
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
        'scale=392:392:force_original_aspect_ratio=increase:flags=lanczos,crop=392:392',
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
      // Fall back to the next URL candidate; missing art never invalidates audio.
    }
  }
  return undefined;
}

function roundedRectSdf(px, py, x, y, w, h, r) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const qx = Math.abs(px - cx) - (w * 0.5 - r);
  const qy = Math.abs(py - cy) - (h * 0.5 - r);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
}

// Exact geometric test for site/public/favicon.svg in 64x64 coordinates.
function sampleTrackControlMark(u, v) {
  if (roundedRectSdf(u, v, 0, 0, 64, 64, 10) > 0) return 0; // outside badge
  // Slider thumb (white filled circle with accent ring cutout)
  const thumbDist = Math.hypot(u - 45, v - 40);
  if (thumbDist <= 3.1) return 2; // foreground
  if (thumbDist <= 5.2) return 1; // badge accent cutout
  // Slider track cutout (M31 40 H54, stroke-width 3, round caps)
  const trackDx = Math.max(31 - u, 0, u - 54);
  if (Math.hypot(trackDx, v - 40) <= 1.6) return 1;
  // Four ascending rounded bars on the left
  const bars = [
    [5, 36, 3, 10],
    [10, 31, 3, 18],
    [15, 26, 3, 23],
    [20, 21, 3, 28],
  ];
  for (const [bx, by, bw, bh] of bars) {
    if (roundedRectSdf(u, v, bx, by, bw, bh, 1.5) <= 0) return 2;
  }
  // Cloud silhouette (union of main dome, right lobe, and rounded bottom base)
  const inBase = roundedRectSdf(u, v, 26, 30, 25, 19, 4) <= 0;
  const inDome =
    u >= 26 && v <= 49 && Math.hypot((u - 36.8) / 12.2, (v - 28.5) / 13.6) <= 1;
  const inLobe =
    u >= 36 && v <= 49 && Math.hypot((u - 50.6) / 10.6, (v - 38.6) / 10.4) <= 1;
  if (inBase || inDome || inLobe) return 2;
  return 1; // badge background
}

function gradeCoverPixel(r, g, b, palette) {
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const stops = [
    rgb(palette.ground),
    rgb(palette.surface),
    rgb(palette.accent),
    rgb(palette.ink),
  ];
  const scaled = Math.max(0, Math.min(1, lum)) * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const t = scaled - idx;
  const c0 = stops[idx];
  const c1 = stops[idx + 1];
  const tr = c0[0] + (c1[0] - c0[0]) * t;
  const tg = c0[1] + (c1[1] - c0[1]) * t;
  const tb = c0[2] + (c1[2] - c0[2]) * t;
  // Preserve subtle original detail (18%) blended with the theme duotone ramp (82%)
  return [
    Math.round(r * 0.18 + tr * 0.82),
    Math.round(g * 0.18 + tg * 0.82),
    Math.round(b * 0.18 + tb * 0.82),
  ];
}

function paint(palette, cover, bars, rawStyle) {
  const style = normalizeCardStyle(rawStyle);
  const glassFactor = style.solidPlayer ? 0 : Math.min(1.4, style.glassIntensity / 100);
  const { width, height } = cardSize;
  const pixels = Buffer.alloc(width * height * 3);
  const ground = rgb(palette.ground);
  const surface = rgb(palette.surface);
  const accent = rgb(palette.accent);
  const ink = rgb(palette.ink);
  const light = Boolean(palette.light);
  const mix = (u, v, t) => Math.round(u + (v - u) * t);
  const blend = (pos, col, alpha) => {
    const a = Math.max(0, Math.min(1, alpha));
    if (a <= 0) return;
    for (let k = 0; k < 3; k++) {
      pixels[pos + k] = Math.round(pixels[pos + k] * (1 - a) + col[k] * a);
    }
  };
  const hairline = light
    ? [mix(ground[0], ink[0], 0.14), mix(ground[1], ink[1], 0.14), mix(ground[2], ink[2], 0.14)]
    : [mix(ground[0], ink[0], 0.11), mix(ground[1], ink[1], 0.11), mix(ground[2], ink[2], 0.11)];
  const tileBg = style.solidPlayer
    ? [surface[0], surface[1], surface[2]]
    : [
        mix(ground[0], surface[0], light ? 0.92 : 0.78),
        mix(ground[1], surface[1], light ? 0.92 : 0.78),
        mix(ground[2], surface[2], light ? 0.92 : 0.78),
      ];
  const shadowColor = light ? [15, 23, 42] : [0, 0, 0];

  // Subtle desaturated cover tint only when Solid player background is OFF.
  let coverTone = null;
  if (cover && !style.solidPlayer && glassFactor > 0.05) {
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let count = 0;
    for (let cy = 16; cy < coverSize; cy += 16) {
      for (let cx = 16; cx < coverSize; cx += 16) {
        const off = (cy * coverSize + cx) * 3;
        const px = style.artworkColor
          ? gradeCoverPixel(cover[off], cover[off + 1], cover[off + 2], palette)
          : [cover[off], cover[off + 1], cover[off + 2]];
        sr += px[0];
        sg += px[1];
        sb += px[2];
        count++;
      }
    }
    if (count > 0) {
      const ar = sr / count;
      const ag = sg / count;
      const ab = sb / count;
      const gray = (ar + ag + ab) / 3;
      coverTone = [
        Math.round(gray + (ar - gray) * 0.45),
        Math.round(gray + (ag - gray) * 0.45),
        Math.round(gray + (ab - gray) * 0.45),
      ];
    }
  }

  // 1. Matte background, optional subtle cover harmony, clean drop shadow & 392x392 rounded cover
  const coverX = 44;
  const coverY = 44;
  const coverR = 18;
  for (let y = 0; y < height; y++) {
    const gradY = y / height;
    for (let x = 0; x < width; x++) {
      const pos = (y * width + x) * 3;
      const gradX = x / width;
      const baseMix = style.solidPlayer ? 0 : gradX * 0.24 + gradY * 0.12;
      for (let k = 0; k < 3; k++) {
        let c = mix(ground[k], surface[k], baseMix);
        if (coverTone) {
          const dx = (x - 240) / 560;
          const dy = (y - 240) / 380;
          const falloff = Math.max(0, 1 - Math.hypot(dx, dy));
          c = mix(
            c,
            coverTone[k],
            falloff * falloff * (light ? 0.07 : 0.1) * glassFactor,
          );
        }
        pixels[pos + k] = c;
      }

      const sdf = roundedRectSdf(x + 0.5, y + 0.5, coverX, coverY, coverSize, coverSize, coverR);
      if (sdf > 0 && sdf < 32) {
        const shadowSdf = roundedRectSdf(
          x + 0.5,
          y + 0.5 - 6,
          coverX,
          coverY,
          coverSize,
          coverSize,
          coverR,
        );
        const shadowDist = Math.max(0, shadowSdf);
        if (shadowDist < 26) {
          const s = (1 - shadowDist / 26) ** 2 * (light ? 0.16 : 0.42);
          blend(pos, shadowColor, s);
        }
      }

      if (sdf <= 0.75) {
        const alpha = Math.max(0, Math.min(1, 0.75 - sdf));
        if (cover) {
          const cx = Math.max(0, Math.min(coverSize - 1, x - coverX));
          const cy = Math.max(0, Math.min(coverSize - 1, y - coverY));
          const off = (cy * coverSize + cx) * 3;
          const col = style.artworkColor
            ? gradeCoverPixel(cover[off], cover[off + 1], cover[off + 2], palette)
            : [cover[off], cover[off + 1], cover[off + 2]];
          blend(pos, col, alpha);
        } else {
          // Restrained matte vinyl fallback when artwork is unavailable
          const dx = x - (coverX + coverSize * 0.5);
          const dy = y - (coverY + coverSize * 0.5);
          const dist = Math.hypot(dx, dy);
          let col = tileBg;
          if (dist < 156) {
            if (dist < 10) col = ground;
            else if (dist < 48) col = accent;
            else {
              const groove = Math.round(10 * Math.cos(dist * 1.4));
              col = [
                Math.max(0, Math.min(255, surface[0] + groove)),
                Math.max(0, Math.min(255, surface[1] + groove)),
                Math.max(0, Math.min(255, surface[2] + groove)),
              ];
            }
          }
          blend(pos, col, alpha);
        }
        // Glassy themed artwork sheen + specular rim when artworkGlass is enabled
        if (style.artworkGlass) {
          const ux = (x - coverX) / coverSize;
          const uy = (y - coverY) / coverSize;
          const diag = ux * 0.62 + uy * 0.78;
          if (diag < 0.44) {
            const sheen = (1 - diag / 0.44) ** 1.7 * (light ? 0.26 : 0.19);
            blend(pos, [255, 255, 255], sheen * alpha);
          } else if (diag > 0.72) {
            const tint = ((diag - 0.72) / 0.68) * 0.14;
            blend(pos, accent, tint * alpha);
          }
          if (sdf > -2.0) {
            const topGlow = Math.max(0, 1 - uy * 2.2);
            const rimCol = [
              mix(accent[0], 255, topGlow),
              mix(accent[1], 255, topGlow),
              mix(accent[2], 255, topGlow),
            ];
            blend(pos, rimCol, (0.24 + topGlow * 0.16) * alpha);
          }
        } else if (sdf > -1.25) {
          blend(pos, ink, (light ? 0.12 : 0.16) * alpha);
        }
      }
    }
  }

  // 2. Clean 1px header divider (x=484..916, y=102)
  for (let x = 484; x <= 916; x++) {
    const pos = (102 * width + x) * 3;
    for (let k = 0; k < 3; k++) pixels[pos + k] = hairline[k];
  }

  // 3. Official Track Control logo mark (38x38 at x=484, y=46, 4x4 supersampled)
  const logoX = 484;
  const logoY = 46;
  const logoSize = 38;
  const markFg = luminance(accent) > 175000 ? [18, 18, 20] : [255, 255, 255];
  for (let py = 0; py < logoSize; py++) {
    for (let px = 0; px < logoSize; px++) {
      let bgHits = 0;
      let fgHits = 0;
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 4; sx++) {
          const u = ((px + (sx + 0.5) / 4) / logoSize) * 64;
          const v = ((py + (sy + 0.5) / 4) / logoSize) * 64;
          const hit = sampleTrackControlMark(u, v);
          if (hit === 1) bgHits++;
          else if (hit === 2) fgHits++;
        }
      }
      const total = bgHits + fgHits;
      if (!total) continue;
      const pos = ((logoY + py) * width + (logoX + px)) * 3;
      const cov = total / 16;
      const fgRatio = fgHits / total;
      const col = [
        mix(accent[0], markFg[0], fgRatio),
        mix(accent[1], markFg[1], fgRatio),
        mix(accent[2], markFg[2], fgRatio),
      ];
      blend(pos, col, cov);
    }
  }

  // 4. Studio 70/30 waveform (x=484..916, horizon y=198 — crisp single-accent + muted tail, zero neon)
  const horizon = 198;
  const splitIndex = Math.round(bars.length * 0.62);
  const playedTop = accent;
  const playedBot = [
    mix(ground[0], accent[0], 0.42),
    mix(ground[1], accent[1], 0.42),
    mix(ground[2], accent[2], 0.42),
  ];
  const restTop = [
    mix(surface[0], ink[0], light ? 0.34 : 0.28),
    mix(surface[1], ink[1], light ? 0.34 : 0.28),
    mix(surface[2], ink[2], light ? 0.34 : 0.28),
  ];
  const restBot = [
    mix(ground[0], ink[0], light ? 0.14 : 0.12),
    mix(ground[1], ink[1], light ? 0.14 : 0.12),
    mix(ground[2], ink[2], light ? 0.14 : 0.12),
  ];
  for (let x = 484; x <= 916; x++) {
    const pos = (horizon * width + x) * 3;
    blend(pos, hairline, 0.7);
  }
  bars.forEach((norm, i) => {
    const bx = 484 + i * 7;
    const upH = Math.max(4, Math.round(norm * 66));
    const dnH = Math.max(2, Math.round(norm * 26));
    const topCol = i < splitIndex ? playedTop : restTop;
    const botCol = i < splitIndex ? playedBot : restBot;
    for (let dy = 1; dy <= upH; dy++) {
      const py = horizon - dy;
      for (let dx = 0; dx < 4; dx++) {
        if (dy === upH && (dx === 0 || dx === 3)) continue;
        const pos = (py * width + bx + dx) * 3;
        for (let k = 0; k < 3; k++) pixels[pos + k] = topCol[k];
      }
    }
    for (let dy = 2; dy <= dnH + 1; dy++) {
      const py = horizon + dy;
      for (let dx = 0; dx < 4; dx++) {
        if (dy === dnH + 1 && (dx === 0 || dx === 3)) continue;
        const pos = (py * width + bx + dx) * 3;
        for (let k = 0; k < 3; k++) pixels[pos + k] = botCol[k];
      }
    }
  });

  // 5. Two crisp readout tiles (Tempo + Pitch), with subtle top specular rim in glass mode
  const tiles = [
    [484, 260, 208, 122],
    [708, 260, 208, 122],
  ];
  for (const [tx, ty, tw, th] of tiles) {
    for (let y = ty - 1; y <= ty + th + 1; y++) {
      for (let x = tx - 1; x <= tx + tw + 1; x++) {
        const sdf = roundedRectSdf(x + 0.5, y + 0.5, tx, ty, tw, th, 14);
        if (sdf > 0.75) continue;
        const alpha = Math.max(0, Math.min(1, 0.75 - sdf));
        const pos = (y * width + x) * 3;
        blend(pos, tileBg, alpha);
        if (!style.solidPlayer && glassFactor > 0.05 && y === ty + 1 && x >= tx + 10 && x <= tx + tw - 10) {
          blend(pos, [255, 255, 255], (light ? 0.5 : 0.1) * glassFactor * alpha);
        }
        if (sdf > -1.15) blend(pos, hairline, alpha);
      }
    }
  }

  return pixels;
}

export async function renderCard(file, profile, track, duration, convert) {
  const palette = cardColors(profile.theme);
  const cover = await coverImage(file, track.artwork, convert);
  await writeFile(
    file('card.rgb'),
    paint(palette, cover, await envelope(file('adjusted.pcm')), profile.style),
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
  await text('Track Control', 534, 53, 24);
  await text(time, '916-text_w', 55, 22, palette.muted);
  await text('TEMPO', 506, 282, 15, palette.muted);
  await text('PITCH', 730, 282, 15, palette.muted);
  for (const [x, value] of [
    [506, tempo],
    [730, pitch],
  ])
    await text(value, x, 314, Math.min(42, Math.floor(270 / value.length)));
  await text(
    (profile.pitch === 'preserve' ? 'Preserve key' : 'Natural pitch') +
      (profile.points.length > 1 || profile.pitchPoints?.length > 1
        ? '  ·  Timeline'
        : ''),
    484,
    412,
    19,
    palette.muted,
  );
  // Render lossless poster.png for H.264 encoding (zero double-JPEG artifacts)
  // plus high-quality poster.jpg for og:image previews.
  const baseArgs = [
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
    '-update',
    '1',
  ];
  await convert([...baseArgs, file('poster.png')]);
  await convert([...baseArgs, '-q:v', '1', file('poster.jpg')]);
}
