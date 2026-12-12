import subprocess
from playwright.sync_api import sync_playwright
from userscript_fixture import ROOT, browser_options

bundle = subprocess.check_output(['node', '-e', '''
process.stdout.write(require('./tests/module-fixture.cjs')([
  'audio/spectrum-tap.mjs',
  'soundcloud/wasm-master-bus.js',
  '../tests/fixtures/test-capture.mjs',
]));
'''], cwd=ROOT, text=True, encoding='utf-8')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'], **browser_options())
    page = browser.new_page()
    page.set_content('<!doctype html><title>Spectrum tap</title>')
    page.add_script_tag(content=bundle)
    result = page.evaluate('''async () => {
      const context = new AudioContext();
      const source = context.createOscillator(), gain = context.createGain();
      source.frequency.value = 440;
      source.connect(gain); gain.connect(context.destination);
      const tap = fixtureModule.createSpectrumTap(context, gain);
      await context.resume();
      tap.readSpectrum();
      const start = context.currentTime;
      source.start();
      for (let i = 0; i < 80 && context.currentTime - start < 0.15; ++i)
        await new Promise(resolve => setTimeout(resolve, 50));
      const spectrum = tap.readSpectrum();
      const peak = spectrum.bins.reduce((best, value, i, bins) => value > bins[best] ? i : best, 0);
      const result = { active:spectrum.active, peakHz:peak * spectrum.binHz, binHz:spectrum.binHz,
        bins:spectrum.bins.length, mid:spectrum.mid, bass:spectrum.bass, treble:spectrum.treble };
      tap.releaseSpectrum(); source.stop(); await context.close();
      return result;
    }''')
    assert result['active'] and abs(result['peakHz'] - 440) <= result['binHz'] * 2, result
    assert result['bins'] == 2048 and result['mid'] > result['bass'] and result['mid'] > result['treble'], result
    print('PASS: real Web Audio oscillator measured by unconnected analyser output:', result)
    delayed = page.evaluate('''async () => {
      const { encodeWave, createAudioSpectrum } = fixtureModule;
      const samples = Float32Array.from({ length: 48000 * 4 }, (_, i) =>
        0.3 * Math.sin(2 * Math.PI * 96 * i / 48000));
      const url = URL.createObjectURL(new Blob([encodeWave([samples], 48000)], {type:'audio/wav'}));
      const audio = new Audio(url);
      const latest = new WeakRef(audio);
      const bus = createAudioSpectrum([latest], new WeakMap());
      const playing = audio.play();
      const waiting = !audio.paused && audio.readyState === 0;
      const initial = bus.read(latest).active;
      await playing;
      let spectrum;
      for (let i = 0; i < 40; ++i) {
        spectrum = bus.read(latest);
        if (spectrum.active && audio.currentTime > 0.1) break;
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      const measured = { waiting, initial, active:spectrum.active, bass:spectrum.bass,
        mid:spectrum.mid, elapsed:audio.currentTime };
      audio.pause();
      measured.afterPause = bus.read(latest).active;
      URL.revokeObjectURL(url);
      return measured;
    }''')
    assert delayed['waiting'] and not delayed['initial'] and delayed['elapsed'] > 0, delayed
    assert delayed['active'] and delayed['bass'] > delayed['mid'] and not delayed['afterPause'], delayed
    print('PASS: detached audio measured after a read before metadata loaded:', delayed)
    browser.close()
