# Bottom bar: Home + deck name | tools | screens + show. Everything fits; buttons work.
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for W,Hh in ((1280,720),(1366,768),(1920,1080),(390,844)):
      pg=await b.new_page(viewport={'width':W,'height':Hh}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
      await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
      await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
      await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(400)
      ids=['#homeBtn','#dock','#pagePrev','#pageNum','#pageNext','#pageAdd','#pageDel','[data-tool="spot"]','#fullBtn','[data-tool="hidedock"]','#menuBtn']
      boxes=[await pg.locator(i).bounding_box() for i in ids]
      check(f'{W}: every part is in the bottom bar and inside the window', all(bx and bx['y']>Hh-140 and bx['x']>=0 and bx['x']+bx['width']<=W+1 for bx in boxes), [ (i,bx) for i,bx in zip(ids,boxes) if not bx or bx['y']<=Hh-140 or bx['x']+bx['width']>W+1])
      if W>=1280:
        fits=await pg.evaluate("(()=>{const d=document.getElementById('dock');return d.scrollWidth<=d.clientWidth+1})()")
        check(f'{W}: all tools show without scrolling', fits)
        order=[ (await pg.locator(i).bounding_box())['x'] for i in ['#homeBtn','#dock','#pageNum','#fullBtn','#menuBtn']]
        check(f'{W}: order Home → tools → screens → Full screen → More', order==sorted(order), order)
      board=await pg.locator('#board').bounding_box(); bar=await pg.locator('#bottombar').bounding_box()
      check(f'{W}: board ends where the bar starts', abs(board['y']+board['height']-bar['y'])<2, (board,bar))
      if W==1366:
        await pg.click('#pageAdd'); check('Add makes screen 2', (await pg.text_content('#pageNum')).strip()=='2 / 2')
        await pg.click('#pagePrev'); check('‹ goes back', (await pg.text_content('#pageNum')).strip()=='1 / 2')
        await pg.click('#pageNext'); await pg.click('#pageDel'); check('Delete asks "Sure?"', 'Sure?' in await pg.text_content('#pageDel'))
        await pg.click('#pageDel'); await pg.wait_for_timeout(100); check('…then deletes', (await pg.text_content('#pageNum')).strip()=='1 / 1' and 'Delete' in await pg.text_content('#pageDel'))
        await pg.click('#menuBtn'); pop=await pg.locator('#pop').bounding_box()
        check('⋮ More opens above the bar, inside the window', pop and pop['y']>=0 and pop['y']+pop['height']<=Hh-60, pop); await pg.keyboard.press('Escape')
        await pg.click('[data-tool="spot"]'); check('Spotlight button works', await pg.evaluate("document.body.classList.contains('spot-on')")); await pg.keyboard.press('Escape')
        await pg.click('#menuBtn'); await pg.locator('#pop button', has_text='Name this screen').click(); await pg.fill('#pop input', 'Warm-up Q'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(100)
        check('screen name shows under the deck name', (await pg.text_content('#screenName'))=='Warm-up Q')
        await pg.click('[data-tool="hidedock"]'); check('Hide hides the whole bar', await pg.locator('#bottombar').is_hidden() and await pg.locator('#dockShow').is_visible())
        await pg.click('#dockShow'); check('⌃ brings it back', await pg.locator('#bottombar').is_visible())
        await pg.click('#homeBtn'); check('Home goes Home', await pg.locator('#home').is_visible())
      check(f'{W}: no page errors', not errs, errs)
      await pg.close()
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
