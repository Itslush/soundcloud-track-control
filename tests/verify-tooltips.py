from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    page = browser.new_page(viewport={'width': 1440, 'height': 850})
    page.set_default_timeout(4500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('soundcloud.tempo.uiRevamp','true')")
    page.add_init_script(userscript_source())
    page.route('https://soundcloud.com/**', lambda route: route.fulfill(path=str(ROOT / 'tests/fixtures/inline-fixture.html')))
    page.goto('https://soundcloud.com/test-artist/first-track')
    tip = page.locator('.tempo-tooltip')
    step = page.locator('.step-up').first
    step.hover()
    expect(tip).to_have_text('Increase tempo')
    expect(step).to_have_attribute('title', '')
    assert tip.bounding_box()['y'] < step.bounding_box()['y']
    page.mouse.move(450, 225)
    expect(step).to_have_attribute('title', 'Increase tempo')
    expect(tip).to_have_count(0)
    page.evaluate("""() => {
        document.body.insertAdjacentHTML('beforeend', `
        <button id="hot" style="position:fixed;right:4px;top:8px;z-index:50000"
                title="Unfollow"><svg width="20" height="20"><circle cx="10" cy="10" r="10"/></svg></button>
        <button id="untitled" aria-label="Existing host tooltip">Menu</button>`);
    }""")
    hot = page.locator('#hot')
    hot.locator('svg').hover()
    expect(tip).to_have_text('Unfollow')
    expect(hot).to_have_accessible_name('Unfollow')
    assert tip.bounding_box()['x'] + tip.bounding_box()['width'] < 1440
    hot.evaluate("el => el.title = 'Follow this artist'")
    expect(tip).to_have_text('Follow this artist')
    expect(hot).to_have_attribute('title', '')
    page.keyboard.press('Escape')
    expect(tip).to_have_count(0)
    page.mouse.move(450, 225)
    expect(hot).to_have_attribute('title', 'Follow this artist')
    assert hot.get_attribute('aria-label') is None
    page.locator('#untitled').focus()
    page.keyboard.press('Shift+Tab')
    expect(tip).to_have_text('Follow this artist')
    page.keyboard.press('Tab')
    expect(tip).to_have_count(0)
    page.locator('.settings-button').click()
    page.locator('[data-settings-tab="appearance"]').click()
    switch = page.locator('#visual-motion')
    switch.hover()
    expect(tip).to_have_text('Also animates Latest previews')
    assert tip.evaluate("el => el.matches(':popover-open')")
    page.locator('#ui-revamp').evaluate('el => el.click()')
    expect(tip).to_have_count(0)
    expect(switch).to_have_attribute('title', 'Also animates Latest previews')
    hot.hover()
    page.wait_for_timeout(450)
    expect(tip).to_have_count(0)
    expect(hot).to_have_attribute('title', 'Follow this artist')
    assert not errors, errors
    browser.close()
    print('Tooltips passed across the page, shadow controls and popovers, including keyboard, updates and opt-out.')
