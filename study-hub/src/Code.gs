/**
 * STUDY HUB - server code (Code.gs)
 * ------------------------------------------------------------------
 * A free, Quizlet-style study site for Mr. Avila's classes.
 * It lives inside a Google Sheet (Extensions -> Apps Script).
 * Everything is saved in tabs of that Sheet; missing tabs are created
 * automatically the first time the web app opens.
 *
 * WHO CAN DO WHAT
 *  - Teacher = the Sheet owner, plus any emails typed into the
 *    "_Settings" tab next to "teacherEmails" (comma separated).
 *    Teachers make classes, make/import study sets, assign sets and
 *    see everyone's progress.
 *  - Student = anyone else signed in with a school Google account.
 *    Students join a class with a code, study the sets assigned to
 *    that class, and their progress is saved under their email.
 *
 * v2 ADDED
 *  - Folders for sets (e.g. "Biology", "Marine Biology"): Sets.folder
 *  - Quiz cards: Cards.quiz = "1" for cards that are on the quiz.
 *    Test, Quick check and TEST PREP use only those cards.
 *  - Open / close dates per class (Assign.opens, Assign.closes, written like
 *    "2027-01-12T08:00" in the script's time zone: File > Project settings).
 *    Before "opens" students see "Opens ..."; after "closes" the set is hidden.
 *  - Report day (Assign.report = "2027-01-16"): late that day (after 11 PM)
 *    a copy of the class's progress on that set is saved as a new tab.
 *  - Pause button: close Study Hub for one class or all classes for N hours
 *    (_Settings "pause"). It turns back on by itself.
 *
 * v3 ADDED
 *  - One class per course (e.g. "Marine Biology") with periods inside it.
 *    Classes.periods = "1, 2"; students pick their period when they join
 *    (Members.period) and can change it later; the teacher can fix it too.
 *
 * v4 ADDED
 *  - Live game (team race like Quizlet Live). See the LIVE GAME section at the end.
 *
 * v5 ADDED
 *  - Live game "Students pick teams": students tap a team on their Chromebook;
 *    each team holds up to the team size; a new team is added when all are full.
 *
 * v11 ADDED
 *  - moveSetFolder(setId, from, to): drag a set from one folder to another.
 *
 * v10 ADDED
 *  - Hide / show classes in the teacher's own lists (_Settings "hiddenClasses").
 *    Students are not affected.
 *  - importSets(list): bulk import many sets at once (e.g. everything from Quizlet),
 *    each with its folders, classes, cards and optional pictures.
 *
 * v9 CHANGED
 *  - A set can be in several folders (Sets.folder = "Marine Biology, QL").
 *    Folder names are remembered in _Settings "folders" (so a new, empty folder stays).
 *  - saveSet can also set which classes get the set (s.classIds).
 *  - Teacher lists are sorted by student name (not by period).
 *
 * v8 CHANGED
 *  - The 36-hour close button is now on each class (dashboard row + class page);
 *    setPause takes one class id or a list of class ids.
 *
 * v7 ADDED
 *  - Cards.es / Cards.vi: optional Spanish / Vietnamese definition (teacher-written).
 *  - Missed cards: Progress data.miss = {cardId: count}; the page sends changes
 *    (missDelta) so live-game misses saved on the server are never overwritten.
 *    classReport returns the hardest cards per set (with counts per period).
 *  - duplicateSet(setId): copy of a set (cards, pictures, quiz ticks, folder).
 *  - Live game: right/wrong per student (projector + "Live players" tab);
 *    live misses are added to each student's missed cards.
 *
 * v6 ADDED
 *  - Live game mode "Wheel of Altruism" (the class wins or loses together):
 *    win when <need> teams reach the goal AND every team has at least <minAll>;
 *    every miss sends that team back to 0 and counts for the whole class;
 *    <misses> misses end the game for everyone. Teams that reach the goal stop.
 *
 * IMPORTANT: VERSION must match VERSION in Index.html.
 * The page footer shows "match ✓" when both files were updated.
 */
var VERSION = 14;

// Each tab and its header row (row 1). Order matters: it is the column order.
// New columns are only ever ADDED AT THE END, so older Sheets keep working
// (missing header names are filled in automatically).
var TABS = {
  '_Settings': ['key', 'value'],
  'Classes':   ['classId', 'name', 'code', 'created', 'archived', 'periods'],
  'Members':   ['classId', 'email', 'name', 'joined', 'period'],
  'Sets':      ['setId', 'title', 'description', 'termLang', 'defLang', 'updated', 'archived', 'folder', 'tags'],
  'Cards':     ['setId', 'cardId', 'order', 'term', 'definition', 'imageId', 'quiz', 'es', 'vi'],
  'Assign':    ['classId', 'setId', 'assigned', 'opens', 'closes', 'report', 'reported', 'hidden'],
  'Progress':  ['email', 'setId', 'updated', 'mastered', 'total', 'matchBest', 'testBest', 'prepPassed', 'data'],
  'Images':    ['imageId', 'setId', 'created', 'data'],
  'Streaks':   ['email', 'days', 'best']   // days = {"2027-01-12": 23, ...} cards practiced per day
};
var DAILY_GOAL = 20;          // cards a day for the streak (fixed, Jaime's choice)
var REVIEW_MAX = 20;          // cards in one "Review today" list
var REVIEW_GAPS = [1, 2, 4, 7, 14, 30];   // days until a card comes back, by box 1..6

var MAX_CARDS = 500;          // per set
var MAX_TEXT = 2000;          // characters per term / definition
var MAX_IMAGE_CHARS = 49000;  // a Sheet cell holds 50,000 characters max

/* ================================================================
 * WEB APP ENTRY
 * ================================================================ */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Study Hub')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ================================================================
 * SHEET HELPERS
 * Every value is stored as plain text, so a term like "1/2" never
 * turns into a date and "=..." never turns into a formula.
 * ================================================================ */
var _cache = {}; // rows read during ONE request (Apps Script starts fresh each request)

function tab_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    var head = TABS[name];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
    if (name === '_Settings') {
      sh.getRange(2, 1, 1, 2).setNumberFormat('@').setValues([['teacherEmails', '']]);
    }
  } else if (!_cache['_head_' + name]) {
    // Older Sheet (from an earlier version)? Add any missing header names at the end.
    var head2 = TABS[name], have = sh.getRange(1, 1, 1, head2.length).getValues()[0];
    if (head2.some(function (h, i) { return have[i] !== h; })) {
      sh.getRange(1, 1, 1, head2.length).setValues([head2]).setFontWeight('bold');
    }
  }
  _cache['_head_' + name] = 1;
  return sh;
}

// Read a whole tab as a list of objects: {_row: 2, classId: '...', name: '...'}
function rows_(name) {
  if (_cache[name]) return _cache[name];
  var sh = tab_(name), head = TABS[name], out = [];
  var n = sh.getLastRow() - 1;
  if (n > 0) {
    var vals = sh.getRange(2, 1, n, head.length).getValues();
    for (var i = 0; i < vals.length; i++) {
      var o = { _row: i + 2 };
      for (var j = 0; j < head.length; j++) o[head[j]] = vals[i][j] === null ? '' : String(vals[i][j]);
      out.push(o);
    }
  }
  _cache[name] = out;
  return out;
}

function toArr_(name, o) {
  return TABS[name].map(function (k) {
    var v = o[k];
    return (v === undefined || v === null) ? '' : String(v);
  });
}

function add_(name, o) {
  var sh = tab_(name), head = TABS[name];
  var r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, head.length).setNumberFormat('@').setValues([toArr_(name, o)]);
  delete _cache[name]; if (name === 'Cards') cardsChanged_(); if (name === 'Progress') delete _cache._myProg;
}

function update_(name, o) {
  tab_(name).getRange(o._row, 1, 1, TABS[name].length).setNumberFormat('@').setValues([toArr_(name, o)]);
  delete _cache[name]; if (name === 'Cards') cardsChanged_(); if (name === 'Progress') delete _cache._myProg;
}

// Replace ALL data rows of a tab with a new list (one fast write instead of many small ones).
function rewrite_(name, objs) {
  var sh = tab_(name), head = TABS[name];
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, head.length).clearContent();
  if (objs.length) {
    sh.getRange(2, 1, objs.length, head.length).setNumberFormat('@')
      .setValues(objs.map(function (o) { return toArr_(name, o); }));
  }
  delete _cache[name]; if (name === 'Cards') cardsChanged_(); if (name === 'Progress') delete _cache._myProg;
}

// Add many rows at the end of a tab in one write (does not read the tab first).
function append_(name, objs) {
  if (!objs.length) return;
  var sh = tab_(name), head = TABS[name];
  sh.getRange(sh.getLastRow() + 1, 1, objs.length, head.length).setNumberFormat('@')
    .setValues(objs.map(function (o) { return toArr_(name, o); }));
  delete _cache[name]; if (name === 'Cards') cardsChanged_(); if (name === 'Progress') delete _cache._myProg;
}

