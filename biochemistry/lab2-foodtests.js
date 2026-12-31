/* LAB 2 - FOOD TESTS (Benedict, Lugol, Biuret, Sudan Red) and the test bench shared with Lab 6.
   Result colors match the "Identifying Nutrients" worksheet. */
const NUT = { sugar: ['Simple sugar', 'Azúcar simple', 'Đường đơn giản'], starch: ['Starch', 'Almidón', 'Tinh bột'], protein: ['Protein', 'Proteína', 'Protein (chất đạm)'], fat: ['Fat (lipid)', 'Grasa (lípido)', 'Chất béo (lipid)'] };
const NK = Object.keys(NUT);
const TESTS = {
  sugar: { n: ['Benedict\'s test', 'Prueba de Benedict', 'Thử Benedict'], ind: '#4fa3e0', neg: '#4fa3e0', pos: '#b5401f', ppt: '#8a2c12', drops: 10, act: 'heat',
    negT: ['light blue', 'azul claro', 'xanh dương nhạt'], posT: ['brick red', 'rojo ladrillo', 'đỏ gạch'],
    do: ['Heat in hot water for 3 minutes', 'Calentar en agua caliente 3 minutos', 'Đun trong nước nóng 3 phút'],
    note: ['A small amount of sugar can turn green, yellow or orange. Table sugar (sucrose) does not react.', 'Un poco de azúcar puede dar verde, amarillo o naranja. El azúcar de mesa (sacarosa) no reacciona.', 'Ít đường có thể cho màu xanh lá, vàng hoặc cam. Đường ăn (sucrose) không phản ứng.'] },
  starch: { n: ['Lugol test (iodine)', 'Prueba de Lugol (yodo)', 'Thử Lugol (iốt)'], ind: '#d99a2b', neg: '#d99a2b', pos: '#1d1738', drops: 3, act: 'mix',
    negT: ['yellow-brown', 'amarillo-marrón', 'vàng nâu'], posT: ['blue-black', 'negro azulado', 'xanh đen'],
    do: ['Swirl the tube', 'Agitar suavemente', 'Lắc nhẹ ống'], note: ['Iodine turns blue-black only with starch.', 'El yodo se vuelve negro azulado solo con almidón.', 'Iốt chỉ chuyển xanh đen khi có tinh bột.'] },
  protein: { n: ['Biuret test', 'Prueba de Biuret', 'Thử Biuret'], ind: '#8cc6ee', neg: '#8cc6ee', pos: '#7b46b5', drops: 10, act: 'mix',
    negT: ['light blue', 'azul claro', 'xanh dương nhạt'], posT: ['purple', 'morado', 'tím'],
    do: ['Swirl and wait 2 minutes', 'Agitar y esperar 2 minutos', 'Lắc nhẹ và chờ 2 phút'], note: ['No heat is needed.', 'No se necesita calor.', 'Không cần đun nóng.'] },
  fat: { n: ['Sudan Red test', 'Prueba de Sudán Rojo', 'Thử Sudan Đỏ'], ind: '#f3a6b4', neg: '#f3a6b4', pos: '#f8d3da', red: true, drops: 3, act: 'mix',
    negT: ['even pink, no red drops', 'rosa parejo, sin gotas rojas', 'hồng đều, không có giọt đỏ'], posT: ['red drops on top', 'gotas rojas arriba', 'giọt đỏ nổi lên trên'],
    do: ['Shake and wait', 'Agitar y esperar', 'Lắc và chờ'], note: ['Fat floats and the red dye goes into it.', 'La grasa flota y el colorante rojo entra en ella.', 'Chất béo nổi lên và hút màu đỏ.'] }
};
const swatch = (k, pos) => `<span class="sw" style="background:${k === 'fat' && pos ? '#c4161c' : TESTS[k][pos ? 'pos' : 'neg']}"></span>${L(TESTS[k][pos ? 'posT' : 'negT'])}`;
/* still picture of a tube for the practice questions. stage: 0 empty, 1 sample, 2 indicator added, 3 finished */
const testTube = (k, stage, pos, sample = '#e9e2cf') => { const t = TESTS[k]; return tube({ level: [0, .32, .42, .42][stage], color: stage < 2 ? sample : stage === 2 ? t.ind : pos ? t.pos : t.neg, ppt: stage === 3 && pos && t.ppt, drops: stage === 3 && pos && t.red, bubbles: false }); };
const contains = p => p.map(k => L(NUT[k]).toLowerCase()).join(', ');

