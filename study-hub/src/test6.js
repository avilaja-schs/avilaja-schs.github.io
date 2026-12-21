// v7 tests: missed cards, hardest cards, translations, duplicate set, live participation, text size.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const errors = [];
  const open = async (who) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(who + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(who + ': ' + m.text()); });
    await p.goto(URL + '#as=' + who); await p.waitForSelector('main:not(:has-text("Loading"))'); return p; };
  const T = await open('teacher');
  await T.evaluate(() => window.__demoReset()); await T.reload(); await T.waitForSelector('h1:has-text("Teacher dashboard")');
  ok(/version 7 · server v7 match/.test(await T.locator('#foot').innerText()), 'footer version 7 match ✓');
  const db = () => T.evaluate(() => { window.__demoSync(); return window.__demoDB(); });
  const kelpId = (await db()).sheets.Sets.slice(1).find(r => r[1] === 'Kelp forest vocabulary')[0];
  const missOf = async (emailStart) => { const d = await db(); const r = d.sheets.Progress.slice(1).find(x => x[0].startsWith(emailStart) && x[1] === kelpId); return r ? (JSON.parse(r[8]).miss || {}) : {}; };
  const cardId = async (term) => (await db()).sheets.Cards.slice(1).find(r => r[3] === term)[1];

  // ---- hardest cards ----
  await T.click('.list-row:has-text("Marine Biology") >> text=Open'); await T.waitForSelector('table.report');
  const hard = T.locator('.hard-list li');
  ok(/Stipe/.test(await hard.first().innerText()) && /3 misses · 2 students/.test(await hard.first().innerText()), 'hardest cards: Stipe first, 3 misses by 2 students');
  await T.click('[data-act=repPeriod][data-v="2"]');
  ok(/Stipe[\s\S]*2 misses/.test(await hard.first().innerText()) && (await hard.count()) === 2, 'Period 2 filter: Stipe 2 misses, Blade 1 (Maria only)');
  await T.click('[data-act=repPeriod][data-v="1"]');
  ok((await hard.count()) === 2 && /Stipe|Sea otter/.test(await T.locator('.hard-list').innerText()), 'Period 1 filter: Bao\'s misses (Stipe, Sea otter)');
  await T.click('[data-act=repPeriod][data-v=""]');

  // ---- translations in the editor ----
  await T.click('text=← Dashboard'); await T.click('[data-act=tTab][data-v=sets]');
  await T.click('.list-row:has-text("Kelp forest vocabulary") >> text=Edit'); await T.waitForSelector('[data-ed=title]');
  ok(await T.locator('.ed-card[data-row="0"] details.ed-trans').evaluate(d => d.open) && (await T.inputValue('[data-ed=es][data-i="0"]')).startsWith('La parte'), 'editor: card 1 shows its Spanish definition (box open)');
  ok(!(await T.locator('.ed-card[data-row="3"] details.ed-trans').evaluate(d => d.open)), 'editor: cards without translations keep the box closed');
  await T.click('.ed-card[data-row="3"] details.ed-trans summary');
  await T.fill('[data-ed=es][data-i="3"]', 'Un flotador lleno de gas que mantiene el kelp hacia la luz del sol.');
  await T.click('text=💾 Save set'); await T.waitForSelector('#toast:has-text("Saved")');
  ok((await db()).sheets.Cards.slice(1).find(r => r[3] === 'Pneumatocyst')[7].startsWith('Un flotador'), 'Spanish definition saved to the Sheet (Cards.es)');

  // ---- duplicate ----
  const imgId = await T.evaluate(() => { window.__demoSync(); window._cache = {}; const c = document.createElement('canvas'); c.width = 40; c.height = 30; const id = saveImage(c.toDataURL('image/jpeg', 0.6));
    const rows = window.__demoDB().sheets.Cards; rows.find(r => r[3] === 'Holdfast')[5] = id; window.__demoPersist(); return id; });
  await T.click('.list-row:has-text("Kelp forest vocabulary") >> [data-act=dupSet]');
  await T.waitForSelector('[data-ed=title]');
  ok((await T.inputValue('[data-ed=title]')) === 'Kelp forest vocabulary (copy)', 'Duplicate opens the copy in the editor: "Kelp forest vocabulary (copy)"');
  ok((await T.locator('.ed-card').count()) === 10 && await T.isChecked('[data-ed=quiz][data-i="0"]') && (await T.inputValue('[data-ed=es][data-i="0"]')).startsWith('La parte') && (await T.inputValue('[data-ed=folder]')) === 'Marine Biology',
    'copy has all 10 cards, quiz ticks, translations and folder');
  let d = await db();
  const copyId = d.sheets.Sets.slice(1).find(r => r[1] === 'Kelp forest vocabulary (copy)')[0];
  const copyHold = d.sheets.Cards.slice(1).find(r => r[0] === copyId && r[3] === 'Holdfast');
  ok(copyHold[5] && copyHold[5] !== imgId && d.sheets.Images.slice(1).some(r => r[0] === copyHold[5] && r[1] === copyId), 'picture copied for the new set (its own copy)');
  ok(!d.sheets.Assign.slice(1).some(r => r[1] === copyId), 'copy is not assigned to any class yet');
  await T.fill('[data-ed=title]', 'Kelp quiz Period 4'); await T.click('text=💾 Save set'); await T.waitForSelector('.list-row:has-text("Kelp quiz Period 4")');
  ok(true, 'renamed copy saved');

  // ---- student: missed cards + translations ----
  const M = await open('maria');
  ok(/2 to review/.test(await M.locator('.set-tile:has-text("Kelp")').innerText()), 'home tile: "📌 2 to review"');
  await M.click('.set-tile:has-text("Kelp")'); await M.waitForSelector('.fc-card');
  ok(/Missed cards \(2\)/.test(await M.locator('[data-act=pool][data-v=m]').innerText()), 'study switch has "📌 Missed cards (2)"');
  await M.click('[data-act=pool][data-v=m]');
  ok((await M.locator('.count').innerText()) === '1 / 2', 'missed pool: 2 cards');
  await M.click('[data-l=es]'); await M.click('.fc-card');
  ok(/Español:/.test(await M.locator('.fc-card').innerText()), 'Spanish chosen: flashcard definition shows the Spanish line');
  ok(await M.locator('.fc-nav [data-say][data-lang=es]').count() === 1, 'read-aloud button for the Spanish line');
  await M.click('[data-l=vi]');
  ok(/Tiếng Việt:/.test(await M.locator('.fc-card').innerText()), 'Vietnamese chosen: Vietnamese line shows');
  ok((await M.locator('.card-list .trans').count()) === 3, 'card list shows the 3 Vietnamese translations');
  await M.click('[data-l=en]');
  ok((await M.locator('.trans').count()) === 0, 'English: no translation lines');
  // learn in missed pool: right answer takes a card off the list
  const stipe = await cardId('Stipe'), blade = await cardId('Blade');
  await M.click('[data-act=mode][data-m=learn]'); await M.click('[data-act=lnSet][data-k=typing][data-v="0"]');
  if (await M.locator('[data-act=lnReset]').count()) await M.click('[data-act=lnReset]'); // both missed cards were already mastered: start over
  const map = await M.evaluate(() => { const m = {}; window.__demoDB().sheets.Cards.slice(1).forEach(r => { m[r[3]] = r[4]; m[r[4]] = r[3]; }); return m; });
  for (let i = 0; i < 3; i++) {
    if (!(await M.locator('.q-prompt > .txt').count())) break;
    const pr = (await M.locator('.q-prompt > .txt').first().innerText()).trim();
    const opts = M.locator('.opt'); const n = await opts.count();
    for (let k = 0; k < n; k++) if ((await opts.nth(k).locator('.txt').innerText()).trim() === map[pr]) { await opts.nth(k).click(); break; }
    await M.click('#lnCont');
  }
  await sleep(3800);
  let miss = await missOf('maria');
  ok((miss[stipe] || 0) + (miss[blade] || 0) < 3, 'right answers lowered the missed counts on the server: ' + JSON.stringify(miss));
  // quick check miss → +1
  const before = await missOf('maria');
  await M.click('[data-act=mode][data-m=test]'); await M.click('[data-act=qcStart]');
  const pr = (await M.locator('.q-prompt > .txt').first().innerText()).trim();
  const opts = M.locator('.opt'); const n = await opts.count();
  for (let k = 0; k < n; k++) if ((await opts.nth(k).locator('.txt').innerText()).trim() !== map[pr]) { await opts.nth(k).click(); break; }
  await M.click('[data-act=qcClose]'); await sleep(3800);
  const after = await missOf('maria');
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  ok(sum(after) === sum(before) + 1, 'a miss in Quick check adds 1 to missed cards (' + sum(before) + ' → ' + sum(after) + ')');

  // ---- text size ----
  await M.click('[data-act=size][data-d="1"]');
  ok((await M.evaluate(() => document.documentElement.style.fontSize)) === '19px', 'A+ makes text bigger (19px)');
  await M.reload(); await M.waitForSelector('main:not(:has-text("Loading"))');
  ok((await M.evaluate(() => document.documentElement.style.fontSize)) === '19px', 'text size remembered after reload');
  await M.click('[data-act=size][data-d="-1"]'); await M.click('[data-act=size][data-d="-1"]');
  ok((await M.evaluate(() => document.documentElement.style.fontSize)) === '15px' && await M.locator('[data-act=size][data-d="-1"]').isDisabled(), 'A− down to the smallest (15px), then disabled');
  await M.click('[data-act=size][data-d="1"]');
  ok(await M.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');

  // ---- live participation ----
  await T.click('[data-act=tTab][data-v=classes]'); await T.click('.list-row:has-text("Marine Biology") >> text=Open'); await T.waitForSelector('table.report');
  await T.click('[data-act=liveSetup]'); await T.check('[data-form=liveSetup] input[name=period][value="2"]');
  await T.selectOption('[data-form=liveSetup] select[name=pool]', 'all');
  await T.click('[data-form=liveSetup] button[type=submit]'); await T.waitForSelector('.live-join');
  const code = (await db()).sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[2];
  const Sam = await open('e-sam'); await Sam.evaluate((c) => new Promise(r => google.script.run.withSuccessHandler(r).joinClass(c, 'Sam', '2')), code);
  await M.screenshot({ path: '/tmp/claude-0/m-before-live.png' });
  await M.goto(URL + '#as=maria'); await M.reload(); await M.waitForSelector('[data-act=goLive]'); await M.click('[data-act=goLive]');
  await Sam.reload(); await Sam.waitForSelector('[data-act=goLive]'); await Sam.click('[data-act=goLive]');
  await T.waitForFunction(() => (document.querySelector('.live-count') || {}).textContent === '2', null, { timeout: 8000 });
  await T.click('[data-act=liveTeams]'); await T.waitForSelector('.team-card'); await T.click('[data-act=liveGo]'); await T.waitForSelector('.race.big');
  const classId = (await db()).sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[0];
  const g = await T.evaluate((id) => { window.__demoSync(); window._cache = {}; return liveGet_(id); }, classId);
  const tm = g.teams[0], holder = Object.keys(tm.q.holders).find(e => tm.q.holders[e].includes(tm.q.right));
  const wrongBy = Object.keys(tm.q.holders).find(e => tm.q.holders[e].some(x => x !== tm.q.right));
  const wrongI = tm.q.holders[wrongBy].find(x => x !== tm.q.right), missedCard = tm.q.card;
  const pageOf = e => e.startsWith('maria') ? M : Sam;
  await pageOf(wrongBy).click(`.live-opt[data-q="${tm.q.qid}"][data-i="${wrongI}"]`); await sleep(2800);
  const before2 = (await missOf(wrongBy.split('@')[0]))[missedCard] || 0;
  await T.click('[data-act=liveEnd]'); await T.click('[data-act=confirmYes]'); await T.waitForSelector('.live-win');
  await T.click('summary:has-text("Answers per student")');
  ok(/Wrong/.test(await T.locator('details:has-text("Answers per student") table').innerText()) && (await T.locator('details:has-text("Answers per student") tbody tr').count()) === 2, 'projector: "Answers per student" table lists both players (incl. 0/0)');
  d = await db();
  ok(d.sheets['Live players'] && d.sheets['Live players'].length === 3 && d.sheets['Live players'].slice(1).some(r => r[8] === '1'), '"Live players" tab: both players, one with 1 wrong');
  const after2 = (await missOf(wrongBy.split('@')[0]))[missedCard] || 0;
  ok(after2 === before2 + 1, 'live-game miss added to that student\'s missed cards (' + before2 + ' → ' + after2 + ')');
  await T.screenshot({ path: path.join(__dirname, 'shot-participation.png'), fullPage: true });

  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
