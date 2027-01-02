# Direct links: Copy link for a deck and for one screen; opening the link goes straight there,
# still works after renaming the deck or moving the screen; a deleted deck opens Home with a message.
import asyncio, os, threading, http.server, functools
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8788), functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(H,'..')))
http.server.SimpleHTTPRequestHandler.log_message=lambda *a: None
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:8788/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1366,'height':768}); await ctx.grant_permissions(['clipboard-read','clipboard-write'], origin='http://127.0.0.1:8788')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/*', lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_())
    await pg.goto(URL); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('.tpl-card.scratch'); await pg.wait_for_timeout(300)
    # make a deck "Quiz day" with 3 screens, the 3rd named "Quiz"
    await pg.evaluate("""(()=>{const d=makeDeck('Quiz day','',[blankPage(),blankPage(),Object.assign(blankPage(),{name:'Quiz'})]); d.pages[2].widgets=[W('text',.1,.1,.5,.3,{html:'<div>QUIZ SCREEN</div>'})]; queueSave('deck:'+d.id,true); window.__d=d.id; renderHome();})()""")
    await pg.wait_for_timeout(1500)
    did=await pg.evaluate("window.__d")
    # deck menu has Copy link
    await pg.locator(f'[data-deck-menu="{did}"]').click()
    await pg.wait_for_timeout(200)
    btn=pg.locator('#pop button:has-text("Copy link")')
    check('deck menu has 🔗 Copy link', await btn.count()==1)
    await btn.click(); await pg.wait_for_timeout(300)
    deckUrl=await pg.evaluate("navigator.clipboard.readText()")
    check('deck link copied', f'deck={did}' in deckUrl and 'page=screen' in deckUrl and 'screen=' not in deckUrl, deckUrl)
    check('toast says copied', 'Link copied' in await pg.locator('#toast').inner_text())
    # open deck, go to screen 3, More > Copy link to this screen
    await pg.evaluate(f"openDeck('{did}', 2)"); await pg.wait_for_timeout(300)
    await pg.click('#menuBtn'); await pg.wait_for_timeout(150)
    check('More menu has link items', await pg.locator('#pop button:has-text("Copy link to this screen")').count()==1 and await pg.locator('#pop button:has-text("Copy link to this deck")').count()==1)
    await pg.locator('#pop button:has-text("Copy link to this screen")').click(); await pg.wait_for_timeout(1600)
    scrUrl=await pg.evaluate("navigator.clipboard.readText()")
    check('screen link has deck + screen id', f'deck={did}' in scrUrl and '&screen=s' in scrUrl, scrUrl)
    # open the screen link in a fresh tab
    p2=await ctx.new_page(); p2.on('pageerror', lambda e: errs.append(str(e))); await p2.goto(scrUrl); await p2.wait_for_timeout(1200)
    st=await p2.evaluate("[document.body.classList.contains('on-home'), state.deckId, board()&&board().page, document.querySelector('#board').innerText]")
    check('screen link opens that deck at the Quiz screen', st[0] is False and st[1]==did and st[2]==2 and 'QUIZ SCREEN' in st[3], st)
    p3=await ctx.new_page(); await p3.goto(deckUrl); await p3.wait_for_timeout(1200)
    st=await p3.evaluate("[document.body.classList.contains('on-home'), state.deckId]")
    check('deck link opens the deck', st==[False, did], st)
    # rename deck + move the Quiz screen to another deck: screen link still works
    await pg.evaluate(f"""(()=>{{state.decks['{did}'].name='Bio quiz'; queueSave('deck:{did}',true); const o=makeDeck('Other','',[blankPage()]); window.__o=o.id; moveScreen('{did}',2,o.id,1);}})()"""); await pg.wait_for_timeout(1800)
    oid=await pg.evaluate("window.__o")
    await p2.goto(scrUrl); await p2.wait_for_timeout(1200)
    st=await p2.evaluate("[state.deckId, board().page, document.querySelector('#board').innerText]")
    check('after rename + moving the screen, the link still finds it', st[0]==oid and 'QUIZ SCREEN' in st[2], st)
    # duplicate screen gets its own id
    await p2.click('#menuBtn'); await p2.locator('#pop button:has-text("Duplicate this screen")').click(); await p2.wait_for_timeout(300)
    ids=await p2.evaluate("board().pages.map(p=>p.pid||'')")
    check('duplicated screen does not copy the link id', len([i for i in ids if i])==len(set(i for i in ids if i)), ids)
    # deleted deck
    await p3.goto(URL+'?page=screen&deck=dNOPE'); await p3.wait_for_timeout(1200)
    check('deleted deck: Home + message', await p3.evaluate("document.body.classList.contains('on-home')") and 'deleted' in await p3.locator('#toast').inner_text())
    # copying blocked: link shown in a box instead
    p4=await ctx.new_page(); await p4.goto(URL); await p4.wait_for_timeout(900)
    await p4.evaluate("navigator.clipboard.writeText=()=>Promise.reject(new Error('blocked')); document.execCommand=()=>false")
    await p4.evaluate(f"deckMenu('{did}', document.body)"); await p4.locator('#pop button:has-text("Copy link")').click(); await p4.wait_for_timeout(300)
    check('copy blocked: link shown in a box to copy', await p4.locator('#pop input[aria-label="Link"]').count()==1 and did in await p4.locator('#pop input[aria-label="Link"]').input_value())
    check('no page errors', not errs, errs[:3])
    await b.close()
  srv.shutdown()
  print(f'{sum(res)}/{len(res)} passed')
asyncio.run(main())
