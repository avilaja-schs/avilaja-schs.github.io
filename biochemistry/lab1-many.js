/* LAB 1, SECTION 2 - MANY MOLECULES. Sliders change temperature, pH and amounts while the enzymes work.
   The model enzyme is lactase: it works best near 37 °C and pH 6 to 7. High heat or strong acid/base changes its shape for good. */
const EM = {
  secs: [['1. One enzyme, step by step', '1. Una enzima, paso a paso', '1. Một enzim, từng bước'], ['2. Many molecules', '2. Muchas moléculas', '2. Nhiều phân tử']],
  lead: ['Real cells have many enzymes working at once. Change the sliders and start a run. Each run lasts 20 seconds.', 'Las células reales tienen muchas enzimas trabajando a la vez. Mueve los controles y empieza. Cada prueba dura 20 segundos.', 'Tế bào thật có nhiều enzim cùng làm việc. Kéo thanh trượt rồi bắt đầu. Mỗi lần chạy 20 giây.'],
  temp: ['Temperature', 'Temperatura', 'Nhiệt độ'], ph: ['pH', 'pH', 'Độ pH'], enz: ['Enzymes (lactase)', 'Enzimas (lactasa)', 'Số enzim (lactaza)'], sug: ['Sugars (lactose)', 'Azúcares (lactosa)', 'Số đường (lactose)'],
  go: ['Start a run', 'Empezar una prueba', 'Bắt đầu chạy'], reset: ['Get new enzymes', 'Poner enzimas nuevas', 'Lấy enzim mới'], near: ['Zoom in on one enzyme', 'Acercar a una enzima', 'Phóng to một enzim'], far: ['See all', 'Ver todo', 'Xem tất cả'], clear: ['Clear the graph', 'Borrar la gráfica', 'Xóa biểu đồ'],
  made: ['products made', 'productos formados', 'sản phẩm tạo ra'], left: ['sugars left', 'azúcares que quedan', 'đường còn lại'], ok: ['working enzymes', 'enzimas que funcionan', 'enzim còn hoạt động'], time: ['time', 'tiempo', 'thời gian'],
  y: ['Products made', 'Productos formados', 'Sản phẩm'], mid: ['changed during run', 'cambió durante la prueba', 'đổi khi đang chạy'],
  hot: ['Heat changed the shape of the enzymes (denatured). Cooling will not fix them. Get new enzymes.', 'El calor cambió la forma de las enzimas (desnaturalizadas). Enfriarlas no las arregla. Pon enzimas nuevas.', 'Nhiệt làm enzim đổi hình dạng (biến tính). Làm nguội không sửa được. Hãy lấy enzim mới.'],
  acid: ['This pH changed the shape of the enzymes (denatured). Get new enzymes.', 'Este pH cambió la forma de las enzimas (desnaturalizadas). Pon enzimas nuevas.', 'Độ pH này làm enzim đổi hình dạng (biến tính). Hãy lấy enzim mới.'],
  cold: ['Cold: the molecules move slowly, so they meet the enzymes less often.', 'Frío: las moléculas se mueven lento y encuentran menos a las enzimas.', 'Lạnh: phân tử chuyển động chậm nên ít gặp enzim.'], good: ['The enzymes are working well.', 'Las enzimas trabajan bien.', 'Enzim đang hoạt động tốt.'], none: ['All the sugar is used up. The enzymes are still here and ready.', 'Se acabó el azúcar. Las enzimas siguen aquí, listas.', 'Hết đường rồi. Enzim vẫn còn đây và sẵn sàng.'], so: ['The enzymes work, but slowly.', 'Las enzimas trabajan, pero lento.', 'Enzim hoạt động nhưng chậm.'],
  ch: ['Challenge: find the best temperature', 'Reto: encuentra la mejor temperatura', 'Thử thách: tìm nhiệt độ tốt nhất'], ch1: ['Do 3 runs. Change ONLY the temperature each time. Which line goes up fastest?', 'Haz 3 pruebas. Cambia SOLO la temperatura cada vez. ¿Qué línea sube más rápido?', 'Chạy 3 lần. Mỗi lần CHỈ đổi nhiệt độ. Đường nào đi lên nhanh nhất?'],
  ch2: ['Your fastest run was at {0} °C. This enzyme works best near 37 °C, the temperature inside your body.', 'Tu prueba más rápida fue a {0} °C. Esta enzima trabaja mejor cerca de 37 °C, la temperatura de tu cuerpo.', 'Lần chạy nhanh nhất là ở {0} °C. Enzim này hoạt động tốt nhất gần 37 °C, nhiệt độ cơ thể em.'],
  key: ['Purple: enzyme. Yellow and orange together: lactose. Apart: glucose and galactose (products).', 'Morado: enzima. Amarillo y naranja juntos: lactosa. Separados: glucosa y galactosa (productos).', 'Tím: enzim. Vàng và cam dính nhau: lactose. Tách rời: glucose và galactose (sản phẩm).']
};
class EnzymeSim extends Scene {
  constructor() { super(); this.T = 37; this.pH = 7; this.nE = 6; this.nS = 30; this.run = false; this.clock = 0; this.made = 0; this.runs = []; this.near = false; this.graph = new Graph({ xm: 20, ym: 60, xl: SW.time, yl: EM.y }); this.bg = '#eef6fb'; }
  layout() { const w = this.W; this.W = this.narrow ? 440 : 640; this.H = this.narrow ? 420 : 380; if (!this.E || w !== this.W) this.fresh(); }
  fresh() { // new enzymes and new sugars
    const n = this.nE, cols = this.narrow ? 3 : 5; this.E = Array.from({ length: n }, (_, i) => new Mol((i % cols + .5) * this.W / Math.min(cols, n) + rand(-14, 14), (Math.floor(i / cols) + .5) * this.H / Math.ceil(n / cols) + rand(-14, 14), { den: 0, a: rand(-.6, .6), hold: null }));
    this.sugars(); this.run = false;
  }
  sugars() { this.S = Array.from({ length: this.nS }, () => new Mol(rand(20, this.W - 20), rand(20, this.H - 20))); this.P = []; this.made = 0; this.clock = 0; this.E.forEach(e => { e.hold = null; e.due = rand(.3, .9); }); }
  start() { this.sugars(); this.run = true; CLOCK.paused = false; syncBar(); const T = this.T, p = this.pH, n = this.nE, s = { T, pH: p, nE: n, nS: this.nS, chg: false, p: [[0, 0]] }; s.n = () => s.chg ? L(EM.mid) : `${T} °C, pH ${p}, ${n} ${L(['enzymes', 'enzimas', 'enzim'])}`; this.cur = s; this.runs.push(s); if (this.runs.length > 5) this.runs.shift(); this.graph.series = this.runs; this.graph.ym = Math.max(40, ...this.runs.map(r => r.nS * 2)); }
  act() { return curve([[0, .06], [10, .25], [20, .5], [30, .85], [37, 1], [45, .8], [50, .5], [60, .1], [70, 0]], this.T) * curve([[2, 0], [3, .08], [4, .35], [5, .75], [6, 1], [7, 1], [8, .6], [9, .3], [10, .08], [11, 0]], this.pH); }
  step(dt) {
    if (!dt) return; const v = 38 + this.T * 2.3, act = this.act(), hurt = Math.max(0, (this.T - 50) / 70) + (this.pH < 3.5 || this.pH > 10.5 ? .22 : 0);
    for (const e of this.E) { e.den = Math.min(1, e.den + hurt * dt); e.move(dt, 7 + this.T * .12, 40, 40, this.W - 40, this.H - 40); e.a = Math.sin(this.t * .6 + e.s * 9) * .5 + (e.den > .5 ? 0 : 0);
      if (e.hold) { e.hold.t += dt; e.due = Math.min(1.9, e.due + .5 * act * dt * this.S.length / (this.S.length + 8)); if (e.hold.t > e.hold.need) { const [px, py] = this.site(e); for (const k of ['glu', 'gal']) this.P.push(new Mol(px + (k === 'glu' ? -12 : 12), py, { k, d: e.a - Math.PI / 2 + (k === 'glu' ? -.7 : .7) })); e.hold = null; this.made += 2; e.flash = .5; } continue; }
      e.flash = Math.max(0, (e.flash || 0) - dt); if (!this.run || e.den > .5 || act <= .01) continue; const [px, py] = this.site(e);
      /* each enzyme earns its next sugar at a steady rate, so runs can be compared fairly: faster near the best temperature and pH, slower when sugar runs low */
      e.due = Math.min(2.5, (e.due || 0) + .62 * act * this.S.length / (this.S.length + 8) * dt * (.9 + .2 * Math.random())); if (e.due < 1) continue;
      for (let i = 0; i < this.S.length; i++) { const s = this.S[i]; if (Math.hypot(s.x - px, s.y - py) < 34 + (e.due - 1) * 40) { this.S.splice(i, 1); e.due -= 1; e.hold = { t: 0, need: .4 + .3 / Math.max(.3, act), x: s.x, y: s.y, a: s.a }; break; } } }
    for (const m of this.S) m.move(dt, v, 14, 14, this.W - 14, this.H - 14); for (const m of this.P) m.move(dt, v * 1.1, 10, 10, this.W - 10, this.H - 10);
    if (this.run) { this.clock += dt; const p = this.cur.p; if (this.clock - p[p.length - 1][0] > .2) p.push([this.clock, this.made]); if (this.clock >= 20) { this.run = false; p.push([20, this.made]); this.cur.end = this.made; this.redraw(); } }
    this.say();
  }
  site(e) { return [e.x + Math.sin(e.a) * 21, e.y - Math.cos(e.a) * 21]; }
  status() { const bad = this.E.filter(e => e.den > .5).length; return bad > this.E.length / 2 ? (this.T > 50 ? EM.hot : this.pH < 3.5 || this.pH > 10.5 ? EM.acid : EM.hot) : this.run && !this.S.length && !this.E.some(e => e.hold) ? EM.none : this.T < 16 ? EM.cold : this.act() > .7 ? EM.good : EM.so; }
  say() { const o = $('emLive'); if (!o) return; const h = `<span><b>${this.made}</b> ${L(EM.made)}</span><span><b>${this.S.length + this.E.filter(e => e.hold).length}</b> ${L(EM.left)}</span><span><b>${this.E.filter(e => e.den <= .5).length} / ${this.E.length}</b> ${L(EM.ok)}</span><span><b>${this.clock.toFixed(0)} s</b> ${L(EM.time)}</span>`; if (h !== this.h) { this.h = h; o.innerHTML = h; } const s = L(this.status()), m = $('emSay'); if (m && m.textContent !== s) m.textContent = s; }
  sugar(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); ngon(c, -11, 0, 11, 6, 0, '#f0b429'); ngon(c, 11, 0, 11, 6, 0, '#e67e3c'); c.restore(); }
  draw(c) {
    c.save(); if (this.near) { const e = this.E[0], z = 2.3, x = Math.max(this.W / 2 / z, Math.min(this.W - this.W / 2 / z, e.x)), y = Math.max(this.H / 2 / z, Math.min(this.H - this.H / 2 / z, e.y)); c.translate(this.W / 2, this.H / 2); c.scale(z, z); c.translate(-x, -y); }
    for (const m of this.P) ngon(c, m.x, m.y, 10, 6, m.a, m.k === 'glu' ? '#f0b429' : '#e67e3c');
    for (const e of this.E) { c.save(); c.translate(e.x, e.y); c.rotate(e.a); const d = Math.min(1, e.den * 1.4);
      if (e.flash > 0) dot(c, 0, 0, 40 + (1 - e.flash) * 8, 'rgba(255,210,63,.45)');
      if (e.den <= .5) { c.beginPath(); c.moveTo(-23, -21); for (let i = 0; i <= 24; i++) { const a = -Math.PI * .24 - Math.PI * .5 - i / 24 * Math.PI * 1.52, r = 34 + Math.sin(i * 1.9 + e.s * 5) * d * 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.lineTo(23, -21); c.lineTo(16.5, -11 + d * 10); c.lineTo(5.5, -11 - d * 12); c.lineTo(0, -21 + d * 12); c.lineTo(-5.5, -11); c.lineTo(-16.5, -11 - d * 8); c.closePath(); c.fillStyle = mix('#8f6cc9', '#a9a0b8', d); }
      else { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 30 + Math.sin(a * 3 + e.s * 9) * 7 + Math.sin(a * 5 + e.s * 4 + this.t * 1.5) * 4; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#a9a0b8'; }
      c.fill(); c.strokeStyle = '#241a35'; c.lineWidth = 2.6; c.stroke(); c.restore();
      if (e.hold) { const h = e.hold, p = Math.min(1, h.t / .2), [px, py] = this.site(e), q = h.t / h.need, sp = q > .75 ? (q - .75) * 14 : 0; c.save(); c.translate(lerp(h.x, px, p), lerp(h.y, py, p)); c.rotate(lerp(Math.atan2(Math.sin(h.a - e.a), Math.cos(h.a - e.a)), 0, p) + e.a); ngon(c, -11 - sp, 0, 11, 6, 0, '#f0b429'); ngon(c, 11 + sp, 0, 11, 6, 0, '#e67e3c'); c.restore(); } }
    for (const m of this.S) this.sugar(c, m.x, m.y, m.a); c.restore();
    /* thermometer */ const x = this.W - 26, col = ramp(['#2f86d6', '#2a9a5a', '#e67e22', '#c4161c'], this.T / 80); box(c, x - 13, 12, 26, 112, 13, 'rgba(255,255,255,.9)', '#5d7488', 2); dot(c, x, 108, 9, col); box(c, x - 4, 104 - this.T, 8, this.T + 2, 4, col);
  }
}
const EMS = new EnzymeSim();
const manyView = () => {
  const g = EMS, done = g.runs.filter(r => r.end !== undefined && !r.chg), set = new Set(done.filter(r => r.pH === done[0].pH && r.nE === done[0].nE && r.nS === done[0].nS).map(r => r.T)), best = done.length ? done.reduce((a, b) => b.end > a.end || (b.end === a.end && half(b) < half(a)) ? b : a) : null;
  function half(r) { const i = r.p.findIndex(q => q[1] >= r.end / 2); return i < 0 ? 99 : r.p[i][0]; }
  return `<p class="lead">${L(EM.lead)}</p><div class="two"><div><div class="stage">${simCanvas('emC', L(EM.secs[1]))}<div class="live" id="emLive"></div><div class="cap" style="min-height:3.4em" id="emSay" role="status"></div></div>
  <div class="row">${B('emGo', '', L(EM.go), { c: 'go' })}${B('emNew', '', L(EM.reset))}${B('emNear', '', L(g.near ? EM.far : EM.near), { on: g.near })}</div>${simBar()}<div class="stage">${simCanvas('emG', L(EM.y))}</div>${g.runs.length ? B('emClr', '', L(EM.clear)) : ''}<p class="small">${L(EM.key)} ${L(W.model)}</p></div>
  <div><div class="card">${slider('T', L(EM.temp), 0, 80, 1, g.T, ' °C')}${slider('pH', L(EM.ph), 2, 12, 1, g.pH)}${slider('nE', L(EM.enz), 1, 10, 1, g.nE)}${slider('nS', L(EM.sug), 10, 60, 5, g.nS)}</div>
  <div class="card"><h3>${L(EM.ch)}</h3><p>${L(EM.ch1)}</p>${set.size >= 3 ? msg(ok(fill(EM.ch2, best.T))) : `<p><b>${Math.min(3, set.size)} / 3</b></p>`}${readBtn(L(EM.lead) + ' ' + L(EM.ch) + '. ' + L(EM.ch1))}</div>${vocab(['enzyme', 'substrate', 'active', 'product', 'denature'])}${labQs('enzyme')}</div></div>`;
};
function manyAct(a) { const g = EMS; if (a === 'emGo') g.start(); if (a === 'emNew') g.fresh(); if (a === 'emNear') g.near = !g.near; if (a === 'emClr') { g.runs = []; g.graph.series = []; g.run = false; } }
function manySlide(k, v) { const g = EMS; g[k] = v; if (g.run) { if (k === 'nE' || k === 'nS') { g.runs.pop(); g.graph.series = g.runs; } else g.cur.chg = true; } if (k === 'nE' || k === 'nS') g.fresh(); g.say(); }
