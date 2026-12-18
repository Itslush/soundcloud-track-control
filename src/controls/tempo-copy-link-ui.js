import { writeRawClipboardText } from '../sharing/clipboard.js';
import {
  APPEARANCE_KEYS,
  savedSitePalette,
} from '../appearance/soundcloud-themes.js';
import { normalizeCardStyle } from '../sharing/share-palette.js';

const EMBED_COOLDOWN_MS = 5 * 60 * 1000;
const COOLDOWN_KEY = 'soundcloud.tempo.embedCooldownUntil';
const POLL_MS = 3000;
const RENDER_DEADLINE_MS = 16 * 60 * 1000;
const CLIPBOARD_ERROR = 'Could not copy. Allow clipboard access and try again.';

function formatSemitones(value) {
  const clean = Number.isFinite(value) ? Math.round(value * 10) / 10 : 0;
  if (clean === 0) return '0 st';
  return `${clean > 0 ? '+' : ''}${clean} st`;
}

function formatWait(seconds) {
  const s = Math.max(1, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
}

function readCooldownUntil() {
  try {
    const raw = Number(window.localStorage?.getItem(COOLDOWN_KEY));
    return Number.isFinite(raw) && raw > Date.now() ? raw : 0;
  } catch {
    return 0;
  }
}

function writeCooldownUntil(until) {
  try {
    if (until > Date.now()) {
      window.localStorage?.setItem(COOLDOWN_KEY, String(Math.ceil(until)));
    } else {
      window.localStorage?.removeItem(COOLDOWN_KEY);
    }
  } catch {}
}

function readThemePalette() {
  try {
    return savedSitePalette(window.localStorage);
  } catch {
    return undefined;
  }
}

function readCardStyle() {
  try {
    const s = window.localStorage;
    if (!s) return undefined;
    const rawIntensity = s.getItem(APPEARANCE_KEYS.glassIntensity);
    return normalizeCardStyle({
      solidPlayer: s.getItem(APPEARANCE_KEYS.solidPlayer) === 'true',
      artworkGlass: s.getItem(APPEARANCE_KEYS.artworkGlass) === 'true',
      artworkColor: s.getItem(APPEARANCE_KEYS.artworkColor) === 'true',
      glassStyle: s.getItem(APPEARANCE_KEYS.glassStyle) || 'crystal',
      glassIntensity: rawIntensity === null ? 100 : Number(rawIntensity),
    });
  } catch {
    return undefined;
  }
}

function currentTrackTitle(trackKey) {
  try {
    const el = document.querySelector(
      '.playControls .playbackSoundBadge__titleLink',
    );
    const text = (el?.getAttribute('title') || el?.textContent || '').trim();
    if (text) return text;
  } catch {}
  return (
    String(trackKey || '')
      .split('/')
      .filter(Boolean)
      .pop() || ''
  );
}

function formatDiscordMasked(href, title, siteRoot) {
  const base = (
    siteRoot || 'https://itslush.github.io/soundcloud-track-control/'
  ).replace(/^https?:\/\//, '');
  const clean = String(title || '')
    .replace(/[\r\n]+/g, ' ')
    .replaceAll('[', '(')
    .replaceAll(']', ')')
    .trim();
  const label = clean ? `${base}${clean}` : base;
  return `[${label}](${href})`;
}

export function initCopyLinkMenu({
  root,
  playback,
  services,
  actions,
  website,
  onOpen,
}) {
  const button = root.querySelector('.copy-song-link');
  const menu = root.querySelector('#copy-link-menu');
  const badge = root.querySelector('#copy-link-badge');
  const tempoBtn = root.querySelector('#copy-link-tempo');
  const tempoSub = root.querySelector('#copy-link-tempo-sub');
  const embedBtn = root.querySelector('#copy-link-embed');
  const embedLabel = root.querySelector('#copy-link-embed-label');
  const embedSub = root.querySelector('#copy-link-embed-sub');
  const embedBox = root.querySelector('#copy-link-embed-box');
  const embedStatus = root.querySelector('#copy-link-embed-status');
  const embedCopyBtn = root.querySelector('#copy-link-embed-copy');
  const embedUrlEl = root.querySelector('#copy-link-embed-url');
  const defaultBtn = root.querySelector('#copy-link-default');
  if (!button || !menu || !tempoBtn || !defaultBtn) {
    return { close() {}, syncIfOpen() {}, dispose() {} };
  }

  const shareApiBase =
    services?.shareApiBase ??
    (typeof __TEMPO_SHARE_API__ === 'string' ? __TEMPO_SHARE_API__ : '');
  const siteRoot =
    website ||
    services?.website ||
    (typeof __TEMPO_WEBSITE__ === 'string' ? __TEMPO_WEBSITE__ : '');

  let open = false;
  let feedbackTimer = 0;
  let cooldownTimer = 0;
  let pollTimer = 0;
  let cooldownUntil = readCooldownUntil();
  let rendering = false;
  let renderEpoch = 0;
  let renderController = null;
  let statusText = '';
  let statusState = '';
  let readyEmbed = null;

  function activeTrackKey() {
    return actions.currentTrackKey?.() || playback.trackKey || '';
  }

  function resolveShareInfo() {
    const key = activeTrackKey();
    if (!key) return { original: '', siteLink: '', code: '', apiUrl: '' };
    const original = `https://soundcloud.com${key}`;
    const siteLink = services.timeline?.shareLink?.(original, true) || original;
    let code = '';
    try {
      const parsed = new URL(siteLink);
      if (parsed.hash.startsWith('#sct=')) code = parsed.hash.slice(5);
      else if (parsed.searchParams.has('sct'))
        code = parsed.searchParams.get('sct') || '';
    } catch {}
    let apiUrl = '';
    if (code && shareApiBase) {
      try {
        apiUrl = new URL('api/shares', shareApiBase).href;
      } catch {}
    }
    return { original, siteLink, code, apiUrl };
  }

  function cooldownRemainingSec() {
    const rem = Math.ceil((cooldownUntil - Date.now()) / 1000);
    if (rem <= 0) {
      if (cooldownUntil) {
        cooldownUntil = 0;
        writeCooldownUntil(0);
      }
      return 0;
    }
    return rem;
  }

  function setCooldown(untilMs) {
    const next = Math.max(cooldownUntil, untilMs);
    if (next <= Date.now()) return;
    cooldownUntil = next;
    writeCooldownUntil(cooldownUntil);
    syncCooldownTicker();
    syncMenuState();
  }

  function stopCooldownTicker() {
    if (cooldownTimer) {
      clearInterval(cooldownTimer);
      cooldownTimer = 0;
    }
  }

  function syncCooldownTicker() {
    if (!open || cooldownRemainingSec() <= 0) {
      stopCooldownTicker();
      return;
    }
    if (!cooldownTimer) {
      cooldownTimer = setInterval(() => {
        if (!open || cooldownRemainingSec() <= 0) {
          stopCooldownTicker();
        }
        syncMenuState();
      }, 1000);
    }
  }

  function setEmbedStatus(text, state = '') {
    statusText = text;
    statusState = state;
    syncMenuState();
  }

  function syncMenuState() {
    const { original, code, apiUrl } = resolveShareInfo();
    const hasTrack = Boolean(original);
    const canEmbed = Boolean(hasTrack && code && apiUrl);
    const waitSec = cooldownRemainingSec();
    tempoBtn.disabled = !hasTrack;
    defaultBtn.disabled = !hasTrack;

    if (embedBtn) {
      embedBtn.hidden = hasTrack && !apiUrl;
      embedBtn.disabled = !canEmbed || rendering || waitSec > 0;
      if (embedLabel) {
        embedLabel.textContent = rendering
          ? 'Rendering Discord embed…'
          : waitSec > 0
            ? `Render Discord embed (${formatWait(waitSec)})`
            : 'Render Discord embed';
      }
      if (embedSub) {
        embedSub.textContent = rendering
          ? 'Processing audio & card in background'
          : waitSec > 0
            ? `Rate limited · 1 embed per 5 min (${formatWait(waitSec)} left)`
            : 'Render playable MP4 embed here (1 / 5 min)';
      }
    }

    if (embedBox && embedStatus) {
      const showBox = Boolean(statusText || readyEmbed);
      embedBox.hidden = !showBox;
      embedStatus.textContent = statusText;
      if (statusState) embedStatus.dataset.state = statusState;
      else delete embedStatus.dataset.state;
      if (embedCopyBtn && embedUrlEl) {
        embedCopyBtn.hidden = !readyEmbed;
        embedUrlEl.textContent = readyEmbed?.href || '';
      }
    }

    if (!hasTrack) {
      if (badge) badge.textContent = 'No track';
      if (tempoSub) tempoSub.textContent = 'Play a track to copy its link';
      if (open) positionMenu();
      return;
    }
    const rateLabel = actions.formatRate
      ? actions.formatRate(playback.rate)
      : `${playback.rate}×`;
    const shift = services.timeline?.keyShift?.() ?? playback.keyShift ?? 0;
    const pitchLabel = formatSemitones(shift);
    const hasCustom =
      Math.abs((playback.rate ?? 1) - 1) > 0.0005 || Math.abs(shift) > 0.0005;
    if (badge) badge.textContent = `${rateLabel} · ${pitchLabel}`;
    if (tempoSub) {
      tempoSub.textContent = hasCustom
        ? `Site link with ${rateLabel} & ${pitchLabel}`
        : `Site link with active tempo (${rateLabel})`;
    }
    if (open) positionMenu();
  }

  function positionMenu() {
    if (!open) return;
    const rect = button.getBoundingClientRect();
    const menuWidth = Math.min(
      Math.max(menu.offsetWidth || 256, 244),
      Math.max(200, window.innerWidth - 20),
    );
    const menuHeight = Math.max(menu.offsetHeight || 200, 140);
    const margin = 10;
    const left = Math.max(
      margin,
      Math.min(window.innerWidth - menuWidth - margin, rect.right - menuWidth),
    );
    const above = rect.top - menuHeight - 10;
    const top =
      above >= margin
        ? above
        : Math.max(
            margin,
            Math.min(window.innerHeight - menuHeight - margin, rect.bottom + 8),
          );
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
  }

  function close(restoreFocus = false) {
    if (!open) return;
    open = false;
    stopCooldownTicker();
    menu.hidden = true;
    menu.hidePopover?.();
    button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) button.focus();
  }

  function openMenu() {
    if (button.disabled) return;
    onOpen?.();
    cooldownUntil = Math.max(cooldownUntil, readCooldownUntil());
    open = true;
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    if (menu.showPopover && !menu.matches(':popover-open')) {
      try {
        menu.showPopover();
      } catch {}
    }
    syncMenuState();
    syncCooldownTicker();
    if (!tempoBtn.disabled) tempoBtn.focus();
  }

  function flashButton(state, message) {
    clearTimeout(feedbackTimer);
    button.dataset.feedback = state;
    button.title = message;
    actions.announce?.(message);
    feedbackTimer = setTimeout(() => {
      if (rendering) {
        button.dataset.feedback = 'rendering';
        button.title = 'Rendering Discord embed…';
      } else {
        delete button.dataset.feedback;
        button.title = 'Copy song link';
      }
    }, 1800);
  }

  async function copy(withTempo) {
    const key = activeTrackKey();
    const { original, siteLink } = resolveShareInfo();
    if (!key || !original) return;
    const url = withTempo ? siteLink : original;
    const ok = await writeRawClipboardText(url);
    close(true);
    if (key !== activeTrackKey()) return;
    if (ok) {
      flashButton(
        'copied',
        withTempo && url !== original
          ? 'Song link copied with tempo'
          : 'Song link copied',
      );
    } else {
      flashButton('error', CLIPBOARD_ERROR);
    }
  }

  async function copyReadyEmbed() {
    if (!readyEmbed?.masked) return;
    const ok = await writeRawClipboardText(readyEmbed.masked);
    if (ok) {
      setEmbedStatus('Discord embed link copied.', 'ready');
      flashButton('copied', 'Discord embed link copied.');
    } else {
      setEmbedStatus(CLIPBOARD_ERROR, 'error');
      flashButton('error', CLIPBOARD_ERROR);
    }
  }

  function stopPolling() {
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = 0;
    }
    if (renderController) {
      try {
        renderController.abort();
      } catch {}
      renderController = null;
    }
  }

  async function startInlineEmbedRender() {
    if (rendering) return;
    const waitSec = cooldownRemainingSec();
    if (waitSec > 0) {
      setEmbedStatus(
        `Rate limited: 1 embed per 5 minutes. Try again in ${formatWait(waitSec)}.`,
        'error',
      );
      syncCooldownTicker();
      return;
    }
    const { original, code, apiUrl } = resolveShareInfo();
    if (!original || !code || !apiUrl) {
      setEmbedStatus('Embed rendering is unavailable for this track.', 'error');
      return;
    }

    stopPolling();
    const epoch = ++renderEpoch;
    const api = new URL(apiUrl);
    const trackKey = activeTrackKey();
    const fallbackTitle = currentTrackTitle(trackKey);
    const theme = readThemePalette();
    const deadline = Date.now() + RENDER_DEADLINE_MS;
    renderController = new AbortController();
    const signal = renderController.signal;

    rendering = true;
    readyEmbed = null;
    button.dataset.feedback = 'rendering';
    button.title = 'Rendering Discord embed…';
    setEmbedStatus('Starting Discord embed render…');

    const fail = (message) => {
      if (epoch !== renderEpoch) return;
      stopPolling();
      rendering = false;
      if (button.dataset.feedback === 'rendering') {
        delete button.dataset.feedback;
        button.title = 'Copy song link';
      }
      setEmbedStatus(message, 'error');
      actions.announce?.(message);
    };

    const handlePayload = async (url, response) => {
      let value = null;
      try {
        value = await response.json();
      } catch {}
      if (epoch !== renderEpoch) return;

      if (response.status === 429) {
        const headerRetry = Number(response.headers?.get?.('Retry-After'));
        const bodyRetry = Number(value?.retryAfter);
        const retrySec =
          Number.isFinite(bodyRetry) && bodyRetry > 0
            ? bodyRetry
            : Number.isFinite(headerRetry) && headerRetry > 0
              ? headerRetry
              : 0;
        if (retrySec > 0) setCooldown(Date.now() + retrySec * 1000);
        fail(
          typeof value?.error === 'string'
            ? value.error
            : 'Rate limited: 1 embed per 5 minutes.',
        );
        return;
      }

      if (!value || typeof value !== 'object') {
        fail('Embed server returned an unreadable response.');
        return;
      }
      if (!response.ok) {
        fail(
          typeof value.error === 'string'
            ? value.error
            : 'Embed rendering is unavailable right now.',
        );
        return;
      }
      if (typeof value.id !== 'string' || !/^[a-f0-9]{32}$/.test(value.id)) {
        fail('Embed server returned an invalid render ID.');
        return;
      }
      if (url === api.href) {
        setCooldown(Date.now() + EMBED_COOLDOWN_MS);
      }
      if (value.state === 'failed') {
        fail(
          typeof value.error === 'string'
            ? value.error
            : 'Embed rendering failed. Try again after cooldown.',
        );
        return;
      }
      if (value.state === 'ready') {
        let shared;
        try {
          shared = new URL(value.url);
        } catch {
          fail('Rendered embed link is invalid.');
          return;
        }
        if (
          shared.origin !== api.origin ||
          shared.pathname !== `/soundcloud-tempo-control/listen/${value.id}` ||
          shared.search ||
          shared.hash ||
          shared.username ||
          shared.password
        ) {
          fail('Rendered embed link failed validation.');
          return;
        }
        stopPolling();
        rendering = false;
        const title =
          typeof value.title === 'string' && value.title.trim()
            ? value.title.trim()
            : fallbackTitle;
        const masked = formatDiscordMasked(shared.href, title, siteRoot);
        readyEmbed = { key: trackKey, code, href: shared.href, masked };
        const copied = await writeRawClipboardText(masked);
        if (epoch !== renderEpoch) return;
        if (copied) {
          setEmbedStatus(
            'Embed ready & copied for Discord (expires in 7d).',
            'ready',
          );
          flashButton('copied', 'Discord embed ready and copied.');
        } else {
          delete button.dataset.feedback;
          button.title = 'Copy song link';
          setEmbedStatus(
            'Embed ready — click below to copy for Discord.',
            'ready',
          );
          actions.announce?.('Discord embed is ready to copy.');
        }
        return;
      }
      if (value.state !== 'rendering') {
        fail('Unknown render state from embed server.');
        return;
      }
      if (Date.now() >= deadline) {
        fail('Embed render timed out. Check again later.');
        return;
      }
      setEmbedStatus('Rendering MP4 embed… you can keep browsing SoundCloud.');
      const pollUrl = `${api.href}/${value.id}`;
      pollTimer = setTimeout(() => {
        pollTimer = 0;
        void runRequest(pollUrl);
      }, POLL_MS);
    };

    const runRequest = async (url, options = {}) => {
      try {
        const timeoutSignal =
          typeof AbortSignal?.timeout === 'function'
            ? AbortSignal.timeout(20000)
            : null;
        const reqSignal =
          timeoutSignal && typeof AbortSignal?.any === 'function'
            ? AbortSignal.any([signal, timeoutSignal])
            : signal;
        const response = await fetch(url, { ...options, signal: reqSignal });
        await handlePayload(url, response);
      } catch (err) {
        if (signal.aborted || epoch !== renderEpoch) return;
        fail(
          err instanceof Error && err.name === 'TimeoutError'
            ? 'Embed server timed out. Try again.'
            : 'Could not reach the embed server. Try again shortly.',
        );
      }
    };

    const style = readCardStyle();
    const payload = {
      code,
      publish: true,
      ...(theme ? { theme } : {}),
      ...(style ? { style } : {}),
    };
    await runRequest(api.href, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    if (open) close(false);
    else openMenu();
  });

  tempoBtn.addEventListener('click', () => {
    void copy(true);
  });

  embedBtn?.addEventListener('click', () => {
    void startInlineEmbedRender();
  });

  embedCopyBtn?.addEventListener('click', () => {
    void copyReadyEmbed();
  });

  defaultBtn.addEventListener('click', () => {
    void copy(false);
  });

  menu.addEventListener('keydown', (event) => {
    if (!open) return;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = [...menu.querySelectorAll('[role="menuitem"]')].filter(
      (el) => !el.hidden && !el.disabled && !el.closest('[hidden]'),
    );
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(root.activeElement);
    if (event.key === 'Home') {
      items[0].focus();
      return;
    }
    if (event.key === 'End') {
      items[items.length - 1].focus();
      return;
    }
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const next =
      index === -1 ? 0 : (index + delta + items.length) % items.length;
    items[next].focus();
  });

  function onPointerDown(event) {
    if (!open) return;
    const path = event.composedPath();
    if (path.includes(menu) || path.includes(button)) return;
    close(false);
  }

  function onKeyDown(event) {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  }

  function onStorage(event) {
    if (event.key !== COOLDOWN_KEY && event.key !== null) return;
    cooldownUntil = readCooldownUntil();
    if (open) {
      syncCooldownTicker();
      syncMenuState();
    }
  }

  function onPageHide() {
    stopPolling();
    stopCooldownTicker();
  }

  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('resize', positionMenu);
  window.addEventListener('storage', onStorage);
  window.addEventListener('pagehide', onPageHide);

  return {
    close,
    syncIfOpen() {
      if (open) syncMenuState();
    },
    dispose() {
      renderEpoch++;
      clearTimeout(feedbackTimer);
      stopPolling();
      stopCooldownTicker();
      close(false);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pagehide', onPageHide);
    },
  };
}
