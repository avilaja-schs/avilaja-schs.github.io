"""Group order widget tests."""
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
    await pg.click('#dock [data-add="order"]'); await pg.keyboard.press('Escape')
    w=pg.locator('#board .w', has=pg.locator('.ord'))
    check('title Group Order', await w.locator('h4').inner_text()=='Group Order')
    check('starts 1) A … 7) G', await w.locator('.ord-item').all_inner_texts()==[f'{i+1})\n{c}' for i,c in enumerate('ABCDEFG')] or (await w.locator('.ord-item .l').all_inner_texts())==list('ABCDEFG'))
    check('white theme by default', await w.locator('.ord').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(255, 255, 255)')
    await w.locator('.go').click(); await pg.wait_for_timeout(1500)
    L=await w.locator('.ord-item .l').all_inner_texts(); N=await w.locator('.ord-item .n').all_inner_texts()
    check('Go: same 7 letters, new order, numbers 1–7', sorted(L)==list('ABCDEFG') and N==[f'{i})' for i in range(1,8)], (L,N))
    check('never FAG on screen', 'FAG' not in ''.join(L))
    bad=await pg.evaluate("(()=>{let n=0;for(let i=0;i<50000;i++){if(safeShuffle(tableLetters(7)).join('').includes('FAG'))n++;}return n})()")
    check('50,000 shuffles: never FAG', bad==0, bad)
    spread=await pg.evaluate("(()=>{const c={};for(let i=0;i<20000;i++){const f=safeShuffle(tableLetters(7))[0];c[f]=(c[f]||0)+1;}return Object.values(c).map(v=>Math.round(v/200))})()")
    check('still fair: each letter goes first about 1 in 7 times', all(11<=v<=18 for v in spread), spread)
    await pg.wait_for_timeout(1400)
    saved=await pg.evaluate('JSON.parse(__db.items["deck:"+state.deckId]).pages[0].widgets.find(w=>w.type=="order").d.order.join("")')
    check('order saved', saved==''.join(L), (saved,L))
    await w.locator('.gear').evaluate('e=>e.click()'); await pg.locator('#pop button', has_text='A–E').click()
    check('5 tables setting', await w.locator('.ord-item').count()==5)
    over=await w.evaluate('n=>[...n.querySelectorAll(".ord-item")].some(i=>i.getBoundingClientRect().right>n.getBoundingClientRect().right+1)')
    check('letters fit inside the box', not over)
    # letters grow and shrink with the box
    await pg.evaluate("(()=>{const w=page().widgets.find(w=>w.type=='order');Object.assign(w,{x:.02,y:.05,w:.3,h:.25});renderBoard()})()"); await pg.wait_for_timeout(300)
    w=pg.locator('#board .w', has=pg.locator('.ord'))
    small=await w.locator('.ord-list').evaluate('e=>parseFloat(e.style.fontSize)')
    await pg.evaluate("(()=>{const w=page().widgets.find(w=>w.type=='order');Object.assign(w,{x:.02,y:.05,w:.95,h:.85});renderBoard()})()"); await pg.wait_for_timeout(300)
    w=pg.locator('#board .w', has=pg.locator('.ord'))
    big=await w.locator('.ord-list').evaluate('e=>parseFloat(e.style.fontSize)')
    check('bigger box = bigger letters', big > small*2.2, (small,big))
    # drag the corner: letters follow
    h=w.locator('.w-resize'); hb=await h.bounding_box()
    await pg.mouse.move(hb['x']+5,hb['y']+5); await pg.mouse.down(); await pg.mouse.move(hb['x']-500,hb['y']-250,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
    after=await w.locator('.ord-list').evaluate('e=>parseFloat(e.style.fontSize)')
    check('dragging the corner smaller shrinks the letters', after < big*0.8, (big,after))
    for size in [(.3,.25),(.95,.85),(.6,.3),(.25,.6)]:
        await pg.evaluate(f"(()=>{{const w=page().widgets.find(w=>w.type=='order');Object.assign(w,{{x:.02,y:.05,w:{size[0]},h:{size[1]}}});renderBoard()}})()"); await pg.wait_for_timeout(250)
        w=pg.locator('#board .w', has=pg.locator('.ord'))
        r=await w.evaluate('''n=>{const b=n.getBoundingClientRect(),g=n.querySelector('.go').getBoundingClientRect();
          const items=[...n.querySelectorAll('.ord-item')].map(i=>i.getBoundingClientRect());
          return {out:items.some(i=>i.right>b.right+1||i.bottom>b.bottom+1||i.left<b.left-1), hitGo:items.some(i=>i.right>g.left&&i.left<g.right&&i.bottom>g.top&&i.top<g.bottom), rows:new Set(items.map(i=>Math.round(i.top))).size}}''')
        check(f'box {size}: all letters inside, none under Go', not r['out'] and not r['hitGo'], r)
    await pg.evaluate("(()=>{const w=page().widgets.find(w=>w.type=='order');Object.assign(w,{x:.02,y:.05,w:.95,h:.85});renderBoard()})()"); await pg.wait_for_timeout(250)
    await pg.screenshot(path=H+'/order-big.png')
    check('no errors', not e, e)
    await pg.keyboard.press('Escape'); await pg.locator('#pop button', has_text='A–G').count()
    await w.locator('.gear').evaluate('e=>e.click()'); await pg.locator('#pop button', has_text='A–G').click(); await pg.keyboard.press('Escape')
    await w.locator('.go').click(); await pg.wait_for_timeout(1300)
    bb=await w.bounding_box(); await pg.screenshot(path=H+'/order.png', clip=bb)
    await b.close()
  print(f'{sum(R)}/{len(R)} passed')
asyncio.run(main())
