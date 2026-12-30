/**
 * Class Picker + Classroom Screen — Code.gs  (Google Apps Script, bound to your Google Sheet)
 * ------------------------------------------------------------------------
 * ONE Sheet, three pages:
 *   • Class Picker      (your web app link)                 → Index.html (+ ScreenSync.html)
 *   • Classroom Screen  (your web app link + ?page=screen)  → Screen.html
 *   • Student voting    (your web app link + ?page=vote)    → Vote.html  (optional, see below)
 *
 * HOW THE SHEET IS LAID OUT
 *   • One tab per class (e.g. "Period 1", "Period 3 Marine Bio").
 *   • Row 1 = headers. Starting in row 2:
 *       Column A  Student name (type it however you want it shown)
 *       Column B  Absent? (checkbox)
 *       Column C  Marked absent on (date — filled in automatically)
 *   • Any tab whose name starts with "_" (like "_How to use") is ignored as a class.
 *     The app keeps its own data in these "_" tabs:
 *       _Rules       grouping rules (Class Picker)
 *       _Settings    roles (Class Picker)
 *       _Groups      today's groups, copied from Class Picker so the Classroom Screen can show them
 *       _Screen      Classroom Screen pages, templates and settings
 *       _ScreenPics  pictures and backgrounds you added to the Classroom Screen
 *       _Votes       student poll votes (only if you turn on student voting)
 *     Please don't type in the _Groups / _Screen / _ScreenPics / _Votes tabs.
 *
 * DEPLOY (one time):  Deploy → New deployment → Web app
 *   Execute as: Me    Who has access: Only myself
 *   (Only myself keeps student names private — the app is for your projector.)
 * UPDATE after pasting new code: Deploy → Manage deployments → ✏️ Edit →
 *   Version: New version → Deploy.  (The web address stays the same.)
 *
 * OPTIONAL — STUDENT VOTING ON CHROMEBOOKS
 *   Students can't open an "Only myself" link. For polls, make a SECOND deployment:
 *   Deploy → New deployment → Web app → Execute as: Me → Who has access: anyone in
 *   your school district → Deploy. Copy that link, add  ?page=vote  to the end, and
 *   paste it into Classroom Screen → ⚙ Settings → Student voting link.
 *   PRIVACY: on that second link, students only ever see the voting page. Every
 *   function that reads names or saves your settings checks that the person is YOU
 *   (teacherOnly_ below) and refuses everyone else.
 */

// ---- Settings you can change ---------------------------------------------
const CONFIG = {
  VERSION: 37,        // Class Picker version (shown at the bottom of Class Picker)
  SCREEN_VERSION: 4,  // Classroom Screen version (shown at the bottom of its sidebar)
  APP_TITLE: 'Class Picker',
  HEADER_ROWS: 1,     // rows at the top that are headers, not students
  NAME_COL: 1,        // A
  ABSENT_COL: 2,      // B
  DATE_COL: 3,        // C
  SKIP_PREFIX: '_',   // tabs starting with this are not classes
  CHECKBOX_ROWS: 60,  // how many rows get a checkbox in new class tabs

  // true  = everyone starts as "here" (all absent boxes are cleared), so you never
  //         carry over yesterday's absences by mistake. Refresh does NOT clear them.
  // false = absences stay until the end of the day, then clear by themselves.
  CLEAR_ABSENCES_ON_OPEN: true,
  // When the fresh start above happens:
  //   'day'  = the FIRST time you open Class Picker or Classroom Screen each day (Dec 29:
  //            so attendance and groups you made in Classroom Screen aren't wiped when you
  //            open Class Picker later the same day).
  //   'open' = EVERY time you open Class Picker (how it worked before Dec 29).
  FRESH_START: 'day'
};

// ---- Privacy guard -----------------------------------------------------------
/** True only for you (the owner of this script). Students on the voting link are refused. */
function isTeacher_() {
  const me = Session.getEffectiveUser().getEmail();   // "Execute as: Me" → always you
  const visitor = Session.getActiveUser().getEmail(); // whoever opened the page ('' if unknown)
  return !!me && visitor === me;
}
/** Put at the top of every function that reads names or changes your data. */
function teacherOnly_() {
  if (!isTeacher_()) throw new Error('Only the teacher can do that.');
}

