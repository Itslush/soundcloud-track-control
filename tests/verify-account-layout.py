"""Check layouts that differ between signed-in and public SoundCloud pages."""
from playwright.sync_api import expect, sync_playwright
from userscript_fixture import ROOT, browser_options, userscript_source

header = """<header class="header"><div class="header__inner">
<div class="header__middle"></div><div class="header__right"><a class="header__forArtistsButton">Artist Studio</a><div class="header__userNav"><button class="header__userNavUsernameButton">Profile</button></div></div></div></header>"""
footer = """<div class="l-footer"><a href="/terms-of-use">Legal</a> · <a href="/pages/privacy">Privacy</a> ·
<a href="/pages/cookies">Cookie Policy</a> · <a href="#" class="cookie-manager" onclick="event.preventDefault();this.textContent='Opened'">Cookie Manager</a>
<div class="footer__localeSelector"><a role="button" class="localeSelector" tabindex="0">Language: English (US)</a></div></div>"""
links = ['Profile','Likes','Stations','Following','Who to follow','Try Artist Pro','Benefits','Tracks','Insights','Distribute']
menu = '<div class="dropdownMenu"><div class="headerMenu profileMenu"><ul class="headerMenu__list profileMenu__listener">' + ''.join(
    f'<li><a href="{"/people" if i==4 else "/example"}" class="headerMenu__link {"profileMenu__premium" if i==5 else ""}">{name}</a></li>' for i,name in enumerate(links)
) + '</ul></div></div>'
tiles = """<div class="mixedSelectionModule"><h2>Recently Played</h2><div class="tileGallery__sliderPanel" style="display:flex">
<div class="tileGallery__sliderPanelSlide"><div class="userBadgeListItem"><div class="userBadgeListItem__artwork"><a class="userBadgeListItem__image"><div class="image"></div></a></div>
<div class="userBadgeListItem__title"><a class="userBadgeListItem__heading">Example artist</a></div><div class="userBadgeListItem__subtitle">120 followers</div>
<div class="userBadgeListItem__action"><button class="sc-button sc-button-follow">Follow</button></div></div></div>
<div class="tileGallery__sliderPanelSlide"><div class="systemPlaylistTile playableTile"><div class="playableTile__artwork"><div class="image"></div></div>
<div class="playableTile__description">Local playlist<br>Example artist</div></div></div></div></div>"""
rows = ''.join(f"""<li class="systemPlaylistTrackList__item"><div class="trackItem">
<div class="trackItem__image"><div class="image"></div><div class="trackItem__play"></div></div>
<div class="trackItem__numberWrapper"><span class="trackItem__number">{i+1}</span></div>
<div class="trackItem__content"><a href="/example" class="trackItem__username">Example artist</a><a href="/example/song" class="trackItem__trackTitle">Track {i+1}</a></div>
<div class="trackItem__additional">240</div></div></li>""" for i in range(8))
playlist = f"""<div class="l-hero-fluid-fixed"><div class="l-hero-banner"><div class="systemPlaylistHero fullHero">
<div class="fullHero__foreground"><div class="fullHero__artwork"><div class="image"></div></div>
<div class="fullHero__title"><button class="fullHero__titleButton">Play</button><div class="fullHero__titleText">
<h1 class="fullHero__titleTextLineBig m-private-label-container"><span class="fullHero__titleTextTitle">
<span class="fullHero__titleTextText">Your 2026 Playback</span>
<span class="sc-label sc-label-large sc-label-private"><div style="width:16px;height:16px;margin-right:4px">
<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
<rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V4a3 3 0 0 1 6 0v3"/></svg></div>Private</span>
</span></h1>Made for you</div></div>
<div class="fullHero__info"></div><div class="fullHero__tracksSummary"><div class="genericTrackCount"><span>8 tracks</span><span>29 min</span></div></div></div></div></div>
<div class="l-hero-content"><div class="l-main"><div class="systemPlaylistDetails">
<div class="systemPlaylistDetails__controls"><button>Share</button>2026</div>
<div class="systemPlaylistTrackList"><ul class="systemPlaylistTrackList__list">{rows}</ul></div>
</div></div><div class="l-sidebar-right"></div></div></div>"""
style = """<style>*{box-sizing:border-box}body{margin:0;font:14px Arial,sans-serif;background:#151419;color:#eee}
ul{list-style:none;padding:0;margin:0}a,button{color:inherit;text-decoration:none}
button{border:none;background:#37373a;padding:7px 12px;border-radius:8px;cursor:pointer}
.image{display:block;width:100%;aspect-ratio:1;background:linear-gradient(120deg,#41378a,#dc799e)}
.playableTile__artwork{aspect-ratio:1}.dropdownMenu{width:155px}
.fullHero__titleTextTitle .sc-label{position:relative;bottom:4px;background:#333;padding:4px;text-transform:uppercase}
</style>"""
html = '<!doctype html>' + style + header + '<main class="l-container l-content">' + tiles + footer + '</main>'


