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
 * IMPORTANT: VERSION must match VERSION in Index.html.
 * The page footer shows "match ✓" when both files were updated.
 */
var VERSION = 1;

// Each tab and its header row (row 1). Order matters: it is the column order.
var TABS = {
  '_Settings': ['key', 'value'],
  'Classes':   ['classId', 'name', 'code', 'created', 'archived'],
  'Members':   ['classId', 'email', 'name', 'joined'],
  'Sets':      ['setId', 'title', 'description', 'termLang', 'defLang', 'updated', 'archived'],
  'Cards':     ['setId', 'cardId', 'order', 'term', 'definition', 'imageId'],
  'Assign':    ['classId', 'setId', 'assigned'],
  'Progress':  ['email', 'setId', 'updated', 'mastered', 'total', 'matchBest', 'testBest', 'prepPassed', 'data'],
  'Images':    ['imageId', 'setId', 'created', 'data']
};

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
  }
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
  delete _cache[name];
}

function update_(name, o) {
  tab_(name).getRange(o._row, 1, 1, TABS[name].length).setNumberFormat('@').setValues([toArr_(name, o)]);
  delete _cache[name];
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
  delete _cache[name];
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
    out.teacher = teacherData_();
    try { out.appUrl = ScriptApp.getService().getUrl(); } catch (e) { out.appUrl = ''; }
  }
  out.student = studentData_(m.email);
  return out;
}

function cardCounts_() {
  var c = {};
  rows_('Cards').forEach(function (r) { c[r.setId] = (c[r.setId] || 0) + 1; });
  return c;
}

function summary_(p) {
  if (!p) return { mastered: 0, matchBest: '', testBest: '', prepPassed: false };
  return { mastered: Number(p.mastered) || 0, matchBest: p.matchBest, testBest: p.testBest, prepPassed: p.prepPassed === '1' };
}

// What a student sees: their classes and the sets assigned to each.
function studentData_(email) {
  var mine = rows_('Members').filter(function (r) { return r.email === email; });
  var ids = mine.map(function (r) { return r.classId; });
  var classes = rows_('Classes').filter(function (c) { return ids.indexOf(c.classId) >= 0 && !c.archived; });
  var sets = {};
  rows_('Sets').forEach(function (s) { if (!s.archived) sets[s.setId] = s; });
  var counts = cardCounts_();
  var prog = {};
  rows_('Progress').forEach(function (p) { if (p.email === email) prog[p.setId] = p; });
  var assign = rows_('Assign');
  return {
    name: mine.length ? mine[mine.length - 1].name : '',
    classes: classes.map(function (c) {
      return {
        classId: c.classId, name: c.name,
        sets: assign.filter(function (a) { return a.classId === c.classId && sets[a.setId]; })
          .map(function (a) {
            var s = sets[a.setId], sum = summary_(prog[a.setId]);
            return { setId: s.setId, title: s.title, description: s.description, count: counts[s.setId] || 0,
              mastered: sum.mastered, matchBest: sum.matchBest, testBest: sum.testBest, prepPassed: sum.prepPassed };
          })
      };
    })
  };
}

// What the teacher sees on the dashboard.
function teacherData_() {
  var members = rows_('Members'), counts = cardCounts_();
  return {
    classes: rows_('Classes').map(function (c) {
      return { classId: c.classId, name: c.name, code: c.code, archived: !!c.archived,
        students: members.filter(function (m) { return m.classId === c.classId; }).length };
    }),
    sets: rows_('Sets').map(function (s) {
      return { setId: s.setId, title: s.title, description: s.description, termLang: s.termLang || 'en',
        defLang: s.defLang || 'en', updated: s.updated, archived: !!s.archived, count: counts[s.setId] || 0 };
    }),
    assign: rows_('Assign').map(function (a) { return { classId: a.classId, setId: a.setId }; })
  };
}

/* ================================================================
 * STUDYING A SET (students and teacher)
 * ================================================================ */
function canSee_(m, setId) {
  if (m.isTeacher) return true;
  var ids = rows_('Members').filter(function (r) { return r.email === m.email; }).map(function (r) { return r.classId; });
  var live = rows_('Classes').filter(function (c) { return ids.indexOf(c.classId) >= 0 && !c.archived; })
    .map(function (c) { return c.classId; });
  return rows_('Assign').some(function (a) { return a.setId === setId && live.indexOf(a.classId) >= 0; });
}

