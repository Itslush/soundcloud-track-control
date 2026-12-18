import { spawn } from 'node:child_process';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSoundCloud } from '../soundcloud.mjs';
import { renderPcm, SAMPLE_RATE, MAX_SOURCE_SECONDS } from './audio.mjs';
import { downloadMedia } from './download.mjs';
import { renderSet } from './set-worker.mjs';
import { renderCard } from './card.mjs';
import {
  planEmbedEncoding,
  fitEmbedToLimit,
  MAX_EMBED_BYTES,
} from './embed-budget.mjs';

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
export function runFfmpeg(args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      ffmpeg,
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-nostdin',
        '-threads',
        '1',
        '-filter_threads',
        '1',
        ...args,
      ],
      {
        windowsHide: true,
        stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'],
      },
    );
    let detail = '';
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve();
    };
    const timer = setTimeout(() => child.kill('SIGKILL'), 180000);
    if (input)
      pipeline(
        Readable.from(input, { objectMode: false, highWaterMark: 128 * 1024 }),
        child.stdin,
      ).catch((error) => {
        if (
          error?.code === 'EPIPE' ||
          error?.code === 'ERR_STREAM_PREMATURE_CLOSE'
        )
          return;
        child.kill('SIGKILL');
        finish(error);
      });
    child.stderr.on('data', (chunk) => {
      detail = (detail + chunk).slice(-2000);
    });
    child.once('error', (error) => finish(error));
    child.once('close', (code) => {
      if (code === 0) finish();
      else finish(new Error('Audio conversion failed: ' + detail));
    });
  });
}

export async function render(directory, resolve = createSoundCloud().resolve) {
  const file = (name) => path.join(directory, name);
  const profile = JSON.parse(await readFile(file('profile.json'), 'utf8'));
  if (profile.tracks) return renderSet(directory, profile, runFfmpeg, resolve);
  const track = await resolve(
    'https://soundcloud.com' + profile.track,
    AbortSignal.timeout(35000),
  );
  if (
    track.preview ||
    track.duration > MAX_SOURCE_SECONDS ||
    Math.abs(track.duration - profile.duration) >
      Math.max(2, track.duration * 0.01)
  )
    throw new Error(
      'A full track matching this timeline is required, up to 15 minutes.',
    );
  await downloadMedia(track.stream, file('source.audio'), {
    hls: track.format === 'hls',
    signal: AbortSignal.timeout(120000),
  });
  await runFfmpeg([
    '-protocol_whitelist',
    'file,pipe',
    '-format_whitelist',
    'aac,mp3,mpegts,mov,ogg,flac',
    '-i',
    file('source.audio'),
    '-map',
    '0:a:0',
    '-vn',
    '-t',
    String(MAX_SOURCE_SECONDS + 1),
    '-ac',
    '2',
    '-ar',
    String(SAMPLE_RATE),
    '-f',
    'f32le',
    file('source.pcm'),
  ]);
  const duration = await renderPcm(
    file('source.pcm'),
    file('adjusted.pcm'),
    profile,
  );
  await renderCard(file, profile, track, duration, runFfmpeg);
  const plan = planEmbedEncoding({ durationSeconds: duration, isSet: false });
  await runFfmpeg([
    '-loop',
    '1',
    '-framerate',
    String(plan.fps),
    '-i',
    file('poster.png'),
    '-f',
    'f32le',
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '2',
    '-i',
    file('adjusted.pcm'),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c:v',
    'libx264',
    '-threads',
    '1',
    '-preset',
    plan.preset,
    '-tune',
    'stillimage',
    '-crf',
    String(plan.crf),
    '-g',
    String(plan.gop),
    '-maxrate',
    `${plan.videoMaxKbps}k`,
    '-bufsize',
    `${plan.videoBufKbps}k`,
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    `${plan.audioKbps}k`,
    '-t',
    String(duration),
    '-movflags',
    '+faststart',
    file('audio.mp4'),
  ]);
  await fitEmbedToLimit({
    inputPath: file('audio.mp4'),
    tempPath: file('audio.fit.mp4'),
    durationSeconds: duration,
    isSet: false,
    maxBytes: MAX_EMBED_BYTES,
    runFfmpeg,
  });
  await writeFile(
    file('result.json'),
    JSON.stringify({ title: track.title, artist: track.artist, duration }),
  );
}

export function publicWorkerError(error) {
  const text = String(error?.message || '');
  if (/conversion failed/i.test(text))
    return 'The audio could not be converted. Try another track.';
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError')
    return 'Track download timed out. Try again.';
  if (
    !error?.code &&
    text &&
    text.length <= 200 &&
    !/[\\/]|\b(?:ENOENT|EACCES|EPIPE|ENOSPC|EMFILE|EISDIR)\b/.test(text) &&
    /^(?:A full track|The (?:audio|rendered)|SoundCloud |Unsupported audio|This stream|Too many audio|Adjusted |Track |Enter a |Use a |Preview )/.test(
      text,
    )
  )
    return text;
  return 'Rendering failed. Try another track.';
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  render(process.argv[2]).catch(async (error) => {
    const message = publicWorkerError(error);
    await writeFile(
      path.join(process.argv[2], 'error.json'),
      JSON.stringify({ error: message }),
    ).catch(() => {});
    process.exitCode = 1;
  });
}
