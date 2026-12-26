// v2 tests: folders, quiz cards, open/close dates, report snapshots, pause, old-Sheet upgrade.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
function day(n, t) { const d = new Date(Date.now() + n * 86400000), z = x => String(x).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + (t ? 'T' + t : ''); }

(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const go = async (who) => { await page.goto(URL + '#as=' + who); await page.reload(); await page.waitForSelector('main:not(:has-text("Loading"))'); await page.waitForTimeout(300); };
  const db = () => page.evaluate(() => window.__demoDB());
  const call = (fn, ...args) => page.evaluate(([fn, args]) => new Promise(r => google.script.run.withSuccessHandler(x => r({ ok: x })).withFailureHandler(e => r({ err: e.message }))[fn](...args)), [fn, args]);

  await page.goto(URL); await page.evaluate(() => window.__demoReset()); await go('teacher');
  ok(/version 12 · server v12 match ✓/.test(await page.locator('#foot').innerText()), 'footer shows version 12 match ✓');

  // ---- folders ----
  await page.click('[data-act=tTab][data-v=sets]');
  ok(await page.locator('summary:has-text("📁 Marine Biology")').isVisible() && await page.locator('summary:has-text("📁 Biology")').isVisible(), 'sets grouped in Biology / Marine Biology folders');
  ok(/6 on quiz/.test(await page.locator('.list-row:has-text("Kelp") >> nth=0').innerText()), 'kelp set shows 6 on quiz');
  await page.click('text=+ New study set');
  await page.fill('[data-ed=title]', 'Tide pool animals');
  ok((await page.locator('[data-act=edFolder]').allInnerTexts()).join('|') === 'Biology|Marine Biology|QL', 'folder buttons: Biology, Marine Biology, QL');
  ok((await page.locator('[data-act=edClass]').allInnerTexts()).join('|') === 'Marine Biology|Biology', 'class buttons: Marine Biology, Biology');
  await page.click('[data-act=edFolder][data-v="Marine Biology"]');
  await page.click('[data-act=edNewFolder]'); await page.fill('[data-form=newFolder] input', 'Tide pools'); await page.click('[data-form=newFolder] button[type=submit]');
  await page.waitForSelector('[data-act=edFolder][data-v="Tide pools"][aria-pressed=true]');
  ok(await page.locator('[data-act=edFolder][data-v="Marine Biology"][aria-pressed=true]').isVisible(), '"+ New folder" adds "Tide pools" and ticks it (set is in 2 folders)');
  await page.click('[data-act=edClass][data-v]:has-text("Marine Biology")');
  const rows = [['Ochre sea star', 'Pisaster ochraceus'], ['Giant green anemone', 'Anthopleura xanthogrammica'], ['Black turban snail', 'Tegula funebralis']];
  for (let i = 0; i < 3; i++) { await page.fill(`[data-rich=term][data-i="${i}"]`, rows[i][0]); await page.fill(`[data-rich=definition][data-i="${i}"]`, rows[i][1]); }
  await page.check('[data-ed=quiz][data-i="0"]'); await page.check('[data-ed=quiz][data-i="2"]');
  ok((await page.locator('#edQuizN').innerText()) === '2 of 3', 'quiz tick counter: 2 of 3');
  await page.click('text=💾 Save set');
  await page.waitForSelector('details:has(summary:has-text("Marine Biology")) .list-row:has-text("Tide pool animals")');
  ok(await page.locator('details:has(summary:has-text("Tide pools")) .list-row:has-text("Tide pool animals")').isVisible(), 'the set shows under both folders (Marine Biology and Tide pools)');
  ok(/Marine Biology/.test(await page.locator('details:has(summary:has-text("Tide pools")) .list-row:has-text("Tide pool animals") .chip').innerText()), 'class button gave the set to Marine Biology');
  ok(/2 on quiz/.test(await page.locator('.list-row:has-text("Tide pool") >> nth=0').innerText()), 'new set saved in Marine Biology folder with 2 quiz cards');
  await page.click('[data-act=renameFolder][data-v="Biology"]');
  await page.fill('[data-form=renameFolder] input', '9th Grade Biology'); await page.click('[data-form=renameFolder] button[type=submit]');
  await page.waitForSelector('summary:has-text("📁 9th Grade Biology")');
  ok(true, 'rename folder works');
  // edit keeps quiz ticks + folder
  await page.click('.list-row:has-text("Tide pool") >> nth=0 >> text=Edit');
  await page.waitForSelector('[data-act=edFolder]');
  ok(await page.locator('[data-act=edFolder][data-v="Marine Biology"][aria-pressed=true]').isVisible() && await page.locator('[data-act=edClass][aria-pressed=true]:has-text("Marine Biology")').isVisible() && await page.isChecked('[data-ed=quiz][data-i="0"]') && !(await page.isChecked('[data-ed=quiz][data-i="1"]')), 'editor reopens with folder and quiz ticks');
  await page.click('text=Cancel');

  // ---- periods (v3) ----
  await page.click('[data-act=tTab][data-v=classes]');
  ok(/Periods 1, 2/.test(await page.locator('.list-row:has-text("Marine Biology")').innerText()), 'dashboard shows class periods');
  await page.click('.list-row:has-text("Marine Biology") >> text=Open'); await page.waitForSelector('table.report');
  ok((await page.locator('table.report th').nth(1).innerText()) === 'Period', 'report has a Period column');
  ok((await page.locator('[data-act=repPeriod]').count()) === 0 && (await page.locator('table.report tbody tr').count()) === 2, 'one list for the whole class (no period filter buttons)');
  ok(/Bao[\s\S]*Maria/.test(await page.locator('table.report tbody').innerText()), 'sorted by name: Bao before Maria');
  await page.fill('[data-form=periods] input', '1, 2, 3'); await page.click('[data-form=periods] button');
  await page.waitForSelector('select[data-email^="bao"] option:has-text("3")', { state: 'attached' });
  ok(true, 'teacher adds Period 3');
  await page.selectOption('select[data-email^="bao"]', '3'); await page.waitForSelector('#toast:has-text("Period saved")');
  ok((await page.evaluate(() => window.__demoDB().sheets.Members.slice(1).find(r => r[2] === 'Bao Tran')[4])) === '3', 'teacher moved Bao to Period 3');
  await page.selectOption('select[data-email^="bao"]', '1'); await page.waitForTimeout(800);
  await page.click('text=← Dashboard');

  // ---- dates ----
  await page.click('[data-act=tTab][data-v=classes]');
  await page.click('.list-row:has-text("Marine Biology") >> text=Open');
  await page.waitForSelector('table.report');
  const kelpBox = page.locator('.assign-box:has-text("Kelp forest")');
  ok((await kelpBox.locator('[name=closes]').inputValue()) === day(12, '15:30'), 'kelp shows its saved close date');
  ok(await kelpBox.locator('.st.open').isVisible(), 'kelp status: Open now');
  await page.locator('.assign-box:has-text("Tide pool") input[type=checkbox]').check(); await page.waitForTimeout(1200);
  await page.waitForSelector('.assign-box:has-text("Tide pool") [name=opens]');
  await page.locator('.assign-box:has-text("Tide pool") [name=opens]').fill(day(2, '08:00'));
  await page.locator('.assign-box:has-text("Tide pool") button[type=submit]').click();
  await page.waitForSelector('.assign-box:has-text("Tide pool") .st.soon');
  ok(true, 'Tide pool set to open in 2 days (status: Opens …)');
  // close before open is refused
  await page.locator('.assign-box:has-text("Tide pool") [name=closes]').fill(day(1, '08:00'));
  await page.locator('.assign-box:has-text("Tide pool") button[type=submit]').click();
  await page.waitForSelector('#toast:has-text("later than the open date")');
  ok(true, 'close earlier than open is refused with a clear message');
  // Cell parts: assign to P2 but already closed (closed yesterday)
  await page.locator('.assign-box:has-text("Cell parts") input[type=checkbox]').check(); await page.waitForTimeout(1200);
  await page.waitForSelector('.assign-box:has-text("Cell parts") [name=closes]');
  await page.locator('.assign-box:has-text("Cell parts") [name=closes]').fill(day(-1, '15:00'));
  await page.locator('.assign-box:has-text("Cell parts") button[type=submit]').click();
  await page.waitForSelector('.assign-box:has-text("Cell parts") .st.closed');
  ok(true, 'Cell parts in P2 closed yesterday (status: Closed)');

  // ---- report snapshot ----
  await kelpBox.locator('[name=report]').fill(day(-1));
  await kelpBox.locator('button[type=submit]').click();
  await page.waitForFunction((d) => window.__demoDB().sheets.Assign.some(r => r[5] === d), day(-1));
  await go('teacher'); // opening the dashboard runs report days that are due
  let d = await db();
  let reportTabs = Object.keys(d.sheets).filter(n => n.startsWith('Report '));
  ok(reportTabs.length === 1 && / Marine Biology - Kelp forest vocabulary/.test(reportTabs[0]), 'report day passed → snapshot tab made: ' + reportTabs[0]);
  const rep = d.sheets[reportTabs[0]];
  ok(rep.length === 3 && rep[1][0] === 'Bao Tran' && rep[2][0] === 'Maria Lopez' && rep[1][1] === '1' && rep[2][1] === '2' && rep[2][5] === '50' && rep[2][8] === 'yes', 'snapshot rows: Bao (P1), Maria (P2) 50% mastered, TEST PREP yes');
  await go('teacher');
  d = await db();
  ok(Object.keys(d.sheets).filter(n => n.startsWith('Report ')).length === 1, 'snapshot is not made twice');
  await page.click('.list-row:has-text("Marine Biology") >> text=Open'); await page.waitForSelector('table.report');
  ok(/Report snapshot saved/.test(await page.locator('.assign-box:has-text("Kelp forest")').innerText()), 'class page says snapshot saved');
  await page.locator('.assign-box:has-text("Kelp forest") [data-act=snapNow]').click();
  await page.waitForSelector('#toast:has-text("Saved as a new tab")');
  d = await db();
  ok(Object.keys(d.sheets).filter(n => n.startsWith('Report ')).length === 2, '"Save snapshot now" makes another tab');
  // automatic reports switch
  await page.click('text=← Dashboard');
  await page.click('[data-act=autoReports][data-v="1"]'); await page.waitForSelector('text=✅ On');
  ok((await db()).triggers.includes('hourlyCheck'), 'automatic reports: hourly check turned on');

  // ---- student view: folders, opens-soon, closed hidden, quiz cards ----
  await go('maria');
  ok(await page.locator('.folder-h:has-text("Marine Biology")').isVisible(), 'student sees folder heading');
  ok(await page.locator('.set-tile.soon:has-text("Tide pool")').isDisabled() && /Opens/.test(await page.locator('.set-tile:has-text("Tide pool")').innerText()), 'not-yet-open set shows "Opens …" and is locked');
  ok((await page.locator('.set-tile:has-text("Cell parts")').count()) === 0, 'closed set is hidden from students');
  ok(/Open until/.test(await page.locator('.set-tile:has-text("Kelp")').innerText()), 'open set shows "Open until …"');
  const ids = await page.evaluate(() => { const s = window.__demoDB().sheets.Sets.slice(1); return { tide: s.find(r => r[1] === 'Tide pool animals')[0], cells: s.find(r => r[1] === 'Cell parts')[0] }; });
  ok(/not available/.test((await call('getSet', ids.tide)).err || ''), 'server blocks a not-yet-open set');
  ok(/not available/.test((await call('getSet', ids.cells)).err || ''), 'server blocks a closed set');
  await page.click('.set-tile:has-text("Kelp")'); await page.waitForSelector('.fc-card');
  ok((await page.locator('[data-act=pool][data-v="1"]').getAttribute('aria-pressed')) === 'true', 'quiz cards only is on by default');
  ok((await page.locator('.count').innerText()) === '1 / 6', 'flashcards: 6 quiz cards');
  await page.click('[data-act=pool][data-v="0"]');
  ok((await page.locator('.count').innerText()) === '1 / 10', 'switch to all cards: 10');
  ok((await page.locator('.quiz-tag').count()) === 6, 'card list marks the 6 quiz cards');
  await page.click('[data-act=mode][data-m=test]');
  ok(/use the 6 quiz cards/.test(await page.locator('.pool').innerText()), 'test page says it uses the 6 quiz cards');
  ok((await page.locator('[data-form=makeTest] select option').last().innerText()) === '6', 'full test max = 6 questions');
  const quizTerms = ['Holdfast', 'Stipe', 'Blade', 'Pneumatocyst', 'Sea otter', 'Urchin barren'];
  const cards = await page.evaluate(() => { const m = {}; window.__demoDB().sheets.Cards.slice(1).forEach(r => { m[r[4]] = r[3]; m[r[3]] = r[3]; }); return m; });
  await page.click('.prep-btn'); await page.click('[data-act=prepGo]');
  let allQuiz = true;
  for (let i = 0; i < 10; i++) {
    const pr = (await page.locator('.q-prompt .txt').first().innerText()).trim();
    if (!quizTerms.includes(cards[pr])) allQuiz = false;
    await page.locator('.opt').first().click();
    if (await page.locator('.modal').count()) break;
    await page.click('#prepNext').catch(() => {});
    if (await page.locator('.modal').count()) break;
  }
  ok(allQuiz, 'TEST PREP asks only about quiz cards');
  await page.evaluate(() => { const m = document.querySelector('#modal'); m.hidden = true; m.innerHTML = ''; });

  // ---- pause ----
  await go('teacher');
  ok((await page.locator('.list-row [data-act=pauseAsk]').count()) === 2 && !(await page.locator('h1 + [data-act=pauseAsk]').count()), 'each class has its own ⏸ Close button (no site-wide button)');
  await page.click('.list-row:has-text("Marine Biology") [data-act=pauseAsk]');
  ok(/Close Marine Biology/.test(await page.locator('.modal h2').innerText()) && await page.locator('[data-form=pause] .choice:has-text("Marine Biology") input').isChecked()
    && !(await page.locator('[data-form=pause] .choice:not(:has-text("Marine")):has-text("Biology") input').isChecked()), 'pop-up: Marine Biology ticked, Biology not');
  ok(/Opens again/.test(await page.locator('#pauseEnd').innerText()), 'pause pop-up shows when it opens again');
  await page.click('[data-form=pause] button[type=submit]');
  await page.waitForSelector('.pause-bar:has-text("Marine Biology closed until")');
  ok(await page.locator('.list-row:has-text("Marine Biology") [data-act=endPause]').isVisible() && /closed until/.test(await page.locator('.list-row:has-text("Marine Biology")').innerText()), 'class row now says "closed until …" with ▶ Open now');
  ok(await page.locator('.list-row:not(:has-text("Marine")):has-text("Biology") [data-act=pauseAsk]').isVisible(), 'the other class is still open (its Close button is still there)');
  ok(true, 'teacher sees red "closed until" bar');
  const pause = JSON.parse((await db()).sheets._Settings.find(r => r[0] === 'pause')[1]);
  const hrs = (Date.parse(Object.values(pause)[0]) - Date.now()) / 3600000;
  ok(hrs > 35.9 && hrs <= 36, '36-hour pause saved (' + hrs.toFixed(2) + ' h left)');
  await go('maria');
  ok(await page.locator('.paused-msg:has-text("Closed until")').isVisible() && (await page.locator('.set-tile').count()) === 0, 'student sees "Closed until …" and no sets');
  const kelpId = await page.evaluate(() => window.__demoDB().sheets.Sets.slice(1).find(r => r[1] === 'Kelp forest vocabulary')[0]);
  ok(/not available/.test((await call('getSet', kelpId)).err || ''), 'server blocks studying while paused');
  ok(/not available/.test((await call('saveProgress', kelpId, {})).err || ''), 'server blocks saving while paused');
  await go('teacher');
  await page.click('[data-act=endPause]'); await page.waitForSelector('#toast:has-text("open again")');
  await go('maria');
  ok(await page.locator('.set-tile:has-text("Kelp")').isVisible(), '"Open now" ends the pause early');
  // close two classes at once
  await go('teacher');
  await page.click('.list-row:not(:has-text("Marine")):has-text("Biology") [data-act=pauseAsk]');
  await page.check('[data-form=pause] .choice:has-text("Marine Biology") input');
  await page.click('[data-form=pause] button[type=submit]');
  await page.waitForFunction(() => document.querySelectorAll('.pause-bar').length === 2);
  ok((await page.locator('.list-row [data-act=endPause]').count()) === 2, 'tick two classes → both closed at once');
  await page.locator('.list-row:has-text("Marine Biology") [data-act=endPause]').click(); await page.waitForFunction(() => document.querySelectorAll('.pause-bar').length === 1);
  await page.locator('.list-row [data-act=endPause]').click(); await page.waitForFunction(() => document.querySelectorAll('.pause-bar').length === 0);
  ok(true, '▶ Open now on each row opens them again');
  // class page has the button too
  await page.click('.list-row:has-text("Marine Biology") >> text=Open'); await page.waitForSelector('table.report');
  ok(await page.locator('.row:has(h1) [data-act=pauseAsk]').isVisible(), 'class page has its own ⏸ Close button');
  await page.click('text=← Dashboard');
  // pause ALL
  await go('maria');
  const asStudent = await call('setPause', 'ALL', 36);
  ok(/Teacher only/.test(asStudent.err || ''), 'students cannot use the pause button');

  // ---- phone width ----
  await go('teacher');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('.list-row:has-text("Marine Biology") >> text=Open'); await page.waitForSelector('table.report');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'class page with date boxes: no sideways scroll on phone');
  await page.screenshot({ path: path.join(__dirname, 'shot-dates-phone.png'), fullPage: false });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: path.join(__dirname, 'shot-dates.png'), fullPage: true });

  // ---- old (v1) Sheet upgrades itself ----
  await page.evaluate(() => { const d = window.__demoDB(); d.sheets.Sets[0] = d.sheets.Sets[0].slice(0, 7); d.sheets.Cards[0] = d.sheets.Cards[0].slice(0, 6); d.sheets.Assign[0] = d.sheets.Assign[0].slice(0, 3); window.__demoPersist(); });
  await go('teacher');
  d = await db();
  ok(d.sheets.Sets[0][7] === 'folder' && d.sheets.Cards[0][6] === 'quiz' && d.sheets.Assign[0][6] === 'reported', 'v1 Sheet headers upgraded automatically');

  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
