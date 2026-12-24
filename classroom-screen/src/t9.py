# Pictures: see-through PNGs stay see-through; normal pictures still become JPEG.
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':768})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
    await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(500)
    for f,kind in (('/tmp/clear.png','webp'),('/tmp/solid.png','jpeg')):
      async with pg.expect_file_chooser() as fc:
        await pg.click('[data-add="pic"]')
      await (await fc.value).set_files(f); await pg.wait_for_timeout(1200)
      url=await pg.evaluate("(()=>{const ids=Object.keys(__db.pics);return __db.pics[ids[ids.length-1]].slice(0,20)})()")
      check(f+' saved as '+kind, url.startswith('data:image/'+kind), url)
    # the see-through one: corner pixel is see-through in the page
    a=await pg.evaluate("""(async()=>{const ids=Object.keys(__db.pics);const im=new Image();im.src=__db.pics[ids[0]];await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);return [g.getImageData(2,2,1,1).data[3], g.getImageData(300,200,1,1).data[3]]})()""")
    check('corner stays see-through, middle stays solid', a[0]==0 and a[1]==255, a)
    bg=await pg.evaluate("getComputedStyle(document.querySelector('#board .pic')).backgroundColor")
    check('no gray box behind the picture', bg in ('rgba(0, 0, 0, 0)','transparent'), bg)
    # paste a see-through PNG
    n0=await pg.evaluate("Object.keys(__db.pics).length")
    await pg.mouse.click(1300,650)
    await pg.evaluate("""(async()=>{const r=await fetch(__db.pics[Object.keys(__db.pics)[0]]);const bl=await r.blob();const f=new File([bl],'x.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true}))})()""")
    await pg.wait_for_timeout(1200)
    last=await pg.evaluate("(()=>{const ids=Object.keys(__db.pics);return [ids.length, __db.pics[ids[ids.length-1]].slice(0,16)]})()")
    check('pasted see-through picture stays see-through', last[0]==n0+1 and last[1].startswith('data:image/webp'), last)
    check('no page errors', not errs, errs)
    await pg.screenshot(path='clear.png'); await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