// ---- Web app entry point --------------------------------------------------
function doGet(e) {
  const page = String((e && e.parameter && e.parameter.page) || '').toLowerCase();
  // Anyone who is not you only ever gets the voting page.
  if (page === 'vote' || !isTeacher_()) {
    return HtmlService.createHtmlOutputFromFile('Vote')
      .setTitle('Class vote')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  if (page === 'screen') {
    return HtmlService.createHtmlOutputFromFile('Screen')
      .setTitle('Classroom Screen')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  // Class Picker. ScreenSync.html is a small add-on: it copies the groups you make
  // into the "_Groups" tab so the Classroom Screen can show them.
  return HtmlService.createHtmlOutputFromFile('Index')
    .append(HtmlService.createHtmlOutputFromFile('ScreenSync').getContent())
    .setTitle(CONFIG.APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** This web app's address (used for the links between Class Picker and the Classroom Screen). */
function getAppUrl() {
  teacherOnly_();
  try { return ScriptApp.getService().getUrl() || ''; } catch (e) { return ''; }
}

// ---- Helpers ---------------------------------------------------------------

/** Today's date as "yyyy-MM-dd" in the spreadsheet's own time zone. */
function todayKey_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
}

/** Turns whatever is in the date column (a Date or text) into "yyyy-MM-dd". */
function dateKey_(value) {
  if (value instanceof Date) {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    return Utilities.formatDate(value, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  }
  return String(value || '').trim();
}

/** True if a checkbox cell counts as checked (TRUE, or someone typed x / yes). */
function isChecked_(value) {
  if (value === true) return true;
  const s = String(value).trim().toLowerCase();
  return s === 'true' || s === 'x' || s === 'yes' || s === 'y' || s === 'absent';
}

/** Is this tab a class roster? */
function isClassSheet_(sheet) {
  return sheet.getName().indexOf(CONFIG.SKIP_PREFIX) !== 0 && !sheet.isSheetHidden();
}

/** Finds a class tab by name or throws a friendly error. */
function getClassSheet_(className) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(className);
  if (!sheet || !isClassSheet_(sheet)) {
    throw new Error('Could not find the class tab "' + className + '". Was it renamed?');
  }
  return sheet;
}

/** Reads columns A–C for every student row. Returns [] for an empty tab. */
function readRows_(sheet) {
  const first = CONFIG.HEADER_ROWS + 1;
  const last = sheet.getLastRow();
  if (last < first) return [];
  return sheet.getRange(first, 1, last - first + 1, 3).getValues();
}

/**
 * Finds the sheet row for a student. We send both the row number and the name
 * from the page; if rows were sorted/inserted since the page loaded, we fall
 * back to searching by name so we never mark the wrong kid.
 */
function findStudentRow_(sheet, row, name) {
  const rows = readRows_(sheet);
  const idx = row - CONFIG.HEADER_ROWS - 1;
  if (idx >= 0 && idx < rows.length && String(rows[idx][0]).trim() === name) return row;
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === name) return i + CONFIG.HEADER_ROWS + 1;
  }
  throw new Error(name + ' is no longer on the "' + sheet.getName() + '" tab. Tap Refresh.');
}

/** Writes the absent checkbox + date for one row. */
function writeAbsent_(sheet, row, absent) {
  sheet.getRange(row, CONFIG.ABSENT_COL).setValue(absent);
  sheet.getRange(row, CONFIG.DATE_COL).setValue(absent ? new Date() : '');
}

/** Gets a "_" data tab, making it (with a bold header row) the first time. */
function dataSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#e8f0fe');
    sh.setFrozenRows(1);
  }
  return sh;
}

// ---- Functions the Class Picker page calls (google.script.run) --------------

/**
 * Everything the page needs: every class and its students.
 * Always clears absences left over from earlier days.
 * startFresh = true (sent only when the app is first opened) also clears
 * TODAY's absences, if CONFIG.CLEAR_ABSENCES_ON_OPEN is on.
 */