/* ---------- SPEED: the Cards tab can have 20,000+ rows. Never read all of it when one set is needed. ---------- */
// Column A (setId) of every card row, read once per request (small and fast).
function cardSetCol_() {
  if (_cache._setCol) return _cache._setCol;
  var sh = tab_('Cards'), n = sh.getLastRow() - 1;
  return (_cache._setCol = n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(function (r) { return String(r[0]); }) : []);
}
// Row numbers (in the Sheet) of one set's cards, grouped into runs of rows next to each other.
function cardRuns_(setId) {
  var col = cardSetCol_(), runs = [], cur = null;
  for (var i = 0; i < col.length; i++) {
    if (col[i] !== setId) { cur = null; continue; }
    if (cur && cur.end === i + 1) cur.end = i + 2; else { cur = { start: i + 2, end: i + 3 }; runs.push(cur); }
  }
  return runs;   // end is one past the last row
}
// All cards of one set (full rows), read only where that set's rows are.
function cardsOf_(setId) {
  _cache._cardsOf = _cache._cardsOf || {};
  if (_cache._cardsOf[setId]) return _cache._cardsOf[setId];
  var sh = tab_('Cards'), head = TABS.Cards, out = [];
  cardRuns_(setId).forEach(function (r) {
    sh.getRange(r.start, 1, r.end - r.start, head.length).getValues().forEach(function (v, k) {
      var o = { _row: r.start + k }; head.forEach(function (h, j) { o[h] = v[j] === null ? '' : String(v[j]); });
      if (o.setId === setId) out.push(o);
    });
  });
  return (_cache._cardsOf[setId] = out);
}
function cardIdsOf_(setId) { return cardsOf_(setId).map(function (c) { return c.cardId; }); }
// Replace one set's cards: remove its old rows (whole runs at once), add the new ones at the end.
function replaceSetCards_(setId, newRows) {
  var sh = tab_('Cards');
  cardRuns_(setId).sort(function (a, b) { return b.start - a.start; }).forEach(function (r) { sh.deleteRows(r.start, r.end - r.start); });
  cardsChanged_();
  append_('Cards', newRows || []);
}
// Card counts and quiz counts per set: read 2 small columns, keep for 6 hours (cleared when cards change).
function cardStats_() {
  if (_cache._stats) return _cache._stats;
  tab_('Cards');   // also adds any missing header names on an older Sheet
  var cache = CacheService.getScriptCache(), hit = null;
  try { hit = cache.get('cardStats2'); } catch (e) {}
  if (hit) return (_cache._stats = JSON.parse(hit));
  var col = cardSetCol_(), sh = tab_('Cards'), n = col.length, counts = {}, quiz = {};
  var q = n ? sh.getRange(2, 7, n, 1).getValues() : [];
  col.forEach(function (sid, i) { if (!sid) return; counts[sid] = (counts[sid] || 0) + 1; if (String(q[i][0])) quiz[sid] = (quiz[sid] || 0) + 1; });
  var st = { counts: counts, quiz: quiz };
  try { var js = JSON.stringify(st); if (js.length < 90000) cache.put('cardStats2', js, 21600); } catch (e) {}
  return (_cache._stats = st);
}
// One student's Progress rows only (the Progress tab grows to thousands of rows with big JSON):
// read the small email + setId columns, then only that student's rows.
function myProgress_(email) {
  _cache._myProg = _cache._myProg || {};
  if (_cache._myProg[email]) return _cache._myProg[email];
  var sh = tab_('Progress'), head = TABS.Progress, n = sh.getLastRow() - 1, out = [];
  if (n > 0) {
    var rowsWanted = [];
    sh.getRange(2, 1, n, 1).getValues().forEach(function (r, i) { if (String(r[0]) === email) rowsWanted.push(i + 2); });
    var toObj = function (v, row) { var o = { _row: row }; head.forEach(function (h, j) { o[h] = v[j] === null ? '' : String(v[j]); }); return o; };
    if (rowsWanted.length && rowsWanted.length <= 8) {
      rowsWanted.forEach(function (row) { out.push(toObj(sh.getRange(row, 1, 1, head.length).getValues()[0], row)); });
    } else if (rowsWanted.length) {
      var a = rowsWanted[0], b = rowsWanted[rowsWanted.length - 1];
      sh.getRange(a, 1, b - a + 1, head.length).getValues().forEach(function (v, k) { if (String(v[0]) === email) out.push(toObj(v, a + k)); });
    }
  }
  return (_cache._myProg[email] = out);
}
function myProgressRow_(email, setId) { return myProgress_(email).filter(function (r) { return r.setId === setId; })[0]; }

function cardsChanged_() {
  delete _cache._setCol; delete _cache._cardsOf; delete _cache._stats; delete _cache.Cards;
  try { CacheService.getScriptCache().remove('cardStats2'); } catch (e) {}
}

// Pictures can be shared by several sets (copies, imports). The Images tab can hold many
// megabytes, so these helpers read only the small id columns, never the picture data.
function imageIndex_() {
  var sh = tab_('Images'), n = sh.getLastRow() - 1, out = [];
  if (n < 1) return out;
  sh.getRange(2, 1, n, 3).getValues().forEach(function (r, i) {
    out.push({ row: i + 2, imageId: String(r[0]), setId: String(r[1]), created: String(r[2]) });
  });
  return out;
}
// Remove pictures no card uses any more (plus pictures uploaded but never saved, after 1 day).
function cleanImages_() {
  var used = {}, csh = tab_('Cards'), cn = csh.getLastRow() - 1;
  if (cn > 0) csh.getRange(2, 6, cn, 1).getValues().forEach(function (r) { if (r[0]) used[String(r[0])] = 1; });
  var dayAgo = new Date(Date.now() - 86400000).toISOString();
  var drop = imageIndex_().filter(function (i) { return !used[i.imageId] && (i.setId || i.created < dayAgo); });
  if (!drop.length) return;
  var sh = tab_('Images');
  drop.sort(function (a, b) { return b.row - a.row; });   // bottom first so row numbers stay right
  drop.forEach(function (i) { sh.deleteRow(i.row); });
  delete _cache.Images;
}

function now_() { return new Date().toISOString(); }
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function clip_(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
function parse_(s) { try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; } }

// Writes wait for each other so two students saving at once cannot overwrite each other.
function locked_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ================================================================
 * WHO IS USING THE PAGE?
 * ================================================================ */
function setting_(key) {
  var r = rows_('_Settings').filter(function (x) { return x.key === key; })[0];
  return r ? String(r.value) : '';
}

function me_() {
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase().trim();
  var owner = String(Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  var teachers = setting_('teacherEmails').toLowerCase().split(/[\s,;]+/).filter(String);
  if (owner) teachers.push(owner);
  return { email: email, isTeacher: !!email && teachers.indexOf(email) >= 0 };
}
function needUser_() { var m = me_(); if (!m.email) throw new Error('NO_EMAIL'); return m; }
function needTeacher_() { var m = needUser_(); if (!m.isTeacher) throw new Error('Teacher only.'); return m; }

/* ================================================================
 * FIRST LOAD
 * ================================================================ */
function boot() {
  var m = me_();
  var out = { version: VERSION, email: m.email, isTeacher: m.isTeacher };
  if (!m.email) return out; // the page shows "sign in with your school account"
  if (m.isTeacher) {
    try { runDueReports_(); } catch (e) {} // backup in case the hourly check is off
    out.teacher = teacherData_();
    try { out.appUrl = ScriptApp.getService().getUrl(); } catch (e) { out.appUrl = ''; }
  }
  out.student = studentData_(m.email);
  return out;
}

function cardCounts_() { return cardStats_().counts; }

function summary_(p) {
  if (!p) return { mastered: 0, matchBest: '', testBest: '', prepPassed: false };
  return { mastered: Number(p.mastered) || 0, matchBest: p.matchBest, testBest: p.testBest, prepPassed: p.prepPassed === '1' };
}

/* ================================================================
 * TIME: open/close dates and the pause button
 * ================================================================ */
// "Now" as wall-clock text in the script's time zone, e.g. "2027-01-12T08:00".
// Open/close dates are stored the same way, so they compare as plain text.
function nowLocal_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm");
}

// Active pauses: { ALL: "2027-01-14T02:30:00.000Z", <classId>: "..." } (end times, UTC)
function pauses_() {
  var p = parse_(setting_('pause')), out = {}, now = Date.now();
  Object.keys(p).forEach(function (k) { if (Date.parse(p[k]) > now) out[k] = p[k]; });
  return out;
}
// When does the pause on this class end? '' = not paused.
function pausedUntil_(classId, pauses) {
  var a = pauses.ALL || '', b = pauses[classId] || '';
  return a > b ? a : b;
}
// "1, 2, 4" -> ['1', '2', '4'] (the periods students can pick for this class)
function periodsOf_(c) {
  return String((c && c.periods) || '').split(/[,;]+/).map(function (x) { return x.trim().slice(0, 10); }).filter(String).slice(0, 12);
}
// 'soon' (before opens), 'open', or 'closed' (after closes)
function assignState_(a, now) {
  if (a.opens && now < a.opens) return 'soon';
  if (a.closes && now >= a.closes) return 'closed';
  return 'open';
}

// What a student sees: their classes and the sets assigned to each.
// previewClassId (teacher only): what a brand-new student in that class would see.
function studentData_(email, previewClassId) {
  var mine = previewClassId ? [{ classId: previewClassId, name: 'Student preview', period: '' }]
    : rows_('Members').filter(function (r) { return r.email === email; });
  var ids = mine.map(function (r) { return r.classId; });
  var classes = rows_('Classes').filter(function (c) { return ids.indexOf(c.classId) >= 0 && !c.archived; });
  var sets = {};
  rows_('Sets').forEach(function (s) { if (!s.archived) sets[s.setId] = s; });
  var counts = cardCounts_();
  var prog = {};
  if (!previewClassId) myProgress_(email).forEach(function (p) { prog[p.setId] = p; });
  var assign = rows_('Assign'), now = nowLocal_(), pauses = pauses_();
  var today = nowLocal_().slice(0, 10);
  return {
    name: mine.length ? mine[mine.length - 1].name : '',
    streak: previewClassId || !streakRow_(email) ? streakInfo_({}, today) : streakInfo_(parse_(streakRow_(email).days), today, streakRow_(email).best),
    classes: classes.map(function (c) {
      var until = pausedUntil_(c.classId, pauses);
      var me = mine.filter(function (r) { return r.classId === c.classId; })[0] || {};
      return {
        classId: c.classId, name: c.name, pausedUntil: until, period: me.period || '', periods: periodsOf_(c),
        sets: until ? [] : assign.filter(function (a) { return a.classId === c.classId && sets[a.setId] && !a.hidden && assignState_(a, now) !== 'closed'; })
          .map(function (a) {
            var s = sets[a.setId], sum = summary_(prog[a.setId]);
            var pd = prog[a.setId] ? parse_(prog[a.setId].data) : {};
            return { setId: s.setId, title: s.title, description: s.description, folder: s.folder || '', count: counts[s.setId] || 0,
              due: assignState_(a, now) === 'open' ? dueCount_(pd, counts[s.setId] || 0, today) : 0,
              state: assignState_(a, now), opens: a.opens, closes: a.closes,
              missed: prog[a.setId] ? Object.keys(parse_(prog[a.setId].data).miss || {}).length : 0,
              mastered: sum.mastered, matchBest: sum.matchBest, testBest: sum.testBest, prepPassed: sum.prepPassed };
          })
      };
    })
  };
}

// Teacher's "Preview as student" button: the student home for one class. Nothing is saved.
function previewClass(classId) {
  needTeacher_();
  if (!rows_('Classes').some(function (c) { return c.classId === classId; })) throw new Error('Class not found.');
  return studentData_('', classId);
}

// Is the hourly report check on? (asking Google for triggers is slow, so remember it for 1 hour)
function autoReportsOn_() {
  var cache = CacheService.getScriptCache(), v = null;
  try { v = cache.get('autoRep'); } catch (e) {}
  if (v !== null) return v === '1';
  var on = false;
  try { on = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'hourlyCheck'; }); } catch (e) {}
  try { cache.put('autoRep', on ? '1' : '0', 3600); } catch (e) {}
  return on;
}

