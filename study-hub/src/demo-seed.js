/* TEST/DEMO ONLY - fills the fake Sheet with sample classes, sets and progress
   by calling the REAL Code.gs functions (so the demo also tests the server code). */
(function () {
  if (!window.__demoFresh) return;
  var keep = window.__demoWho;
  function as(k, fn) { window.__demoWho = k; window._cache = {}; try { return fn(); } finally { window.__demoWho = keep; window._cache = {}; } }
  var td = as('teacher', function () { saveClass({ name: 'Marine Biology', periods: '1, 2' }); return saveClass({ name: 'Biology', periods: '4, 5' }); });
  var p2 = td.classes[0], p4 = td.classes[1];
  var kelp = as('teacher', function () {
    return saveSet({ title: 'Kelp forest vocabulary', description: 'Sample set for the demo.', folder: 'Marine Biology, QL', termLang: 'en', defLang: 'en', cards: [
      { quiz: 1, term: 'Holdfast', definition: 'The root-like part that anchors a kelp to rocks.', es: 'La parte parecida a una raíz que sujeta el kelp a las rocas.', vi: 'Phần giống như rễ giúp tảo bẹ bám chặt vào đá.' },
      { quiz: 1, term: 'Stipe', definition: 'The stem-like part of a kelp that holds up the blades.', es: 'La parte parecida a un tallo que sostiene las láminas del kelp.', vi: 'Phần giống như thân giúp nâng đỡ các phiến lá của tảo bẹ.' },
      { quiz: 1, term: 'Blade', definition: 'The leaf-like part of a kelp where most photosynthesis happens.', es: 'La parte parecida a una hoja donde ocurre la mayor parte de la fotosíntesis.', vi: 'Phần giống như lá, nơi diễn ra phần lớn quá trình quang hợp.' },
      { quiz: 1, term: 'Pneumatocyst', definition: 'A gas-filled float that holds kelp up toward sunlight.' },
      { term: 'Bull kelp', definition: 'Nereocystis luetkeana: the main canopy kelp of Northern California, with one big float.' },
      { term: 'Purple sea urchin', definition: 'A grazer that eats kelp; too many can turn a kelp forest into an urchin barren.' },
      { quiz: 1, term: 'Sea otter', definition: 'A keystone species that eats sea urchins and helps kelp forests stay healthy.' },
      { term: 'Sunflower sea star', definition: 'A large sea star that eats urchins; most died from sea star wasting disease starting in 2013.' },
      { quiz: 1, term: 'Urchin barren', definition: 'An area of sea floor where urchins have eaten most of the kelp.' },
      { term: 'Upwelling', definition: 'Wind pushes surface water away and cold, nutrient-rich deep water rises.' }
    ] });
  });
  var cells = as('teacher', function () {
    return saveSet({ title: 'Cell parts', description: '', folder: 'Biology', termLang: 'en', defLang: 'en', cards: [
      { term: 'Nucleus', definition: "Holds the cell's DNA and controls the cell." },
      { term: 'Mitochondria', definition: 'Release energy from food (cellular respiration).' },
      { term: 'Ribosome', definition: 'Makes proteins.' },
      { term: 'Cell membrane', definition: 'Controls what goes in and out of the cell.' },
      { term: 'Chloroplast', definition: 'Uses sunlight to make sugar (photosynthesis) in plants and algae.' },
      { term: 'Cell wall', definition: 'A stiff layer outside the cell membrane in plants, fungi and bacteria.' },
      { term: 'Vacuole', definition: 'Stores water and other materials.' },
      { term: 'Cytoplasm', definition: 'The jelly-like fluid that fills the cell.' }
    ] });
  });
  as('teacher', function () {
    setAssigned(p2.classId, kelp.setId, true); setAssigned(p4.classId, cells.setId, true);
    // sample dates: kelp closes in 12 days, report day in 11 days
    function day(n, t) { var d = new Date(Date.now() + n * 86400000), z = function (x) { return (x < 10 ? '0' : '') + x; };
      return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + (t ? 'T' + t : ''); }
    setAssignDates(p2.classId, kelp.setId, { opens: '', closes: day(12, '15:30'), report: day(11) });
  });
  as('maria', function () {
    joinClass(p2.code, 'Maria Lopez', '2');
    var s = getSet(kelp.setId), learn = {};
    s.cards.slice(0, 7).forEach(function (c, i) { learn[c.cardId] = i < 5 ? 2 : 1; });
    var miss = {}; miss[s.cards[1].cardId] = 2; miss[s.cards[2].cardId] = 1;
    saveProgress(kelp.setId, { learn: learn, starred: [], matchBest: 24.6, testBest: 90, prepPassed: true, missDelta: miss });
  });
  as('bao', function () {
    joinClass(p2.code, 'Bao Tran', '1');
    var s = getSet(kelp.setId), learn = {};
    s.cards.slice(0, 3).forEach(function (c) { learn[c.cardId] = 2; });
    var miss = {}; miss[s.cards[1].cardId] = 1; miss[s.cards[6].cardId] = 1;
    saveProgress(kelp.setId, { learn: learn, matchBest: 31.2, missDelta: miss });
  });
  window.__demoPersist();
})();

