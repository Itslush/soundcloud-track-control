export function createTempoEmbeddedPages(api) {
  const frames = new Map();
  const widgetFrames = new Map();
  const layoutFrames = new Map();
  const escapedUrls = new WeakMap();
  const headerSelector = 'section[aria-label="Track header"]';
  const pendingControl = `${headerSelector} .MuiSkeleton-root`;
  const badgeSelector = '.soundcloud-tempo-page-indicator';
  const relevantSelector = `a[href], img, h1, ${headerSelector}`;

  function isSameOriginWidget(value) {
    try {
      const url = new URL(value);
      return (
        url.origin === location.origin &&
        url.protocol === 'https:' &&
        !url.username &&
        !url.password &&
        /^\/n\/embeds\/[^/]+(\/|$)/.test(
          url.pathname,
        )
      );
    } catch {
      return false;
    }
  }

  function inspectWidget(frame) {
    if (!frame.isConnected || frame.hasAttribute('sandbox')) return null;
    try {
      if (!isSameOriginWidget(frame.src)) return null;
      const doc = frame.contentDocument;
      const view = doc?.defaultView;
      if (
        !view ||
        !doc.documentElement ||
        !isSameOriginWidget(view.location.href)
      )
        return null;
      return doc;
    } catch {
      return null;
    }
  }

  function trackFromUrl(value) {
    const url = new URL(value);
    if (
      url.origin !== location.origin ||
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      !/^\/n\/[^/]+\/[^/]+(?:\/s-[\w-]+)?$/.test(url.pathname)
    )
      return '';
    return api.parseTrack(url.pathname.slice(2));
  }

  function isLayoutFrame(frame) {
    return (
      frame.matches(
        'iframe.webiIframeV2Layout, iframe.webiIframe, iframe[class*="webiIframe"]',
      ) || Boolean(frame.closest('.webiIframeV2Layout, [class*="webiIframe"]'))
    );
  }

  function escapeLayoutToHost(pathname) {
    const target = !pathname || pathname === '/' ? '/discover' : pathname;
    const exact =
      target === '/discover' || target === '/feed' || target === '/you/library'
        ? document.querySelector(`.header__navMenu a[href="${target}"]`)
        : null;
    const nav =
      exact ||
      document.querySelector(
        '.header__navMenu a[href="/discover"], .header__logoLink',
      );
    if (!nav) return false;
    nav.click();
    return true;
  }

  function installLayoutEscape(frame, doc, view) {
    if (!isLayoutFrame(frame)) return () => {};
    const onClick = (event) => {
      if (!event.isTrusted) return;
      const anchor = event
        .composedPath()
        .find((node) => node instanceof view.HTMLAnchorElement && node.href);
      if (!anchor) return;
      let parsed;
      try {
        parsed = new URL(anchor.href);
      } catch {
        return;
      }
      if (
        parsed.origin !== location.origin ||
        parsed.protocol !== 'https:' ||
        parsed.pathname.startsWith('/n/')
      )
        return;
      if (parsed.pathname !== '/' && parsed.pathname !== '/discover') return;
      if (escapeLayoutToHost(parsed.pathname)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    doc.addEventListener('click', onClick, true);
    return () => doc.removeEventListener('click', onClick, true);
  }

  function inspectLayout(frame) {
    if (
      !frame.isConnected ||
      frame.hasAttribute('sandbox') ||
      !isLayoutFrame(frame)
    )
      return null;
    try {
      const doc = frame.contentDocument;
      const view = doc?.defaultView;
      if (
        !view ||
        !doc.documentElement ||
        view.location.origin !== location.origin ||
        view.location.protocol !== 'https:'
      )
        return null;
      const pathname = view.location.pathname;
      if (/^\/(?:signin|signup|logout|checkout|oauth)(?:\/|$)/i.test(pathname))
        return null;
      return {
        doc,
        view,
        href: view.location.href,
        pathname,
      };
    } catch {
      return null;
    }
  }

  function inspect(frame) {
    if (!frame.isConnected || frame.hasAttribute('sandbox')) return null;
    try {
      if (!trackFromUrl(frame.src)) return null;
      const doc = frame.contentDocument;
      const view = doc?.defaultView;
      if (!view || !doc.documentElement) return null;
      const key = trackFromUrl(view.location.href);
      return key ? { doc, view, key } : null;
    } catch {
      return null;
    }
  }

  function current(entry) {
    const value = inspect(entry.frame);
    return value?.doc === entry.doc && value.key === entry.key;
  }

  function restoreLink(entry) {
    const link = entry.contextLink;
    if (!link) return;
    if (link.anchor.getAttribute('href') === link.shared)
      link.anchor.setAttribute('href', link.original);
    entry.contextLink = null;
  }

  function cancelIntent(entry) {
    entry.copyUntil = 0;
    restoreLink(entry);
  }

  function shareText(entry, text) {
    const copyUntil = entry.copyUntil;
    entry.copyUntil = 0;
    if (!current(entry)) return text;
    const shared = api.shareLink(text);
    if (shared !== text) return shared;
    if (
      !api.copyLinks() ||
      !copyUntil ||
      copyUntil < performance.now() ||
      entry.key !== api.currentTrack() ||
      typeof text !== 'string' ||
      text.length > 8000
    )
      return text;
    try {
      const url = new URL(text);
      if (
        url.origin !== 'https://on.soundcloud.com' ||
        url.username ||
        url.password ||
        url.hash ||
        !/^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
      )
        return text;
      return api.shareLink(`https://soundcloud.com${entry.key}`);
    } catch {
      return text;
    }
  }

  function listen(entry, target, type, callback, capture = false) {
    target.addEventListener(type, callback, capture);
    entry.cleanup.push(() =>
      target.removeEventListener(type, callback, capture),
    );
  }

  function installCopy(entry) {
    const { doc, view } = entry;
    listen(entry, doc, 'pointerdown', () => cancelIntent(entry), true);
    listen(entry, doc, 'keydown', () => cancelIntent(entry), true);
    listen(
      entry,
      doc,
      'click',
      (event) => {
        entry.copyUntil = 0;
        if (!event.isTrusted || !api.copyLinks() || !current(entry)) return;
        const button = event
          .composedPath()
          .find(
            (node) =>
              node instanceof view.Element &&
              node.matches('button[aria-label="Copy link"]'),
          );
        if (button?.closest(headerSelector) && entry.key === api.currentTrack())
          entry.copyUntil = performance.now() + 5000;
      },
      true,
    );
    listen(
      entry,
      doc,
      'contextmenu',
      (event) => {
        cancelIntent(entry);
        if (!api.copyLinks() || !current(entry)) return;
        const anchor = event
          .composedPath()
          .find((node) => node instanceof view.HTMLAnchorElement);
        const original = anchor?.getAttribute('href');
        if (original === undefined || original === null) return;
        const shared = api.shareLink(anchor.href);
        if (shared === anchor.href) return;
        entry.contextLink = { anchor, original, shared };
        anchor.setAttribute('href', shared);
      },
      true,
    );
    listen(entry, view, 'copy', (event) => {
      if (!api.copyLinks() || !event.clipboardData || !current(entry)) return;
      const target = doc.activeElement;
      const selected =
        target instanceof view.HTMLInputElement ||
        target instanceof view.HTMLTextAreaElement
          ? target.value.slice(
              target.selectionStart ?? 0,
              target.selectionEnd ?? 0,
            )
          : String(view.getSelection());
      const original = event.clipboardData.getData('text/plain') || selected;
      const shared = shareText(entry, original);
      if (shared === original) return;
      event.clipboardData.setData('text/plain', shared);
      event.clipboardData.clearData('text/html');
      event.preventDefault();
    });
    try {
      const clipboard = view.navigator.clipboard;
      if (!clipboard?.writeText) return;
      const original = clipboard.writeText;
      const writeText = (text) =>
        original.call(clipboard, shareText(entry, text));
      clipboard.writeText = writeText;
      entry.cleanup.push(() => {
        if (clipboard.writeText === writeText) clipboard.writeText = original;
      });
    } catch {}
  }

  function relevantMutation(mutation) {
    const { target } = mutation;
    if (mutation.type === 'attributes')
      return mutation.attributeName === 'aria-label'
        ? target.tagName === 'SECTION'
        : target.matches('a, img, source');
    // Cover fallback matching uses the title. Waveform and clock updates
    // inside the same header must not rescan all artwork on both pages.
    if (
      target.nodeType === 1 &&
      target.closest('h1') &&
      target.closest(headerSelector)
    )
      return true;
    return [...mutation.addedNodes, ...mutation.removedNodes].some(
      (node) =>
        node.nodeType === 1 &&
        !node.matches(badgeSelector) &&
        (node.matches(relevantSelector) ||
          node.querySelector(relevantSelector)),
    );
  }

  function detach(entry) {
    cancelIntent(entry);
    entry.observer.disconnect();
    for (const cleanup of entry.cleanup) cleanup();
    entry.style?.remove();
    entry.doc
      .querySelectorAll(badgeSelector)
      .forEach((badge) => badge.remove());
    entry.doc
      .querySelectorAll('.soundcloud-tempo-page-position')
      .forEach((artwork) =>
        artwork.classList.remove('soundcloud-tempo-page-position'),
      );
  }

  function watchLoading(entry) {
    // A slow response can recover on its own. Offer one manual retry without
    // resetting the parent player or replacing SoundCloud's loading controls.
    const { doc } = entry;
    let retry;
    const timer = setTimeout(() => {
      if (!current(entry) || !doc.querySelector(pendingControl)) return;
      retry = doc.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Retry track details';
      retry.style.cssText = `
        position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:1400;
        padding:9px 16px;border-radius:20px;cursor:pointer;font:600 13px system-ui;
        border:1px solid var(--tempo-revamp-hairline-strong,#777);
        color:var(--tempo-revamp-ink,#fff);background:var(--tempo-revamp-surface,#181818);
        box-shadow:0 4px 20px #0003;`;
      retry.onclick = () => {
        if (current(entry) && doc.querySelector(pendingControl))
          entry.view.location.reload();
      };
      doc.body?.append(retry);
    }, 15000);
    return () => {
      clearTimeout(timer);
      retry?.remove();
    };
  }

  function decorate(entry) {
    const { doc } = entry;
    if (doc.readyState === 'loading') return false;
    // Styling the document is independent of injecting controls into it.
    // The waveform and stats should match even while other requests wait.
    if (!entry.themed) {
      entry.themed = true;
      const releaseAppearance = api.appearance?.(doc);
      if (releaseAppearance) entry.cleanup.push(releaseAppearance);
    }
    // WebI can mount the cover before its server-rendered controls hydrate.
    // Leave that tree untouched until the native header has replaced its
    // placeholders. Independent loaders in comments or fans never gate it.
    entry.blocker = doc.querySelector(pendingControl);
    if (entry.blocker) {
      if (!entry.stopLoading) {
        entry.stopLoading = watchLoading(entry);
        entry.cleanup.push(entry.stopLoading);
      }
      return false;
    }
    entry.stopLoading?.();
    const style = entry.doc.createElement('style');
    style.dataset.soundcloudTempoEmbedded = '';
    style.textContent = `
      .soundcloud-tempo-page-position {
        position: relative;
      }
    `;
    (entry.doc.head || entry.doc.documentElement).append(style);
    entry.style = style;
    const releaseDj = api.djMode?.(entry.doc);
    if (releaseDj) entry.cleanup.push(releaseDj);
    return true;
  }

  function attach(frame, value) {
    const entry = {
      frame,
      ...value,
      cleanup: [],
      copyUntil: 0,
      contextLink: null,
    };
    const observeArtwork = () =>
      entry.observer.observe(entry.doc, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          'href',
          'src',
          'srcset',
          'alt',
          'sizes',
          'aria-label',
        ],
      });
    const ready = () => {
      if (entry.blocker?.isConnected && entry.blocker.matches(pendingControl))
        return;
      if (!current(entry)) return sync();
      if (!entry.style && decorate(entry)) {
        observeArtwork();
        api.changed();
      }
    };
    entry.observer = new MutationObserver((mutations) => {
      if (!entry.style) return ready();
      if (!mutations.some(relevantMutation)) return;
      if (!current(entry)) return sync();
      api.changed();
    });
    if (decorate(entry)) observeArtwork();
    else {
      entry.observer.observe(entry.doc, {
        childList: true,
        subtree: true,
        attributeFilter: ['class'],
      });
      listen(entry, entry.doc, 'DOMContentLoaded', ready);
    }
    installCopy(entry);
    entry.cleanup.push(installLayoutEscape(frame, entry.doc, entry.view));
    for (const type of ['pointerover', 'focusin'])
      listen(entry, entry.doc, type, api.mixerPointer, true);
    listen(entry, entry.doc, 'keydown', api.mixerKeydown, true);
    listen(entry, entry.doc, 'click', api.playerClick, true);
    listen(entry, entry.doc, 'pointerover', api.playerClick, true);
    listen(entry, entry.doc, 'pointerdown', api.playerClick, true);
    listen(entry, entry.doc, 'focusin', api.playerClick, true);
    listen(
      entry,
      entry.doc,
      'load',
      (event) => {
        if (entry.style && event.target instanceof entry.view.HTMLImageElement)
          api.changed();
      },
      true,
    );
    listen(entry, entry.view, 'hashchange', sync);
    listen(entry, entry.view, 'popstate', sync);
    return entry;
  }

  function sync() {
    let changed = false;
    for (const [frame, state] of frames) {
      const value = inspect(frame);
      if (
        state.entry &&
        (state.entry.doc !== value?.doc || state.entry.key !== value?.key)
      ) {
        detach(state.entry);
        state.entry = null;
        changed = true;
      }
      if (!frame.isConnected) {
        frame.removeEventListener('load', sync);
        frames.delete(frame);
        continue;
      }
      if (value && !state.entry) {
        state.entry = attach(frame, value);
        changed = true;
      }
    }
    for (const [frame, state] of widgetFrames) {
      const doc = inspectWidget(frame);
      if (state.doc && state.doc !== doc) {
        state.release?.();
        state.doc = null;
        state.release = null;
      }
      if (!frame.isConnected) {
        frame.removeEventListener('load', sync);
        widgetFrames.delete(frame);
        continue;
      }
      if (doc && !state.doc) {
        state.doc = doc;
        state.release = api.appearance?.(doc, { widget: true }) || null;
      }
    }
    for (const [frame, state] of layoutFrames) {
      if (!frame.isConnected) {
        state.cleanup?.();
        layoutFrames.delete(frame);
        continue;
      }
      const info = inspectLayout(frame);
      const trackAttached = Boolean(frames.get(frame)?.entry);
      if (info && (info.pathname === '/' || info.pathname === '/discover')) {
        if (escapedUrls.get(frame) !== info.href) {
          escapedUrls.set(frame, info.href);
          escapeLayoutToHost(info.pathname);
        }
      }
      const needsFallbackTheme = Boolean(info && !trackAttached);
      if (state.doc && (!needsFallbackTheme || state.doc !== info.doc)) {
        state.cleanup?.();
        state.doc = null;
        state.cleanup = null;
      }
      if (needsFallbackTheme && !state.doc) {
        let releaseAppearance = null;
        const attachFallback = () => {
          if (releaseAppearance || !frame.isConnected || frames.get(frame)?.entry)
            return;
          try {
            releaseAppearance = api.appearance?.(info.doc) || null;
          } catch {}
        };
        if (info.doc.readyState === 'loading') {
          info.doc.addEventListener('DOMContentLoaded', attachFallback, {
            once: true,
          });
        } else {
          attachFallback();
        }
        const releaseEscape = installLayoutEscape(frame, info.doc, info.view);
        state.doc = info.doc;
        state.cleanup = () => {
          info.doc.removeEventListener('DOMContentLoaded', attachFallback);
          releaseEscape();
          releaseAppearance?.();
          releaseAppearance = null;
        };
      }
    }
    if (changed) api.changed();
  }

  function discover() {
    for (const frame of document.querySelectorAll('iframe')) {
      if (!frames.has(frame)) {
        frames.set(frame, { entry: null });
        frame.addEventListener('load', sync);
      }
      if (!widgetFrames.has(frame) && isSameOriginWidget(frame.src)) {
        widgetFrames.set(frame, { doc: null, release: null });
      }
      if (!layoutFrames.has(frame) && isLayoutFrame(frame)) {
        layoutFrames.set(frame, { doc: null, cleanup: null });
      }
    }
    sync();
  }

  new MutationObserver((mutations) => {
    const changed = mutations.some((mutation) => {
      if (mutation.type === 'attributes')
        return mutation.target.tagName === 'IFRAME';
      return [...mutation.addedNodes, ...mutation.removedNodes].some(
        (node) =>
          node.nodeType === 1 &&
          (node.tagName === 'IFRAME' || node.querySelector('iframe')),
      );
    });
    if (changed) discover();
  }).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src', 'sandbox', 'class'],
  });
  const cancelAll = () => {
    for (const { entry } of frames.values()) if (entry) cancelIntent(entry);
  };
  document.addEventListener('pointerdown', cancelAll, true);
  document.addEventListener('keydown', cancelAll, true);
  window.addEventListener('pagehide', cancelAll);
  discover();

  return {
    documents: () =>
      [...frames.values()].flatMap(({ entry }) =>
        entry?.style && current(entry) ? [entry.doc] : [],
      ),
    key: (doc) => {
      for (const { entry } of frames.values())
        if (entry?.doc === doc && current(entry)) return entry.key;
      return '';
    },
  };
}
