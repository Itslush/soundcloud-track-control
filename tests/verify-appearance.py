import hashlib
import importlib.util
import json
import os
import subprocess

from playwright.sync_api import expect, sync_playwright

from userscript_fixture import ROOT, browser_options, userscript_source, text_contrast

ATTRIBUTE = 'data-tempo-appearance'
KEY = 'soundcloud.tempo.appearance'
TRACK = 'https://soundcloud.com/sewerslvt/bring-me-the-horizon-drown-sewerslvt-remix'


def theme(page, mode):
    page.locator('[data-settings-tab="themes"]').click()
    page.locator(f'[name=appearance][value={mode}]').check()
    if mode == 'native':
        expect(page.locator(f'html[{ATTRIBUTE}]')).to_have_count(0)
    else:
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, mode)


def fixture(browser):
    context = browser.new_context(viewport={'width': 1440, 'height': 1000})
    context.add_init_script(userscript_source())
    context.route('https://soundcloud.com/**', lambda route: route.fulfill(path=str(ROOT / 'tests/fixtures/inline-fixture.html')))
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    try:
        page.goto('https://soundcloud.com/test-artist/first-track')
        expect(page.locator('#rate-slider')).to_be_visible()
        original = page.locator('body').evaluate('el => getComputedStyle(el).backgroundColor')
        page.locator('.settings-button').click()
        page.locator('[data-settings-tab="appearance"]').click()
        theme(page, 'light')
        expect(page.locator('body')).to_have_css('background-color', 'rgb(244, 244, 244)')
        assert page.locator('#tempo-settings').evaluate("el => getComputedStyle(el).backdropFilter.includes('blur(') && (getComputedStyle(el).backgroundColor.includes('1 1 1') || getComputedStyle(el).backgroundColor.includes('255, 255, 255'))")
        assert text_contrast(page.locator('#tempo-settings')) >= 4.5
        page.reload()
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, 'light')
        page.locator('.settings-button').click()
        assert page.locator('#tempo-settings').evaluate("el => getComputedStyle(el).backdropFilter.includes('blur(') && (getComputedStyle(el).backgroundColor.includes('1 1 1') || getComputedStyle(el).backgroundColor.includes('255, 255, 255'))")
        assert text_contrast(page.locator('#tempo-settings')) >= 4.5
        page.locator('[data-settings-tab="appearance"]').click()
        theme(page, 'charcoal')
        expect(page.locator('body')).to_have_css('background-color', 'rgb(17, 17, 17)')
        assert page.locator('#tempo-settings').evaluate("el => getComputedStyle(el).backdropFilter.includes('blur(') && (getComputedStyle(el).backgroundColor.includes('0.125') || getComputedStyle(el).backgroundColor.includes('32, 32, 32'))")
        page.evaluate('''() => {
            const frame = document.createElement('iframe');
            frame.id = 'appearance-frame';
            frame.src = 'https://soundcloud.com/n/test-artist/first-track';
            document.querySelector('main').append(frame);
        }''')
        embedded = page.frame_locator('#appearance-frame')
        expect(embedded.locator('html')).to_have_attribute(ATTRIBUTE, 'charcoal')
        expect(embedded.locator('body')).to_have_css('background-color', 'rgb(17, 17, 17)')
        page.locator('[value=charcoal][name=appearance]').press('ArrowRight')
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, 'oled')
        expect(page.locator('body')).to_have_css('background-color', 'rgb(0, 0, 0)')
        assert page.locator('#tempo-settings').evaluate("el => getComputedStyle(el).backdropFilter.includes('blur(') && (getComputedStyle(el).backgroundColor.includes('0.043') || getComputedStyle(el).backgroundColor.includes('11, 11, 11'))")
        expect(embedded.locator('html')).to_have_attribute(ATTRIBUTE, 'oled')
        expect(embedded.locator('body')).to_have_css('background-color', 'rgb(0, 0, 0)')
        page.locator('[data-settings-tab="appearance"]').click()
        page.locator('#ui-revamp').check()
        page.locator('#oil-spill').check()
        expect(page.locator('.soundcloud-tempo-oil canvas')).to_have_count(1)
        expect(embedded.locator('html')).to_have_attribute('data-tempo-bg-fx','true')
        expect(embedded.locator('body')).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
        expect(embedded.locator('.soundcloud-tempo-oil, .soundcloud-tempo-starfield')).to_have_count(0)
        page.locator('#oil-spill').uncheck()
        page.locator('#ui-revamp').uncheck()
        expect(embedded.locator('.soundcloud-tempo-starfield')).to_have_count(1)
        page.evaluate('''() => {
            const frame = document.querySelector('#appearance-frame');
            window.detachedAppearanceDocument = frame.contentDocument;
            frame.remove();
        }''')
        page.wait_for_function('!detachedAppearanceDocument.documentElement.hasAttribute("data-tempo-appearance")')
        assert page.evaluate('(key) => localStorage.getItem(key)', KEY) == 'oled'
        page.reload()
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, 'oled')
        second = context.new_page()
        second.goto('https://soundcloud.com/test-artist/second-track')
        second.locator('.settings-button').click()
        second.locator('[data-settings-tab="appearance"]').click()
        theme(second, 'charcoal')
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, 'charcoal')
        theme(second, 'native')
        expect(page.locator(f'html[{ATTRIBUTE}]')).to_have_count(0)
        expect(page.locator('body')).to_have_css('background-color', original)
        second.close()
        # Verify new SoundCloud themes, accent override, and Experimental UI toggle + sub-options.
        page.locator('.settings-button').click()
        page.locator('[data-settings-tab="appearance"]').click()
        for mode, expected_bg in [
            ('frost', 'rgb(228, 240, 251)'),
            ('paper', 'rgb(245, 238, 223)'),
            ('matcha', 'rgb(230, 241, 228)'),
            ('sakura', 'rgb(252, 232, 239)'),
            ('linen', 'rgb(242, 231, 220)'),
            ('lavender', 'rgb(239, 233, 252)'),
            ('peach', 'rgb(253, 236, 224)'),
            ('glacier', 'rgb(225, 245, 243)'),
            ('sand', 'rgb(238, 228, 209)'),
            ('sollight', 'rgb(253, 246, 227)'),
            ('rosequartz', 'rgb(248, 226, 232)'),
            ('swiss', 'rgb(236, 236, 236)'),
            ('cyber', 'rgb(16, 8, 38)'),
            ('synthwave', 'rgb(28, 10, 56)'),
            ('matrix', 'rgb(4, 26, 11)'),
            ('vaporwave', 'rgb(20, 25, 61)'),
            ('bloodmoon', 'rgb(33, 5, 9)'),
            ('hyperblue', 'rgb(5, 20, 56)'),
            ('midnight', 'rgb(11, 21, 48)'),
            ('tape', 'rgb(30, 24, 18)'),
            ('abyss', 'rgb(6, 34, 41)'),
            ('velvet', 'rgb(36, 12, 22)'),
            ('nord', 'rgb(36, 41, 51)'),
            ('espresso', 'rgb(33, 21, 15)'),
            ('forest', 'rgb(35, 45, 39)'),
            ('crimson', 'rgb(28, 8, 16)'),
            ('graphite', 'rgb(28, 33, 41)'),
            ('amber', 'rgb(20, 13, 4)'),
            ('dracula', 'rgb(40, 42, 54)'),
            ('mocha', 'rgb(30, 30, 46)'),
            ('tokyonight', 'rgb(26, 27, 38)'),
            ('gruvbox', 'rgb(40, 40, 40)'),
            ('emerald', 'rgb(7, 33, 25)'),
            ('copper', 'rgb(18, 34, 34)'),
            ('plum', 'rgb(32, 16, 46)'),
            ('slate', 'rgb(25, 34, 45)'),
        ]:
            theme(page, mode)
            expect(page.locator('body')).to_have_css('background-color', expected_bg)
            assert text_contrast(page.locator('#tempo-settings')) >= 4.5
        theme(page, 'adaptive')
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, 'adaptive')
        page.locator('#accent-color').select_option('cyan', force=True)
        expect(page.locator('html')).to_have_attribute('data-tempo-accent', 'cyan')
        page.locator('[data-settings-tab="appearance"]').click()
        for glass in ['prism', 'dome', 'frost', 'crystal']:
            page.locator(f'input[name="glass-style"][value="{glass}"]').check(force=True)
            expect(page.locator('#soundcloud-tempo-control')).to_have_attribute('data-tempo-glass', glass)
            assert 'blur(' in page.locator('#tempo-settings').evaluate('e => getComputedStyle(e).backdropFilter')
        expect(page.locator('#ui-revamp')).not_to_be_checked()
        expect(page.locator('.revamp-options')).to_be_hidden()
        page.locator('#ui-revamp').check()
        expect(page.locator('html')).to_have_attribute('data-tempo-ui', 'modern')
        expect(page.locator('html')).to_have_attribute('data-tempo-ambient', 'true')
        expect(page.locator('.revamp-options')).to_be_visible()
        # Every native secondary button in the frosted footer bar must stay transparent.
        assert page.evaluate('''() => {
            const btns = [...document.querySelectorAll('.playControls button:not(.playControls__play)')];
            return btns.every(b => getComputedStyle(b).backgroundColor === 'rgba(0, 0, 0, 0)');
        }''')
        page.locator('#ui-hide-upsells').check()
        expect(page.locator('#ui-focus-feed')).to_have_count(0)
        expect(page.locator('html')).to_have_attribute('data-tempo-hide-upsells', 'true')
        expect(page.locator('html')).to_have_attribute('data-tempo-focus-feed', 'true')
        page.reload()
        expect(page.locator('html')).to_have_attribute(ATTRIBUTE, 'adaptive')
        expect(page.locator('html')).to_have_attribute('data-tempo-accent', 'cyan')
        expect(page.locator('html')).to_have_attribute('data-tempo-ui', 'modern')
        expect(page.locator('html')).to_have_attribute('data-tempo-hide-upsells', 'true')
        expect(page.locator('html')).to_have_attribute('data-tempo-focus-feed', 'true')
        page.locator('.settings-button').click()
        page.locator('[data-settings-tab="appearance"]').click()
        page.locator('#ui-revamp').uncheck()
        expect(page.locator('html[data-tempo-ui]')).to_have_count(0)
        expect(page.locator('html[data-tempo-hide-upsells]')).to_have_count(0)
        expect(page.locator('html[data-tempo-focus-feed]')).to_have_count(0)
        page.locator('[data-settings-tab="themes"]').click()
        page.locator('#accent-color').select_option('auto', force=True)
        expect(page.locator('html[data-tempo-accent]')).to_have_count(0)
        theme(page, 'native')
        expect(page.locator('body')).to_have_css('background-color', original)
        for host_theme in ['dark', 'light']:
            page.locator('body').evaluate('(el, light) => el.classList.toggle("light", light)', host_theme == 'light')
            native = page.locator('body').evaluate('el => getComputedStyle(el).backgroundColor')
            for mode in ['light', 'charcoal', 'oled']:
                theme(page, mode)
                for width in [1440, 390]:
                    page.set_viewport_size({'width': width, 'height': 1000})
                    page.wait_for_function('''w => {
                        const panel = document.querySelector('#soundcloud-tempo-control')?.shadowRoot?.querySelector('#tempo-settings');
                        if (!panel) return false;
                        const bounds = panel.getBoundingClientRect();
                        return innerWidth === w && bounds.x >= 0 && bounds.right <= w;
                    }''', arg=width)
                    panel = page.locator('#tempo-settings')
                    assert panel.evaluate('el => el.scrollWidth <= el.clientWidth + 1')
                    panel.screenshot(path=str(ROOT / f'test-results/appearance-{host_theme}-{mode}-{width}.png'))
                page.emulate_media(forced_colors='active')
                assert page.locator('body').evaluate('el => getComputedStyle(el).backgroundImage') == 'none'
                expect(page.locator('.soundcloud-tempo-starfield')).to_have_css('display', 'none')
                page.emulate_media(forced_colors='none')
                theme(page, 'native')
                expect(page.locator('body')).to_have_css('background-color', native)
        assert not errors, errors
        assert page.locator('audio').count() == 0
        return {'fixture': 'passed', 'modes': 4, 'hostThemes': 2, 'widths': [1440, 390], 'crossTab': True, 'reload': True, 'embeddedLifecycle': True, 'audioLoaded': False}
    finally:
        context.close()


