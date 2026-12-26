// v10 tests: left-side list (classes + folders), hide/show classes, bulk import.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const errors = [];
  const open = async (who) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(who + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(who + ': ' + m.text()); });
    await p.goto(URL + '#as=' + who); await p.waitForSelector('main:not(:has-text("Loading"))'); return p; };
  const T = await open('teacher');
  await T.evaluate(() => window.__demoReset()); await T.reload(); await T.waitForSelector('.side');
  ok(/version 14 · server v14 match/.test(await T.locator('#foot').innerText()), 'footer version 12 match ✓');
  const db = () => T.evaluate(() => { window.__demoSync(); return window.__demoDB(); });
  ok((await T.locator('.side [data-act=openClass]').allInnerTexts()).map(t => t.replace(/\s*\d+$/, '')).join('|') === 'Marine Biology|Biology', 'left side lists the classes');
  ok((await T.locator('.side [data-act=sideFolder]').count()) === 4, 'left side lists folders: All sets, Biology, Marine Biology, QL');
  await T.click('.side [data-act=openClass]:has-text("Marine Biology")'); await T.waitForSelector('table.report');
  ok(await T.locator('.side .side-item.on:has-text("Marine Biology")').isVisible(), 'clicking a class opens it (highlighted on the left)');
  // hide
  await T.click('.side .side-item:not(:has-text("Marine")):has-text("Biology") [data-act=hideClass]');
  await T.waitForSelector('.side-hid summary:has-text("Hidden (1)")');
  ok((await T.locator('.side > .side-item [data-act=openClass]').count()) === 1, 'hidden class leaves the main left list (now under "Hidden (1)")');
  await T.click('.side [data-act=sideFolder][data-v=""]');
  await T.click('[data-act=tTab][data-v=classes]');
  ok((await T.locator('.layout-main .list-row:has(button[data-act=openClass])').count()) === 2 && await T.locator('summary:has-text("Hidden from my list (1)")').isVisible(), 'dashboard: Biology moved to "Hidden from my list (1)"');
  const B = await open('bao');
  const code = (await db()).sheets.Classes.slice(1).find(r => r[1] === 'Biology')[2];
  await B.evaluate((c) => new Promise(r => google.script.run.withSuccessHandler(r).joinClass(c, 'Bao Tran', '4')), code); await B.reload(); await B.waitForSelector('h1:has-text("My classes")');
  ok(await B.locator('h2:has-text("Biology")').count() >= 1, 'students still see a hidden class');
  await T.click('.side-hid summary'); await T.click('.side-hid [data-act=hideClass]');
  await T.waitForFunction(() => !document.querySelector('.side-hid'));
  ok((await T.locator('.side > .side-item [data-act=openClass]').count()) === 2, '"Show" puts it back');
  // folder filter
  await T.click('.side [data-act=sideFolder][data-v="QL"]');
  ok(/📁 QL/.test(await T.locator('.pool').innerText()) && (await T.locator('.layout-main details.panel[open]').count()) === 1, 'clicking a folder shows only that folder\'s sets');
  // bulk import (json file)
  const tiny = await T.evaluate(() => { const c = document.createElement('canvas'); c.width = 30; c.height = 20; return c.toDataURL('image/jpeg', 0.5); });
  const data = [
    { title: 'Ocean Zones (from Quizlet)', folders: ['Marine Biology'], classes: ['Marine Biology'], cards: [{ t: 'Sunlight zone', d: 'Top layer where light reaches', img: tiny }, { t: 'Twilight zone', d: 'Dim middle layer' }] },
    { title: 'QL 9-3-25', folders: ['QL'], classes: [], cards: [{ t: 'a', d: 'b' }, { t: 'c', d: 'd', img: 'https://o.quizlet.com/x.jpg' }] },
    { title: 'Kelp forest vocabulary', folders: ['Marine Biology'], cards: [{ t: 'x', d: 'y' }] }
  ];
  fs.writeFileSync('/tmp/claude-0/s/399281964540/scratchpad/import.json', JSON.stringify(data));
  await T.click('.side [data-act=bulkOpen]'); await T.waitForSelector('h1:has-text("Bulk import")');
  await T.setInputFiles('#bulkFile', '/tmp/claude-0/s/399281964540/scratchpad/import.json');
  await T.waitForSelector('text=3 sets found');
  ok(/2 ticked/.test(await T.locator('.row:has-text("sets found")').innerText()), 'preview: 3 sets, the one already in Study Hub is unticked');
  ok(await T.locator('tr:has-text("Ocean Zones") [data-act=bulkClass][aria-pressed=true]:has-text("Marine Biology")').isVisible(), 'class name from the file → Marine Biology button on');
  ok(/1 \(copied when you import\)/.test(await T.locator('tr:has-text("QL 9-3-25")').innerText()), 'Quizlet picture addresses are shown as "copied when you import"');
  await T.fill('tr:has-text("QL 9-3-25") [data-b=folders]', 'QL, Marine Biology');
  // pretend to be Quizlet's picture server
  const jpg = Buffer.from(tiny.split(',')[1], 'base64');
  await ctx.route('https://o.quizlet.com/**', r => r.fulfill({ status: 200, contentType: 'image/jpeg', headers: { 'access-control-allow-origin': '*' }, body: jpg }));
  await T.click('[data-act=bulkGo]'); await T.waitForSelector('#toast:has-text("Imported 2 sets")');
  ok(/1 pictures copied/.test(await T.locator('#toast').innerText()), 'the Quizlet picture was downloaded and saved: ' + await T.locator('#toast').innerText());
  let d = await db();
  const oz = d.sheets.Sets.slice(1).find(r => r[1] === 'Ocean Zones (from Quizlet)'), ql = d.sheets.Sets.slice(1).find(r => r[1] === 'QL 9-3-25');
  ok(oz && oz[7] === 'Marine Biology' && ql && ql[7] === 'QL, Marine Biology', 'sets saved with their folders (QL set in 2 folders)');
  ok(d.sheets.Cards.slice(1).filter(r => r[0] === oz[0]).length === 2 && d.sheets.Images.slice(1).some(r => r[1] === oz[0]), 'cards + picture saved');
  ok(d.sheets.Images.slice(1).some(r => r[1] === ql[0] && /^data:image\/jpeg/.test(r[3])), 'the copied Quizlet picture is stored with its card');
  ok(d.sheets.Assign.slice(1).some(r => r[0] === d.sheets.Classes.slice(1).find(c => c[1] === 'Marine Biology')[0] && r[1] === oz[0]), 'given to Marine Biology class');
  ok(d.sheets.Sets.slice(1).filter(r => r[1] === 'Kelp forest vocabulary').length === 1, 'no double of the set that was already there');
  // text format
  await T.click('.side [data-act=bulkOpen]');
  await T.fill('#bulkText', '### Cells quick set | Biology\nNucleus\tControl center\nRibosome\tMakes proteins\n### Tide pools | Marine Biology, QL\nAnemone\tStinging animal');
  await T.waitForSelector('text=2 sets found');
  ok((await T.inputValue('tr:has-text("Tide pools") [data-b=folders]')) === 'Marine Biology, QL', 'text format: "### Title | Folder" works');
  // phone
  await T.setViewportSize({ width: 390, height: 844 });
  ok(await T.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'phone: left side stacks on top, no sideways scroll');
  await T.setViewportSize({ width: 1366, height: 800 });
  await T.click('.side [data-act=sideFolder][data-v=""]'); await T.screenshot({ path: path.join(__dirname, 'shot-side.png') });
  // students and projector have no left side
  ok((await B.locator('.side').count()) === 0, 'students never see the left side');
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
