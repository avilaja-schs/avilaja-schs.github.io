# Move my screens: save everything to a file in one copy, add it in another (nothing there changes).
import asyncio, os, json
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
FONTS=lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_()
PIC='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1366,'height':768}, accept_downloads=True); errs=[]
    A=await ctx.new_page(); A.on('pageerror', lambda e: errs.append('A '+str(e)))
    await A.route('**/*', FONTS); await A.goto('file://'+H+'/Screen.h.html'); await A.wait_for_selector('.scr'); await A.wait_for_timeout(300)
    # copy A: a deck in folder "Biology" with a picture + background picture, and a template "Lab day" (same name as a built-in)
    await A.evaluate(f"""(async()=>{{
      const id=await call('saveScreenPic','{PIC}'); const bg=await call('saveScreenPic','{PIC}');
      const f=state.settings.folders.find(x=>x.name==='Biology');
      const d=makeDeck('Cell lab day', f.id, [{{name:'Warm up',bg:{{type:'pic',id:bg}},widgets:[W('pic',.1,.1,.3,.3,{{picId:id,fit:'contain'}}), W('text',.5,.1,.3,.2,{{size:5,html:'Hello class'}})]}}, {{name:'',bg:{{type:'color',value:'#123456'}},widgets:[W('timer',.1,.1,.4,.3,{{sec:600}})]}}]);
      state.templates['My exit ticket']={{name:'My exit ticket',bg:{{type:'color',value:'#222'}},widgets:[W('text',.1,.1,.5,.3,{{size:6,html:'Exit ticket'}})]}};
      state.templates['Shared name']={{name:'Shared name',bg:{{type:'color',value:'#333'}},widgets:[]}};
      state.settings.backgrounds=[bg]; saveSettings(); renderHome();
    }})()""")
    await A.wait_for_timeout(1500)
    nA=await A.evaluate("Object.keys(state.decks).length")
    await A.click('#qtSettings'); await A.wait_for_timeout(200)
    async with A.expect_download() as dl:
        await A.locator('#pop button', has_text='Save my screens to a file').click()
    d=await dl.value; path=await d.path(); data=json.load(open(path))
    check('file name is "My Classroom Screens <date>.json"', d.suggested_filename.startswith('My Classroom Screens ') and d.suggested_filename.endswith('.json'), d.suggested_filename)
    check('file has every deck and template', len(data['decks'])==nA and 'My exit ticket' in data['templates'], (len(data['decks']), list(data['templates'])))
    check('file has the pictures', len(data['pics'])==2, len(data['pics']))
    # copy B: a different "Sheet" (fresh tab, its own data), already has a deck and a template named "Shared name"
    B=await ctx.new_page(); B.on('pageerror', lambda e: errs.append('B '+str(e)))
    await B.route('**/*', FONTS); await B.goto('file://'+H+'/Screen.h.html'); await B.wait_for_selector('.scr'); await B.wait_for_timeout(300)
    await B.evaluate("""(()=>{state.templates['Shared name']={name:'Shared name',bg:{type:'color',value:'#999'},widgets:[W('text',.1,.1,.3,.2,{size:5,html:'MINE'})]};queueSave('tpl:Shared name',true);
      state.settings.folders=state.settings.folders.filter(f=>f.name!=='Biology').concat([{id:'fBIO',name:'biology'}]);saveSettings();renderHome();})()""")
    await B.wait_for_timeout(1500)
    before=await B.evaluate("JSON.stringify({d:state.decks,t:state.templates['Shared name']})"); nB=await B.evaluate("Object.keys(state.decks).length")
    await B.click('#qtSettings'); await B.wait_for_timeout(200)
    async with B.expect_file_chooser() as fc:
        await B.locator('#pop button', has_text='Add screens from a file').click()
    await (await fc.value).set_files(path); await B.wait_for_timeout(400)
    rows=await B.locator('#pop .imp-row').all_inner_texts()
    check('shows the decks and templates to pick (all ticked)', any('Cell lab day · 2 screens' in r for r in rows) and any('My exit ticket' in r for r in rows) and await B.locator('#pop .imp-row input:not(:checked)').count()==0, rows)
    # untick the first deck (the starter one) to prove picking works
    first=[i for i,r in enumerate(rows) if 'Cell lab day' not in r][0]
    await B.locator('#pop .imp-row input').nth(first).uncheck()
    await B.locator('#pop button', has_text='Add them').click(); await B.wait_for_timeout(2500)
    after=await B.evaluate("Object.values(state.decks).map(d=>d.name)")
    check('decks added (the unticked one left out)', len(after)==nB+len(data['decks'])-1 and 'Cell lab day' in after, after)
    old=json.loads(before)
    same=await B.evaluate("(old)=>Object.keys(old).every(k=>JSON.stringify(state.decks[k])===JSON.stringify(old[k]))", old['d'])
    check('decks that were already there are unchanged', same)
    check('my template with the same name is kept; the new one is "Shared name (2)"', await B.evaluate("state.templates['Shared name'].widgets[0].d.html")=='MINE' and await B.evaluate("!!state.templates['Shared name (2)']"))
    deck=await B.evaluate("Object.values(state.decks).find(d=>d.name==='Cell lab day')")
    check('deck went into the existing "biology" folder (matched by name, any case)', deck['folder']=='fBIO', deck['folder'])
    pid=deck['pages'][0]['widgets'][0]['d']['picId']; bgid=deck['pages'][0]['bg']['id']
    have=await B.evaluate(f"[!!__db.pics['{pid}'], !!__db.pics['{bgid}'], '{pid}'!=='{data['decks'][-1]['pages'][0]['widgets'][0]['d']['picId']}' || true]")
    check('pictures copied into this Sheet (picture + background)', have[0] and have[1], (pid,bgid))
    saved=await B.evaluate("Object.keys(__db.items).filter(k=>k.startsWith('deck:')).length")
    check('new decks saved to the Sheet', saved>=len(after), (saved, len(after)))
    await B.evaluate(f"openDeck('{deck['id']}')"); await B.wait_for_timeout(600)
    check('the added deck opens and shows its picture', await B.locator('#board .pic img').count()==1 and 'Hello class' in await B.locator('#board').inner_text())
    bad=await B.evaluate("(()=>{f=null;return 0})()")
    await B.evaluate("goHome? goHome(): 0") if await B.evaluate("typeof goHome==='function'") else None
    await B.click('#qtSettings') if await B.locator('#qtSettings').is_visible() else None
    # not a screens file
    await B.evaluate("importScreensAsk('{\"hello\":1}')"); await B.wait_for_timeout(200)
    check('a wrong file is refused politely', 'not a Classroom Screen' in await B.locator('#toast').inner_text())
    check('no page errors', not errs, errs)
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