function getData(startFresh) {
  teacherOnly_();
  const clearAll = !!startFresh && CONFIG.CLEAR_ABSENCES_ON_OPEN && freshStartDue_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const today = todayKey_();
    const classes = [];
    SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach(function (sheet) {
      if (!isClassSheet_(sheet)) return;
      const rows = readRows_(sheet);
      const students = [];
      rows.forEach(function (r, i) {
        const name = String(r[0]).trim();
        if (!name) return;                       // skip blank rows
        const rowNum = i + CONFIG.HEADER_ROWS + 1;
        let absent = isChecked_(r[1]);
        if (absent && (clearAll || dateKey_(r[2]) !== today)) {
          // Clear it: either the app was just opened (fresh start), or it was
          // checked on an earlier day / with no date (old).
          writeAbsent_(sheet, rowNum, false);
          absent = false;
        }
        students.push({ row: rowNum, name: name, absent: absent });
      });
      classes.push({ name: sheet.getName(), students: students });
    });
    // sheetUrl powers the "Open my Google Sheet" button at the bottom of the page.
    return {
      today: today, classes: classes,
      rules: readRules_(),       // grouping rules (keep apart / together) from the "_Rules" tab
      settings: readSettings_(), // roles etc. from the "_Settings" tab (so they follow you to any computer)
      sheetUrl: SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      version: CONFIG.VERSION,
      cleared: clearAll          // tells the page the fresh start already happened here
    };
  } finally {
    lock.releaseLock();
  }
}

/** Marks one student absent (true) or present (false). */
function setAbsent(className, row, name, absent) {
  teacherOnly_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getClassSheet_(className);
    const realRow = findStudentRow_(sheet, row, name);
    writeAbsent_(sheet, realRow, !!absent);
    return { row: realRow, absent: !!absent };
  } finally {
    lock.releaseLock();
  }
}

/** Marks everyone in one class present. */
function setAllPresent(className) {
  teacherOnly_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getClassSheet_(className);
    const rows = readRows_(sheet);
    if (rows.length) {
      const first = CONFIG.HEADER_ROWS + 1;
      // Only touch rows that have a name, so empty checkbox rows stay as-is.
      rows.forEach(function (r, i) {
        if (String(r[0]).trim() && (isChecked_(r[1]) || r[2] !== '')) {
          writeAbsent_(sheet, first + i, false);
        }
      });
    }
    return true;
  } finally {
    lock.releaseLock();
  }
}

// ---- Grouping rules ("_Rules" tab) -----------------------------------------
// One row per rule:  Class | Student 1 | Student 2 | Rule (apart / together)
// The tab starts with "_" so the app never treats it as a class. You can edit
// it by hand too; the app's Rules window reads and writes the same rows.
const RULES_SHEET = '_Rules';

/** All rules, grouped by class: { "Period 1": [{a, b, type}], ... } */
function readRules_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(RULES_SHEET);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
    const cls = String(r[0]).trim(), a = String(r[1]).trim(), b = String(r[2]).trim();
    if (!cls || !a || !b) return;
    const type = String(r[3]).trim().toLowerCase().indexOf('together') === 0 ? 'together' : 'apart';
    (out[cls] = out[cls] || []).push({ a: a, b: b, type: type });
  });
  return out;
}

/** Replaces one class's rules with the list sent from the page. */
function saveRules(className, rules) {
  teacherOnly_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(RULES_SHEET);
    if (!sh) {
      sh = ss.insertSheet(RULES_SHEET);
      sh.getRange(1, 1, 1, 4)
        .setValues([['Class', 'Student 1', 'Student 2', 'Rule (apart / together)']])
        .setFontWeight('bold').setBackground('#e8f0fe');
      sh.setFrozenRows(1);
      sh.setColumnWidths(1, 4, 190);
    }
    // Keep every other class's rows, then add this class's new list.
    const keep = [];
    const last = sh.getLastRow();
    if (last >= 2) {
      sh.getRange(2, 1, last - 1, 4).getValues().forEach(function (r) {
        const cls = String(r[0]).trim();
        if (cls && cls !== className) keep.push(r);
      });
      sh.getRange(2, 1, last - 1, 4).clearContent();
    }
    (rules || []).forEach(function (x) {
      keep.push([className, String(x.a), String(x.b), x.type === 'together' ? 'together' : 'apart']);
    });
    if (keep.length) sh.getRange(2, 1, keep.length, 4).setValues(keep);
    return true;
  } finally {
    lock.releaseLock();
  }
}