// What the teacher sees on the dashboard.
function teacherData_() {
  var members = rows_('Members'), st = cardStats_(), counts = st.counts, quiz = st.quiz;
  var auto = autoReportsOn_();
  return {
    now: nowLocal_(), autoReports: auto, pauses: pauses_(), folders: allFolders_(), hiddenClasses: hiddenClasses_(), tags: savedTags_(),
    classes: rows_('Classes').map(function (c) {
      return { classId: c.classId, name: c.name, code: c.code, archived: !!c.archived, periods: c.periods || '',
        students: members.filter(function (m) { return m.classId === c.classId; }).length };
    }),
    sets: rows_('Sets').map(function (s) {
      return { setId: s.setId, title: s.title, description: s.description, termLang: s.termLang || 'en', folder: s.folder || '',
        defLang: s.defLang || 'en', updated: s.updated, archived: !!s.archived, count: counts[s.setId] || 0, quiz: quiz[s.setId] || 0, tags: s.tags || '' };
    }),
    assign: rows_('Assign').map(function (a) {
      return { classId: a.classId, setId: a.setId, opens: a.opens, closes: a.closes, report: a.report, reported: a.reported, hidden: !!a.hidden };
    })
  };
}

/* ================================================================
 * STUDYING A SET (students and teacher)
 * ================================================================ */
// A student can open a set only if it is assigned to one of their classes that is
// not archived, not paused, and the set is between its open and close dates.
function canSee_(m, setId) {
  if (m.isTeacher) return true;
  var ids = rows_('Members').filter(function (r) { return r.email === m.email; }).map(function (r) { return r.classId; });
  var pauses = pauses_(), now = nowLocal_();
  var live = rows_('Classes').filter(function (c) { return ids.indexOf(c.classId) >= 0 && !c.archived && !pausedUntil_(c.classId, pauses); })
    .map(function (c) { return c.classId; });
  return rows_('Assign').some(function (a) { return a.setId === setId && !a.hidden && live.indexOf(a.classId) >= 0 && assignState_(a, now) === 'open'; });
}

// Pictures for one set, WITHOUT reading every picture in the Sheet (that tab can hold
// many megabytes after a big import): read the small id column first, then only the rows needed.
function imagesFor_(ids) {
  var out = {}; if (!ids.length) return out;
  var want = {}; ids.forEach(function (id) { want[id] = 1; });
  var sh = tab_('Images'), n = sh.getLastRow() - 1; if (n < 1) return out;
  var idCol = sh.getRange(2, 1, n, 1).getValues(), rowsNeeded = [];
  idCol.forEach(function (r, i) { if (want[String(r[0])]) rowsNeeded.push(i + 2); });
  if (!rowsNeeded.length) return out;
  // one read for the block that holds them (pictures of a set sit next to each other)
  var first = rowsNeeded[0], last = rowsNeeded[rowsNeeded.length - 1];
  if (last - first < rowsNeeded.length * 3 + 20) {
    var block = sh.getRange(first, 1, last - first + 1, 4).getValues();
    block.forEach(function (r) { if (want[String(r[0])]) out[String(r[0])] = String(r[3]); });
  } else {
    rowsNeeded.forEach(function (row) { var r = sh.getRange(row, 1, 1, 4).getValues()[0]; out[String(r[0])] = String(r[3]); });
  }
  return out;
}

function getSet(setId) {
  var m = needUser_();
  var set = rows_('Sets').filter(function (s) { return s.setId === setId; })[0];
  if (!set || (set.archived && !m.isTeacher) || !canSee_(m, setId)) throw new Error('This study set is not available.');
  var cards = cardsOf_(setId).slice()
    .sort(function (a, b) { return Number(a.order) - Number(b.order); })
    .map(function (c) { return { cardId: c.cardId, term: c.term, definition: c.definition, imageId: c.imageId, quiz: !!c.quiz, es: c.es || '', vi: c.vi || '' }; });
  var images = imagesFor_(cards.map(function (c) { return c.imageId; }).filter(String));
  var p = myProgressRow_(m.email, setId);
  // Name + class name for the TEST PREP certificate
  var mine = rows_('Members').filter(function (r) { return r.email === m.email; });
  var assigned = rows_('Assign').filter(function (a) { return a.setId === setId; }).map(function (a) { return a.classId; });
  var cls = rows_('Classes').filter(function (c) {
    return assigned.indexOf(c.classId) >= 0 && mine.some(function (r) { return r.classId === c.classId; });
  })[0];
  return {
    set: { setId: set.setId, title: set.title, description: set.description, termLang: set.termLang || 'en', defLang: set.defLang || 'en', folder: set.folder || '' },
    cards: cards, images: images, progress: p ? parse_(p.data) : {},
    name: mine.length ? mine[mine.length - 1].name : '', className: cls ? cls.name : '',
    period: cls ? (mine.filter(function (r) { return r.classId === cls.classId; })[0] || {}).period || '' : ''
  };
}

// Missed cards: add changes ({cardId: +1 or -1}) to the saved counts (0..99), drop deleted cards.
function addMiss_(old, delta, cardIds) {
  var out = {};
  cardIds.forEach(function (id) {
    var v = Math.max(0, Math.min(99, (Number((old || {})[id]) || 0) + (Number((delta || {})[id]) || 0)));
    if (v) out[id] = v;
  });
  return out;
}
// Save one student's progress on one set. Best scores are never lowered.
function saveProgress(setId, data) {
  var m = needUser_();
  if (!canSee_(m, setId)) throw new Error('This study set is not available.');
  data = data || {};
  return locked_(function () {
    var cardIds = cardIdsOf_(setId);
    var row = myProgressRow_(m.email, setId);
    var old = row ? parse_(row.data) : {};
    var learn = {};
    var src = data.learn || old.learn || {};
    cardIds.forEach(function (id) { var v = Number(src[id]); if (v > 0) learn[id] = Math.min(2, v); });
    var starred = (data.starred || old.starred || []).filter(function (id) { return cardIds.indexOf(id) >= 0; });
    var mb = [Number(old.matchBest), Number(data.matchBest)].filter(function (x) { return x > 0; });
    var tb = [Number(old.testBest), Number(data.testBest)].filter(function (x) { return x >= 0 && !isNaN(x); });
    var merged = {
      learn: learn, starred: starred,
      matchBest: mb.length ? Math.min.apply(null, mb) : '',
      testBest: tb.length ? Math.max.apply(null, tb) : '',
      prepPassed: !!(old.prepPassed || data.prepPassed),
      prepDate: old.prepDate || (data.prepPassed ? now_() : ''),
      miss: addMiss_(old.miss, data.missDelta, cardIds),
      sr: keepCards_(old.sr, cardIds)    // "Review today" schedule (changed only by saveReview)
    };
    var done = Math.max(0, Math.min(500, Math.round(Number(data.doneDelta) || 0)));
    if (done) addPractice_(m.email, done);
    var mastered = cardIds.filter(function (id) { return learn[id] === 2; }).length;
    var rec = {
      email: m.email, setId: setId, updated: now_(), mastered: mastered, total: cardIds.length,
      matchBest: merged.matchBest, testBest: merged.testBest, prepPassed: merged.prepPassed ? '1' : '',
      data: JSON.stringify(merged)
    };
    if (row) { rec._row = row._row; update_('Progress', rec); } else add_('Progress', rec);
    return merged;
  });
}

/* ================================================================
 * REVIEW TODAY + STREAKS
 * Each card a student reviews goes into a "box". Right = next box (comes back later:
 * 1, 2, 4, 7, 14, 30 days). Wrong = box 1 (comes back tomorrow). One daily list mixes
 * due cards from all open sets in a class: due first, then missed, then new cards.
 * ================================================================ */
function keepCards_(obj, cardIds) { var out = {}; (cardIds || []).forEach(function (id) { if (obj && obj[id]) out[id] = obj[id]; }); return out; }
function addDays_(day, n) { var d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
// card ids for the given sets only
function cardIdsBySet_(setIds) { var m = {}; (setIds || []).forEach(function (sid) { m[sid] = cardIdsOf_(sid); }); return m; }
// How many cards of one set would go in today's list (due + missed + new), at most REVIEW_MAX.
function dueCount_(pd, count, today) {
  var sr = pd.sr || {}, later = 0;
  Object.keys(sr).forEach(function (id) { if (sr[id].due > today) later++; });
  return Math.max(0, Math.min(REVIEW_MAX, count - later));
}
function streakRow_(email) { return rows_('Streaks').filter(function (r) { return r.email === email; })[0]; }
// Streak = days in a row (ending today, or yesterday if today's goal is not done yet) with DAILY_GOAL cards.
function streakInfo_(days, today, best) {
  var n = 0, d = (days[today] || 0) >= DAILY_GOAL ? today : addDays_(today, -1);
  while ((days[d] || 0) >= DAILY_GOAL && n < 400) { n++; d = addDays_(d, -1); }
  return { today: days[today] || 0, goal: DAILY_GOAL, streak: n, best: Math.max(n, Number(best) || 0) };
}
// Count cards practiced today (call inside locked_).
function addPractice_(email, n) {
  var today = nowLocal_().slice(0, 10), row = streakRow_(email), days = row ? parse_(row.days) : {};
  days[today] = (days[today] || 0) + n;
  var keep = {}; Object.keys(days).sort().slice(-60).forEach(function (k) { keep[k] = days[k]; });
  var info = streakInfo_(keep, today, row ? row.best : 0);
  var rec = { email: email, days: JSON.stringify(keep), best: info.best };
  if (row) { rec._row = row._row; update_('Streaks', rec); } else add_('Streaks', rec);
  return info;
}
function openSetsIn_(m, classId) {
  if (!rows_('Members').some(function (r) { return r.email === m.email && r.classId === classId; })) throw new Error('You are not in this class.');
  var c = rows_('Classes').filter(function (x) { return x.classId === classId && !x.archived; })[0];
  if (!c || pausedUntil_(classId, pauses_())) return [];
  var now = nowLocal_(), live = {};
  rows_('Sets').forEach(function (s) { if (!s.archived) live[s.setId] = s; });
  return rows_('Assign').filter(function (a) { return a.classId === classId && live[a.setId] && !a.hidden && assignState_(a, now) === 'open'; })
    .map(function (a) { return live[a.setId]; });
}
function getReview(classId) {
  var m = needUser_(), today = nowLocal_().slice(0, 10);
  var sets = openSetsIn_(m, classId), byId = {};
  sets.forEach(function (s) { byId[s.setId] = s; });
  var prog = {};
  myProgress_(m.email).forEach(function (p) { if (byId[p.setId]) prog[p.setId] = parse_(p.data); });
  var cardsBySet = {};
  sets.forEach(function (s) { var cs = cardsOf_(s.setId); if (cs.length) cardsBySet[s.setId] = cs; });
  var pool = [];
  Object.keys(cardsBySet).forEach(function (sid) {
    var pd = prog[sid] || {}, sr = pd.sr || {}, miss = pd.miss || {};
    cardsBySet[sid].forEach(function (c) {
      var r = sr[c.cardId];
      if (r && r.due > today) return;                        // not due yet
      var pri = r ? 0 : miss[c.cardId] ? 1 : 2;               // due, then missed, then new
      pool.push({ c: c, pri: pri, key: r ? r.due : '', rnd: Math.random() });
    });
  });
  pool.sort(function (a, b) { return a.pri - b.pri || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0) || a.rnd - b.rnd; });
  var pick = pool.slice(0, REVIEW_MAX);
  var cards = pick.map(function (x) {
    var c = x.c, same = cardsBySet[c.setId].filter(function (o) { return o.cardId !== c.cardId && o.definition !== c.definition; });
    if (same.length < 3) Object.keys(cardsBySet).forEach(function (sid) { if (sid !== c.setId) same = same.concat(cardsBySet[sid].filter(function (o) { return o.definition !== c.definition; }).slice(0, 6)); });
    var wrong = [];
    while (same.length && wrong.length < 3) { var k = Math.floor(Math.random() * same.length); if (wrong.indexOf(same[k].definition) < 0) wrong.push(same[k].definition); same.splice(k, 1); }
    return { setId: c.setId, setTitle: byId[c.setId].title, cardId: c.cardId, term: c.term, definition: c.definition, imageId: c.imageId, es: c.es || '', vi: c.vi || '',
      termLang: byId[c.setId].termLang || 'en', defLang: byId[c.setId].defLang || 'en', wrong: wrong, isNew: x.pri === 2 };
  });
  var row = streakRow_(m.email);
  return { cards: cards, images: imagesFor_(cards.map(function (c) { return c.imageId; }).filter(String)),
    streak: streakInfo_(row ? parse_(row.days) : {}, today, row ? row.best : 0) };
}
// results: [{setId, cardId, ok}]
function saveReview(classId, results) {
  var m = needUser_(), today = nowLocal_().slice(0, 10);
  results = (results || []).slice(0, 60);
  return locked_(function () {
    var ok = {}; openSetsIn_(m, classId).forEach(function (s) { ok[s.setId] = 1; });
    var bySet = {};
    results.forEach(function (r) { if (ok[r.setId]) (bySet[r.setId] = bySet[r.setId] || []).push(r); });
    var ids = cardIdsBySet_(Object.keys(bySet)), counted = 0;
    Object.keys(bySet).forEach(function (sid) {
      var row = myProgressRow_(m.email, sid);
      var pd = row ? parse_(row.data) : {}, sr = pd.sr || {}, delta = {};
      bySet[sid].forEach(function (r) {
        if ((ids[sid] || []).indexOf(r.cardId) < 0) return;
        var box = sr[r.cardId] ? Number(sr[r.cardId].box) || 1 : 0;
        box = r.ok ? Math.min(REVIEW_GAPS.length, box + 1) : 1;
        sr[r.cardId] = { box: box, due: addDays_(today, r.ok ? REVIEW_GAPS[box - 1] : 1) };
        delta[r.cardId] = (delta[r.cardId] || 0) + (r.ok ? -1 : 1);
        counted++;
      });
      pd.sr = keepCards_(sr, ids[sid]); pd.miss = addMiss_(pd.miss, delta, ids[sid] || []);
      var learn = pd.learn || {}, mastered = (ids[sid] || []).filter(function (id) { return Number(learn[id]) === 2; }).length;
      var rec = row || { email: m.email, setId: sid, matchBest: '', testBest: '', prepPassed: '' };
      rec.updated = now_(); rec.mastered = mastered; rec.total = (ids[sid] || []).length; rec.data = JSON.stringify(pd);
      if (row) update_('Progress', rec); else add_('Progress', rec);
    });
    return { streak: counted ? addPractice_(m.email, counted) : streakInfo_({}, today) };
  });
}

