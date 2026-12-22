"""Dragging decks on the Home page."""
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); R=[]
def check(n, ok, info=''): R.append(ok); print(('PASS ' if ok else 'FAIL ')+n+('' if ok else '  '+str(info)))
async def names(pg): return await pg.locator('#deckList .deck h3').all_inner_texts()
async def drag(pg, src, dst_box, dy):
    g=await src.bounding_box()
    await pg.mouse.move(g['x']+g['width']/2, g['y']+g['height']/2); await pg.mouse.down()
    await pg.mouse.move(dst_box['x']+40, dst_box['y']+dy, steps=12); await pg.mouse.up(); await pg.wait_for_timeout(200)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':1500}); e=[]
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    pg.on('pageerror',lambda x:e.append(str(x)))
    await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
    # make two more decks: newest goes on top
    for n in ['Lab day', 'Warm-up']:
        await pg.locator('.tpl-card', has_text=n).click(); await pg.wait_for_timeout(200); await pg.click('#homeBtn'); await pg.wait_for_timeout(200)
    check('new decks go on top', await names(pg)==['Warm-up','Lab day','Marine Bio'], await names(pg))
    # drag Marine Bio (bottom) above Warm-up (top)
    top=await pg.locator('#deckList .deck').nth(0).bounding_box()
    await drag(pg, pg.locator('[data-deck-grip]').nth(2), top, 10)
    check('drag bottom deck to the top', await names(pg)==['Marine Bio','Warm-up','Lab day'], await names(pg))
    # drag Marine Bio below Lab day
    last=await pg.locator('#deckList .deck').nth(2).bounding_box()
    await drag(pg, pg.locator('[data-deck-grip]').nth(0), last, last['height']-10)
    check('drag top deck to the bottom', await names(pg)==['Warm-up','Lab day','Marine Bio'], await names(pg))
    # keyboard
    await pg.locator('[data-deck-grip]').nth(2).focus(); await pg.keyboard.press('ArrowUp')
    check('↑ key moves a deck up', await names(pg)==['Warm-up','Marine Bio','Lab day'], await names(pg))
    await pg.keyboard.press('ArrowDown')
    check('↓ key moves it back down (and keeps focus)', await names(pg)==['Warm-up','Lab day','Marine Bio'], await names(pg))
    # a click on ⠿ without moving does nothing
    await pg.locator('[data-deck-grip]').nth(0).click(); await pg.wait_for_timeout(100)
    check('just clicking ⠿ changes nothing', await names(pg)==['Warm-up','Lab day','Marine Bio'] and await pg.evaluate('document.body.classList.contains("on-home")'))
    # drop on a folder
    bio=await pg.locator('.nav-btn', has_text='Biology').bounding_box()
    await drag(pg, pg.locator('[data-deck-grip]').nth(0), bio, bio['height']/2)
    chip='Biology' in await pg.locator('.deck', has_text='Warm-up').inner_text()
    check('drop a deck on the Biology folder', chip, await pg.locator('.deck', has_text='Warm-up').inner_text())
    await pg.locator('.nav-btn', has_text='Biology').click()
    check('Biology folder now shows it', await names(pg)==['Warm-up'])
    await pg.locator('.nav-btn[data-folder=""]').click()
    # reload: order kept
    await pg.wait_for_timeout(1600); await pg.reload(); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(400)
    check('order kept after reload', await names(pg)==['Warm-up','Lab day','Marine Bio'], await names(pg))
    # short screen: hold near the top edge to scroll, then drop
    await pg.set_viewport_size({'width':1366,'height':700}); await pg.wait_for_timeout(200)
    main=pg.locator('.home-main'); await main.evaluate('m=>m.scrollTop=m.scrollHeight'); await pg.wait_for_timeout(100)
    g=await pg.locator('[data-deck-grip]').nth(2).bounding_box()
    await pg.mouse.move(g['x']+10,g['y']+10); await pg.mouse.down(); await pg.mouse.move(g['x']+40,40,steps=10)
    await pg.wait_for_timeout(1500)
    check('holding near the top scrolls the list up', await main.evaluate('m=>m.scrollTop')==0)
    top=await pg.locator('#deckList .deck').nth(0).bounding_box()
    await pg.mouse.move(top['x']+60, top['y']+8, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(200)
    check('…then drop it at the top', (await names(pg))[0]=='Marine Bio', await names(pg))
    check('no errors', not e, e)
    await b.close()
  print(f'{sum(R)}/{len(R)} passed')
asyncio.run(main())