// ---- Settings ("_Settings" tab) --------------------------------------------
// Settings that should follow you to ANY computer are kept here, one per row:
//   Setting           | Value                                   | What it is
//   Show roles        | TRUE / FALSE                            | ...
//   Roles             | Protocol (new line) Lead (new line) ... | ...
// You can edit the Value column by hand too (one role per line in the Roles cell:
// press Ctrl+Enter, or ⌘+Enter on a Mac, to start a new line inside a cell).
const SETTINGS_SHEET = '_Settings';
const SETTING_ROWS = {   // key the page uses → label shown in column A
  rolesOn: 'Show roles',
  roles: 'Roles'
};

/** Reads the "_Settings" tab → { rolesOn: true/false, roles: [...] } (only what's filled in). */
function readSettings_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS_SHEET);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    const label = String(r[0]).trim(), v = r[1];
    if (label === SETTING_ROWS.rolesOn && v !== '') out.rolesOn = isChecked_(v);
    if (label === SETTING_ROWS.roles && String(v).trim()) {
      out.roles = String(v).split(/\r?\n|\|/).map(function (x) { return x.trim(); }).filter(String).slice(0, 8);
    }
  });
  return out;
}

/**
 * Saves settings sent from the page, e.g. { rolesOn: true, roles: ['Protocol', 'Lead'] }.
 * Creates the "_Settings" tab the first time. Other rows are left alone.
 */
function saveSettings(updates) {
  teacherOnly_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SETTINGS_SHEET);
    if (!sh) {
      sh = ss.insertSheet(SETTINGS_SHEET);
      sh.getRange(1, 1, 1, 3).setValues([['Setting', 'Value', 'What it is']])
        .setFontWeight('bold').setBackground('#e8f0fe');
      sh.setFrozenRows(1);
      sh.setColumnWidth(1, 140); sh.setColumnWidth(2, 220); sh.setColumnWidth(3, 420);
    }
    const notes = {
      rolesOn: 'TRUE = show a role under each name in the groups (Class Picker → Settings).',
      roles: 'One role per line, in order: the 1st student in each group gets the 1st role, and so on.'
    };
    Object.keys(updates || {}).forEach(function (key) {
      const label = SETTING_ROWS[key];
      if (!label) return;                                   // ignore anything unexpected
      let value = updates[key];
      if (key === 'roles') value = (value || []).map(String).slice(0, 8).join('\n');
      if (key === 'rolesOn') value = !!value;
      // Find this setting's row (or add one at the bottom).
      const last = sh.getLastRow();
      const labels = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
      const i = labels.indexOf(label);
      const row = i >= 0 ? i + 2 : last + 1;
      sh.getRange(row, 1, 1, 3).setValues([[label, value, notes[key]]]);
      sh.getRange(row, 2).setWrap(true).setVerticalAlignment('top');
    });
    return true;
  } finally {
    lock.releaseLock();
  }
}

// =========================================================================
//  CLASSROOM SCREEN
// =========================================================================

// ---- Long text in the Sheet ("blobs") ------------------------------------
// One Sheet cell holds at most 50,000 characters. Screen pages and pictures can be
// longer, so each one is saved across several cells in ONE row:
//   A: key   B: last saved   C: number of pieces   D, E, F…: the pieces
const BLOB_PIECE = 45000;

function findKeyRow_(sh, key) {
  const last = sh.getLastRow();
  if (last < 2) return -1;
  const keys = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < keys.length; i++) if (String(keys[i][0]) === key) return i + 2;
  return -1;
}
function writeBlob_(sh, key, text) {
  text = String(text);
  const pieces = [];
  for (let i = 0; i < text.length; i += BLOB_PIECE) pieces.push(text.slice(i, i + BLOB_PIECE));
  if (!pieces.length) pieces.push('');
  let row = findKeyRow_(sh, key);
  if (row < 0) row = sh.getLastRow() + 1;
  else sh.getRange(row, 1, 1, sh.getMaxColumns()).clearContent();   // the old version may have had more pieces
  const need = 3 + pieces.length;
  if (sh.getMaxColumns() < need) sh.insertColumnsAfter(sh.getMaxColumns(), need - sh.getMaxColumns());
  sh.getRange(row, 1, 1, need).setValues([[key, new Date(), pieces.length].concat(pieces)]);
}
function readBlobRow_(values) {
  const n = Number(values[2]) || 0;
  return values.slice(3, 3 + n).join('');
}
function readBlob_(sh, key) {
  const row = findKeyRow_(sh, key);
  if (row < 0) return null;
  return readBlobRow_(sh.getRange(row, 1, 1, sh.getLastColumn()).getValues()[0]);
}
function deleteKeyRow_(sh, key) {
  const row = findKeyRow_(sh, key);
  if (row > 0) sh.deleteRow(row);
}