/* ================================================================
 * JOINING A CLASS (students)
 * ================================================================ */
// Step 1: code + name. If the class has periods, the page then asks "What period?"
// and calls again with the period (error NEED_PERIOD carries the choices).
function joinClass(code, name, period) {
  var m = needUser_();
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  name = clip_(name, 60);
  if (!name) return { ok: false, error: 'NO_NAME' };
  var cls = rows_('Classes').filter(function (c) { return c.code === code && !c.archived; })[0];
  if (!code || !cls) return { ok: false, error: 'BAD_CODE' };
  var periods = periodsOf_(cls);
  period = clip_(period, 10);
  if (periods.length && periods.indexOf(period) < 0) return { ok: false, error: 'NEED_PERIOD', periods: periods, className: cls.name };
  locked_(function () {
    var row = rows_('Members').filter(function (r) { return r.classId === cls.classId && r.email === m.email; })[0];
    if (row) { row.name = name; row.period = period; update_('Members', row); }
    else add_('Members', { classId: cls.classId, email: m.email, name: name, joined: now_(), period: period });
  });
  return { ok: true, className: cls.name, student: studentData_(m.email) };
}

// A student changes their own period; the teacher can change anyone's (pass email).
function setPeriod(classId, period, email) {
  var m = needUser_();
  var who = m.email;
  if (email && email !== m.email) { needTeacher_(); who = String(email); }
  var cls = rows_('Classes').filter(function (c) { return c.classId === classId; })[0];
  if (!cls) throw new Error('Class not found.');
  period = clip_(period, 10);
  var periods = periodsOf_(cls);
  if (periods.length && periods.indexOf(period) < 0) throw new Error('Please pick one of the periods.');
  locked_(function () {
    var row = rows_('Members').filter(function (r) { return r.classId === classId && r.email === who; })[0];
    if (!row) throw new Error('Not in this class.');
    row.period = period; update_('Members', row);
  });
  return who === m.email && !m.isTeacher ? studentData_(m.email) : classReport(classId);
}

/* ================================================================
 * TEACHER: CLASSES
 * ================================================================ */
function newCode_() {
  var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0, 1 (easy to mix up)
  var used = rows_('Classes').map(function (c) { return c.code; }), code;
  do {
    code = '';
    for (var i = 0; i < 6; i++) code += abc.charAt(Math.floor(Math.random() * abc.length));
  } while (used.indexOf(code) >= 0);
  return code;
}

function saveClass(c) {
  needTeacher_();
  var name = clip_(c && c.name, 80);
  if (!name) throw new Error('Please type a class name.');
  locked_(function () {
    var row = c.classId && rows_('Classes').filter(function (x) { return x.classId === c.classId; })[0];
    var periods = c.periods == null ? null : periodsOf_({ periods: c.periods }).join(', ');
    if (row) { row.name = name; if (periods !== null) row.periods = periods; update_('Classes', row); }
    else add_('Classes', { classId: newId_(), name: name, code: newCode_(), created: now_(), archived: '', periods: periods !== null ? periods : '1, 2, 3, 4, 5, 6, 7' });
  });
  return teacherData_();
}

// Hide a class from the teacher's own lists (left side + dashboard). Students still see it.
function hiddenClasses_() { try { return JSON.parse(setting_('hiddenClasses') || '[]'); } catch (e) { return []; } }
function setClassHidden(classId, hidden) {
  needTeacher_();
  locked_(function () {
    var list = hiddenClasses_().filter(function (x) { return x !== classId; });
    if (hidden) list.push(classId);
    var row = rows_('_Settings').filter(function (x) { return x.key === 'hiddenClasses'; })[0];
    if (row) { row.value = JSON.stringify(list); update_('_Settings', row); } else add_('_Settings', { key: 'hiddenClasses', value: JSON.stringify(list) });
  });
  return teacherData_();
}

function setClassArchived(classId, archived) {
  needTeacher_();
  locked_(function () {
    var row = rows_('Classes').filter(function (x) { return x.classId === classId; })[0];
    if (row) { row.archived = archived ? '1' : ''; update_('Classes', row); }
  });
  return teacherData_();
}

// Delete a class for good (the page asks "Are you sure?" first).
// Removes: the class, its student list and which sets are given to it.
// NEVER removes study sets, cards, pictures or students' saved progress (progress belongs to
// student + set, so it comes back if the set is given to another class).
function deleteClass(classId) {
  needTeacher_();
  var found = false;
  locked_(function () {
    var not = function (r) { return r.classId !== classId; };
    var classes = rows_('Classes');
    found = classes.some(function (c) { return c.classId === classId; });
    if (!found) return;
    var setsBefore = rows_('Sets').length;
    rewrite_('Classes', classes.filter(not));
    rewrite_('Members', rows_('Members').filter(not));
    rewrite_('Assign', rows_('Assign').filter(not));
    var list = hiddenClasses_().filter(function (x) { return x !== classId; });
    var row = rows_('_Settings').filter(function (x) { return x.key === 'hiddenClasses'; })[0];
    if (row) { row.value = JSON.stringify(list); update_('_Settings', row); }
    if (rows_('Sets').length !== setsBefore) throw new Error('Stopped: sets changed while deleting the class.');
  });
  if (!found) throw new Error('Class not found.');
  if (pauses_()[classId]) savePauses_(function (p) { delete p[classId]; });
  return teacherData_();
}

function newClassCode(classId) {
  needTeacher_();
  locked_(function () {
    var row = rows_('Classes').filter(function (x) { return x.classId === classId; })[0];
    if (row) { row.code = newCode_(); update_('Classes', row); }
  });
  return teacherData_();
}

function removeMember(classId, email) {
  needTeacher_();
  locked_(function () {
    rewrite_('Members', rows_('Members').filter(function (r) { return !(r.classId === classId && r.email === email); }));
  });
  return classReport(classId);
}

function setAssigned(classId, setId, on) {
  needTeacher_();
  locked_(function () {
    var all = rows_('Assign');
    var has = all.some(function (a) { return a.classId === classId && a.setId === setId; });
    if (on && has) return; // already assigned: keep its dates
    var rest = all.filter(function (a) { return !(a.classId === classId && a.setId === setId); });
    if (on) rest.push({ classId: classId, setId: setId, assigned: now_() });
    rewrite_('Assign', rest);
  });
  return teacherData_();
}

// Sort students by name (A to Z). (Periods are shown in a column, not used for sorting.)
function byName_(a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : a.name.toLowerCase() > b.name.toLowerCase() ? 1 : 0; }

