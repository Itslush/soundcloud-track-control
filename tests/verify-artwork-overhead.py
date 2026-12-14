import json
import os
import subprocess
from playwright.sync_api import sync_playwright

from userscript_fixture import ROOT, browser_options

source = subprocess.check_output(
    [os.environ.get('NODE', 'node'), '-p',
     "require('./tests/module-fixture.cjs')(['soundcloud/page-artwork.js','soundcloud/host-mutations.js'])"],
    cwd=ROOT, text=True, encoding='utf-8',
)

with sync_playwright() as p:
    browser = p.chromium.launch(**browser_options(), headless=True, args=['--mute-audio'])
    results = []
    for count in [500, 1000]:
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_content('<main></main>')
        page.add_script_tag(content=source)
        report = page.evaluate('''async count => {
          const flush = () => new Promise(resolve => requestAnimationFrame(resolve));
          const main = document.querySelector('main');
          const key = index => `/artist/track-${index}`;
          const saved = new Map();
          for (let index = 0; index < count; index++) {
            const link = document.createElement('a');
            link.href = key(index);
            const artwork = document.createElement('div');
            artwork.className = 'image';
            artwork.dataset.testArtwork = String(index);
            artwork.style.cssText = 'width:80px;height:80px';
            link.append(artwork);
            main.append(link);
            saved.set(key(index), .8);
          }
          const counters = { savedReads: 0, geometryReads: 0, documentScans: 0 };
          const scan = Document.prototype.querySelectorAll;
          Document.prototype.querySelectorAll = function(...args) {
            counters.documentScans++;
            return scan.apply(this, args);
          };
          const geometry = Element.prototype.getBoundingClientRect;
          Element.prototype.getBoundingClientRect = function() {
            if (this.hasAttribute('data-test-artwork')) counters.geometryReads++;
            return geometry.call(this);
          };
          const reset = () => Object.keys(counters).forEach(key => counters[key] = 0);
          const snapshot = () => ({...counters});
          const check = (condition, detail) => { if (!condition) throw Error(JSON.stringify(detail)); };
          let playback = { trackKey: key(0), rate: .5, failure: '' };
          const artwork = createPageArtwork({
            parseTrackKey: href => typeof href === 'string' && /^\\/artist\\/track-/.test(href) ? href : '',
            readSavedRate: track => { counters.savedReads++; return saved.get(track) ?? null; },
            formatRate: value => `${value}×`,
            tempoLogo: () => '<svg></svg>',
            readTrack: () => playback,
            readEmbeddedPages: () => null,
          });
          const node = index => main.children[index].firstElementChild;
          const badge = index => node(index).querySelector('.soundcloud-tempo-page-indicator');
          artwork.schedule(); await flush();
          const initial = snapshot();
          check(initial.savedReads === count && initial.geometryReads === count, initial);
          reset();
          for (let update = 0; update < 20; update++) {
            playback.rate = .51 + update / 100;
            artwork.schedule(); await flush();
          }
          const tempoUpdates = snapshot();
          check(Object.values(tempoUpdates).every(value => value === 0), tempoUpdates);
          check(badge(0).title === 'Playing at 0.7×', badge(0).title);
          playback = { trackKey: key(1), rate: .6, failure: '' };
          artwork.schedule(); await flush();
          check(badge(0).title === 'Saved tempo 0.8×' && badge(0).dataset.active === 'false', badge(0).title);
          check(badge(1).title === 'Playing at 0.6×', badge(1).title);
          playback.failure = 'Playback unavailable';
          artwork.schedule(); await flush();
          check(badge(1).title === 'Saved tempo 0.8×' && badge(1).dataset.active === 'false', badge(1).title);
          playback.failure = ''; playback.rate = 1;
          artwork.schedule(); await flush();
          check(badge(1).title === 'Saved tempo 0.8×' && badge(1).dataset.active === 'false', badge(1).title);
          playback.rate = .6;
          artwork.schedule(); await flush();
          check(badge(1).title === 'Playing at 0.6×', badge(1).title);
          reset();
          saved.set(key(400), .65);
          artwork.refreshSaved(key(400)); await flush();
          const savedUpdate = snapshot();
          check(savedUpdate.savedReads === 1 && savedUpdate.geometryReads === 0 && savedUpdate.documentScans === 0, savedUpdate);
          check(badge(400).title === 'Saved tempo 0.65×', badge(400).title);
          reset();
          saved.delete(key(400));
          window.dispatchEvent(new StorageEvent('storage', {key:'soundcloud.tempo.track.' + encodeURIComponent(key(400))}));
          await flush();
          check(badge(400).hidden && counters.savedReads === 1, snapshot());
          const removed = main.lastElementChild;
          const removedBadge = removed.querySelector('.soundcloud-tempo-page-indicator');
          removed.remove(); artwork.markDirty(); artwork.schedule(); await flush();
          check(!removedBadge.isConnected, 'Removed artwork badge remains connected');
          reset();
          node(3).style.width = '40px';
          window.dispatchEvent(new Event('resize')); await flush();
          check(badge(3).dataset.small === 'true', badge(3).dataset.small);
          const resized = snapshot();
          reset();
          artwork.schedule(); await flush();
          check(Object.values(counters).every(value => value === 0), snapshot());
          saved.set(key(10), .9); artwork.refreshSaved(); await flush();
          check(badge(10).title === 'Saved tempo 0.9×', badge(10).title);
          observeHostMutations({
            document, readControl: () => null, isAudio: () => false, apply: () => {},
            markDirty: artwork.markDirty, scheduleRefresh: artwork.schedule,
          });
          const settle = async () => { await Promise.resolve(); await flush(); };
          reset();
          const duplicate = main.firstElementChild.cloneNode(true);
          const fresh = document.createElement('div');
          fresh.className = 'playableTile';
          fresh.innerHTML = `<a class="playableTile__mainHeading" href="${key(count)}">New</a>
            <div class="playableTile__artwork"><div class="image" data-test-artwork style="width:32px"></div></div>`;
          const nested = main.firstElementChild.cloneNode(true);
          const batch = document.createElement('section');
          batch.append(nested);
          saved.set(key(count), .75);
          main.append(duplicate, fresh, batch);
          await settle();
          const appended = snapshot();
          check(appended.documentScans === 0 && appended.savedReads === 1 && appended.geometryReads === 3, appended);
          const marker = '.soundcloud-tempo-page-indicator';
          check(duplicate.querySelectorAll(marker).length === 1 && nested.querySelector(marker).shadowRoot, 'Duplicate badge');
          const freshBadge = fresh.querySelector(marker);
          check(freshBadge.title === 'Saved tempo 0.75×' && freshBadge.dataset.small === 'true', 'New card');
          reset();
          fresh.remove(); batch.remove(); await settle();
          check(!fresh.contains(freshBadge) && !nested.querySelector(marker), 'Detached cards retained their badges');
          check(Object.values(counters).every(value => value === 0), snapshot());
          const row = document.createElement('div');
          row.className='trackItem';
          row.innerHTML = `<a class="trackItem__trackTitle" href="${key(count+1)}">More</a>
            <div class="trackItem__image" data-test-artwork style="width:32px"><div class="image"></div></div>`;
          saved.set(key(count+1),.7);
          main.append(row); await settle();
          check(counters.documentScans===0 && counters.geometryReads===1 && counters.savedReads===1, snapshot());
          check(row.querySelector(marker)?.title==='Saved tempo 0.7×','Appended playlist row');
          duplicate.setAttribute('href', key(1)); await settle();
          check(duplicate.querySelector(marker).dataset.active === 'true', 'Recycled link did not update');
          duplicate.setAttribute('href', '/artist/sets/example'); await settle();
          check(!duplicate.querySelector(marker), 'Recycled link kept a stale badge');
          return {count, initial, tempoUpdates, savedUpdate, resized, appended};
        }''', count)
        assert errors == [], errors
        results.append(report)
        page.close()
    # Regression check: playlist rows (.trackItem__image, .compactTrackListItem__image),
    # sidebar rows (.soundBadge__artwork), and playlist hero artwork all hue-shift for active tracks.
    playlist_page = browser.new_page()
    playlist_page.set_content('''
      <div class="fullHero__artwork"><div class="image"><span class="image__full" id="pl-hero"></span></div></div>
      <div class="trackItem">
        <div class="trackItem__image"><div class="image"><span class="image__full" id="pl-row-1"></span></div></div>
        <a class="trackItem__trackTitle" href="/artist/track-a?in=artist/sets/mix">Track A</a>
      </div>
      <div class="trackItem">
        <div class="trackItem__image"><div class="image"><span class="image__full" id="pl-row-2"></span></div></div>
        <a class="trackItem__trackTitle" href="/artist/track-b?in=artist/sets/mix">Track B</a>
      </div>
      <div class="compactTrackListItem">
        <div class="compactTrackListItem__image"><div class="image"><span class="image__full" id="compact-1"></span></div></div>
        <a class="compactTrackListItem__trackTitle" href="/artist/track-a?in=artist/sets/mix">Track A</a>
      </div>
      <div class="soundBadge">
        <span class="soundBadge__artwork"><div class="image"><span class="image__full" id="sidebar-1"></span></div></span>
        <a class="soundTitle__title" href="/artist/track-a">Track A</a>
      </div>
    ''')
    playlist_page.add_script_tag(content=source)
    pl_result = playlist_page.evaluate('''async () => {
      const flush = () => new Promise(resolve => requestAnimationFrame(resolve));
      let playback = { trackKey: '/artist/track-a', rate: 1, shift: -4, preserve: false, failure: '' };
      const artwork = createPageArtwork({
        parseTrackKey: href => {
          if (!href) return '';
          const path = new URL(href, 'https://soundcloud.com').pathname;
          return /^\\/[^/]+\\/[^/]+$/.test(path) ? path : '';
        },
        readSavedRate: () => null,
        formatRate: v => `${v}×`,
        tempoLogo: () => '<svg></svg>',
        readTrack: () => playback,
        readEmbeddedPages: () => null,
      });
      artwork.schedule(); await flush();
      const shifted = {
        row1: document.getElementById('pl-row-1').style.filter,
        row2: document.getElementById('pl-row-2').style.filter,
        compact1: document.getElementById('compact-1').style.filter,
        sidebar1: document.getElementById('sidebar-1').style.filter,
        hero: document.getElementById('pl-hero').style.filter,
      };
      playback = { trackKey: '/other/outside-track', rate: 1, shift: -4, preserve: false, failure: '' };
      artwork.schedule(); await flush();
      const cleared = {
        row1: document.getElementById('pl-row-1').style.filter,
        hero: document.getElementById('pl-hero').style.filter,
      };
      return { shifted, cleared };
    }''')
    assert pl_result['shifted']['row1'] == 'hue-rotate(-60deg)', pl_result
    assert pl_result['shifted']['row2'] == '', pl_result
    assert pl_result['shifted']['compact1'] == 'hue-rotate(-60deg)', pl_result
    assert pl_result['shifted']['sidebar1'] == 'hue-rotate(-60deg)', pl_result
    assert pl_result['shifted']['hero'] == 'hue-rotate(-60deg)', pl_result
    assert pl_result['cleared']['row1'] == '' and pl_result['cleared']['hero'] == '', pl_result
    playlist_page.close()
    browser.close()
    print(json.dumps({'scope': 'isolated real DOM; operation counts, not weak-device CPU or heap', 'results': results}, indent=2))