const SCREEN_SHEET = '_Screen';         // keys: deck:<id> (screen decks), tpl:<name>, settings (folders…), class:<name> (version 1)
const PICS_SHEET = '_ScreenPics';       // keys: pic ids
const GROUPS_SHEET = '_Groups';         // one row per class: Class | Saved | Groups (JSON)
const VOTES_SHEET = '_Votes';
const screenSheet_ = () => dataSheet_(SCREEN_SHEET, ['Key (do not edit)', 'Last saved', 'Pieces', 'Data']);
const picsSheet_ = () => dataSheet_(PICS_SHEET, ['Picture id (do not edit)', 'Added', 'Pieces', 'Data']);

/** Everything the Classroom Screen needs when it opens. */
function getScreenData() {
  teacherOnly_();
  markFreshDone_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const classes = ss.getSheets().filter(isClassSheet_).map(function (s) { return s.getName(); });
  const boards = {}, templates = {}, decks = {};
  let settings = null;
  const sh = ss.getSheetByName(SCREEN_SHEET);
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r) {
      const key = String(r[0]);
      if (!key) return;
      const text = readBlobRow_(r);
      if (key.indexOf('deck:') === 0) decks[key.slice(5)] = text;
      else if (key.indexOf('class:') === 0) boards[key.slice(6)] = text;
      else if (key.indexOf('tpl:') === 0) templates[key.slice(4)] = text;
      else if (key === 'settings') settings = text;
    });
  }
  return {
    today: todayKey_(),
    classes: classes,
    decks: decks,              // JSON text per screen deck
    boards: boards,            // version 1 screens (one per class); turned into decks the first time
    templates: templates,      // JSON text per template name
    settings: settings,        // JSON text (custom symbols, voting link …)
    groups: readAllGroups_(),  // today's groups from Class Picker, per class
    version: CONFIG.SCREEN_VERSION,
    appUrl: (function () { try { return ScriptApp.getService().getUrl() || ''; } catch (e) { return ''; } })()
  };
}

/** Saves one screen deck, a template, or the settings. key = "deck:<id>", "tpl:Lab day" or "settings". */
function saveScreenItem(key, json) {
  teacherOnly_();
  key = String(key);
  if (!/^(deck:|class:|tpl:).+|^settings$/.test(key)) throw new Error('Unknown item: ' + key);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    writeBlob_(screenSheet_(), key, json);
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** Deletes a template (or other saved item). */
function deleteScreenItem(key) {
  teacherOnly_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    deleteKeyRow_(screenSheet_(), String(key));
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** Saves a picture (a "data:image/jpeg;base64,…" text) and returns its id. */
function saveScreenPic(dataUrl) {
  teacherOnly_();
  dataUrl = String(dataUrl || '');
  if (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(dataUrl)) throw new Error('That is not a picture.');
  if (dataUrl.length > 2500000) throw new Error('That picture is too big.');
  const id = 'p' + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    writeBlob_(picsSheet_(), id, dataUrl);
    return id;
  } finally {
    lock.releaseLock();
  }
}

/** Returns a saved picture's data, or '' if it's gone. */
function getScreenPic(id) {
  teacherOnly_();
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PICS_SHEET);
  return (sh && readBlob_(sh, String(id))) || '';
}

// ---- Fresh start once a day ------------------------------------------------
/**
 * True if today's fresh start (everyone "here") hasn't happened yet, and marks it done.
 * With FRESH_START: 'open' it's always true (the old way). Classroom Screen also marks it
 * done when it opens, so attendance taken there first is kept when Class Picker opens.
 */
function freshStartDue_() {
  if (CONFIG.FRESH_START === 'open') return true;
  const props = PropertiesService.getScriptProperties(), today = todayKey_();
  if (props.getProperty('freshDay') === today) return false;
  props.setProperty('freshDay', today);
  return true;
}
/** Classroom Screen opened: today's fresh start counts as done (old days' absences still clear by date). */
function markFreshDone_() {
  if (CONFIG.FRESH_START === 'open') return;
  try { PropertiesService.getScriptProperties().setProperty('freshDay', todayKey_()); } catch (e) { /* not important */ }
}

