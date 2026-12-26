// v12 tests: set name on class page opens editor, delete class (sets kept), dark mode, student preview.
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
  await page.goto(URL + '#as=teacher'); await page.evaluate(() => { window.__demoReset(); localStorage.removeItem('sh-theme'); }); await page.reload(); await page.waitForSelector('.side');
  const db = () => page.evaluate(() => { window.__demoSync(); return window.__demoDB().sheets; });
  const before = await db(); const setsBefore = before.Sets.length, cardsBefore = before.Cards.length;

  // 1. class page: click set name -> editor -> back to class
  await page.click('.side [data-act=openClass] >> text=Marine Biology');
  await page.waitForSelector('.set-link');
  const title = (await page.locator('.set-link').first().innerText()).replace('✏️', '').trim();
  await page.locator('.set-link').first().click();
  await page.waitForSelector('[data-ed=title]');
  ok((await page.inputValue('[data-ed=title]')) === title, 'clicking a set name on the class page opens it in the editor (' + title + ')');
  ok(await page.locator('text=← Back to class').isVisible(), 'editor shows "← Back to class"');
  await page.click('text=💾 Save set');
  await page.waitForSelector('.set-link');
  ok(await page.locator('h1:has-text("Marine Biology")').isVisible(), 'after Save it goes back to the class page');
  const tickBefore = await page.locator('.assign-box [data-act=assign]').first().isChecked();
  await page.locator('.assign-box [data-act=assign]').first().click(); await page.waitForTimeout(600);
  ok((await page.locator('.assign-box [data-act=assign]').first().isChecked()) !== tickBefore, 'tick box still gives/removes the set separately');
  await page.locator('.assign-box [data-act=assign]').first().click(); await page.waitForTimeout(600);

  // 2. student preview
  await page.click('[data-act=preview]');
  await page.waitForSelector('.preview-bar');
  ok(/Student preview/.test(await page.locator('.preview-bar').innerText()), 'Preview as student shows the yellow preview bar');
  const progBefore = (await db()).Progress.length;
  await page.locator('[data-act=openSet]').first().click();
  await page.waitForSelector('.preview-bar');
  await page.waitForTimeout(500);
  await page.keyboard.press('Space'); await page.waitForTimeout(300);
  const starBtn = page.locator('[data-act=star]').first(); if (await starBtn.count()) { await starBtn.click(); await page.waitForTimeout(3500); }
  ok((await db()).Progress.length === progBefore, 'nothing is saved in preview (Progress unchanged)');
  await page.click('[data-act=goLive]').catch(() => {});
  await page.click('[data-act=previewExit]');
  await page.waitForSelector('h1:has-text("Marine Biology")');
  ok(!(await page.locator('.preview-bar').count()), 'Exit preview goes back to the class page');

  // 3. dark mode
  await page.click('[data-act=theme]');
  ok((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark', 'moon button turns on dark mode');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  ok(bg === 'rgb(14, 24, 28)', 'dark background (' + bg + ')');
  const boxBg = await page.evaluate(() => getComputedStyle(document.querySelector('.assign-box')).backgroundColor);
  ok(boxBg !== 'rgb(255, 255, 255)', 'set boxes are dark too (' + boxBg + ')');
  await page.reload(); await page.waitForSelector('.side');
  ok((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark', 'dark mode remembered after reload');
  await page.screenshot({ path: '/tmp/claude-0/s/399281964540/scratchpad/dark.png' });
  await page.click('[data-act=theme]');
  ok((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'light', 'sun button goes back to light mode');

  // 4. delete class: confirm, sets kept
  await page.locator('.side [data-act=openClass]', { hasText: /^Biology/ }).click();
  await page.waitForSelector('[data-act=classDelete]');
  await page.click('[data-act=classDelete]');
  await page.waitForSelector('.modal:has-text("Your study sets are NOT deleted")');
  await page.click('.modal >> text=No, keep it');
  ok((await db()).Classes.slice(1).some(r => r[1] === 'Biology'), '"No, keep it" keeps the class');
  await page.click('[data-act=classDelete]');
  await page.click('.modal >> text=Yes, delete this class');
  await page.waitForSelector('#toast:has-text("Class deleted")');
  const after = await db();
  ok(!after.Classes.slice(1).some(r => r[1] === 'Biology'), 'class deleted after "Yes, delete this class"');
  ok(after.Sets.length === setsBefore && after.Cards.length === cardsBefore, 'NO sets or cards deleted (' + (setsBefore - 1) + ' sets kept)');
  ok(after.Progress.length >= before.Progress.length, 'student progress kept');
  ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
  await browser.close();
})().catch(e => { console.log('CRASH', e); process.exit(1); });
