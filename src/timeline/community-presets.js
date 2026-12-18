import { cleanAuthor, headerProfile } from './community-author.js';
import { presetBoard } from './community-board.js';
import { communityStyle } from './community-style.js';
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
    armed = null,
    authors = false,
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
  style.textContent = communityStyle;
  (doc.head || doc.documentElement).append(style);
  const panel = doc.createElement('section');
  panel.className = 'tempo-community-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Community presets');
  panel.hidden = true;
  doc.body.append(panel);
  const board = presetBoard(doc, panel, button);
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
    panel.style.left = `${Math.max(12, Math.min(win.innerWidth - panel.offsetWidth - 12, rect.left))}px`;
    panel.style.bottom = `${bottom}px`;
    panel.style.maxHeight = `${Math.max(0, Math.min(580, top - 20))}px`;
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
    const enabled = isEnabled();
    const account = authors ? headerProfile(doc) : null;
    const { header, el, rows, review, toggle, icon } = board;
    header(badge, close);
    if (tried) {
      const undo = button('Undo try', () => {
        if (timeline.undoSuggestion()) {
          tried = false;
          error = '';
          render();
        }
      });
      undo.prepend(icon(LUCIDE.RotateCcw));
      const trial = el('div', 'tc-trial', 'Previewing preset');
      trial.append(undo);
      panel.append(trial);
    }
    const reviewing =
      armed && (armed.kind === 'publish' || items.includes(armed.item));
    if (reviewing) {
      const { kind, item, author } = armed;
      review({
        kind,
        account: author,
        removeCredit: Boolean(item?.author),
        profile: item?.profile ?? pendingProfile,
        cancel: () => {
          armed = null;
          render();
        },
        confirm: (selected) => {
          if (
            selected &&
            JSON.stringify(selected) !== JSON.stringify(headerProfile(doc))
          ) {
            armed = null;
            error = 'Your profile changed. Review it again.';
            render();
          } else if (kind === 'publish') publish(selected);
          else if (kind === 'remove') write({ action: 'remove', id: item.id });
          else write({ action: 'credit', id: item.id, author: selected });
        },
      });
    } else {
      if (track && !items.length && !loading) {
        const quick = el('div', 'tc-quick');
        for (const [label, rate, keyShift, pitch] of [
          ['1.05× · −2 st', 1.05, -2, 'natural'],
          ['0.9× · natural', 0.9, 0, 'natural'],
          ['1.1× · keep key', 1.1, 0, 'preserve'],
        ]) {
          const choice = button(
            '',
            () => {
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
            },
            { 'aria-label': label },
          );
          const [tempo, tuning] = label.split(' · ');
          choice.append(el('strong', '', tempo), el('span', '', tuning));
          quick.append(choice);
        }
        panel.append(el('h3', '', 'Quick presets'), quick);
      }
      if (!enabled) {
        const intro = el('div', 'tc-intro');
        const enableButton = button('Enable suggestions', enable);
        enableButton.className = 'tempo-community-primary';
        intro.append(
          el('h3', '', 'From other listeners'),
          el(
            'p',
            '',
            'Try shared edits, vote for favorites or publish your own.',
          ),
          enableButton,
        );
        const privacy = el('details', 'tc-privacy');
        privacy.append(
          el('summary', '', 'What gets shared?'),
          el(
            'p',
            '',
            'For public tracks, the service receives a track hash, a per-track browser ID and your IP address. Audio stays on your device. Attaching your profile requires confirmation.',
          ),
        );
        intro.append(privacy);
        panel.append(intro);
      } else {
        if (!track)
          panel.append(
            el('p', '', 'Suggestions are available on public track links.'),
          );
        if (items.length)
          rows(items, {
            tryItem,
            write,
            account,
            loading,
            supportsCredit: authors,
            confirm: (kind, item) => {
              if (loading) return;
              armed = { kind, item, author: account };
              error = '';
              render();
            },
          });
        else if (track && !loading && !error)
          panel.append(
            el('p', '', 'Be the first to share an edit for this track.'),
          );
        if (track && !trackHash && !loading)
          panel.append(
            button('Retry', () => {
              track = '';
              sync();
            }),
          );
        if (
          track &&
          trackHash &&
          !loading &&
          !items.some((item) => item.mine)
        ) {
          const publishButton = button('Publish current', () => {
            pendingProfile = timeline.currentProfile();
            if (!pendingProfile || pendingProfile.track !== track) {
              error = 'Playback is not ready to publish.';
            } else {
              armed = {
                kind: 'publish',
                author: authors ? headerProfile(doc) : null,
              };
              error = '';
            }
            render();
          });
          publishButton.prepend(icon(LUCIDE.Plus));
          publishButton.className = 'tempo-community-primary';
          panel.append(publishButton);
        }
      }
      const footer = el('div', 'tc-options');
      let prompts = true;
      try {
        prompts = win.localStorage.getItem(HIDE_PROMPTS) !== 'true';
      } catch {}
      footer.append(
        toggle('Suggest presets when a track starts', prompts, (checked) => {
          try {
            win.localStorage.setItem(HIDE_PROMPTS, String(!checked));
            if (!checked) chipVisible = false;
          } catch {
            error = 'Could not save this setting.';
            render();
          }
        }),
      );
      if (enabled) {
        const off = button('Disable suggestions', disable);
        off.className = 'tempo-community-disable';
        footer.append(off);
      }
      panel.append(footer);
    }
    const status = el(
      'p',
      'tempo-community-status',
      loading ? 'Loading presets…' : error,
    );
    status.setAttribute('role', 'status');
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
    armed = null;
    render();
    control?.querySelector('.tempo-community-icon')?.focus();
  }
  function show() {
    open = !open;
    armed = null;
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
    armed = null;
    track = publicTrack();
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
    authors = data.authors === true;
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
        author: cleanAuthor(item.author),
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
    armed = null;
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
  function publish(author) {
    const data = timeline.currentProfile();
    if (
      !data ||
      data.track !== track ||
      publicTrack() !== track ||
      JSON.stringify(data) !== JSON.stringify(pendingProfile)
    ) {
      error = 'The current edit changed. Review it and try again.';
      armed = null;
      pendingProfile = null;
      render();
      return;
    }
    const { track: ignored, ...profile } = pendingProfile;
    pendingProfile = null;
    write({ action: 'publish', profile, ...(author ? { author } : {}) });
  }
  function tryItem(item) {
    if (publicTrack() !== track) return;
    try {
      if (timeline.trySuggestion({ ...item.profile, track })) {
        tried = true;
        error = '';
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
      authors = false;
      pendingProfile = null;
      trackHash = '';
      voter = '';
      items = [];
      error = '';
      armed = null;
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
    for (const record of records) {
      for (const node of [...record.addedNodes, ...record.removedNodes]) {
        if (node.nodeType !== 1) continue;
        const cl = node.classList;
        if (
          cl.contains('artistShortcutsModal') ||
          cl.contains('fullScreenOverlay') ||
          node.querySelector('.artistShortcutsModal, .fullScreenOverlay')
        ) {
          position();
          return;
        }
      }
    }
  });
  layoutObserver.observe(doc.body, { childList: true });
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
