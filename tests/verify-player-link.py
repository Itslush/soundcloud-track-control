import json

from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, soundcloud_share_url, userscript_source


fixture = (ROOT / 'tests/fixtures/inline-fixture.html').read_text(encoding='utf-8')
fixture = fixture.replace('class="playControls"', 'class="playControls m-visible"')
errors = []
SHARE_ID = 'a' * 32


def player(browser, width, touch=False, modern=True, api_calls=None):
    size = {'width': width, 'height': 850}
    page = browser.new_page(viewport=size, screen=size, has_touch=touch, is_mobile=touch)
    page.set_default_timeout(4000)
    page.on('pageerror', lambda e: errors.append(str(e)))

    def handle_route(route):
        url = route.request.url
        if '/api/shares' in url:
            body = None
            if route.request.post_data:
                body = json.loads(route.request.post_data)
            if api_calls is not None:
                api_calls.append({'method': route.request.method, 'url': url, 'body': body})
            origin = url.split('/soundcloud-tempo-control/')[0]
            route.fulfill(
                status=200,
                content_type='application/json',
                headers={'Access-Control-Allow-Origin': 'https://soundcloud.com'},
                body=json.dumps({
                    'id': SHARE_ID,
                    'state': 'ready',
                    'title': 'Another Track',
                    'url': f'{origin}/soundcloud-tempo-control/listen/{SHARE_ID}',
                }),
            )
            return
        if route.request.resource_type == 'document':
            route.fulfill(body=fixture, content_type='text/html')
        else:
            route.abort()

    page.route('**/*', handle_route)
    page.add_init_script(f"""
        localStorage.setItem('soundcloud.tempo.uiRevamp', '{str(modern).lower()}');
        localStorage.setItem('soundcloud.tempo.appearance', 'custom');
        localStorage.setItem('soundcloud.tempo.customTheme', JSON.stringify({{
            ground:'#181225',surface:'#241d3d',accent:'#e9aecc',accent2:'#baa2ef'
        }}));
        window.writes = [];
        navigator.clipboard.writeText = async text => {{
            if (window.deny) throw new DOMException('Denied', 'NotAllowedError');
            writes.push(text);
        }};
    """ + userscript_source())
    page.goto('https://soundcloud.com/discover')
    return page, page.get_by_role('button', name='Copy song link', exact=True)


with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    for modern in [True, False]:
        api_calls = []
        page, copy = player(browser, 1440, modern=modern, api_calls=api_calls)
        menu = page.locator('#copy-link-menu')
        opt_tempo = page.locator('#copy-link-tempo')
        opt_embed = page.locator('#copy-link-embed')
        opt_default = page.locator('#copy-link-default')
        expect(copy).to_be_enabled()
        assert copy.evaluate("b => getComputedStyle(b).color === getComputedStyle(b.nextElementSibling).color")
        for width in [1440, 1124, 780, 390, 360, 320]:
            page.set_viewport_size({'width': width, 'height': 850})
            copy.click()
            expect(menu).to_be_visible()
            opt_default.click()
            expect(menu).to_be_hidden()
            expect(copy.locator('.check')).to_be_visible()
            assert page.evaluate('writes.pop()') == 'https://soundcloud.com/test-artist/first-track'
            assert copy.evaluate("""button => {
                const controls = button.parentElement;
                const [save,copy,settings] = [...controls.querySelectorAll(':scope > button')]
                    .map(el => el.getBoundingClientRect());
                return save.right < copy.left && copy.right < settings.left &&
                    copy.width >= 24 && copy.y === save.y && copy.y === settings.y &&
                    controls.scrollWidth <= controls.clientWidth + 1 &&
                    save.left >= 0 && settings.right <= innerWidth;
            }"""), (modern, width)
        page.set_viewport_size({'width': 1440, 'height': 850})
        badge = page.locator('.playbackSoundBadge__titleLink')
        badge.evaluate("a => a.href = 'https://soundcloud.com/someone/another-track?si=example#t=15'")
        copy.focus()
        copy.press('Enter')
        expect(menu).to_be_visible()
        opt_default.click()
        assert page.evaluate('writes.pop()') == 'https://soundcloud.com/someone/another-track'
        page.locator('.settings-button').click()
        page.locator('#copy-tempo-links').check()
        page.keyboard.press('Escape')
        page.locator('#rate-number').fill('1.125')
        page.locator('#rate-number').press('Enter')
        copy.focus()
        copy.press('Space')
        expect(menu).to_be_visible()
        # Even with copy-tempo-links enabled, Without modifications stays plain.
        opt_default.click()
        assert page.evaluate('writes.pop()') == 'https://soundcloud.com/someone/another-track'
        copy.click()
        expect(menu).to_be_visible()
        opt_tempo.click()
        shared = page.evaluate('writes.pop()')
        assert soundcloud_share_url(shared).startswith('https://soundcloud.com/someone/another-track?sct=')
        expect(page.locator('#rate-number')).to_have_value('1.125')
        expect(page.locator('.memory')).to_have_attribute('aria-pressed', 'false')
        # Inline Discord embed render stays on SoundCloud (no redirect) and enforces 5-min cooldown.
        copy.click()
        expect(menu).to_be_visible()
        expect(opt_embed).to_be_enabled()
        opt_embed.click()
        expect(page.locator('#copy-link-embed-status')).to_contain_text('copied for Discord')
        assert page.url == 'https://soundcloud.com/discover'
        assert len(api_calls) == 1
        assert api_calls[0]['body']['publish'] is True
        assert api_calls[0]['body']['theme'] == '181225241d3de9aeccbaa2ef'
        masked = page.evaluate('writes.pop()')
        assert f'/soundcloud-tempo-control/listen/{SHARE_ID})' in masked
        expect(opt_embed).to_be_disabled()
        expect(page.locator('#copy-link-embed-sub')).to_contain_text('1 embed per 5 min')
        page.keyboard.press('Escape')
        expect(menu).to_be_hidden()
        # Clipboard permission error shows warning icon and accessible status.
        page.evaluate('window.deny = true')
        copy.click()
        opt_default.click()
        expect(copy.locator('.warning')).to_be_visible()
        expect(page.locator('.controls .status')).to_contain_text('Allow clipboard access')
        badge.evaluate("a => a.removeAttribute('href')")
        expect(copy).to_be_disabled()
        assert page.evaluate('writes.length') == 0
        page.close()
    for width in [320, 390]:
        page, copy = player(browser, width, touch=True)
        expect(page.locator('.touch-transport .copy-song-link')).to_be_visible()
        copy.tap()
        expect(page.locator('#copy-link-menu')).to_be_visible()
        assert page.locator('#copy-link-default').evaluate("el => el.getBoundingClientRect().height >= 44")
        page.locator('#copy-link-default').tap()
        assert page.evaluate('writes.pop()') == 'https://soundcloud.com/test-artist/first-track'
        assert copy.evaluate("""el => el.offsetWidth >= 44 && el.offsetHeight >= 44 &&
            el.previousElementSibling.getBoundingClientRect().right <= el.getBoundingClientRect().left""")
        page.close()
    assert not errors, errors
    print(json.dumps({'player_link': 'passed', 'touch': [320, 390]}))
