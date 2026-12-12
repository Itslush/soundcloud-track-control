import json
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
script = r'''
import { buildRevampNicheAndMotionCss } from './src/appearance/soundcloud-revamp-niche.js';
import { buildRevampExtrasCss } from './src/appearance/soundcloud-revamp-extras.js';
console.log(JSON.stringify(buildRevampNicheAndMotionCss('html', 'html.light', 'html') + buildRevampExtrasCss('html', 'html.light', 'html')));
'''
css = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script], cwd=ROOT, encoding='utf-8'))

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True)
    for width, height in [(1124, 626), (1124, 760), (800, 700), (949, 700), (950, 700), (600, 760), (320, 700), (1440, 900)]:
        for nested in (False, True, 'separate', 'edge'):
            page = browser.new_page(viewport={'width': width, 'height': height})
            panes = '''<div class="l-messages-left"><div class="inbox"><div class="send-message-button-container"><h2>Messages</h2><button>New</button></div><div class="inbox__listWrapper">''' + ''.join('<div class="inboxItem"><button class="conversationBadge">Conversation</button></div>' for _ in range(24)) + '''</div></div></div><div class="l-messages-top"></div><main class="l-messages-main"><div class="conversation"><div class="conversation__stickyHeader"><div class="conversation__actions">Conversation</div></div><div class="conversation__messages"><div class="conversationMessage" style="height: 450px">Message</div></div><form class="conversation__form"><div class="composeMessage"><label>Write your message<textarea></textarea></label><div class="composeMessage__toolbar"><button type="button" class="composeMessage__addSoundButton">Add track or playlist</button><button type="button" class="composeMessage__sendButton">Send</button></div></div></form></div></main>'''
            contents = f'<div class="l-messages">{panes}</div>' if nested is True else panes
            if nested == 'separate':
                contents = panes.replace('<div class="l-messages-left">', '<div class="left-wrapper"><div class="l-messages-left">', 1).replace('<div class="l-messages-top">', '</div><div class="l-messages-top">', 1).replace('<main class="l-messages-main">', '<div class="main-wrapper"><main class="l-messages-main">', 1) + '</div>'
            if nested == 'edge':
                contents = '<div class="l-product-banners"></div><div><div>' + panes.replace('</h2><button>New</button></div>', '</h2><button>New</button>').replace('</div></div></div><div class="l-messages-top">','</div></div></div></div><div class="l-messages-top">') + '</div></div>'
            page.set_content(f'''<style>* {{ box-sizing: border-box }} html {{ --tempo-revamp-glass-bar:rgba(30,30,30,.6); --tempo-revamp-filter-bar:blur(12px); --tempo-r-lg:12px }} body {{ margin: 0 }} aside {{ position: fixed; width: 224px; height: 100vh }} .shell {{ margin-left: 224px; padding: 16px 16px 170px }} @media(max-width: 749px) {{ aside {{ display:none }} .shell {{ margin-left:0 }} }} .dock {{ position: fixed; bottom: 0; left: 224px; right: 0; height: 140px; background: #333 }} @media(max-width:749px) {{ .dock {{ left:0 }} }} .l-container {{ width:100% }} .conversation__messages {{ width: 864px }} .conversation__actions {{ position: fixed; width: 864px; height: 77px; padding-top: 29px }} .conversation__form {{ margin: 0 16px }} .conversation__form button {{ min-height: 36px }} {css}</style><aside>Navigation</aside><div class="shell"><div class="l-container">{contents}</div></div><div class="dock"></div>''')
            left = page.locator('.l-messages-left').bounding_box()
            main = page.locator('.l-messages-main').bounding_box()
            form = page.locator('.conversation__form').bounding_box()
            assert left and main and form
            if nested == 'edge':
                title = page.locator('h2').bounding_box()
                inbox = page.locator('.inbox__listWrapper').bounding_box()
                assert title['y'] + title['height'] <= inbox['y']+1
                assert left['x'] < 250 and main['width'] > width*.42
            assert left['x'] >= (224 if width > 749 else 0), (width, nested, left)
            assert main['x'] + main['width'] <= width + 1, (width, nested, main)
            assert page.locator('.conversation__messages').bounding_box()['width'] <= main['width'], (width, nested)
            assert page.locator('.conversation__actions').bounding_box()['width'] <= main['width'], (width, nested)
            assert page.locator('.conversation__stickyHeader').evaluate("el => getComputedStyle(el).position === 'sticky' && getComputedStyle(el).backdropFilter !== 'none'")
            assert page.locator('.conversation__actions').evaluate("el => getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)'")
            assert form['width'] >= 240, (width, nested, form)
            if width > 949:
                assert main['x'] >= left['x'] + left['width'], (width, nested, left, main)
            else:
                assert main['y'] >= left['y'] + left['height'], (width, nested, left, main)
            assert page.locator('.inbox__listWrapper').evaluate('(el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY === "auto"'), (width, nested, page.locator('.inbox__listWrapper').evaluate('(el) => [el.scrollHeight, el.clientHeight, getComputedStyle(el).overflowY]'))
            for selector in ('textarea', '.composeMessage__sendButton', '.composeMessage button'):
                element = page.locator(selector).first
                element.scroll_into_view_if_needed()
                page.evaluate('window.scrollBy(0, 170)')
                element.focus()
                assert element.evaluate('(el) => document.activeElement === el')
                box = element.bounding_box()
                assert box['x'] >= 0 and box['x'] + box['width'] <= width + 1, (width, nested, selector, box)
                assert box['y'] + box['height'] <= height - 140 + 1, (width, nested, selector, box)
            page.locator('textarea').focus()
            page.keyboard.press('Tab')
            assert page.locator('.composeMessage__addSoundButton').evaluate('(el) => document.activeElement === el')
            page.keyboard.press('Tab')
            assert page.locator('.composeMessage__sendButton').evaluate('(el) => document.activeElement === el')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.close()
    browser.close()
print('Messages layout: 32 viewport/ancestry cases passed')