// ---- Making groups in Classroom Screen ----------------------------------------
/**
 * Everything the Classroom Screen needs to make groups for one class, the same way
 * Class Picker does: the students (with today's absences), the rules and the roles.
 */
function getGroupMaker(className) {
  teacherOnly_();
  const sheet = getClassSheet_(String(className));
  const today = todayKey_();
  const students = [];
  readRows_(sheet).forEach(function (r, i) {
    const name = String(r[0]).trim();
    if (!name) return;
    students.push({ row: i + CONFIG.HEADER_ROWS + 1, name: name, absent: isChecked_(r[1]) && dateKey_(r[2]) === today });
  });
  return {
    today: today, students: students,
    rules: readRules_()[className] || [],
    settings: readSettings_(),
    snapshot: readAllGroups_()[className] || null
  };
}

// ---- Groups from Class Picker ("_Groups" tab) ------------------------------
// Class Picker (ScreenSync.html) sends the groups every time they change:
//   { cls, day, groups: [{ label, names: [...] }], roles: [...] }
function saveGroupsSnapshot(snap) {
  teacherOnly_();
  if (!snap || !snap.cls || !Array.isArray(snap.groups)) return false;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = dataSheet_(GROUPS_SHEET, ['Class', 'Saved', 'Groups (from Class Picker, do not edit)']);
    const clean = {
      cls: String(snap.cls), day: String(snap.day || todayKey_()),
      savedAt: new Date().toISOString(),
      groups: snap.groups.slice(0, 40).map(function (g) {
        const out = { label: String(g.label || '').slice(0, 40), names: (g.names || []).slice(0, 12).map(String) };
        if (Array.isArray(g.keys)) out.keys = g.keys.slice(0, 12).map(function (k) { return String(k).slice(0, 80); });
        return out;
      }),
      roles: (snap.roles || []).slice(0, 8).map(String),
      by: snap.by === 'screen' ? 'screen' : 'picker',   // which page made this change
      made: Date.now()                                    // newer changes win, on both pages
    };
    let row = findKeyRow_(sh, clean.cls);
    if (row < 0) row = sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, 3).setValues([[clean.cls, new Date(), JSON.stringify(clean)]]);
    return clean.made;
  } finally {
    lock.releaseLock();
  }
}
function readAllGroups_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GROUPS_SHEET);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (r) {
    try { if (r[0]) out[String(r[0])] = JSON.parse(r[2]); } catch (e) { /* skip a damaged row */ }
  });
  return out;
}
/** The newest groups for every class (the Groups widget's ⟳ button). */
function getGroupsSnapshots() {
  teacherOnly_();
  return { today: todayKey_(), groups: readAllGroups_() };
}

// ---- Polls ----------------------------------------------------------------
// The open poll is kept in Script Properties: { id, q, opts: [...], open: true }.
// Votes go in "_Votes": Poll | Device | Choice | Time. A device = one Chromebook
// browser (a random code saved on it). Students can change their vote.
function openPoll(poll) {
  teacherOnly_();
  const p = {
    id: String(poll.id).slice(0, 40), q: String(poll.q || '').slice(0, 200),
    opts: (poll.opts || []).slice(0, 6).map(function (o) { return String(o).slice(0, 80); }), open: true
  };
  if (!p.id || p.opts.length < 2) throw new Error('A poll needs at least 2 choices.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    // Remove votes from older polls so the tab stays small.
    const sh = dataSheet_(VOTES_SHEET, ['Poll', 'Device', 'Choice', 'Time']);
    const last = sh.getLastRow();
    if (last >= 2) {
      const keep = sh.getRange(2, 1, last - 1, 4).getValues().filter(function (r) { return String(r[0]) === p.id; });
      sh.getRange(2, 1, last - 1, 4).clearContent();
      if (keep.length) sh.getRange(2, 1, keep.length, 4).setValues(keep);
    }
    PropertiesService.getScriptProperties().setProperty('poll', JSON.stringify(p));
    return true;
  } finally {
    lock.releaseLock();
  }
}
function closePoll() {
  teacherOnly_();
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty('poll');
  if (raw) { const p = JSON.parse(raw); p.open = false; props.setProperty('poll', JSON.stringify(p)); }
  return true;
}
/** Vote counts for one poll: [n0, n1, …]. */
/* ===================== Classroom Screen: live timers (version 3) =====================
   Jaime (Dec 24): "if I open this on my laptop and add time I want it to also adjust on my desktop".
   Each timer / stopwatch press is stored here for its deck: { widgetId: { seq, at, st } }.
   seq = change number (goes up by 1 each press), at = this server's clock when it was stored,
   st = the timer's state at that moment. Every open copy of the deck asks getLiveTimers every
   2 seconds and copies any newer change. Kept in the script cache (fast, no Sheet rows),
   which forgets after 6 hours of no presses: that's fine for a class period. */
