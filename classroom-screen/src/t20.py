# Edit groups in the Groups box: tap-swap, tap-move, drag-swap, drag-move, ✕ absent, back via 🎲 panel; saves to the Sheet; Class Picker gets it.
import asyncio, os, json
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__)); res=[]
def check(n,ok,info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, '' if ok else info)
FONTS=lambda r: r.fulfill(body='',content_type='text/css') if ('fonts.g' in r.request.url or 'qrcode' in r.request.url) else r.continue_()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':1366,'height':768}); errs=[]
    await ctx.add_init_script("window.__sharedSheet=true;")
    S=await ctx.new_page(); S.on('pageerror', lambda e: errs.append('S '+str(e)))
    await S.route('**/*', FONTS); await S.goto('file://'+H+'/Screen.h.html'); await S.wait_for_selector('.scr'); await S.wait_for_timeout(300)
    await S.evaluate("localStorage.clear(); localStorage.setItem('mockShared', JSON.stringify({groups:{}, roster:{}}))")
    await S.locator('.tpl-card.scratch').click(); await S.wait_for_timeout(300)
    await S.evaluate("(()=>{page().widgets=[W('groups',.03,.03,.94,.85,{})];renderBoard()})()"); await S.wait_for_timeout(300)
    await S.click('#board .grp-make'); await S.wait_for_timeout(400); await S.locator('#pop .gm-go').click(); await S.wait_for_timeout(600)
    G=lambda: S.evaluate("state.groups['Period 1'].groups.map(g=>g.names)")
    nm=lambda g,j: S.locator(f'#board .nm[data-g="{g}"][data-j="{j}"]')
    g0=await G()
    # tap swap
    await nm(0,0).click(); await S.wait_for_timeout(100)
    check('tapping a name picks it (outline + ✕ shows)', await S.locator('#board .nm.sel').count()==1 and await S.locator('#board .nm.sel .nx').is_visible())
    await nm(1,1).click(); await S.wait_for_timeout(150)
    g1=await G()
    check('tapping another name swaps them', g1[0][0]==g0[1][1] and g1[1][1]==g0[0][0], (g0[:2], g1[:2]))
    # tap move: pick then tap group 3's empty space (its label)
    a=g1[0][1]
    await nm(0,1).click(); await S.wait_for_timeout(100)
    await S.locator('#board .gbox[data-g="2"] .gl').click(); await S.wait_for_timeout(150)
    g2=await G()
    check('tapping a group moves the picked name there', a in g2[2] and a not in g2[0] and len(g2[0])==len(g1[0])-1, g2)
    # tap twice cancels
    await nm(1,0).click(); await nm(1,0).click(); await S.wait_for_timeout(100)
    check('tapping the same name again cancels', await S.locator('#board .nm.sel').count()==0)
    # drag swap
    src=await nm(2,0).bounding_box(); dst=await nm(3,0).bounding_box(); before=await G()
    await S.mouse.move(src['x']+src['width']/2, src['y']+src['height']/2); await S.mouse.down()
    await S.mouse.move(dst['x']+dst['width']/2, dst['y']+dst['height']/2, steps=8)
    check('dragging shows the name under the finger', await S.locator('.grp-ghost').count()==1)
    await S.mouse.up(); await S.wait_for_timeout(150)
    after=await G()
    check('dragging a name onto a name swaps them', after[2][0]==before[3][0] and after[3][0]==before[2][0], (before[2:4], after[2:4]))
    # drag move onto group 1's label
    src=await nm(3,1).bounding_box(); dst=await S.locator('#board .gbox[data-g="0"] .gl').bounding_box(); moving=after[3][1]
    await S.mouse.move(src['x']+src['width']/2, src['y']+src['height']/2); await S.mouse.down()
    await S.mouse.move(dst['x']+dst['width']/2, dst['y']+dst['height']/2, steps=8); await S.mouse.up(); await S.wait_for_timeout(150)
    after2=await G()
    check('dragging a name onto a group moves them there', moving in after2[0] and moving not in after2[3], after2)
    # the widget itself did not move
    check('the Groups box itself stayed put', await S.evaluate("page().widgets[0].x")==0.03)
    # ✕ absent
    gone=after2[1][0]
    await nm(1,0).click(); await S.wait_for_timeout(100); await S.locator('#board .nm.sel .nx').click(); await S.wait_for_timeout(600)
    after3=await G()
    check('✕ takes them out of the groups', all(gone not in g for g in after3) and sum(len(g) for g in after3)==13)
    check('…and marks them absent in the Sheet', await S.evaluate(f"JSON.parse(localStorage.getItem('mockShared')).roster['Period 1'].find(s=>s.name==={json.dumps(gone)}).absent")==True)
    # saved to the Sheet (by screen), with keys matching names
    await S.wait_for_timeout(1200)
    snap=await S.evaluate("JSON.parse(localStorage.getItem('mockShared')).groups['Period 1']")
    check('changes saved to the Sheet for Class Picker', snap['by']=='screen' and [g['names'] for g in snap['groups']]==after3 and all(len(g['keys'])==len(g['names']) for g in snap['groups']))
    # the 8-second check doesn't undo your change
    await S.wait_for_timeout(8500)
    check('the automatic check does not undo your changes', await G()==after3)
    # bring back via 🎲 panel → joins the smallest group
    await S.click('#board .grp-make'); await S.wait_for_timeout(500)
    await S.locator('#pop .gm-here button', has_text=gone).click(); await S.wait_for_timeout(700)
    after4=await G()
    check('marking them here again (🎲 panel) puts them in the smallest group', any(gone in g for g in after4) and sum(len(g) for g in after4)==14, after4)
    await S.keyboard.press('Escape')
    # Class Picker (stand-in) gets the edits
    await S.wait_for_timeout(1200)
    P=await ctx.new_page(); P.on('pageerror', lambda e: errs.append('P '+str(e)))
    await P.goto('file://'+H+'/picker-stub.html'); await P.wait_for_timeout(3500)
    snap=await S.evaluate("JSON.parse(localStorage.getItem('mockShared')).groups['Period 1']")
    check('Class Picker shows the edited groups', json.loads(await P.locator('#groups').inner_text())==[g['keys'] for g in snap['groups']])
    # present mode: look only
    await S.evaluate("setPresent(true)"); await S.wait_for_timeout(200)
    await nm(0,0).click(); await S.wait_for_timeout(100)
    check('present mode: names cannot be changed by accident', await S.locator('#board .nm.sel').count()==0)
    await S.evaluate("setPresent(false)")
    check('no page errors', not errs, errs)
    await b.close()
asyncio.run(main()); print(f'{sum(res)}/{len(res)} passed')
