# Live timers: the same deck open on two computers stays in step (timer + stopwatch).
# "laptop" has a clock 90 s off on purpose: times must still match.
import asyncio, os, json
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
FONTS=lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_()
async def digits(pg, sel='#board .w:not(:has(.tenth)) .tm .d'):
    return ''.join(await pg.locator(sel).all_inner_texts())
def secs(d): return int(d[:2])*60+int(d[2:4])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1366,'height':768})
    A=await ctx.new_page(); errs=[]; A.on('pageerror', lambda e: errs.append('A '+str(e)))
    await A.route('**/*', FONTS); await A.goto('file://'+H+'/Screen.h.html'); await A.wait_for_selector('.scr'); await A.wait_for_timeout(300)
    await A.evaluate("localStorage.clear()")
    await A.locator('.tpl-card.scratch').click(); await A.wait_for_timeout(300)
    await A.evaluate("(()=>{page().widgets=[W('timer',.05,.05,.42,.4,{sec:300}), W('stopwatch',.55,.05,.35,.3,{})];renderBoard();saveBoard()})()")
    await A.wait_for_timeout(1500)
    items=await A.evaluate("sessionStorage.getItem('mockItems')"); deck=await A.evaluate("state.deckId")
    # the laptop: same Sheet, clock 90 s ahead
    B=await ctx.new_page(); B.on('pageerror', lambda e: errs.append('B '+str(e)))
    await B.add_init_script("sessionStorage.setItem('mockItems', %s); (()=>{const real=Date.now.bind(Date); window.__skew=90000; Date.now=()=>real()+90000;})();" % json.dumps(items))
    await B.route('**/*', FONTS); await B.goto('file://'+H+'/Screen.h.html'); await B.wait_for_selector('.scr'); await B.wait_for_timeout(300)
    await B.evaluate(f"openDeck('{deck}')"); await B.wait_for_timeout(500)
    check('laptop opened the same deck', await B.evaluate("state.deckId")==deck)
    check('both show 05:00', await digits(A)=='0500' and await digits(B)=='0500', (await digits(A), await digits(B)))
    # + 1 minute on the laptop
    await B.locator('#board .w:not(:has(.tenth)) .tm [data-step="60"]').click()
    await A.wait_for_timeout(3200)
    check('+1 minute on laptop → desktop shows 06:00', await digits(A)=='0600', await digits(A))
    # start on the laptop
    await B.locator('#board .w:not(:has(.tenth)) .tm .go').click(); await A.wait_for_timeout(4000)
    da,db_=await digits(A),await digits(B)
    check('start on laptop → desktop is running', 'running' in await A.locator('#board .w:not(:has(.tenth)) .tm').get_attribute('class'))
    check('…and shows the same time (±1 s) even with a 90 s clock difference', abs(secs(da)-secs(db_))<=1, (da,db_))
    # add 1 minute while running, on the laptop
    await B.locator('#board .w:not(:has(.tenth)) .tm [data-step="60"]').click(); await A.wait_for_timeout(3200)
    da,db_=await digits(A),await digits(B)
    check('+1 minute while running → desktop jumps too', secs(da)>=380 and abs(secs(da)-secs(db_))<=1, (da,db_))
    # pause on the desktop
    await A.locator('#board .w:not(:has(.tenth)) .tm .go').click(); await B.wait_for_timeout(3200)
    da,db_=await digits(A),await digits(B)
    check('pause on desktop → laptop pauses at the same time', 'running' not in await B.locator('#board .w:not(:has(.tenth)) .tm').get_attribute('class') and abs(secs(da)-secs(db_))<=1, (da,db_))
    await B.wait_for_timeout(1500); check('…and stays paused', await digits(B)==db_)
    # − 10 seconds held on the laptop: sends only a few times, ends the same
    n0=await B.evaluate("__db.liveSets||0")
    btn=B.locator('#board .w:not(:has(.tenth)) .tm [data-step="-10"]'); bb=await btn.bounding_box()
    await B.mouse.move(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await B.mouse.down(); await B.wait_for_timeout(1500); await B.mouse.up()
    await A.wait_for_timeout(3200)
    sends=(await B.evaluate("__db.liveSets||0"))-n0
    check('holding − sends only a few updates (not one per step)', sends<=8, sends)
    check('…and the desktop ends at the same time', await digits(A)==await digits(B), (await digits(A), await digits(B)))
    # reset on the desktop
    await A.locator('#board .w:not(:has(.tenth)) .tm .reset').click(); await B.wait_for_timeout(3200)
    check('reset on desktop → laptop resets', await digits(B)==await digits(A), (await digits(A), await digits(B)))
    # stopwatch: start on laptop
    await B.locator('#board .w', has=B.locator('.tenth')).locator('.go').click(); await A.wait_for_timeout(4500)
    sa=await digits(A,'#board .w:has(.tenth) .d'); sb=await digits(B,'#board .w:has(.tenth) .d')
    check('stopwatch started on laptop runs on desktop with the same time (±1 s)', secs(sa)>=2 and abs(secs(sa)-secs(sb))<=1, (sa,sb))
    await A.locator('#board .w', has=A.locator('.tenth')).locator('.go').click(); await B.wait_for_timeout(3200)
    sa=await digits(A,'#board .w:has(.tenth) .d'); sb=await digits(B,'#board .w:has(.tenth) .d')
    check('stopwatch paused on desktop → laptop pauses (same time)', abs(secs(sa)-secs(sb))<=1 and 'Resume' in await B.locator('#board .w:has(.tenth) .go').inner_text(), (sa,sb))
    # no asking while on Home
    await B.evaluate("goHome()") if await B.evaluate("typeof goHome==='function'") else await B.click('#homeBtn')
    await B.wait_for_timeout(300); c0=await B.evaluate("__db.calls.filter(c=>c==='getLiveTimers').length"); await B.wait_for_timeout(4500)
    c1=await B.evaluate("__db.calls.filter(c=>c==='getLiveTimers').length")
    check('does not keep asking while on Home', c1==c0, (c0,c1))
    check('no page errors', not errs, errs)
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
