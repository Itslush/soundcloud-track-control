import { createIconElement, LUCIDE } from '../controls/tempo-ui-icons.js';

const ENDPOINT =
  'https://tempo.88-96-45-138.sslip.io/soundcloud-tempo-control/api/presets/';
const ENABLED = 'soundcloud.tempo.community.enabled';
const HIDE_PROMPTS = 'soundcloud.tempo.community.hidePrompts';
const TOKEN = 'soundcloud.tempo.community.token';
const HEX = /^[a-f0-9]{64}$/;

export function createCommunityPresets({
  document: doc,
  timeline,
  currentTrack,
  originalHref,
  enabledUi,
}) {
  const win = doc.defaultView;
  let track = '',
    trackHash = '',
    voter = '',
    items = [],
    generation = 0,
    controller,
    loading = false,
    tried = false,
    open = false,
    armed = '',
    error = '';
  let badge,
    control,
    pendingProfile,
    chipTimer = 0,
    chipVisible = false,
    measuredBar,
    measuredStory;
  const resizeObserver = win.ResizeObserver
    ? new win.ResizeObserver(() => position())
    : null;
  const style = doc.createElement('style');
  style.textContent = `
    .tempo-community-control{color:var(--tempo-revamp-ink,#fff);display:flex;align-items:center;flex:0 0 28px;min-width:28px;position:relative}
    .tempo-community-control button,.tempo-community-panel button,.tempo-community-chip{font:inherit;color:inherit;cursor:pointer}
    .tempo-community-control .tempo-community-icon{display:grid;place-items:center;width:28px;height:28px;padding:4px;border:0;border-radius:7px;background:transparent}
    .tempo-community-icon:hover{background:var(--tempo-btn-bg,#444)}
    .tempo-community-chip{position:fixed;z-index:10000;max-width:min(260px,calc(100vw - 24px));overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:12px system-ui,sans-serif;color:var(--tempo-revamp-ink,#fff);background:var(--tempo-revamp-glass-bar,var(--tempo-revamp-surface,#222));backdrop-filter:var(--tempo-revamp-filter-panel,blur(16px));border:1px solid var(--tempo-revamp-hairline-strong,#666);border-radius:8px;padding:7px 10px;cursor:pointer}
    .tempo-community-panel{position:fixed;z-index:10001;width:min(380px,calc(100vw - 24px));max-height:min(65vh,520px);overflow:auto;box-sizing:border-box;padding:16px;color:var(--tempo-revamp-ink,#fff);background:var(--tempo-revamp-glass-bar,var(--tempo-revamp-surface,#222));backdrop-filter:var(--tempo-revamp-filter-panel,blur(16px));border:1px solid var(--tempo-revamp-hairline-strong,#666);border-radius:14px;box-shadow:0 12px 32px #0006;font:13px/1.4 system-ui,sans-serif}
    .tempo-community-panel header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
    .tempo-community-panel h2{font-size:16px;margin:0}.tempo-community-panel p{margin:8px 0}.tempo-community-panel button{border:1px solid var(--tempo-revamp-hairline-strong,#666);background:var(--tempo-btn-bg,#444);border-radius:7px;padding:6px 9px}
    .tempo-community-panel .tempo-community-close{display:grid;place-items:center;width:28px;height:28px;padding:4px;border:0;background:transparent}
    .tempo-community-panel .tempo-community-primary{background:var(--tempo-revamp-accent,#f50);color:var(--tempo-revamp-accent-fg,#111);border-color:transparent;font-weight:650}
    .tempo-community-panel .tempo-community-disable{border:0;background:transparent;color:var(--tempo-revamp-muted,#aaa);padding:6px 0}
    .tempo-community-panel :is(button):focus-visible,.tempo-community-control button:focus-visible,.tempo-community-chip:focus-visible{outline:2px solid var(--tempo-revamp-accent,#f50);outline-offset:2px}
    .tempo-community-panel ul{list-style:none;padding:0;margin:6px 0}.tempo-community-panel li{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 0;border-top:1px solid var(--tempo-revamp-hairline,#555)}
    .tempo-community-panel .tempo-community-summary{min-width:0;flex:1 1 135px;overflow-wrap:anywhere}
    .tempo-community-panel .tempo-community-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    .tempo-community-panel .tempo-community-vote{display:inline-flex;align-items:center;gap:3px;font-variant-numeric:tabular-nums}
    .tempo-community-panel .tempo-community-vote[aria-pressed=true]{color:var(--tempo-revamp-accent,#f50)}
    .tempo-community-panel .tempo-community-status:empty{display:none}
    .tempo-community-panel [hidden],.tempo-community-chip[hidden]{display:none!important}

  `;
  (doc.head || doc.documentElement).append(style);
  const panel = doc.createElement('section');
  panel.className = 'tempo-community-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Community presets');
  panel.hidden = true;
  doc.body.append(panel);
  const chip = button('', show, { 'aria-label': 'Open suggested preset' });
  chip.className = 'tempo-community-chip';
  chip.hidden = true;
  doc.body.append(chip);

  function isEnabled() {
    try {
      return win.localStorage.getItem(ENABLED) === 'true';
    } catch {
      return false;
    }
  }
  function publicTrack() {
    try {
      const href = originalHref();
      if (!href) return '';
      const url = new URL(href, 'https://soundcloud.com');
      if (
        !['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com'].includes(
          url.hostname,
        ) ||
        url.protocol !== 'https:' ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        /%(?:2f|5c|3f|23)/i.test(url.pathname) ||
        !/^\/[^/]+\/[^/]+\/?$/.test(url.pathname)
      )
        return '';
      const key = currentTrack();
      return key && key === url.pathname.replace(/\/$/, '') ? key : '';
    } catch {
      return '';
    }
  }
  async function digest(value) {
    const bytes = await win.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(value),
    );
    return [...new Uint8Array(bytes)]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  function button(label, action, attrs = {}) {
    const el = doc.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.addEventListener('click', action);
    Object.entries(attrs).forEach(([key, value]) =>
      el.setAttribute(key, value),
    );
    return el;
  }
  function position() {
    if (!control) return;
    const rect = control.getBoundingClientRect();
    const bar = doc.querySelector('.playControls.m-visible');
    const story = doc.querySelector('.artistShortcutsModal');
    if (bar !== measuredBar || story !== measuredStory) {
      resizeObserver?.disconnect();
      measuredBar = bar;
      measuredStory = story;
      if (bar) resizeObserver?.observe(bar);
      if (story) resizeObserver?.observe(story);
    }
    const tops = [rect.top];
    if (bar) tops.push(bar.getBoundingClientRect().top);
    if (story && story.getClientRects().length)
      tops.push(story.getBoundingClientRect().top);
    const top = Math.min(...tops);
    const bottom = Math.max(12, win.innerHeight - top + 8);
    chip.style.right = `${Math.max(12, Math.min(win.innerWidth - chip.offsetWidth - 12, win.innerWidth - rect.right))}px`;
    chip.style.bottom = `${bottom}px`;
    if (panel.hidden) return;
    panel.style.left = `${Math.max(12, Math.min(win.innerWidth - Math.min(380, win.innerWidth - 24) - 12, rect.left))}px`;
    panel.style.bottom = `${bottom}px`;
    panel.style.maxHeight = `${Math.max(0, Math.min(win.innerHeight * 0.65, 520, top - 20))}px`;
  }
  function showChip() {
    win.clearTimeout(chipTimer);
    chipVisible = Boolean(
      track && !doc.querySelector('.playControls[data-tempo-story]'),
    );
    try {
      if (win.localStorage.getItem(HIDE_PROMPTS) === 'true')
        chipVisible = false;
    } catch {}
    if (chipVisible)
      chipTimer = win.setTimeout(() => {
        chipVisible = false;
        render();
      }, 8000);
  }
  function describe(profile) {
    const rate =
      profile.points?.length === 1
        ? `${profile.points[0].r}×`
        : `Timeline · ${profile.points?.length || 0} points`;
    const pitch = profile.pitch === 'preserve' ? 'preserve key' : 'natural';
    const shift = profile.pitchPoints?.length
      ? ' · pitch automation'
      : profile.keyShift
        ? ` · ${profile.keyShift > 0 ? '+' : ''}${profile.keyShift} st`
        : '';
    return `${rate} · ${pitch}${shift}`;
  }
  function render() {
    if (!control) return;
    chip.hidden = open || !chipVisible || !track;
    chip.textContent = items.length
      ? `${describe(items[0].profile)} · ${items[0].votes} ${items[0].votes === 1 ? 'vote' : 'votes'}`
      : 'Try a preset · 1.05× · −2 st';
    chip.setAttribute(
      'aria-label',
      chip.textContent
        ? `Open suggested preset: ${chip.textContent}`
        : 'Open suggested preset',
    );
    control
      .querySelector('.tempo-community-icon')
      .setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (!open) {
      if (!chip.hidden) position();
      return;
    }
    const focusIndex = [...panel.querySelectorAll('button')].indexOf(
      doc.activeElement,
    );
    panel.replaceChildren();
    panel.setAttribute('aria-busy', String(loading));
    const header = doc.createElement('header');
    const h = doc.createElement('h2');
    h.textContent = 'Community presets';
    const dismiss = button('', close, {
      'aria-label': 'Close community presets',
    });
    dismiss.className = 'tempo-community-close';
    dismiss.append(createIconElement(doc, LUCIDE.X));
    header.append(h, dismiss);
    panel.append(header);
    if (track && !items.length) {
      const title = doc.createElement('p');
      title.textContent = 'Quick presets on this device';
      const quick = doc.createElement('div');
      quick.className = 'tempo-community-actions';
      for (const [label, rate, keyShift, pitch] of [
        ['1.05× · −2 st', 1.05, -2, 'natural'],
        ['0.9× · natural', 0.9, 0, 'natural'],
        ['1.1× · keep key', 1.1, 0, 'preserve'],
      ]) {
        quick.append(
          button(label, () => {
            const base = timeline.currentProfile();
            if (!base || base.track !== track || !base.duration) {
              error = 'Start playback to try a preset.';
              render();
              return;
            }
            tryItem({
              profile: {
                v: 1,
                duration: base.duration,
                pitch,
                keyShift,
                points: [{ t: 0, r: rate, d: 0, c: 'instant' }],
              },
            });
          }),
        );
      }
      panel.append(title, quick);
    }
    if (tried) {
      panel.append(
        button('Undo try', () => {
          if (timeline.undoSuggestion()) {
            tried = false;
            error = '';
            render();
          }
        }),
      );
    }
    if (!isEnabled()) {
      const p = doc.createElement('p');
      p.textContent =
        'Enable community suggestions to try other listeners’ pitch, tempo and timeline edits, upvote them or share your own. The service receives a hash of the public track, a track-scoped anonymous token, and your IP address. No account or audio is sent.';
      panel.append(p);
      const enableButton = button('Enable suggestions', enable);
      enableButton.className = 'tempo-community-primary';
      panel.append(enableButton);
    } else {
      if (!track) {
        const p = doc.createElement('p');
        p.textContent =
          'Suggestions are available for public tracks with a standard track link.';
        panel.append(p);
      }
      if (items.length) {
        const list = doc.createElement('ul');
        for (const item of items) {
          const li = doc.createElement('li');
          const label = doc.createElement('div');
          label.className = 'tempo-community-summary';
          label.textContent = `${describe(item.profile)}${item.mine ? ' · Yours' : ''}`;
          li.append(label);
          const actions = doc.createElement('div');
          actions.className = 'tempo-community-actions';
          const tryButton = button('Try', () => tryItem(item));
          tryButton.className = 'tempo-community-primary';
          actions.append(tryButton);
          const vote = button(
            '',
            () => write({ action: 'vote', id: item.id, up: !item.voted }),
            {
              'aria-pressed': String(item.voted),
              'aria-label': `${item.voted ? 'Remove vote' : 'Vote'}, ${item.votes} ${item.votes === 1 ? 'vote' : 'votes'}`,
            },
          );
          vote.className = 'tempo-community-vote';
          vote.append(
            createIconElement(doc, LUCIDE.ChevronUp),
            doc.createTextNode(String(item.votes)),
          );
          actions.append(vote);
          if (item.mine)
            actions.append(
              button(
                armed === `remove:${item.id}` ? 'Confirm remove' : 'Remove',
                () => {
                  if (armed !== `remove:${item.id}`) {
                    armed = `remove:${item.id}`;
                    render();
                  } else write({ action: 'remove', id: item.id });
                },
              ),
            );
          li.append(actions);
          list.append(li);
        }
        panel.append(list);
      } else if (track && !loading && !error) {
        const p = doc.createElement('p');
        p.textContent = 'No presets for this track yet.';
        panel.append(p);
      }
      const actions = doc.createElement('div');
      actions.className = 'tempo-community-actions';
      if (track && !trackHash && !loading)
        actions.append(
          button('Retry', () => {
            track = '';
            sync();
          }),
        );
      if (track && trackHash)
        actions.append(
          button(
            armed === 'publish' ? 'Confirm publish' : 'Publish current',
            () => {
              if (armed !== 'publish') {
                pendingProfile = timeline.currentProfile();
                if (!pendingProfile || pendingProfile.track !== track) {
                  error = 'Playback is not ready to publish.';
                  render();
                  return;
                }
                armed = 'publish';
                error = '';
                render();
              } else publish();
            },
          ),
        );
      panel.append(actions);
      const disableButton = button('Disable suggestions', disable);
      disableButton.className = 'tempo-community-disable';
      panel.append(disableButton);
    }
    const prompts = doc.createElement('label');
    const toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    try {
      toggle.checked = win.localStorage.getItem(HIDE_PROMPTS) !== 'true';
    } catch {}
    toggle.addEventListener('change', () => {
      try {
        win.localStorage.setItem(HIDE_PROMPTS, String(!toggle.checked));
        if (!toggle.checked) chipVisible = false;
      } catch {
        error = 'Could not save this setting.';
        render();
      }
    });
    prompts.append(toggle, ' Suggest presets when a track starts');
    panel.append(prompts);
    const status = doc.createElement('p');
    status.className = 'tempo-community-status';
    status.setAttribute('role', 'status');
    status.textContent = loading
      ? 'Loading presets…'
      : error ||
        (armed === 'publish' && pendingProfile
          ? `Publish ${describe(pendingProfile)}?`
          : armed.startsWith('remove:')
            ? 'Remove your preset?'
            : '');
    panel.append(status);
    if (focusIndex >= 0) {
      const buttons = panel.querySelectorAll('button');
      buttons[Math.min(focusIndex, buttons.length - 1)]?.focus({
        preventScroll: true,
      });
    }
    position();
  }
  function close() {
    open = false;
    armed = '';
    render();
    control?.querySelector('.tempo-community-icon')?.focus();
  }
  function show() {
    open = !open;
    armed = '';
    render();
    if (open) panel.querySelector('button')?.focus();
  }
  async function enable() {
    try {
      let token = win.localStorage.getItem(TOKEN);
      if (!HEX.test(token || '')) {
        const bytes = win.crypto.getRandomValues(new Uint8Array(32));
        token = [...bytes]
          .map((byte) => byte.toString(16).padStart(2, '0'))
          .join('');
        win.localStorage.setItem(TOKEN, token);
      }
      win.localStorage.setItem(ENABLED, 'true');
      error = '';
      track = '';
      sync();
      if (!track) render();
    } catch {
      error = 'Could not enable suggestions. Check site storage.';
      render();
    }
  }
  function disable() {
    try {
      win.localStorage.removeItem(ENABLED);
    } catch {
      error = 'Could not change this setting.';
      render();
      return;
    }
    win.clearTimeout(chipTimer);
    chipVisible = false;
    controller?.abort();
    generation++;
    items = [];
    track = '';
    trackHash = '';
    voter = '';
    loading = false;
    armed = '';
    if (tried) timeline.undoSuggestion();
    tried = false;
    render();
  }
  async function request(body, expected = generation) {
    const response = await win.fetch(ENDPOINT + trackHash, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, voter }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: win.AbortSignal.any
        ? win.AbortSignal.any([
            controller.signal,
            win.AbortSignal.timeout(10000),
          ])
        : controller.signal,
    });
    const data = await response.json();
    if (expected !== generation || publicTrack() !== track) return null;
    if (!response.ok)
      throw new Error(
        response.status === 409
          ? 'A matching preset or your submission already exists.'
          : 'Could not load or update presets.',
      );
    if (!Array.isArray(data.items) || data.items.length > 9)
      throw new Error('Invalid preset response.');
    return data.items.map((item) => {
      if (
        !Number.isSafeInteger(item.id) ||
        item.id < 1 ||
        !Number.isSafeInteger(item.votes) ||
        item.votes < 0 ||
        typeof item.mine !== 'boolean' ||
        typeof item.voted !== 'boolean'
      )
        throw new Error('Invalid preset response.');
      const { track: ignored, ...profile } = timeline.validate({
        ...item.profile,
        track,
      });
      return {
        id: item.id,
        profile,
        votes: item.votes,
        mine: item.mine,
        voted: item.voted,
      };
    });
  }
  async function write(body) {
    if (
      !track ||
      !trackHash ||
      loading ||
      !isEnabled() ||
      publicTrack() !== track
    )
      return;
    const expected = generation;
    loading = true;
    error = '';
    armed = '';
    render();
    try {
      const result = await request(body, expected);
      if (result && expected === generation) items = result;
    } catch (e) {
      if (expected === generation && e.name !== 'AbortError') error = e.message;
    } finally {
      if (expected === generation) {
        loading = false;
        render();
      }
    }
  }
  function publish() {
    const data = timeline.currentProfile();
    if (
      !data ||
      data.track !== track ||
      publicTrack() !== track ||
      JSON.stringify(data) !== JSON.stringify(pendingProfile)
    ) {
      error = 'The current edit changed. Review it and try again.';
      armed = '';
      pendingProfile = null;
      render();
      return;
    }
    const { track: ignored, ...profile } = pendingProfile;
    pendingProfile = null;
    write({ action: 'publish', profile });
  }
  function tryItem(item) {
    if (publicTrack() !== track) return;
    try {
      if (timeline.trySuggestion({ ...item.profile, track })) {
        tried = true;
        error = 'Trying this preset for this session.';
        render();
      }
    } catch {
      error = 'This preset could not be played.';
      render();
    }
  }
  async function load(expected) {
    try {
      const token = win.localStorage.getItem(TOKEN);
      if (!HEX.test(token || ''))
        throw new Error(
          'Enable suggestions again to restore the anonymous token.',
        );
      const [nextHash, nextVoter] = await Promise.all([
        digest(track),
        digest(`soundcloud-tempo-preset-v1:${token}:${track}`),
      ]);
      if (expected !== generation || publicTrack() !== track) return;
      trackHash = nextHash;
      voter = nextVoter;
      const result = await request({ action: 'list' }, expected);
      if (result && expected === generation) {
        items = result;
        showChip();
      }
    } catch (e) {
      if (expected === generation && e.name !== 'AbortError') {
        trackHash = '';
        error = e.message || 'Could not load presets.';
        showChip();
      }
    } finally {
      if (expected === generation) {
        loading = false;
        render();
      }
    }
  }
  function sync() {
    const shown = enabledUi();
    const target =
      shown &&
      (doc.querySelector('.playControls__soundBadge .playbackSoundBadge') ||
        doc.querySelector('.playControls__soundBadge'));
    const remount = target !== badge || (control && !control.isConnected);
    if (remount) {
      control?.remove();
      badge = target;
      control = null;
      if (badge) {
        control = doc.createElement('div');
        control.className = 'tempo-community-control';
        const icon = button('', show, {
          'aria-label': 'Community presets',
          'aria-haspopup': 'dialog',
          'aria-expanded': 'false',
        });
        icon.className = 'tempo-community-icon';
        icon.title = 'Pitch, tempo and community presets';
        icon.append(createIconElement(doc, LUCIDE.SlidersVertical));
        control.append(icon);
        badge.insertBefore(
          control,
          badge.querySelector(':scope > .playbackSoundBadge__actions'),
        );
      } else {
        open = false;
        panel.hidden = true;
        chip.hidden = true;
        resizeObserver?.disconnect();
        measuredBar = null;
        measuredStory = null;
      }
    }
    const next = shown ? publicTrack() : '';
    if (next === track && !remount && (shown || !controller)) return;
    if (next !== track || (!shown && controller)) {
      if (tried) timeline.undoSuggestion();
      win.clearTimeout(chipTimer);
      chipVisible = false;
      controller?.abort();
      controller = null;
      generation++;
      track = next;
      trackHash = '';
      voter = '';
      items = [];
      error = '';
      armed = '';
      tried = false;
      loading = false;
      if (track && isEnabled()) {
        controller = new AbortController();
        loading = true;
        load(generation);
      } else if (track) showChip();
    }
    render();
  }
  const layoutObserver = new win.MutationObserver((records) => {
    if (!open && !chipVisible) return;
    if (
      records.some((record) =>
        [...record.addedNodes, ...record.removedNodes].some(
          (node) =>
            node.nodeType === 1 &&
            (node.matches('.artistShortcutsModal, .fullScreenOverlay') ||
              node.querySelector('.artistShortcutsModal, .fullScreenOverlay')),
        ),
      )
    )
      position();
  });
  layoutObserver.observe(doc.body, { childList: true, subtree: true });
  function keydown(event) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }
  function outside(event) {
    if (
      open &&
      !panel.contains(event.target) &&
      !control?.contains(event.target) &&
      !chip.contains(event.target)
    ) {
      open = false;
      render();
    }
  }
  function storage(event) {
    if (event.key !== ENABLED && event.key !== TOKEN && event.key !== null)
      return;
    if (tried) timeline.undoSuggestion();
    tried = false;
    win.clearTimeout(chipTimer);
    chipVisible = false;
    controller?.abort();
    generation++;
    track = '';
    items = [];
    trackHash = '';
    voter = '';
    loading = false;
    sync();
    if (!track) render();
  }
  doc.addEventListener('keydown', keydown);
  doc.addEventListener('pointerdown', outside);
  win.addEventListener('resize', position);
  win.addEventListener('storage', storage);
  return {
    sync,
    dispose() {
      win.clearTimeout(chipTimer);
      resizeObserver?.disconnect();
      layoutObserver.disconnect();
      controller?.abort();
      generation++;
      doc.removeEventListener('keydown', keydown);
      doc.removeEventListener('pointerdown', outside);
      win.removeEventListener('resize', position);
      win.removeEventListener('storage', storage);
      control?.remove();
      chip.remove();
      panel.remove();
      style.remove();
    },
  };
}
