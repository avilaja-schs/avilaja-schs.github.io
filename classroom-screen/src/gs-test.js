// Runs Code.gs in Node with a fake Google Sheet.
const fs = require('fs'), vm = require('vm');
let pass = 0, fail = 0;
const check = (n, ok, info) => { ok ? pass++ : fail++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  ' + JSON.stringify(info))); };
function Sheet(name) {
  this.name = name; this.rows = []; this.maxCols = 26; this.hidden = false;
}
const chain = new Proxy({}, { get: (t, k) => () => chain });
Sheet.prototype = {
  getName() { return this.name; }, isSheetHidden() { return this.hidden; },
  getLastRow() { let n = 0; this.rows.forEach((r, i) => { if (r && r.some((v) => v !== '' && v != null)) n = i + 1; }); return n; },
  getLastColumn() { let n = 0; this.rows.forEach((r) => r && r.forEach((v, j) => { if (v !== '' && v != null) n = Math.max(n, j + 1); })); return n; },
  getMaxColumns() { return this.maxCols; }, insertColumnsAfter(a, n) { this.maxCols += n; },
  deleteRow(r) { this.rows.splice(r - 1, 1); },
  setFrozenRows() {}, setColumnWidth() {}, setColumnWidths() {},
  getRange(r, c, nr = 1, nc = 1) {
    const sh = this;
    if (c + nc - 1 > sh.maxCols) throw new Error('out of columns ' + (c + nc - 1) + '>' + sh.maxCols);
    const cell = (i, j) => ((sh.rows[r - 1 + i] || [])[c - 1 + j] ?? '');
    const rng = {
      getValues() { return Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cell(i, j))); },
      setValues(v) { v.forEach((row, i) => row.forEach((x, j) => { const R = (sh.rows[r - 1 + i] = sh.rows[r - 1 + i] || []); R[c - 1 + j] = x; })); return rng; },
      setValue(x) { return rng.setValues([[x]]); }, getValue() { return cell(0, 0); },
      clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const R = sh.rows[r - 1 + i]; if (R) R[c - 1 + j] = ''; } return rng; }
    };
    const px = new Proxy(rng, { get: (t, k) => (k in t ? (...a) => { const v = t[k](...a); return v === rng ? px : v; } : () => px) });
    return px;
  }
};
const sheets = [new Sheet('Period 1'), new Sheet('Period 2')];
let activeEmail = 'teacher@esuhsd.org';
const props = {};
const ctx = {
  SpreadsheetApp: { getActiveSpreadsheet: () => ({
    getSheets: () => sheets, getSheetByName: (n) => sheets.find((s) => s.name === n) || null,
    insertSheet: (n) => { const s = new Sheet(n); sheets.push(s); return s; }, getSpreadsheetTimeZone: () => 'America/Los_Angeles', getUrl: () => 'u' }) },
  Session: { getEffectiveUser: () => ({ getEmail: () => 'teacher@esuhsd.org' }), getActiveUser: () => ({ getEmail: () => activeEmail }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => (props[k] = v) }) },
  Utilities: { formatDate: () => '2026-12-21', getUuid: () => Math.random().toString(16).slice(2) + '-aaaa-bbbb' },
  ScriptApp: { getService: () => ({ getUrl: () => 'https://script.google.com/x/exec' }) },
  HtmlService: { createHtmlOutputFromFile: (f) => { const o = { file: f, append() { return o; }, setTitle() { return o; }, addMetaTag() { return o; }, getContent: () => '' }; return o; } },
  console
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../Code.gs', 'utf8'), ctx);
const run = (code) => vm.runInContext(code, ctx);

// Routing + privacy
check('teacher: plain link → Class Picker', run("doGet({parameter:{}}).file") === 'Index');
check('teacher: ?page=screen → Screen', run("doGet({parameter:{page:'screen'}}).file") === 'Screen');
check('teacher: ?page=vote → Vote', run("doGet({parameter:{page:'vote'}}).file") === 'Vote');
activeEmail = 'student@student.esuhsd.org';
check('student: plain link → Vote only', run("doGet({parameter:{}}).file") === 'Vote');
check('student: ?page=screen → Vote only', run("doGet({parameter:{page:'screen'}}).file") === 'Vote');
for (const fn of ["getGroupMaker('Period 1')", "getData(false)", "getScreenData()", "saveScreenItem('settings','{}')", "getScreenPic('x')", "saveGroupsSnapshot({cls:'a',groups:[]})", "getPollResults('x')", "setAbsent('Period 1',2,'a',true)", "saveSettings({})", "getAppUrl()"]) {
  let threw = false; try { run(fn); } catch (e) { threw = /Only the teacher/.test(e.message); }
  check('student blocked: ' + fn.split('(')[0], threw);
}
activeEmail = '';
let threw = false; try { run('getScreenData()'); } catch (e) { threw = true; }
check('unknown visitor (no email) blocked', threw);
activeEmail = 'teacher@esuhsd.org';

