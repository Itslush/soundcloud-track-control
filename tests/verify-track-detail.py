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
    # Exercise the embedded MUI selectors in an isolated same-origin frame.
    page.evaluate("""() => { const f=document.createElement('iframe'); f.id='glass-fixture'; f.src='/n/fixture/track'; f.style='width:700px;height:420px;position:fixed;inset:0;z-index:99999'; document.body.append(f); }""")
    frame = page.frame_locator('#glass-fixture')
    frame.locator('html[data-tempo-embedded="true"][data-tempo-ui="modern"]').wait_for()
    frame.locator('body').evaluate("""e => { e.innerHTML = `<main>
      <section aria-label="Track header"><h1>Track</h1><button aria-label="Play">Play</button><canvas></canvas></section>
      <div id="fixture-divider" class="MuiStack-root"><h2>Details</h2><hr class="MuiDivider-root"></div>
      <p>Track description</p><div id="fixture-card" class="MuiPaper-root MuiCard-root"><a href="/artist">Artist</a></div>
      <ul aria-label="Comments"><li><button>Reply</button></li></ul></main>`; }""")
    root = frame.locator('html')
    header = frame.locator('section[aria-label="Track header"]')
    card = frame.locator('#fixture-card')
    divider = frame.locator('#fixture-divider')
    assert divider.evaluate("e => getComputedStyle(e).backgroundColor") == 'rgba(0, 0, 0, 0)'
    filters = []
    for preset in ['prism', 'dome']:
        root.evaluate("(e,p) => {e.dataset.tempoGlass=p; e.style.setProperty('--tempo-glass-i','1')}", preset)
        filters.append(card.evaluate('e => getComputedStyle(e).backdropFilter'))
    assert filters[0] != filters[1] and all('blur(' in f for f in filters), filters
    root.evaluate("e => {e.style.setProperty('--tempo-glass-i','0'); e.setAttribute('data-tempo-glass-off','')}")
    assert card.evaluate('e => getComputedStyle(e).backdropFilter') == 'none'
    assert header.evaluate('e => getComputedStyle(e).backdropFilter') == 'none'
    assert frame.locator('a[href="/artist"]').count() == 1 and frame.get_by_role('button', name='Reply').count() == 1
    frame.locator('body').screenshot(path=str(ROOT / 'test-results/track-embedded-fixture.png'))
    print('PASS: embedded header and cards follow glass presets and zero-intensity fallback; divider has no opaque strip.')
    print(f'PASS: artwork position, canvas retention, 800px content width and native seek to {seek_time:.1f}s.')
    browser.close()
