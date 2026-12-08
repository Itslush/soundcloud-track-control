export function createFooterVisuals({ readUI, readPlayback, themeChanged }) {
  let lastHost;
  let lastTheme;
  let lastOffset = '';
  function tempoLogo() {
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <g fill="currentColor">
          <rect x="5" y="36" width="3" height="10" rx="1.5" />
          <rect x="10" y="31" width="3" height="18" rx="1.5" />
          <rect x="15" y="26" width="3" height="23" rx="1.5" />
          <rect x="20" y="21" width="3" height="28" rx="1.5" />
          <path d="M26 20C33 9 49 14 49 29C62 27 66 49 51 49H30Q26 49 26 45Z" />
        </g>
        <path d="M31 40H54" stroke="var(--logo-cutout)" stroke-width="3" stroke-linecap="round" />
        <circle cx="45" cy="40" r="4" fill="currentColor" stroke="var(--logo-cutout)" stroke-width="2" />
      </svg>
    `;
  }

  function syncTheme() {
    const ui = readUI();
    if (!ui?.host.isConnected) {
      return;
    }
    const bar = ui.host.closest('.playControls');
    const reference =
      bar?.querySelector('.volume__button') || bar || document.body;
    const refStyle = getComputedStyle(reference);
    const rootStyle = getComputedStyle(document.documentElement);
    const pageInk = rootStyle.getPropertyValue('--tempo-page-ink').trim();
    const foreground = pageInk || refStyle.color;
    const fontFamily = refStyle.fontFamily;
    const progress = bar?.querySelector('.playbackTimeline__progressBar');
    const accent = progress ? getComputedStyle(progress).backgroundColor : '';
    const surface = rootStyle.getPropertyValue('--tempo-page-surface').trim();
    const pageAccent = rootStyle.getPropertyValue('--tempo-page-accent').trim();
    const nativeRail = progress?.getBoundingClientRect();
    const controls = ui.root.querySelector('.controls')?.getBoundingClientRect();
    const offset =
      nativeRail?.height && controls
        ? nativeRail.y + nativeRail.height / 2 - controls.y - controls.height / 2
        : 0;
    const offsetValue = `${Math.abs(offset) <= 8 ? offset : 0}px`;
    if (lastHost !== ui.host || lastOffset !== offsetValue) {
      lastOffset = offsetValue;
      ui.host.style.setProperty('--tempo-rail-offset', offsetValue);
    }
    const modern =
      document.documentElement?.getAttribute?.('data-tempo-ui') === 'modern';
    const nextTheme = [
      foreground,
      accent,
      pageAccent,
      surface,
      fontFamily,
      modern ? 'm' : '',
    ].join('|');
    if (lastHost === ui.host && lastTheme === nextTheme) return;
    lastHost = ui.host;
    lastTheme = nextTheme;
    const hex = foreground.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
    const values = hex
      ? (hex.length === 3
          ? [...hex].map((c) => parseInt(c + c, 16))
          : [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)))
      : foreground.match(/[\d.]+/g)?.map(Number) || [34, 34, 34];
    const dark = values.slice(0, 3).reduce((a, b) => a + b, 0) > 450;
    const style = ui.host.style;
    style.setProperty('--tempo-fg', foreground);
    const resolvedAccent =
      pageAccent ||
      (accent && accent !== 'rgba(0, 0, 0, 0)' ? accent : '#ff5500');
    const isOrange =
      resolvedAccent === 'rgb(255, 85, 0)' || resolvedAccent === '#ff5500';
    style.setProperty('--tempo-accent', resolvedAccent);
    style.setProperty(
      '--tempo-accent-ink',
      isOrange ? (dark ? '#ff9866' : '#9e3400') : resolvedAccent,
    );
    const bg = surface || (modern ? (dark ? '#18181b' : '#ffffff') : dark ? '#303030' : '#f2f2f2');
    style.setProperty(
      '--tempo-accent-hover',
      surface
        ? dark
          ? `color-mix(in srgb, ${bg} 86%, #ffffff)`
          : `color-mix(in srgb, ${bg} 92%, #000000)`
        : '#282828',
    );
    style.setProperty('--tempo-selection-fg', dark ? '#141414' : '#ffffff');
    style.setProperty('--tempo-track', dark ? '#888' : '#6d6d6d');
    style.setProperty('--tempo-surface', bg);
    style.setProperty(
      '--tempo-border',
      modern
        ? `color-mix(in srgb, ${foreground} ${dark ? '12%' : '14%'}, transparent)`
        : dark
          ? bg === '#0b0b0b'
            ? '#6c6c6c'
            : bg === '#202020'
              ? '#7c7c7c'
              : `color-mix(in srgb, ${bg} 54%, #ffffff)`
          : '#6e6e6e',
    );
    style.setProperty(
      '--tempo-btn-bg',
      modern
        ? `color-mix(in srgb, ${foreground} ${dark ? '5.5%' : '4%'}, transparent)`
        : dark
          ? bg === '#0b0b0b'
            ? '#121212'
            : bg === '#202020'
              ? '#262626'
              : `color-mix(in srgb, ${bg} 92%, #ffffff)`
          : bg === '#ffffff' || bg === '#fff'
            ? '#f7f7f5'
            : `color-mix(in srgb, ${bg} 94%, #000000)`,
    );
    style.setProperty(
      '--tempo-hover',
      modern
        ? `color-mix(in srgb, ${foreground} ${dark ? '12%' : '9%'}, transparent)`
        : dark
          ? bg === '#0b0b0b'
            ? '#1c1c1c'
            : bg === '#202020'
              ? '#2c2c2c'
              : `color-mix(in srgb, ${bg} 86%, #ffffff)`
          : bg === '#ffffff' || bg === '#fff'
            ? '#ebebea'
            : `color-mix(in srgb, ${bg} 89%, #000000)`,
    );
    style.setProperty('--tempo-accent-surface', surface || '#242424');
    style.colorScheme = dark ? 'dark' : 'light';
    style.fontFamily = fontFamily;
    themeChanged();
  }

  function syncArtworkIndicator(description) {
    const ui = readUI();
    if (!ui) return;
    const { rate, trackKey, failure } = readPlayback();
    const artwork = document.querySelector(
      '.playControls__soundBadge .playbackSoundBadge__avatar',
    );
    if (ui.artwork !== artwork) {
      ui.artwork?.classList.remove('soundcloud-tempo-artwork');
      ui.artworkIndicator?.remove();
      ui.artwork = artwork;
      ui.artworkIndicator = null;
    }
    if (!artwork) {
      return;
    }
    if (!ui.artworkIndicator?.isConnected) {
      artwork
        .querySelectorAll('#soundcloud-tempo-artwork-indicator')
        .forEach((node) => {
          node.remove();
        });
      const indicator = document.createElement('span');
      indicator.id = 'soundcloud-tempo-artwork-indicator';
      indicator.setAttribute('role', 'img');
      indicator.attachShadow({ mode: 'open' }).innerHTML = `
        <style>
          :host {
            position: absolute;
            inset: auto 1px 1px auto;
            display: grid;
            place-items: center;
            width: 18px;
            height: 18px;
            box-sizing: border-box;
            border: 1px solid #161616;
            border-radius: 3px;
            background: #ff5500;
            color: #141414;
            --logo-cutout: #ff5500;
            z-index: 1;
            line-height: 0;
          }
          :host([hidden]) {
            display: none;
          }
          svg {
            width: 100%;
            height: 100%;
            pointer-events: none;
          }
          @media (forced-colors: active) {
            :host {
              background: Canvas;
              color: CanvasText;
              border-color: CanvasText;
            }
          }
        </style>
        ${tempoLogo()}
      `;
      artwork.classList.add('soundcloud-tempo-artwork');
      artwork.append(indicator);
      ui.artworkIndicator = indicator;
    }
    const label = description;
    const indicator = ui.artworkIndicator;
    const hidden = rate === 1 || !trackKey || Boolean(failure);
    if (indicator.hidden !== hidden) {
      indicator.hidden = hidden;
    }
    if (indicator.title !== label) {
      indicator.title = label;
      indicator.setAttribute('aria-label', label);
    }
  }

  return { tempoLogo, syncTheme, syncArtworkIndicator };
}
