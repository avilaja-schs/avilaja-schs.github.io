// v6 tests: live game "Wheel of Altruism" (class wins or loses together).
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
  ok(/version 14 · server v14 match/.test(await T.locator('#foot').innerText()), 'footer version 12 match ✓');
  const classId = await T.evaluate(() => window.__demoDB().sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[0]);
  const code = await T.evaluate(() => window.__demoDB().sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[2]);
  const kids = ['ann', 'ben', 'cal', 'dee', 'eli', 'fay'];
  const email = k => k + '@student.example.org';
  // server calls as a student, from the teacher tab (fast)
  const as = (k, fn, ...args) => T.evaluate(([e, fn, args]) => { window.__demoSync(); window.__demoEmail = e; window._cache = {}; try { return window[fn](...args); } finally { window.__demoEmail = null; window._cache = {}; window.__demoPersist(); } }, [email(k), fn, args]);
  const state = () => T.evaluate((id) => { window.__demoSync(); window._cache = {}; return liveGet_(id); }, classId);
  const refresh = async () => { for (const k of kids) await as(k, 'livePoll'); };
  for (const k of kids) await as(k, 'joinClass', code, k[0].toUpperCase() + k.slice(1), '2');

  await T.click('.list-row:has-text("Marine Biology") >> text=Open'); await T.waitForSelector('table.report');
  await T.click('[data-act=liveSetup]');
  ok(await T.locator('#altBox').isHidden(), 'altruism rules hidden while Race is picked');
  await T.check('[data-form=liveSetup] input[name=mode][value=altruism]');
  ok(await T.locator('#altBox').isVisible(), 'picking Wheel of Altruism shows its rules');
  ok((await T.inputValue('[name=need]')) === '3' && (await T.inputValue('[name=minAll]')) === '5' && (await T.inputValue('[name=misses]')) === '4', 'defaults: 3 teams to the goal, everyone 5, 4 misses');
  await T.check('[data-form=liveSetup] input[name=period][value="2"]');
  await T.selectOption('[data-form=liveSetup] select[name=goal]', '6');
  await T.selectOption('[data-form=liveSetup] select[name=teamSize]', '2');
  await T.fill('[name=need]', '2'); await T.fill('[name=minAll]', '3'); await T.fill('[name=misses]', '3');
  await T.click('[data-form=liveSetup] button[type=submit]'); await T.waitForSelector('.live-join');
  ok(/Wheel of Altruism/.test(await T.locator('.live-sub').innerText()), 'projector explains the class goal: ' + (await T.locator('.live-sub').innerText()).slice(0, 120));
  // three students watch on their own Chromebooks
  const P = {}; for (const k of ['ann', 'ben', 'cal']) { P[k] = await open('e-' + k); await P[k].click('[data-act=goLive]'); }
  await refresh();
  await T.waitForFunction(() => (document.querySelector('.live-count') || {}).textContent === '6', null, { timeout: 8000 });
  await T.click('[data-act=liveTeams]'); await T.waitForSelector('.team-card');
  ok((await T.locator('.team-card').count()) === 3, '6 students, size 2 → 3 teams');
  await refresh();
  await T.click('[data-act=liveGo]'); await T.waitForSelector('.alt-status');
  ok(/0 \/ 2/.test(await T.locator('.alt-status').innerText()) && (await T.locator('.alt-status').innerText()).includes('misses left: 3'), 'projector status: 0/2 teams at goal, 3 misses left');
  ok((await T.locator('.race-min').count()) === 3, 'every race track shows the "at least 3" line');

  let g = await state();
  const holder = (tm) => Object.keys(tm.q.holders).find(e => tm.q.holders[e].includes(tm.q.right)).split('@')[0];
  async function answer(teamId, right) {
    await refresh(); const g = await state(); const tm = g.teams.find(t => t.id === teamId);
    if (!tm.q) return false;
    let who, i;
    if (right) { who = holder(tm); i = tm.q.right; }
    else { who = Object.keys(tm.q.holders).find(e => tm.q.holders[e].some(x => x !== tm.q.right)).split('@')[0]; i = tm.q.holders[email(who)].find(x => x !== tm.q.right); }
    await as(who, 'liveAnswer', classId, tm.q.qid, i); return true;
  }
  const [A, B, C] = g.teams.map(t => t.id);
  const teamOfKid = k => g.teams.find(t => t.members.includes(email(k))).id;
  for (let i = 0; i < 6; i++) await answer(A, true);
  g = await state();
  const tA = g.teams.find(t => t.id === A);
  ok(tA.score === 6 && tA.done && !tA.q, 'team A reaches 6 → done (stops)');
  ok(g.phase === 'play', 'game goes on: only 1 of 2 teams at the goal');
  const kidA = ['ann', 'ben', 'cal'].find(k => teamOfKid(k) === A);
  if (kidA) { await P[kidA].waitForSelector('h2:has-text("Your team reached 6")', { timeout: 8000 }); ok((await P[kidA].locator('.live-opt').count()) === 0, 'team A Chromebook: "Your team reached 6! Cheer on the other teams", no answer buttons'); }
  // a miss on team B
  await answer(B, true); await answer(B, true); await answer(B, false);
  g = await state();
  ok(g.misses === 1 && g.teams.find(t => t.id === B).score === 0, 'miss → team B back to 0, class misses 1');
  await T.waitForFunction(() => /misses left: 2/.test((document.querySelector('.alt-status') || {}).textContent || ''), null, { timeout: 8000 });
  ok(true, 'projector hearts: 2 misses left');
  const kidB = ['ann', 'ben', 'cal'].find(k => teamOfKid(k) === B);
  if (kidB) { await P[kidB].waitForSelector('.alt-left:has-text("2")', { timeout: 8000 }); ok(true, 'student Chromebook shows "Misses left for the whole class: 2"'); }
  for (let i = 0; i < 6; i++) await answer(B, true);
  g = await state();
  ok(g.teams.find(t => t.id === B).done && g.phase === 'play', '2 teams at 6, but team C is under 3 → not won yet');
  for (let i = 0; i < 3; i++) await answer(C, true);
  g = await state();
  ok(g.phase === 'done' && g.result === 'win', 'team C reaches 3 → the whole class wins');
  await T.waitForSelector('.live-win:has-text("whole class wins")', { timeout: 8000 });
  await T.screenshot({ path: path.join(__dirname, 'shot-alt-win.png') });
  await P.ann.waitForSelector('h2:has-text("whole class wins together")', { timeout: 8000 });
  ok(true, 'projector + Chromebooks show the class win');
  const live = await T.evaluate(() => window.__demoDB().sheets.Live);
  ok(live.filter(r => /Class won/.test(r[6])).length === 3, 'Live tab: 3 rows marked "Class won (Wheel of Altruism)"');

  // play again, lose on misses
  await refresh();
  await T.click('[data-act=liveGo]'); await T.waitForSelector('.race.big');
  g = await state();
  ok(g.misses === 0 && g.teams.every(t => t.score === 0 && !t.done), 'play again resets misses and teams');
  await answer(A, true); await answer(A, false); await answer(B, false);
  g = await state(); ok(g.phase === 'play' && g.misses === 2, '2 misses: still playing');
  await T.screenshot({ path: path.join(__dirname, 'shot-alt-play.png') });
  await P.ann.screenshot({ path: path.join(__dirname, 'shot-alt-student.png') });
  await answer(C, false);
  g = await state();
  ok(g.phase === 'done' && g.result === 'lose' && g.teams.every(t => !t.q), '3rd miss ends the game for everyone');
  await T.waitForSelector('.live-win:has-text("3 misses")', { timeout: 8000 });
  await P.ben.waitForSelector('h2:has-text("3 misses. The game is over for everyone")', { timeout: 8000 });
  ok(true, 'projector + Chromebooks show the loss');
  // race mode still works and is the default
  await T.click('[data-act=liveClose]'); await T.click('[data-act=confirmYes]'); await T.waitForSelector('table.report');
  await T.click('[data-act=liveSetup]');
  ok(await T.isChecked('[name=mode][value=race]'), 'Race is still the default mode');
  await T.click('[data-act=closeModal]');
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