function getSet(setId) {
  var m = needUser_();
  var set = rows_('Sets').filter(function (s) { return s.setId === setId; })[0];
  if (!set || (set.archived && !m.isTeacher) || !canSee_(m, setId)) throw new Error('This study set is not available.');
  var cards = rows_('Cards').filter(function (c) { return c.setId === setId; })
    .sort(function (a, b) { return Number(a.order) - Number(b.order); })
    .map(function (c) { return { cardId: c.cardId, term: c.term, definition: c.definition, imageId: c.imageId }; });
  var want = {};
  cards.forEach(function (c) { if (c.imageId) want[c.imageId] = 1; });
  var images = {};
  rows_('Images').forEach(function (i) { if (want[i.imageId]) images[i.imageId] = i.data; });
  var p = rows_('Progress').filter(function (r) { return r.email === m.email && r.setId === setId; })[0];
  // Name + class name for the TEST PREP certificate
  var mine = rows_('Members').filter(function (r) { return r.email === m.email; });
  var assigned = rows_('Assign').filter(function (a) { return a.setId === setId; }).map(function (a) { return a.classId; });
  var cls = rows_('Classes').filter(function (c) {
    return assigned.indexOf(c.classId) >= 0 && mine.some(function (r) { return r.classId === c.classId; });
  })[0];
  return {
    set: { setId: set.setId, title: set.title, description: set.description, termLang: set.termLang || 'en', defLang: set.defLang || 'en' },
    cards: cards, images: images, progress: p ? parse_(p.data) : {},
    name: mine.length ? mine[mine.length - 1].name : '', className: cls ? cls.name : ''
  };
}

// Save one student's progress on one set. Best scores are never lowered.
function saveProgress(setId, data) {
  var m = needUser_();
  if (!canSee_(m, setId)) throw new Error('This study set is not available.');
  data = data || {};
  return locked_(function () {
    var cardIds = rows_('Cards').filter(function (c) { return c.setId === setId; }).map(function (c) { return c.cardId; });
    var row = rows_('Progress').filter(function (r) { return r.email === m.email && r.setId === setId; })[0];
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
      prepDate: old.prepDate || (data.prepPassed ? now_() : '')
    };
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
 * JOINING A CLASS (students)
 * ================================================================ */
function joinClass(code, name) {
  var m = needUser_();
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  name = clip_(name, 60);
  if (!name) return { ok: false, error: 'NO_NAME' };
  var cls = rows_('Classes').filter(function (c) { return c.code === code && !c.archived; })[0];
  if (!code || !cls) return { ok: false, error: 'BAD_CODE' };
  locked_(function () {
    var row = rows_('Members').filter(function (r) { return r.classId === cls.classId && r.email === m.email; })[0];
    if (row) { row.name = name; update_('Members', row); }
    else add_('Members', { classId: cls.classId, email: m.email, name: name, joined: now_() });
  });
  return { ok: true, className: cls.name, student: studentData_(m.email) };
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
    if (row) { row.name = name; update_('Classes', row); }
    else add_('Classes', { classId: newId_(), name: name, code: newCode_(), created: now_(), archived: '' });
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
    var rest = rows_('Assign').filter(function (a) { return !(a.classId === classId && a.setId === setId); });
    if (on) rest.push({ classId: classId, setId: setId, assigned: now_() });
    rewrite_('Assign', rest);
  });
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
  var students = rows_('Members').filter(function (r) { return r.classId === classId; })
    .sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
  var prog = {};
  rows_('Progress').forEach(function (p) { prog[p.email + '|' + p.setId] = p; });
  return {
    classId: classId, name: cls.name, code: cls.code,
    sets: sets.map(function (s) { return { setId: s.setId, title: s.title, count: counts[s.setId] || 0 }; }),
    students: students.map(function (st) {
      var cells = {};
      sets.forEach(function (s) { var p = prog[st.email + '|' + s.setId]; if (p) cells[s.setId] = summary_(p); });
      return { email: st.email, name: st.name, joined: st.joined, cells: cells };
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
    return { cardId: c.cardId || newId_(), term: clip_(c.term, MAX_TEXT), definition: clip_(c.definition, MAX_TEXT), imageId: clip_(c.imageId, 40) };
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
      updated: now_(), archived: row ? row.archived : '' };
    if (row) { rec._row = row._row; update_('Sets', rec); } else add_('Sets', rec);
    // Cards: keep every other set's cards, put this set's new list at the end.
    var others = rows_('Cards').filter(function (c) { return c.setId !== setId; });
    rewrite_('Cards', others.concat(cards.map(function (c, i) {
      return { setId: setId, cardId: c.cardId, order: i + 1, term: c.term, definition: c.definition, imageId: c.imageId };
    })));
    // Pictures: link the ones this set uses, drop the ones it no longer uses
    // (and leftovers from sets that were never saved, after 1 day).
    var used = {};
    cards.forEach(function (c) { if (c.imageId) used[c.imageId] = 1; });
    var dayAgo = new Date(Date.now() - 86400000).toISOString();
    var imgs = rows_('Images'), keep = [], changed = false;
    imgs.forEach(function (i) {
      if (used[i.imageId]) { if (i.setId !== setId) { i.setId = setId; changed = true; } keep.push(i); }
      else if (i.setId === setId || (!i.setId && i.created < dayAgo)) changed = true; // drop it
      else keep.push(i);
    });
    if (changed) rewrite_('Images', keep);
  });
  return { setId: setId, teacher: teacherData_() };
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
    rewrite_('Cards', rows_('Cards').filter(not));
    rewrite_('Images', rows_('Images').filter(not));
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
