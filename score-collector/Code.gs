/**
 * SCORE COLLECTOR - version 1
 * Receives TEST PREP scores from Jaime's lab pages (avilaja-schs.github.io)
 * and adds one row per student to the "Scores" tab of this Google Sheet.
 *
 * Setup (once): paste this file into Extensions > Apps Script, then
 *   Deploy > New deployment > Web app
 *   Execute as: Me    Who has access: Anyone
 * Copy the Web app URL and give it to Claude.
 *
 * Safety: this web app can ONLY add rows. It never sends any Sheet data back,
 * so nobody can read student names or scores through it. Only you can open the Sheet.
 */
var VERSION = 1;
var TAB = "Scores";
var HEADERS = ["Time", "Lab", "Name", "Period", "Score", "Out of", "Passed", "Language"];

// Labs allowed to send scores (add new lab names here as they get the feature)
var LABS = ["Seaweed ID Lab", "Microscope 3D Lab", "Genetics Detective", "Food Web Detective",
            "Population Detective", "Harmful Algal Blooms", "Sample & Estimate"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var lab = clean_(d.lab, 60), name = clean_(d.name, 60), period = clean_(d.period, 10);
    var score = Number(d.score), total = Number(d.total);
    if (LABS.indexOf(lab) < 0) return reply_("unknown lab");
    if (!name) return reply_("missing name");
    if (!(total > 0 && total <= 100 && score >= 0 && score <= total)) return reply_("bad score");
    lock.waitLock(10000);
    var sheet = tab_();
    sheet.appendRow([new Date(), lab, name, period, score, total, d.passed ? "Yes" : "No", clean_(d.lang, 5)]);
    return reply_("ok");
  } catch (err) {
    return reply_("error");
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// Opening the web app link in a browser just shows that it is running.
function doGet() {
  return ContentService.createTextOutput("Score collector is running - version " + VERSION);
}

function tab_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(TAB);
  if (!sheet) {
    // first run: reuse the starter tab if it is empty or already has our headers
    var first = ss.getSheets()[0];
    if (first.getLastRow() === 0 || first.getRange(1, 1).getValue() === "Time") { first.setName(TAB); sheet = first; }
    else sheet = ss.insertSheet(TAB);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sheet;
}

// Strip anything that could act as a formula, and cap the length.
function clean_(v, max) {
  var s = String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply_(msg) {
  return ContentService.createTextOutput(msg);
}
