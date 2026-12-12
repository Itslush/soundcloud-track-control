import subprocess
from playwright.sync_api import sync_playwright
from userscript_fixture import ROOT, browser_options

bundle = subprocess.check_output(['node', '-e', '''const e=require('esbuild');const r=e.buildSync({entryPoints:['src/audio/spectrum-tap.mjs'],bundle:true,format:'iife',globalName:'spectrumModule',platform:'browser',write:false});process.stdout.write(r.outputFiles[0].text)'''], cwd=ROOT, text=True, encoding='utf-8')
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
      const tap = spectrumModule.createSpectrumTap(context, gain);
      tap.readSpectrum(); source.start();
      await new Promise(resolve => setTimeout(resolve, 300));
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
    browser.close()
