"""Replay a WebI track frame while the native controls are hydrating."""
from playwright.sync_api import sync_playwright

from userscript_fixture import ROOT, browser_options

SOURCE = ROOT / 'src/soundcloud/tempo-embedded-pages.js'
TRACK = 'https://soundcloud.com/artist/track'
FRAME = 'https://soundcloud.com/n/artist/track'
CHILD = '''<!doctype html>
<section aria-label="Track header">
  <h1>Title</h1><img alt="Title">
  <time>0:00</time><span id="controls" class="MuiSkeleton-root">Loading</span>
</section>
<main><div class="MuiSkeleton-root">Comments</div><aside class="MuiSkeleton-root">Fans</aside></main>'''


def verify(browser):
    page = browser.new_page()
    page.set_default_timeout(3000)
    page.route('**/*', lambda route: route.fulfill(
        body=CHILD if route.request.url == FRAME else '<!doctype html><body>',
        content_type='text/html'))
    page.goto(TRACK)
    page.clock.install()
    page.add_script_tag(type='module', content=SOURCE.read_text(encoding='utf-8') + '''
      const noop = () => {};
      window.counts = { attach: 0, release: 0, scans: 0 };
      window.pages = createTempoEmbeddedPages({
        parseTrack: path => path, shareLink: text => text, copyLinks: () => false,
        mixerPointer: noop, mixerKeydown: noop, playerClick: noop,
        appearance: () => { counts.attach++; return () => counts.release++; },
        changed: () => counts.scans++,
      });
    ''')
    page.wait_for_function('!!window.pages')
    for mode in ('detach', 'replace', 'class'):
        page.evaluate('''url => new Promise(resolve => {
            const frame = document.createElement('iframe');
            frame.onload = () => resolve();
            frame.src = url;
            document.body.append(frame);
        })''', FRAME)
        frame = page.frame(url=FRAME)
        assert frame.locator('#controls').is_visible()
        assert frame.locator('[data-soundcloud-tempo-embedded]').count() == 0
        assert page.evaluate('pages.documents().length') == 0
        if mode != 'detach':
            if mode == 'replace':
                page.clock.fast_forward(16000)
                assert frame.get_by_role('button', name='Retry track details').is_visible()
                with page.expect_event('framenavigated', predicate=lambda f: f.url == FRAME):
                    frame.get_by_role('button', name='Retry track details').click()
                frame.wait_for_selector('#controls')
                assert page.url == TRACK
                assert frame.get_by_role('button', name='Retry track details').count() == 0
                frame.evaluate('''document.querySelector('#controls').outerHTML = '<button>Like</button>' ''')
            else:
                page.clock.fast_forward(16000)
                assert frame.get_by_role('button', name='Retry track details').is_visible()
                frame.evaluate("document.querySelector('#controls').className = 'loaded'")
            page.wait_for_function('pages.documents().length === 1')
            assert frame.get_by_role('button', name='Retry track details').count() == 0
            assert frame.locator('main .MuiSkeleton-root').count() == 2
            assert frame.locator('[data-soundcloud-tempo-embedded]').count() == 1
            before = page.evaluate('counts.scans')
            frame.evaluate('''async () => {
                const clock = document.querySelector('time');
                for (let i = 0; i < 60; i++) {
                    clock.textContent = '0:' + i;
                    clock.setAttribute('aria-label', clock.textContent);
                    await Promise.resolve();
                }
            }''')
            assert page.evaluate('counts.scans') == before, 'Clock updates caused artwork rescans'
            frame.evaluate("document.querySelector('h1').textContent = 'Next title'")
            frame.evaluate("document.querySelector('img').alt = 'Next title'")
            assert page.evaluate('counts.scans') == before + 2
        page.locator('iframe').evaluate('frame => frame.remove()')
        assert page.evaluate('counts.release === counts.attach')
    assert page.evaluate('counts.attach') == 4
    print('PASS: pending detach, native control replacement, independent loaders, 0 rescans on 120 ticks')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        verify(playwright.chromium.launch(**browser_options()))
