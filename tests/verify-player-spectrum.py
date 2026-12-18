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
        assert page.locator('html').get_attribute('data-tempo-effects-motion') == 'on'
        bars = page.evaluate("""async () => {
          const {createPlayerSpectrum} = await import('/src/appearance/player-spectrum.js');
          const parent = document.createElement('div');
          parent.style.cssText='position:fixed;left:0;top:0;pointer-events:none;border-radius:20px';
          document.body.append(parent);
          const bins = new Uint8Array(2048).fill(54);
          const sample = {bins,active:true,binHz:48000/4096};
          let samples = 0;
          const config={
            visualGain:1,visualHeight:.65,visualizer:'bars',fpsLimit:60,visualDecay:1
          };
          const player = createPlayerSpectrum(parent,()=>{ samples++; return sample; },config);
          const frames=[];
          for (const mode of ['bars','ribbon']) {
           bins.fill(mode==='bars'?54:190);
           player.configure({...config,visualizer:mode});
           for (const [width,height] of [[1624,78],[1032,140],[380,96]]) {
            parent.style.width=width+'px';
            parent.style.height=height+'px';
            // ResizeObserver clears the canvas. Wait for actual draws at the new size
            // before sampling pixels, even if the browser skipped frames during startup.
            const deadline=performance.now()+8000;
            let first;
            while(first===undefined || samples-first<6) {
              await new Promise(requestAnimationFrame);
              if(performance.now()>deadline) throw Error('Spectrum did not draw after resize');
              if(player.canvas.width===width && player.canvas.height===height) first??=samples;
            }
            const c=player.canvas, w=c.width, h=c.height;
            const data=c.getContext('2d').getImageData(0,0,w,h).data;
            let x0=w, y0=h, x1=-1, y1=-1, columns=0;
            for(let x=0;x<w;x++){
              let depth=0;
              for(let y=0;y<h;y++) if(data[4*(y*w+x)+3]>30){
                x0=Math.min(x,x0);x1=Math.max(x,x1);
                y0=Math.min(y,y0);y1=Math.max(y,y1);depth++;
              }
              if(depth>=6) columns++;
            }
            let leaked=0;
            for(let x=0;x<20;x++) for(let y=0;y<20;y++){
              if(Math.hypot(19.5-x,19.5-y)<20)continue;
              for(const i of [x,w-1-x]) for(const j of [y,h-1-y])
                if(data[4*(j*w+i)+3]>0) leaked++;
            }
            frames.push({mode,w,h,x0,y0,x1,y1,columns,leaked});
           }
          }
          player.dispose(); parent.remove();
          return frames;
        }""")
        for frame in bars:
            assert 0 < frame['x0'] < 10 and 0 < frame['w']-frame['x1'] <= 10, frame
            assert frame['leaked'] == 0 and frame['y0'] > 0 and frame['y1'] < frame['h'] - 1, frame
            assert frame['columns'] > frame['w']*.45, frame
        page.locator('.playControls').evaluate("e => e.classList.add('m-visible')")
        assert page.evaluate("""() => {
          const controls = document.querySelector('.playControls__elements');
          const spectrum = document.querySelector('.playControls .tempo-player-spectrum');
          return +getComputedStyle(controls).zIndex > +getComputedStyle(spectrum).zIndex &&
            getComputedStyle(spectrum).pointerEvents === 'none' &&
            parseFloat(getComputedStyle(controls).paddingBottom) === parseFloat(getComputedStyle(controls).paddingTop) &&
            Math.abs(controls.getBoundingClientRect().bottom - spectrum.getBoundingClientRect().bottom) <= 1;
        }""")
        page.evaluate("""async () => {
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
          // The settings interaction can outlast this short clip on a busy runner.
          audio.loop = true;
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
        quality = page.get_by_role('slider', name='Texture quality')
        quality.fill('2')
        assert quality.get_attribute('aria-valuetext') == '100%'
        assert page.evaluate("JSON.parse(localStorage.getItem('soundcloud.tempo.bgShaders')).renderScale") == 2
        quality.fill('0.6')
        assert quality.get_attribute('aria-valuetext') == '30%'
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
        assert page.locator('html').get_attribute('data-tempo-effects-motion') == 'off'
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
        assert page.locator('html').get_attribute('data-tempo-effects-motion') == 'on'
        page.wait_for_function('frames.size>=3',timeout=6500)
        page.wait_for_selector('.playControls .tempo-player-spectrum', state='attached',timeout=3000)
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