const BT = {
  add: ['Add sample', 'Agregar muestra', 'Cho mẫu vào'], ind: ['Add indicator', 'Agregar indicador', 'Cho chất chỉ thị'], heat: ['Heat 3 min', 'Calentar 3 min', 'Đun 3 phút'], mix: ['Swirl or shake', 'Agitar', 'Lắc'],
  first: ['Pick a tube, then do the steps in order.', 'Elige un tubo y haz los pasos en orden.', 'Chọn một ống rồi làm các bước theo thứ tự.'],
  e1: ['First, put the food sample in the tube.', 'Primero, pon la muestra de comida en el tubo.', 'Trước tiên, cho mẫu thức ăn vào ống.'], e2: ['Now add the indicator.', 'Ahora agrega el indicador.', 'Bây giờ cho chất chỉ thị vào.'],
  eHeat: ['No change yet. This test needs heat.', 'Aún no hay cambio. Esta prueba necesita calor.', 'Chưa có gì thay đổi. Phép thử này cần đun nóng.'], eMix: ['This test does not need heat. Mix it.', 'Esta prueba no necesita calor. Agítala.', 'Phép thử này không cần đun. Hãy lắc ống.'],
  already: ['This step is done. Go to the next step.', 'Este paso ya está hecho. Ve al siguiente.', 'Bước này đã xong. Làm bước tiếp theo.'],
  look: ['Look at the color. Is it positive (+) or negative (−)?', 'Mira el color. ¿Es positivo (+) o negativo (−)?', 'Nhìn màu. Dương tính (+) hay âm tính (−)?'],
  bad: ['Look again. Compare the color with the results chart.', 'Mira otra vez. Compara el color con la tabla de resultados.', 'Nhìn lại. So màu với bảng kết quả.'],
  chart: ['Results chart', 'Tabla de resultados', 'Bảng kết quả'], tst: ['Test', 'Prueba', 'Phép thử'], finds: ['Finds', 'Detecta', 'Tìm ra'], neg: ['Negative (−)', 'Negativo (−)', 'Âm tính (−)'], pos: ['Positive (+)', 'Positivo (+)', 'Dương tính (+)'],
  after: ['All 4 tests are done.', 'Las 4 pruebas están listas.', 'Đã làm xong 4 phép thử.'], res: ['Result', 'Resultado', 'Kết quả']
};
function resultsChart(show = NK) { return `<div class="scroll"><table><tr><th>${L(BT.tst)}</th><th>${L(BT.finds)}</th><th>${L(BT.neg)}</th><th>${L(BT.pos)}</th></tr>${NK.map(k => `<tr><td><b>${L(TESTS[k].n)}</b></td><td>${L(NUT[k])}</td>${show.includes(k) ? `<td>${swatch(k, 0)}</td><td>${swatch(k, 1)}</td>` : '<td>?</td><td>?</td>'}</tr>`).join('')}</table></div>`; }

/* The test bench: 4 tubes, one mystery sample. profile = nutrients that are really in the sample */
const newBench = profile => ({ profile, sel: null, st: { sugar: 0, starch: 0, protein: 0, fat: 0 }, mark: {}, m: null });
const benchDone = b => NK.every(k => b.mark[k] !== undefined);
/* benchHTML and benchAct (the drag-and-drop bench) are in bench.js */
const benchTable = b => `<div class="row">${NK.map(k => `<span class="msg" style="margin:0">${L(NUT[k])}: <b>${b.mark[k] === undefined ? '?' : b.mark[k] ? '+' : '−'}</b></span>`).join('')}</div>`;

