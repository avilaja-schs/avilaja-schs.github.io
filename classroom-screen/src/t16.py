# Groups widget (boxes): group label and every name + role fit inside each colored box, at many sizes.
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for vw,vh in ((1366,768),(1920,1080),(1280,720)):
      pg=await b.new_page(viewport={'width':vw,'height':vh}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
      await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
      await pg.goto('file://'+H+'/preview.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
      await pg.evaluate("localStorage.clear()")
      await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(300)
      for (w,h) in ((.62,.95),(.45,.6),(.3,.4),(.9,.5),(.25,.9)):
        await pg.evaluate(f"(()=>{{page().widgets=[W('groups',.36,.02,{w},{h},{{}})];renderBoard()}})()"); await pg.wait_for_timeout(600)
        bad=await pg.evaluate("""(()=>{const out=[];document.querySelectorAll('#board .gbox:not(.empty)').forEach(b=>{const r=b.getBoundingClientRect();b.querySelectorAll('.gl,.nm,.rl').forEach(x=>{const q=x.getBoundingClientRect();if(q.top<r.top-0.5||q.bottom>r.bottom+0.5||q.left<r.left-0.5||q.right>r.right+0.5||x.scrollWidth>x.clientWidth+1)out.push(x.className+':'+x.textContent.slice(0,12))})});return [out.slice(0,4), document.querySelectorAll('#board .gbox:not(.empty)').length, parseFloat(document.querySelector('#board .gbox:not(.empty)')?.style.fontSize)]})()""")
        check(f'{vw}px screen, groups box {w}x{h}: every label/name fits ({bad[1]} groups, names {bad[2]}px)', bad[1]>0 and not bad[0], bad)
        if (vw,w)==(1920,.62): await pg.screenshot(path='/tmp/groups.png')
      check(f'{vw}: no page errors', not errs, errs)
      await pg.close()
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
