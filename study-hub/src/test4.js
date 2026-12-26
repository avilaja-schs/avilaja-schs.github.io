// v5 tests: live game "Students pick teams" on Chromebook-size screens.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } }); // typical Chromebook
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const errors = [];
  const open = async (who) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(who + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(who + ': ' + m.text()); });
    await p.goto(URL + '#as=' + who); await p.waitForSelector('main:not(:has-text("Loading"))'); return p; };
  const T = await open('teacher');
  await T.evaluate(() => window.__demoReset()); await T.reload(); await T.waitForSelector('h1:has-text("Teacher dashboard")');
  ok(/version 14 · server v14 match/.test(await T.locator('#foot').innerText()), 'footer version 12 match ✓');
  const classId = await T.evaluate(() => window.__demoDB().sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[0]);
  const code = await T.evaluate(() => window.__demoDB().sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[2]);
  const state = () => T.evaluate((id) => { window.__demoSync(); window._cache = {}; return liveGet_(id); }, classId);
  for (const s of ['sam', 'lin', 'ivy', 'zoe']) { const p = await open('e-' + s);
    await p.evaluate(([c, n]) => new Promise(r => google.script.run.withSuccessHandler(r).joinClass(c, n, '2')), [code, s[0].toUpperCase() + s.slice(1)]); await p.close(); }
  await T.click('.list-row:has-text("Marine Biology") >> text=Open'); await T.waitForSelector('table.report');
  await T.click('[data-act=liveSetup]');
  await T.check('[data-form=liveSetup] input[name=period][value="2"]');
  await T.selectOption('[data-form=liveSetup] select[name=teamSize]', '2');
  await T.selectOption('[data-form=liveSetup] select[name=goal]', '6');
  await T.click('[data-form=liveSetup] button[type=submit]'); await T.waitForSelector('.live-join');
  const names = ['maria', 'e-sam', 'e-lin', 'e-ivy'];
  const S = {};
  for (const n of names) { S[n] = await open(n); await S[n].click('[data-act=goLive]'); }
  for (const n of names) await S[n].waitForSelector('h2:has-text("You\'re in")', { timeout: 8000 });
  await T.waitForFunction(() => (document.querySelector('.live-count') || {}).textContent === '4', null, { timeout: 8000 });
  ok(await T.locator('[data-act=liveOpenPick]').isVisible(), 'projector has a "Students pick teams" button');
  await T.click('[data-act=liveOpenPick]');
  await T.waitForSelector('text=Students: tap a team');
  ok((await T.locator('.team-card').count()) === 2, '4 students, size 2 → 2 empty teams to pick from');
  for (const n of names) await S[n].waitForSelector('h2:has-text("Pick your team")', { timeout: 8000 });
  ok(true, 'every Chromebook shows "Pick your team"');
  const cards = (p) => p.locator('.team-card.pick');
  // Maria and Sam pick team 1 → full for the others
  await cards(S.maria).nth(0).click(); await S.maria.waitForSelector('.team-card.pick.mine');
  ok(/Your team/.test(await cards(S.maria).nth(0).innerText()), 'Maria picked team 1 (marked "Your team")');
  await sleep(2200);
  await cards(S['e-sam']).nth(0).click(); await S['e-sam'].waitForSelector('.team-card.pick.mine');
  await S['e-lin'].waitForFunction(() => document.querySelectorAll('.team-card.pick')[0].disabled, null, { timeout: 8000 });
  ok(/Full/.test(await cards(S['e-lin']).nth(0).innerText()), 'team 1 is full (2/2) and greyed out for Lin');
  // server refuses a full team even if someone tries
  let g = await state();
  const r = await S['e-lin'].evaluate(([c, t]) => new Promise(res => google.script.run.withSuccessHandler(res).livePick(c, t)), [classId, g.teams[0].id]);
  g = await state();
  ok(g.teams[0].members.length === 2 && !g.teams[0].members.includes('lin@student.example.org'), 'server also blocks joining a full team');
  // Lin picks team 2, Maria switches to team 2? team 2 has room for 1 more after Lin
  await cards(S['e-lin']).nth(1).click(); await S['e-lin'].waitForSelector('.team-card.pick.mine');
  g = await state();
  ok(g.teams.length === 2 || g.teams.length === 3, 'teams so far: ' + g.teams.map(t => t.members.length).join('/'));
  // Maria switches from team 1 to team 2 (fills it) → all full → a new team appears
  await sleep(2200);
  await cards(S.maria).nth(1).click();
  await S.maria.waitForFunction(() => document.querySelectorAll('.team-card.pick')[1].classList.contains('mine'), null, { timeout: 8000 });
  g = await state();
  ok(g.teams[0].members.length === 1 && g.teams[1].members.length === 2, 'Maria switched teams (team 1 now 1/2, team 2 now 2/2)');
  // teacher adds a team
  await T.waitForSelector('[data-act=liveAddTeam]'); const before = (await state()).teams.length;
  await T.click('[data-act=liveAddTeam]'); await sleep(500);
  ok((await state()).teams.length === before + 1, 'teacher "+ Add a team" works');
  await T.waitForSelector('text=Not picked yet (1)', { timeout: 8000 });
  ok(/Ivy/.test(await T.locator('text=Not picked yet').locator('..').innerText()), 'projector lists who has not picked (Ivy)');
  await T.screenshot({ path: path.join(__dirname, 'shot-pick-projector.png') });
  await S['e-ivy'].screenshot({ path: path.join(__dirname, 'shot-pick-chromebook.png') });
  // start: Ivy goes to the smallest team; empty teams removed
  await T.click('[data-act=liveGo]'); await T.waitForSelector('.race.big');
  g = await state();
  ok(g.phase === 'play' && g.teams.every(t => t.members.length > 0) && g.teams.length === 2, 'start: empty teams removed (' + g.teams.length + ' teams)');
  ok(g.players['ivy@student.example.org'].team && g.teams.every(t => t.members.length === 2), 'Ivy (did not pick) placed on the smallest team → 2 and 2');
  for (const n of names) await S[n].waitForSelector('.live-prompt', { timeout: 8000 });
  ok(true, 'game starts on every Chromebook');
  ok(await S.maria.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll at Chromebook size');
  // demo robots also pick
  for (const n of names) await S[n].close();
  await T.click('[data-act=liveClose]'); await T.click('[data-act=confirmYes]'); await T.waitForSelector('table.report');
  await T.click('[data-act=liveSetup]'); await T.click('[data-form=liveSetup] button[type=submit]'); await T.waitForSelector('.live-join');
  await T.evaluate(() => window.__demoBots());
  await T.waitForFunction(() => Number((document.querySelector('.live-count') || {}).textContent) >= 9, null, { timeout: 10000 });
  await T.click('[data-act=liveOpenPick]');
  await T.waitForSelector('text=Everyone has a team', { timeout: 20000 });
  g = await state();
  ok(g.teams.every(t => t.members.length <= 3), 'demo robots pick teams too, none over 3 (' + g.teams.map(t => t.members.length).join('/') + ')');
  await T.evaluate(() => clearInterval(window.__botTimer));
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
