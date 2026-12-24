# Timer digits grow when the box grows taller (tall/square boxes put the ring + buttons underneath).
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':768}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
    await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(400)
    prev=0
    for i,(w,h) in enumerate(((.42,.3),(.42,.5),(.42,.7),(.6,.85),(.3,.6))):
      await pg.evaluate(f"(()=>{{page().widgets=[W('timer',.02,.02,{w},{h},{{sec:300}})];renderBoard()}})()"); await pg.wait_for_timeout(150)
      await pg.mouse.move(5,5)
      info=await pg.evaluate("""(()=>{const t=document.querySelector('#board .tm'),r=t.getBoundingClientRect(),d=document.querySelector('#board .tm .d').getBoundingClientRect();
        const all=[...t.querySelectorAll('.d,.pm1 button,.ring,.tm-side .tbtn')].map(e=>e.getBoundingClientRect());
        const els=[...t.querySelectorAll('.d,.pm1 button,.ring,.tm-side .tbtn')];const bad=els.filter(e=>{const b=e.getBoundingClientRect();return !(b.left>=r.left-4&&b.right<=r.right+4&&b.top>=r.top-4&&b.bottom<=r.bottom+4)}).map(e=>e.className.baseVal!==undefined?'ring':(e.className||e.textContent)+':'+JSON.stringify(e.getBoundingClientRect()));const inside=!bad.length;
        const ring=t.querySelector('.ring').getBoundingClientRect(), dig=t.querySelector('.tm-clock').getBoundingClientRect();
        const overlap=all.slice(1).some(b=>false);
        return {bad:bad.slice(0,3), box:[r.top,r.bottom,r.left,r.right], fs:parseFloat(getComputedStyle(t.querySelector('.tm-main')).fontSize), inside, ringBelow: ring.top>=dig.bottom-2, ringLeft: ring.right<=dig.left+2}})()""")
      check(f'box {w}x{h}: everything inside the box', info['inside'], info)
      check(f'box {w}x{h}: ring is beside or under the digits (no overlap)', info['ringBelow'] or info['ringLeft'], info)
      if i in (1,2): check(f'box {w}x{h}: taller box = bigger digits', info['fs']>prev*1.1, (prev, info['fs']))
      prev=info['fs']; print('   font', w, h, info['fs'])
      await pg.screenshot(path=f'tt{i}.png', clip={'x':0,'y':0,'width':1366,'height':700})
    for st in ('play','pause'):
      d=await pg.evaluate("(()=>{const bt=document.querySelector('#board .tm-side .go'),a=bt.getBoundingClientRect(),c=bt.firstElementChild.getBoundingClientRect();return Math.abs((c.x+c.width/2)-(a.x+a.width/2))+Math.abs((c.y+c.height/2)-(a.y+a.height/2))})()")
      check(st+' icon is centered in its button', d<1.5, d)
      await pg.click('#board .tm-side .go'); await pg.wait_for_timeout(200)
    check('no page errors', not errs, errs)
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
