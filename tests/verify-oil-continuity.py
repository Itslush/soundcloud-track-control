from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *_): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(headless=True, args=['--mute-audio'])
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        result = page.evaluate('''async () => {
          const {createOilSpill} = await import('/src/appearance/oil-spill.js');
          let callbacks = new Map(), id = 0, uniforms = {}, draws = [];
          window.requestAnimationFrame = fn => { callbacks.set(++id, fn); return id; };
          window.cancelAnimationFrame = id => callbacks.delete(id);
          let complete = false;
          const gl = new Proxy({
            COMPILE_STATUS: 1, LINK_STATUS: 2, VERTEX_SHADER: 3, FRAGMENT_SHADER: 4,
            getShaderParameter: () => { throw new Error('Synchronous compile check'); },
            getProgramParameter: (_, flag) => {
              if (flag === 5) return complete;
              if (!complete) throw new Error('Blocked on a pending link');
              return true;
            },
            createShader: () => ({}), createProgram: () => ({}), createBuffer: () => ({}),
            getAttribLocation: () => 0, getUniformLocation: (_, name) => name,
            uniform1f: (name, value) => uniforms[name] = value,
            uniform3f: (name, ...value) => uniforms[name] = value,
            uniform2f: (name, ...value) => uniforms[name] = value,
            drawArrays: () => draws.push(structuredClone(uniforms)),
            isContextLost: () => false,
            getExtension: name => name === 'KHR_parallel_shader_compile' ? {COMPLETION_STATUS_KHR:5} : null,
          }, {get: (target, key) => key in target ? target[key] : () => {}});
          HTMLCanvasElement.prototype.getContext = function(type) { return type.startsWith('webgl') ? gl : null; };
          document.documentElement.style.setProperty('--tempo-page-ground','#101010');
          document.documentElement.style.setProperty('--tempo-page-accent','#ff0000');
          let sample = {active:true,bass:0,mid:0,treble:0,energy:0};
          const layer = {enabled:true,intensity:100,size:1,speed:1};
          const config = {oil:layer, prism:{...layer,enabled:false}, ripple:{...layer,enabled:false}, plasma:{...layer,enabled:false}, vortex:layer, fpsLimit:0};
          const instance = createOilSpill(document, {readAudio:()=>sample, config});
          const canvas = document.querySelector('.soundcloud-tempo-oil canvas');
          const run = now => { let [key, fn] = callbacks.entries().next().value; callbacks.delete(key); fn(now); return draws.at(-1); };
          run(40);
          instance.setConfig({...config,renderScale:.5});
          instance.setAnimate(false);
          run(56);
          if (draws.length || callbacks.size !== 1) throw new Error('Drew before link completion');
          complete = true;
          run(72);
          if (draws.length !== 1 || callbacks.size || canvas.width !== 360) throw new Error('Static shader never appeared');
          instance.setAnimate(true);
          instance.setConfig(config);
          let before = run(100), beforeSize = [canvas.width,canvas.height];
          sample = {active:true,bass:1,mid:1,treble:1,energy:1};
          let afterSeek = run(116);
          document.documentElement.style.setProperty('--tempo-page-accent','#0000ff');
          instance.refreshTheme(); let afterTheme = run(132);
          instance.setConfig({...config,renderScale:.5,audioResponse:0});
          let afterConfig = run(148), smallSize = [canvas.width,canvas.height];
          instance.setConfig({...config,renderScale:1,audioResponse:2,aurora:layer});
          let afterResponse = run(164);
          for (let i=1;i<=3600;i++) run(164+50*i);
          const elapsed=draws.at(-1).u_vortex[2];
          sample={active:false};
          instance.setConfig({...config,vortex:{...layer,speed:0.25}});
          const seekDelta=run(180180).u_vortex[2]-elapsed;
          if (!(elapsed>180 && seekDelta>0 && seekDelta<0.1)) throw new Error('Warp phase jumped '+seekDelta);
          for (const limit of [30,60,120,144,240,300,0]) {
            instance.setConfig({...config,fpsLimit:limit});
            const start = draws.length;
            for (let frame=0;frame<360;frame++) run(190000+limit*10000+frame*1000/360);
            if (draws.length-start !== (limit||360)) throw new Error('fps '+limit+' drew '+(draws.length-start));
          }
          instance.setConfig({...config,renderScale:2});
          if (canvas.width !== 1440 || canvas.height !== 900) throw new Error('Display quality unavailable');
          const startDraws = draws.length;
          const startTime = performance.now();
          document.dispatchEvent(new Event('scroll'));
          for(let i=0;i<16;i++) run(startTime + i*8);
          if (draws.length-startDraws !== 4) throw new Error('Scroll frame budget missed');
          const resumeDraws = draws.length;
          for(let i=0;i<16;i++) run(startTime + 250 + i*8);
          if (draws.length-resumeDraws !== 16 || canvas.width !== 1440) throw new Error('Scroll quality or resume lost');
          const sameCanvas = canvas === document.querySelector('.soundcloud-tempo-oil canvas');
          canvas.dispatchEvent(new Event('webglcontextlost', {cancelable:true}));
          instance.setAnimate(true);
          const stopped = callbacks.size === 0;
          complete = false;
          canvas.dispatchEvent(new Event('webglcontextrestored'));
          run(4000000);
          const previousDraws = draws.length;
          complete = true;
          run(4000016);
          const restored = draws.length === previousDraws + 1 && callbacks.size === 1 &&
            canvas === document.querySelector('.soundcloud-tempo-oil canvas');
          canvas.dispatchEvent(new Event('webglcontextlost', {cancelable:true}));
          complete = false;
          canvas.dispatchEvent(new Event('webglcontextrestored'));
          instance.dispose();
          return {before,afterSeek,afterTheme,afterConfig,afterResponse,beforeSize,smallSize,sameCanvas,stopped,restored,remaining:callbacks.size};
        }''')
        assert result['sameCanvas'] and result['stopped'] and result['restored'] and result['remaining'] == 0
        assert result['beforeSize'] == [720, 450] and result['smallSize'] == [360, 225], result
        assert .4 < result['afterSeek']['u_bass'] < .46, result['afterSeek']
        assert 0 < result['afterTheme']['u_accent'][2] < .1, result['afterTheme']['u_accent']
        assert result['afterConfig']['u_bass'] == 0 and result['afterConfig']['u_beat'] == 0
        assert result['afterResponse']['u_bass'] > result['afterSeek']['u_bass']
        assert result['before']['u_aurora'][0] == 0 and result['afterResponse']['u_aurora'][0] == 1
        times = [result[k]['u_oil'][2] for k in ('before','afterSeek','afterTheme','afterConfig','afterResponse')]
        assert times == sorted(times) and max(b-a for a,b in zip(times,times[1:])) < .1, times
        print('Shader continuity passed:', {'sizes':[result['beforeSize'], result['smallSize']], 'bassAfterSeek':result['afterSeek']['u_bass'], 'accentAfterTheme':result['afterTheme']['u_accent'], 'times':times})
        browser.close()
finally:
    server.shutdown()