def check_inbox(page):
    people = ['Luna', 'Low Tide', 'Eden', 'Aria', 'Kei', 'Space FM', 'North', 'Orion']
    badges = ''.join(f"""<li class="inboxItem {'active' if i == 0 else ''}">
        <a class="conversationBadge" href="#thread-{i}">
        <span class="conversationBadge__image"><span class="image"></span></span>
        <div class="conversationBadge__content"><div class="conversationBadge__top">
        <b class="conversationBadge__senderName">{name}</b>
        <time class="conversationBadge__time">{i+1}h</time></div>
        <div class="conversationBadge__body">Shared a track</div></div></a></li>"""
        for i,name in enumerate(people * 3))
    message = """<div class="conversationMessages__item"><div class="conversationMessage">
        <div class="conversationMessage__img"><div class="image"></div></div>
        <div class="sc-media-content"><b class="conversationMessage__from">Luna</b>
        <time class="conversationMessage__time">11:48</time>
        <p class="conversationMessage__body">Here is the new mix.</p>
        <div class="sound"><b>Afterglow</b><div class="sound__waveform" style="height:48px"></div></div>
        </div></div></div>"""
    contents = f"""<div class="l-product-banners"></div><div><div>
        <div class="l-messages-left"><div class="inbox">
        <div class="send-message-button-container"><h2>Messages</h2><button>New</button>
        <div class="inbox__listWrapper"><div class="inbox__list g-box-full g-scrollable">
        <ul class="g-scrollable-inner">{badges}</ul></div></div></div></div></div>
        <div class="l-messages-top"></div>
        <div class="l-messages-main"><div class="conversation">
        <div class="conversation__stickyHeader"><div class="conversation__actions">
        <div class="conversationActions"><strong>Luna</strong>
        <div class="conversationActions__buttons"><button>Mark as unread</button></div></div></div></div>
        <div class="conversation__messages"><div class="conversationMessages">{message * 8}</div></div>
        <form class="conversation__form"><div class="composeMessage">
        <textarea placeholder="Write a message"></textarea><div class="composeMessage__toolbar">
        <button type="button" class="composeMessage__addSoundButton">Add track or playlist</button>
        <button type="button" class="composeMessage__sendButton">Send</button></div></div></form>
        </div></div></div></div>"""
    page.evaluate("s => {history.pushState(null,'','/messages'); document.querySelector('main').innerHTML = s}", contents)
    box = lambda selector: page.locator(selector).first.bounding_box()
    for width,height in [(1440,860),(1124,626),(800,700)]:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_timeout(250)
        left = box('.l-messages-left')
        chat = box('.l-messages-main')
        if width >= 950:
            assert left['x'] + left['width'] <= chat['x']
        else:
            assert left['y'] + left['height'] <= chat['y']
        assert chat['x'] + chat['width'] <= width
        assert box('.sound')['x'] >= chat['x']
        page.evaluate('scrollTo(0,360)')
        for selector in ['.conversation__stickyHeader','.conversation__form']:
            assert page.locator(selector).evaluate("e => getComputedStyle(e).position==='sticky' && !getComputedStyle(e).backgroundColor.includes(' / ') && !getComputedStyle(e).backgroundColor.startsWith('rgba')")
        assert page.locator('.conversation__form').evaluate("""e => {
          const bottom = e.getBoundingClientRect().bottom;
          return bottom + parseFloat(getComputedStyle(e, '::after').height) >= innerHeight-1;
        }""")
        assert page.locator('.inboxItem.active').evaluate("e => getComputedStyle(e).backgroundImage.includes('gradient')")
        page.locator('.inbox__listWrapper').evaluate('el => el.scrollTop = 90')
        assert page.locator('.inbox__listWrapper').evaluate('el => el.scrollTop > 0')
        assert box('h2')['y'] < box('.inbox__listWrapper')['y']
        page.locator('textarea').fill('Local draft')
        expect(page.locator('textarea')).to_be_focused()
        page.keyboard.press('Tab')
        expect(page.locator('.composeMessage__addSoundButton')).to_be_focused()
        page.keyboard.press('Tab')
        expect(page.locator('.composeMessage__sendButton')).to_be_focused()
        if width == 1440:
            page.locator('.inbox__listWrapper').evaluate('el => el.scrollTop = 0')
            page.mouse.move(0,0)
            page.screenshot(path=str(ROOT / 'test-results/messages-candidate.png'))

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, **browser_options())
    page = browser.new_page(viewport={'width':1706,'height':802})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('https://soundcloud.com/**',lambda route:route.fulfill(body=html,content_type='text/html'))
    page.add_init_script("if(window===window.top){localStorage.setItem('soundcloud.tempo.uiRevamp','true');localStorage.setItem('soundcloud.tempo.appearance','charcoal');\n" + userscript_source() + "\n}")
    page.goto('https://soundcloud.com/discover')
    box = lambda sel:page.locator(sel).first.bounding_box()
    button = page.locator('.tempo-site-links')
    expect(button).to_be_visible()
    assert button.evaluate("el=>el.parentElement.matches('.header__right') && el.nextElementSibling.matches('.header__forArtistsButton')")
    assert button.evaluate("""el => {
        const rule = getComputedStyle(el, '::after');
        const y = el.getBoundingClientRect().bottom - parseFloat(rule.bottom);
        return getComputedStyle(el.parentElement).borderTopWidth === '0px' &&
            rule.height === '1px' && y > el.getBoundingClientRect().bottom &&
            y < el.nextElementSibling.getBoundingClientRect().top;
    }""")
    for selector in ['.userBadgeListItem','.playableTile']:
        tile = page.locator(selector).first
        tile.hover()
        assert tile.evaluate("e=>getComputedStyle(e).backdropFilter.includes('blur') && getComputedStyle(e).backgroundImage.includes('gradient')")
    for width in [1706,1124,800,600]:
        page.set_viewport_size({'width':width,'height':802})
        artist, cover, portrait = map(box,['.userBadgeListItem__artwork','.playableTile__artwork','.userBadgeListItem__image'])
        assert abs(artist['width']-cover['width']) <= 1 and abs(artist['y']-cover['y']) <= 1, (width,artist,cover)
        assert abs(portrait['height']-portrait['width'])<=1 and portrait['width'] <= cover['width']
        follow = box('.sc-button-follow')
        assert follow['x'] + follow['width'] < cover['x'], (width,follow,cover)
    page.set_viewport_size({'width':1440,'height':850})
    expect(page.locator('.l-footer')).to_be_hidden()
    button.click()
    expect(page.locator('.localeSelector')).to_be_visible()
    assert box('.cookie-manager')['y'] > box('.l-footer a')['y']
    page.screenshot(path=str(ROOT / 'test-results/account-tiles.png'))
    page.locator('.cookie-manager').click()
    expect(page.locator('.cookie-manager')).to_have_text('Opened')
    expect(page.locator('.l-footer')).to_be_hidden()
    page.evaluate("s=>document.body.insertAdjacentHTML('beforeend',s)",menu)
    expect(page.locator('.headerMenu__link')).to_have_count(10)
    assert box('.dropdownMenu')['width']>240
    page.screenshot(path=str(ROOT / 'test-results/account-menu.png'))
    page.evaluate("""s=>{document.querySelector('.dropdownMenu').remove();document.querySelector('main').innerHTML=s}""",playlist)
    expect(button).to_have_count(0)
    expect(page.locator('.tempo-playlist-tools')).to_be_visible()
    for width in [1706,1124,760]:
        page.set_viewport_size({'width':width,'height':850})
        privacy = box('.sc-label-private')
        title = box('.fullHero__titleTextText')
        assert privacy['y'] + privacy['height'] + 3 <= title['y'], (privacy, title)
        assert abs(privacy['x'] - title['x']) < 1 and box('.sc-label-private svg')['width'] >= 12
        expect(page.locator('.sc-label-private')).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
        for mode in ['default','compact','grid']:
            page.locator(f'[data-view="{mode}"]').click()
            page.wait_for_timeout(200)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,mode)
            row=box('.trackItem')
            if width>1100:
                hero=box('.systemPlaylistHero')
                assert hero['x']+hero['width']<=row['x'], (hero, row)
                assert abs(box('.l-hero-content')['width']-box('.systemPlaylistDetails')['width'])<2
            thumb=box('.trackItem__image')
            title=box('.trackItem__trackTitle')
            assert abs(thumb['height']-thumb['width'])<=1,(width,mode,thumb)
            if mode=='grid':
                assert title['y']>=thumb['y']+thumb['height']-1
            else:
                assert title['x']>=thumb['x']+thumb['width']-1
            if width==1706:
                page.screenshot(path=str(ROOT/f'test-results/personal-{mode}.png'))
    search=page.locator('.tempo-playlist-tools input')
    search.fill('track 4')
    expect(page.locator('.trackItem:visible')).to_have_count(1)
    search.fill('')
    expect(page.locator('.trackItem:visible')).to_have_count(8)
    check_inbox(page)
    page.set_viewport_size({'width':1540,'height':920})
    url = 'https://soundcloud.com/n/test-artist/first-track'
    song = """<!doctype html><style>
      .MuiStack-root{display:flex;flex-direction:column}
      .row{flex-direction:row}.cover{width:240px;background:#a44}
      aside{width:336px;font:14px Arial,sans-serif}
      aside .MuiBox-root{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      aside .MuiBox-root .MuiStack-root{padding:16px;border-radius:8px;background:#101010;align-items:center}
      aside .MuiLink-root:hover .MuiStack-root{background:#242424}
      aside .MuiTypography-micro{text-transform:uppercase}
      </style><main><div class="MuiStack-root">
      <section aria-label="Track header"><div class="MuiStack-root"><div class="MuiStack-root row">
        <div class="MuiStack-root"><h1>Afterglow</h1><div class="MuiBox-root"><canvas></canvas></div></div>
        <div class="MuiBox-root cover"></div>
      </div></div></section>
      <div class="MuiStack-root row">
        <div class="MuiStack-root"><div class="MuiStack-root" id="details"><h2>Details</h2>Midnight</div></div>
        <div><aside aria-label="Track sidebar"><div class="MuiStack-root"><div class="MuiStack-root">
          <div class="MuiBox-root">
            <div class="MuiStack-root"><span class="MuiTypography-h2">63.3K</span><span class="MuiTypography-micro">Plays</span></div>
            <a class="MuiLink-root" href="/test-artist/first-track/likes" aria-label="See all likes">
              <div class="MuiStack-root"><span class="MuiTypography-h2">1,094</span><span class="MuiTypography-micro">Likes</span></div>
            </a>
            <a class="MuiLink-root" href="/test-artist/first-track/reposts" aria-label="See all reposts">
              <div class="MuiStack-root"><span class="MuiTypography-h2">17</span><span class="MuiTypography-micro">Reposts</span></div>
            </a>
          </div>
        </div></div></aside></div>
      </div></div></main>
      <style>
        .MuiTooltip-tooltip{background:black;border-radius:2px;color:white}
        .MuiTooltip-arrow{color:black}
        .MuiTooltip-arrow:before{content:'';background:currentColor}
        .MuiButton-root{width:100%}
      </style>
      <div class="MuiTooltip-popper" data-popper-placement="top">
        <div id="person" class="MuiTooltip-tooltip">
          <div class="MuiStack-root" style="min-width:350px;padding:16px 8px">
            <div class="MuiStack-root row">
              <a href="/example" style="display:contents"><div style="width:64px;height:64px;background:#888"></div></a>
              <div class="MuiStack-root">
                <div class="MuiStack-root row"><div class="MuiBox-root"><span class="MuiTypography-h3">Luna</span></div></div>
                <span class="MuiTypography-caption">33 Followers &middot; 16 tracks</span>
              </div>
            </div>
            <div class="MuiStack-root row">
              <button class="MuiButton-root MuiButton-contained">Follow</button>
              <button class="MuiButton-root MuiButton-outlined" onclick="this.dataset.clicked='yes'">Message</button>
            </div>
          </div><span class="MuiTooltip-arrow"></span>
        </div>
      </div>
      <div class="MuiTooltip-tooltip" id="plain">Play</div>"""
    page.route(url,lambda r:r.fulfill(body=song,content_type='text/html'))
    page.evaluate("""url=>{history.pushState(null,'','/test-artist/first-track');
      document.querySelector('main').innerHTML='<iframe name="song" class="webiIframe" width="1160" height="650" src="'+url+'"></iframe>';
      window.dispatchEvent(new PopStateEvent('popstate'))}""",url)
    frame=page.frame_locator('iframe[name=song]')
    expect(frame.locator('html')).to_have_attribute('data-tempo-embedded','true')
    assert frame.locator('.cover').bounding_box()['x'] < frame.locator('h1').bounding_box()['x']
    assert frame.locator('#details').evaluate("e => getComputedStyle(e).borderRadius==='18px'")
    stats = frame.locator('aside[aria-label="Track sidebar"] .MuiBox-root')
    expect(stats).to_have_css('gap', '0px')
    assert stats.evaluate("""el => {
        const cells = [...el.children].map(c => c.getBoundingClientRect());
        return getComputedStyle(el).backgroundImage.includes('gradient') &&
            cells.length === 3 && cells.every(c => c.y === cells[0].y && Math.abs(c.width - cells[0].width) < 1);
    }""")
    transparent = 'rgba(0, 0, 0, 0)'
    for metric in stats.locator('.MuiStack-root').all():
        expect(metric).to_have_css('background-color', transparent)
        expect(metric).to_have_css('box-shadow', 'none')
        expect(metric.locator('.MuiTypography-micro')).to_have_css('text-transform', 'none')
    likes = stats.get_by_role('link', name='See all likes')
    expect(likes).to_have_css('background-color', transparent)
    likes.hover()
    expect(likes).not_to_have_css('background-color', transparent)
    expect(likes.locator('.MuiStack-root')).to_have_css('background-color', transparent)
    expect(stats.get_by_role('link', name='See all reposts')).to_have_css('background-color', transparent)
    stats.screenshot(path=str(ROOT / 'test-results/stats34.png'))
    card = frame.locator('#person')
    expect(card).to_have_css('border-radius','16px')
    expect(frame.locator('#plain')).to_have_css('border-radius','2px')
    assert card.evaluate('e => getComputedStyle(e).backdropFilter.includes("blur")')
    assert card.locator('.MuiTooltip-arrow').evaluate('e => getComputedStyle(e,"::before").backgroundColor !== "rgb(0, 0, 0)"')
    follow, message = card.locator('button').all()
    a,b = follow.bounding_box(),message.bounding_box()
    assert a['width'] == b['width'] and a['height'] == b['height'] and a['x']+a['width'] < b['x']
    message.click()
    expect(message).to_have_attribute('data-clicked','yes')
    frame.locator('html').evaluate('e=>e.setAttribute("data-tempo-glass-off","")')
    expect(card).to_have_css('backdrop-filter','none')
    page.locator('iframe[name=song]').evaluate("e=>e.width=300")
    assert card.evaluate('e=>e.offsetWidth <= innerWidth && e.scrollWidth <= e.clientWidth')
    card.locator('button').first.evaluate('e=>e.parentElement.remove()')
    expect(card).to_have_css('border-radius','16px')
    page.locator('iframe[name=song]').evaluate("e=>e.width=720")
    expect(frame.locator('main > div > .row')).to_have_css('flex-direction','column')
    page.evaluate("s=>document.querySelector('main').innerHTML=s",footer)
    expect(button).to_be_visible()
    page.evaluate("""()=>{localStorage.setItem('soundcloud.tempo.uiRevamp','false');
        window.dispatchEvent(new StorageEvent('storage',{storageArea:localStorage,key:'soundcloud.tempo.uiRevamp',newValue:'false'}))}""")
    expect(button).to_have_count(0)
    expect(page.locator('.l-footer')).to_be_visible()
    assert not errors, errors
    browser.close()
print('Account menu, site links, mixed tiles and personalized playlists passed')
