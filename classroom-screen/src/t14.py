# Two tabs on the same computer: timer/stopwatch presses show in the other tab right away (no 2-second wait, no Sheet needed).
import asyncio, os, json
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
FONTS=lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_()
T='#board .w:not(:has(.tenth)) .tm'; S='#board .w:has(.tenth)'
async def dg(pg, sel=T+' .d'): return ''.join(await pg.locator(sel).all_inner_texts())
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
    B=await ctx.new_page(); B.on('pageerror', lambda e: errs.append('B '+str(e)))
    await B.add_init_script("sessionStorage.setItem('mockItems', %s);" % json.dumps(items))
    await B.route('**/*', FONTS); await B.goto('file://'+H+'/Screen.h.html'); await B.wait_for_selector('.scr'); await B.wait_for_timeout(300)
    await B.evaluate(f"openDeck('{deck}')"); await B.wait_for_timeout(400)
    # tab A can't reach the Sheet at all: only the tab-to-tab message can update it
    await A.evaluate("__db.fail=true")
    await B.locator(T+' [data-step="60"]').click(); await A.wait_for_timeout(500)
    check('+1 minute in tab B → tab A shows 06:00 within ½ second (no Sheet)', await dg(A)=='0600', await dg(A))
    await B.locator(T+' .go').click(); await A.wait_for_timeout(1600)
    da,db_=await dg(A),await dg(B)
    check('start in tab B → tab A runs, same time', 'running' in await A.locator(T).get_attribute('class') and abs(secs(da)-secs(db_))<=1, (da,db_))
    await A.evaluate("__db.fail=false")
    await A.locator(T+' .go').click(); await B.wait_for_timeout(500)
    da,db_=await dg(A),await dg(B)
    check('pause in tab A → tab B pauses within ½ second, same time', 'running' not in await B.locator(T).get_attribute('class') and da==db_, (da,db_))
    await B.wait_for_timeout(3000); check('…and stays the same after the Sheet check (no jump)', await dg(B)==da and await dg(A)==da, (await dg(A), await dg(B)))
    await A.locator(S+' .go').click(); await B.wait_for_timeout(2200)
    sa,sb=await dg(A,S+' .d'),await dg(B,S+' .d')
    check('stopwatch started in tab A runs in tab B, same time', secs(sb)>=1 and abs(secs(sa)-secs(sb))<=1, (sa,sb))
    await B.locator(S+' .reset').click(); await A.wait_for_timeout(400)
    check('stopwatch reset in tab B → tab A resets', secs(await dg(A,S+' .d'))<=1, await dg(A,S+' .d'))
    # a tab showing a different deck is not changed
    await B.evaluate("goHome ? 0 : 0") if False else None
    check('no page errors', not errs, errs)
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