/* ---------- folders (a set can be in several) ---------- */
// "Marine Biology, QL" <-> ['Marine Biology', 'QL']
function folderList_(x) {
  var seen = {}, out = [];
  [].concat(x || []).join(',').split(',').forEach(function (f) {
    f = String(f).trim().slice(0, 60);
    if (f && !seen[f.toLowerCase()]) { seen[f.toLowerCase()] = 1; out.push(f); }
  });
  return out.slice(0, 10);
}
function savedFolders_() { var v = setting_('folders'); try { return folderList_(JSON.parse(v || '[]')); } catch (e) { return folderList_(v); } }
function saveFolders_(list) {
  var row = rows_('_Settings').filter(function (x) { return x.key === 'folders'; })[0];
  var v = JSON.stringify(folderList_(list));
  if (row) { row.value = v; update_('_Settings', row); } else add_('_Settings', { key: 'folders', value: v });
}
function allFolders_() {
  var list = savedFolders_();
  rows_('Sets').forEach(function (r) { if (!r.archived) list = list.concat(folderList_(r.folder)); });
  return folderList_(list).sort(function (a, b) { return a.localeCompare(b); });
}
// Drag and drop on the Study sets tab: take the set out of <from> (if given) and put it in <to>.
// to = '' or '~none' means "No folder" (just take it out of <from>).
function moveSetFolder(setId, from, to) {
  needTeacher_();
  to = to === '~none' ? '' : String(to || '').replace(/,/g, ' ').trim().slice(0, 60);
  locked_(function () {
    var row = rows_('Sets').filter(function (r) { return r.setId === setId; })[0];
    if (!row) throw new Error('Set not found.');
    var list = folderList_(row.folder).filter(function (f) { return f !== from; });
    if (!to && from === '~none') list = []; // dragged from "No folder" to "No folder": nothing changes
    if (to && list.indexOf(to) < 0) list.push(to);
    row.folder = list.join(', '); update_('Sets', row);
    if (to) saveFolders_(savedFolders_().concat([to]));
  });
  return teacherData_();
}
// "+ New folder" button in the set editor
// Tags (flags like "Marine Bio", "Bio", "Other") help the teacher find sets. Not shown to students.
function savedTags_() { var v = setting_('tags'); if (!v) return ['Marine Bio', 'Bio', 'Other']; try { return folderList_(JSON.parse(v)); } catch (e) { return folderList_(v); } }
function saveTags_(list) {
  var row = rows_('_Settings').filter(function (x) { return x.key === 'tags'; })[0];
  var v = JSON.stringify(folderList_(list));
  if (row) { if (row.value !== v) { row.value = v; update_('_Settings', row); } } else add_('_Settings', { key: 'tags', value: v });
}
function addTag(name) {
  needTeacher_();
  name = String(name || '').replace(/,/g, ' ').trim().slice(0, 40);
  if (!name) throw new Error('Please type a tag name.');
  locked_(function () { saveTags_(savedTags_().concat([name])); });
  return teacherData_();
}
// Keep a set in a class but hide it from students until the teacher shows it again.
function setAssignHidden(classId, setId, hidden) {
  needTeacher_();
  locked_(function () {
    var row = rows_('Assign').filter(function (a) { return a.classId === classId && a.setId === setId; })[0];
    if (!row) throw new Error('Give the set to this class first.');
    row.hidden = hidden ? '1' : ''; update_('Assign', row);
  });
  return teacherData_();
}

function addFolder(name) {
  needTeacher_();
  name = String(name || '').replace(/,/g, ' ').trim().slice(0, 60);
  if (!name) throw new Error('Please type a folder name.');
  locked_(function () { saveFolders_(savedFolders_().concat([name])); });
  return teacherData_();
}
// Progress table for one class: every student x every assigned set.
function classReport(classId) {
  needTeacher_();
  var cls = rows_('Classes').filter(function (c) { return c.classId === classId; })[0];
  if (!cls) throw new Error('Class not found.');
  var setIds = rows_('Assign').filter(function (a) { return a.classId === classId; }).map(function (a) { return a.setId; });
  var sets = rows_('Sets').filter(function (s) { return setIds.indexOf(s.setId) >= 0 && !s.archived; });
  var counts = cardCounts_();
  var students = rows_('Members').filter(function (r) { return r.classId === classId; }).sort(byName_);
  var prog = {};
  rows_('Progress').forEach(function (p) { prog[p.email + '|' + p.setId] = p; });
  // Hardest cards: add up every student's missed-card counts, per set (total + per period)
  var period = {}; students.forEach(function (st) { period[st.email] = st.period || ''; });
  var hard = {};
  sets.forEach(function (s) {
    var tally = {};
    students.forEach(function (st) {
      var p = prog[st.email + '|' + s.setId]; if (!p) return;
      var miss = parse_(p.data).miss || {};
      Object.keys(miss).forEach(function (id) {
        var x = tally[id] || (tally[id] = { total: 0, students: 0, byPeriod: {} });
        x.total += Number(miss[id]) || 0; x.students++;
        x.byPeriod[period[st.email]] = (x.byPeriod[period[st.email]] || 0) + (Number(miss[id]) || 0);
      });
    });
    var cards = {}; cardsOf_(s.setId).forEach(function (c) { cards[c.cardId] = c; });
    hard[s.setId] = Object.keys(tally).filter(function (id) { return cards[id]; })
      .sort(function (a, b) { return tally[b].total - tally[a].total; }).slice(0, 25)
      .map(function (id) { return { cardId: id, term: cards[id].term, definition: cards[id].definition, total: tally[id].total, students: tally[id].students, byPeriod: tally[id].byPeriod }; });
  });
  return {
    classId: classId, name: cls.name, code: cls.code, periods: periodsOf_(cls), hard: hard,
    sets: sets.map(function (s) { return { setId: s.setId, title: s.title, count: counts[s.setId] || 0 }; }),
    students: students.map(function (st) {
      var cells = {};
      sets.forEach(function (s) { var p = prog[st.email + '|' + s.setId]; if (p) cells[s.setId] = summary_(p); });
      return { email: st.email, name: st.name, period: st.period || '', joined: st.joined, cells: cells };
    })
  };
}

/* ================================================================
 * TEACHER: STUDY SETS
 * ================================================================ */
function saveSet(s) {
  needTeacher_();
  var title = clip_(s && s.title, 120);
  if (!title) throw new Error('Please type a title for the set.');
  var cards = (s.cards || []).map(function (c) {
    return { cardId: c.cardId || newId_(), term: clip_(c.term, MAX_TEXT), definition: clip_(c.definition, MAX_TEXT), imageId: clip_(c.imageId, 40), quiz: c.quiz ? '1' : '', es: clip_(c.es, MAX_TEXT), vi: clip_(c.vi, MAX_TEXT) };
  }).filter(function (c) { return c.term || c.definition || c.imageId; });
  if (!cards.length) throw new Error('Add at least one card.');
  if (cards.length > MAX_CARDS) throw new Error('A set can have at most ' + MAX_CARDS + ' cards.');
  var bad = cards.map(function (c, i) { return (!c.term || !c.definition) ? i + 1 : 0; }).filter(Number);
  if (bad.length) throw new Error('Card ' + bad.join(', ') + ' needs both a term and a definition.');
  var setId = s.setId || newId_();
  locked_(function () {
    var row = rows_('Sets').filter(function (x) { return x.setId === setId; })[0];
    var rec = { setId: setId, title: title, description: clip_(s.description, 500),
      termLang: /^(en|es|vi)$/.test(s.termLang) ? s.termLang : 'en',
      defLang: /^(en|es|vi)$/.test(s.defLang) ? s.defLang : 'en',
      updated: now_(), archived: row ? row.archived : '', folder: folderList_(s.folders || s.folder).join(', '),
      tags: Array.isArray(s.tags) ? folderList_(s.tags).join(', ') : (row ? row.tags : '') };
    if (row) { rec._row = row._row; update_('Sets', rec); } else add_('Sets', rec);
    if (rec.tags) saveTags_(savedTags_().concat(folderList_(rec.tags)));
    saveFolders_(savedFolders_().concat(folderList_(rec.folder))); // remember new folder names
    // Classes that get this set (class buttons in the editor). Kept classes keep their dates.
    if (Array.isArray(s.classIds)) {
      var want = s.classIds.map(String), all = rows_('Assign');
      var keep = all.filter(function (a) { return a.setId !== setId || want.indexOf(a.classId) >= 0; });
      want.forEach(function (cid) {
        if (!keep.some(function (a) { return a.setId === setId && a.classId === cid; }) && rows_('Classes').some(function (c) { return c.classId === cid; }))
          keep.push({ classId: cid, setId: setId, assigned: now_() });
      });
      if (keep.length !== all.length || want.length) rewrite_('Assign', keep);
    }
    // Cards: keep every other set's cards, put this set's new list at the end.
    // Cards: remove only this set's old rows, add its new list at the end (fast even with 20,000 cards).
    replaceSetCards_(setId, cards.map(function (c, i) {
      return { setId: setId, cardId: c.cardId, order: i + 1, term: c.term, definition: c.definition, imageId: c.imageId, quiz: c.quiz, es: c.es, vi: c.vi };
    }));
    // Pictures: new uploads get this set's id; pictures no card uses any more are removed.
    var used = {};
    cards.forEach(function (c) { if (c.imageId) used[c.imageId] = 1; });
    var ish = tab_('Images');
    imageIndex_().forEach(function (i) { if (used[i.imageId] && !i.setId) ish.getRange(i.row, 2).setValue(setId); });
    cleanImages_();
  });
  return { setId: setId, teacher: teacherData_() };
}

// Copy a set: new title "(copy)", same folder, cards, quiz ticks, translations and pictures.
// Not copied: class assignments and student progress.
function duplicateSet(setId) {
  needTeacher_();
  return locked_(function () {
    var set = rows_('Sets').filter(function (x) { return x.setId === setId; })[0];
    if (!set) throw new Error('Set not found.');
    var newSet = newId_();
    add_('Sets', { setId: newSet, title: (set.title + ' (copy)').slice(0, 120), description: set.description, termLang: set.termLang, defLang: set.defLang, tags: set.tags,
      updated: now_(), archived: '', folder: set.folder });
    // the copy shares the same pictures (a picture is only removed when no card uses it)
    var cards = cardsOf_(setId).map(function (c) {
      return { setId: newSet, cardId: newId_(), order: c.order, term: c.term, definition: c.definition, imageId: c.imageId, quiz: c.quiz, es: c.es, vi: c.vi };
    });
    append_('Cards', cards);
    return { setId: newSet, teacher: teacherData_() };
  });
}

function setSetArchived(setId, archived) {
  needTeacher_();
  locked_(function () {
    var row = rows_('Sets').filter(function (x) { return x.setId === setId; })[0];
    if (row) { row.archived = archived ? '1' : ''; update_('Sets', row); }
  });
  return teacherData_();
}

// Only archived sets can be deleted; the page asks "Are you sure?" first.
function deleteSet(setId) {
  needTeacher_();
  locked_(function () {
    var row = rows_('Sets').filter(function (x) { return x.setId === setId; })[0];
    if (!row || !row.archived) throw new Error('Archive the set before deleting it.');
    var not = function (r) { return r.setId !== setId; };
    rewrite_('Sets', rows_('Sets').filter(not));
    replaceSetCards_(setId, []);
    cleanImages_();
    rewrite_('Assign', rows_('Assign').filter(not));
    rewrite_('Progress', rows_('Progress').filter(not));
  });
  return teacherData_();
}

// A picture for a card, already shrunk by the page to fit in one Sheet cell.
function saveImage(dataUrl) {
  needTeacher_();
  dataUrl = String(dataUrl || '');
  if (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(dataUrl)) throw new Error('That file is not a picture.');
  if (dataUrl.length > MAX_IMAGE_CHARS) throw new Error('That picture is too big. Try a smaller one.');
  var id = 'img' + newId_();
  locked_(function () { add_('Images', { imageId: id, setId: '', created: now_(), data: dataUrl }); });
  return id;
}

