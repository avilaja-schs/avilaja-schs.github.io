// Fake google.script.run for testing outside Apps Script. Keeps "the Sheet" in memory.
(function () {
  const db = window.__db = {
    classes: ['Period 1', 'Period 2', 'Period 4', 'Period 5'], items: {}, pics: {}, poll: null, votes: [],
    groups: {
      'Period 1': { cls: 'Period 1', day: '2026-12-21', savedAt: new Date().toISOString(), roles: ['Protocol', 'Lead', 'Video/Material'],
        groups: Array.from({ length: 11 }, (_, i) => ({ label: 'Group ' + (i + 1), names: ['Ana G.', 'Bartholomew T.', 'Hoa P.'].map((n) => n + (i || '')) })) }
    },
    calls: [], fail: false
  };
  try { Object.assign(db.items, JSON.parse(sessionStorage.getItem('mockItems') || '{}')); Object.assign(db.pics, JSON.parse(sessionStorage.getItem('mockPics') || '{}')); } catch (e) {}
  const persist = () => { try { sessionStorage.setItem('mockItems', JSON.stringify(db.items)); sessionStorage.setItem('mockPics', JSON.stringify(db.pics)); } catch (e) {} };
  const today = '2026-12-21';
  const realNow = () => Date.now() - (window.__skew || 0);
  const api = {
    getScreenData: () => ({ today, classes: db.classes, boards: Object.fromEntries(Object.entries(db.items).filter(([k]) => k.startsWith('class:')).map(([k, v]) => [k.slice(6), v])),
      templates: Object.fromEntries(Object.entries(db.items).filter(([k]) => k.startsWith('tpl:')).map(([k, v]) => [k.slice(4), v])), settings: db.items.settings || null,
      decks: Object.fromEntries(Object.entries(db.items).filter(([k]) => k.startsWith('deck:')).map(([k, v]) => [k.slice(5), v])),
      groups: db.groups, version: 4, appUrl: 'https://script.google.com/macros/s/TEST/exec' }),
    saveScreenItem: (k, j) => { if (j.length > 400000) throw new Error('too big'); db.items[k] = j; persist(); return true; },
    deleteScreenItem: (k) => { delete db.items[k]; return true; },
    saveScreenPic: (d) => { const id = 'p' + Object.keys(db.pics).length + Date.now(); db.pics[id] = d; persist(); return id; },
    getScreenPic: (id) => db.pics[id] || '',
    getGroupsSnapshots: () => ({ today, groups: db.groups }),
    openPoll: (p) => { db.poll = Object.assign({}, p, { open: true }); db.votes = []; return true; },
    closePoll: () => { if (db.poll) db.poll.open = false; return true; },
    getPollResults: (id, n) => { const c = Array(n || 6).fill(0); db.votes.filter((v) => v.id === id).forEach((v) => c[v.c]++); return c; },
    getVotePoll: () => (db.poll && db.poll.open ? { id: db.poll.id, q: db.poll.q, opts: db.poll.opts } : null),
    castVote: (id, dev, c) => { if (!db.poll || !db.poll.open || db.poll.id !== id) throw new Error('closed'); db.votes = db.votes.filter((v) => !(v.id === id && v.dev === dev)); db.votes.push({ id, dev, c }); return true; },
    // live timers: kept in localStorage so two test pages share them; "server clock" = real time (pages may fake their own clock with __skew)
    getLiveTimers: (deck) => ({ now: realNow(), timers: JSON.parse(localStorage.getItem('mockLive:' + deck) || '{}') }),
    setLiveTimer: (deck, wid, st) => {
      const all = JSON.parse(localStorage.getItem('mockLive:' + deck) || '{}'), now = realNow();
      all[wid] = { seq: (all[wid] ? all[wid].seq : 0) + 1, at: now, st }; localStorage.setItem('mockLive:' + deck, JSON.stringify(all)); db.liveSets = (db.liveSets || 0) + 1;
      return { now, seq: all[wid].seq };
    },
    getAppUrl: () => 'https://script.google.com/macros/s/TEST/exec',
    saveGroupsSnapshot: (s) => { const made = Date.now(); db.groups[s.cls] = Object.assign({ savedAt: new Date().toISOString() }, JSON.parse(JSON.stringify(s)), { made, by: s.by === 'screen' ? 'screen' : 'picker' }); db.snapsSaved = (db.snapsSaved || 0) + 1; return made; },
    // making groups in the Classroom Screen: a pretend class list (14 students), with rules and roles
    getPickerData: () => { const r = api.getGroupMaker('Period 1'); return { today, classes: [{ name: 'Period 1', students: r.students }] }; },
    getGroupMaker: (cls) => {
      db.roster = db.roster || {};
      if (!db.roster[cls]) db.roster[cls] = ['Ana G.', 'Ben T.', 'Carlos M.', 'Dana L.', 'Emi N.', 'Farah K.', 'Gabe R.', 'Hoa P.', 'Isaac W.', 'Jada S.', 'Khoa V.', 'Luis A.', 'Maya C.', 'Nico F.'].map((name, i) => ({ row: i + 2, name, absent: false }));
      return { today, students: JSON.parse(JSON.stringify(db.roster[cls])), rules: (db.rules || {})[cls] || [], settings: db.gmSettings || { rolesOn: true, roles: ['Protocol', 'Lead', 'Video/Material'] }, snapshot: db.groups[cls] || null };
    },
    setAbsent: (cls, row, name, absent) => { const s = ((db.roster || {})[cls] || []).find((x) => x.name === name); if (s) s.absent = !!absent; db.absentCalls = (db.absentCalls || 0) + 1; return { row, absent: !!absent }; }
  };
  function runner(ok, fail) {
    return new Proxy({}, { get(_, name) {
      if (name === 'withSuccessHandler') return (f) => runner(f, fail);
      if (name === 'withFailureHandler') return (f) => runner(ok, f);
      return (...args) => setTimeout(() => {
        db.calls.push(name);
        try {
          if (db.fail) throw new Error('offline');
          if (window.__sharedSheet) { const sh = JSON.parse(localStorage.getItem('mockShared') || 'null'); if (sh) { db.groups = sh.groups; db.roster = sh.roster; } }
          const r = api[name](...JSON.parse(JSON.stringify(args)));
          if (window.__sharedSheet) localStorage.setItem('mockShared', JSON.stringify({ groups: db.groups, roster: db.roster || {} }));
          ok && ok(JSON.parse(JSON.stringify(r === undefined ? null : r)));
        }
        catch (e) { fail && fail(e); }
      }, 25);
    } });
  }
  window.google = { script: { get run() { return runner(null, null); },
    // like Apps Script: tells the page the ?parameters of its address
    url: { getLocation(cb) { const q = {}; new URLSearchParams(location.search).forEach((v, k) => (q[k] = v)); setTimeout(() => cb({ parameter: q, hash: location.hash.slice(1) }), 0); } } } };
})();
