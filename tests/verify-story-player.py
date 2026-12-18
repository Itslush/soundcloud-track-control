"""Run the built userscript against a local artist-shortcuts portal and detached audio."""
import base64
import io
import math
import struct
import wave

from PIL import Image, ImageStat
from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

clip = io.BytesIO()
with wave.open(clip, 'wb') as sound:
    sound.setparams((1, 2, 8000, 0, 'NONE', ''))
    tone = [int(15000 * math.sin(2 * math.pi * 92 * n / 8000)) for n in range(8000)]
    sound.writeframes(struct.pack('<8000h', *tone) * 20)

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
  if (window.resetOnClose) mainTrack.currentTime = 0;
  else if (wasPlaying) mainTrack.play();
}
function openViewer(index=0) {
  window.wasPlaying = !mainTrack.paused;
  mainTrack.pause();
  document.body.classList.add('g-overflow-hidden');
  if (window.earlyClip) {
    window.sample = new Audio(window.wav);
    sample.play();
  }
  setTimeout(() => {
    document.body.insertAdjacentHTML('beforeend', window.portal);
    selectArtist(document.querySelectorAll('.artistNavigationItem__button')[index]);
  }, window.earlyClip ? 220 : 0)
}
function selectArtist(button) {
  document.querySelector('.artistNavigationItem--isActive')?.classList.remove('artistNavigationItem--isActive');
  button.classList.add('artistNavigationItem--isActive');
  document.querySelector('.storyItemViewerHeader__username').textContent = button.textContent;
  changePost(0);
}
function changePost(n) {
  if (!window.earlyClip) window.sample?.pause();
  document.querySelector('.story__artwork__anchor').href = '/artist/song-' + n;
  document.querySelector('.story__track__title').textContent = n ? 'Long track title '.repeat(8) : 'Midnight';
  document.querySelector('.storyItemInfo__timeIndicator').innerHTML = (n ? '' :
    '<svg class="storyItemInfo__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M1 6l3-3 3 3M4 3v9h3M15 10l-3 3-3-3M12 13V4H9"/></svg>') +
    '<span class="storyItemInfo__text">' + (n ? 'Posted' : 'Reposted') + ' a track · </span><time>2 days ago</time>';
  if (!window.earlyClip) {
    window.sample = new Audio(window.wav);
    sample.play();
  }
  window.earlyClip=false;
}
</script>
"""
fixture = (ROOT / 'tests/fixtures/inline-fixture.html').read_text(encoding='utf-8')
html = fixture[:fixture.index('<main>')] + gallery + host + fixture[fixture.index('<div class="playControls"'):]
html = html.replace('class="playControls"', 'class="playControls m-visible"')


def verify_preview_glass(page, dock):
    # A composited parent can make a nested backdrop transparent even though
    # getComputedStyle still reports a working filter. Check the actual pixels.
    page.evaluate("document.querySelector('.playControls__bg')?.remove()")
    stripes = page.add_style_tag(content="""
        .playControls.playControls { will-change:opacity !important }
        body::after { content:""; position:fixed; inset:auto 0 0; height:260px; z-index:10;
          pointer-events:none; background:repeating-linear-gradient(90deg,black 0 4px,white 4px 8px) !important }
        .artistShortcutsModalContent,.tempo-player-spectrum { visibility:hidden !important }
    """)
    bar = dock.bounding_box()
    x = round(bar['x'] + bar['width']/2)-80
    top = round(bar['y'])
    def contrast():
        # A clipped browser capture can change Chromium's SVG backdrop sampling region.
        image = Image.open(io.BytesIO(page.screenshot())).convert('L')
        return [ImageStat.Stat(image.crop((x,y,x+160,y+10))).stddev[0] for y in (top-42,top+15)]

    def halfway(selector):
        return page.evaluate("""async selector => {
            document.querySelector(selector).click();
            const start = performance.now();
            let surface, transitions;
            do {
                await new Promise(requestAnimationFrame);
                surface = document.querySelector('.tempo-preview-surface');
                transitions = surface?.getAnimations({subtree:true});
            } while (!transitions?.length && performance.now() - start < 2000);
            if (!transitions?.length) throw new Error('Missing dock animation on ' + selector);
            for (const transition of transitions) {
                transition.pause();
                transition.currentTime = transition.effect.getTiming().duration / 2;
            }
            const player = document.querySelector('.playControls');
            return player.getBoundingClientRect().top - surface.querySelector('path').getBoundingClientRect().top;
        }""", selector)

    plain, closed = contrast()
    limit = max(12, closed + 8)
    assert plain > 100 and closed < plain * 0.6, (plain, closed)
    glass = dock.evaluate('el => getComputedStyle(el).backdropFilter')
    assert 'prism' in glass, glass
    surface = page.locator('.tempo-preview-surface')
    assert 0 < halfway('.artistShortcutTile__button') < 64
    expect(surface).to_have_css('backdrop-filter', glass)
    assert max(contrast()) < limit
    finish = 'el => el.getAnimations({subtree:true}).forEach(a => a.finish())'
    surface.evaluate(finish)
    assert max(contrast()) < limit
    assert 0 < halfway('.artistShortcutsModalContent__closeButton') < 64
    assert contrast()[1] < limit
    surface.evaluate(finish)
    expect(surface).to_have_count(0)
    expect(dock).to_have_css('backdrop-filter', glass)
    assert contrast()[1] < limit
    stripes.evaluate('el => el.remove()')


with sync_playwright() as runtime:
    browser = runtime.chromium.launch(args=['--mute-audio'], **browser_options())
    page = browser.new_page(viewport={'width': 2200, 'height': 950}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://soundcloud.com/**', lambda route: route.fulfill(body=html, content_type='text/html'))
    page.add_init_script("""
        localStorage.setItem('soundcloud.tempo.visualMotion','true');
        localStorage.setItem('soundcloud.tempo.uiRevamp','true');
        localStorage.setItem('soundcloud.tempo.appearance','charcoal');
        localStorage.setItem('soundcloud.tempo.bgShaders',JSON.stringify({visualizer:'bars'}));
    """ + userscript_source())
    page.goto('https://soundcloud.com/discover')
    page.evaluate('([portal,wav]) => Object.assign(window,{portal,wav}) && true', [portal, 'data:audio/wav;base64,' + base64.b64encode(clip.getvalue()).decode()])
    page.evaluate('window.mainTrack = new Audio(wav);mainTrack.muted = true; mainTrack.play()')
    page.wait_for_function('!mainTrack.paused && mainTrack.currentTime > 0')
    expect(page.locator('.tempo-nt-expand')).to_be_visible()
    assert page.locator('.l-main > .sidebarModule').count() == 1
    assert page.locator('.l-main').evaluate("e => e.firstElementChild.matches('.sidebarModule')")
    assert page.locator('.l-container').bounding_box()['width'] == 1680
    assert page.locator('.playControls').bounding_box()['width'] == 1944
    page.locator('.settings-button').click()
    page.locator('[data-settings-tab=appearance]').click()
    dock = page.locator('.playControls')
    filters = set()
    for preset in ['crystal', 'frost', 'dome', 'prism']:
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
    verify_preview_glass(page, dock)
    strip = page.locator('.tileGallery__slider')
    all_artists = page.locator('.tempo-nt-expand')
    expect(all_artists).to_have_text('Show all')
    expect(strip.locator('.artistShortcutTile__button')).to_have_count(len(people))
    all_artists.click()
    expect(strip).to_be_visible()
    expect(all_artists).to_have_text('One row')
    assert strip.evaluate("""el => {
      const frame=el.getBoundingClientRect();
      return frame.height>140 && [...el.querySelectorAll('.artistShortcutTile__button')].every(button=>{
        const r=button.getBoundingClientRect();
        return r.left>=frame.left-1 && r.right<=frame.right+1 && r.bottom<=frame.bottom+1;
      });
    }""")
    all_artists.click()
    expect(strip).to_be_visible()
    assert strip.bounding_box()['height'] < 90
    page.locator('.tempo-nt-star').nth(2).click()
    expect(page.locator('.artistShortcutTile__username').first).to_have_text('Kara')
    strip.hover()
    page.mouse.wheel(0, 290)
    page.wait_for_function("document.querySelector('.tileGallery__slider').scrollLeft > 0", timeout=2500)
    page.evaluate("mainTrack.currentTime = 6; window.resetOnClose=true; window.ctx=new AudioContext(); ctx.createMediaElementSource(mainTrack).connect(ctx.destination); ctx.resume()")
    assert page.locator('.sidebarModule').bounding_box()['height'] < 100
    assert page.locator('[data-tempo-star-divider]').evaluate("e => parseFloat(getComputedStyle(e,'::after').height) > 60")
    page.locator('.artistShortcutTile__button').first.click()
    pause = page.get_by_role('button', name='Pause preview')
    expect(pause).to_be_visible()
    assert page.evaluate('mainTrack.paused')
    page.evaluate("mainTrack.dispatchEvent(new Event('playing'))")
    expect(pause).to_be_visible()
    expect(page.locator('.tempo-preview-surface path')).to_have_count(1)
    expect(page.locator('.artistShortcutsModal')).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
    expect(page.locator('[data-tempo-previewing] .artistShortcutTile__username')).to_have_text('Kara')
    page.wait_for_function("""() => {
      const canvas = document.querySelector('.tempo-player-spectrum');
      if (!canvas?.width || !canvas.height) return false;
      const rgba = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
      return rgba.some((v,i)=>i%4===3 && v>30);
    }""", timeout=4000)
    page.locator('#shelf').click()
    expect(page.locator('#shelf')).to_have_text('Home works')
    expect(page.locator('body')).to_have_css('overflow-y','auto')
    pause.click()
    assert page.evaluate('sample.paused')
    page.locator('#rate-number').fill('1.25')
    page.locator('#rate-number').press('Enter')
    page.wait_for_function('sample.playbackRate===1.25',timeout=3000)
    page.locator('#quick-key-shift').fill('-2')
    page.locator('#quick-key-shift').press('Enter')
    expect(page.locator('#quick-key-shift')).to_have_value('-2')
    seek = page.get_by_role('slider', name='Preview position')
    seek.click(position={'x':seek.bounding_box()['width']*.45,'y':8})
    page.wait_for_function('Math.abs(sample.currentTime - 9) < .2')
    seek.press('ArrowLeft')
    page.wait_for_function('Math.abs(sample.currentTime - 8) < .2')
    seek.press('ArrowRight')
    page.get_by_role('button', name='Play preview').click()
    page.wait_for_function('!sample.paused && sample.currentTime > 9')
    assert page.locator('.artistShortcutsModal button:visible').count() == 1
    page.locator('.playControls__next').click()
    expect(page.locator('.story__track__title')).to_contain_text('Long track')
    expect(pause).to_be_visible()
    assert page.evaluate('sample.currentTime < 5')
    page.locator('.playControls__prev').click()
    expect(page.locator('.story__track__title')).to_have_text('Midnight')
    assert page.locator('.storyItemInfo__icon').evaluate("""icon=>{
        const mid = el=>{const r=el.getBoundingClientRect();return r.top + r.height/2};
        return Math.abs(mid(icon)-mid(icon.nextElementSibling)) < 1;
    }""")
    expect(pause).to_be_visible()
    assert pause.evaluate("""button => {
      const icon = getComputedStyle(button, '::after');
      return icon.display !== 'inline' && icon.maskImage !== 'none' && parseFloat(icon.width) >= 18;
    }""")
    page.mouse.move(10,10)
    page.evaluate("""() => {
        const color=document.createElement('div');
        color.style.cssText='position:fixed;inset:auto 0 0;height:260px;pointer-events:none;background:linear-gradient(115deg,#1d122580,#89355699,#1b496a99,#341438aa,#f3742c80)';
        document.body.prepend(color);
    }""")
    page.wait_for_timeout(300)
    page.screenshot(path=str(ROOT / 'test-results/story-attached-1124.png'))
    page.locator('.playControls__next').click()
    expect(page.locator('.story__track__title')).to_contain_text('Long track')
    for width, height in [(1124,626), (1325,884), (800,500), (580,620)]:
        page.set_viewport_size({'width':width, 'height':height})
        page.wait_for_function('''() => {
            const bar = document.querySelector('.playControls').getBoundingClientRect();
            const player = document.querySelector('.artistShortcutsModal').getBoundingClientRect();
            return Math.abs(bar.top - player.bottom) <= 1;
        }''', timeout=2000)
        page.wait_for_function("""() => {
            const bar = document.querySelector('.playControls').getBoundingClientRect();
            const top = document.querySelector('.artistShortcutsModal').getBoundingClientRect();
            const shape = document.querySelector('.tempo-preview-surface path').getBoundingClientRect();
            return Math.abs(shape.top-top.top)<1 && Math.abs(shape.bottom-bar.bottom)<1 &&
              Math.abs(shape.width-bar.width)<1 && Math.abs(top.left+top.width/2-bar.left-bar.width/2)<1;
        }""", timeout=2500)
        for selector in ['.artistShortcutsModalContent__closeButton', '.playControls__next', '.playControls__play', '.playbackTimeline__progressWrapper', '.story__track__title']:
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
    expect(page.locator('.artistShortcutsModal')).to_have_count(0)
    page.wait_for_function('!mainTrack.paused && mainTrack.currentTime>=6')
    assert page.evaluate('sample.paused && mainTrack.currentTime<9')
    expect(page.locator('.playbackTimeline__progressWrapper')).to_have_attribute('role','progressbar')
    assert page.evaluate("mainTrack.playbackRate === 1 && !localStorage.getItem('soundcloud.tempo.keyShift')")
    expect(page.locator('#quick-key-shift')).to_have_value('0')
    page.evaluate("window.resetOnClose=false; window.earlyClip=true")
    page.evaluate("document.querySelectorAll('.artistShortcutTile__badge').forEach(el => el.remove())")
    expect(page.locator('.sidebarModule')).to_have_attribute('data-tempo-caught-up','true')
    page.evaluate("document.querySelector('.artistShortcutTile__avatar').innerHTML = '<span class=artistShortcutTile__badge></span>'")
    expect(page.locator('.sidebarModule')).to_have_attribute('data-tempo-caught-up','false')
    page.locator('.artistShortcutTile__button').first.click()
    expect(pause).to_have_count(1)
    page.evaluate("() => { document.querySelector('.playControls__play').onclick = () => mainTrack.paused ? mainTrack.play() : mainTrack.pause() }")
    assert page.evaluate('mainTrack.paused && !sample.paused')
    page.locator('.playControls__play').click()
    assert page.evaluate('sample.paused && mainTrack.paused')
    page.locator('.playControls__play').click()
    assert page.evaluate('!sample.paused && mainTrack.paused')
    page.locator('.artistShortcutsModalContent__closeButton').click()
    expect(page.locator('.artistShortcutsModal')).to_have_count(0)
    assert page.evaluate('sample.paused && !mainTrack.paused')
    page.locator('.playControls__play').click()
    assert page.evaluate('mainTrack.paused')
    rate = page.locator('#rate-number')
    key = page.locator('#quick-key-shift')
    rate.fill('1.05')
    rate.press('Enter')
    key.fill('-2')
    key.press('Enter')
    page.evaluate('mainTrack.currentTime = 11')
    page.locator('.artistShortcutTile__button').first.click()
    expect(pause).to_be_visible()
    rate.fill('0.9')
    rate.press('Enter')
    key.fill('3')
    key.press('Enter')
    expect(key).to_have_value('3')
    page.locator('.artistShortcutsModalContent__closeButton').click()
    expect(rate).to_have_value('1.05')
    expect(key).to_have_value('-2')
    assert page.evaluate('mainTrack.paused && Math.abs(mainTrack.currentTime - 11) < .1')
    page.locator('.artistShortcutTile__button').first.click()
    pause.click()
    page.evaluate('mainTrack.play()')
    expect(page.locator('.artistShortcutsModal')).to_have_count(0)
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
