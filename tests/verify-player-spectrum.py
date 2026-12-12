from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright
from userscript_fixture import ROOT, browser_options, choose_option, userscript_source

SimpleHTTPRequestHandler.extensions_map['.mjs'] = 'text/javascript'
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(headless=True, args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'], **browser_options())
        page = browser.new_page(viewport={'width': 1510, 'height': 850})
        page.set_default_timeout(12000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("""localStorage.setItem('soundcloud.tempo.uiRevamp','true');
            localStorage.setItem('soundcloud.tempo.appearance','charcoal');
            localStorage.setItem('soundcloud.tempo.bgShaders',JSON.stringify({visualizer:'bars'}));
        """ + userscript_source())
        page.goto(f'http://127.0.0.1:{server.server_port}/tests/fixtures/inline-fixture.html')
        page.wait_for_selector('.tempo-player-spectrum', state='attached')
        page.evaluate("""async () => {
          document.querySelector('.playControls').classList.add('m-visible');
          const {encodeWave}=await import('/tests/fixtures/test-capture.mjs');
          const ctx = new AudioContext({sampleRate:48000});
          window.spectrum = document.querySelector('.tempo-player-spectrum');
          window.peak = () => {
            const {width:w, height:h} = spectrum;
            if (!w || !h) return -1;
            const data = spectrum.getContext('2d').getImageData(0,0,w,h).data;
            for (let i=3;i<data.length;i+=4) if (data[i]>30) return ((i>>2)%w)/w;
            return -1;
          };
          const pcm = Float32Array.from({length:48000 * 12}, (_,i) =>
            .65*Math.sin(2*Math.PI*(i<192000?92:7200)*i/48000));
          const audio = window.tone = new Audio();
          audio.src = URL.createObjectURL(new Blob([encodeWave([pcm,pcm],48000)],{type:'audio/wav'}));
          window.source = ctx.createMediaElementSource(audio);
          source.connect(ctx.destination);
          await ctx.resume(); await audio.play();
        }""")
        page.wait_for_function('peak()>=0 && peak()<0.25')
        bass = page.evaluate('peak()')
        assert page.evaluate('tone.playbackRate') == 1
        page.evaluate('source.disconnect(); source.connect(source.context.destination); tone.currentTime = 6')
        page.wait_for_function("peak()>.68")
        treble = page.evaluate('peak()')
        assert page.evaluate("spectrum === document.querySelector('.tempo-player-spectrum')")
        page.locator('.settings-button').click()
        page.locator('[data-settings-tab="appearance"]').click()
        assert page.locator('.pin-settings').count() == 0
        page.locator('#player-visualizer + .tempo-choice-trigger').click()
        menu = page.locator('#player-visualizer ~ .tempo-choice-list')
        page.wait_for_timeout(250)
        assert menu.evaluate("""el => {
            const rect=el.getBoundingClientRect(), root=el.getRootNode();
            return !getComputedStyle(el).backgroundColor.startsWith('rgba') &&
              [...el.children].every(opt => {
                const r=opt.getBoundingClientRect();
                return opt.contains(root.elementFromPoint(rect.x+rect.width/2,r.y+r.height/2));
              });
        }""")
        page.screenshot(path=str(ROOT / 'test-results/visualizer-menu.png'))
        menu.get_by_role('option',name='Ribbon').click()
        choose_option(page.locator('#bg-fps-limit'), '30')
        assert page.evaluate("localStorage.getItem('soundcloud.tempo.bgFpsLimit')") == '30'
        page.locator('#shader-aurora').check()
        page.locator('#shader-global-renderScale').fill('0.6')
        page.locator('#shader-global-audioResponse').fill('0')
        page.locator('#shader-global-visualHeight').fill('0.8')
        page.locator('#shader-global-visualGain').scroll_into_view_if_needed()
        page.screenshot(path=str(ROOT / 'test-results/visualizer-settings.png'))
        assert page.evaluate("JSON.parse(localStorage.getItem('soundcloud.tempo.bgShaders')).visualizer") == 'ribbon'
        assert page.evaluate("JSON.parse(localStorage.getItem('soundcloud.tempo.bgShaders')).renderScale") == .6
        page.evaluate("window.background = document.querySelector('.soundcloud-tempo-oil canvas')")
        page.evaluate("""() => {
            tone.currentTime=1;
            const link = document.querySelector('.playbackSoundBadge__titleLink');
            link.href='https://soundcloud.com/test-artist/another-track';
            link.textContent='Another track';
        }""")
        page.wait_for_function('peak()>=0 && peak()<0.25')
        assert page.evaluate("background != null && background === document.querySelector('.soundcloud-tempo-oil canvas')")
        page.evaluate("tone.pause()")
        page.wait_for_function('peak()===-1')
        if page.evaluate("!!tone.captureStream"):
            page.evaluate("window.plain = new Audio(tone.src); plain.play()")
            page.wait_for_function('peak()>=0 && peak()<0.25')
            page.evaluate("plain.currentTime=6")
            page.wait_for_function('peak()>.68')
            page.evaluate('plain.pause()')
            page.wait_for_function('peak()===-1')
        page.locator('#shader-global-audioResponse').fill('1')
        page.locator('#oil-spill').check()
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_selector('.tempo-player-spectrum', state='detached')
        page.evaluate("document.querySelector('.playControls__bg')?.remove()")
        page.evaluate("""() => {
          const canvas = document.querySelector('.soundcloud-tempo-oil canvas');
          const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
          window.frames = new Set();
          window.bassPeak = 0;
          const down = document.createElement('canvas');
          down.width=40; down.height=24;
          const out = down.getContext('2d',{willReadFrequently:true});
          function frame() {
            if (frames.size>8) return;
            out.drawImage(canvas,0,0,40,24);
            frames.add(down.toDataURL());
          }
          window.webgl = !!gl;
          if (!gl) {
            const id = setInterval(()=>{frame(); if (frames.size>8) clearInterval(id)},100);
            return;
          }
          const draw = gl.drawArrays.bind(gl);
          gl.drawArrays = (...args) => {
            draw(...args);
            const program = gl.getParameter(gl.CURRENT_PROGRAM);
            const uniform = gl.getUniformLocation(program, 'u_bass');
            bassPeak = Math.max(bassPeak,gl.getUniform(program,uniform));
            frame();
          };
        }""")
        page.wait_for_timeout(200)
        assert page.evaluate('frames.size <= 1')
        page.locator('#visual-motion').check()
        page.wait_for_function('frames.size>=3',timeout=6500)
        page.wait_for_selector('.playControls > .tempo-player-spectrum', state='attached',timeout=3000)
        page.evaluate("""() => {
          window.spectrum=document.querySelector('.tempo-player-spectrum');
          tone.currentTime=0;
          return tone.play();
        }""")
        page.wait_for_function('peak()>=0 && peak()<0.25', timeout=3000)
        page.wait_for_function('!webgl || bassPeak>0.02',timeout=3500)
        print('Shader frames, WebGL, peak bass',page.evaluate('[frames.size,webgl,bassPeak]'))
        page.evaluate('tone.pause()')
        page.locator('#smooth-scroll').check()
        assert page.evaluate("""() => {
          const box = document.createElement('div');
          box.style.cssText='height:80px;overflow:auto';
          box.innerHTML='<div style="height:600px"></div>';
          document.body.append(box);
          return !box.dispatchEvent(new WheelEvent('wheel',{deltaY:100,deltaX:3,cancelable:true,bubbles:true}));
        }""")
        page.emulate_media(reduced_motion='no-preference')
        page.wait_for_selector('.tempo-player-spectrum', state='attached')
        choose_option(page.locator('#player-visualizer'), 'off')
        page.wait_for_selector('.tempo-player-spectrum', state='detached')
        assert not errors, errors
        print('PASS 1x bass/treble after seek, player modes, resolution, pause, reduced motion, stable canvas', bass, treble)
        browser.close()
finally:
    server.shutdown()
