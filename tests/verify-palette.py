"""Exercise both halves of theme import using only local assets."""
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from userscript_fixture import ROOT, SITE_URL, browser_options, userscript_source

with sync_playwright() as pw:
    browser = pw.chromium.launch(**browser_options(), headless=True)
    context = browser.new_context(viewport={'width': 1360, 'height': 820})
    visits = []
    def route(request):
        url = request.request.url
        if url.startswith(SITE_URL):
            relative = urlsplit(url).path.removeprefix(urlsplit(SITE_URL).path)
            path = ROOT/'dist/site'/relative
            return request.fulfill(path=path/'index.html' if path.is_dir() else path)
        if url.startswith('https://soundcloud.com/discover'):
            visits.append(url)
            return request.fulfill(content_type='text/html', body='<title>Fixture</title>')
        request.abort()
    context.route('**/*', route)
    context.add_init_script("""if (location.hostname==='soundcloud.com') {
      localStorage.setItem('soundcloud.tempo.appearance','custom');
      localStorage.setItem('soundcloud.tempo.customTheme',JSON.stringify({ground:'#151124',surface:'#282038',accent:'#b7a3ff',accent2:'#fd84bb'}));
    }""" + userscript_source())
    page = context.new_page()
    page.set_default_timeout(6500)
    page.goto(SITE_URL+'#sct-theme='+'e'*32+'.'+'f'*24)
    assert page.locator('html').get_attribute('data-palette') is None
    assert not visits
    page.locator('.site-appearance summary').click()
    page.locator('#match-plugin').click()
    palette = '151124282038b7a3fffd84bb'
    expect(page.locator('html')).to_have_attribute('data-palette',palette)
    assert len(visits)==1
    assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()") == '#b7a3ff'
    page.goto(SITE_URL+'guide/')
    expect(page.locator('html')).to_have_attribute('data-palette',palette)
    page.goto(SITE_URL)
    page.wait_for_function("getComputedStyle(document.querySelector('.hero-actions .primary')).backgroundColor === 'rgb(183, 163, 255)'")
    page.screenshot(path=str(ROOT/'test-results/palette14.png'))
    page.locator('.site-appearance summary').click()
    page.locator('[data-site-theme="light"]').click()
    page.reload()
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    assert page.locator('html').get_attribute('data-palette') is None
    browser.close()
print('Passed cross-origin color import, rejected unrequested response, persistence and manual override.')
