// v11 tests: drag sets into folders, drag cards, top/bottom, + between cards.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await page.goto(URL + '#as=teacher'); await page.evaluate(() => window.__demoReset()); await page.reload(); await page.waitForSelector('.side');
  ok(/version 13 · server v13 match/.test(await page.locator('#foot').innerText()), 'footer version 12 match ✓');
  const folderOf = (title) => page.evaluate((t) => { window.__demoSync(); return window.__demoDB().sheets.Sets.slice(1).find(r => r[1] === t)[7]; }, title);
  await page.click('[data-act=tTab][data-v=sets]');
  // drag Cell parts (Biology) onto the Marine Biology folder box
  await page.dragTo ? null : null;
  await page.locator('details[data-drop-folder="Biology"] .set-row:has-text("Cell parts")').dragTo(page.locator('details[data-drop-folder="Marine Biology"] summary'));
  await page.waitForSelector('#toast:has-text("Moved to Marine Biology")');
  ok((await folderOf('Cell parts')) === 'Marine Biology', 'drag a set onto a folder: Cell parts moved Biology → Marine Biology');
  // drag Kelp from its QL box onto the left-side "Biology" folder
  await page.locator('details[data-drop-folder="QL"] .set-row:has-text("Kelp")').dragTo(page.locator('.side .drop-zone[data-drop-folder="Biology"]'));
  await page.waitForFunction(() => { window.__demoSync(); return window.__demoDB().sheets.Sets.slice(1).find(r => r[1] === 'Kelp forest vocabulary')[7] === 'Marine Biology, Biology'; });
  ok(true, 'drag onto a folder on the left side: Kelp moved QL → Biology (stays in Marine Biology too)');
  // Move button
  await page.locator('details[data-drop-folder="Marine Biology"] .set-row:has-text("Cell parts") [data-act=moveSetAsk]').click();
  await page.click('.modal [data-act=moveSet][data-v="Biology"]');
  await page.waitForFunction(() => { window.__demoSync(); return window.__demoDB().sheets.Sets.slice(1).find(r => r[1] === 'Cell parts')[7] === 'Biology'; });
  ok(true, '📁 Move button moves a set without dragging');
  await page.locator('details[data-drop-folder="Biology"] .set-row:has-text("Cell parts") [data-act=moveSetAsk]').click();
  await page.click('.modal [data-act=moveSet][data-v="~none"]');
  await page.waitForSelector('details[data-drop-folder="~none"] .set-row:has-text("Cell parts")');
  ok((await folderOf('Cell parts')) === '', 'move to "No folder"');

  // editor
  await page.locator('.set-row:has-text("Kelp") >> nth=0 >> text=Edit').click(); await page.waitForSelector('.ed-card');
  const terms = () => page.locator('[data-rich=term]').evaluateAll(els => els.map(e => e.innerText));
  ok((await page.locator('.ed-insert').count()) === 11, '+ buttons: before, between and after the 10 cards (11)');
  await page.click('.ed-insert [data-i="3"]');
  let t = await terms();
  ok(t.length === 11 && t[3] === '' && t[2] === 'Blade' && t[4] === 'Pneumatocyst', '+ between cards 3 and 4 adds a blank card there');
  ok(await page.evaluate(() => document.activeElement.getAttribute('data-rich') === 'term' && document.activeElement.getAttribute('data-i') === '3'), 'cursor goes into the new card');
  await page.fill('[data-rich=term][data-i="3"]', 'Kelp forest'); await page.fill('[data-rich=definition][data-i="3"]', 'An underwater forest of large brown algae.');
  await page.click('[data-act=edEnd][data-i="10"][data-v=top]');
  t = await terms(); ok(t[0] === 'Upwelling', '⤒ moves the last card to the top');
  await page.click('[data-act=edEnd][data-i="0"][data-v=bottom]');
  t = await terms(); ok(t[10] === 'Upwelling', '⤓ moves it back to the bottom');
  ok(await page.locator('[data-act=edEnd][data-i="0"][data-v=top]').isDisabled() && await page.locator('[data-act=edEnd][data-i="10"][data-v=bottom]').isDisabled(), 'Top is off for the first card, Bottom for the last');
  // drag card 1 (Holdfast) by its handle below card 3 (Kelp forest)
  await page.setViewportSize({ width: 1366, height: 2200 }); // cards with open translation boxes are tall: keep 4 on screen
  await page.evaluate(() => document.querySelector('[data-row="0"]').scrollIntoView({ block: 'start' }));
  const hb = await page.locator('[data-row="0"] .ed-handle').boundingBox(), tb = await page.locator('[data-row="3"]').boundingBox();
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(hb.x + 10, hb.y + (tb.y + tb.height * 0.75 - hb.y) * k / 8);
  await page.mouse.up();
  t = await terms();
  ok(t.indexOf('Holdfast') === 3 && t[0] === 'Stipe', 'drag a card by ⠿: Holdfast moved from 1st to 4th (' + t.slice(0, 5).join(', ') + ')');
  // typing still works (not hijacked by dragging)
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.fill('[data-rich=definition][data-i="0"]', 'The stem-like part that holds up the blades.');
  ok((await page.innerText('[data-rich=definition][data-i="0"]')).startsWith('The stem-like'), 'typing in a card still works');
  await page.click('text=💾 Save set'); await page.waitForSelector('#toast:has-text("Saved")');
  const order = await page.evaluate(() => { window.__demoSync(); const d = window.__demoDB(); const id = d.sheets.Sets.slice(1).find(r => r[1] === 'Kelp forest vocabulary')[0];
    return d.sheets.Cards.slice(1).filter(r => r[0] === id).sort((a, b) => a[2] - b[2]).map(r => r[3]); });
  ok(order.length === 11 && order[3] === 'Holdfast' && order[2] === 'Kelp forest', 'new card order saved to the Sheet');
  await page.screenshot({ path: path.join(__dirname, 'shot-editor-v11.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.set-row:has-text("Kelp") >> nth=0 >> text=Edit').click(); await page.waitForSelector('.ed-card');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'editor on a phone: no sideways scroll');
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
