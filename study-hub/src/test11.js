// v13 tests: tags + search, hide in class, Review today, streak/daily goal, printing.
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
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await page.goto(URL + '#as=teacher'); await page.evaluate(() => { window.__demoReset(); localStorage.removeItem('sh-print'); }); await page.reload(); await page.waitForSelector('.side');
  const db = () => page.evaluate(() => { window.__demoSync(); return window.__demoDB().sheets; });
  ok(/version 13 · server v13 match/.test(await page.locator('#foot').innerText()), 'footer version 13 match ✓');

  // ---- tags ----
  await page.click('[data-act=tTab][data-v=sets]');
  ok((await page.locator('[data-act=tagFilter]').count()) === 3, 'starting tags: Marine Bio, Bio, Other');
  await page.locator('.set-row:has-text("Kelp forest vocabulary") [data-act=editSet]').first().click();
  await page.waitForSelector('[data-act=edTag]');
  await page.click('[data-act=edTag][data-v="Marine Bio"]');
  await page.click('[data-act=edNewTag]'); await page.fill('[data-form=newTag] input', 'Chem'); await page.click('[data-form=newTag] button[type=submit]');
  await page.waitForSelector('[data-act=edTag][data-v="Chem"][aria-pressed=true]');
  await page.click('text=💾 Save set'); await page.waitForSelector('#toast:has-text("Saved")');
  let d = await db();
  const kelp = d.Sets.slice(1).find(r => r[1] === 'Kelp forest vocabulary');
  ok(kelp[8] === 'Marine Bio, Chem', 'tags saved on the set: ' + kelp[8]);
  await page.waitForSelector('[data-act=tagFilter][data-v="Chem"]');
  await page.click('[data-act=tagFilter][data-v="Marine Bio"]');
  let rows = await page.locator('.set-row strong').allInnerTexts();
  ok(rows.length >= 1 && rows.every(r => r === 'Kelp forest vocabulary'), 'tag filter shows only tagged sets (' + rows.join(', ') + ')');
  await page.click('[data-act=setSearchClear]');
  await page.fill('#setSearch', 'cell'); await page.waitForTimeout(700);
  rows = await page.locator('.set-row strong').allInnerTexts();
  ok(rows.length >= 1 && rows.every(r => /cell/i.test(r)), 'search by title: "cell" → ' + rows.join(', '));
  ok(await page.evaluate(() => document.activeElement.id === 'setSearch'), 'search box keeps the cursor while typing');
  await page.click('[data-act=setSearchClear]');

  // ---- hide in class ----
  await page.locator('.side [data-act=openClass]', { hasText: /^Marine Biology/ }).click();
  await page.waitForSelector('[data-act=assignHide]');
  await page.locator('[data-act=assignHide][data-v="1"]').first().click();
  await page.waitForSelector('#toast:has-text("Hidden from students")');
  d = await db();
  const hiddenRow = d.Assign.slice(1).find(r => r[7] === '1');
  ok(!!hiddenRow, 'set marked hidden (still assigned)');
  const sp = await ctx.newPage(); sp.on('pageerror', e => errors.push(e.message));
  await sp.goto(URL + '#as=maria'); await sp.waitForSelector('#app h1');
  const hiddenTitle = d.Sets.slice(1).find(r => r[0] === hiddenRow[1])[1];
  ok(!(await sp.locator('[data-act=openSet]', { hasText: hiddenTitle }).count()), 'student does not see the hidden set (' + hiddenTitle + ')');
  ok(await sp.evaluate((id) => new Promise(res => google.script.run.withSuccessHandler(() => res(false)).withFailureHandler(() => res(true)).getSet(id)), hiddenRow[1]), 'student cannot open a hidden set');
  await page.locator('[data-act=assignHide][data-v="0"]').first().click();
  await page.waitForSelector('#toast:has-text("can see it again")');
  await sp.reload(); await sp.waitForSelector('[data-act=openSet]');
  ok(await sp.locator('[data-act=openSet]', { hasText: hiddenTitle }).count() > 0, 'shown again → student sees it');

  // ---- streak + review today ----
  ok(await sp.locator('.streak').isVisible(), 'student home shows streak + daily goal');
  ok(/0 of 20/.test(await sp.locator('.streak').innerText()), 'goal is 20 cards a day');
  await sp.waitForSelector('[data-act=reviewStart]');
  await sp.click('[data-act=reviewStart]');
  await sp.waitForSelector('[data-act=reviewPick]');
  const n = await sp.evaluate(() => __S.rv.cards.length);
  ok(n > 0 && n <= 20, 'Review today has ' + n + ' cards (max 20)');
  ok(await sp.evaluate(() => new Set(__S.rv.cards.map(c => c.setId)).size) >= 1, 'cards come from the class sets');
  let right = 0;
  for (let i = 0; i < n; i++) {
    const c = await sp.evaluate(() => { const c = __S.rv.cards[__S.rv.i]; return { right: c.options.indexOf(c.definition) }; });
    const pick = i === 0 ? (c.right === 0 ? 1 : 0) : c.right;   // miss the first one
    if (pick === c.right) right++;
    await sp.locator('[data-act=reviewPick]').nth(pick).click();
    await sp.click('#rvNext');
  }
  await sp.waitForSelector('text=Review done');
  ok(new RegExp(right + ' of ' + n + ' right').test(await sp.locator('.score-big').innerText()), 'summary: ' + right + ' of ' + n + ' right');
  await sp.waitForTimeout(800);
  const after = await sp.evaluate(() => { window.__demoSync(); return window.__demoDB().sheets; });
  const maria = 'maria@student.example.org';
  const prog = after.Progress.slice(1).filter(r => r[0] === maria).map(r => JSON.parse(r[8] || '{}'));
  const boxes = prog.reduce((a, p) => a.concat(Object.values(p.sr || {})), []);
  ok(boxes.length === n, 'review schedule saved for ' + boxes.length + ' cards');
  const today = await sp.evaluate(() => __S.boot.student.streak.today);
  ok(boxes.filter(b => b.box === 1).length >= 1 && boxes.some(b => b.due > new Date().toISOString().slice(0, 10)), 'missed card → box 1 (tomorrow); right cards come back later');
  const st = after.Streaks.slice(1).find(r => r[0] === maria);
  ok(st && Object.values(JSON.parse(st[1]))[0] >= n, 'practice counted toward today (' + (st && st[1]) + ')');
  await sp.click('[data-act=reviewQuit]'); await sp.waitForSelector('.streak');
  const streakTxt = await sp.locator('.streak').innerText();
  ok(n >= 20 ? /1-day streak/.test(streakTxt) : /of 20/.test(streakTxt), 'home streak updated: ' + streakTxt.replace(/\n/g, ' '));
  // studying in Learn also counts
  const beforeToday = await sp.evaluate(() => __S.boot.student.streak.today);
  await sp.locator('[data-act=openSet]').first().click(); await sp.waitForSelector('[data-act=mode][data-m=flash]');
  await sp.click('[data-act=fcMove][data-d="1"]'); await sp.click('[data-act=fcMove][data-d="1"]');
  ok((await sp.evaluate(() => __S.boot.student.streak.today)) === beforeToday + 2, 'flashcards count toward the daily goal');

  // ---- printing (student) ----
  await sp.click('[data-act=printOpen]');
  await sp.waitForSelector('.print-sheet');
  ok((await sp.locator('table.gloss tbody tr').count()) > 0, 'student can print a glossary table');
  await sp.click('[data-act=prLayout][data-v=cards]');
  ok((await sp.locator('.fold-card').count()) > 0, 'cut-out fold flashcards');
  await sp.click('[data-act=prLayout][data-v=test]');
  ok((await sp.locator('.ptest .pq').count()) > 0 && await sp.locator('.pkey').count() === 1, 'printable test + answer key');
  await sp.click('[data-act=prSize][data-v=xl]');
  ok(await sp.locator('.print-sheet.size-xl').count() === 1, 'extra-large print size for 504');
  await sp.emulateMedia({ media: 'print' });
  ok(!(await sp.locator('.no-print').isVisible()) && !(await sp.locator('.top').isVisible()), 'print hides buttons and top bar');
  await sp.emulateMedia({ media: 'screen' });
  await sp.click('[data-act=printBack]'); await sp.waitForSelector('[data-act=mode][data-m=flash]');
  ok(true, 'Back returns to the set');

  // ---- printing (teacher) ----
  await page.click('.side [data-act=toTeacher]').catch(() => {});
  await page.click('.brand'); await page.click('[data-act=tTab][data-v=sets]');
  await page.locator('.set-row:has-text("Kelp forest vocabulary") [data-act=printSet]').first().click();
  await page.waitForSelector('[data-act=prLayout]'); await page.click('[data-act=prLayout][data-v=gloss]'); await page.click('[data-act=prSize][data-v=l]'); await page.waitForSelector('table.gloss');
  await page.click('[data-act=prFlag][data-v=az]');
  const terms = await page.locator('table.gloss td.gt').allInnerTexts();
  ok(terms.join('|') === [...terms].sort((a, b) => a.localeCompare(b)).join('|'), 'A to Z order');
  const pdfPage = page; await pdfPage.emulateMedia({ media: 'print' });
  await pdfPage.pdf({ path: '/tmp/claude-0/s/399281964540/scratchpad/glossary.pdf', format: 'Letter' }).catch(() => {});
  await pdfPage.emulateMedia({ media: 'screen' });
  ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
  await browser.close();
})().catch(e => { console.log('CRASH', e); process.exit(1); });
