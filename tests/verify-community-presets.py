from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import hashlib
from userscript_fixture import userscript_source
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript'}
    def __init__(self, *args, **kwargs): super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *_): pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--mute-audio'])
        page = browser.new_page(viewport={'width': 1100, 'height': 800})
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.set_content('''<div style="position:fixed;left:40px;bottom:40px;width:450px;height:60px;background:#333"><div class="playControls__soundBadge" style="height:60px"><div class="playbackSoundBadge__avatar"><div class="image" style="background:linear-gradient(red,blue)"><div class="image__full" style="background-image:url(/song.jpg)"></div></div></div><a class="track" href="/artist/song"><span class="sc-visuallyhidden">Current track</span>Song</a></div></div>''')
        page.route('https://i1.sndcdn.com/**',lambda route:route.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#75508b"/><circle fill="#fde9e1" cx="24" cy="18" r="9"/><circle fill="#fde9e1" cx="24" cy="50" r="19"/></svg>'))
        page.evaluate('''async () => {
          document.body.insertAdjacentHTML('beforeend','<div class="header__userNav"><a href="/sound-artist" class="header__userNavUsernameButton"><span class="header__userNavUsername">Sound Artist</span><span class="header__userNavAvatar"><img src="https://i1.sndcdn.com/avatars-test-large.jpg"></span></a></div>');
          const {createCommunityPresets} = await import('/src/timeline/community-presets.js');
          const {validateProfile} = await import('/src/timeline/tempo-profile.js');
          window.calls = []; window.track = '/artist/song'; window.rate = 1; window.undone = 0;
          window.item = {id: 7, profile:{v:1,duration:180,points:[{t:0,r:1.25,d:0,c:'instant'}],pitch:'natural',keyShift:0},votes:3,voted:false,mine:false};
          window.fetch = async (url, options) => {
            calls.push({url, credentials:options.credentials, referrerPolicy:options.referrerPolicy, body:JSON.parse(options.body)});
            if (window.delayRequest) return await new Promise(resolve => window.finishRequest = resolve);
            const body=JSON.parse(options.body);
            if(body.action==='publish') window.item={...item,mine:true,author:body.author};
            if(body.action==='credit') window.item.author=body.author;
            if(body.action==='remove') window.item={...item,mine:false,author:null};
            return {ok:true,json:async()=>({authors:true,items:[window.item]})};
          };
          window.timeline = {
            validate: x => validateProfile(x, k => k),
            currentProfile: () => ({v:1,track:window.track,duration:180,points:[{t:0,r:window.rate,d:0,c:'instant'}],pitch:'natural',keyShift:0}),
            trySuggestion: p => { window.rate=p.points[0].r; return true },
            undoSuggestion: () => { window.rate=1; window.undone++; return true }
          };
          window.ui = createCommunityPresets({document,timeline,currentTrack:()=>window.track,originalHref:()=>document.querySelector('.track').getAttribute('href'),enabledUi:()=>window.modern !== false}); ui.sync();
        }''')
        assert page.evaluate('calls.length') == 0
        expect(page.locator('.tempo-community-chip')).to_be_visible()
        page.locator('.tempo-community-chip').click()
        expect(page.locator('.tc-title .tc-label span')).to_have_text('Song')
        assert '/song.jpg' in page.locator('.tc-cover').evaluate('el => el.style.backgroundImage')
        page.get_by_role('button', name='1.05× · −2 st').click()
        assert page.evaluate('rate') == 1.05
        page.get_by_role('button', name='Undo try').click()
        assert page.evaluate('rate') == 1
        assert page.evaluate('calls.length') == 0
        page.keyboard.press('Escape')
        assert page.locator('.tempo-community-panel').is_hidden()
        page.get_by_role('button', name='Community presets', exact=True).press('Enter')
        page.locator('.tempo-community-panel').screenshot(path=str(root / 'test-results/presets-opt-in.png'))
        page.get_by_role('button', name='Enable suggestions').click()
        page.wait_for_function('calls.length === 1 && document.querySelector(".tempo-community-chip").textContent.includes("1.25")')
        call = page.evaluate('calls[0]')
        assert call['url'].endswith(hashlib.sha256(b'/artist/song').hexdigest())
        assert call['credentials'] == 'omit' and call['referrerPolicy'] == 'no-referrer'
        assert call['body']['action'] == 'list' and len(call['body']['voter']) == 64
        assert '/artist/song' not in str(call) and page.evaluate("localStorage.getItem('soundcloud.tempo.community.token')") not in str(call)
        page.keyboard.press('Escape')
        expect(page.locator('.tempo-community-chip')).to_be_visible()
        page.wait_for_timeout(8100)
        assert page.locator('.tempo-community-chip').is_hidden()
        page.get_by_role('button', name='Community presets', exact=True).click()
        page.get_by_role('button', name='Try', exact=True).click()
        assert page.evaluate('rate') == 1.25
        page.get_by_role('button', name='Undo try').click()
        assert page.evaluate('rate') == 1 and page.evaluate('undone') == 2
        page.get_by_role('button', name='Vote, 3 votes').click()
        page.wait_for_function("calls.some(c => c.body.action === 'vote')")
        assert page.evaluate("calls.find(c => c.body.action === 'vote').body.up")
        page.get_by_role('button', name='Publish current').click()
        assert page.evaluate("calls.filter(c => c.body.action === 'publish').length") == 0
        credit = page.get_by_label('Show my SoundCloud profile')
        expect(credit).not_to_be_checked()
        credit.check()
        assert 'sound-artist' not in str(page.evaluate('calls'))
        page.locator('.tempo-community-panel').screenshot(path=str(root / 'test-results/presets-confirm.png'))
        page.get_by_role('button', name='Confirm publish').click()
        page.wait_for_function("calls.some(c => c.body.action === 'publish')")
        assert 'track' not in page.evaluate("calls.find(c => c.body.action === 'publish').body.profile")
        assert page.evaluate("calls.find(c=>c.body.action==='publish').body.author")==dict(handle='sound-artist',name='Sound Artist',avatar='https://i1.sndcdn.com/avatars-test-large.jpg')
        author=page.locator('.tc-edit .tc-author')
        expect(author).to_have_attribute('href','https://soundcloud.com/sound-artist')
        expect(author.locator('img')).to_have_attribute('src','https://i1.sndcdn.com/avatars-test-large.jpg')
        page.locator('.tempo-community-panel').screenshot(path=str(root / 'test-results/presets-owner.png'))
        page.get_by_role('button', name='Unlink profile').click()
        page.get_by_role('button', name='Unlink',exact=True).click()
        page.get_by_role('button', name='Add profile').click()
        assert page.evaluate("calls.filter(c=>c.body.action==='credit').length") == 1
        page.get_by_role('button', name='Confirm profile').click()
        expect(author).to_have_attribute('href','https://soundcloud.com/sound-artist')
        assert page.evaluate("calls.filter(c=>c.body.action==='credit').map(c=>c.body.author?.handle)") == [None,'sound-artist']
        page.get_by_role('button', name='Remove', exact=True).click()
        page.get_by_role('button', name='Confirm remove').click()
        page.wait_for_function("calls.some(c => c.body.action === 'remove')")
        page.get_by_role('button', name='Publish current').click()
        expect(credit).not_to_be_checked()
        page.get_by_role('button', name='Confirm publish').click()
        page.wait_for_function("calls.filter(c => c.body.action === 'publish').length===2")
        assert 'author' not in page.evaluate("calls.filter(c=>c.body.action==='publish')[1].body")
        page.evaluate("window.delayRequest=true; window.track='/artist/next'; document.querySelector('.track').href='/artist/next'; ui.sync()")
        page.wait_for_function('window.finishRequest !== undefined')
        page.evaluate("window.track='/artist/private';document.querySelector('.track').href='/artist/private/s-secret';ui.sync();window.finishRequest({ok:true,json:async()=>({items:[window.item]})})")
        page.wait_for_timeout(100)
        assert page.locator('.tempo-community-chip').is_hidden()
        count=page.evaluate('calls.length')
        page.evaluate("window.track='/artist/song';document.querySelector('.track').href='/artist/song?secret_token=abc';ui.sync()")
        page.wait_for_timeout(100)
        assert page.evaluate('calls.length') == count
        page.get_by_role('button', name='Disable suggestions').click()
        assert page.evaluate("localStorage.getItem('soundcloud.tempo.community.enabled')") is None
        page.evaluate('ui.dispose()')

        result = page.evaluate('''async () => {
          const {createTempoEditorPlayback} = await import('/src/timeline/tempo-editor-playback.js');
          let state={rate:1.4,key:2,preserve:false}, updates=0;
          const api={parseTrack:k=>k, get rate(){return state.rate},get keyShift(){return state.key},get pitchMode(){return state.preserve?'preserve':'natural'},
            snapshotSession:()=>({...state}), restoreSession:s=>state={...s}, refresh:()=>updates++, normal:()=>{}, applySaved:true};
          const view={syncControls(){},updatePlayhead(){},openPendingLink(){},isAnimating(){return false}};
          const playback=createTempoEditorPlayback(api,view); playback.changeTrack('/artist/song');
          const media=Object.assign(new EventTarget(),{paused:false,ended:false,currentTime:0,duration:180,dataset:{}});playback.observe(media);
          const before=playback.currentProfile();
          const data={v:1,track:'/artist/song',duration:180,points:[{t:0,r:.8,d:0,c:'instant'}],pitch:'preserve',keyShift:-3};
          const accepted=playback.trySuggestion(data), during=playback.value(); state.rate=.8;state.key=-3;state.preserve=true;
          const undo=playback.undoSuggestion(), restored=state, current=playback.currentProfile();
          playback.trySuggestion(data);playback.changeTrack('/artist/next'); const stale=playback.undoSuggestion();
          return {before,accepted,during,undo,restored,current,stale,updates};
        }''')
        assert result['accepted'] and result['during'] == .8 and result['undo'] and not result['stale']
        assert result['restored'] == {'rate':1.4,'key':2,'preserve':False}
        assert result['before'] == result['current']
        context = browser.new_context(viewport={'width': 1440, 'height': 900})
        fixture = (root / 'tests/fixtures/inline-fixture.html').read_text(encoding='utf-8').replace('class="playControls"', 'class="playControls m-visible"')
        context.route('https://soundcloud.com/**', lambda route: route.fulfill(body=fixture, content_type='text/html'))
        built = userscript_source()
        context.add_init_script('''localStorage.setItem('soundcloud.tempo.uiRevamp','true');localStorage.setItem('soundcloud.tempo.controlStyle','compact');
          window.calls=[];window.fetch=async (url,options)=>{calls.push({url,body:JSON.parse(options.body),credentials:options.credentials,referrerPolicy:options.referrerPolicy});return {ok:true,json:async()=>({items:[{id:1,profile:{v:1,duration:201,points:[{t:0,r:1.2,d:0,c:'instant'}],pitch:'natural',keyShift:0},votes:5,voted:false,mine:false}]})}};''')
        context.add_init_script(built)
        actual = context.new_page()
        actual.goto('https://soundcloud.com/test-artist/first-track')
        actual.get_by_role('button', name='Community presets', exact=True).wait_for()
        assert actual.evaluate('calls.length') == 0
        actual.get_by_role('button', name='Community presets', exact=True).click()
        actual.get_by_role('button', name='Enable suggestions').click()
        actual.get_by_role('button', name='Close community presets').click()
        actual.get_by_role('button', name='Open suggested preset').wait_for()
        assert '1.2×' in actual.locator('.tempo-community-chip').inner_text()
        assert actual.evaluate("calls[0].url.endsWith('" + hashlib.sha256(b'/test-artist/first-track').hexdigest() + "')")
        for width in [1440, 1100, 800, 580]:
            actual.set_viewport_size({'width':width,'height':800})
            actual.wait_for_function('''() => {
              const chip=document.querySelector('.tempo-community-chip').getBoundingClientRect();
              const bar=document.querySelector('.playControls').getBoundingClientRect();
              return chip.bottom <= bar.top && chip.right <= innerWidth;
            }''')
            overlaps = actual.evaluate('''() => {
              const icon=document.querySelector('.tempo-community-icon').getBoundingClientRect();
              const targets=document.querySelectorAll('.playbackSoundBadge__titleContextContainer, .playbackSoundBadge__actions button, .playControls__prev, .playControls__play, .playControls__next');
              return [...targets].filter(e => e.getClientRects().length).some(e=>{const r=e.getBoundingClientRect();return icon.left < r.right && icon.right > r.left && icon.top < r.bottom && icon.bottom > r.top});
            }''')
            assert not overlaps, width
            actual.screenshot(path=str(root / f'test-results/community-chip-{width}.png'))
        actual.evaluate('''() => {
          const bar=document.querySelector('.playControls').getBoundingClientRect();
          const story=document.createElement('div');story.className='artistShortcutsModal';
          for (const [k,v] of Object.entries({position:'fixed',left:'210px',right:'auto',top:(bar.top-68)+'px',bottom:'auto',width:'300px',height:'68px',background:'#555','z-index':'95'})) story.style.setProperty(k,v,'important');
          story.textContent='Active preview';document.body.append(story);
        }''')
        actual.wait_for_function("document.querySelector('.tempo-community-chip').getBoundingClientRect().bottom <= document.querySelector('.artistShortcutsModal').getBoundingClientRect().top")
        actual.screenshot(path=str(root / 'test-results/community-chip-story-580.png'))
        actual.get_by_role('button', name='Open suggested preset').click()
        assert actual.locator('.tempo-community-chip').is_hidden()
        assert actual.locator('.tempo-community-panel').evaluate("e => e.getBoundingClientRect().bottom <= document.querySelector('.artistShortcutsModal').getBoundingClientRect().top")
        actual.screenshot(path=str(root / 'test-results/community-panel-story-580.png'))
        actual.evaluate("document.querySelector('.artistShortcutsModal').remove()")
        for width in [1440, 1100, 800, 580]:
            actual.set_viewport_size({'width':width,'height':800})
            actual.wait_for_function("() => {const r=document.querySelector('.tempo-community-panel').getBoundingClientRect(),bar=document.querySelector('.playControls').getBoundingClientRect();return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= bar.top}")
            actual.screenshot(path=str(root / f'test-results/community-panel-{width}.png'))
        actual.get_by_role('button', name='Close community presets').click()
        context.close()
        browser.close()
    print('Community presets passed: opt-in, hashing, stale/private guards, publish confirmation, votes, try and undo.')
finally:
    server.shutdown()