/* Mystery foods: main nutrients only (tiny amounts are left out on purpose) */
const FOODS = {
  juice: [['Grape juice', 'Jugo de uva', 'Nước ép nho'], ['sugar']], butter: [['Butter', 'Mantequilla', 'Bơ'], ['fat']], cheese: [['Cheese', 'Queso', 'Phô mai'], ['protein', 'fat']], milk: [['Whole milk', 'Leche entera', 'Sữa nguyên kem'], ['sugar', 'protein', 'fat']],
  beans: [['Cooked beans', 'Frijoles cocidos', 'Đậu nấu chín'], ['starch', 'protein']], chips: [['Potato chips', 'Papas fritas de bolsa', 'Khoai tây chiên lát'], ['starch', 'fat']], banana: [['Ripe banana', 'Plátano maduro', 'Chuối chín'], ['sugar', 'starch']],
  egg: [['Egg white', 'Clara de huevo', 'Lòng trắng trứng'], ['protein']], corn: [['Cornstarch in water', 'Maicena en agua', 'Bột bắp pha nước'], ['starch']], yogurt: [['Plain fat-free yogurt', 'Yogur natural sin grasa', 'Sữa chua không béo, không đường'], ['sugar', 'protein']]
};
{
  const T = {
    lead: ['Scientists use indicators to find nutrients in food. Learn the 4 tests, then use them on a mystery food.', 'Los científicos usan indicadores para encontrar nutrientes en la comida. Aprende las 4 pruebas y úsalas con una comida misteriosa.', 'Nhà khoa học dùng chất chỉ thị để tìm chất dinh dưỡng trong thức ăn. Học 4 phép thử rồi dùng chúng với món bí ẩn.'],
    s1: ['Section 1: Learn the tests', 'Sección 1: Aprende las pruebas', 'Phần 1: Học các phép thử'], s2: ['Section 2: Mystery food', 'Sección 2: Comida misteriosa', 'Phần 2: Món bí ẩn'],
    p1: ['Put 2 mL of each sample in its tube', 'Pon 2 mL de cada muestra en su tubo', 'Cho 2 mL mỗi mẫu vào ống'], p2: ['Add {0} drops of the indicator', 'Agrega {0} gotas del indicador', 'Nhỏ {0} giọt chất chỉ thị'], p4: ['Look at the color', 'Mira el color', 'Quan sát màu'],
    doit: ['Do this step', 'Hacer este paso', 'Làm bước này'], water: ['Water (control)', 'Agua (control)', 'Nước (đối chứng)'],
    which: ['Which tube is POSITIVE for {0}?', '¿Qué tubo es POSITIVO para {0}?', 'Ống nào DƯƠNG TÍNH với {0}?'], good: ['Yes. It turned {0}, so it has {1}. The water stayed {2}.', 'Sí. Cambió a {0}, así que tiene {1}. El agua quedó {2}.', 'Đúng. Ống này có {0}, nên mẫu có {1}. Ống nước vẫn {2}.'], tubeN: ['Tube', 'Tubo', 'Ống'],
    toMys: ['You know all 4 tests. Go to the mystery food', 'Ya conoces las 4 pruebas. Ir a la comida misteriosa', 'Em đã biết cả 4 phép thử. Đến món bí ẩn'], nextT: ['Next test', 'Siguiente prueba', 'Phép thử tiếp theo'],
    what: ['What is the mystery food?', '¿Cuál es la comida misteriosa?', 'Món bí ẩn là gì?'], has: ['Has', 'Tiene', 'Có'], four: ['Test all 4 tubes first. Then choose the food that matches.', 'Primero prueba los 4 tubos. Luego elige la comida que coincide.', 'Thử cả 4 ống trước. Sau đó chọn món phù hợp.'],
    mism: ['Not this one. This food has: {0}. Compare it with your results.', 'Esta no es. Esta comida tiene: {0}. Compárala con tus resultados.', 'Không phải món này. Món này có: {0}. Hãy so với kết quả của em.'], yes: ['You solved it! It is {0}. It has: {1}.', '¡Lo resolviste! Es {0}. Tiene: {1}.', 'Em đã tìm ra! Đó là {0}. Có: {1}.'],
    newM: ['New mystery food', 'Nueva comida misteriosa', 'Món bí ẩn mới'], solved: ['Mysteries solved', 'Misterios resueltos', 'Số món đã tìm ra'], showChart: ['Show the results chart', 'Mostrar la tabla de resultados', 'Xem bảng kết quả'], ind: ['Indicator', 'Indicador', 'Chất chỉ thị'], safe: ['In a real lab: wear goggles and gloves, and use a holder for hot tubes.', 'En un laboratorio real: usa gafas y guantes, y una pinza para los tubos calientes.', 'Trong phòng thí nghiệm thật: đeo kính, găng tay và dùng kẹp cho ống nóng.']
  };
  const KNOWN = { sugar: 'juice', starch: 'corn', protein: 'egg', fat: 'oil' }, oil = ['Cooking oil', 'Aceite de cocina', 'Dầu ăn'];
  const flip = () => Math.random() < .5, S = { sec: 1, t: 'sugar', swap: flip(), done: new Set(), m: null, solved: 0, last: null, zoom: false };
  /* the learning bench: food on one side, water (control) on the other */
  const SC = { sugar: '#8d4a86', starch: '#f1efe8', protein: '#f0ead2', fat: '#efd98a' }, foodName = k => L(k === 'fat' ? oil : FOODS[KNOWN[k]][0]);
  function setBench() { const k = S.t, b = S.lb = { sel: null, st: { food: 0, water: 0 }, m: null }, f = { id: 'food', k, pos: true, name: () => foodName(k), sample: SC[k] }, w = { id: 'water', k, pos: false, name: () => L(T.water), sample: '#dcecf6' }, tb = S.swap ? [w, f] : [f, w]; b.sc = new BenchScene(b, tb, tb.map(t => ({ id: t.id, name: t.name, col: t.sample }))); const find = id => b.sc.tubes.find(t => t.id === id); b.lens = new NutLens(k, find('food'), find('water'), [f.name, w.name]); }
  setBench();
  function newMystery() { let id; do id = pick(Object.keys(FOODS)); while (id === S.last); S.last = id; S.id = id; S.bench = newBench(FOODS[id][1]); S.opts = shuffle([id, ...shuffle(Object.keys(FOODS).filter(k => k !== id)).slice(0, 3)]); S.win = false; S.m2 = null; }
  newMystery();
  const V = VIEWS.foodtests = {
    short: ['Food tests', 'Pruebas de comida', 'Thử thức ăn'],
    blurb: ['Learn 4 color tests step by step. Then find out what a mystery food is.', 'Aprende 4 pruebas de color paso a paso. Luego descubre la comida misteriosa.', 'Học 4 phép thử màu từng bước. Sau đó tìm ra món bí ẩn.'],
    pic: () => ['#4fa3e0', '#b5401f', '#1d1738', '#7b46b5'].map((c, i) => `<g transform="translate(${32 + i * 60} 22)"><path d="M4 55h28v55a14 14 0 0 1-28 0z" fill="${c}"/><path d="M0 0h36M4 0v110a14 14 0 0 0 28 0V0" fill="none" stroke="#5d7488" stroke-width="4" stroke-linecap="round"/></g>`).join(''),
    render() {
      return `<h2>${L(this.short)}</h2><p class="lead">${L(T.lead)}</p><div class="row">${B('sec', 1, L(T.s1), { on: S.sec === 1 })}${B('sec', 2, L(T.s2), { on: S.sec === 2 })}</div>${S.sec === 1 ? this.learn() : this.mystery()}`;
    },
    ready() { if (S.sec === 1) { S.lb.sc.attach('learnC'); S.lb.lens.attach('lensC'); } else benchScene(S.bench).attach('benchC'); },
    learn() {
      const k = S.t, t = TESTS[k], b = S.lb, st = Math.min(b.st.food, b.st.water), steps = [L(T.p1), fill(T.p2, t.drops), L(t.do), L(T.p4)], fin = S.done.has(k);
      const q = fill(T.which, L(NUT[k]).toLowerCase()), side = food => { return `<div>${st >= 3 ? `<b>${swatch(k, food)}</b>` + B('which', food ? 1 : 0, food ? foodName(k) : L(T.water), { c: fin && food ? 'right' : '', off: fin }) : ''}</div>`; };
      return `<div class="row">${NK.map(x => B('test', x, L(TESTS[x].n), { on: x === k, c: S.done.has(x) ? 'done' : '' })).join('')}</div><div class="two"><div><div class="stage">${simCanvas('learnC', L(t.n))}${st >= 3 ? `<div class="under" style="grid-template-columns:1fr 1fr;padding-top:10px">${side(!S.swap)}${side(S.swap)}</div>` : ''}</div>
      ${st >= 3 ? `<div class="card"><p class="prompt">${q}</p>${msg(S.m)}${readBtn(q)}</div>` : msg(b.m) || msg(info(L(BX.how)))}
      ${fin ? `<div class="row">${S.done.size === 4 ? B('sec', 2, L(T.toMys), { c: 'go' }) : B('test', NK.find(x => !S.done.has(x)), L(T.nextT) + ': ' + L(TESTS[NK.find(x => !S.done.has(x))].n), { c: 'go' })}</div>` : ''}
      ${simBar()}<div class="row">${B('lens', '', L(SW.zoom), { on: S.zoom })}</div>${S.zoom ? `<div class="stage">${simCanvas('lensC', L(BX.lens[k][0]))}<div class="cap" style="min-height:0"><p>${L(BX.lens[k][0])}</p><p>${L(BX.lens[k][1])}</p><p class="small">${L(BX.parts[k])}</p>${readBtn(L(BX.lens[k][0]) + ' ' + L(BX.lens[k][1]))}</div></div>` : ''}
      <h3>${L(BT.chart)}</h3>${resultsChart([...S.done])}</div>
      <div><div class="card"><h3>${L(t.n)}</h3><p>${L(BT.finds)}: <b>${L(NUT[k])}</b><br><span class="sw" style="background:${t.ind}"></span>${L(T.ind)}</p><ol class="steps">${steps.map((x, i) => `<li class="${i < st || fin ? 'ok' : i === st ? 'now' : ''}">${x}</li>`).join('')}</ol>${st < 3 ? B('do', st, L(T.doit), { c: 'go' }) : B('test', k, L(W.again))}<p></p>${readBtn(steps.join('. '))}</div>${fin ? msg(info(L(t.note))) : ''}<p class="small">${L(T.safe)}</p>${vocab(['indicator', 'positive', 'control'])}${labQs('foodtests')}</div></div>`;
    },
    mystery() {
      const b = S.bench, d = benchDone(b);
      return `<div class="two"><div>${benchHTML(b)}<details><summary>${L(T.showChart)}</summary>${resultsChart()}</details></div><div><div class="card"><h3>${L(T.what)}</h3>${benchTable(b)}${d ? '' : `<p>${L(T.four)}</p>`}<div class="foods">${S.opts.map(f => B('food', f, `${L(FOODS[f][0])}<span>${L(T.has)}: ${contains(FOODS[f][1])}</span>`, { off: !d || S.win, c: S.win && f === S.id ? 'right' : '' })).join('')}</div>${msg(S.m2)}${S.win ? B('new', '', L(T.newM), { c: 'go' }) : ''}<p></p>${readBtn(L(T.what) + ' ' + S.opts.map(f => L(FOODS[f][0]) + ', ' + L(T.has) + ' ' + contains(FOODS[f][1])).join('. '))}</div><p>${L(T.solved)}: <b>${S.solved}</b></p><p class="small">${L(W.model)}</p>${labQs('foodtests')}</div></div>`;
    },
    act(a, v) {
      if (a === 'sec') S.sec = +v;
      else if (a === 'test') { S.t = v; S.m = null; S.swap = flip(); setBench(); }
      else if (a === 'lens') S.zoom = !S.zoom;
      else if (a === 'do') { const c = S.lb.sc, st = Math.min(S.lb.st.food, S.lb.st.water); c.tubes.forEach(t => { if (S.lb.st[t.id] === st) c.step1(t, ['add', 'ind', TESTS[t.k].act][st]); }); return; }
      else if (a === 'which') { const k = S.t, t = TESTS[k]; if (+v) { S.done.add(k); S.m = ok(() => fill(T.good, L(t.posT), L(NUT[k]).toLowerCase(), L(t.negT))); } else S.m = no(() => L(BT.bad).split('.')[0] + '. ' + L(W.notYet)); }
      else if (a === 'food') { if (v === S.id) { S.win = true; S.solved++; S.m2 = ok(() => fill(T.yes, L(FOODS[v][0]).toLowerCase(), contains(FOODS[v][1]))); finish('foodtests'); confetti(); } else S.m2 = no(() => fill(T.mism, contains(FOODS[v][1]))); }
      else if (a === 'new') newMystery();
      else benchAct(S.bench, a, v);
      paint();
    }, _s: S
  };
}