/* ================================================================
 * TEACHER (v2): folders, open/close dates, report snapshots, pause
 * ================================================================ */
// Rename a folder on every set in it ('' = take the sets out of the folder).
function renameFolder(oldName, newName) {
  needTeacher_();
  newName = String(newName || '').replace(/,/g, ' ').trim().slice(0, 60);
  var swap = function (list) { return folderList_(list.map(function (f) { return f === oldName ? newName : f; })); };
  locked_(function () {
    rows_('Sets').forEach(function (r) {
      var list = folderList_(r.folder);
      if (list.indexOf(oldName) >= 0) { r.folder = swap(list).join(', '); update_('Sets', r); }
    });
    saveFolders_(swap(savedFolders_()));
  });
  return teacherData_();
}

var DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

// d = { opens: "2027-01-12T08:00" or "", closes: "...", report: "2027-01-16" or "" }
function setAssignDates(classId, setId, d) {
  needTeacher_();
  d = d || {};
  var opens = String(d.opens || ''), closes = String(d.closes || ''), report = String(d.report || '');
  if (opens && !DATE_TIME.test(opens)) throw new Error('Please pick a full open date and time.');
  if (closes && !DATE_TIME.test(closes)) throw new Error('Please pick a full close date and time.');
  if (report && !DATE_ONLY.test(report)) throw new Error('Please pick a report day.');
  if (opens && closes && closes <= opens) throw new Error('Please make the close date later than the open date.');
  locked_(function () {
    var row = rows_('Assign').filter(function (a) { return a.classId === classId && a.setId === setId; })[0];
    if (!row) throw new Error('Assign the set to this class first.');
    if (row.report !== report) row.reported = ''; // new report day = new snapshot
    row.opens = opens; row.closes = closes; row.report = report;
    update_('Assign', row);
  });
  return teacherData_();
}

// Save a copy of one class's progress on one set into a new tab.
function snapshot_(a) {
  var cls = rows_('Classes').filter(function (c) { return c.classId === a.classId; })[0];
  var set = rows_('Sets').filter(function (s) { return s.setId === a.setId; })[0];
  if (!cls || !set) return '';
  var total = cardCounts_()[a.setId] || 0, prog = {};
  rows_('Progress').forEach(function (p) { if (p.setId === a.setId) prog[p.email] = p; });
  var rows = [['Student', 'Period', 'Email', 'Learn mastered', 'Cards', 'Mastered %', 'Best test %', 'Best match (s)', 'TEST PREP passed', 'Last studied']];
  rows_('Members').filter(function (m) { return m.classId === a.classId; })
    .sort(byName_)
    .forEach(function (m) {
      var p = prog[m.email] || {}, mas = Number(p.mastered) || 0;
      rows.push([m.name, m.period || '', m.email, String(mas), String(total), String(total ? Math.round(100 * mas / total) : 0),
        p.testBest || '', p.matchBest || '', p.prepPassed === '1' ? 'yes' : '', p.updated || '']);
    });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var base = ('Report ' + (a.report || nowLocal_().slice(0, 10)) + ' ' + cls.name + ' - ' + set.title).replace(/[\[\]\*\?\/\\:]/g, ' ').slice(0, 90);
  var name = base, n = 2;
  while (ss.getSheetByName(name)) name = base + ' (' + (n++) + ')';
  var sh = ss.insertSheet(name);
  sh.getRange(1, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows);
  sh.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
  sh.setFrozenRows(1);
  return name;
}

// Report days that have reached 11 PM and have no snapshot yet.
function runDueReports_() {
  var now = nowLocal_();
  var due = rows_('Assign').filter(function (a) { return a.report && !a.reported && now >= a.report + 'T23:00'; });
  if (!due.length) return 0;
  locked_(function () {
    due.forEach(function (a) { snapshot_(a); a.reported = now_(); update_('Assign', a); });
  });
  return due.length;
}

// "Save progress snapshot now" button on the class page.
function snapshotNow(classId, setId) {
  needTeacher_();
  var a = rows_('Assign').filter(function (x) { return x.classId === classId && x.setId === setId; })[0];
  if (!a) throw new Error('Assign the set to this class first.');
  var copy = {}; Object.keys(a).forEach(function (k) { copy[k] = a[k]; });
  copy.report = nowLocal_().slice(0, 10);
  return locked_(function () { return snapshot_(copy); });
}

// Runs every hour once the teacher turns on automatic reports.
function hourlyCheck(e) {
  if (!(e && e.triggerUid)) needTeacher_();
  return runDueReports_();
}
function setAutoReports(on) {
  needTeacher_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'hourlyCheck') ScriptApp.deleteTrigger(t); });
  if (on) ScriptApp.newTrigger('hourlyCheck').timeBased().everyHours(1).create();
  try { CacheService.getScriptCache().remove('autoRep'); } catch (e) {}
  return teacherData_();
}

// Close classes for students: targets = a classId, a list of classIds (or 'ALL'); hours = 1..240.
function setPause(targets, hours) {
  needTeacher_();
  hours = Number(hours);
  if (!(hours > 0 && hours <= 240)) throw new Error('Please pick between 1 and 240 hours.');
  targets = [].concat(targets || []).map(String);
  if (!targets.length) throw new Error('Please tick at least one class.');
  var ids = rows_('Classes').map(function (c) { return c.classId; });
  targets.forEach(function (t) { if (t !== 'ALL' && ids.indexOf(t) < 0) throw new Error('Class not found.'); });
  var until = new Date(Date.now() + hours * 3600000).toISOString();
  savePauses_(function (p) { targets.forEach(function (t) { p[t] = until; }); });
  return teacherData_();
}
function endPause(target) {
  needTeacher_();
  savePauses_(function (p) { delete p[target]; });
  return teacherData_();
}
function savePauses_(change) {
  locked_(function () {
    var p = pauses_(); change(p);
    var row = rows_('_Settings').filter(function (x) { return x.key === 'pause'; })[0];
    if (row) { row.value = JSON.stringify(p); update_('_Settings', row); }
    else add_('_Settings', { key: 'pause', value: JSON.stringify(p) });
  });
}

/* ================================================================
 * LIVE GAME (v4) - team race like Quizlet Live
 * ----------------------------------------------------------------
 * The game lives in Google's fast cache (not the Sheet) because many
 * phones check it every few seconds. One game per class at a time.
 *  lobby  -> students join (only the periods the teacher picked)
 *  teams  -> teacher makes random teams; students move to sit together
 *  pick   -> (instead of random) students pick a team themselves, up to the team size
 *  play   -> every team gets its own questions; the answer choices are
 *            split across teammates' phones, so they must talk
 *  done   -> first team to reach the goal wins; results go to the "Live" tab
 * ================================================================ */
var LIVE_TTL = 21600; // cache keeps a game up to 6 hours
var LIVE_SEEN_MS = 15000; // a phone that has not checked in for 15 s counts as away
var TEAM_NAMES = [['Sea Otters', '🦦'], ['Orcas', '🐳'], ['Octopuses', '🐙'], ['Sea Stars', '⭐'], ['Crabs', '🦀'], ['Sharks', '🦈'],
  ['Seals', '🦭'], ['Dolphins', '🐬'], ['Pufferfish', '🐡'], ['Shrimp', '🦐'], ['Squid', '🦑'], ['Sea Turtles', '🐢']];

