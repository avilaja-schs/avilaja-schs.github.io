// v4 tests: live team game with a teacher projector + several student "phones" (tabs).
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, 'demo.html');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const errors = [];
  const open = async (who, phone) => {
    const p = await ctx.newPage();
    if (phone) await p.setViewportSize({ width: 390, height: 844 });
    p.on('pageerror', e => errors.push(who + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(who + ': ' + m.text()); });
    await p.goto(URL + '#as=' + who); await p.waitForSelector('main:not(:has-text("Loading"))'); await p.waitForTimeout(200);
    return p;
  };
  const T = await open('teacher');
  await T.evaluate(() => window.__demoReset()); await T.reload(); await T.waitForSelector('h1:has-text("Teacher dashboard")');
  ok(/version 12 · server v12 match/.test(await T.locator('#foot').innerText()), 'footer version 12 match ✓');
  const state = (classId) => T.evaluate((id) => { window.__demoSync(); window._cache = {}; return liveGet_(id); }, classId);
  const classId = await T.evaluate(() => window.__demoDB().sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[0]);
  const code = await T.evaluate(() => window.__demoDB().sheets.Classes.slice(1).find(r => r[1] === 'Marine Biology')[2]);

  // three more Period 2 students join the class
  const extra = ['sam', 'lin', 'ivy'];
  for (const s of extra) {
    const p = await open('e-' + s);
    await p.evaluate(([c, n]) => new Promise(r => google.script.run.withSuccessHandler(r).joinClass(c, n, '2')), [code, s[0].toUpperCase() + s.slice(1)]);
    await p.close();
  }

  // teacher starts a game for Period 2
  await T.click('.list-row:has-text("Marine Biology") >> text=Open'); await T.waitForSelector('table.report');
  await T.click('[data-act=liveSetup]');
  await T.check('[data-form=liveSetup] input[name=period][value="2"]');
  await T.selectOption('[data-form=liveSetup] select[name=goal]', '6');
  await T.selectOption('[data-form=liveSetup] select[name=teamSize]', '2');
  await T.click('[data-form=liveSetup] button[type=submit]');
  await T.waitForSelector('.live-join');
  ok(/Period 2/.test(await T.locator('.live-sub').innerText()), 'projector shows the game is for Period 2');

  // students open the live screen
  const names = ['maria', 'e-sam', 'e-lin', 'e-ivy'];
  const S = {};
  for (const n of names) { S[n] = await open(n, true); await S[n].click('[data-act=goLive]'); }
  for (const n of names) await S[n].waitForSelector('h2:has-text("You\'re in")', { timeout: 8000 });
  ok(true, '4 Period 2 students see "You\'re in!"');
  const bao = await open('bao', true); await bao.click('[data-act=goLive]');
  await bao.waitForSelector('text=This live game is for Period 2', { timeout: 8000 });
  ok(true, 'Period 1 student (Bao) is told the game is for Period 2');
  await T.waitForFunction(() => document.querySelector('.live-count') && document.querySelector('.live-count').textContent === '4', null, { timeout: 8000 });
  ok(true, 'projector counts 4 students joined');

  // teams
  await T.click('[data-act=liveTeams]');
  await T.waitForSelector('.team-card');
  ok((await T.locator('.team-card').count()) === 2, 'teams of 2 → 2 teams');
  for (const n of names) await S[n].waitForSelector('.live-team', { timeout: 8000 });
  const teamOf = {};
  for (const n of names) teamOf[n] = (await S[n].locator('.live-team h2').innerText()).trim();
  const teamNames = [...new Set(Object.values(teamOf))];
  ok(teamNames.length === 2, 'each student sees their team: ' + JSON.stringify(teamOf));
  const mates = (await S.maria.locator('.live-mates').innerText()).trim();
  ok(mates.length > 0 && mates !== '—', 'Maria sees her teammate: ' + mates);

  // start
  await T.click('[data-act=liveGo]');
  for (const n of names) await S[n].waitForSelector('.live-prompt', { timeout: 8000 });
  ok(true, 'game started: every phone shows a question');
  let g = await state(classId);
  for (const tm of g.teams) {
    const prompts = []; let union = [];
    for (const n of names) {
      if (teamOf[n] !== tm.name) continue;
      prompts.push((await S[n].locator('.live-prompt .txt').innerText()).trim());
      union = union.concat(await S[n].locator('.live-opt .txt').allInnerTexts());
    }
    ok(new Set(prompts).size === 1 && prompts[0] === tm.q.prompt, tm.name + ': teammates see the same question');
    ok(union.length === tm.q.opts.length && new Set(union).size === union.length && union.includes(tm.q.opts[tm.q.right]),
      tm.name + ': choices split across phones, no repeats, right answer on exactly one phone (' + union.length + ' choices)');
  }

  // helper: the phone that holds the right (or a wrong) answer for a team
  const emailOf = { maria: 'maria@student.example.org', 'e-sam': 'sam@student.example.org', 'e-lin': 'lin@student.example.org', 'e-ivy': 'ivy@student.example.org' };
  async function answer(teamName, right) {
    const g = await state(classId); const tm = g.teams.find(t => t.name === teamName);
    for (const n of names) {
      const idxs = tm.q.holders[emailOf[n]] || [];
      const i = right ? (idxs.includes(tm.q.right) ? tm.q.right : -1) : idxs.find(x => x !== tm.q.right);
      if (i == null || i < 0) continue;
      await S[n].waitForSelector(`.live-opt[data-q="${tm.q.qid}"][data-i="${i}"]:not(:disabled)`, { timeout: 8000 });
      await S[n].click(`.live-opt[data-q="${tm.q.qid}"][data-i="${i}"]`);
      for (let k = 0; k < 30; k++) { const g2 = await state(classId); const t2 = g2.teams.find(t => t.name === teamName); if (g2.phase !== 'play' || !t2.q || t2.q.qid !== tm.q.qid) break; await sleep(100); }
      return n;
    }
    return null;
  }
  const A = teamNames[0], B = teamNames[1];
  await answer(A, true); await answer(A, true);
  await sleep(400);
  g = await state(classId);
  ok(g.teams.find(t => t.name === A).score === 2, A + ' has 2 points after 2 right answers');
  const who = await answer(A, false);
  await sleep(400);
  g = await state(classId);
  ok(g.teams.find(t => t.name === A).score === 0, 'wrong answer → back to 0 (picked by ' + who + ')');
  const mate = names.find(n => teamOf[n] === A && n !== who);
  await S[mate].waitForSelector('.live-flash.bad', { timeout: 8000 });
  ok(/Right answer/.test(await S[mate].locator('.live-flash').innerText()), 'teammate sees red "was wrong" + right answer');
  // double tap on the same question: only one counts
  g = await state(classId);
  const tmA = g.teams.find(t => t.name === A), qid = tmA.q.qid;
  const r1 = await T.evaluate(([c, q, i, e]) => { window.__demoEmail = e; window._cache = {}; try { liveAnswer(c, q, i); return liveAnswer(c, q, i); } finally { window.__demoEmail = null; window.__demoPersist(); } },
    [classId, qid, tmA.q.right, Object.keys(tmA.q.holders).find(e => tmA.q.holders[e].includes(tmA.q.right))]);
  g = await state(classId);
  ok(g.teams.find(t => t.name === A).score === 1, 'two taps on the same question count once');
  // someone leaves: holder marked away → teammate's phone gets a fresh question without them
  const tmB = g.teams.find(t => t.name === B);
  const holderB = Object.keys(tmB.q.holders).find(e => tmB.q.holders[e].includes(tmB.q.right));
  const mateB = names.find(n => teamOf[n] === B && emailOf[n] !== holderB);
  const holderPage = names.find(n => emailOf[n] === holderB);
  await S[holderPage].evaluate(() => { location.hash = ''; }); await S[holderPage].goto('about:blank');
  await T.evaluate(([gid, e]) => { window.__demoSync(); window.__demoDB().cache['seen:' + gid + ':' + e].v = String(Date.now() - 60000); window.__demoPersist(); }, [g.gameId, holderB]);
  await sleep(3500);
  g = await state(classId);
  const tmB2 = g.teams.find(t => t.name === B);
  ok(tmB2.q.qid > tmB.q.qid && Object.keys(tmB2.q.holders).length === 1 && tmB2.q.holders[emailOf[mateB]].includes(tmB2.q.right),
    'teammate left → team gets a new question with all choices on the phone still here');
  S[holderPage] = await open(holderPage, true); await S[holderPage].click('[data-act=goLive]');

  // projector during play
  await T.waitForSelector('.race.big');
  ok((await T.locator('.race.big').count()) === 2, 'projector shows 2 race tracks');
  await T.screenshot({ path: path.join(__dirname, 'shot-live-projector.png') });
  await S.maria.screenshot({ path: path.join(__dirname, 'shot-live-phone.png') });
  ok(await S.maria.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'student play screen: no sideways scroll on phone');

  // race team A to 6
  await sleep(2700);
  for (let i = 0; i < 8; i++) {
    g = await state(classId); if (g.phase === 'done') break;
    await answer(A, true); await sleep(300);
  }
  g = await state(classId);
  ok(g.phase === 'done' && g.teams.find(t => t.id === g.winner).name === A, A + ' reaches 6 and wins');
  await T.waitForSelector('.live-win', { timeout: 8000 });
  ok((await T.locator('.live-win').innerText()).includes(A), 'projector shows winner: ' + await T.locator('.live-win').innerText());
  const winPhone = names.find(n => teamOf[n] === A), losePhone = names.find(n => teamOf[n] === B);
  await S[winPhone].waitForSelector('h2:has-text("Your team won")', { timeout: 8000 });
  await S[losePhone].waitForSelector('h2:has-text("win!")', { timeout: 8000 });
  ok(true, 'winners see "Your team won!", others see who won');
  const live = await T.evaluate(() => window.__demoDB().sheets.Live);
  ok(live && live.length === 3 && live.some(r => r[6] === 'yes'), 'results saved to the "Live" tab (2 teams, 1 winner)');
  await T.screenshot({ path: path.join(__dirname, 'shot-live-winner.png') });

  // play again with same teams, then kick, then close
  await T.click('[data-act=liveGo]'); await T.waitForSelector('.race.big');
  g = await state(classId);
  ok(g.phase === 'play' && g.teams.every(t => t.score === 0), 'play again: same teams, scores back to 0');
  await T.click('details summary:has-text("Students")');
  await T.locator('[data-act=liveKick]').first().click(); await sleep(600);
  g = await state(classId);
  ok(Object.keys(g.players).length === 3, 'teacher can take a student out');
  await T.click('[data-act=liveClose]'); await T.click('[data-act=confirmYes]');
  await T.waitForSelector('table.report');
  for (const n of ['maria']) await S[n].waitForSelector('text=No live game right now', { timeout: 10000 });
  ok(true, 'closing the game sends phones back to "No live game right now"');
  const denied = await S.maria.evaluate((c) => new Promise(r => google.script.run.withSuccessHandler(() => r('allowed')).withFailureHandler(e => r(e.message)).liveStart(c, {})), classId);
  ok(/Teacher only/.test(denied), 'students cannot start games');

  // demo robots: a full game with practice students
  for (const n of Object.keys(S)) await S[n].close(); await bao.close();
  await T.click('[data-act=liveSetup]');
  await T.selectOption('[data-form=liveSetup] select[name=goal]', '6');
  await T.click('[data-form=liveSetup] button[type=submit]'); await T.waitForSelector('.live-join');
  const msg = await T.evaluate(() => window.__demoBots());
  ok(/9 practice students/.test(msg), 'demo: practice students join');
  await T.waitForFunction(() => Number((document.querySelector('.live-count') || {}).textContent) >= 9, null, { timeout: 10000 });
  await T.click('[data-act=liveTeams]'); await T.waitForSelector('.team-card');
  ok((await T.locator('.team-card').count()) === 3, 'demo: 9 robots → 3 teams of 3');
  await T.click('[data-act=liveGo]');
  await T.waitForSelector('.live-win', { timeout: 90000 });
  ok(true, 'demo: robots play a whole game to a winner');
  await T.evaluate(() => clearInterval(window.__botTimer));

  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
