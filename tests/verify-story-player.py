"""Run the built userscript against a local artist-shortcuts portal and detached audio."""
import base64
import io
import wave

from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

clip = io.BytesIO()
with wave.open(clip, 'wb') as sound:
    sound.setparams((1, 2, 8000, 0, 'NONE', ''))
    sound.writeframes(bytes(8000 * 2 * 20))

people = ['Violet', 'Deniz', 'Kara', 'Mira', 'Apollo', 'Rhythm Club', 'Underground'] + [f'Artist {i}' for i in range(8, 24)]
slides = ''.join(f"""<div class="tileGallery__sliderPanelSlide" data-tile-index="{i}">
  <button class="artistShortcutTile__button" onclick="openViewer({i})"><span class="artistShortcutTile__avatar" style="background:hsl({i*40},32%,44%);background-clip:content-box">
  <span class="artistShortcutTile__badge"></span></span><span class="artistShortcutTile__username">{person}</span></button>
</div>""" for i, person in enumerate(people))
rows = ''.join(f"""<li class="artistNavigation__listItem"><button class="artistNavigationItem__button {'artistNavigationItem--isRead' if i % 3 == 2 else ''}" onclick="selectArtist(this)">
  <span class="artistNavigationItem__row"><span class="artistNavigationItem__avatar" style="border-radius:50%;background:hsl({i*40},32%,44%)"></span>
  <span class="artistNavigationItem__name">{person}</span></span></button></li>""" for i, person in enumerate(people))