/* DEMO ONLY: "practice students" (robots) so the teacher can watch a live game in the demo.
   They join the open live game, sit in teams, and answer (mostly right) every couple of seconds. */
window.__demoBots = function () {
  var NAMES = ['Ana', 'Ben', 'Chloe', 'Diego', 'Emi', 'Farah', 'Gabe', 'Hoa', 'Isaac'];
  window.__demoSync();
  var key = Object.keys(window.__demoDB().cache).filter(function (k) { return /^live:/.test(k); })[0];
  if (!key) return 'Start a live game first (Classes → Open → Start live game), then click this.';
  var classId = key.slice(5);
  function as(email, fn) { var old = window.__demoEmail; window.__demoEmail = email; window._cache = {}; try { return fn(); } catch (e) { return null; } finally { window.__demoEmail = old; window._cache = {}; } }
  var g = (function () { window._cache = {}; return liveGet_(classId); })();
  var code = window.__demoDB().sheets.Classes.filter(function (r) { return r[0] === classId; })[0][2];
  var per = g.periods[0] || '';
  var bots = NAMES.map(function (n, i) { return 'bot' + i + '@student.example.org'; });
  bots.forEach(function (e, i) { as(e, function () { joinClass(code, NAMES[i] + ' (robot)', per || (periodsOf_(rows_('Classes').filter(function (c) { return c.classId === classId; })[0])[0] || '')); }); });
  window.__demoPersist();
  clearInterval(window.__botTimer);
  window.__botTimer = setInterval(function () {
    window.__demoSync();
    bots.forEach(function (e) { as(e, function () { livePoll(); }); });
    window._cache = {};
    var g2 = liveGet_(classId);
    if (!g2) { clearInterval(window.__botTimer); return; }
    if (g2.phase === 'pick') bots.forEach(function (e) {
      var pl = g2.players[e];
      if (!pl || pl.team || Math.random() < 0.5) return;
      var open = g2.teams.filter(function (t) { return t.members.length < g2.settings.teamSize; });
      if (open.length) { as(e, function () { livePick(classId, open[Math.floor(Math.random() * open.length)].id); }); window._cache = {}; g2 = liveGet_(classId); }
    });
    if (g2.phase === 'play') g2.teams.forEach(function (t) {
      if (!t.q || Math.random() < 0.45) return;
      var holder = Object.keys(t.q.holders).filter(function (e) { return t.q.holders[e].indexOf(t.q.right) >= 0; })[0];
      if (!holder || bots.indexOf(holder) < 0) return; // a real person has the answer: wait for them
      var mineOpts = t.q.holders[holder], wrong = mineOpts.filter(function (i) { return i !== t.q.right; });
      var pick = Math.random() < (g2.settings.mode === 'altruism' ? 0.95 : 0.85) || !wrong.length ? t.q.right : wrong[0];
      as(holder, function () { liveAnswer(classId, t.q.qid, pick); });
    });
    window.__demoPersist();
  }, 1500);
  return '9 practice students joined. They will play when you start the game.';
};
