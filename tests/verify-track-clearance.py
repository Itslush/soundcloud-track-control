"""The Webi track viewport should fill the window beneath the floating player."""
from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

track = 'https://soundcloud.com/test-artist/first-track'
frame_url = 'https://soundcloud.com/n/test-artist/first-track'
inline = (ROOT / 'tests/fixtures/inline-fixture.html').read_text(encoding='utf-8')
host = inline[:inline.index('<main>')] + '''<style>
body { display:grid; height:100vh; grid-template-rows:54px minmax(0,1fr); overflow:hidden }
.webiIframeV2Layout.playerVisible { width:100%; height:calc(100% - 48px); border:0 }
</style><div id="app">''' + inline[inline.index('<div class="playControls"'):inline.index('</body>')]
host = host.replace('class="playControls"', 'class="playControls m-visible"')
host += f'</div><iframe class="webiIframe webiIframeV2Layout playerVisible" src="{frame_url}"></iframe></body></html>'
comments = ''.join(f'<li>Comment {i}</li>' for i in range(1, 41))
song = f'''<!doctype html><style>
html,body,#root {{ height:100%; margin:0; box-sizing:border-box; overflow:hidden }}
#root {{ overflow-y:auto }}
ul {{ margin:0; list-style:none; padding:0 }}
li {{ padding:24px; background:#392e46 }}
li:nth-child(even) {{ background:#473338 }}
</style><div id="root"><main><section aria-label="Track header">Track</section>
<ul aria-label="Comments">{comments}</ul><button>Reply</button></main></div>'''

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    page = browser.new_page()
    page.route(track, lambda route: route.fulfill(body=host, content_type='text/html'))
    page.route(frame_url, lambda route: route.fulfill(body=song, content_type='text/html'))
    page.add_init_script("localStorage.setItem('soundcloud.tempo.uiRevamp','true');localStorage.setItem('soundcloud.tempo.appearance','charcoal');\n" + userscript_source())
    page.goto(track)
    frame = page.frame_locator('iframe.webiIframe')
    expect(frame.locator('html')).to_have_attribute('data-tempo-embedded', 'true')
    scroll = frame.locator('#root')
    for width, height in [(1600, 900), (1440, 760), (1124, 626), (800, 700), (760, 740), (580, 620)]:
        page.set_viewport_size({'width':width, 'height':height})
        scroll.evaluate('el => el.scrollTop = 300')
        area = scroll.bounding_box()
        assert abs(area['y'] + area['height'] - height) < 1, (width, area)
        assert scroll.evaluate('el => document.elementFromPoint(innerWidth/2,innerHeight-3).closest("li") !== null')
        page.locator('.playControls__play').click(trial=True, timeout=10000)
        scroll.evaluate('el => el.scrollTop = el.scrollHeight')
        reply = frame.get_by_role('button', name='Reply')
        button, dock = reply.bounding_box(), page.locator('.playControls').bounding_box()
        assert button['y'] + button['height'] + 8 <= dock['y'], (width, button, dock)
        reply.click(trial=True, timeout=10000)
    page.evaluate("localStorage.setItem('soundcloud.tempo.visualMotion','true');localStorage.setItem('soundcloud.tempo.bgShaders',JSON.stringify({visualizer:'bars'}));")
    page.reload()
    expect(page.locator('.tempo-player-spectrum')).to_be_attached()
    for width, height in [(1600, 900), (1124, 626), (580, 620)]:
        page.set_viewport_size({'width':width, 'height':height})
        scroll.evaluate('el => el.scrollTop = el.scrollHeight')
        button, dock = reply.bounding_box(), page.locator('.playControls').bounding_box()
        clearance = dock['y'] - button['y'] - button['height']
        assert clearance >= 8, (width, clearance)
        print(width, 'with Bars enabled, last Reply clearance', round(clearance))
    browser.close()
print('Full-height embedded comments and last reply passed at six widths.')
