import { rename, rm, stat } from 'node:fs/promises';

export const MAX_EMBED_BYTES = 48 * 1024 * 1024;
export const TARGET_EMBED_BYTES = Math.floor(46.5 * 1024 * 1024);

/**
 * Pick sample rate & channel count that maximize perceptual AAC clarity at a
 * given bitrate instead of starving 44.1 kHz stereo.
 */
export function selectAudioProfile(kbps) {
  const rate = Math.max(20, Math.min(192, Math.floor(Number(kbps) || 64)));
  if (rate >= 72) return { kbps: rate, sampleRate: 44100, channels: 2 };
  if (rate >= 40) return { kbps: rate, sampleRate: 32000, channels: 2 };
  return { kbps: rate, sampleRate: 24000, channels: 1 };
}

/**
 * Audio-first bitrate and video encoding planner for Discord's 48 MiB limit.
 * Keeps audio at the highest transparent AAC bitrate that fits the duration,
 * squeezing video resolution/FPS/CRF before ever reducing audio fidelity.
 */
export function planEmbedEncoding({
  durationSeconds,
  isSet = false,
  targetBytes = TARGET_EMBED_BYTES,
}) {
  const safeDuration = Math.max(1, Number(durationSeconds) || 1);
  // Reserve ~1.5% + 256 KiB for MP4 container atoms and VBR variance.
  const payloadBytes = Math.max(
    128 * 1024,
    Math.floor(targetBytes * 0.985) - 256 * 1024,
  );
  const totalKbps = Math.floor((payloadBytes * 8) / (safeDuration * 1000));

  // Minimum video headroom needed so visuals stay clean while audio comes first.
  const minVideoKbps = isSet ? 48 : 16;
  const preferredAudio =
    totalKbps >= 192 + minVideoKbps + 24
      ? 192
      : totalKbps >= 160 + minVideoKbps + 16
        ? 160
        : totalKbps >= 128 + minVideoKbps + 12
          ? 128
          : totalKbps >= 96 + minVideoKbps + 8
            ? 96
            : Math.max(24, totalKbps - minVideoKbps);

  const availableVideoKbps = Math.max(
    minVideoKbps,
    totalKbps - preferredAudio - 8,
  );

  // Single-track embeds are static studio cards: huge GOP + stillimage tune keeps
  // a sharp CRF 19 video stream tiny (~150 KiB) while preserving crisp text & artwork.
  if (!isSet) {
    const tight = availableVideoKbps < 80;
    const videoMaxKbps = Math.min(tight ? 64 : 280, availableVideoKbps);
    return {
      audioKbps: preferredAudio,
      videoMaxKbps,
      videoBufKbps: Math.max(96, videoMaxKbps * 2),
      fps: 1,
      gop: 600,
      crf: tight ? 24 : 19,
      preset: 'medium',
      size: 640,
    };
  }

  // Multi-track sets animate artwork wipes during crossfades; trade video FPS/CRF/size
  // before ever compromising audio bitrate.
  const tight = availableVideoKbps < 120;
  const veryTight = availableVideoKbps < 75;
  const videoMaxKbps = Math.min(
    veryTight ? 64 : tight ? 110 : 280,
    availableVideoKbps,
  );
  return {
    audioKbps: preferredAudio,
    videoMaxKbps,
    videoBufKbps: Math.max(96, videoMaxKbps * 2),
    fps: veryTight ? 2 : 4,
    gop: veryTight ? 120 : 240,
    crf: veryTight ? 34 : tight ? 31 : 28,
    preset: 'fast',
    size: veryTight ? 480 : 640,
  };
}

/**
 * Post-encode safety net: if the rendered MP4 still exceeds Discord's 48 MiB cap,
 * first re-compress ONLY the video stream (`-c:a copy`, zero audio degradation)
 * across 480p -> 360p -> 240p still-video tiers, and only if the audio stream
 * itself exceeds the cap, fit audio using sample-rate/channel-adapted AAC with
 * a closed-loop overshoot retry down to 20 kbps mono so renders fit reliably.
 */
