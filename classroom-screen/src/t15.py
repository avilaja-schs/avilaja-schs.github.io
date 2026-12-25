# Text: more fonts, sizes for just the highlighted words (+/− and typing a number), numbered lists.
import asyncio, os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1366,'height':768}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    await pg.goto('file://'+H+'/Screen.h.html'); await pg.wait_for_selector('.scr'); await pg.wait_for_timeout(300)
    await pg.locator('.tpl-card.scratch').click(); await pg.wait_for_timeout(300)
    await pg.evaluate("(()=>{page().widgets=[W('text',.1,.1,.6,.45,{size:5,html:'Big title here<br>Small words under it'})];renderBoard()})()")
    t=pg.locator('#board .txt'); await t.click(); await pg.wait_for_timeout(100)
    fs=lambda sel: pg.evaluate(f"parseFloat(getComputedStyle({sel}).fontSize)")
    base=await fs("document.querySelector('#board .txt')")
    # select "Big title"
    sel_js="""(a,b)=>{const t=document.querySelector('#board .txt'),n=t.firstChild,r=document.createRange();r.setStart(n,a);r.setEnd(n,b);const s=getSelection();s.removeAllRanges();s.addRange(r)}"""
    await pg.evaluate(f"({sel_js})(0,9)"); await pg.wait_for_timeout(100)
    check('number box shows 5 for highlighted words', await pg.input_value('#tbSize')=='5')
    check('number box shows it is for the highlighted words', await pg.evaluate("document.getElementById('textbar').classList.contains('sel-mode')"))
    for _ in range(3): await pg.click('#textbar [data-tb="bigger"]')
    span=await pg.evaluate("(()=>{const s=document.querySelector('#board .txt span[style*=\"font-size\"]');return s&&[s.textContent, parseFloat(getComputedStyle(s).fontSize)]})()")
    check('+ three times makes only "Big title" bigger (size 8)', span and span[0]=='Big title' and abs(span[1]/base-8/5)<0.03, (span, base))
    check('number box now says 8', await pg.input_value('#tbSize')=='8')
    check('the rest of the box stays the same size', abs(await fs("document.querySelector('#board .txt')")-base)<0.5)
    check('box size number not changed', await pg.evaluate("page().widgets[0].d.size")==5)
    # type a number
    await pg.click('#tbSize'); await pg.fill('#tbSize','14'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(100)
    sz=await pg.evaluate("parseFloat(getComputedStyle(document.querySelector('#board .txt span[style*=\"font-size\"]')).fontSize)")
    check('typing 14 + Enter makes the highlighted words size 14', abs(sz/base-14/5)<0.03, sz/base*5)
    check('only one size wrapper (no nesting pile-up)', await pg.evaluate("document.querySelectorAll('#board .txt [style*=\"font-size\"]').length")==1)
    check('the words stay highlighted after typing a number', await pg.evaluate("getSelection().toString()")=='Big title')
    # − on highlighted
    await pg.click('#textbar [data-tb="smaller"]'); await pg.wait_for_timeout(50)
    check('− makes the highlighted words 13', await pg.input_value('#tbSize')=='13')
    # saved + survives clean
    await pg.wait_for_timeout(1400)
    html=await pg.evaluate("page().widgets[0].d.html")
    check('saved as em (grows with the box)', 'font-size: ' in html and 'em' in html and 'px' not in html, html)
    # resize: box size doubles → the big words keep their 13:5 ratio
    await pg.evaluate("(()=>{const w=page().widgets[0]; w.d.size=10; renderBoard();})()"); await pg.wait_for_timeout(100)
    b2=await fs("document.querySelector('#board .txt')"); s2=await fs("document.querySelector('#board .txt span[style*=\"font-size\"]')")
    check('box size 10 → the highlighted words grow too (still 13/5 of the box)', abs(s2/b2-13/5)<0.03, s2/b2)
    # caret only: +/− changes whole box
    t=pg.locator('#board .txt'); await t.click(); await pg.keyboard.press('End'); await pg.wait_for_timeout(50)
    check('no highlight: number box shows the box size', await pg.input_value('#tbSize')=='10')
    await pg.click('#textbar [data-tb="bigger"]'); check('no highlight: + changes the whole box', await pg.evaluate("page().widgets[0].d.size")==11)
    await pg.click('#tbSize'); await pg.fill('#tbSize','7'); await pg.keyboard.press('Enter')
    check('no highlight: typing 7 sets the whole box to 7', await pg.evaluate("page().widgets[0].d.size")==7)
    # everything highlighted: + changes the whole box and clears single-word sizes
    await t.click(); await pg.keyboard.press('Control+a'); await pg.wait_for_timeout(50)
    check('everything highlighted: number box shows the box size', await pg.input_value('#tbSize')=='7' and not await pg.evaluate("document.getElementById('textbar').classList.contains('sel-mode')"))
    await pg.click('#textbar [data-tb="bigger"]')
    check('everything highlighted: + makes the whole box 8 and all words the same size', await pg.evaluate("page().widgets[0].d.size")==8 and await pg.evaluate("document.querySelectorAll('#board .txt [style*=\"font-size\"]').length")==0)
    # pasted px sizes are dropped
    clean=await pg.evaluate("cleanHTML('<span style=\"font-size:40px;color:red\">x</span><span style=\"font-size:1.5em\">y</span>')")
    check('pasted pixel sizes are dropped, em sizes kept', 'px' not in clean and '1.5em' in clean, clean)
    # numbered list
    await t.click(); await pg.keyboard.press('Control+a'); await pg.click('#textbar [data-tb="insertOrderedList"]'); await pg.wait_for_timeout(1400)
    check('numbered list button makes 1. 2. list', await pg.evaluate("document.querySelectorAll('#board .txt ol li').length")>=2)
    check('numbered list is saved', '<ol>' in await pg.evaluate("page().widgets[0].d.html"))
    # fonts
    await t.click(); await pg.click('#textbar [data-tb="font"]'); await pg.wait_for_timeout(100)
    n=await pg.locator('.tb-drop .fopt').count(); g=await pg.locator('.tb-drop .fgroup').all_inner_texts()
    check('font menu has 21 fonts in 5 groups', n==21 and len(g)==5, (n,g))
    drop=await pg.locator('.tb-drop').bounding_box(); check('font menu fits on the screen (scrolls)', drop['y']>=0 and drop['y']+drop['height']<=768, drop)
    await pg.locator('.tb-drop .fopt', has_text='Patrick Hand').click(); await pg.wait_for_timeout(1400)
    check('picking Patrick Hand changes the box font and is saved', 'Patrick Hand' in await pg.evaluate("getComputedStyle(document.querySelector('#board .txt')).fontFamily") and await pg.evaluate("page().widgets[0].d.font")=='Patrick Hand')
    check('toolbar stays open while typing a number', await pg.evaluate("document.getElementById('textbar').classList.contains('show')"))
    check('no page errors', not errs, errs)
    await pg.screenshot(path='/tmp/t15.png'); await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