function liveKey_(classId) { return 'live:' + classId; }
function liveGet_(classId) {
  var raw = CacheService.getScriptCache().get(liveKey_(classId));
  if (!raw) { try { raw = PropertiesService.getScriptProperties().getProperty(liveKey_(classId)); } catch (e) {} }
  return raw ? parse_(raw) : null;
}
function livePut_(g) {
  var raw = JSON.stringify(g);
  CacheService.getScriptCache().put(liveKey_(g.classId), raw, LIVE_TTL);
  try { PropertiesService.getScriptProperties().setProperty(liveKey_(g.classId), raw); } catch (e) {} // backup if it fits (9 KB)
}
function liveDel_(classId) {
  CacheService.getScriptCache().remove(liveKey_(classId));
  try { PropertiesService.getScriptProperties().deleteProperty(liveKey_(classId)); } catch (e) {}
}
// Each phone marks itself "here" (no lock needed: one small cache entry per student)
function liveSeen_(g, email) { CacheService.getScriptCache().put('seen:' + g.gameId + ':' + email, String(Date.now()), 600); }
function liveHere_(g, emails) {
  var keys = emails.map(function (e) { return 'seen:' + g.gameId + ':' + e; });
  var got = CacheService.getScriptCache().getAll(keys) || {}, now = Date.now(), out = {};
  emails.forEach(function (e, i) { out[e] = now - Number(got[keys[i]] || 0) < LIVE_SEEN_MS; });
  return out;
}
function shuffle_(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function lnorm_(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }

// New question for one team. Choices = 3 per teammate (4 to 12), split across the
// teammates who are here; exactly one teammate has the right answer.
function liveNewQ_(g, team) {
  var pool = g.pool, ans = g.settings.answerWith === 'def' ? 'd' : 't', pr = ans === 'd' ? 't' : 'd';
  var choices = pool.filter(function (c) { return c.id !== team.lastCard; });
  var card = choices[Math.floor(Math.random() * choices.length)] || pool[0];
  var here = liveHere_(g, team.members), members = team.members.filter(function (e) { return here[e]; });
  if (!members.length) members = team.members.slice();
  var want = Math.max(4, Math.min(12, members.length * 3)), seen = {}, opts = [card[ans]];
  seen[lnorm_(card[ans])] = 1;
  shuffle_(pool).forEach(function (c) { var x = c[ans]; if (opts.length < want && !seen[lnorm_(x)]) { seen[lnorm_(x)] = 1; opts.push(x); } });
  opts = shuffle_(opts);
  var holders = {}, order = shuffle_(members);
  order.forEach(function (e) { holders[e] = []; });
  opts.forEach(function (o, i) { holders[order[i % order.length]].push(i); });
  team.qid = (team.qid || 0) + 1;
  team.lastCard = card.id;
  team.q = { qid: team.qid, card: card.id, prompt: card[pr], opts: opts, right: opts.indexOf(card[ans]), holders: holders };
}

// Players for the lobby: students of this class in the chosen periods
function livePlayerOk_(g, member) { return !g.periods.length || g.periods.indexOf(member.period || '') >= 0; }
function liveView_(g, email, isTeacher) {
  var here = liveHere_(g, Object.keys(g.players));
  var v = { gameId: g.gameId, classId: g.classId, phase: g.phase, setTitle: g.setTitle, periods: g.periods, settings: g.settings,
    winner: g.winner || '', startedAt: g.startedAt || '', misses: g.misses || 0, result: g.result || '',
    stats: isTeacher ? Object.keys(g.players).filter(function (e) { return (g.stats || {})[e] || g.players[e].team; }).map(function (e) { var x = (g.stats || {})[e] || { r: 0, w: 0 }, pl = g.players[e] || {};
      var tm = g.teams.filter(function (t) { return t.id === pl.team; })[0];
      return { name: pl.name || e, period: pl.period || '', team: tm ? tm.emoji + ' ' + tm.name : '', r: x.r, w: x.w }; }) : [],
    teams: g.teams.map(function (t) {
      return { id: t.id, name: t.name, emoji: t.emoji, score: t.score, best: t.best || 0, done: !!t.done,
        members: t.members.map(function (e) { return { name: (g.players[e] || {}).name || e, here: !!here[e], me: e === email }; }) };
    }),
    players: Object.keys(g.players).map(function (e) { return { email: isTeacher ? e : '', name: g.players[e].name, period: g.players[e].period, here: !!here[e], team: g.players[e].team || '' }; })
  };
  if (!isTeacher && email && g.players[email]) {
    var team = g.teams.filter(function (t) { return t.id === g.players[email].team; })[0];
    v.myTeam = team ? team.id : '';
    if (team && team.q && g.phase === 'play') {
      v.q = { qid: team.q.qid, prompt: team.q.prompt, mine: (team.q.holders[email] || []).map(function (i) { return { i: i, text: team.q.opts[i] }; }) };
    }
    if (team && team.last) v.last = team.last;
  }
  return v;
}

// Which of my classes has a live game (for students)?
function liveFor_(email) {
  var mine = rows_('Members').filter(function (r) { return r.email === email; });
  for (var i = 0; i < mine.length; i++) {
    var g = liveGet_(mine[i].classId);
    if (g && g.phase !== 'closed') return { g: g, member: mine[i] };
  }
  return null;
}

/* ---------- teacher ---------- */
// o = { setId, periods: ['2'], pool: 'quiz'|'all', answerWith: 'term'|'def', goal: 12, teamSize: 3, penalty: 'reset'|'minus1'|'none',
//       mode: 'race'|'altruism', need: 3, minAll: 5, misses: 4 }
function liveStart(classId, o) {
  needTeacher_();
  o = o || {};
  var cls = rows_('Classes').filter(function (c) { return c.classId === classId; })[0];
  var set = rows_('Sets').filter(function (s) { return s.setId === o.setId; })[0];
  if (!cls || !set) throw new Error('Please pick a class and a study set.');
  var cards = cardsOf_(o.setId);
  var quiz = cards.filter(function (c) { return c.quiz; });
  if (o.pool === 'quiz' && quiz.length >= 4) cards = quiz;
  var pool = cards.map(function (c) { return { id: c.cardId, t: c.term, d: c.definition }; });
  var distinct = {}; pool.forEach(function (c) { distinct[lnorm_(o.answerWith === 'def' ? c.d : c.t)] = 1; });
  if (Object.keys(distinct).length < 4) throw new Error('The live game needs at least 4 different cards.');
  var g = {
    gameId: newId_(), classId: classId, setId: set.setId, setTitle: set.title, phase: 'lobby', createdAt: now_(),
    periods: (o.periods || []).map(String).filter(function (p) { return periodsOf_(cls).indexOf(p) >= 0; }),
    settings: {
      answerWith: o.answerWith === 'def' ? 'def' : 'term',
      goal: Math.max(3, Math.min(30, Number(o.goal) || 12)),
      teamSize: Math.max(2, Math.min(6, Number(o.teamSize) || 3)),
      penalty: /^(reset|minus1|none)$/.test(o.penalty) ? o.penalty : 'reset',
      mode: o.mode === 'altruism' ? 'altruism' : 'race',
      need: Math.max(1, Math.min(12, Number(o.need) || 3)),
      minAll: Math.max(0, Math.min(30, o.minAll === 0 || o.minAll === '0' ? 0 : (Number(o.minAll) || 5))),
      misses: Math.max(1, Math.min(20, Number(o.misses) || 4))
    },
    pool: pool, players: {}, teams: []
  };
  g.settings.minAll = Math.min(g.settings.minAll, g.settings.goal);
  locked_(function () { livePut_(g); });
  return liveView_(g, '', true);
}

function liveTeacher(classId) {
  needTeacher_();
  var g = liveGet_(classId);
  return g ? liveView_(g, '', true) : null;
}

function liveEmptyTeams_(n, avoid) {
  var used = (avoid || []).map(function (t) { return t.name; });
  return shuffle_(TEAM_NAMES).filter(function (x) { return used.indexOf(x[0]) < 0; }).slice(0, n).map(function (x, i) {
    return { id: 't' + Date.now().toString(36) + i, name: x[0], emoji: x[1], members: [], score: 0, best: 0 };
  });
}

// Students pick teams: enough empty teams for everyone who is here (at least 2)
function liveOpenPick(classId) {
  needTeacher_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g) throw new Error('No live game. Start a new one.');
    var here = liveHere_(g, Object.keys(g.players));
    var n = Math.max(2, Math.ceil(Object.keys(g.players).filter(function (e) { return here[e]; }).length / g.settings.teamSize));
    g.teams = liveEmptyTeams_(Math.min(n, TEAM_NAMES.length));
    Object.keys(g.players).forEach(function (e) { g.players[e].team = ''; });
    g.phase = 'pick'; g.winner = '';
    livePut_(g);
    return liveView_(g, '', true);
  });
}
function liveAddTeam(classId) {
  needTeacher_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g || g.phase !== 'pick') throw new Error('Teams can be added while students are picking.');
    if (g.teams.length >= TEAM_NAMES.length) throw new Error('That is the most teams there can be.');
    g.teams = g.teams.concat(liveEmptyTeams_(1, g.teams));
    livePut_(g);
    return liveView_(g, '', true);
  });
}
// A student taps a team (they can switch until the game starts)
function livePick(classId, teamId) {
  var m = needUser_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g || g.phase !== 'pick' || !g.players[m.email]) return g ? liveView_(g, m.email, false) : { none: true };
    var t = g.teams.filter(function (x) { return x.id === teamId; })[0];
    if (!t) return liveView_(g, m.email, false);
    if (t.members.indexOf(m.email) < 0) {
      if (t.members.length >= g.settings.teamSize) return liveView_(g, m.email, false); // full
      g.teams.forEach(function (x) { var k = x.members.indexOf(m.email); if (k >= 0) x.members.splice(k, 1); });
      t.members.push(m.email); g.players[m.email].team = t.id;
      // everyone has a spot? if all teams are full, open one more so late students can still pick
      if (g.teams.every(function (x) { return x.members.length >= g.settings.teamSize; }) && g.teams.length < TEAM_NAMES.length) g.teams = g.teams.concat(liveEmptyTeams_(1, g.teams));
    }
    livePut_(g);
    return liveView_(g, m.email, false);
  });
}

// Random teams of about teamSize (at least 2 teams once there are 4+ players)
function liveMakeTeams(classId) {
  needTeacher_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g) throw new Error('No live game. Start a new one.');
    var here = liveHere_(g, Object.keys(g.players));
    var emails = shuffle_(Object.keys(g.players).filter(function (e) { return here[e]; }));
    if (!emails.length) throw new Error('No students have joined yet.');
    var n = Math.max(1, Math.round(emails.length / g.settings.teamSize));
    if (emails.length >= 4) n = Math.max(2, n);
    n = Math.min(n, TEAM_NAMES.length);
    var names = shuffle_(TEAM_NAMES);
    g.teams = [];
    for (var i = 0; i < n; i++) g.teams.push({ id: 't' + i, name: names[i][0], emoji: names[i][1], members: [], score: 0, best: 0 });
    Object.keys(g.players).forEach(function (e) { g.players[e].team = ''; });
    emails.forEach(function (e, i) { g.teams[i % n].members.push(e); g.players[e].team = g.teams[i % n].id; });
    g.phase = 'teams'; g.winner = '';
    livePut_(g);
    return liveView_(g, '', true);
  });
}

function liveGo(classId) {
  needTeacher_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g || !g.teams.length) throw new Error('Make teams first.');
    if (g.phase === 'pick') {
      // students who did not pick go to the smallest teams; empty teams are removed
      var here = liveHere_(g, Object.keys(g.players));
      Object.keys(g.players).filter(function (e) { return here[e] && !g.players[e].team; }).forEach(function (e) {
        // first a team that has people but still has room, otherwise the smallest team
        var room = g.teams.filter(function (t) { return t.members.length && t.members.length < g.settings.teamSize; });
        var small = (room.length ? room : g.teams).slice().sort(function (a, b) { return a.members.length - b.members.length; })[0];
        small.members.push(e); g.players[e].team = small.id;
      });
      g.teams = g.teams.filter(function (t) { return t.members.length; });
      if (!g.teams.length) throw new Error('No students have joined yet.');
    }
    g.teams.forEach(function (t) { t.score = 0; t.best = 0; t.last = null; t.done = false; liveNewQ_(g, t); });
    g.phase = 'play'; g.startedAt = now_(); g.winner = ''; g.misses = 0; g.result = ''; g.stats = {}; g.saved = false;
    livePut_(g);
    return liveView_(g, '', true);
  });
}

// End the game ("done" keeps the results on screen; close removes it)
function liveEnd(classId, close) {
  needTeacher_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g) return null;
    if (close) { liveDel_(classId); return null; }
    if (g.phase === 'play') { g.phase = 'done'; if (g.settings.mode === 'altruism' && !g.result) g.result = 'stopped'; liveSaveResults_(g); }
    livePut_(g);
    return liveView_(g, '', true);
  });
}

// Take one student out (e.g. left the room); their team gets a fresh question
function liveKick(classId, email) {
  needTeacher_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g || !g.players[email]) return g ? liveView_(g, '', true) : null;
    g.teams.forEach(function (t) {
      var k = t.members.indexOf(email);
      if (k >= 0) { t.members.splice(k, 1); if (g.phase === 'play' && t.members.length && !t.done) liveNewQ_(g, t); }
    });
    g.teams = g.teams.filter(function (t) { return t.members.length || g.phase !== 'play'; });
    delete g.players[email];
    livePut_(g);
    return liveView_(g, '', true);
  });
}

function liveSaveResults_(g) {
  if (g.saved) return; // only once per game
  g.saved = true;
  try { liveSavePlayers_(g); } catch (e) {}
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('Live');
    if (!sh) { sh = ss.insertSheet('Live'); sh.getRange(1, 1, 1, 8).setValues([['Date', 'Class', 'Periods', 'Set', 'Team', 'Score', 'Winner', 'Students']]).setFontWeight('bold'); sh.setFrozenRows(1); }
    var cls = rows_('Classes').filter(function (c) { return c.classId === g.classId; })[0] || {};
    var rows = g.teams.map(function (t) {
      var won = g.settings.mode === 'altruism' ? ({ win: 'Class won (Wheel of Altruism)', lose: 'Class lost: ' + g.misses + ' misses', stopped: 'Stopped by teacher' }[g.result] || '') : (t.id === g.winner ? 'yes' : '');
      return [nowLocal_().replace('T', ' '), cls.name || '', g.periods.join(', '), g.setTitle, t.emoji + ' ' + t.name, String(t.score), won,
        t.members.map(function (e) { return (g.players[e] || {}).name || e; }).join(', ')];
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 8).setNumberFormat('@').setValues(rows);
  } catch (e) {}
}

