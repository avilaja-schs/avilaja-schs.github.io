# If the Sheet can't be reached: nothing is saved (can't overwrite), it retries, and loads when back.
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':768}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script("window.__failFirst=2;")
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    # make getScreenData fail twice, then work
    await pg.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{});""")
    await pg.goto('file://'+H+'/Screen.h.html')
    await pg.evaluate("""(()=>{})()""")
    await pg.wait_for_timeout(100)
    # (the mock is already running: switch it to "offline", then click things that would save)
    await pg.evaluate("__db.fail=true; __db.items={'settings':JSON.stringify({folders:[{id:'f1',name:'MINE'}]})}")
    await pg.evaluate("state.loaded=false; loadTries=0; load()"); await pg.wait_for_timeout(300)
    check('shows the error and a Try again button', 'Could not load' in await pg.locator('#loading').inner_text() and await pg.locator('#loadAgain').count()==1)
    calls0=await pg.evaluate("__db.calls.filter(c=>c==='saveScreenItem').length")
    await pg.evaluate("__db.fail=false")       # internet back, but first try something that would save while not loaded
    await pg.evaluate("state.loaded=false; saveSettings(); queueSave('deck:x', true)"); await pg.wait_for_timeout(1500)
    check('nothing saved while not loaded (your Sheet can\'t be overwritten)', await pg.evaluate("__db.calls.filter(c=>c==='saveScreenItem').length")==calls0 and 'MINE' in await pg.evaluate("__db.items.settings"))
    await pg.wait_for_timeout(2500)
    check('retries by itself and loads when the Sheet is back', await pg.evaluate("state.loaded") and await pg.locator('.scr').count()>0)
    check('your settings were kept (folder MINE)', await pg.evaluate("state.settings.folders.some(f=>f.name==='MINE')"))
    check('no page errors', not errs, errs)
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