def live(browser):
    source = subprocess.check_output([os.environ.get('NODE', 'node'), '-p', "require('./tests/module-fixture.cjs')(['appearance/tempo-appearance.js'])"], cwd=ROOT)
    context = browser.new_context(viewport={'width': 1440, 'height': 1000})
    context.add_init_script('''
        window.appearanceMedia = new Set();
        const originalPlay = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function(...args) {
            this.muted = true;
            appearanceMedia.add(this);
            return originalPlay.apply(this, args);
        };
    ''')
    page = context.new_page()
    try:
        page.goto(TRACK, wait_until='domcontentloaded', timeout=45000)
        page.wait_for_function('''() => document.querySelector('.soundTitle__playButtonHero') ||
            [...document.querySelectorAll('iframe')].some(frame => {
                try { return frame.contentDocument?.querySelector('section[aria-label="Track header"]'); }
                catch { return false; }
            })''', timeout=25000)
        helper_spec = importlib.util.spec_from_file_location('player', ROOT / 'tests/verify-buffered-player.py')
        helper = importlib.util.module_from_spec(helper_spec)
        helper_spec.loader.exec_module(helper)
        helper.dismiss_overlays(page, consent_wait=4000)
        expect(page.locator('.auth-modal:visible')).to_have_count(0)
        page.evaluate('appearanceMedia.forEach(media => media.pause())')
        page.add_script_tag(content=source.decode() + '\nwindow.appearanceProbe = createTempoAppearance();')
        baseline = page.locator('body').evaluate('el => ({bg:getComputedStyle(el).backgroundColor, color:getComputedStyle(el).color})')
        native_footer = page.locator('.playControls__inner').evaluate('el => getComputedStyle(el).backgroundColor')
        reports = []
        for mode, background in [('charcoal', 'rgb(17, 17, 17)'), ('oled', 'rgb(0, 0, 0)')]:
            page.evaluate('(mode) => appearanceProbe.setMode(mode)', mode)
            expect(page.locator('body')).to_have_css('background-color', background)
            before = page.locator('.soundcloud-tempo-stars').evaluate_all('layers => layers.map(el => getComputedStyle(el).transform)')
            page.wait_for_function('before => before.length === 2 && [...document.querySelectorAll(".soundcloud-tempo-stars")].every((el,i) => getComputedStyle(el).transform !== before[i])', arg=before)
            surface = 'rgb(32, 32, 32)' if mode == 'charcoal' else 'rgb(11, 11, 11)'
            expect(page.locator('.playControls__inner')).to_have_css('background-color', surface)
            expect(page.locator('.playControls__prev')).to_have_css('background-color', surface)
            page.evaluate('''() => {
                window.appearanceReleases = [...document.querySelectorAll('iframe')].flatMap(frame => {
                    try {
                        if (frame.hasAttribute('sandbox') || frame.contentWindow.location.origin !== location.origin ||
                            !frame.contentWindow.location.pathname.startsWith('/n/')) return [];
                        return [appearanceProbe.attachDocument(frame.contentDocument)];
                    } catch { return []; }
                });
            }''')
            for width in [1440, 390]:
                page.set_viewport_size({'width': width, 'height': 1000})
                expect(page.locator('.auth-modal:visible, .onetrust-pc-dark-filter:visible')).to_have_count(0)
                page.screenshot(path=str(ROOT / f'test-results/appearance-live-{mode}-{width}.png'), full_page=False)
            reports.append(page.evaluate('''() => ({
                mode:appearanceProbe.mode(), body:document.body.className,
                background:getComputedStyle(document.body).backgroundColor,
                frames:appearanceReleases.length,
                header:getComputedStyle(document.querySelector('.header__inner')).backgroundColor,
                footer:getComputedStyle(document.querySelector('.playControls__inner')).backgroundColor,
                media:[...appearanceMedia].map(el=>({paused:el.paused,muted:el.muted,loaded:Boolean(el.currentSrc)}))
            })'''))
            page.evaluate('appearanceReleases.forEach(release => release())')
        page.evaluate('appearanceProbe.dispose()')
        restored = page.locator('body').evaluate('el => ({bg:getComputedStyle(el).backgroundColor, color:getComputedStyle(el).color})')
        assert restored == baseline, (restored, baseline)
        expect(page.locator('.playControls__inner')).to_have_css('background-color', native_footer)
        assert all(item['muted'] for report in reports for item in report['media']), reports
        return {'live': 'passed', 'scope': 'Appearance module only, fresh signed-out browser. SoundCloud may autostart after its sign-in prompt closes; all observed media stays muted and is stopped at teardown. No audio-quality or installed-profile claims.', 'moduleSha256': hashlib.sha256(source).hexdigest(), 'reports': reports, 'restored': True}
    finally:
        try:
            page.evaluate('appearanceMedia.forEach(media => { media.muted = true; media.pause(); })')
        except Exception:
            pass
        context.close()


with sync_playwright() as runtime:
    browser = runtime.chromium.launch(**browser_options(), headless=True, args=['--mute-audio'])
    result = {'status': 'INCOMPLETE'}
    try:
        if os.environ.get('TEST_APPEARANCE_LIVE_ONLY') != '1':
            result.update(fixture(browser))
        if os.environ.get('TEST_LIVE_APPEARANCE') == '1':
            result['publicRoute'] = live(browser)
        result['status'] = 'PASS'
        print(json.dumps(result))
    except Exception as error:
        result['error'] = str(error)
        raise
    finally:
        browser.close()
        (ROOT / 'test-results/appearance-verification.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
