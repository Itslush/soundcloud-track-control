from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median
from threading import Thread
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs): super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *_): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        result = page.evaluate('''async () => {
          const {createOilSpill} = await import('/src/appearance/oil-spill.js');
          let callbacks = new Map(), id = 0, times = [];
          window.requestAnimationFrame = fn => {callbacks.set(++id, fn); return id};
          window.cancelAnimationFrame = id => callbacks.delete(id);
          const get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
            const gl = get.call(this, type, ...rest);
            if (gl && type.startsWith('webgl') && !gl.benchmarkWrapped) {
              const draw = gl.drawArrays.bind(gl), pixel = new Uint8Array(4); gl.drawArrays = (...args) => {const t=performance.now(); draw(...args); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel); times.push(performance.now()-t)};
              gl.benchmarkWrapped = true;
            }
            return gl;
          };
          const layer = {enabled:true,intensity:100,size:1,speed:1};
          const config = {oil:layer,prism:layer,ripple:layer,plasma:layer,vortex:layer,aurora:layer,fpsLimit:0};
          const start = performance.now();
          const renderer = createOilSpill(document, {config});
          const setup = performance.now()-start;
          const canvas = document.querySelector('.soundcloud-tempo-oil canvas');
          const frame = now => {let [key, fn]=callbacks.entries().next().value;callbacks.delete(key);fn(now)};
          while (!times.length && performance.now()-start < 30000) {
            await new Promise(resolve => setTimeout(resolve,16));
            frame(performance.now());
          }
          if (!times.length) throw new Error('WebGL shader did not finish compiling');
          const firstFrame = performance.now()-start;
          times.length = 0;
          const run = () => {let start=performance.now();for (let i=0;i<30;i++) {let [key, fn]=callbacks.entries().next().value;callbacks.delete(key);fn(100+i*16)} return {total:performance.now()-start, samples:times.splice(0)}};
          let full = run(); renderer.setConfig({...config,renderScale:.5});let half=run();
          const gl=canvas.getContext('webgl2') || canvas.getContext('webgl');
          const blank = {...layer, enabled:false};
          const read = () => {const px=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,px);return px};
          renderer.setConfig({oil:blank,prism:blank,ripple:blank,plasma:blank,vortex:blank,fpsLimit:0});frame(5000);const off=read();
          renderer.setConfig({oil:blank,prism:blank,ripple:blank,plasma:blank,vortex:blank,aurora:layer,fpsLimit:0});frame(5016);const on=read();
          const different = on.some((v,i)=>v!==off[i]);
          const error = gl.getError(); const vendor=gl.getParameter(gl.RENDERER);renderer.dispose(); return {setup,firstFrame,full,half,vendor,error,different};
        }''')
        print(f"Setup returned in {result['setup']:.1f} ms, first frame with readback in {result['firstFrame']:.1f} ms")
        for name in ('full','half'):
            samples = result[name]['samples'][5:]
            print(f"{name}: {result[name]['total']:.1f} ms for 30 frames, median draw plus readback {median(samples):.2f} ms, n={len(samples)}")
        assert result['error'] == 0 and result['different'], result
        print('Renderer:', result['vendor'], 'error:', result['error'], 'aurora changed pixels:', result['different'])
        browser.close()
finally:
    server.shutdown()