gallery = f"""<div class="l-container l-content"><div class="l-fluid-fixed"><div class="l-main"><button id="shelf" onclick="this.textContent='Home works'">Home shelf</button><div style="height:200vh"></div></div><aside class="l-sidebar-right">
<section class="sidebarModule"><div class="sidebarHeader">New tracks</div><div class="artistShortcutsGallery tileGallery">
<div class="tileGallery__slider"><div class="tileGallery__sliderPanel" style="display:flex">{slides}</div></div></div></section>
</aside></div></div>"""
portal = f"""<div class="fullScreenOverlay"><div class="artistShortcutsContentContainer"><div class="artistShortcutsModal theme-dark">
<div class="artistShortcutsModalContent"><h2 class="modal__heading">Latest from people you follow</h2>
<div class="modal__body"><div class="artistShortcutsLayout__navigation"><ul class="artistNavigation__list">{rows}</ul></div>
<div class="artistShortcutsLayout__stories">
<button class="story__navigation__button story__navigation__left" onclick="changePost(0)">‹</button>
<div class="artistShortcutsLayout__stories__wrapper">
<header class="storyItemViewerHeader"><div class="storyItemViewerHeader__top"><div class="storyItemProgress"><div class="storyItemProgress__progressbar storyItemProgress__progressbar-current" style="width:60%"></div></div><div class="storyItemProgress"></div></div>
<div class="storyItemViewerHeader__bottom"><div class="storyItemViewerHeader__info"><div class="storyItemViewerHeader__username"></div>
<div class="storyItemInfo__timeIndicator">Reposted a track · 2 days ago</div></div></div></header>
<div class="story__animatedContainer"><div class="story__artwork"><a class="story__artwork__anchor" href="/artist/song#stories_autoplay=1">
<img class="artwork" alt="" width="360" height="360" style="background:linear-gradient(140deg,#4c486c,#e59386)">
<div class="story__track"><div><span class="story__track__title">Midnight</span></div><div class="story__track__artist">Kara</div></div></a></div></div>
<div class="storyFooter"><button>Like</button><button>More</button></div></div>
<button class="story__navigation__button story__navigation__right" onclick="changePost(1)">›</button>
</div></div></div><div class="artistsShortcutsLayout__actionButtonBar">
<button class="artistShortcutsModalContent__closeButton" onclick="closeViewer()">×</button></div></div></div></div>"""
host = """
<style>
.fullScreenOverlay{position:fixed;inset:0;z-index:5000}.g-overflow-hidden{overflow:hidden!important}
.artistShortcutsContentContainer>div{display:flex;flex:1}
.artistsShortcutsLayout__actionButtonBar{position:absolute}
.artistNavigation__list{list-style:none;padding:0;margin:0}
.artistNavigationItem__button,.artistShortcutTile__button{height:auto}
.artistNavigationItem__row,.storyFooter{display:flex;align-items:center}
.storyFooter{justify-content:space-between}
.artistNavigationItem__avatar{height:48px;width:48px}
.artistShortcutsLayout__stories__wrapper{display:flex;flex-direction:column}
.story__artwork{height:100%;display:flex}.story__artwork__anchor{width:100%}
.story__track{position:absolute;bottom:8px;left:8px}
</style>
<script>
function closeViewer() {
  sample.pause();
  document.body.classList.remove('g-overflow-hidden');
  document.querySelector('.fullScreenOverlay').remove();
  if (wasPlaying) mainTrack.play();
}
function openViewer(index=0) {
  window.wasPlaying = !mainTrack.paused;
  mainTrack.pause();
  document.body.classList.add('g-overflow-hidden');
  setTimeout(() => {
    document.body.insertAdjacentHTML('beforeend', window.portal);
    selectArtist(document.querySelectorAll('.artistNavigationItem__button')[index]);
  }, 0)
}
function selectArtist(button) {
  document.querySelector('.artistNavigationItem--isActive')?.classList.remove('artistNavigationItem--isActive');
  button.classList.add('artistNavigationItem--isActive');
  document.querySelector('.storyItemViewerHeader__username').textContent = button.textContent;
  changePost(0);
}
function changePost(n) {
  window.sample?.pause();
  document.querySelector('.story__artwork__anchor').href = '/artist/song-' + n;
  document.querySelector('.story__track__title').textContent = n ? 'Long track title '.repeat(8) : 'Midnight';
  document.querySelector('.storyItemInfo__timeIndicator').textContent = (n ? 'Posted' : 'Reposted') + ' a track · 2 days ago';
  window.sample = new Audio(window.wav);
  sample.muted = true;
  sample.play();
}
</script>
"""
fixture = (ROOT / 'tests/fixtures/inline-fixture.html').read_text(encoding='utf-8')
html = fixture[:fixture.index('<main>')] + gallery + host + fixture[fixture.index('<div class="playControls"'):]
html = html.replace('class="playControls"', 'class="playControls m-visible"')

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(args=['--mute-audio'], **browser_options())
    page = browser.new_page(viewport={'width': 2200, 'height': 950})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://soundcloud.com/**', lambda route: route.fulfill(body=html, content_type='text/html'))
    page.add_init_script("localStorage.setItem('soundcloud.tempo.uiRevamp','true');localStorage.setItem('soundcloud.tempo.appearance','charcoal');" + userscript_source())
    page.goto('https://soundcloud.com/discover')
    page.evaluate('([portal,wav]) => Object.assign(window,{portal,wav}) && true', [portal, 'data:audio/wav;base64,' + base64.b64encode(clip.getvalue()).decode()])
    page.evaluate('window.mainTrack = new Audio(wav);mainTrack.muted = true; mainTrack.play()')
    page.wait_for_function('!mainTrack.paused && mainTrack.currentTime > 0')
    expect(page.locator('.tempo-nt-expand')).to_be_visible()
    assert page.locator('.l-main > .sidebarModule').count() == 1
    assert page.locator('.l-main').evaluate("e => e.firstElementChild.matches('.sidebarModule')")
    assert page.locator('.l-container').bounding_box()['width'] == 1680
    assert page.locator('.playControls').bounding_box()['width'] == 1624
    page.locator('.settings-button').click()
    page.locator('[data-settings-tab=appearance]').click()
    dock = page.locator('.playControls')
    filters = set()
    for preset in ['prism', 'frost', 'dome', 'crystal']:
        page.locator(f'[name=glass-style][value={preset}]').check()
        filters.add(dock.evaluate('el => getComputedStyle(el).backdropFilter'))
    assert len(filters) == 4 and 'none' not in filters, filters
    page.locator('#glass-intensity').fill('0')
    expect(dock).to_have_css('backdrop-filter', 'none')
    page.locator('#glass-intensity').fill('100')
    page.locator('#solid-player').check()
    expect(dock).to_have_css('backdrop-filter', 'none')
    page.locator('#solid-player').uncheck()
    page.locator('.close-settings').click()
    page.set_viewport_size({'width':1124, 'height':626})
    strip = page.locator('.tileGallery__slider')
    page.locator('.tempo-nt-expand').click()
    expect(strip).to_be_hidden()
    page.locator('.tempo-nt-expand').click()
    page.locator('.tempo-nt-star').nth(2).click()
    expect(page.locator('.artistShortcutTile__username').first).to_have_text('Kara')
    strip.hover()
    page.mouse.wheel(0, 290)
    page.wait_for_function("document.querySelector('.tileGallery__slider').scrollLeft > 0", timeout=2500)
    page.locator('.artistShortcutTile__button').first.click()
    pause = page.get_by_role('button', name='Pause preview')
    expect(pause).to_be_visible()
    assert page.evaluate('mainTrack.paused')
    expect(page.locator('[data-tempo-previewing] .artistShortcutTile__username')).to_have_text('Kara')
    page.locator('#shelf').click()
    expect(page.locator('#shelf')).to_have_text('Home works')
    expect(page.locator('body')).to_have_css('overflow-y','auto')
    pause.click()
    assert page.evaluate('sample.paused')
    seek = page.get_by_role('slider', name='Preview position')
    seek.fill('9')
    page.wait_for_function('Math.abs(sample.currentTime - 9) < .2')
    page.get_by_role('button', name='Play preview').click()
    page.wait_for_function('!sample.paused && sample.currentTime > 9')
    page.locator('.story__navigation__right').click()
    expect(pause).to_be_visible()
    assert page.evaluate('sample.currentTime < 5')
    page.screenshot(path=str(ROOT / 'test-results/story-attached-1124.png'))
    for width, height in [(1124,626), (1325,884), (800,500), (580,620)]:
        page.set_viewport_size({'width':width, 'height':height})
        page.wait_for_function('''() => {
            const bar = document.querySelector('.playControls').getBoundingClientRect();
            const player = document.querySelector('.artistShortcutsModal').getBoundingClientRect();
            return Math.abs(bar.top - player.bottom) <= 1;
        }''', timeout=2000)
        for selector in ['.artistShortcutsModalContent__closeButton', '.story__navigation__right', '.tempo-preview button', '.tempo-preview input', '.story__track__title']:
            box = page.locator(selector).bounding_box()
            assert box and 0 <= box['x'] and box['x'] + box['width'] <= width and 0 <= box['y'] and box['y'] + box['height'] <= height, (width, selector, box)
        assert page.locator('.artistShortcutsLayout__stories').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        assert page.locator('.story__track__title').bounding_box()['x'] >= page.locator('img.artwork').evaluate('el=>el.getBoundingClientRect().right')
    strip.hover()
    page.mouse.wheel(0, 250)
    page.wait_for_function("document.querySelector('.tileGallery__slider').scrollLeft > 0", timeout=2500)
    page.locator('.artistShortcutTile__button').last.click()
    expect(page.locator('.artistNavigationItem__button').last).to_have_attribute('aria-current', 'true')
    expect(page.locator('.fullScreenOverlay')).to_have_count(1)
    expect(pause).to_be_visible()
    page.locator('.artistShortcutsModalContent__closeButton').click()
    expect(page.locator('.tempo-preview')).to_have_count(0)
    page.wait_for_function('!mainTrack.paused')
    page.evaluate("document.querySelectorAll('.artistShortcutTile__badge').forEach(el => el.remove())")
    expect(page.locator('.sidebarModule')).to_have_attribute('data-tempo-caught-up','true')
    page.evaluate("document.querySelector('.artistShortcutTile__avatar').innerHTML = '<span class=artistShortcutTile__badge></span>'")
    expect(page.locator('.sidebarModule')).to_have_attribute('data-tempo-caught-up','false')
    page.locator('.artistShortcutTile__button').first.click()
    expect(pause).to_have_count(1)
    page.evaluate("() => { document.querySelector('.playControls__play').onclick = () => mainTrack.paused ? mainTrack.play() : mainTrack.pause() }")
    assert page.evaluate('mainTrack.paused && !sample.paused')
    page.locator('.playControls__play').click()
    expect(page.locator('.tempo-preview')).to_have_count(0)
    assert page.evaluate('sample.paused && !mainTrack.paused')
    page.evaluate('mainTrack.pause()')
    page.locator('.artistShortcutTile__button').first.click()
    expect(pause).to_be_visible()
    page.locator('.artistShortcutsModalContent__closeButton').click()
    assert page.evaluate('mainTrack.paused')
    page.locator('.artistShortcutTile__button').first.click()
    pause.click()
    page.evaluate('mainTrack.play()')
    expect(page.locator('.tempo-preview')).to_have_count(0)
    assert page.evaluate('!mainTrack.paused')
    page.evaluate('''() => {
      document.body.insertAdjacentHTML('afterbegin', '<div class="header__inner"><div class="header__left"><ul class="header__navMenu"><li><a href="/you/library" data-menu-name="library" class="selected">Library</a></li></ul></div><div class="header__middle"></div><div class="header__userNav"></div></div>');
      history.pushState({}, '', '/you/likes'); window.dispatchEvent(new PopStateEvent('popstate'));
    }''')
    expect(page.locator('.tempo-rail-library__link[data-tempo-rail-item="likes"]')).to_have_class('tempo-rail-library__link is-active')
    expect(page.locator('[data-menu-name=library]')).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
    assert page.locator('.l-main > .sidebarModule').count() == 0
    assert not errors, errors
    browser.close()
print('Preview playback, navigation, layout, viewed states and reopening passed')
