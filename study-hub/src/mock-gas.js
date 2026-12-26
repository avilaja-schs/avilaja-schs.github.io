/* TEST/DEMO ONLY - pretends to be Google Apps Script so Code.gs + Index.html run in a normal browser.
   The fake "Sheet" lives in this browser (localStorage). Nothing is sent to Google. */
(function () {
  var KEY = 'studyhub-demo-v1';
  var USERS = {
    teacher: { email: 'teacher@example.org', label: 'Teacher' },
    maria: { email: 'maria@student.example.org', label: 'Student: Maria' },
    bao: { email: 'bao@student.example.org', label: 'Student: Bao' },
    newkid: { email: 'new@student.example.org', label: 'New student' },
    nosignin: { email: '', label: 'Not signed in' }
  };
  var m = /as=(\w+)/.exec(location.hash || '');
  var who = m && USERS[m[1]] ? m[1] : 'teacher';
  var custom = /as=e-(\w+)/.exec(location.hash || ''); // tests: #as=e-sam -> sam@student.example.org
  if (custom) { USERS['e-' + custom[1]] = { email: custom[1] + '@student.example.org', label: custom[1] }; who = 'e-' + custom[1]; }
  window.__demoWho = who; window.__demoUsers = USERS;
  var DB = null;
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  window.__demoFresh = !DB;
  if (!DB) DB = { sheets: {} };
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
  window.__demoPersist = persist;
  window.__demoReset = function () { try { localStorage.removeItem(KEY); } catch (e) {} };
  window.__demoDB = function () { return DB; };
  // Other tabs (other "students") may have saved changes: read the newest copy before each call
  window.__demoSync = function () { try { var f = JSON.parse(localStorage.getItem(KEY)); if (f) DB = f; } catch (e) {} DB.cache = DB.cache || {}; DB.props = DB.props || {}; DB.triggers = DB.triggers || []; };

  function Range(rows, r, c, nr, nc) {
    this.setValues = function (vals) {
      for (var i = 0; i < nr; i++) { while (rows.length < r + i) rows.push([]); var row = rows[r + i - 1];
        for (var j = 0; j < nc; j++) row[c + j - 1] = vals[i][j]; }
      return this;
    };
    this.getValues = function () {
      var out = [];
      for (var i = 0; i < nr; i++) { var row = rows[r + i - 1] || [], o = [];
        for (var j = 0; j < nc; j++) { var v = row[c + j - 1]; o.push(v === undefined || v === null ? '' : v); } out.push(o); }
      return out;
    };
    this.clearContent = function () { for (var i = 0; i < nr; i++) { var row = rows[r + i - 1]; if (row) for (var j = 0; j < nc; j++) row[c + j - 1] = ''; } return this; };
    this.setValue = function (v) { return this.setValues([[v]]); };
    this.setFontWeight = this.setNumberFormat = function () { return this; };
  }
  function Sheet(name) {
    var rows = DB.sheets[name];
    this.getLastRow = function () { for (var i = rows.length; i > 0; i--) if ((rows[i - 1] || []).some(function (v) { return v !== '' && v != null; })) return i; return 0; };
    this.getRange = function (r, c, nr, nc) { return new Range(rows, r, c, nr || 1, nc || 1); };
    this.setFrozenRows = function () {};
    this.deleteRow = function (r) { rows.splice(r - 1, 1); };
    this.deleteRows = function (r, n) { rows.splice(r - 1, n); };
  }
  window.SpreadsheetApp = { getActiveSpreadsheet: function () { return {
    getSheetByName: function (n) { return DB.sheets[n] ? new Sheet(n) : null; },
    insertSheet: function (n) { DB.sheets[n] = []; return new Sheet(n); }
  }; } };
  window.Session = {
    getActiveUser: function () { return { getEmail: function () { return window.__demoEmail != null ? window.__demoEmail : USERS[window.__demoWho].email; } }; },
    getEffectiveUser: function () { return { getEmail: function () { return USERS.teacher.email; } }; },
    getScriptTimeZone: function () { return 'America/Los_Angeles'; }
  };
  window.LockService = { getScriptLock: function () { return { waitLock: function () {}, releaseLock: function () {} }; } };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  window.Utilities = {
    formatDate: function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); },
    getUuid: function () { return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (ch) { var r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16); }); } };
  DB.triggers = DB.triggers || []; DB.cache = DB.cache || {}; DB.props = DB.props || {};
  window.CacheService = { getScriptCache: function () { return {
    get: function (k) { var c = DB.cache[k]; return c && c.exp > Date.now() ? c.v : null; },
    put: function (k, v, ttl) { if (String(v).length > 100000) throw new Error('Cache value too big'); DB.cache[k] = { v: String(v), exp: Date.now() + (ttl || 600) * 1000 }; },
    remove: function (k) { delete DB.cache[k]; },
    getAll: function (keys) { var o = {}; keys.forEach(function (k) { var c = DB.cache[k]; if (c && c.exp > Date.now()) o[k] = c.v; }); return o; }
  }; } };
  window.PropertiesService = { getScriptProperties: function () { return {
    getProperty: function (k) { return DB.props[k] == null ? null : DB.props[k]; },
    setProperty: function (k, v) { if (String(v).length > 9000) throw new Error('Property too big'); DB.props[k] = String(v); },
    deleteProperty: function (k) { delete DB.props[k]; }
  }; } };
  window.ScriptApp = {
    getService: function () { return { getUrl: function () { return 'https://script.google.com/macros/s/YOUR-DEPLOYMENT-ID/exec'; } }; },
    getProjectTriggers: function () { return DB.triggers.map(function (h) { return { getHandlerFunction: function () { return h; }, _h: h }; }); },
    deleteTrigger: function (t) { DB.triggers = DB.triggers.filter(function (h) { return h !== t._h; }); },
    newTrigger: function (h) { var b = { timeBased: function () { return b; }, everyHours: function () { return b; }, create: function () { DB.triggers.push(h); } }; return b; }
  };

  // google.script.run look-alike: JSON copies in and out, async, errors go to the failure handler
  window.__demoCalls = [];
  function runner(ok, fail) {
    return new Proxy({}, { get: function (_, name) {
      if (name === 'withSuccessHandler') return function (f) { return runner(f, fail); };
      if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
      return function () {
        var args = JSON.parse(JSON.stringify([].slice.call(arguments)));
        window.__demoCalls.push(name);
        setTimeout(function () {
          try {
            window._cache = {}; window.__demoSync();
            var fn = window[name];
            if (typeof fn !== 'function' || /_$/.test(name)) throw new Error('Script function not found: ' + name);
            var r = fn.apply(null, args); persist();
            if (ok) ok(r === undefined ? null : JSON.parse(JSON.stringify(r)));
          } catch (e) { if (fail) fail(e instanceof Error ? e : new Error(String(e))); }
        }, 120);
      };
    } });
  }
  window.google = { script: { run: runner(null, null) } };

  // Demo bar to switch who is "signed in"
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.setAttribute('style', 'background:#2b2200;color:#fff;padding:8px 14px;font:14px Lexend,system-ui,sans-serif;display:flex;gap:8px;flex-wrap:wrap;align-items:center');
    bar.innerHTML = '<strong>DEMO</strong> (saved only in this browser, not in Google) · View as:';
    Object.keys(USERS).forEach(function (k) {
      if (/^e-/.test(k)) return;
      var b = document.createElement('button');
      b.textContent = USERS[k].label;
      b.setAttribute('style', 'border-radius:8px;border:1px solid #fff;padding:6px 10px;cursor:pointer;' + (k === who ? 'background:#f5c400;color:#2b2200;font-weight:700' : 'background:transparent;color:#fff'));
      b.onclick = function () { location.hash = 'as=' + k; location.reload(); };
      bar.appendChild(b);
    });
    var bt = document.createElement('button'); bt.textContent = '🤖 Add practice students to the live game';
    bt.setAttribute('style', 'border-radius:8px;border:1px solid #f5c400;padding:6px 10px;background:transparent;color:#f5c400;cursor:pointer');
    bt.onclick = function () { var msg = window.__demoBots(); var t = document.getElementById('toast'); if (t) { t.textContent = msg; t.hidden = false; setTimeout(function () { t.hidden = true; }, 4000); } };
    if (who === 'teacher') bar.appendChild(bt);
    var r = document.createElement('button'); r.textContent = 'Reset demo';
    r.setAttribute('style', 'margin-left:auto;border-radius:8px;border:1px solid #fff;padding:6px 10px;background:transparent;color:#fff;cursor:pointer');
    r.onclick = function () { window.__demoReset(); location.reload(); };
    bar.appendChild(r);
    document.body.insertBefore(bar, document.body.firstChild);
  });
})();