// "Live players" tab (right/wrong per student) + live misses added to each student's missed cards
function liveSavePlayers_(g) {
  var stats = g.stats || {};
  // everyone who was on a team, also those with 0 answers
  var emails = Object.keys(g.players).filter(function (e) { return stats[e] || g.players[e].team; });
  emails.forEach(function (e) { if (!stats[e]) stats[e] = { r: 0, w: 0, missed: [] }; });
  if (!emails.length) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('Live players');
  if (!sh) { sh = ss.insertSheet('Live players'); sh.getRange(1, 1, 1, 9).setValues([['Date', 'Class', 'Period', 'Set', 'Student', 'Email', 'Team', 'Right', 'Wrong']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  var cls = rows_('Classes').filter(function (c) { return c.classId === g.classId; })[0] || {};
  var when = nowLocal_().replace('T', ' ');
  var rows = emails.map(function (e) {
    var pl = g.players[e] || {}, tm = g.teams.filter(function (t) { return t.id === pl.team; })[0];
    return [when, cls.name || '', pl.period || '', g.setTitle, pl.name || e, e, tm ? tm.emoji + ' ' + tm.name : '', String(stats[e].r), String(stats[e].w)];
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 9).setNumberFormat('@').setValues(rows);
  // missed cards
  var cardIds = cardIdsOf_(g.setId);
  emails.forEach(function (e) {
    if (!stats[e].missed.length) return;
    var delta = {}; stats[e].missed.forEach(function (id) { delta[id] = (delta[id] || 0) + 1; });
    var row = myProgressRow_(e, g.setId);
    var d = row ? parse_(row.data) : {};
    d.miss = addMiss_(d.miss, delta, cardIds);
    if (row) { row.data = JSON.stringify(d); row.updated = now_(); update_('Progress', row); }
    else add_('Progress', { email: e, setId: g.setId, updated: now_(), mastered: '0', total: String(cardIds.length), matchBest: '', testBest: '', prepPassed: '', data: JSON.stringify(d) });
  });
}

// Wheel of Altruism: the class wins or loses together.
function liveAltruism_(g, t, ok) {
  var st = g.settings;
  if (!ok) {
    g.misses = (g.misses || 0) + 1;
    if (g.misses >= st.misses) { g.phase = 'done'; g.result = 'lose'; g.teams.forEach(function (x) { x.q = null; }); liveSaveResults_(g); return; }
    liveNewQ_(g, t); return;
  }
  if (t.score >= st.goal) { t.score = st.goal; t.done = true; t.q = null; } // reached the goal: stop and watch
  if (liveAltruismWon_(g)) { g.phase = 'done'; g.result = 'win'; g.teams.forEach(function (x) { x.q = null; }); liveSaveResults_(g); return; }
  if (!t.done) liveNewQ_(g, t);
}
function liveAltruismWon_(g) {
  var st = g.settings, need = Math.min(st.need, g.teams.length);
  var atGoal = g.teams.filter(function (x) { return x.score >= st.goal; }).length;
  return atGoal >= need && g.teams.every(function (x) { return x.score >= st.minAll; });
}

/* ---------- students ---------- */
// Called every few seconds by the student's live screen. Joins the lobby automatically.
function livePoll() {
  var m = needUser_();
  var f = liveFor_(m.email);
  if (!f) return { none: true };
  var g = f.g;
  if (!livePlayerOk_(g, f.member)) return { none: true, otherPeriod: true, periods: g.periods };
  liveSeen_(g, m.email);
  var p = g.players[m.email];
  var needWrite = false;
  if (!p && g.phase !== 'done') needWrite = true; // first visit: join
  else if (p && !p.team && (g.phase === 'teams' || g.phase === 'play') && g.teams.length) needWrite = true; // late: put on a team
  else if (p && p.team && g.phase === 'play') {
    // stuck? the teammate holding the right answer left -> new question for the team
    var t = g.teams.filter(function (x) { return x.id === p.team; })[0];
    if (t && t.q) {
      var holder = Object.keys(t.q.holders).filter(function (e) { return t.q.holders[e].indexOf(t.q.right) >= 0; })[0];
      if (holder && holder !== m.email && !liveHere_(g, [holder])[holder]) needWrite = true;
    }
  }
  if (needWrite) {
    g = locked_(function () {
      var g2 = liveGet_(f.g.classId); if (!g2) return null;
      var p2 = g2.players[m.email];
      if (!p2 && g2.phase !== 'done') p2 = g2.players[m.email] = { name: f.member.name || m.email, period: f.member.period || '', team: '' };
      if (p2 && !p2.team && (g2.phase === 'teams' || g2.phase === 'play') && g2.teams.length) {
        var small = g2.teams.slice().sort(function (a, b) { return a.members.length - b.members.length; })[0];
        small.members.push(m.email); p2.team = small.id;
      }
      if (p2 && p2.team && g2.phase === 'play') {
        var t2 = g2.teams.filter(function (x) { return x.id === p2.team; })[0];
        if (t2 && t2.q) {
          var h2 = Object.keys(t2.q.holders).filter(function (e) { return t2.q.holders[e].indexOf(t2.q.right) >= 0; })[0];
          if (!h2 || (h2 !== m.email && !liveHere_(g2, [h2])[h2])) liveNewQ_(g2, t2);
        }
      }
      livePut_(g2);
      return g2;
    });
    if (!g) return { none: true };
  }
  return liveView_(g, m.email, false);
}

// A student taps one of their answer choices.
function liveAnswer(classId, qid, optIndex) {
  var m = needUser_();
  return locked_(function () {
    var g = liveGet_(classId);
    if (!g || g.phase !== 'play') return g ? liveView_(g, m.email, false) : { none: true };
    var p = g.players[m.email]; if (!p) return liveView_(g, m.email, false);
    var t = g.teams.filter(function (x) { return x.id === p.team; })[0];
    if (!t || !t.q || t.q.qid !== Number(qid)) return liveView_(g, m.email, false); // a teammate answered first
    var q = t.q, ok = Number(optIndex) === q.right;
    if ((q.holders[m.email] || []).indexOf(Number(optIndex)) < 0) return liveView_(g, m.email, false);
    if (ok) t.score++;
    else if (g.settings.penalty === 'reset') t.score = 0;
    else if (g.settings.penalty === 'minus1') t.score = Math.max(0, t.score - 1);
    t.best = Math.max(t.best || 0, t.score);
    // participation: right / wrong per student (+ which cards they missed)
    g.stats = g.stats || {};
    var stt = g.stats[m.email] || (g.stats[m.email] = { r: 0, w: 0, missed: [] });
    if (ok) stt.r++; else { stt.w++; if (q.card) stt.missed.push(q.card); }
    t.last = { qid: q.qid, ok: ok, by: p.name, picked: q.opts[Number(optIndex)], right: q.opts[q.right], prompt: q.prompt, score: t.score };
    if (g.settings.mode === 'altruism') liveAltruism_(g, t, ok);
    else if (t.score >= g.settings.goal) { g.phase = 'done'; g.winner = t.id; t.q = null; liveSaveResults_(g); }
    else liveNewQ_(g, t);
    livePut_(g);
    return liveView_(g, m.email, false);
  });
}

/* ================================================================
 * BULK IMPORT (v10): many sets in one go
 * list = [{ title, description, folders: ['Marine Biology'], classIds: [...],
 *           cards: [{ t: term, d: definition, es, vi, img: 'data:image/jpeg;base64,...' }] }]
 * The page sends a few sets per call. Returns { added: n, teacher }.
 * ================================================================ */
function importSets(list, lite) {
  needTeacher_();
  list = (list || []).slice(0, 25);
  var added = 0, imgMap = {};
  locked_(function () {
    var setsNew = [], cardsNew = [], imgsNew = [], assignNew = [], folders = [];
    var classIds = rows_('Classes').map(function (c) { return c.classId; });
    var knownImg = {}, sameData = {};
    if (list.some(function (s) { return (s.cards || []).some(function (c) { return /^img\w+$/.test(String(c.img || '')); }); }))
      imageIndex_().forEach(function (i) { knownImg[i.imageId] = 1; });
    list.forEach(function (s) {
      var title = clip_(s && s.title, 120);
      var cards = (s.cards || []).map(function (c) {
        return { term: clip_(c.t, MAX_TEXT), definition: clip_(c.d, MAX_TEXT), es: clip_(c.es, MAX_TEXT), vi: clip_(c.vi, MAX_TEXT), img: String(c.img || ''), src: String(c.src || '').slice(0, 500) };
      }).filter(function (c) { return c.term || c.definition; }).slice(0, MAX_CARDS);
      if (!title || !cards.length) return;
      var setId = newId_(), fl = folderList_(s.folders || s.folder);
      folders = folders.concat(fl);
      setsNew.push({ setId: setId, title: title, description: clip_(s.description, 500), termLang: 'en', defLang: 'en', updated: now_(), archived: '', folder: fl.join(', ') });
      cards.forEach(function (c, i) {
        var imgId = '';
        if (/^img\w+$/.test(c.img) && knownImg[c.img]) imgId = c.img;           // a picture sent in an earlier batch
        else if (/^data:image\/(jpeg|png|webp|gif);base64,/.test(c.img) && c.img.length <= MAX_IMAGE_CHARS) {
          imgId = sameData[c.img];                                             // same picture twice in this batch
          if (!imgId) { imgId = sameData[c.img] = 'img' + newId_(); imgsNew.push({ imageId: imgId, setId: setId, created: now_(), data: c.img }); }
          if (c.src) imgMap[c.src] = imgId;
        }
        // a card needs both sides; a picture-only side gets a short placeholder the teacher can edit
        cardsNew.push({ setId: setId, cardId: newId_(), order: i + 1, term: c.term || '(picture)', definition: c.definition || '(picture)', imageId: imgId, quiz: '', es: c.es, vi: c.vi });
      });
      (s.classIds || []).forEach(function (cid) { if (classIds.indexOf(cid) >= 0) assignNew.push({ classId: cid, setId: setId, assigned: now_() }); });
      added++;
    });
    if (!added) return;
    append_('Sets', setsNew);
    append_('Cards', cardsNew);
    append_('Images', imgsNew);
    append_('Assign', assignNew);
    if (folders.length) saveFolders_(savedFolders_().concat(folders));
  });
  // imgMap: picture web address → saved picture id, so the page can reuse it in later batches
  return { added: added, imgMap: imgMap, teacher: lite ? null : teacherData_() };
}
