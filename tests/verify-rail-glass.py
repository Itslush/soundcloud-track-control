import io
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright
from userscript_fixture import browser_options

ROOT = Path(__file__).resolve().parent.parent
SCREENSHOTS = ROOT / 'test-results' / 'rail-glass'
SCREENSHOTS.mkdir(parents=True, exist_ok=True)
HTML = '''<!doctype html><html><head><style>
body { margin: 0 } ul { margin: 0; padding: 0; list-style: none }
.header__logoLink { height: 40px } .header__userNavAvatar { width: 26px; height: 26px }
.playControls__elements { min-height: 64px }
</style></head><body><header class="header"><div class="header__inner">
<div class="header__left"><div class="header__logo"><a class="header__logoLink">SoundCloud</a></div>
<nav class="header__navWrapper"><ul class="header__navMenu"><li><a>Home</a></li><li><a>Feed</a></li><li><a>Library</a></li></ul></nav></div>
<div class="header__middle"><form class="header__search"><input class="headerSearch__input"></form></div>
<div class="header__right"><div class="header__upsellWrapper"><a class="header__creatorUpsell">Creator</a><a class="header__fanUpsell">Fan</a></div><div class="header__upload"><a>Upload</a></div>
<div class="header__userNav"><button class="header__userNavUsernameButton"><span class="header__userNavAvatar"></span><span class="header__userNavUsername">Account</span></button><button class="header__userNavActivitiesButton" aria-label="Notifications">N</button><button class="header__userNavMessagesButton" aria-label="Messages">M</button></div><ul class="header__navMenu"><li><button class="header__moreButton" aria-label="Settings">...</button></li></ul></div>
</div></header><main>Fixture</main><div class="playControls m-visible"><div class="playControls__inner"><div class="playControls__wrapper l-container"><div class="playControls__bg"></div><div class="playControls__elements">Player</div></div></div></div></body></html>'''

with tempfile.TemporaryDirectory(prefix='tempo-rail-glass-') as tmp:
    bundle = Path(tmp) / 'appearance.js'
    subprocess.run(['node', '-e', "require('esbuild').buildSync({stdin:{contents:\"import {createTempoAppearance} from './src/appearance/tempo-appearance.js'; import {initMixerDock, setMixerVisible} from './src/controls/tempo-mixer.js'; window.makeAppearance = createTempoAppearance; window.initMixerDock = initMixerDock; window.setMixerVisible = setMixerVisible;\",resolveDir:process.cwd()},bundle:true,format:'iife',outfile:process.argv[1]})", str(bundle)], cwd=ROOT, check=True)
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(headless=True, **browser_options())
        page = browser.new_page(viewport={'width': 1124, 'height': 626})
        page.route('https://soundcloud.com/**', lambda route: route.fulfill(body=HTML, content_type='text/html'))
        page.goto('https://soundcloud.com/test')
        page.add_script_tag(path=str(bundle))
        page.evaluate('window.appearance = makeAppearance(); appearance.setUiRevamp(true)')
        for width, height in [(1124, 626), (1124, 760), (800, 500), (561, 431), (1680, 900)]:
            page.set_viewport_size({'width': width, 'height': height})
            for selector in ['.header__userNavUsernameButton', '.header__userNavActivitiesButton', '.header__userNavMessagesButton', '.header__moreButton']:
                box = page.locator(selector).bounding_box()
                assert box and 0 <= box['y'] and box['y'] + box['height'] <= height, (width, height, selector, box)
            page.screenshot(path=str(SCREENSHOTS / f'rail-{width}x{height}.png'))
        page.set_viewport_size({'width': 800, 'height': 500})
        page.locator('.tempo-rail-library__link').last.scroll_into_view_if_needed()
        assert page.locator('.header__moreButton').bounding_box()['y'] < 500
        page.set_viewport_size({'width': 1124, 'height': 626})
        # Verify the compositor actually blurs the page behind the nested player.
        # A computed filter on the inner background alone can leave it sharp.
        page.add_style_tag(content='main {position:fixed;inset:0;z-index:10;background: repeating-linear-gradient(to right,#000 0 4px,#fff 4px 8px) !important}')
        page.evaluate("appearance.setGlassStyle('frost')")
        dock = page.locator('.playControls')
        def contrast():
            image = Image.open(io.BytesIO(dock.screenshot())).convert('L')
            x, y = image.width // 2, image.height // 2
            return ImageStat.Stat(image.crop((x-100, y-10, x+100, y+10))).stddev[0]
        frosted = contrast()
        override = page.add_style_tag(content='html[data-tempo-ui] body .playControls.playControls.m-visible {backdrop-filter:none !important}')
        plain = contrast()
        override.evaluate('el => el.remove()')
        assert plain > 15 and frosted < plain / 3, (frosted, plain)
        results = {}
        for preset in ['crystal', 'prism', 'dome', 'frost']:
            page.evaluate('(preset) => { appearance.setGlassStyle(preset); appearance.setGlassIntensity(50) }', preset)
            low = page.locator('.playControls').evaluate('(el) => getComputedStyle(el).backdropFilter')
            page.evaluate('appearance.setGlassIntensity(150)')
            high = page.locator('.playControls').evaluate('(el) => getComputedStyle(el).backdropFilter')
            assert low != high and low != 'none' and high != 'none', (preset, low, high)
            results[preset] = high
            page.evaluate('appearance.setGlassIntensity(0)')
            assert page.locator('.playControls').evaluate('el => getComputedStyle(el).backdropFilter') == 'none'
            assert page.locator('html').evaluate("el => el.style.getPropertyValue('--tempo-glass-i')") == '0.00'
        assert len(set(results.values())) == 4, results
        page.evaluate("initMixerDock('https://example.com/', null); setMixerVisible(true, false)")
        mixer = page.locator('[aria-label="Two-deck mixer"]')
        assert mixer.evaluate('(el) => el.style.backdropFilter') == 'none'
        page.evaluate('appearance.setGlassIntensity(150)')
        page.wait_for_function("document.querySelector('[aria-label=\"Two-deck mixer\"]').style.backdropFilter !== 'none'")
        assert mixer.evaluate('el => getComputedStyle(el).backdropFilter') == page.locator('.playControls').evaluate('el => getComputedStyle(el).backdropFilter')
        page.reload()
        page.add_script_tag(path=str(bundle))
        page.evaluate('window.appearance = makeAppearance()')
        assert page.evaluate('appearance.glassStyle()') == 'frost'
        assert page.evaluate('appearance.glassIntensity()') == 150
        browser.close()
print(f'Rail geometry and player glass settings passed; screenshots: {SCREENSHOTS}')
