import Globe from '../../node_modules/lucide/dist/esm/icons/globe.mjs';
import { createIconElement } from '../controls/tempo-ui-icons.js';

// Keep SoundCloud's own language dropdown, cookie manager and translated links.
export function installSiteLinks(doc) {
  const win = doc.defaultView;
  if (!doc.body || !win?.matchMedia || !win.HTMLElement?.prototype.showPopover)
    return () => {};
  const desktop = win.matchMedia(
    '(min-width:561px) and (min-height:431px) and (forced-colors:none)',
  );
  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.className = 'tempo-site-links tempo-rail-library__link';
  trigger.append(
    createIconElement(doc, Globe, { size: 15 }),
    'Site & language',
  );
  let footer;
  function reset() {
    trigger.remove();
    trigger.popoverTargetElement = null;
    if (!footer) return;
    if (footer.matches(':popover-open')) footer.hidePopover();
    footer.removeEventListener('click', dismiss);
    footer.removeAttribute('popover');
    delete footer.dataset.tempoLinks;
    footer = null;
  }
  function dismiss(event) {
    if (!event.target.closest('a,button')) return;
    const target = footer;
    win.setTimeout(() => {
      if (target.matches(':popover-open')) target.hidePopover();
    }, 0);
  }
  function sync() {
    const rail =
      doc.querySelector('.header__inner .header__right') ||
      doc.querySelector('.header__inner');
    if (!desktop.matches || !rail) return reset();
    if (footer?.isConnected && trigger.parentElement === rail) return;
    reset();
    footer = doc.querySelector(
      '.l-footer:not([popover]):has(.footer__localeSelector, a[href="/terms-of-use"])',
    );
    if (!footer) return;
    footer.dataset.tempoLinks = 'true';
    footer.popover = 'auto';
    footer.addEventListener('click', dismiss);
    trigger.popoverTargetElement = footer;
    rail.insertBefore(
      trigger,
      rail.querySelector(':scope > .header__forArtistsButton') ||
        rail.firstChild,
    );
  }
  const observer = new win.MutationObserver((records) => {
    if (!desktop.matches) return;
    if (footer?.isConnected && trigger.isConnected) return;
    if (footer && (!footer.isConnected || !trigger.isConnected)) return sync();
    const selector =
      '.l-footer,.footer__localeSelector,.header__inner,.header__right';
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (
          node.nodeType === 1 &&
          (node.matches(selector) || node.querySelector(selector))
        )
          return sync();
      }
    }
  });
  sync();
  observer.observe(doc.body, { childList: true, subtree: true });
  desktop.addEventListener('change', sync);
  return () => {
    observer.disconnect();
    desktop.removeEventListener('change', sync);
    reset();
  };
}
