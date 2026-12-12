"""Exercise legacy canvas and embedded SVG waveforms without a network."""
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
embedded = """
<section aria-label="Track header">
  <div role="slider" style="height:130px;width:200px" aria-valuenow="5" onclick="this.setAttribute('aria-valuenow','15')">
    <svg viewBox="0 0 200 100" preserveAspectRatio="none" style="width:100%;height:100%" aria-hidden="true">
      <defs>
        <clipPath id="waveform-progress-1-played"><rect width="50" height="100"/></clipPath>
        <clipPath id="waveform-progress-1-unplayed"><rect x="50" width="150" height="100"/></clipPath>
      </defs>
      <g>
        <g fill="#ccc" clip-path="url(#waveform-progress-1-unplayed)"><rect x="120" y="12" width="2" height="38"/></g>
        <g fill="#fff" clip-path="url(#waveform-progress-1-played)"><rect x="4" y="12" width="2" height="38"/></g>
        <g fill="#333"><rect x="4" y="50" width="2" height="38"/></g>
        <g opacity=".4"><rect x="48" y="12" width="2" height="38" fill="#fff"/></g>
      </g>
    </svg>
  </div>
  <time>0:05</time>
  <button aria-label="Comment"><svg width="24" height="24"><g fill="#abc"><rect width="24" height="24"/></g></svg></button>
</section>
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    page = browser.new_page(viewport={'width': 2048, 'height': 850})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://soundcloud.com/**', lambda route: route.fulfill(body=html, content_type='text/html'))
    page.route('https://soundcloud.com/n/artist/test-track', lambda route: route.fulfill(body=embedded, content_type='text/html'))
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
      const frame = document.createElement('iframe');
      frame.id = 'track'; frame.src = '/n/artist/test-track';
      frame.style = 'position:fixed;inset:0;width:650px;height:340px;z-index:99999';
      document.body.append(frame);
    }""")
    frame = page.frame_locator('#track')
    body = frame.locator('html[data-tempo-embedded="true"][data-tempo-ui="modern"] body')
    body.evaluate("""e => {
      e.style.setProperty('--tempo-revamp-ink', '#123456', 'important');
      e.style.setProperty('--tempo-revamp-accent', '#e484d9', 'important');
    }""")
    slider = frame.locator('[role="slider"]')
    played = slider.locator('g[clip-path*="-played"]')
    expect(played).to_have_css('fill', 'rgb(228, 132, 217)')
    expect(slider.locator('g[opacity] rect')).to_have_css('fill', 'rgb(228, 132, 217)')
    expect(slider.locator('g[clip-path*="-unplayed"]')).to_have_css('fill', 'rgb(18, 52, 86)')
    expect(frame.locator('button svg g')).to_have_css('fill', 'rgb(170, 187, 204)')
    mask = page.locator('.waveform__scene canvas').first.evaluate('e => getComputedStyle(e).maskImage')
    assert mask != 'none'
    assert slider.locator('svg').evaluate('e => getComputedStyle(e).maskImage') == mask
    assert abs(slider.locator('svg').bounding_box()['height'] * .7 - 65) < .1
    assert played.locator('rect').bounding_box()['width'] == 3
    assert slider.locator('defs rect').first.get_attribute('width') == '50'
    # SoundCloud hydration can discard root attributes after the frame is ready.
    body.evaluate("""e => {
      e.ownerDocument.documentElement.removeAttribute('data-tempo-ui');
      e.ownerDocument.documentElement.removeAttribute('data-tempo-embedded');
    }""")
    expect(body).to_have_count(1)
    assert slider.locator('svg').evaluate('e => getComputedStyle(e).maskImage') == mask
    body.evaluate("e => e.style.setProperty('--tempo-revamp-accent', '#ff7700', 'important')")
    expect(played).to_have_css('fill', 'rgb(255, 119, 0)')
    slider.click(position={'x':120, 'y':28})
    expect(slider).to_have_attribute('aria-valuenow', '15')
    expect(frame.locator('time')).to_have_text('0:05')
    page.locator('#track').evaluate('e => e.remove()')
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
print('Canvas resize, comment hit area, profile, reply, SVG theme, seek and teardown passed.')
