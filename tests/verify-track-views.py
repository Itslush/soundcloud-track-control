from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *_):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--mute-audio'])
        page = browser.new_page(viewport={'width': 900, 'height': 800})
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.set_content('''<div class="profileHeader"></div><main><div class="soundList"><ul>
          <li class="soundList__item"><div class="sound"><div class="sound__body"><div class="sound__artwork"><a class="sound__coverArt"><span class="image"></span></a></div><div class="sound__content"><div class="sound__header"><div class="soundTitle__titleContainer"><div class="soundTitle__playButton" style="position:relative;left:-30px;margin-left:-40px"><button class="playButton">Play</button></div><div class="soundTitle__usernameTitleContainer"><a class="soundTitle__title">First Song</a><a class="soundTitle__username">Artist A</a></div></div></div><div class="sound__waveform">wave</div>
          <div class="commentForm commentForm__transition"><div class="commentForm__wrapper"><input placeholder="Write a comment"></div></div>
          <button class="native-action">Like</button></div></div></div></li>
          <li class="soundList__item"><div class="sound"><div class="sound__body"><div class="sound__content"><a class="soundTitle__title">Second Song</a><a class="soundTitle__username">Artist B</a></div></div></div></li>
        </ul><button class="load-more">Load more</button></div></main>''')
        page.evaluate('''async () => {
          const views = await import('/src/appearance/track-views.js');
          const style = await import('/src/appearance/track-views-style.js');
          const css = document.createElement('style'); css.textContent = style.buildTrackViewsCss('body'); document.head.append(css);
          window.cleanupViews = views.installTrackViews(document);
        }''')
        assert page.locator('.tempo-track-views').count() == 1
        page.add_style_tag(content="""
        .sound__body { display:flex; align-items:center }
        .sound__artwork { width:160px; height:160px }
        .sound__waveform { height:60px }
        .commentForm { padding:16px 20px; opacity:0 }
        .commentForm__wrapper { height:0 }
        .soundList__item:hover .commentForm { margin-top:24px; opacity:1 }
        .soundList__item:hover .commentForm__wrapper { padding:8px 16px; height:38px }
        """)
        row = page.locator('.soundList__item').first
        artwork = row.locator('.sound__artwork')
        page.mouse.move(0,0)
        before = row.bounding_box(), artwork.bounding_box()
        row.hover()
        comment = row.get_by_placeholder('Write a comment')
        comment.fill('A local test')
        assert (row.bounding_box(), artwork.bounding_box()) == before
        assert comment.input_value() == 'A local test'
        page.get_by_role('button', name='Grid', exact=True).click()
        assert comment.is_hidden()
        assert page.locator('.soundList').get_attribute('data-tempo-track-view') == 'grid'
        assert page.locator('.native-action').is_visible()
        card = page.locator('.soundList__item').first.bounding_box()
        play = page.locator('.soundTitle__playButton .playButton').first.bounding_box()
        assert play['x'] >= card['x'] and play['x'] + play['width'] <= card['x'] + card['width'], (card, play)
        assert page.locator('.soundTitle__playButton .playButton').first.evaluate("el => getComputedStyle(el).position === 'relative'")
        assert page.locator('.sound__waveform').is_hidden()
        assert page.locator('.load-more').is_visible()
        page.get_by_role('searchbox', name='Filter loaded tracks').fill('artist b')
        assert page.locator('.soundList__item').nth(0).is_hidden()
        assert page.locator('.soundList__item').nth(1).is_visible()
        assert '1 loaded track match' in page.locator('[data-track-status]').inner_text()
        page.locator('.soundList > ul').evaluate("el => el.insertAdjacentHTML('beforeend', '<li class=\"soundList__item\"><div class=\"sound\"><a class=\"soundTitle__title\">Artist B again</a></div></li>')")
        page.wait_for_function("document.querySelector('[data-track-status]').textContent.includes('2 loaded tracks')")
        page.get_by_role('searchbox', name='Filter loaded tracks').fill('')
        page.get_by_role('button', name='Compact', exact=True).click()
        assert page.locator('.sound__waveform').is_hidden()
        assert page.locator('.native-action').is_visible()
        page.evaluate('cleanupViews()')
        assert page.locator('.tempo-track-views').count() == 0
        assert page.locator('.sound__waveform').is_visible()
        page.evaluate("import('/src/appearance/track-views.js').then(m => window.cleanupViews = m.installTrackViews(document))")
        page.wait_for_selector('.tempo-track-views')
        assert page.locator('.soundList').get_attribute('data-tempo-track-view') == 'compact'
        page.get_by_role('button', name='Default', exact=True).click()
        assert page.locator('.sound__waveform').is_visible()
        page.evaluate("""() => {
            const old = document.querySelector('.soundList');
            const ul = old.querySelector('ul');
            ul.className = 'soundList';
            old.replaceWith(ul);
        }""")
        page.wait_for_selector('ul.soundList[data-tempo-track-view]')
        page.get_by_role('button', name='Grid', exact=True).click()
        assert page.locator('ul.soundList').evaluate("el => getComputedStyle(el).display === 'grid'")
        assert page.locator('.tempo-track-views').count() == 1
        page.set_viewport_size({'width': 320, 'height': 800})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.evaluate('cleanupViews()')
        page.evaluate("history.pushState({}, '', '/you/likes')")
        page.set_content('''<div class="collectionSection"><div class="collectionSection__filters">
          <input class="textfield__input" aria-label="Filter"/><div class="listDisplayToggle">
          <button class="listDisplayToggle__badgeToggle sc-button-selected">Native grid</button>
          <button class="listDisplayToggle__listToggle">Native list</button></div></div>
          <div class="collectionSection__list"><div class="badgeList"><ul><li class="badgeList__item"><div class="playableTile">A track</div></li></ul></div></div></div>''')
        page.evaluate('''() => {
          document.querySelectorAll('.listDisplayToggle button').forEach(button => button.addEventListener('click', () => {
            document.querySelectorAll('.listDisplayToggle button').forEach(b => b.classList.remove('sc-button-selected'));
            button.classList.add('sc-button-selected');
            document.querySelector('.collectionSection__list').innerHTML = button.classList.contains('listDisplayToggle__badgeToggle')
              ? '<div class="badgeList"><ul><li class="badgeList__item"><div class="playableTile">A track</div></li></ul></div>'
              : '<div class="soundList"><ul><li class="soundList__item"><div class="sound"><div class="sound__waveform">wave</div></div></li></ul></div>';
          }));
          localStorage.setItem('soundcloud.tempo.trackView', 'grid');
        }''')
        page.evaluate("""async () => { const m = await import('/src/appearance/track-views.js'); const s = await import('/src/appearance/track-views-style.js'); const css = document.createElement('style'); css.textContent = s.buildTrackViewsCss('body'); document.head.append(css); window.cleanupViews = m.installTrackViews(document); }""")
        page.wait_for_selector('.tempo-track-views')
        assert page.locator('.playableTile').is_visible()
        assert page.locator('input').count() == 1
        assert page.locator('.listDisplayToggle').is_hidden()
        page.get_by_role('button', name='Compact', exact=True).click()
        assert page.locator('.soundList').is_visible()
        assert page.locator('.sound__waveform').is_hidden()
        page.get_by_role('button', name='Grid', exact=True).click()
        assert page.locator('.playableTile').is_visible()
        page.evaluate('cleanupViews()')
        assert page.locator('.listDisplayToggle').is_visible()
        browser.close()
        print('Track views fixture passed: layouts, filter, lazy additions, native actions, persistence, cleanup, mobile.')
finally:
    server.shutdown()