const LIVE_TTL = 21600;   // seconds (6 hours, the most the cache allows)

function liveKey_(deckId) {
  if (!/^[\w-]{1,60}$/.test(String(deckId || ''))) throw new Error('Bad deck id');
  return 'live:' + deckId;
}

/** Returns the server's clock and the newest state of every timer in the deck. */
function getLiveTimers(deckId) {
  teacherOnly_();
  const raw = CacheService.getScriptCache().get(liveKey_(deckId));
  return { now: Date.now(), timers: raw ? JSON.parse(raw) : {} };
}

/** Stores one timer's new state (st = small object from the page). Returns { now, seq }. */
function setLiveTimer(deckId, widgetId, st) {
  teacherOnly_();
  if (!/^[\w-]{1,60}$/.test(String(widgetId || ''))) throw new Error('Bad widget id');
  const json = JSON.stringify(st || {});
  if (json.length > 2000) throw new Error('Timer state too big');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache(), key = liveKey_(deckId);
    const raw = cache.get(key), all = raw ? JSON.parse(raw) : {};
    const now = Date.now();
    const seq = (all[widgetId] ? all[widgetId].seq : 0) + 1;
    all[widgetId] = { seq: seq, at: now, st: JSON.parse(json) };
    // keep the list short: drop timers nobody has pressed for 6 hours
    Object.keys(all).forEach(function (k) { if (now - all[k].at > LIVE_TTL * 1000) delete all[k]; });
    cache.put(key, JSON.stringify(all), LIVE_TTL);
    return { now: now, seq: seq };
  } finally {
    lock.releaseLock();
  }
}

function getPollResults(id, howMany) {
  teacherOnly_();
  const counts = [];
  for (let i = 0; i < (howMany || 6); i++) counts.push(0);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(VOTES_SHEET);
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (r) {
      const c = Number(r[2]);
      if (String(r[0]) === String(id) && c >= 0 && c < counts.length) counts[c]++;
    });
  }
  return counts;
}

// ---- Student voting page (Vote.html). These two are the ONLY functions students can use.
/** The open poll (question + choices only — never any names), or null. */
function getVotePoll() {
  const raw = PropertiesService.getScriptProperties().getProperty('poll');
  if (!raw) return null;
  const p = JSON.parse(raw);
  return p.open ? { id: p.id, q: p.q, opts: p.opts } : null;
}
/** Saves (or changes) one device's vote. */
function castVote(pollId, device, choice) {
  const p = getVotePoll();
  if (!p || p.id !== String(pollId)) throw new Error('closed');
  choice = Number(choice);
  device = String(device || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  if (!device || !(choice >= 0 && choice < p.opts.length)) throw new Error('bad vote');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = dataSheet_(VOTES_SHEET, ['Poll', 'Device', 'Choice', 'Time']);
    const last = sh.getLastRow();
    let row = -1;
    if (last >= 2) {
      const v = sh.getRange(2, 1, last - 1, 2).getValues();
      for (let i = 0; i < v.length; i++) if (String(v[i][0]) === p.id && String(v[i][1]) === device) { row = i + 2; break; }
    }
    if (row < 0) row = last + 1;
    sh.getRange(row, 1, 1, 4).setValues([[p.id, device, choice, new Date()]]);
    return true;
  } finally {
    lock.releaseLock();
  }
}

// ---- Sheet-side conveniences ----------------------------------------------

/**
 * Runs automatically when YOU edit the sheet by hand. If you tick an absent
 * box directly in the sheet, this stamps today's date next to it (so the app
 * knows it's today's absence). Unticking clears the date.
 */
