/* TEST/DEMO ONLY - fills the fake Sheet with sample classes, sets and progress
   by calling the REAL Code.gs functions (so the demo also tests the server code). */
(function () {
  if (!window.__demoFresh) return;
  var keep = window.__demoWho;
  function as(k, fn) { window.__demoWho = k; window._cache = {}; try { return fn(); } finally { window.__demoWho = keep; window._cache = {}; } }
  var td = as('teacher', function () { saveClass({ name: 'Period 2 Marine Biology' }); return saveClass({ name: 'Period 4 Biology' }); });
  var p2 = td.classes[0], p4 = td.classes[1];
  var kelp = as('teacher', function () {
    return saveSet({ title: 'Kelp forest vocabulary', description: 'Sample set for the demo.', termLang: 'en', defLang: 'en', cards: [
      { term: 'Holdfast', definition: 'The root-like part that anchors a kelp to rocks.' },
      { term: 'Stipe', definition: 'The stem-like part of a kelp that holds up the blades.' },
      { term: 'Blade', definition: 'The leaf-like part of a kelp where most photosynthesis happens.' },
      { term: 'Pneumatocyst', definition: 'A gas-filled float that holds kelp up toward sunlight.' },
      { term: 'Bull kelp', definition: 'Nereocystis luetkeana: the main canopy kelp of Northern California, with one big float.' },
      { term: 'Purple sea urchin', definition: 'A grazer that eats kelp; too many can turn a kelp forest into an urchin barren.' },
      { term: 'Sea otter', definition: 'A keystone species that eats sea urchins and helps kelp forests stay healthy.' },
      { term: 'Sunflower sea star', definition: 'A large sea star that eats urchins; most died from sea star wasting disease starting in 2013.' },
      { term: 'Urchin barren', definition: 'An area of sea floor where urchins have eaten most of the kelp.' },
      { term: 'Upwelling', definition: 'Wind pushes surface water away and cold, nutrient-rich deep water rises.' }
    ] });
  });
  var cells = as('teacher', function () {
    return saveSet({ title: 'Cell parts', description: '', termLang: 'en', defLang: 'en', cards: [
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
  as('teacher', function () { setAssigned(p2.classId, kelp.setId, true); setAssigned(p4.classId, cells.setId, true); });
  as('maria', function () {
    joinClass(p2.code, 'Maria Lopez');
    var s = getSet(kelp.setId), learn = {};
    s.cards.slice(0, 7).forEach(function (c, i) { learn[c.cardId] = i < 5 ? 2 : 1; });
    saveProgress(kelp.setId, { learn: learn, starred: [], matchBest: 24.6, testBest: 90, prepPassed: true });
  });
  as('bao', function () {
    joinClass(p2.code, 'Bao Tran');
    var s = getSet(kelp.setId), learn = {};
    s.cards.slice(0, 3).forEach(function (c) { learn[c.cardId] = 2; });
    saveProgress(kelp.setId, { learn: learn, matchBest: 31.2 });
  });
  window.__demoPersist();
})();
