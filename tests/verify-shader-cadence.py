"""Measure actual draws through the installed UI with a repeating 92 Hz tone."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright
from userscript_fixture import ROOT, browser_options, choose_option, userscript_source


def verify(browser, fallback):
    page = browser.new_page(viewport={'width': 1280, 'height': 820}, reduced_motion='reduce')
    page.set_default_timeout(10000)
    if fallback:
        page.add_init_script("""const context = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type, ...args) {
                return type.includes('webgl') ? null : context.call(this, type, ...args);
            };""")
    page.add_init_script("""
        localStorage.setItem('soundcloud.tempo.uiRevamp','true');
        localStorage.setItem('soundcloud.tempo.appearance','charcoal');
        localStorage.setItem('soundcloud.tempo.visualMotion','true');
        const layer = {enabled:true};
        localStorage.setItem('soundcloud.tempo.bgShaders', JSON.stringify({
            visualizer:'bars', oil:layer, prism:layer, ripple:layer, plasma:layer,
            aurora:layer, vortex:layer, renderScale:.5
        }));
    """ + userscript_source())
    page.goto(f'http://127.0.0.1:{server.server_port}/tests/fixtures/inline-fixture.html')
    page.wait_for_selector('.tempo-player-spectrum', state='attached')
    renderer = page.evaluate("""async () => {
        document.querySelector('.playControls').classList.add('m-visible');
        const {encodeWave} = await import('/tests/fixtures/test-capture.mjs');
        const pcm = Float32Array.from({length:48000}, (_,i) => .65*Math.sin(2*Math.PI*92*i/48000));
        const ctx = new AudioContext();
        const tone = new Audio(URL.createObjectURL(new Blob([encodeWave([pcm,pcm],48000)],{type:'audio/wav'})));
        tone.loop = true;
        ctx.createMediaElementSource(tone).connect(ctx.destination);
        await ctx.resume();
        await tone.play();
        const canvas = document.querySelector('.soundcloud-tempo-oil canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        const spectrum = document.querySelector('.tempo-player-spectrum').getContext('2d');
        window.counts = {background:0, spectrum:0};
        function count(target, method, name) {
            const original = target[method].bind(target);
            target[method] = (...args) => { counts[name]++; return original(...args); };
        }
        count(gl || canvas.getContext('2d'), gl ? 'drawArrays' : 'putImageData', 'background');
        count(spectrum, 'clearRect', 'spectrum');
        return gl ? 'WebGL' : '2D';
    }""")
    if fallback:
        assert renderer == '2D'
    page.wait_for_function('counts.background > 2 && counts.spectrum > 2')
    page.locator('.settings-button').click()
    page.locator('[data-settings-tab="appearance"]').click()
    for limit in [30, 60, 0, 30]:
        choose_option(page.locator('#bg-fps-limit'), limit)
        assert page.evaluate("localStorage.getItem('soundcloud.tempo.bgFpsLimit')") == str(limit)
        stats = page.evaluate("""limit => new Promise(resolve => requestAnimationFrame(start => {
            const initial = {...counts};
            let frames = 0, minimum = 0, last = start;
            function tick(now) {
                frames++;
                // A slow test runner can miss refreshes. Count only complete intervals.
                if (!limit || now-last >= 1000/limit) { minimum++; last = now; }
                if (now-start < 1200) return requestAnimationFrame(tick);
                resolve({ms:now-start, frames, minimum, background:counts.background-initial.background,
                         spectrum:counts.spectrum-initial.spectrum});
            }
            requestAnimationFrame(tick);
        }))""", limit)
        print(renderer, limit or 'Max', stats, flush=True)
        target = min(stats['frames'], limit * stats['ms'] / 1000) if limit else stats['frames']
        for key in ['background', 'spectrum']:
            assert stats['minimum'] - 1 <= stats[key] <= target + 2, stats
    page.reload()
    page.wait_for_selector('.tempo-player-spectrum', state='attached')
    assert page.locator('#bg-fps-limit').input_value() == '30'
    page.close()


SimpleHTTPRequestHandler.extensions_map['.mjs'] = 'text/javascript'
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(headless=True, args=['--mute-audio', '--autoplay-policy=no-user-gesture-required',
                                                             '--enable-unsafe-swiftshader'], **browser_options())
        verify(browser, False)
        verify(browser, True)
        browser.close()
finally:
    server.shutdown()
