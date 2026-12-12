import importlib
from playwright.sync_api import sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

showcase = importlib.import_module('capture-showcase')
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    context = browser.new_context(viewport={'width': 1440, 'height': 920})
    context.add_init_script(showcase.MUTE + '\n' + (ROOT / 'tests/fixtures/buffered-player-probe.js').read_text() + "\nlocalStorage.setItem('soundcloud.tempo.uiRevamp','true');localStorage.setItem('soundcloud.tempo.appearance','charcoal');\n" + userscript_source())
    page = context.new_page()
    showcase.load_track(page, showcase.TRACK)
    hero = page.locator('.fullListenHero:not(:has(.fullHero__tracksSummary))')
    assert hero.count() == 1, 'Expected legacy track page in public session'
    waveform = hero.locator('.waveform')
    assert waveform.locator('canvas').count() >= 2
    assert waveform.locator('canvas').first.evaluate("el => getComputedStyle(el).maskImage !== 'none'")
    assert waveform.locator('.waveformCommentsNode').evaluate("el => getComputedStyle(el).maskImage === 'none'")
    assert hero.locator('.fullHero__artwork').bounding_box()['x'] > hero.locator('.fullHero__title').bounding_box()['x']
    assert waveform.is_visible()
    waveform.click(position={'x': waveform.bounding_box()['width'] * .6, 'y': 65})
    page.wait_for_timeout(500)
    waveform.click(position={'x': waveform.bounding_box()['width'] * .6, 'y': 65})
    page.wait_for_timeout(500)
    seek_time = page.evaluate('() => Math.max(...[...capturedMedia].map(m => m.currentTime))')
    assert seek_time > 60, f'Native seek did not advance: {seek_time}'
    page.mouse.move(8, 8)
    page.wait_for_timeout(350)
    assert waveform.locator('.waveformCommentsNode').evaluate("el => Number(getComputedStyle(el).opacity) < 0.5")
    page.screenshot(path=str(ROOT / 'test-results/track-detail-desktop.png'))
    page.set_viewport_size({'width': 800, 'height': 900})
    page.wait_for_timeout(300)
    page.screenshot(path=str(ROOT / 'test-results/track-detail-800.png'))
    assert page.locator('.listenEngagement').bounding_box()['width'] > 400
    page.set_viewport_size({'width': 390, 'height': 844})
    page.evaluate('window.scrollTo(0, 0)')
    page.wait_for_timeout(300)
    print('390 hero', hero.bounding_box(), 'URL', page.url)
    page.screenshot(path=str(ROOT / 'test-results/track-detail-390.png'))
    print(f'PASS: artwork position, canvas retention, 800px content width and native seek to {seek_time:.1f}s.')
    browser.close()
