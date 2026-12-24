"""Copy / paste / My widgets, layers, spotlight, no Present button."""
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); R=[]
def check(n, ok, info=''): R.append(ok); print(('PASS ' if ok else 'FAIL ')+n+('' if ok else '  '+str(info)))
async def gear(pg, w): await w.locator('.gear').evaluate('e=>e.click()'); await pg.wait_for_timeout(100)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':900}); e=[]
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    pg.on('pageerror',lambda x:e.append(str(x)))
    await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
    await pg.locator('.scr[data-screen="0"]').click(); await pg.wait_for_timeout(300)
    check('no Present button, Full screen stays', await pg.locator('#presentBtn').is_hidden() and await pg.locator('#fullBtn').is_visible())
    n0=await pg.locator('#board .w').count()
    clock=pg.locator('#board .w', has=pg.locator('.clk .t')).first
    # make the clock look special, then copy it
    await gear(pg, clock); await pg.locator('#pop .theme-grid button').nth(3).click()
    check('settings has Copy buttons', await pg.locator('#pop button', has_text='Make a copy here').count()==1 and await pg.locator('#pop button', has_text='📋 Copy').count()==1)
    await pg.locator('#pop button', has_text='Make a copy here').click(); await pg.wait_for_timeout(150)
    check('copy here: one more clock, same theme', await pg.locator('#board .w').count()==n0+1 and await pg.evaluate('page().widgets.filter(w=>w.type=="clock").every(w=>w.d.theme===3)'))
    await gear(pg, clock); await pg.locator('#pop button', has_text='📋 Copy').click()
    await pg.click('#pageAdd'); await pg.wait_for_timeout(200)
    await pg.keyboard.press('Control+v'); await pg.wait_for_timeout(200)
    check('Ctrl+V pastes it on another screen', await pg.locator('#board .w').count()==1 and await pg.evaluate('page().widgets[0].type=="clock" && page().widgets[0].d.theme===3'))
    await pg.click('#menuBtn'); await pg.locator('#pop button', has_text='Paste').click(); await pg.wait_for_timeout(150)
    check('⋮ → Paste works too (lands offset)', await pg.locator('#board .w').count()==2 and await pg.evaluate('page().widgets[0].x!==page().widgets[1].x'))
    ids=await pg.evaluate('page().widgets.map(w=>w.id)'); check('pasted copies have their own ids', len(set(ids))==2)
    # ⭐ My widgets: save from one deck, add in another
    c2=pg.locator('#board .w').first; await gear(pg, c2)
    await pg.locator('#pop button', has_text='Save to My widgets').click(); await pg.fill('#pop input', 'Pink clock'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
    await pg.click('#homeBtn'); await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(200)
    await pg.click('#dock [data-tool="mine"]'); await pg.locator('#pop .nav-btn', has_text='Pink clock').click(); await pg.wait_for_timeout(150)
    check('⭐ Saved adds it in another deck', await pg.evaluate('page().widgets.length==1 && page().widgets[0].type=="clock" && page().widgets[0].d.theme===3'))
    await pg.wait_for_timeout(1400)
    check('My widgets saved in the Sheet', 'Pink clock' in await pg.evaluate('__db.items.settings'))
    # layers
    await pg.click('#dock [data-add="text"]'); await pg.keyboard.press('Escape'); await pg.click('#dock [data-add="timer"]'); await pg.keyboard.press('Escape')
    await pg.evaluate("page().widgets.forEach(w=>{w.x=.3;w.y=.3;w.w=.3;w.h=.3}); renderBoard()"); await pg.wait_for_timeout(200)
    order=lambda: pg.evaluate("page().widgets.slice().sort((a,b)=>a.z-b.z).map(w=>w.type).join(',')")
    check('stacked: clock, text, timer (timer on top)', await order()=='clock,text,timer', await order())
    top=pg.locator('#board .w', has=pg.locator('.tm')); await top.click(position={'x':10,'y':10}); await pg.wait_for_timeout(100)
    await gear(pg, top); await pg.locator('#pop button', has_text='⬇ Back').click()
    check('⬇ Back: timer goes behind the text', await order()=='clock,timer,text', await order())
    await pg.locator('#pop button', has_text='⏬ To back').click()
    check('⏬ To back', await order()=='timer,clock,text', await order())
    await pg.locator('#pop button', has_text='⏬ To back').click()
    check('already at the back: message', 'already at the back' in await pg.inner_text('#toast'))
    await pg.keyboard.press('Escape')
    # clicking the visible top widget doesn't reorder anymore
    await pg.mouse.click(600, 400); await pg.wait_for_timeout(100)
    check('clicking a widget no longer jumps it to the front', await order()=='timer,clock,text', await order())
    await pg.locator('#board .w', has=pg.locator('.txt')).locator('.gear').evaluate('e=>e.click()')
    await pg.locator('#pop button', has_text='⬆ Forward').click(); check('already in front: message', 'already in front' in await pg.inner_text('#toast'))
    await pg.keyboard.press('Escape')
    zs=await pg.evaluate("[...document.querySelectorAll('#board .w')].map(n=>getComputedStyle(n).zIndex)")
    check('screen shows the new order', sorted(zs)==['1','2','3'], zs)
    # spotlight
    await pg.click('#bottombar [data-tool="spot"]'); await pg.wait_for_timeout(150)
    check('🔦 spotlight on', await pg.locator('#spotHole').is_visible())
    hb=await pg.locator('#spotHole').bounding_box()
    await pg.mouse.move(hb['x']+hb['width']/2, hb['y']+hb['height']/2); await pg.mouse.down(); await pg.mouse.move(hb['x']+hb['width']/2-300, hb['y']+hb['height']/2-100, steps=6); await pg.mouse.up()
    hb2=await pg.locator('#spotHole').bounding_box(); check('drag moves the spotlight', abs(hb2['x']-hb['x']+300)<3 and abs(hb2['y']-hb['y']+100)<3, (hb,hb2))
    sz=await pg.locator('#spotSize').bounding_box()
    await pg.mouse.move(sz['x']+10, sz['y']+10); await pg.mouse.down(); await pg.mouse.move(sz['x']+110, sz['y']+110, steps=6); await pg.mouse.up()
    hb3=await pg.locator('#spotHole').bounding_box(); check('mint dot resizes it', hb3['width']>hb2['width']+100, (hb2['width'],hb3['width']))
    await pg.click('#spotShape'); check('square shape', 'square' in await pg.locator('#spotHole').get_attribute('class'))
    # dark around, bright inside
    shot=await pg.screenshot(path=H+'/spot.png')
    from PIL import Image; import io
    im=Image.open(io.BytesIO(shot)).convert('L'); cx=int(hb3['x']+hb3['width']/2); cy=int(hb3['y']+hb3['height']/2)
    check('outside is dark', im.getpixel((10, 880)) < 15 and im.getpixel((1350, 880)) < 15, (im.getpixel((10,880)),))
    await pg.keyboard.press('Escape'); check('Esc closes the spotlight', await pg.locator('#spotHole').is_hidden())
    await pg.keyboard.press('s'); check('S opens it again (same place)', await pg.locator('#spotHole').is_visible() and abs((await pg.locator('#spotHole').bounding_box())['x']-hb3['x'])<3)
    await pg.keyboard.press('s'); check('S closes it', await pg.locator('#spotHole').is_hidden())
    await pg.click('#dock [data-add="timer"]'); await pg.wait_for_timeout(150); await pg.mouse.move(5, 300); await pg.evaluate('select(null)'); await pg.wait_for_timeout(250)
    tw=pg.locator('#board .w', has=pg.locator('.tm')).last
    check('no 5/10/15/20 buttons on the timer (removed Dec 24)', await tw.locator('.tm-pre, [data-min]').count()==0)
    big=await tw.locator('.d').first.evaluate('e=>e.getBoundingClientRect().height/e.closest(".w").getBoundingClientRect().height')
    check('timer digits fill much of the box (≥ 35% of its height)', big>=0.35, big)
    check('no errors', not e, e)
    await b.close()
  print(f'{sum(R)}/{len(R)} passed')
asyncio.run(main())
