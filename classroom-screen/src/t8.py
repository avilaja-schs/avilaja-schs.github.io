"""Text grows / shrinks when the text box is resized."""
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); R=[]
def check(n, ok, info=''): R.append(ok); print(('PASS ' if ok else 'FAIL ')+n+('' if ok else '  '+str(info)))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':768}); e=[]
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    pg.on('pageerror',lambda x:e.append(str(x)))
    await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
    await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(200)
    await pg.evaluate("(()=>{page().widgets=[W('text',.05,.1,.3,.2,{html:'Groups of 4 = 2 laptops',size:5})];renderBoard()})()"); await pg.wait_for_timeout(200)
    w=pg.locator('#board .w').first; t=w.locator('.txt')
    fs=lambda: t.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
    f0=await fs(); bb0=await w.bounding_box()
    gap=lambda: t.evaluate('''e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect(),o=e.getBoundingClientRect();return {bottom:o.bottom-b.bottom,h:o.height,right:o.right-b.right}}''')
    await w.click(position={'x':5,'y':5}); await w.hover()
    h=await w.locator('.w-resize').bounding_box()
    await pg.mouse.move(h['x']+5,h['y']+5); await pg.mouse.down(); await pg.mouse.move(h['x']+5+bb0['width'],h['y']+5+bb0['height'],steps=8)
    mid=await fs()
    await pg.mouse.up(); await pg.wait_for_timeout(100)
    f1=await fs(); g=await gap()
    check('bigger box = bigger words (while dragging too)', mid>f0*1.3 and f1>f0*1.5, (f0,mid,f1))
    check('words fill the box: little empty space below', g['bottom'] < g['h']*0.2, g)
    sh=await t.evaluate('e=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1'); check('…and nothing is cut off', sh)
    await w.hover(); h=await w.locator('.w-resize').bounding_box()
    await pg.mouse.move(h['x']+5,h['y']+5); await pg.mouse.down(); await pg.mouse.move(h['x']+5-bb0['width']*1.5,h['y']+5-bb0['height']*1.5,steps=8); await pg.mouse.up(); await pg.wait_for_timeout(100)
    f2=await fs(); check('smaller box = smaller words', f2<f0, (f0,f2))
    check('small box: nothing cut off', await t.evaluate('e=>e.scrollHeight<=e.clientHeight+1'))
    await pg.wait_for_timeout(1400)
    sz=await pg.evaluate('JSON.parse(__db.items["deck:"+state.deckId]).pages[0].widgets[0].d.size')
    check('new size is saved', sz==await pg.evaluate('page().widgets[0].d.size'), sz)
    # type more words, then ⤢ Fit shrinks them to fit
    await t.click(); await pg.keyboard.press('End'); await pg.keyboard.type(' and lots more words to make it overflow the box')
    await pg.click('#textbar [data-tb="fit"]')
    check('⤢ Fit makes typed words fit', await t.evaluate('e=>e.scrollHeight<=e.clientHeight+1'))
    s0=await pg.evaluate('page().widgets[0].d.size'); await pg.click('#textbar [data-tb="bigger"]')
    check('toolbar + still works (whole steps)', await pg.evaluate('page().widgets[0].d.size')==int(s0+0.5)+1, (s0, await pg.evaluate('page().widgets[0].d.size')))
    # moving (not resizing) doesn't change the size
    s0=await pg.evaluate('page().widgets[0].d.size'); await w.hover(); g=await w.locator('.grip').bounding_box()
    await pg.mouse.move(g['x']+5,g['y']+5); await pg.mouse.down(); await pg.mouse.move(g['x']+120,g['y']+90,steps=5); await pg.mouse.up()
    check('moving the box keeps the size', await pg.evaluate('page().widgets[0].d.size')==s0)
    check('no errors', not e, e)
    await b.close()
  print(f'{sum(R)}/{len(R)} passed')
asyncio.run(main())
