// Playwright test of demo.html (real Code.gs + Index.html on a fake Sheet).
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const go = async (who) => { await page.goto(URL + '#as=' + who); await page.reload(); await page.waitForSelector('main:not(:has-text("Loading"))', { timeout: 8000 }); await page.waitForTimeout(300); };
  const cardMap = async () => page.evaluate(() => {
    const rows = window.__demoDB().sheets.Cards.slice(1), m = {};
    rows.forEach(r => { if (r[3]) { m[r[3]] = r[4]; m[r[4]] = r[3]; } });
    return m;
  });
  const answerOpt = async (map, wrong) => {
    const prompt = (await page.locator('.q-prompt .txt').first().innerText()).trim();
    const want = map[prompt];
    const opts = page.locator('.opt:not(:disabled)');
    const n = await opts.count();
    for (let i = 0; i < n; i++) {
      const tx = (await opts.nth(i).locator('.txt').innerText()).trim();
      if ((tx === want) !== !!wrong) { await opts.nth(i).click(); return; }
    }
    throw new Error('no option for ' + prompt);
  };

  // ---------- teacher ----------
  await page.goto(URL + '#as=teacher'); await page.evaluate(() => window.__demoReset()); await go('teacher');
  ok(await page.locator('h1:has-text("Teacher dashboard")').isVisible(), 'teacher sees dashboard');
  ok(/match ✓/.test(await page.locator('#foot').innerText()), 'footer version match ✓');
  ok((await page.locator('.list-row').count()) === 2, 'two seeded classes listed');
  await page.fill('[data-form=newClass] input', 'Period 5 Biology');
  await page.click('[data-form=newClass] button');
  await page.waitForSelector('.list-row:has-text("Period 5 Biology")');
  ok(true, 'created a class');
  await page.click('.list-row:has-text("Marine Biology") >> text=Open');
  await page.waitForSelector('table.report');
  ok(await page.locator('table.report >> text=Maria Lopez').isVisible(), 'class report shows Maria');
  ok((await page.locator('table.report td:has-text("🏆")').count()) === 1, 'Maria shows TEST PREP trophy');
  ok(/^[A-HJKMNP-Z2-9]{6}$/.test((await page.locator('.code-show').innerText()).trim()), 'class code is 6 easy characters');
  await page.click('text=Show code on projector'); ok(await page.locator('.projector .code-show').isVisible(), 'projector code pop-up'); await page.click('.projector >> text=Close');
  await page.check('.assign-box:has-text("Cell parts") [data-act=assign]'); await page.waitForTimeout(700);
  await page.waitForSelector('table.report th:has-text("Cell parts")');
  ok(true, 'assigned Cell parts to Period 2 (report column appears)');

  // new set via Quizlet import + picture
  await page.click('text=← Dashboard'); await page.click('[data-act=tTab][data-v=sets]');
  await page.click('text=+ New study set');
  await page.fill('[data-ed=title]', 'Tide pool animals');
  await page.click('text=Import from Quizlet');
  await page.fill('#impText', 'Ochre sea star\tPisaster ochraceus, a keystone predator of mussels\nGiant green anemone\tAnthopleura xanthogrammica\nBlack turban snail\tTegula funebralis, grazes algae\nCalifornia mussel\tMytilus californianus');
  await page.waitForSelector('text=4 cards found.');
  ok(true, 'import preview finds 4 cards');
  await page.click('text=Add 4 cards');
  ok((await page.locator('.ed-card').count()) === 4, 'import adds 4 cards (blank rows removed)');
  // make a picture file
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d');
    for (let i = 0; i < 400; i++) { g.fillStyle = `hsl(${i * 7},70%,50%)`; g.fillRect(Math.random() * 1600, Math.random() * 1200, 120, 120); } return c.toDataURL('image/png').split(',')[1]; });
  const fs = require('fs'); fs.writeFileSync('/tmp/claude-0/test-pic.png', Buffer.from(png, 'base64'));
  await page.click('[data-act=edImg][data-i="0"]').catch(() => {});
  await page.setInputFiles('#edFile', '/tmp/claude-0/test-pic.png');
  await page.waitForSelector('.ed-card[data-row="0"] img', { timeout: 8000 });
  ok(true, 'picture uploaded and shrunk (' + fs.statSync('/tmp/claude-0/test-pic.png').size + ' byte file)');
  const imgLen = await page.evaluate(() => window.__demoDB().sheets.Images.slice(1).map(r => r[3].length));
  ok(imgLen.length === 1 && imgLen[0] <= 45000, 'picture fits in one Sheet cell: ' + imgLen);
  // validation: blank definition
  await page.fill('[data-rich=definition][data-i="2"]', '');
  await page.click('text=💾 Save set');
  ok((await page.locator('.ed-card.bad').count()) === 1, 'save blocked: card missing definition is outlined');
  await page.fill('[data-rich=definition][data-i="2"]', 'Tegula funebralis, grazes algae');
  await page.click('text=💾 Save set');
  await page.waitForSelector('.list-row:has-text("Tide pool animals")');
  ok(/4 cards/.test(await page.locator('.list-row:has-text("Tide pool animals")').innerText()), 'saved set shows 4 cards');
  const formulaSafe = await page.evaluate(() => window.__demoDB().sheets.Cards.length);
  ok(formulaSafe === 23, 'Cards tab has header + 22 cards: ' + formulaSafe);
  // phone check for teacher
  await page.setViewportSize({ width: 390, height: 844 });
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'teacher dashboard: no sideways scroll on phone');
  await page.setViewportSize({ width: 1366, height: 768 });

  // ---------- student Maria ----------
  await go('maria');
  ok(await page.locator('.set-tile:has-text("Kelp forest vocabulary")').isVisible(), 'Maria sees assigned kelp set');
  ok(await page.locator('.set-tile:has-text("Cell parts")').isVisible(), 'Maria sees newly assigned Cell parts');
  ok(/50% mastered/.test(await page.locator('.set-tile:has-text("Kelp")').innerText()), 'kelp tile shows 50% mastered');
  ok(await page.locator('.set-tile:has-text("Kelp") .badge.prep').isVisible(), 'kelp tile shows certificate badge');
  await page.click('[data-l=es]');
  ok(await page.locator('h1:has-text("Mis clases")').isVisible(), 'Spanish switch works');
  await page.click('[data-l=vi]');
  ok(await page.locator('h1:has-text("Lớp học của tôi")').isVisible(), 'Vietnamese switch works');
  await page.click('[data-l=en]');
  await page.click('.set-tile:has-text("Kelp")');
  await page.waitForSelector('.fc-card');
  const front = await page.locator('.fc-card .txt').innerText();
  await page.click('.fc-card');
  const back = await page.locator('.fc-card .txt').innerText();
  ok(front === 'Holdfast' && /anchors/.test(back), 'flashcard flips term → definition');
  await page.keyboard.press('ArrowRight');
  ok((await page.locator('.count').innerText()).startsWith('2 /'), 'arrow key moves to card 2');
  await page.click('.fc-nav [data-act=star]');
  await page.click('[data-act=fcStarOnly]');
  ok((await page.locator('.count').innerText()) === '1 / 1', 'only-starred shows 1 card');
  await page.click('[data-act=fcStarOnly]');

  // Learn
  const map = await cardMap();
  await page.click('[data-act=mode][data-m=learn]');
  await page.click('[data-act=lnSet][data-k=typing][data-v="0"]');
  let rounds = 0, guard = 0;
  while (guard++ < 80) {
    if (await page.locator('text=You mastered every card!').count()) break;
    if (await page.locator('[data-act=lnNext]').count()) { rounds++; await page.click('[data-act=lnNext]'); continue; }
    await answerOpt(map); await page.click('#lnCont');
  }
  ok(await page.locator('text=You mastered every card!').isVisible(), 'Learn: mastered all 10 cards (' + rounds + ' round breaks, ' + guard + ' steps)');
  // typing question with a typo
  await page.click('[data-act=lnReset]');
  await page.click('[data-act=lnSet][data-k=typing][data-v="1"]');
  await answerOpt(map); await page.click('#lnCont');
  guard = 0;
  while (!(await page.locator('#lnInput').count()) && guard++ < 20) { await answerOpt(map); await page.click('#lnCont'); }
  const p = (await page.locator('.q-prompt .txt').innerText()).trim();
  const ans = map[p];
  await page.fill('#lnInput', ans.length > 5 ? ans.slice(0, -2) + ans.slice(-1) : ans); // drop 1 letter = small typo
  await page.click('form[data-form=lnWrite] button[type=submit]');
  if (ans.length > 5) {
    ok(await page.locator('.fb.bad .almost').isVisible(), 'Learn typing: 1-letter typo is NOT auto-accepted, shows "Almost!" ("' + ans + '")');
    await page.click('[data-act=lnOverride]');
  }
  ok(await page.locator('.fb.good').isVisible(), 'Learn typing: "I was right" counts it as correct');
  await page.click('#lnCont');

  // Match
  await page.click('[data-act=mode][data-m=match]');
  await page.click('text=Start game');
  const tiles = page.locator('.tile');
  ok((await tiles.count()) === 12, 'match shows 12 tiles');
  // one wrong pair first
  const texts = await tiles.evaluateAll(els => els.map(e => e.querySelector('.txt').textContent));
  let a = 0, b = texts.findIndex((t, i) => i > 0 && map[texts[0]] !== t);
  await tiles.nth(a).click(); await tiles.nth(b).click();
  ok(await page.locator('#mtPen:has-text("+1")').isVisible(), 'wrong pair shows +1 second');
  await page.waitForTimeout(700);
  for (let i = 0; i < 12; i++) {
    const tx = await page.locator('.tile').evaluateAll(els => els.map(e => e.classList.contains('gone') ? null : e.querySelector('.txt').textContent));
    const i1 = tx.findIndex(x => x !== null); if (i1 < 0) break;
    const i2 = tx.findIndex((x, k) => k !== i1 && x === map[tx[i1]]);
    await page.locator('.tile').nth(i1).click(); await page.locator('.tile').nth(i2).click();
  }
  await page.waitForSelector('text=Play again');
  ok(true, 'match game finished: ' + (await page.locator('.score-big').innerText()));

  // Test: quick check
  await page.click('[data-act=mode][data-m=test]');
  await page.click('[data-act=qcStart]');
  await answerOpt(map); await answerOpt(map);
  ok(await page.locator('.modal.good:has-text("2 of 2")').isVisible(), 'quick check 2/2 → green pop-up');
  await page.click('[data-act=qcClose]');
  await page.click('[data-act=qcStart]');
  await answerOpt(map, true);
  ok(await page.locator('.modal.bad:has-text("right answer")').isVisible(), 'quick check wrong → red pop-up with answer');
  await page.click('[data-act=qcClose]');
  // full test, all answers right
  const maxN = await page.locator('[data-form=makeTest] select option').last().getAttribute('value') || await page.locator('[data-form=makeTest] select option').last().innerText();
  await page.selectOption('[data-form=makeTest] select', maxN);
  await page.click('text=Make my test');
  const qcount = await page.locator('.tq').count();
  const qs = page.locator('.tq');
  for (let i = 0; i < qcount; i++) {
    const q = qs.nth(i), label = await q.locator('.qn').innerText();
    if (/True/.test(label)) {
      const [l, r] = await q.locator('.tf-pair .txt').allInnerTexts();
      await q.locator(`input[value=${map[l] === r ? 'true' : 'false'}]`).check();
    } else if (/Multiple/.test(label)) {
      const pr = (await q.locator('.q-prompt').innerText()).trim();
      await q.locator('label.choice', { hasText: map[pr] }).first().locator('input').check();
    } else if (/Written/.test(label)) {
      const pr = (await q.locator('.q-prompt').innerText()).trim();
      await q.locator('input').fill(map[pr]);
    } else {
      const keys = await q.locator('.match-key li .txt').allInnerTexts();
      const rows = q.locator('.match-row'); const n = await rows.count();
      for (let k = 0; k < n; k++) { const pr = (await rows.nth(k).locator('.txt').innerText()).trim(); await rows.nth(k).locator('select').selectOption(String(keys.indexOf(map[pr]))); }
    }
  }
  await page.click('text=Submit test');
  await page.waitForSelector('.score-big');
  ok(new RegExp(maxN + ' / ' + maxN).test(await page.locator('.score-big').innerText()), 'full test (all 4 types) graded ' + maxN + '/' + maxN + ' (quiz cards only)');
  // TEST PREP fail path
  await page.click('.prep-btn');
  ok(await page.evaluate(() => document.body.classList.contains('prep-on')), 'TEST PREP turns page yellow');
  ok(await page.locator('[data-act=mode]').first().isDisabled(), 'tabs locked in test prep');
  await page.click('[data-act=prepGo]');
  await answerOpt(map, true);
  ok(await page.locator('.fb.bad:has-text("1 miss")').isVisible(), 'first miss: shows answer + why, keeps going');
  await page.click('#prepNext');
  await page.click('[data-act=prepToggle]');
  ok(await page.locator('.modal:has-text("Leave test prep?")').isVisible(), 'leaving after question 1 asks to confirm');
  await page.click('[data-act=closeModal]');
  await answerOpt(map, true);
  ok(await page.locator('.modal.bad:has-text("Two misses")').isVisible(), 'second miss ends test prep (red pop-up)');
  await page.click('[data-act=prepRetry]');
  for (let i = 0; i < 10; i++) { await answerOpt(map); if (i < 9) await page.click('#prepNext'); else await page.click('#prepNext'); }
  await page.waitForSelector('#certImg[src^="data:image/png"]');
  ok(await page.locator('.modal:has-text("You passed TEST PREP!")').isVisible(), 'TEST PREP 10/10 → certificate pop-up');
  ok((await page.inputValue('#certName')) === 'Maria Lopez' && (await page.inputValue('#certPeriod')) === 'Period 2 · Marine Biology', 'certificate prefilled with name + class');
  await page.click('[data-act=copyCert]'); await page.waitForTimeout(400);
  ok((await page.locator('#certMsg').innerText()).length > 5, 'copy certificate gives a message: ' + await page.locator('#certMsg').innerText());
  await page.locator('#certImg').screenshot({ path: path.join(__dirname, 'shot-cert.png') });
  await page.click('.modal >> text=Close');
  await page.waitForTimeout(3500);
  const saved = await page.evaluate(() => window.__demoDB().sheets.Progress.slice(1).filter(r => r[0].startsWith('maria'))[0]);
  ok(saved && Number(saved[6]) === 100 && saved[7] === '1', 'progress saved to Sheet (test best 100, prep passed)');
  await page.screenshot({ path: path.join(__dirname, 'shot-student.png'), fullPage: false });
  // phone width on set page (flashcards) + match
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('[data-act=mode][data-m=flash]');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'flashcards: no sideways scroll on phone');
  await page.click('[data-act=mode][data-m=match]'); await page.click('text=Play again').catch(async () => page.click('text=Start game'));
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'match: no sideways scroll on phone');
  await page.screenshot({ path: path.join(__dirname, 'shot-phone.png') });
  await page.setViewportSize({ width: 1366, height: 768 });

  // ---------- new student joins ----------
  await go('newkid');
  ok(await page.locator('h1:has-text("Join a class")').isVisible(), 'new student lands on Join page');
  await page.fill('[name=code]', 'ZZZZZZ'); await page.fill('[name=name]', 'Alex Kim'); await page.click('text=Join >> nth=-1');
  await page.waitForSelector('#joinErr:has-text("didn")');
  ok(true, 'bad code shows friendly error');
  const code = await page.evaluate(() => window.__demoDB().sheets.Classes[1][2]);
  await page.fill('[name=code]', code.toLowerCase()); await page.click('button[type=submit]');
  await page.waitForSelector('h2:has-text("What period are you in?")');
  ok((await page.locator('[data-act=joinPeriod]').allInnerTexts()).join(',') === 'Period 1,Period 2', 'join asks for period (1 or 2)');
  await page.click('[data-act=joinPeriod][data-p="1"]');
  await page.waitForSelector('h1:has-text("My classes")');
  ok(/Period 1/.test(await page.locator('[data-act=changePeriod]').innerText()), 'home shows "Period 1 ✎"');
  await page.click('[data-act=changePeriod]'); await page.click('[data-act=pickPeriod][data-p="2"]');
  await page.waitForSelector('[data-act=changePeriod]:has-text("Period 2")');
  ok((await page.evaluate(() => window.__demoDB().sheets.Members.slice(1).find(r => r[2] === 'Alex Kim')[4])) === '2', 'student changed period to 2 (saved in Sheet)');
  ok(await page.locator('.set-tile:has-text("Kelp")').isVisible(), 'lowercase code works; student sees sets');
  // student cannot call teacher functions
  const denied = await page.evaluate(() => new Promise(r => google.script.run.withSuccessHandler(() => r('allowed')).withFailureHandler(e => r(e.message)).classReport('x')));
  ok(/Teacher only/.test(denied), 'student blocked from teacher data: ' + denied);
  const denied2 = await page.evaluate((id) => new Promise(r => google.script.run.withSuccessHandler(() => r('allowed')).withFailureHandler(e => r(e.message)).getSet(id)),
    await page.evaluate(() => window.__demoDB().sheets.Sets.slice(1).find(s => s[1] === 'Tide pool animals')[0]));
  ok(/not available/.test(denied2), 'student blocked from unassigned set');

  // ---------- not signed in ----------
  await go('nosignin');
  ok(await page.locator('text=school Google account').isVisible(), 'not signed in → sign-in message');

  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
