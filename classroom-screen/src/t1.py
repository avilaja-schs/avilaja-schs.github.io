"""Playwright tests for the Classroom Screen (mock backend)."""
import asyncio, json, os, sys, base64
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
QR = open(os.path.join(HERE, '..', 'node_modules', 'qrcode-generator', 'qrcode.js')).read()
URL = 'file://' + os.path.join(HERE, 'Screen.h.html')
results = []
def check(name, ok, info=''):
    results.append((name, bool(ok), info))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)))

async def setup(ctx):
    async def route(r):
        u = r.request.url
        if 'qrcode' in u: await r.fulfill(body=QR, content_type='application/javascript')
        elif 'fonts.g' in u: await r.fulfill(body='', content_type='text/css')
        else: await r.continue_()
    await ctx.route('**/*', route)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1366, 'height': 768})
        await setup(ctx)
        page = await ctx.new_page()
        errors = []
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto(URL)
        await page.wait_for_selector('.scr')
        await page.wait_for_timeout(300)
        check('opens on Home', await page.evaluate('document.body.classList.contains("on-home")'))
        check('3 starting folders', await page.locator('.fold-row').count() == 3)
        check('version match', 'match ✓' in await page.inner_text('#versionInfo'))
        check('4 built-in templates + start from scratch', await page.locator('.tpl-card').count() == 5)
        check('one starting deck with 2 screens', await page.locator('.deck').count() == 1 and await page.locator('.deck .scr:not(.add)').count() == 2)
        await page.locator('.scr[data-screen="0"]').click(); await page.wait_for_timeout(300)
        check('thumbnail opens that screen', await page.inner_text('#pageNum') == '1 / 2' and not await page.evaluate('document.body.classList.contains("on-home")'))
        check('starter screen has 4 widgets', await page.locator('#board .w').count() == 4)

        # --- add every widget type
        for t in ['text', 'pic', 'timer', 'stopwatch', 'clock', 'date', 'symbol', 'qr', 'poll', 'groups']:
            if t == 'pic':
                async with page.expect_file_chooser() as fc:
                    await page.click(f'#dock [data-add="{t}"]')
                chooser = await fc.value
                # a small real PNG
                await chooser.set_files(os.path.join(HERE, 'sample.png'))
            else:
                await page.click(f'#dock [data-add="{t}"]')
            await page.keyboard.press('Escape')
            await page.wait_for_timeout(120)
        await page.wait_for_timeout(800)
        check('14 widgets after adding all types', await page.locator('#board .w').count() == 14, await page.locator('#board .w').count())
        check('picture loaded', await page.locator('.pic img').count() == 1)
        check('no console errors after adding', not errors, errors)

        # --- saved to the "Sheet"
        await page.wait_for_timeout(1500)
        db = await page.evaluate('JSON.parse(__db.items["deck:" + state.deckId])')
        types = sorted(w['type'] for w in db['pages'][0]['widgets'])
        check('deck saved with all types', len(types) == 14, types)
        check('save state says saved', 'saved' in (await page.inner_text('#saveState')).lower())

        # lay the widgets out in a grid (like a teacher would arrange them)
        await page.evaluate("page().widgets.forEach((w,i)=>{w.x=(i%5)*.2;w.y=Math.floor(i/5)*.33+.01;w.w=.18;w.h=.28;}); renderBoard()")
        await page.wait_for_timeout(300)
        # --- drag + resize the first clock
        clock = page.locator('#board .w').nth(0)
        box0 = await clock.bounding_box()
        await clock.hover()
        g = clock.locator('.grip')
        gb = await g.bounding_box()
        await page.mouse.move(gb['x'] + 10, gb['y'] + 10); await page.mouse.down()
        await page.mouse.move(gb['x'] + 160, gb['y'] + 90, steps=6); await page.mouse.up()
        box1 = await clock.bounding_box()
        check('drag moves widget', abs(box1['x'] - box0['x'] - 150) < 3 and abs(box1['y'] - box0['y'] - 80) < 3, (box0, box1))
        h = clock.locator('.w-resize'); hb = await h.bounding_box()
        await page.mouse.move(hb['x'] + 5, hb['y'] + 5); await page.mouse.down()
        await page.mouse.move(hb['x'] + 105, hb['y'] + 55, steps=5); await page.mouse.up()
        box2 = await clock.bounding_box()
        check('resize grows widget', box2['width'] > box1['width'] + 90 and box2['height'] > box1['height'] + 45, (box1, box2))
        # keyboard nudge
        await page.keyboard.press('ArrowRight')
        box3 = await clock.bounding_box()
        check('arrow key nudges selected widget', box3['x'] > box2['x'] + 5)

        # --- text typing
        txt = page.locator('#board .w .txt').nth(1)   # the one added from the dock
        await txt.evaluate('e=>e.focus()'); await page.keyboard.type('Lead enter data --> yellkey.com/love')
        await page.keyboard.press('Control+a')
        w = page.locator('#board .w').filter(has=page.locator('.txt')).nth(1)
        await w.locator('.gear').evaluate('e=>e.click()')
        await page.locator('#pop .sw').nth(0).click()       # highlight yellow
        await page.wait_for_timeout(1500)
        html = await page.evaluate('JSON.parse(__db.items["deck:" + state.deckId]).pages[0].widgets.find(w=>w.type=="text" && w.d.html.includes("yellkey")).d.html')
        check('text saved with highlight', 'yellkey.com/love' in html and 'background-color' in html, html)
        await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
        # bigger text
        await w.locator('.gear').evaluate('e=>e.click()')
        fs0 = await txt.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
        await page.click('#pop button[aria-label="Bigger text"]')
        fs1 = await txt.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
        check('A+ makes text bigger', fs1 > fs0, (fs0, fs1))
        # box color change then A+ still works (remount)
        await page.locator('#pop .row').nth(4).locator('.sw').nth(3).click()   # cream box
        await page.click('#pop button[aria-label="Bigger text"]')
        txt2 = page.locator('#board .w .txt').nth(1)
        fs2 = await txt2.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
        col = await txt2.evaluate('e=>getComputedStyle(e).color')
        check('after box color change, A+ still works + dark text on cream', fs2 > fs1 and col == 'rgb(30, 27, 58)', (fs1, fs2, col))
        await page.keyboard.press('Escape')

        # --- timer
        await page.evaluate("(()=>{const w=page().widgets.find(w=>w.type=='timer');Object.assign(w,{x:.6,y:.62,w:.34,h:.34,z:120});renderBoard()})()"); await page.wait_for_timeout(300)
        tw = page.locator('#board .w', has=page.locator('.tm-clock .colon')).filter(has_not=page.locator('.tenth')).first
        check('presets are 5, 10, 15, 20 only', await tw.locator('[data-min]').all_inner_texts() == ['5', '10', '15', '20'], await tw.locator('[data-min]').all_inner_texts())
        await tw.locator('[data-min="5"]').click()
        digits = lambda: tw.locator('.d').all_inner_texts()
        check('timer preset 5 min', ''.join(await digits()) == '0500', await digits())
        await tw.locator('.go').click(); await page.wait_for_timeout(1300)
        d = ''.join(await digits())
        check('timer counts down', d in ('0459', '0458'), d)
        check('running = mint class', 'running' in await tw.locator('.tm').get_attribute('class'))
        # go to a new page and back: still running
        await page.click('#pageAdd'); await page.wait_for_timeout(1200); await page.click('#pagePrev'); await page.wait_for_timeout(300)
        tw = page.locator('#board .w', has=page.locator('.tm-clock .colon')).filter(has_not=page.locator('.tenth')).first
        d2 = ''.join(await tw.locator('.d').all_inner_texts())
        check('timer keeps running across pages', d2 in ('0458', '0457', '0456') and 'running' in await tw.locator('.tm').get_attribute('class'), d2)
        # done: pause, set to 1 second
        await tw.locator('.go').click()
        await tw.locator('[data-min="5"]').click()
        await tw.locator('[data-step="-600"]').click()
        d3 = ''.join(await tw.locator('.d').all_inner_texts())
        check('minimum is 1 second', d3 == '0001', d3)
        await tw.locator('.go').click(); await page.wait_for_timeout(1600)
        check("time's up (orange + message)", 'done' in await tw.locator('.tm').get_attribute('class') and "Time's up" in await tw.locator('.tm-msg').inner_text())
        await tw.locator('.reset').click()

        # --- stopwatch
        sw = page.locator('#board .w', has=page.locator('.tenth')).first
        await sw.locator('.go').click(); await page.wait_for_timeout(1150); await sw.locator('.go').click()
        d = ''.join(await sw.locator('.d').all_inner_texts())
        check('stopwatch counts up', d == '0001', d)

        # --- clock / date text
        ct = await page.locator('.clk .t').first.inner_text()
        check('clock shows time', ':' in ct and ('AM' in ct or 'PM' in ct), ct)
        check('date shows weekday', await page.locator('.clk .wd').first.inner_text() != '')

        # --- QR (settings opened on add; fill now)
        qw = page.locator('#board .w', has=page.locator('.empty-w'))
        await qw.locator('.empty-w').click()
        await page.fill('#qrUrl', 'yellkey.com/love'); await page.fill('#qrLabel', 'Lab data'); await page.keyboard.press('Enter')
        check('QR svg drawn', await page.locator('.qr .code svg').count() == 1)
        check('QR adds https://', await page.evaluate('JSON.parse(JSON.stringify(document.querySelector(".qr").closest(".w")._w.d.url))') == 'https://yellkey.com/love')

        # --- symbol + custom
        sym = page.locator('.sym').first
        await sym.click()
        await page.locator('#pop .opt', has_text='Partner work').click()
        check('symbol changed to partner', 'Partner work' in await page.locator('.sym').first.inner_text())
        await page.locator('.sym').first.click()
        await page.fill('#pop input[aria-label="Words"]', 'Goggles on'); await page.fill('#pop input[aria-label="Icon (an emoji)"]', '🥽')
        await page.click('#pop button:has-text("Add symbol")')
        check('custom symbol shown', 'Goggles on' in await page.locator('.sym').first.inner_text())
        await page.wait_for_timeout(1500)
        st = await page.evaluate('JSON.parse(__db.items.settings)')
        check('custom symbol saved in settings', any(s['label'] == 'Goggles on' for s in st['symbols']), st)

        # --- poll tap + live
        pw = page.locator('#board .w', has=page.locator('.poll'))
        await pw.locator('[data-plus="0"]').click(); await pw.locator('[data-plus="0"]').click(); await pw.locator('[data-plus="1"]').click()
        ns = await pw.locator('.poll-row .n').all_inner_texts()
        check('poll tap counts (no double clicks)', ns[:2] == ['2', '1'], ns)
        await pw.hover(); await pw.locator('.gear').click()
        await page.fill('#pollQ', 'Which organism is a producer?')
        await page.fill('#pollO', 'Kelp\nSea otter\nUrchin')
        await page.click('#pop button:has-text("Save")')
        await pw.locator('[data-plus="2"]').click()
        ns = await pw.locator('.poll-row .n').all_inner_texts()
        check('poll edit + count after remount counts once', ns == ['0', '0', '1'], ns)
        await pw.locator('[data-live]').click(); await page.wait_for_timeout(200)
        open_ = await page.evaluate('__db.poll && __db.poll.open')
        check('student voting opens poll on server', open_)
        await page.evaluate('(()=>{const id=__db.poll.id; __db.votes.push({id,dev:"a",c:0},{id,dev:"b",c:0},{id,dev:"c",c:2});})()')
        await page.wait_for_timeout(3400)
        ns = await pw.locator('.poll-row .n').all_inner_texts()
        check('live votes show', ns == ['2', '0', '1'], ns)
        await pw.locator('[data-live]').click(); await page.wait_for_timeout(200)
        check('stop voting closes poll', not await page.evaluate('__db.poll.open'))

        # --- groups widget: 11 groups, boxes and map
        await page.evaluate("(()=>{const w=page().widgets.find(w=>w.type=='groups');Object.assign(w,{x:.4,y:.3,w:.56,h:.6,z:99});renderBoard()})()"); await page.wait_for_timeout(300)
        gw = page.locator('#board .w', has=page.locator('.grp'))
        check('groups boxes = 11', await gw.locator('.gbox:not(.empty)').count() == 11)
        over = await gw.evaluate('n=>[...n.querySelectorAll(".gbox .nm")].filter(e=>e.scrollWidth>e.closest(".gbox").clientWidth).length')
        check('group names fit their boxes', over == 0, over)
        check('roles shown', 'PROTOCOL' in (await gw.locator('.grp-area').inner_text()).upper())
        await gw.locator('[data-view="map"]').click()
        gw = page.locator('#board .w', has=page.locator('.grp'))
        check('map: 9 bench stations', await gw.locator('.bench .gbox').count() == 9)
        check('map: groups 10-11 at teacher bench', await gw.locator('.teacher .gbox').count() == 2)
        first_bench = await gw.locator('.bench').nth(0).locator('.gl').all_inner_texts()
        check('map: last bench is 9,8,7', first_bench == ['Group 9', 'Group 8', 'Group 7'], first_bench)
        # new groups from Class Picker → ⟳
        await page.evaluate('__db.groups["Period 1"].groups=[{label:"Group 1",names:["Zed"]}]')
        await gw.locator('[data-refresh]').click(); await page.wait_for_timeout(300)
        check('⟳ loads newest groups', await page.locator('.grp .gbox:not(.empty)').count() == 1)

        # --- pen
        await page.keyboard.press('Escape'); await page.click('#board', position={'x': 5, 'y': 5})
        await page.keyboard.press('p')
        check('pen on', await page.evaluate('document.body.classList.contains("pen-on")'))
        await page.mouse.move(600, 300); await page.mouse.down(); await page.mouse.move(700, 350, steps=5); await page.mouse.up()
        px = await page.evaluate('(()=>{const c=document.getElementById("ink");const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()')
        check('pen draws', px > 100, px)
        await page.keyboard.press('Escape')
        check('Esc turns pen off', not await page.evaluate('document.body.classList.contains("pen-on")'))

        # --- background color
        await page.click('#dock [data-tool="bg"]'); await page.locator('#pop .sw').nth(2).click(); await page.keyboard.press('Escape')
        bg = await page.evaluate('getComputedStyle(document.getElementById("board")).backgroundColor')
        check('background color changes', bg == 'rgb(11, 57, 84)', bg)

        # --- remove + undo
        n0 = await page.locator('#board .w').count()
        dw = page.locator('#board .w').nth(1); await dw.locator('.del').evaluate('e=>e.click()')
        check('remove widget', await page.locator('#board .w').count() == n0 - 1)
        await page.click('#toast button')
        check('undo remove', await page.locator('#board .w').count() == n0)

        # --- screens in a deck
        await page.click('#pageAdd'); await page.wait_for_timeout(200)
        before = await page.inner_text('#pageNum')
        await page.click('#pageDel'); await page.click('#pageDel')
        check('delete screen (2 taps)', (await page.inner_text('#pageNum')) != before, (before, await page.inner_text('#pageNum')))
        await page.click('#pagePrev'); await page.wait_for_timeout(100)
        # name + save as template from the ⋮ menu
        await page.click('#menuBtn'); await page.locator('#pop button', has_text='Name this screen').click()
        await page.fill('#pop input', 'Timer, Text, Work'); await page.keyboard.press('Enter')
        await page.click('#menuBtn'); await page.locator('#pop button', has_text='Save this screen as a template').click()
        await page.fill('#pop input', 'My lab'); await page.keyboard.press('Enter'); await page.wait_for_timeout(300)
        check('saved my template', 'tpl:My lab' in await page.evaluate('Object.keys(__db.items)'))

        # --- Home button, folders, decks
        await page.click('#homeBtn'); await page.wait_for_timeout(200)
        check('🏠 goes Home', await page.evaluate('document.body.classList.contains("on-home")'))
        check('screen name shows under its preview', 'Timer, Text, Work' in await page.locator('.deck').first.inner_text())
        check('my template in Create something new', await page.locator('.tpl-card', has_text='My lab').count() == 1)
        await page.click('#folderAdd'); await page.fill('#pop input', 'AVID 1'); await page.keyboard.press('Enter'); await page.wait_for_timeout(200)
        check('new folder added + selected', await page.locator('.fold-row').count() == 4 and await page.inner_text('#decksTitle') == 'AVID 1')
        check('empty folder message', 'No decks here yet' in await page.inner_text('#deckList'))
        await page.locator('.tpl-card', has_text='Finals').click(); await page.wait_for_timeout(300)
        check('template makes a new deck (Finals: 3 widgets)', await page.locator('#board .w').count() == 3 and await page.inner_text('#pageNum') == '1 / 1' and await page.inner_text('#deckName') == 'Finals')
        check('one-screen deck: › is turned off', await page.locator('#pageNext').is_disabled())
        await page.click('#pageAdd'); await page.click('#pagePrev')
        await page.keyboard.press('ArrowRight'); check('→ key moves to next screen', await page.inner_text('#pageNum') == '2 / 2')
        await page.keyboard.press('h'); await page.wait_for_timeout(200)
        check('H goes Home; new deck is in AVID 1', await page.locator('.deck').count() == 1 and 'Finals' in await page.inner_text('#deckList'))
        await page.locator('.nav-btn[data-folder=""]').click()
        check('All screen decks shows both', await page.locator('.deck').count() == 2)
        # rename + move + copy + delete a deck
        await page.locator('.deck', has_text='Finals').locator('[data-deck-menu]').click()
        await page.fill('#pop input', 'Finals week'); await page.keyboard.press('Enter'); await page.wait_for_timeout(100)
        check('rename deck', await page.locator('.deck h3', has_text='Finals week').count() == 1)
        await page.locator('.deck', has_text='Finals week').locator('[data-deck-menu]').click()
        await page.locator('#pop button', has_text='Biology').click()
        check('move deck to Biology', 'Biology' in await page.locator('.deck', has_text='Finals week').inner_text())
        await page.locator('.deck', has_text='Finals week').locator('[data-deck-menu]').click()
        await page.locator('#pop button', has_text='Make a copy').click()
        check('copy deck', await page.locator('.deck').count() == 3)
        cp = page.locator('.deck', has_text='(copy)'); await cp.locator('[data-deck-menu]').click()
        dl = page.locator('#pop button', has_text='Delete deck'); await dl.click(); await page.locator('#pop button', has_text='Tap again').click(); await page.wait_for_timeout(200)
        check('delete deck (2 taps)', await page.locator('.deck').count() == 2)
        # delete a folder: decks stay
        await page.locator('.fold-row', has_text='Biology').locator('.more').click()
        await page.locator('#pop button', has_text='Delete this folder').click(); await page.locator('#pop button', has_text='Tap again').click(); await page.wait_for_timeout(100)
        check('delete folder, deck stays', await page.locator('.fold-row').count() == 3 and await page.locator('.deck').count() == 2)
        # template delete (2 taps)
        x = page.locator('.tpl-card', has_text='My lab').locator('.x'); await page.locator('.tpl-card', has_text='My lab').hover(); await x.click(); await x.click(); await page.wait_for_timeout(200)
        check('delete template (2 taps)', await page.locator('.tpl-card', has_text='My lab').count() == 0)

        # --- hide tools bar
        await page.locator('.deck', has_text='Marine Bio').locator('.scr[data-screen="0"]').click(); await page.wait_for_timeout(300)
        await page.keyboard.press('d')
        check('D hides tools bar', not await page.locator('#dock').is_visible())
        await page.keyboard.press('d')

        # --- reload: everything comes back from the Sheet
        await page.wait_for_timeout(1600)
        await page.reload(); await page.wait_for_selector('.scr'); await page.wait_for_timeout(600)
        check('after reload, folders + decks come back', await page.locator('.fold-row').count() == 3 and await page.locator('.deck').count() == 2)
        await page.locator('.deck', has_text='Marine Bio').locator('.scr[data-screen="0"]').click(); await page.wait_for_timeout(500)
        check('after reload, widgets come back', await page.locator('#board .w').count() >= 14, await page.locator('#board .w').count())
        check('after reload, picture comes back', await page.locator('.pic img').count() == 1)
        check('no console errors overall', not errors, errors)

        # --- screen sizes: screenshot + nothing outside the window
        for vw, vh in [(1280, 720), (1366, 768), (1920, 1080), (390, 844)]:
            await page.set_viewport_size({'width': vw, 'height': vh}); await page.wait_for_timeout(300)
            await page.screenshot(path=os.path.join(HERE, f'shot-{vw}.png'))
            dock = await page.locator('#dock').bounding_box()
            check(f'{vw}px: dock inside window', dock['x'] >= 0 and dock['x'] + dock['width'] <= vw + 1, dock)
        await b.close()
    bad = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(bad)}/{len(results)} passed')

asyncio.run(main())
