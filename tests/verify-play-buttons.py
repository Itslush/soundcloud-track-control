"""Verify the track controls against the actual footer masks in both page styles."""
import json
import subprocess
from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options

styles = json.loads(subprocess.check_output(['node', '-e', '''
const source = require('./tests/module-fixture.cjs')(['appearance/soundcloud-revamp.js']);
const env = {};
require('node:vm').runInNewContext(source, env);
process.stdout.write(JSON.stringify([env.buildRevampCss(),env.buildRevampCss(true)]));
'''], cwd=ROOT, encoding='utf-8'))
controls = """
<style>
  #controls { display:flex; align-items:center; gap:20px; margin:60px 40px; }
  .playButton, .MuiButtonBase-root { display:block; width:64px; height:64px; background:#f50; border:0 }
  .playButton:before { content:'▶' }
  .playableTile { position:relative; width:128px; height:128px; background:#ddd }
  .playableTile__playButton { position:absolute; inset:50% auto auto 50%; transform:translate(-50%,-50%); display:none; line-height:20px; }
  .playableTile__playButton .playButton { display:inline-flex; }
  .playableTile:hover .playableTile__playButton { display:block; }
  .trackItem__play .playButton { width:24px; height:24px }
  .playControls__play {width:38px; height:38px}
</style>
<div id="controls">
  <div class="soundTitle__playButton"><a href="#song" class="playButton sc-button-play" role="button" title="Play"><div><svg></svg></div></a></div>
  <div class="fullHero__titleButton"><button class="playButton">Play</button></div>
  <div class="trackItem__play"><button class="playButton">Play</button></div>
  <div class="playableTile"><div class="playableTile__playButton"><a class="playButton" role="button" href="#tile">Play</a></div></div>
  <button class="playControls__play sc-button-play" title="Play current"><div><svg></svg></div></button>
</div>
<section aria-label="Track header">
  <button aria-label="Play" class="MuiButtonBase-root"><svg width="32" height="32"></svg></button>
  <button aria-label="Add to playlist" class="MuiButtonBase-root"><svg></svg></button>
</section>
<script>
  for (const btn of document.querySelectorAll('.playButton'))
    btn.onclick = e => { e.preventDefault(); btn.classList.toggle('sc-button-pause'); };
  document.querySelector('[aria-label="Play"]').onclick = e => e.currentTarget.setAttribute('aria-label','Pause');
</script>
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=['--mute-audio'], **browser_options())
    page = browser.new_page(viewport={'width': 1440, 'height': 820})
    for embedded, css in enumerate(styles):
        for theme, ink in [('dark', '#efeaf4'), ('light', '#15141c')]:
            frame = 'data-tempo-embedded="true"' if embedded else ''
            page.set_content(f'''<!doctype html><html data-tempo-ui="modern" data-tempo-appearance="custom"
                {frame} style="--tempo-page-ink:{ink}"><body class="theme-{theme}">{controls}</body></html>''')
            page.add_style_tag(content=css)
            footer = page.locator('.playControls__play')
            glyph = "e=>getComputedStyle(e,'::after').maskImage"
            play = footer.locator('div').evaluate(glyph)
            footer.evaluate("e=>e.classList.add('playing')")
            pause = footer.locator('div').evaluate(glyph)
            assert play != pause and 'none' not in [play,pause]
            assert footer.evaluate(glyph) == 'none'
            tile = page.locator('.playableTile')
            button = tile.locator('.playButton')
            expect(button).to_be_hidden()
            tile.hover()
            expect(button).to_be_visible()
            a,b = tile.bounding_box(),button.bounding_box()
            for axis,dim in [('x','width'),('y','height')]:
                assert abs(a[axis] + a[dim]/2 - b[axis] - b[dim]/2) < 1, (a,b)
            expect(page.locator('[aria-label="Add to playlist"] svg')).to_have_css('opacity','1')
            targets = [button, *page.locator('#controls > div:not(.playableTile) .playButton').all(),
                       page.locator('section button').first]
            expected_ink = 'rgb(239, 234, 244)' if theme == 'dark' else 'rgb(21, 20, 28)'
            for target in targets:
                assert target.evaluate(glyph) == play
                expect(target).to_have_css('color', expected_ink)
                assert target.evaluate("""e=>{
                  const s=getComputedStyle(e), icon=getComputedStyle(e,'::after');
                  const width=parseFloat(icon.width), box=e.getBoundingClientRect();
                  return s.backgroundColor!=='rgb(255, 85, 0)' &&
                    getComputedStyle(e,'::before').content==='none' &&
                    width>=12 && width<box.width && icon.backgroundColor===s.color;
                }""")
                if target.locator('svg').count():
                    expect(target.locator(':scope > :is(svg,div)')).to_have_css('opacity','0')
                target.click()
                assert target.evaluate(glyph) == pause
            expect(page.get_by_role('button',name='Pause',exact=True)).to_be_visible()
    browser.close()
print('Footer and track masks, native pause transitions, thumbnail alignment and embedded controls passed.')
