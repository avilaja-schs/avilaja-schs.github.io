// v12 tests: text formatting in the editor (bold, underline, sup, sub, °, 3 highlights) + strict typed answers.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await page.goto(URL + '#as=teacher'); await page.evaluate(() => window.__demoReset()); await page.reload(); await page.waitForSelector('.side');
  ok(/version 12 · server v12 match/.test(await page.locator('#foot').innerText()), 'footer version 12 match ✓');
  await page.click('[data-act=tTab][data-v=sets]');
  await page.locator('.set-row:has-text("Kelp forest vocabulary") [data-act=editSet]').first().click();
  await page.waitForSelector('.fmt-bar');
  ok((await page.locator('.fmt-btn').count()) === 9, 'formatting bar: B, U, x², x₂, °, 3 highlight colors, Clear');
  const box = page.locator('[data-rich=term][data-i="0"]');
  // type a chem term: H2O with subscript 2, then " at 100°C" with superscript test
  await box.click(); await page.keyboard.press('Control+A'); await page.keyboard.type('H');
  await page.click('[data-fmt=subscript]'); await page.keyboard.type('2');
  await page.click('[data-fmt=subscript]'); await page.keyboard.type('O at 100');
  await page.click('[data-fmt=degree]'); await page.keyboard.type('C');
  let v = await page.evaluate(() => __S.ed.cards[0].term);
  ok(v === 'H<sub>2</sub>O at 100°C', 'subscript + degree saved as "' + v + '"');
  // select "O at" and bold+underline+yellow; select 'C' and green
  const sel = async (k, word) => page.evaluate(([k, word]) => {
    const el = document.querySelector('[data-rich=' + k + '][data-i="0"]'); el.focus();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = walker.nextNode())) { const i = n.nodeValue.indexOf(word); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + word.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } }
    return false; }, [k, word]);
  await sel('term', 'at'); await page.click('[data-fmt=bold]'); await sel('term', 'at'); await page.click('[data-fmt=underline]');
  await sel('term', '100'); await page.click('[data-fmt=hl-y]');
  v = await page.evaluate(() => __S.ed.cards[0].term);
  ok(/<b>(<u>)?at(<\/u>)?<\/b>|<u><b>at<\/b><\/u>/.test(v) && /<u>/.test(v) && /<mark class="y">100<\/mark>/.test(v), 'bold + underline + yellow highlight saved: ' + v);
  await page.locator('[data-rich=definition][data-i="0"]').click(); await page.keyboard.press('Control+A'); await page.keyboard.type('Ca2+ ion and cm3');
  await sel('definition', '2+'); await page.click('[data-fmt=superscript]');
  await sel('definition', 'ion'); await page.click('[data-fmt=hl-p]');
  await sel('definition', 'cm'); await page.click('[data-fmt=hl-g]');
  v = await page.evaluate(() => __S.ed.cards[0].definition);
  ok(/Ca<sup>2\+<\/sup>/.test(v) && /<mark class="p">ion<\/mark>/.test(v) && /<mark class="g">cm<\/mark>/.test(v), 'superscript + purple + green saved: ' + v);
  await sel('definition', 'ion'); await page.click('[data-fmt=clear]');
  v = await page.evaluate(() => __S.ed.cards[0].definition);
  ok(!/<mark class="p">/.test(v), 'Clear removes formatting: ' + v);
  // paste stays plain text; typed "<b>" is just text
  await page.locator('[data-rich=term][data-i="1"]').click(); await page.keyboard.press('End'); await page.keyboard.type(' <b>x');
  v = await page.evaluate(() => __S.ed.cards[1].term);
  ok(!/<b>x/.test(v), 'typing "<b>" stays plain text: ' + v);
  await page.click('text=💾 Save set'); await page.waitForSelector('#toast:has-text("Saved")');
  const saved = await page.evaluate(() => { window.__demoSync(); return window.__demoDB().sheets.Cards.slice(1).find(r => /H<sub>2<\/sub>O/.test(r[3])); });
  ok(!!saved, 'formatting saved in the Sheet');
  // student view shows formatting
  const sp = await ctx.newPage(); sp.on('pageerror', e => errors.push(e.message));
  await sp.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await sp.goto(URL + '#as=maria'); await sp.waitForSelector('[data-act=openSet]');
  await sp.locator('[data-act=openSet]:has-text("Kelp")').first().click();
  await sp.click('[data-act=mode][data-m=list]').catch(() => {});
  await sp.waitForTimeout(400);
  const html = await sp.evaluate(() => document.querySelector('#app').innerHTML);
  ok(/H<sub>2<\/sub>O/.test(html) && /<mark class="hl-y">100<\/mark>/.test(html), 'student sees subscript and highlight');
  const txt = await sp.evaluate(() => document.querySelector('#app').innerText);
  ok(!/<sub>|<mark/.test(txt), 'no raw tags shown to students');
  // strict typed answers in Test
  await sp.click('[data-act=mode][data-m=test]');
  await sp.evaluate(() => { localStorage.setItem('sh-test', JSON.stringify({ n: 3, types: { tf: false, mc: false, write: true, match: false }, answerWith: 'term' })); });
  await sp.click('[data-act=mode][data-m=flash]'); await sp.click('[data-act=mode][data-m=test]');
  await sp.click('form[data-form=makeTest] button[type=submit]');
  await sp.waitForSelector('[data-ts]');
  const qs = await sp.evaluate(() => __S.ts.qs.map(q => q.correctText));
  const inputs = sp.locator('input[data-ts]');
  // 1st: right answer but lower case; 2nd: exact; 3rd: blank
  const p0 = qs[0].replace(/<[^>]+>/g, '');
  await inputs.nth(0).fill(p0.toLowerCase() === p0 ? p0.toUpperCase() : p0.toLowerCase());
  await inputs.nth(1).fill(qs[1].replace(/<[^>]+>/g, ''));
  await sp.click('form[data-form=submitTest] button[type=submit]');
  if (await sp.locator('.modal').count()) await sp.locator('.modal .btn').first().click();
  await sp.waitForSelector('.score-big');
  let score = await sp.locator('.score-big').innerText();
  ok(/^1 \/ 3/.test(score), 'capital letters matter: wrong case marked wrong (' + score + ', answer "' + p0 + '")');
  ok(await sp.locator('.tq .almost').first().isVisible(), '"Almost! Check capital letters…" shown');
  await sp.locator('[data-act=tsRight]').first().click();
  score = await sp.locator('.score-big').innerText();
  ok(/^2 \/ 3/.test(score), '"I was right" counts it (' + score + ')');
  ok((await sp.locator('[data-act=tsRight]').count()) === 0, 'no "I was right" for a blank answer');
  ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
  await browser.close();
})().catch(e => { console.log('CRASH', e); process.exit(1); });