export async function fitEmbedToLimit({
  inputPath,
  tempPath,
  durationSeconds,
  isSet = false,
  maxBytes = MAX_EMBED_BYTES,
  targetBytes = TARGET_EMBED_BYTES,
  runFfmpeg,
}) {
  let currentSize = (await stat(inputPath)).size;
  if (currentSize <= maxBytes) return { size: currentSize, passes: 0 };

  const safeDuration = Math.max(1, Number(durationSeconds) || 1);
  // Video-only compression passes preserve the encoded audio stream bit-for-bit.
  const videoOnlyPasses = [
    { size: 480, crf: 34, fps: isSet ? 2 : 1, maxKbps: isSet ? 48 : 20, gop: 600, still: !isSet },
    { size: 360, crf: 38, fps: 1, maxKbps: isSet ? 28 : 12, gop: 600, still: !isSet },
    { size: 240, crf: 42, fps: 1, maxKbps: isSet ? 16 : 8, gop: 900, still: true },
  ];
  let passes = 0;
  try {
    for (const pass of videoOnlyPasses) {
      passes++;
      await runFfmpeg([
        '-y',
        '-i',
        inputPath,
        '-map',
        '0:v:0',
        '-map',
        '0:a:0',
        '-vf',
        `scale=${isSet ? `${pass.size}:${pass.size}` : `${pass.size}:-2`}:flags=lanczos,fps=${pass.fps}`,
        '-c:v',
        'libx264',
        '-threads',
        '1',
        '-preset',
        'medium',
        ...(pass.still ? ['-tune', 'stillimage'] : []),
        '-crf',
        String(pass.crf),
        '-g',
        String(pass.gop),
        '-maxrate',
        `${pass.maxKbps}k`,
        '-bufsize',
        `${pass.maxKbps * 2}k`,
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'copy',
        '-movflags',
        '+faststart',
        tempPath,
      ]);
      await rename(tempPath, inputPath);
      currentSize = (await stat(inputPath)).size;
      if (currentSize <= maxBytes) return { size: currentSize, passes };
    }

    // Audio compression (only when audio alone exceeds the 48 MiB budget even at 240p video).
    const finalPassVideoKbps = isSet ? 16 : 8;
    const reservedVideoBytes =
      Math.ceil((finalPassVideoKbps * 1000 * safeDuration) / 8) + 384 * 1024;
    const audioBudgetBytes = Math.max(
      192 * 1024,
      targetBytes - reservedVideoBytes,
    );
    let profile = selectAudioProfile(
      Math.floor((audioBudgetBytes * 8) / (safeDuration * 1000)),
    );

    const encodeAudioPass = async (audioProfile) => {
      passes++;
      await runFfmpeg([
        '-y',
        '-i',
        inputPath,
        '-map',
        '0:v:0',
        '-map',
        '0:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        `${audioProfile.kbps}k`,
        '-ar',
        String(audioProfile.sampleRate),
        '-ac',
        String(audioProfile.channels),
        '-movflags',
        '+faststart',
        tempPath,
      ]);
      await rename(tempPath, inputPath);
      currentSize = (await stat(inputPath)).size;
    };

    await encodeAudioPass(profile);

    // Closed-loop overshoot safety pass: if AAC VBR variance still exceeded maxBytes,
    // scale bitrate proportionally using measured output size.
    if (currentSize > maxBytes && profile.kbps > 20) {
      const ratio = (targetBytes / currentSize) * 0.94;
      profile = selectAudioProfile(Math.min(profile.kbps - 4, Math.floor(profile.kbps * ratio)));
      await encodeAudioPass(profile);
    }

    if (currentSize > maxBytes) {
      throw new Error('The rendered file exceeds the sharing limit.');
    }
    return {
      size: currentSize,
      passes,
      audioKbps: profile.kbps,
      sampleRate: profile.sampleRate,
      channels: profile.channels,
    };
  } finally {
    await rm(tempPath, { force: true }).catch(() => {});
  }
}
