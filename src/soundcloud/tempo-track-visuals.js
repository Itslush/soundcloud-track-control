import { formatPitchNotice } from '../sharing/tempo-pitch-notice.js';
import { artworkTransition } from '../appearance/artwork-transition.js';
import { artworkFilter } from '../appearance/artwork-filter.js';

export function readTrackArtwork(element) {
  if (!element) return 'none';
  const image = element.matches('img') ? element : element.querySelector('img');
  const source =
    image?.currentSrc || (image?.getAttribute('src') ? image.src : '');
  if (source) return `url(${JSON.stringify(source)})`;
  for (const candidate of [
    ...element.querySelectorAll('.image__full, .sc-artwork, .image'),
    element,
  ]) {
    const background =
      element.ownerDocument.defaultView.getComputedStyle(
        candidate,
      ).backgroundImage;
    if (background !== 'none') return background;
  }
  return 'none';
}

export function createTrackVisuals({ document, readTrack }) {
  let layer,
    incoming,
    nextTrack,
    notice,
    filteredImage,
    nativeFilter = '';
  const avatar = () =>
    document.querySelector(
      '.playControls__soundBadge .playbackSoundBadge__avatar',
    );
  const path = (url) => new URL(url, document.location.href).pathname;

  function overlap(state) {
    if (!state) {
      layer?.remove();
      layer = incoming = nextTrack = null;
      return;
    }
    if (!layer) {
      const host = avatar();
      if (!host) return;
      nextTrack = state.nextTrack ? path(state.nextTrack) : null;
      layer = document.createElement('span');
      layer.className = 'soundcloud-tempo-crossfade-artwork';
      layer.style.filter = filteredImage?.style.filter || '';
      layer.setAttribute('aria-hidden', 'true');
      const outgoing = document.createElement('span');
      outgoing.style.backgroundImage = readTrackArtwork(host);
      incoming = document.createElement('span');
      incoming.className = 'soundcloud-tempo-incoming-artwork';
      layer.append(outgoing, incoming);
      host.append(layer);
      if (nextTrack) {
        for (const link of document.querySelectorAll('a[href]')) {
          if (path(link.href) !== nextTrack) continue;
          const row = link.closest('.queueItemView, .sound, .playableTile');
          const image = row?.querySelector(
            '.queueItemView__artwork, .sound__coverArt, .playableTile__artwork',
          );
          const background = readTrackArtwork(image);
          if (background !== 'none') {
            incoming.style.backgroundImage = background;
            break;
          }
        }
      }
    }
    const host = avatar();
    if (!host) return;
    if (layer.parentElement !== host) host.append(layer);
    if (nextTrack && readTrack() === nextTrack) {
      const background = readTrackArtwork(host);
      if (background !== 'none') incoming.style.backgroundImage = background;
    }
    const { progress, start, end } = artworkTransition(
      incoming.style.backgroundImage ? state.progress : 0,
    );
    layer.style.setProperty('--tempo-artwork-progress', String(progress));
    layer.style.setProperty('--tempo-artwork-start', `${start * 100}%`);
    layer.style.setProperty('--tempo-artwork-end', `${end * 100}%`);
  }

  function pitch(shift, rate = 1, preserve = false) {
    const currentAvatar = avatar();
    const currentImage = currentAvatar?.querySelector('.image');
    if (filteredImage !== currentImage) {
      if (filteredImage) filteredImage.style.filter = nativeFilter;
      filteredImage = currentImage;
      nativeFilter = currentImage?.style.filter || '';
    }
    const themeGraded =
      document.documentElement?.getAttribute('data-tempo-artwork-color') === 'true';
    const filter = themeGraded ? '' : artworkFilter(rate, shift, preserve);
    if (currentImage)
      currentImage.style.filter = [nativeFilter, filter]
        .filter(Boolean)
        .join(' ');
    if (layer) layer.style.filter = filter;
    const host = document.querySelector(
      '.playControls__soundBadge .playbackSoundBadge__titleContextContainer',
    );
    if (!host) {
      notice?.remove();
      notice = null;
      return;
    }
    if (!notice || notice.parentElement !== host) {
      notice?.remove();
      notice = document.createElement('span');
      notice.className = 'soundcloud-tempo-pitch-notice';
      host.append(notice);
    }
    const prefixText = 'Pitch shifted ';
    const value = formatPitchNotice(shift, '');
    const text = value ? prefixText + value : '';
    if (notice.title !== text) {
      notice.title = text;
      if (text) {
        const prefix = document.createElement('span');
        prefix.className = 'soundcloud-tempo-pitch-prefix';
        prefix.textContent = prefixText;
        notice.replaceChildren(prefix, value);
      } else notice.replaceChildren();
    }
    notice.hidden = !text;
  }
  return { overlap, pitch };
}
