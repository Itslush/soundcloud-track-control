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
        page = browser.new_page(viewport={'width': 1000, 'height': 800})
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.set_content('''<style>
          body { margin:0; height:2600px } .box { width:240px;height:180px;overflow:auto;display:inline-block }
          .content { height:1100px } #inner { width:180px;height:100px;overflow:auto;overscroll-behavior:contain }
        </style><div id="one" class="box"><div id="inner"><div class="content"></div></div><div class="content"></div></div>
        <div id="two" class="box"><div class="content"></div></div><div id="shadow"></div><iframe id="frame"></iframe>''')
        page.evaluate('''async () => {
          const m = await import('/src/appearance/smooth-scroll.js'); window.disposeSmooth = m.createSmoothScroll(window);
          const shadow = document.querySelector('#shadow').attachShadow({mode:'open'});
          shadow.innerHTML = '<div id="scroller" style="width:220px;height:130px;overflow:auto"><div style="height:900px"></div></div>';
          const frame = document.querySelector('#frame'); frame.srcdoc = '<body style="margin:0;height:1500px">frame</body>';
          await new Promise(resolve => frame.onload = resolve);
          window.disposeFrameSmooth = m.createSmoothScroll(frame.contentWindow);
        }''')
        inner = page.locator('#inner')
        inner.hover(); page.mouse.wheel(0, 120); page.wait_for_timeout(80)
        partial = inner.evaluate('e => e.scrollTop')
        assert 0 < partial < 120, partial
        assert page.evaluate('scrollY') == 0
        page.wait_for_timeout(1200)
        assert abs(inner.evaluate('e => e.scrollTop') - 120) <= 1
        two = page.locator('#two'); two.hover(); page.mouse.wheel(0, 150)
        inner.hover(); page.mouse.wheel(0, 90); page.wait_for_timeout(1200)
        assert abs(two.evaluate('e => e.scrollTop') - 150) <= 1
        assert abs(inner.evaluate('e => e.scrollTop') - 210) <= 1
        inner.evaluate('e => e.scrollTop = e.scrollHeight')
        before = page.locator('#one').evaluate('e => e.scrollTop')
        inner.hover(); page.mouse.wheel(0, 150); page.wait_for_timeout(300)
        assert page.locator('#one').evaluate('e => e.scrollTop') == before
        shadow = page.locator('#shadow').locator('#scroller'); shadow.hover(); page.mouse.wheel(0, 110); page.wait_for_timeout(1100)
        assert abs(shadow.evaluate('e => e.scrollTop') - 110) <= 1
        frame = page.frame_locator('#frame'); page.locator('#frame').hover(); page.mouse.wheel(0, 100); page.wait_for_timeout(1100)
        assert frame.locator('body').evaluate('e => e.ownerDocument.defaultView.scrollY') > 0
        assert page.evaluate('scrollY') == 0
        assert page.evaluate('''() => {
          const x = document.querySelector('#two');
          for (const props of [{ctrlKey:true}, {shiftKey:true}, {deltaX:120}, {altKey:true}]) {
            if (!x.dispatchEvent(new WheelEvent('wheel', {deltaY:100, cancelable:true, bubbles:true, ...props}))) return false;
          }
          const input = document.createElement('input'); x.append(input);
          return input.dispatchEvent(new WheelEvent('wheel', {deltaY:100,cancelable:true,bubbles:true}));
        }''')
        two.evaluate('e => e.scrollTop = 0')
        assert not two.evaluate("e => e.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',cancelable:true,bubbles:true}))")
        page.wait_for_timeout(1200)
        assert abs(two.evaluate('e => e.scrollTop') - 148) <= 1
        assert page.evaluate('''() => {
          const waveform = document.createElement('div'); waveform.className = 'waveform';
          document.querySelector('#two').append(waveform);
          return waveform.dispatchEvent(new WheelEvent('wheel', {deltaY:100,cancelable:true,bubbles:true}));
        }''')
        # SoundCloud can stop wheel propagation within a gallery, or jump the page during a route change.
        page.evaluate("""() => {
          const el=document.createElement('div');
          el.id='gallery'; el.style.cssText='position:fixed;right:0;top:0;width:80px;height:80px';
          el.addEventListener('wheel', ev=>ev.stopPropagation());
          document.body.append(el);
        }""")
        page.locator('#gallery').hover()
        page.mouse.wheel(0,200)
        page.wait_for_function('scrollY > 0 && scrollY < 200',timeout=2000)
        page.evaluate('window.scrollTo(0,650)')
        page.wait_for_timeout(300)
        assert page.evaluate('scrollY') == 650
        page.emulate_media(reduced_motion='reduce')
        assert page.evaluate("document.querySelector('#two').dispatchEvent(new WheelEvent('wheel',{deltaY:100,cancelable:true,bubbles:true}))")
        page.evaluate('disposeSmooth(); disposeFrameSmooth()')
        assert page.evaluate("document.querySelector('#two').dispatchEvent(new WheelEvent('wheel',{deltaY:100,cancelable:true,bubbles:true}))")
        browser.close()
    print('Browser smooth scroll passed: independent nested, contained, shadow, frame, modified input, reduced motion and cleanup.')
finally:
    server.shutdown()
