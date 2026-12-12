"""An elapsed-time refresh should not invalidate the surrounding library."""
from playwright.sync_api import sync_playwright
from userscript_fixture import browser_options, userscript_source

# SoundCloud replaces both the visible and accessible spans each second.
# Measure the number of elements involved instead of timing a shared runner.
rows = '<div class="trackItem"><a href="/artist"><span>Artist</span></a><span>Track</span></div>' * 300
html = f'''<!doctype html><body class="theme-dark">
<div id="app">
  <div id="content"><main class="l-container l-content">{rows}</main></div>
  <div class="playControls m-visible">
    <section class="playControls__inner">
      <div class="playControls__wrapper l-container l-fullwidth">
        <div class="playControls__elements">
          <div class="playControls__timeline"><div class="playbackTimeline">
            <div class="playbackTimeline__timePassed"><span>0:10</span></div>
          </div></div>
        </div>
      </div>
    </section>
  </div>
</div></body>'''

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, **browser_options())
    page = browser.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    page.route('https://soundcloud.com/**', lambda route: route.fulfill(body=html, content_type='text/html'))
    page.add_init_script("localStorage.setItem('soundcloud.tempo.uiRevamp','true');\n" + userscript_source())
    page.goto('https://soundcloud.com/you/likes')
    page.wait_for_selector('html[data-tempo-ui="modern"] .playControls__elements')
    cdp = page.context.new_cdp_session(page)
    events = []
    done = []
    cdp.on('Tracing.dataCollected', lambda data: events.extend(data['value']))
    cdp.on('Tracing.tracingComplete', lambda _: done.append(True))
    cdp.send('Tracing.start', {'categories': 'devtools.timeline,blink.user_timing', 'transferMode': 'ReportEvents'})
    page.evaluate("""() => {
      const label = document.querySelector('.playbackTimeline__timePassed');
      void label.offsetWidth;
      performance.mark('clock-start');
      for (let second = 11; second <= 13; second++) {
        label.innerHTML = '<span class="sc-visuallyhidden">Elapsed</span><span>0:' + second + '</span>';
        void label.offsetWidth;
      }
      performance.mark('clock-end');
    }""")
    cdp.send('Tracing.end')
    for _ in range(100):
        if done:
            break
        page.wait_for_timeout(20)
    assert done
    marks = {e['name']: e['ts'] for e in events if e['name'] in ('clock-start', 'clock-end')}
    counts = [e['args']['elementCount'] for e in events
              if e['name'] == 'UpdateLayoutTree' and 'elementCount' in e.get('args', {})
              and marks['clock-start'] <= e['ts'] <= marks['clock-end']]
    # A full pass over even just the artist labels would involve 300 nodes.
    assert len(counts) >= 3 and max(counts) < 300, counts
    print('Elements restyled per elapsed-time change:', counts)
    browser.close()
