/* LAB 7 - OSMOSIS. Section 1 = cell model, Section 2 = beakers (like the Osmosis Worksheet), Section 3 = Celery Osmosis Lab.
   Like the worksheets, the model uses % water + % solute = 100. */
ORDER.push('osmosis');
Object.assign(VOCAB, {
  osmosis: [['Osmosis', 'Ósmosis', 'Thẩm thấu'], ['Water moving across a membrane, from more water to less water. It uses no energy.', 'El agua cruza una membrana, de donde hay más agua a donde hay menos. No usa energía.', 'Nước đi qua màng, từ nơi nhiều nước đến nơi ít nước. Không tốn năng lượng.']],
  solute: [['Solute', 'Soluto', 'Chất tan'], ['Something dissolved in water, like salt or sugar.', 'Algo disuelto en agua, como sal o azúcar.', 'Chất hòa tan trong nước, như muối hoặc đường.']],
  hyper: [['Hypertonic', 'Hipertónica', 'Ưu trương'], ['The solution has MORE solute than the cell. Water leaves. The cell shrinks.', 'La solución tiene MÁS soluto que la célula. El agua sale. La célula se encoge.', 'Dung dịch có NHIỀU chất tan hơn tế bào. Nước đi ra. Tế bào co lại.']],
  hypo: [['Hypotonic', 'Hipotónica', 'Nhược trương'], ['The solution has LESS solute than the cell. Water enters. The cell swells.', 'La solución tiene MENOS soluto que la célula. El agua entra. La célula se hincha.', 'Dung dịch có ÍT chất tan hơn tế bào. Nước đi vào. Tế bào phồng lên.']],
  iso: [['Isotonic', 'Isotónica', 'Đẳng trương'], ['Same solute inside and outside. Water moves both ways equally. The cell stays the same.', 'El mismo soluto adentro y afuera. El agua se mueve igual en ambas direcciones. La célula no cambia.', 'Chất tan trong và ngoài bằng nhau. Nước đi hai chiều như nhau. Tế bào không đổi.']]
});
{
  const T = {
    lead: ['Water moves across the cell membrane, from the side with more water to the side with less water.', 'El agua cruza la membrana celular, del lado con más agua al lado con menos agua.', 'Nước đi qua màng tế bào, từ bên nhiều nước sang bên ít nước.'],
    s: [['1. Cell model', '1. Modelo de célula', '1. Mô hình tế bào'], ['2. Beakers', '2. Vasos', '2. Cốc dung dịch'], ['3. Celery lab', '3. Laboratorio de apio', '3. Thí nghiệm cần tây']],
    animal: ['Animal cell', 'Célula animal', 'Tế bào động vật'], plant: ['Plant cell', 'Célula vegetal', 'Tế bào thực vật'], out: ['Solute outside the cell', 'Soluto fuera de la célula', 'Chất tan bên ngoài tế bào'], inside: ['Inside the cell', 'Dentro de la célula', 'Bên trong tế bào'], outside: ['Outside', 'Afuera', 'Bên ngoài'], wat: ['water', 'agua', 'nước'], sol: ['solute', 'soluto', 'chất tan'],
    solIs: ['The solution is', 'La solución es', 'Dung dịch là'], will: ['Water will', 'El agua va a', 'Nước sẽ'],
    moves: { in: ['move into the cell', 'entrar a la célula', 'đi vào tế bào'], out: ['move out of the cell', 'salir de la célula', 'đi ra khỏi tế bào'], same: ['move equally both ways', 'moverse igual en ambas direcciones', 'đi hai chiều như nhau'] },
    fx: { animal: { hypo: ['The cell swells. It can burst.', 'La célula se hincha. Puede reventar.', 'Tế bào phồng lên. Nó có thể vỡ.'], iso: ['The cell keeps its shape.', 'La célula mantiene su forma.', 'Tế bào giữ nguyên hình dạng.'], hyper: ['The cell shrinks.', 'La célula se encoge.', 'Tế bào co lại.'] },
      plant: { hypo: ['The cell is full and firm. The cell wall keeps it from bursting.', 'La célula está llena y firme. La pared celular evita que reviente.', 'Tế bào căng và cứng. Thành tế bào giữ cho nó không vỡ.'], iso: ['The cell is a little soft (limp).', 'La célula está un poco blanda.', 'Tế bào hơi mềm.'], hyper: ['The membrane pulls away from the cell wall. The plant wilts.', 'La membrana se separa de la pared celular. La planta se marchita.', 'Màng tách khỏi thành tế bào. Cây bị héo.'] } },
    key: ['Blue dots: water. Orange dots: solute. The solute cannot cross this membrane.', 'Puntos azules: agua. Puntos naranjas: soluto. El soluto no puede cruzar esta membrana.', 'Chấm xanh: nước. Chấm cam: chất tan. Chất tan không qua được màng này.'], see: ['See all three (hypotonic, isotonic, hypertonic) to finish this section.', 'Mira las tres (hipotónica, isotónica, hipertónica) para terminar esta sección.', 'Xem cả ba loại (nhược trương, đẳng trương, ưu trương) để xong phần này.'],
    beaker: ['This animal cell is in a beaker. Answer both questions.', 'Esta célula animal está en un vaso. Contesta las dos preguntas.', 'Tế bào động vật này ở trong cốc. Trả lời hai câu hỏi.'], hint: ['Compare the solute numbers. More solute outside = hypertonic. Water goes toward more solute.', 'Compara los números del soluto. Más soluto afuera = hipertónica. El agua va hacia donde hay más soluto.', 'So sánh số chất tan. Chất tan bên ngoài nhiều hơn = ưu trương. Nước đi về phía nhiều chất tan hơn.'],
    good: ['Beakers solved', 'Vasos resueltos', 'Số cốc đã giải'], nb: ['Next beaker', 'Siguiente vaso', 'Cốc tiếp theo'],
    cel: ['You have 3 mystery solutions: A, B and C. Each has a different amount of salt. Use celery to find out which is which. In this model a celery cell is 97% water and 3% solute.', 'Tienes 3 soluciones misteriosas: A, B y C. Cada una tiene distinta cantidad de sal. Usa apio para descubrir cuál es cuál. En este modelo, una célula de apio tiene 97% agua y 3% soluto.', 'Có 3 dung dịch bí ẩn: A, B và C. Mỗi loại có lượng muối khác nhau. Dùng cần tây để tìm ra. Trong mô hình này, tế bào cần tây có 97% nước và 3% chất tan.'],
    w1: ['Weigh the celery', 'Pesar el apio', 'Cân cần tây'], w2: ['Put it in the solution', 'Ponerlo en la solución', 'Cho vào dung dịch'], w3: ['Wait 2 days', 'Esperar 2 días', 'Chờ 2 ngày'], w4: ['Dry it and weigh again', 'Secarlo y pesar otra vez', 'Lau khô và cân lại'],
    sn: ['Solution', 'Solución', 'Dung dịch'], start: ['Start', 'Inicio', 'Ban đầu'], end: ['End', 'Final', 'Kết thúc'], chg: ['Percent change', 'Cambio en porcentaje', 'Phần trăm thay đổi'], tex: ['Feels', 'Se siente', 'Cảm giác'], crisp: ['very crisp', 'muy crujiente', 'rất giòn'], firm: ['a little soft', 'un poco blando', 'hơi mềm'], limp: ['soggy, bends', 'aguado, se dobla', 'mềm, dễ uốn'],
    math: ['Percent change = (end − start) ÷ start × 100', 'Cambio en porcentaje = (final − inicio) ÷ inicio × 100', 'Phần trăm thay đổi = (kết thúc − ban đầu) ÷ ban đầu × 100'], rank: ['Which solution has this much salt?', '¿Qué solución tiene esta cantidad de sal?', 'Dung dịch nào có lượng muối này?'], lo: ['Least salt', 'Menos sal', 'Ít muối nhất'], mid: ['Middle', 'Media', 'Ở giữa'], hi: ['Most salt', 'Más sal', 'Nhiều muối nhất'],
    rk: ['Check my order', 'Revisar mi orden', 'Kiểm tra thứ tự'], rno: ['Not yet. If celery GAINS mass, water went in, so the solution has little salt. If it LOSES mass, water went out.', 'Todavía no. Si el apio GANA masa, entró agua y la solución tiene poca sal. Si PIERDE masa, salió agua.', 'Chưa đúng. Nếu cần tây TĂNG khối lượng, nước đã đi vào nên dung dịch ít muối. Nếu GIẢM, nước đã đi ra.'],
    ryes: ['Correct! {0} is 0% salt (hypotonic), {1} is 3% (isotonic), and {2} is 20% (hypertonic).', '¡Correcto! {0} tiene 0% sal (hipotónica), {1} tiene 3% (isotónica) y {2} tiene 20% (hipertónica).', 'Đúng! {0} có 0% muối (nhược trương), {1} có 3% (đẳng trương), {2} có 20% (ưu trương).'], nc: ['New celery lab', 'Nuevo laboratorio', 'Thí nghiệm mới']
  };
  const TN = { hypo: VOCAB.hypo[0], iso: VOCAB.iso[0], hyper: VOCAB.hyper[0] }, DIR = { hypo: 'in', iso: 'same', hyper: 'out' };
  const ton = (o, i) => o > i ? 'hyper' : o < i ? 'hypo' : 'iso';
  const S = { sec: 0, cell: 'animal', o: 10, seen: new Set(), ok: 0, done: new Set() };
  const newBeaker = () => { const t = pick(['hypo', 'iso', 'hyper']), i = pick([10, 15, 20, 25, 30, 40]); let o = i; if (t !== 'iso') { const c = [5, 10, 15, 20, 25, 30, 40, 50, 60].filter(x => t === 'hyper' ? x > i + 4 : x < i - 4); o = pick(c); } S.b = { i, o, t, a: null, d: null }; };
  const newCelery = () => { const kinds = shuffle(['hypo', 'iso', 'hyper']), R = (a, b) => a + Math.random() * (b - a); S.c = kinds.map((t, i) => { const a = Math.round(R(18, 24) * 10) / 10, p = t === 'hypo' ? R(8, 13) : t === 'iso' ? R(-.9, .9) : R(-24, -17); return { L: 'ABC'[i], t, a, e: Math.round(a * (1 + p / 100) * 10) / 10 }; }); S.cs = 0; S.cm2 = null; S.r = [null, null, null]; S.cm = null; S.cw = false; };
  newBeaker(); newCelery();
  /* live cell for section 1 */
  let CS, ML; const newCell = () => { CS = new CellSim(S.cell, 10, S.o, true); CS.onset = n => { S.o = n; const e = document.querySelector('[data-slide=o]'); if (e) { e.value = n; $('o-o').textContent = n + '%'; } look(); }; ML = new MemLens(CS); S.seen.add(ton(S.o, 10)); }, look = () => { S.seen.add(ton(S.o, 10)); if (S.seen.size === 3 && !S.done.has(0)) setTimeout(() => { secDone(0); if (view === 'osmosis' && S.sec === 0) CS.redraw(); }, 2500); };
  const pct = (n) => `<b>${100 - n}% ${L(T.wat)}, ${n}% ${L(T.sol)}</b>`;
  const secDone = i => { S.done.add(i); if (S.done.size === 3) { finish('osmosis'); confetti(); } };
  VIEWS.osmosis = {
    short: ['Osmosis lab', 'Laboratorio de ósmosis', 'Thí nghiệm thẩm thấu'],
    blurb: ['Watch water move in and out of cells. Then use celery to find the salty solution.', 'Mira cómo el agua entra y sale de las células. Luego usa apio para hallar la solución salada.', 'Xem nước đi vào và ra khỏi tế bào. Sau đó dùng cần tây để tìm dung dịch mặn.'],
    pic: () => '<ellipse cx="140" cy="90" rx="62" ry="54" fill="#f6c3cc" stroke="#9c3550" stroke-width="5"/>' + [[118, 72], [150, 64], [165, 98], [128, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ef8a2c" stroke="#7c3f06"/>`).join('') + '<path d="M36 90h56m-16-13l16 13-16 13M244 90h-56m16-13l-16 13 16 13" fill="none" stroke="#0b5c9e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    render() { return `<h2>${L(this.short)}</h2><p class="lead">${L(T.lead)}</p><div class="row">${T.s.map((t, i) => B('sec', i, L(t), { on: S.sec === i, c: S.done.has(i) ? 'done' : '' })).join('')}</div>${[this.model, this.beaker, this.celery][S.sec].call(this)}`; },
    ready() {
      if (S.sec === 0) { if (!CS) newCell(); CS.h = ''; CS.attach('cellC'); CS.graph.attach('cellG'); if (S.zoom) ML.attach('memC'); CS.say(); }
      if (S.sec === 1) { const b = S.b; if (!b.sc) { b.sc = new CellSim('animal', b.i, b.o); b.lens = new MemLens(b.sc); } b.sc.live = b.a === b.t && b.d === DIR[b.t]; b.sc.attach('cellC'); if (b.sc.live) b.lens.attach('memC'); }
      if (S.sec === 2) { if (!S.csc || S.csc.S0 !== S.c) { S.csc = new CeleryScene(S, () => { S.cm2 = null; }); S.csc.S0 = S.c; } S.csc.attach('celC'); }
    },
    slide(k, v) { CS.set(v); }, slid() { paint(); },
    model() {
      const t = ton(S.o, 10), say = `${L(T.solIs)} ${L(TN[t]).toLowerCase()}. ${L(T.will)} ${L(T.moves[DIR[t]])}. ${L(T.fx[S.cell][t])}`;
      return `<div class="two"><div><div class="row">${['animal', 'plant'].map(k => B('cell', k, L(T[k]), { on: S.cell === k })).join('')}${B('fresh', '', L(OX.fresh))}</div><div class="stage">${simCanvas('cellC', L(T[S.cell]) + ', ' + L(T.outside) + ' ' + S.o + '% ' + L(T.sol))}<div class="live" id="cellLive"></div><div class="cap" style="min-height:3.4em" id="cellSay" role="status"></div></div>
      ${simBar()}<div class="row">${B('mz', '', L(SW.zoom), { on: S.zoom })}</div>${S.zoom ? `<div class="stage">${simCanvas('memC', L(OX.mem))}<div class="cap" style="min-height:0">${L(OX.mem)}</div></div>` : ''}
      <div class="stage">${simCanvas('cellG', L(OX.size))}</div><p class="small">${L(T.key)} ${L(OX.line)}</p></div>
      <div><div class="card">${slider('o', L(T.out), 0, 30, 1, S.o, '%')}<p>${L(OX.tools)}</p><p>${say}</p>${readBtn(L(OX.tools) + ' ' + say)}</div>${S.done.has(0) ? '' : msg(info(L(T.see)))}<p class="small">${L(W.model)}</p>${vocab(['osmosis', 'solute', 'hyper', 'hypo', 'iso'])}${labQs('osmosis')}</div></div>`;
    },
    beaker() {
      const b = S.b, k = ['hypo', 'iso', 'hyper'], fin = b.a === b.t && b.d === DIR[b.t], btn = (a, v, cur, right, t) => B(a, v, t, { c: cur === v ? (cur === right ? 'right' : 'wrong') : '', off: cur === right });
      return `<div class="two"><div><div class="stage">${simCanvas('cellC', `${L(T.inside)} ${b.i}% ${L(T.sol)}, ${L(T.outside)} ${b.o}% ${L(T.sol)}`)}</div>${fin ? `${simBar()}<div class="stage">${simCanvas('memC', L(OX.mem))}<div class="cap" style="min-height:0">${L(OX.mem)}</div></div>` : ''}<table><tr><td>${L(T.inside)}</td><td>${pct(b.i)}</td></tr><tr><td>${L(T.outside)}</td><td>${pct(b.o)}</td></tr></table></div>
      <div><div class="card"><p>${L(T.beaker)}</p><p class="prompt">${L(T.will)}…</p><div class="choices">${['in', 'out', 'same'].map(d => btn('d', d, b.d, DIR[b.t], L(T.moves[d]))).join('')}</div><p class="prompt">${L(T.solIs)}…</p><div class="choices">${k.map(x => btn('t', x, b.a, b.t, L(TN[x]))).join('')}</div>${fin ? msg(ok(L(W.right) + ' ' + L(VOCAB[b.t][1]))) + B('nb', '', L(T.nb), { c: 'go' }) : (b.a && b.a !== b.t) || (b.d && b.d !== DIR[b.t]) ? msg(no(L(T.hint))) : ''}<p></p>${readBtn(`${L(T.inside)}: ${100 - b.i}% ${L(T.wat)}, ${b.i}% ${L(T.sol)}. ${L(T.outside)}: ${100 - b.o}% ${L(T.wat)}, ${b.o}% ${L(T.sol)}. ${L(T.will)}: ${Object.values(T.moves).map(L).join(', ')}?`)}</div><p>${L(T.good)}: <b>${S.ok}</b>${S.done.has(1) ? '' : ' / 3'}</p>${labQs('osmosis')}</div></div>`;
    },
    celery() {
      const st = S.cs, steps = [T.w1, T.w2, T.w3, T.w4], tex = { hypo: T.crisp, iso: T.firm, hyper: T.limp };
      const chg = c => ((c.e - c.a) / c.a * 100).toFixed(1), fin = st >= 4;
      return `<p class="lead">${L(T.cel)} ${''}</p><div class="two"><div><div class="stage">${simCanvas('celC', L(T.cel))}</div>${msg(S.cm2) || (fin ? '' : msg(info(L([OX.ch1, OX.ch2, OX.ch3, OX.ch4][st]))))}${simBar()}
      <div class="scroll"><table><tr><th>${L(T.sn)}</th><th>${L(T.start)} (g)</th><th>${L(T.end)} (g)</th><th>${L(T.chg)}</th><th>${L(T.tex)}</th></tr>${S.c.map(c => `<tr><td><b>${c.L}</b></td><td>${c.ma ? c.a.toFixed(1) : ''}</td><td>${c.me ? c.e.toFixed(1) : ''}</td><td>${fin ? `<b>${c.e > c.a ? '+' : ''}${chg(c).replace('-', '−')}%</b>` : ''}</td><td>${fin ? L(tex[c.t]) : ''}</td></tr>`).join('')}</table></div>${fin ? `<p>${L(T.math)}<br>A: (${S.c[0].e.toFixed(1)} − ${S.c[0].a.toFixed(1)}) ÷ ${S.c[0].a.toFixed(1)} × 100 = ${chg(S.c[0]).replace('-', '−')}%</p>` : ''}</div>
      <div><div class="card"><ol class="steps">${steps.map((x, i) => `<li class="${i < st ? 'ok' : i === st ? 'now' : ''}">${L(x)}</li>`).join('')}</ol>${fin ? '' : B('cs', '', L(steps[st]), { c: 'go' })}<p></p>${readBtn(L(T.cel) + ' ' + steps.map(L).join('. '))}</div>
      ${fin ? `<div class="card"><p class="prompt">${L(T.rank)}</p>${[T.lo, T.mid, T.hi].map((t, i) => `<div class="row"><b style="flex:1 1 100px">${L(t)}</b>${'ABC'.split('').map(x => B('r', i + ':' + x, x, { on: S.r[i] === x, off: S.cw, label: L(t) + ': ' + x })).join('')}</div>`).join('')}${S.cw ? '' : B('rk', '', L(T.rk), { c: 'go', off: S.r.includes(null) })}${msg(S.cm)}${S.cw ? B('nc', '', L(T.nc)) : ''}</div>` : ''}${vocab(['osmosis', 'hyper', 'hypo', 'iso'])}${labQs('osmosis')}</div></div>`;
    },
    act(a, v) {
      const b = S.b;
      if (a === 'sec') S.sec = +v; if (a === 'cell') S.cell = v; if (a === 'cell' || a === 'fresh') newCell(); if (a === 'mz') S.zoom = !S.zoom;
      if (a === 'd') b.d = v; if (a === 't') b.a = v; if ((a === 'd' || a === 't') && b.a === b.t && b.d === DIR[b.t]) { S.ok++; if (S.ok >= 3) secDone(1); }
      if (a === 'nb') newBeaker(); if (a === 'cs') return S.csc.all(); if (a === 'nc') newCelery();
      if (a === 'r') { const [i, x] = v.split(':'); S.r = S.r.map(y => y === x ? null : y); S.r[+i] = x; S.cm = null; }
      if (a === 'rk') { const good = ['hypo', 'iso', 'hyper'].map(t => S.c.find(c => c.t === t).L); if (good.join() === S.r.join()) { S.cw = true; S.cm = ok(() => fill(T.ryes, ...good)); secDone(2); } else S.cm = no(() => L(T.rno)); }
      paint();
    }, _s: S
  };
}
