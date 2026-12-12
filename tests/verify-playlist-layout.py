import importlib

from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

URL = 'https://soundcloud.com/monstercat/sets/monstercat-uncaged-vol-1'

def verify(page):
    page.wait_for_selector('.trackList__item .trackItem')
    page.wait_for_selector('html[data-tempo-ui=modern]')
    for theme in ['charcoal', 'paper']:
        page.evaluate("theme => { localStorage.setItem('soundcloud.tempo.appearance', theme); window.dispatchEvent(new StorageEvent('storage', {storageArea:localStorage, key:'soundcloud.tempo.appearance', newValue:theme})); }", theme)
        for width in [1440, 1000, 760]:
            page.set_viewport_size({'width':width, 'height':900})
            page.wait_for_timeout(400)
            page.evaluate('window.scrollTo(0, 0)')
            result = page.evaluate('''() => {
              const hero = document.querySelector('.fullHero');
              const art = hero.querySelector('.fullHero__artwork');
              const image = art.querySelector('.image');
              const fg = hero.querySelector('.fullHero__foreground');
              const box = e => { const r = e.getBoundingClientRect(); return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}; };
              return {hero:box(hero), fg:box(fg), art:box(art), image:box(image), scroll:document.documentElement.scrollWidth, viewport:innerWidth, columns:[...document.querySelectorAll('.l-listen-wrapper,.l-about-main,.l-about-left,.l-about-right,.l-sidebar-right')].map(e=>[e.className,box(e),getComputedStyle(e).float,getComputedStyle(e).position])};
            }''')
            a, h, img = result['art'], result['hero'], result['image']
            assert a['width'] > 50 and abs(a['width'] - a['height']) < 2, (result, page.locator('.fullHero').first.evaluate('e => {let a=[]; while(e){a.push([e.className,getComputedStyle(e).display]);e=e.parentElement}return a}'))
            assert a['x'] >= h['x'] + 8 and a['y'] >= h['y'] + 8 and a['right'] <= h['right'] and a['bottom'] <= h['bottom'], result
            assert abs(img['x'] - a['x']) < 2 and abs(img['y'] - a['y']) < 2, result
            assert result['scroll'] <= result['viewport'], result
            title = page.locator('.fullHero__title .soundTitle__title').first.bounding_box()
            artist = page.locator('.fullHero__title .soundTitle__usernameHeroContainer').first.bounding_box()
            assert title['y'] + title['height'] + 4 <= artist['y'], (title, artist)
            if width <= 1000:
                main = next(c[1] for c in result['columns'] if c[0] == 'l-about-main')
                sidebar = next(c[1] for c in result['columns'] if c[0] == 'l-sidebar-right')
                assert not sidebar['width'] or sidebar['y'] >= main['bottom'] - 1, result
            peaks = page.locator('.fullHero__waveform .waveform__scene > canvas.sceneLayer').first
            if peaks.is_visible():
                assert peaks.evaluate("el => getComputedStyle(el).maskImage !== 'none'")
            page.screenshot(path=str(ROOT / f'test-results/playlist-hero-{theme}-{width}.png'))
            row = page.locator('.trackList__item').first
            row.hover(timeout=5000)
            assert row.evaluate("el => el.matches(':hover')")
            row.locator('.trackItem__trackTitle').focus()
            assert row.locator('.trackItem__trackTitle').get_attribute('href')
            assert row.locator('.trackItem__username').get_attribute('href')
            assert row.locator('.trackItem__play .sc-button-play').count() == 1
            styles = row.evaluate('''e => [e, e.querySelector('.trackItem'), e.querySelector('.trackItem__actions')].map(n => [getComputedStyle(n).backgroundColor, getComputedStyle(n).backgroundImage])''')
            assert all(background == 'none' for _, background in styles), styles
            assert all(color == 'rgba(0, 0, 0, 0)' for color, _ in styles[1:]), styles
            page.screenshot(path=str(ROOT / f'test-results/playlist-{theme}-{width}.png'))
            if width == 1440:
                glass = page.evaluate("""() => {
                  const root = document.documentElement, hero = document.querySelector('.fullHero');
                  const oldPreset = root.getAttribute('data-tempo-glass'), oldIntensity = root.style.getPropertyValue('--tempo-glass-i');
                  const off = root.hasAttribute('data-tempo-glass-off');
                  root.removeAttribute('data-tempo-glass-off'); root.style.setProperty('--tempo-glass-i', '1');
                  root.setAttribute('data-tempo-glass', 'prism'); const prism = getComputedStyle(hero).backdropFilter;
                  root.setAttribute('data-tempo-glass', 'dome'); const dome = getComputedStyle(hero).backdropFilter;
                  root.setAttribute('data-tempo-glass-off', ''); root.style.setProperty('--tempo-glass-i', '0');
                  const zero = getComputedStyle(hero).backdropFilter;
                  if (oldPreset === null) root.removeAttribute('data-tempo-glass'); else root.setAttribute('data-tempo-glass', oldPreset);
                  if (oldIntensity) root.style.setProperty('--tempo-glass-i', oldIntensity); else root.style.removeProperty('--tempo-glass-i');
                  root.toggleAttribute('data-tempo-glass-off', off);
                  return [prism, dome, zero];
                }""")
                assert glass[0] != glass[1] and 'blur(' in glass[0] and 'blur(' in glass[1] and glass[2] == 'none', glass
                for state in ['empty', 'absent']:
                    dimensions = page.evaluate('''state => {
                      const wrapper = document.querySelector('.l-listen-wrapper');
                      const sidebar = wrapper.querySelector('.l-sidebar-right');
                      const placeholder = document.createComment('sidebar');
                      const contents = [...sidebar.childNodes];
                      sidebar.before(placeholder);
                      if (state === 'empty') sidebar.replaceChildren(); else sidebar.remove();
                      const widths = [wrapper.getBoundingClientRect().width, wrapper.querySelector('.l-about-main').getBoundingClientRect().width];
                      if (state === 'empty') sidebar.replaceChildren(...contents); else placeholder.after(sidebar);
                      placeholder.remove();
                      return widths;
                    }''', state)
                    assert dimensions[1] >= dimensions[0] - 2, (state, dimensions)
            if width >= 1000:
                expect(row.locator('.trackItem__number > .trackItem__separator')).to_be_visible()
            toolbar = page.locator('.tempo-playlist-tools')
            expect(toolbar).to_be_visible()
            for mode in ['grid','compact','default']:
                toolbar.locator(f'[data-view="{mode}"]').click()
                expect(row).to_be_visible()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                image = row.locator('.trackItem__image').bounding_box()
                title = row.locator('.trackItem__trackTitle').bounding_box()
                if mode == 'grid':
                    cover = row.locator('.tempo-grid-cover')
                    expect(cover).to_be_attached()
                    cover.evaluate('img => img.decode()')
                    assert cover.evaluate('img => img.naturalWidth >= 250')
                    assert title['y'] >= image['y'] + image['height'] - 1, (mode, title, image)
                    page.screenshot(path=str(ROOT / f'test-results/playlist-grid-{theme}-{width}.png'))
                else:
                    expect(row.locator('.tempo-grid-cover')).to_have_count(0)
                    assert title['x'] >= image['x'] + image['width'] - 1, (mode, title, image)
            search = toolbar.locator('input')
            search.fill('no-matching-track-762534')
            expect(row).to_be_hidden()
            search.fill('')
            expect(row).to_be_visible()
            print(theme, width, 'passed', flush=True)

if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
        context = browser.new_context(viewport={'width':1440, 'height':900})
        context.add_init_script("localStorage.setItem('soundcloud.tempo.uiRevamp','true'); localStorage.setItem('soundcloud.tempo.appearance','charcoal'); localStorage.setItem('soundcloud.tempo.oilSpill','true');\n" + userscript_source())
        page = context.new_page()
        page.goto(URL, wait_until='domcontentloaded', timeout=60000)
        importlib.import_module('capture-showcase').dismiss_prompts(page)
        reject = page.locator('#onetrust-reject-all-handler')
        if reject.is_visible():
            reject.click()
            page.locator('.onetrust-pc-dark-filter').wait_for(state='hidden')
        page.locator('.modal__closeButton:visible').evaluate_all('buttons => buttons.forEach(b => b.click())')
        verify(page)
        context.close()
        browser.close()
