import { isPalette, sitePalettes } from '../../../src/sharing/share-palette.js';
import { release } from '../lib/release';

export function initDiscordShare(
  code: string | (() => string),
  onReady?: (link: URL) => void,
  trackName?: string | (() => string),
) {
  const root = document.querySelector<HTMLElement>('#discord-sharing');
  if (!root) return;
  const create = root.querySelector<HTMLButtonElement>('.discord-create')!;
  const copy = root.querySelector<HTMLButtonElement>('.discord-copy')!;
  const status = root.querySelector<HTMLElement>('.discord-status')!;
  const result = root.querySelector<HTMLElement>('.discord-result')!;
  const link = root.querySelector<HTMLAnchorElement>('.discord-link')!;
  const api = new URL(
    `${import.meta.env.PUBLIC_API_BASE || import.meta.env.BASE_URL}api/shares`,
    location.origin,
  );
  let job = '';
  let renderedTitle = '';
  let timer: ReturnType<typeof setTimeout>;
  let cooldownTimer: ReturnType<typeof setInterval> | undefined;
  let cooldownUntil = 0;
  let deadline = 0;
  let epoch = 0;
  const controller = new AbortController();
  const formatWait = (seconds: number) => {
    const s = Math.max(1, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m ${String(r).padStart(2, '0')}s` : `${r}s`;
  };
  const stopCooldown = () => {
    if (cooldownTimer !== undefined) {
      clearInterval(cooldownTimer);
      cooldownTimer = undefined;
    }
  };
  const startCooldown = (seconds: number) => {
    stopCooldown();
    cooldownUntil = Date.now() + Math.max(1, Math.ceil(seconds)) * 1000;
    const tick = () => {
      const rem = Math.ceil((cooldownUntil - Date.now()) / 1000);
      if (rem <= 0) {
        stopCooldown();
        cooldownUntil = 0;
        create.disabled = false;
        create.textContent = job
          ? 'Check render'
          : 'Create public Discord link';
        return;
      }
      create.disabled = true;
      create.textContent = `Wait ${formatWait(rem)}`;
    };
    tick();
    cooldownTimer = setInterval(tick, 1000);
  };
  window.addEventListener(
    'pagehide',
    () => {
      clearTimeout(timer);
      stopCooldown();
      controller.abort();
    },
    { once: true },
  );

  async function request(
    url: string,
    options: RequestInit = {},
    started = epoch,
  ) {
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
    });
    const value: unknown = await response.json().catch(() => null);
    if (started !== epoch) return;
    if ([404, 410].includes(response.status)) job = '';
    if (!value || typeof value !== 'object')
      throw new Error('Sharing returned an unreadable response. Try again.');
    if (!response.ok) {
      if (
        response.status === 429 &&
        'retryAfter' in value &&
        typeof value.retryAfter === 'number' &&
        value.retryAfter > 0
      ) {
        startCooldown(value.retryAfter);
      }
      throw new Error(
        'error' in value && typeof value.error === 'string'
          ? value.error
          : 'Sharing is unavailable. Try again.',
      );
    }
    if (
      !('state' in value) ||
      !('id' in value) ||
      typeof value.id !== 'string' ||
      !/^[a-f0-9]{32}$/.test(value.id)
    )
      throw new Error('Sharing returned an invalid link. Try again.');
    if (url !== api.href && value.id !== url.split('/').at(-1))
      throw new Error(
        'Sharing returned a different rendered copy. Ask for a new link.',
      );
    job = value.id;
    if (value.state === 'failed') {
      job = '';
      throw new Error(
        'error' in value && typeof value.error === 'string'
          ? value.error
          : 'Rendering failed. Try again.',
      );
    }
    if (value.state === 'ready') {
      if (!('url' in value) || typeof value.url !== 'string')
        throw new Error('The rendered link is missing. Try again.');
      const shared = new URL(value.url);
      if (
        shared.origin !== api.origin ||
        shared.pathname !== `/soundcloud-tempo-control/listen/${job}` ||
        shared.search ||
        shared.hash ||
        shared.username ||
        shared.password
      )
        throw new Error('The rendered link is invalid. Try again.');
      renderedTitle =
        'title' in value && typeof value.title === 'string' ? value.title : '';
      link.href = shared.href;
      link.textContent = shared.href;
      result.hidden = false;
      create.hidden = true;
      status.textContent =
        'theme' in value && isPalette(value.theme)
          ? 'Ready to share. The audio copy expires after seven days.'
          : 'Ready with the original artwork layout. This renderer does not support theme colors yet. The copy expires after seven days.';
      onReady?.(shared);
      return;
    }
    if (value.state !== 'rendering')
      throw new Error('Unknown render status. Try again.');
    if (Date.now() >= deadline)
      throw new Error('Still waiting for the render. Check it again shortly.');
    status.textContent =
      'Rendering the shared track. This can take several minutes.';
    timer = setTimeout(
      () =>
        request(`${api.href}/${job}`, {}, started).catch((error) => {
          if (started === epoch) failed(error);
        }),
      3000,
    );
  }
  function failed(error: unknown) {
    if (controller.signal.aborted) return;
    status.textContent =
      error instanceof Error
        ? error.message
        : 'Sharing is unavailable. Try again.';
    if (cooldownUntil <= Date.now()) {
      create.disabled = false;
      create.textContent = job ? 'Check render' : 'Try again';
    }
  }
  create.addEventListener('click', () => {
    clearTimeout(timer);
    deadline = Date.now() + 16 * 60000;
    create.disabled = true;
    status.textContent = 'Starting the render…';
    const started = epoch;
    try {
      const task = job
        ? request(`${api.href}/${job}`)
        : request(api.href, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              code: typeof code === 'function' ? code() : code,
              publish: true,
              theme:
                document.documentElement.dataset.palette ||
                sitePalettes[
                  document.documentElement.dataset.theme || 'charcoal'
                ],
            }),
          });
      task.catch((error) => {
        if (started === epoch) failed(error);
      });
    } catch (error) {
      failed(error);
    }
  });
  copy.addEventListener('click', async () => {
    try {
      const base = (
        release.siteUrl || `${location.origin}${import.meta.env.BASE_URL}`
      ).replace(/^https?:\/\//, '');
      const name = (
        renderedTitle ||
        (typeof trackName === 'function' ? trackName() : trackName) ||
        ''
      )
        .replace(/[\r\n]+/g, ' ')
        .replaceAll('[', '(')
        .replaceAll(']', ')')
        .trim();
      const label = name ? `${base}${name}` : base;
      await navigator.clipboard.writeText(`[${label}](${link.href})`);
      status.textContent = 'Link copied.';
    } catch {
      status.textContent =
        'Copy the link above. Clipboard access is unavailable.';
    }
  });
  return {
    async readReady(id: string) {
      if (!/^[a-f0-9]{32}$/.test(id))
        throw new Error('The rendered link is invalid. Ask for a new copy.');
      clearTimeout(timer);
      deadline = Date.now() + 16 * 60000;
      await request(`${api.href}/${id}`);
    },
    reset() {
      epoch++;
      clearTimeout(timer);
      stopCooldown();
      cooldownUntil = 0;
      job = '';
      result.hidden = true;
      create.hidden = false;
      create.disabled = false;
      create.textContent = 'Create public Discord link';
      status.textContent = '';
    },
  };
}
