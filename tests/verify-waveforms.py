"""Exercise the shipped experimental UI with a legacy waveform and no network."""
from playwright.sync_api import sync_playwright, expect
from userscript_fixture import ROOT, browser_options, userscript_source

fixture = (ROOT / 'tests/fixtures/inline-fixture.html').read_text(encoding='utf-8')
markup = """
<style>
.waveform, .waveform__scene { position:relative; height:60px }
.waveform__scene canvas { position:absolute; inset:0; width:100%; height:100% }
.commentPopover { position:absolute; width:100%; top:73%; height:8px }
.commentPopover__playableArea { height:100% }
.commentPopover__wrapper { position:relative; margin-left:120px }
.commentPopover:not(.visible) .commentPopover__wrapper { display:none }
.commentPopover__avatar { position:absolute; left:0; border-radius:50% }
</style>
<div class="sound__waveform" style="width:1360px"><div class="waveform loaded">
<div class="waveform__scene">
<canvas class="sceneLayer" width="632" height="60"></canvas>
<canvas class="sceneLayer waveformCommentsNode loaded" width="632" height="60"></canvas>
<canvas class="sceneLayer" width="632" height="60"></canvas>
</div>
<div class="commentPopover smallAvatar">
<div class="commentPopover__playableArea"></div><div class="commentPopover__wrapper">
<div class="commentPopover__avatar"></div><a class="commentPopover__username" href="#artist">Artist</a>
<button class="commentPopover__body">Reply</button>
</div></div></div></div>
<script>
const popover = document.querySelector('.commentPopover');
let entered;
popover.onmouseenter = () => { entered = performance.now() };
popover.onmousemove = () => {
  if (performance.now() - entered > 50) popover.classList.add('visible');
};
window.draws = 0;
window.resets = 0;
window.replies = 0;
document.querySelector('.commentPopover__body').onclick = () => replies++;
const layers = Array.from(document.querySelectorAll('.sceneLayer'), el => ({ context: {
  el, initCanvasDimensions() { el.width = el.offsetWidth; el.height = el.offsetHeight },
  onCanvasResize() { draws++ }
}}));
const resize = { _events: {
  'resize:x:debounced': [...layers, { context: { el: document.body, onCanvasResize() { throw Error('unrelated') } } }],
  'resize:debounced': [{ context: { el: popover, resetCachedDimensions() { resets++ } } }]
}};
const runtime = Object.assign(function(){}, { c: { app: { exports: resize } }, m: {} });
window.webpackJsonp = [];
window.webpackJsonp.push = function(packet) {
  const id = Object.keys(packet[1])[0];
  const entry = runtime.c[id] = { exports: {} };
  runtime.m[id] = packet[1][id];
  runtime.m[id](entry, entry.exports, runtime);
};
</script>
"""
html = fixture.replace('</main>', markup + '</main>')
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    page = browser.new_page(viewport={'width': 2048, 'height': 850})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://soundcloud.com/**', lambda route: route.fulfill(body=html, content_type='text/html'))
    page.add_init_script("localStorage.setItem('soundcloud.tempo.uiRevamp','true');" + userscript_source())
    page.goto('https://soundcloud.com/artist/tracks')
    page.wait_for_function('draws === 3 && resets === 1')
    assert page.evaluate("Object.keys(runtime.c).length === 1 && Object.keys(runtime.m).length === 0")
    assert page.evaluate("[...document.querySelectorAll('.sceneLayer')].every(c => c.width === 1360)")
    page.locator('.sound__waveform').evaluate("e => e.style.width = '780px'")
    page.wait_for_function("draws === 6 && resets === 2")
    assert page.evaluate("[...document.querySelectorAll('.sceneLayer')].every(c => c.width === 780)")
    strip = page.locator('.commentPopover__playableArea').bounding_box()
    assert strip['height'] >= 20
    page.mouse.move(strip['x'] + 128, strip['y'] + 10)
    avatar = page.locator('.commentPopover__avatar')
    expect(avatar).to_be_visible()
    box = avatar.bounding_box()
    assert box['width'] == box['height'] == 24
    page.mouse.click(box['x'] - 2, box['y'] + 12)
    page.wait_for_url('**/tracks#artist')
    page.locator('.commentPopover__body').click()
    assert page.evaluate('replies === 1')
    page.evaluate("""() => {
      const key = 'soundcloud.tempo.uiRevamp';
      localStorage.setItem(key, 'false');
      dispatchEvent(new StorageEvent('storage', { storageArea: localStorage, key, newValue:'false' }));
    }""")
    page.locator('.sound__waveform').evaluate("e => e.style.width = '632px'")
    page.wait_for_timeout(120)
    assert page.evaluate('draws === 6')
    assert not errors, errors
    browser.close()
print('Waveform resize, comment hit area, profile, reply and teardown passed.')