function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (!isClassSheet_(sheet)) return;
  const r = e.range;
  // Only care if the edit touched column B below the headers.
  if (r.getColumn() > CONFIG.ABSENT_COL || r.getLastColumn() < CONFIG.ABSENT_COL) return;
  for (let row = Math.max(r.getRow(), CONFIG.HEADER_ROWS + 1); row <= r.getLastRow(); row++) {
    const v = sheet.getRange(row, CONFIG.ABSENT_COL).getValue();
    sheet.getRange(row, CONFIG.DATE_COL).setValue(isChecked_(v) ? new Date() : '');
  }
}

/** Adds the "Class Picker" menu to the spreadsheet. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Class Picker')
    .addItem('Add a new class tab…', 'menuAddClass')
    .addItem('Clear today\'s absences (all classes)', 'menuClearAbsences')
    .addSeparator()
    .addItem('Set up sample classes', 'menuSetupSample')
    .addToUi();
}

/** Builds a correctly formatted class tab. */
function buildClassSheet_(name, students) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.insertSheet(name);
  sheet.getRange(1, 1, 1, 3)
    .setValues([['Student name', 'Absent?', 'Marked absent on (auto)']])
    .setFontWeight('bold')
    .setBackground('#e8f0fe');
  sheet.setFrozenRows(1);
  sheet.getRange(2, CONFIG.ABSENT_COL, CONFIG.CHECKBOX_ROWS, 1).insertCheckboxes();
  sheet.getRange(2, CONFIG.DATE_COL, CONFIG.CHECKBOX_ROWS, 1)
    .setNumberFormat('ddd mmm d')
    .setFontColor('#80868b');
  sheet.setColumnWidth(1, 220);
  sheet.setColumnWidth(2, 80);
  sheet.setColumnWidth(3, 180);
  if (students && students.length) {
    sheet.getRange(2, 1, students.length, 1).setValues(students.map(function (s) { return [s]; }));
  }
  return sheet;
}

function menuAddClass() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('New class tab', 'Name for the class (e.g. "Period 4 Biology"):', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const name = res.getResponseText().trim();
  if (!name) return;
  if (SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name)) {
    ui.alert('There is already a tab called "' + name + '".');
    return;
  }
  buildClassSheet_(name, []).activate();
  ui.alert('Done! Paste or type student names in column A, starting in row 2.');
}

function menuClearAbsences() {
  SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach(function (sheet) {
    if (isClassSheet_(sheet)) setAllPresent(sheet.getName());
  });
  SpreadsheetApp.getActiveSpreadsheet().toast('Everyone is marked present.');
}

/** Creates two sample classes + an instructions tab (made-up names). */
function menuSetupSample() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const samples = {
    'Period 1 (sample)': ['Ana G.', 'Ben T.', 'Carlos M.', 'Dana L.', 'Emi N.', 'Farah K.',
      'Gabe R.', 'Hoa P.', 'Isaac W.', 'Jada S.', 'Khoa V.', 'Luis A.', 'Maya C.', 'Nico F.'],
    'Period 2 (sample)': ['Omar B.', 'Priya D.', 'Quinn H.', 'Rosa J.', 'Sam K.', 'Tran L.',
      'Uma M.', 'Victor O.', 'Wen Q.', 'Ximena R.']
  };
  Object.keys(samples).forEach(function (name) {
    if (!ss.getSheetByName(name)) buildClassSheet_(name, samples[name]);
  });
  if (!ss.getSheetByName('_How to use')) {
    const help = ss.insertSheet('_How to use', 0);
    help.getRange('A1:A9').setValues([
      ['Class Picker — how to use this sheet'],
      ['• Each tab = one class. Names in column A starting at row 2.'],
      ['• Column B "Absent?" — check it here OR tap the name in the app. It saves both ways.'],
      ['• Column C fills in by itself. Absences reset automatically the next day.'],
      ['• Tabs starting with _ (like this one) are ignored by the app.'],
      ['• Add a class: Class Picker menu → Add a new class tab.'],
      ['• Rename / reorder tabs freely — the app shows them in tab order.'],
      ['• Delete the "(sample)" tabs once your real classes are in.'],
      ['• Hidden tabs are also ignored (handy for last semester\'s classes).']
    ]);
    help.getRange('A1').setFontWeight('bold').setFontSize(14);
    help.setColumnWidth(1, 640);
  }
  // Remove the blank default "Sheet1" if it's still empty.
  const blank = ss.getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
  ss.toast('Sample classes added.');
}