// Saving long text in pieces
const big = 'x'.repeat(100000) + 'END';
run(`saveScreenItem('class:Period 1', ${JSON.stringify(big)})`);
const d = run('getScreenData()');
check('100,000+ character board saved in pieces and read back', d.boards['Period 1'] === big, d.boards['Period 1'] && d.boards['Period 1'].length);
run(`saveScreenItem('class:Period 1', 'short')`);
check('shorter save replaces old pieces', run('getScreenData()').boards['Period 1'] === 'short');
run(`saveScreenItem('tpl:Lab day', '{"a":1}'); saveScreenItem('settings', '{"voteUrl":"v"}')`);
const d2 = run('getScreenData()');
check('templates + settings read back', d2.templates['Lab day'] === '{"a":1}' && d2.settings === '{"voteUrl":"v"}');
check('classes list skips _ tabs', JSON.stringify(d2.classes) === '["Period 1","Period 2"]', d2.classes);
threw = false; try { run(`saveScreenItem('evil', 'x')`); } catch (e) { threw = true; } check('unknown key refused', threw);
run(`deleteScreenItem('tpl:Lab day')`); check('delete template', !run('getScreenData()').templates['Lab day']);
const pic = 'data:image/jpeg;base64,' + 'A'.repeat(120000);
const id = run(`saveScreenPic(${JSON.stringify(pic)})`);
check('picture saved + read back', run(`getScreenPic(${JSON.stringify(id)})`) === pic);
threw = false; try { run(`saveScreenPic('javascript:alert(1)')`); } catch (e) { threw = true; } check('non-picture refused', threw);

// Groups snapshot
run(`saveGroupsSnapshot({cls:'Period 1',day:'2026-12-21',groups:[{label:'Group 1',names:['Ana','Ben']}],roles:['Protocol']})`);
run(`saveGroupsSnapshot({cls:'Period 1',day:'2026-12-21',groups:[{label:'Group 1',names:['Zed']}],roles:[]})`);
const g = run('getGroupsSnapshots()').groups;
check('groups snapshot: one row per class, newest wins', g['Period 1'].groups[0].names[0] === 'Zed' && sheets.find((s) => s.name === '_Groups').getLastRow() === 2);

// Polls
run(`openPoll({id:'p1',q:'Q?',opts:['A','B','C']})`);
activeEmail = 'student@student.esuhsd.org';
check('student sees open poll (no names)', JSON.stringify(run('getVotePoll()')) === '{"id":"p1","q":"Q?","opts":["A","B","C"]}');
run(`castVote('p1','dev1',0); castVote('p1','dev2',2); castVote('p1','dev1',1)`);
threw = false; try { run(`castVote('p1','dev3',7)`); } catch (e) { threw = true; } check('bad choice refused', threw);
activeEmail = 'teacher@esuhsd.org';
check('results: changed vote counted once', JSON.stringify(run(`getPollResults('p1',3)`)) === '[0,1,1]', run(`getPollResults('p1',3)`));
run(`openPoll({id:'p2',q:'Q2',opts:['A','B']})`);
check('new poll clears old votes', sheets.find((s) => s.name === '_Votes').getLastRow() === 1);
run('closePoll()');
activeEmail = 'student@student.esuhsd.org';
check('closed poll hidden from students', run('getVotePoll()') === null);
threw = false; try { run(`castVote('p2','dev1',0)`); } catch (e) { threw = /closed/.test(e.message); } check('vote on closed poll refused', threw);
// ---- Dec 29: make groups in Classroom Screen + fresh start once a day
activeEmail = 'teacher@esuhsd.org';
const p1 = sheets.find((s) => s.name === 'Period 1');
p1.rows = [['Student name', 'Absent?', 'Date'], ['Ana G.', false, ''], ['Ben T.', false, ''], ['Ana G.', false, '']];
delete props.freshDay;
const today = run('todayKey_()');
run(`setAbsent('Period 1', 3, 'Ben T.', true)`);
let gm = run(`getGroupMaker('Period 1')`);
check('group maker: students with today\'s absences', gm.students.length === 3 && gm.students[1].absent === true && gm.students[0].absent === false, gm.students);
let snapMade = run(`saveGroupsSnapshot({cls:'Period 1',day:'${today}',by:'screen',groups:[{label:'Group 1',names:['Ana G.','Ana G.'],keys:['Ana G.','Ana G. #2']}],roles:[]})`);
gm = run(`getGroupMaker('Period 1')`);
check('snapshot keeps student ids, who made it, and a time stamp', typeof snapMade === 'number' && gm.snapshot.by === 'screen' && gm.snapshot.made === snapMade && gm.snapshot.groups[0].keys[1] === 'Ana G. #2', gm.snapshot);
// fresh start: first open of the day clears absences, a second open the same day keeps them
let d1 = run('getData(true)');
check('first open of the day: everyone here (fresh start)', d1.cleared === true && !d1.classes[0].students.some((s) => s.absent));
run(`setAbsent('Period 1', 3, 'Ben T.', true)`);
let d2b = run('getData(true)');
check('second open the same day: absences kept', d2b.cleared === false && d2b.classes[0].students[1].absent === true);
delete props.freshDay;                                   // a new day…
run('getScreenData()');                                   // …Classroom Screen opened first
run(`setAbsent('Period 1', 3, 'Ben T.', true)`);
let d3 = run('getData(true)');
check('Classroom Screen opened first: Class Picker keeps that attendance', d3.cleared === false && d3.classes[0].students[1].absent === true);
console.log(`${pass}/${pass + fail} passed`);
