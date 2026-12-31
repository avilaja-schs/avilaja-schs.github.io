/* LAB 3 MOVING PICTURES - foam tubes, the catalase zoom, and part E (your own test). Loaded before lab3-catalase.js */
const CX = {
  how: ['Drag a piece of food into a tube, or use the button under it.', 'Arrastra un trozo de comida a un tubo, o usa el botón de abajo.', 'Kéo một miếng thực phẩm vào ống, hoặc dùng nút bên dưới.'], first: ['First, make your prediction.', 'Primero, haz tu predicción.', 'Trước tiên, hãy dự đoán.'],
  same: ['This piece goes in the tube with the same name.', 'Este trozo va en el tubo con el mismo nombre.', 'Miếng này cho vào ống có cùng tên.'], order: ['Do the tubes in order, 1 to 3.', 'Haz los tubos en orden, del 1 al 3.', 'Làm các ống theo thứ tự từ 1 đến 3.'],
  y: ['Foam (cm)', 'Espuma (cm)', 'Bọt (cm)'], wait: ['Watch the foam…', 'Mira la espuma…', 'Quan sát bọt…'], zoomT: ['Zoom', 'Acercar', 'Phóng to'],
  lens: { work: ['Catalase takes 2 hydrogen peroxide molecules and makes 2 water molecules and 1 oxygen molecule. Then it does it again. Oxygen makes the bubbles.', 'La catalasa toma 2 moléculas de peróxido de hidrógeno y forma 2 de agua y 1 de oxígeno. Luego lo hace otra vez. El oxígeno forma las burbujas.', 'Catalaza lấy 2 phân tử hydro peroxit và tạo ra 2 phân tử nước và 1 phân tử oxy. Rồi nó làm lại. Oxy tạo thành bọt.'],
    den: ['The catalase lost its shape (denatured). Hydrogen peroxide does not fit, so no oxygen is made.', 'La catalasa perdió su forma (desnaturalizada). El peróxido no encaja, así que no se forma oxígeno.', 'Catalaza đã mất hình dạng (biến tính). Hydro peroxit không khớp nên không có oxy.'], empty: ['The liquid is mostly water now. There is no hydrogen peroxide left for the catalase.', 'El líquido ya es casi todo agua. No queda peróxido para la catalasa.', 'Chất lỏng giờ phần lớn là nước. Không còn hydro peroxit cho catalaza.'],
    slow: ['The catalase still works, but it breaks fewer molecules each second.', 'La catalasa todavía trabaja, pero rompe menos moléculas por segundo.', 'Catalaza vẫn hoạt động nhưng phân hủy ít phân tử hơn mỗi giây.'] },
  key: ['Red: oxygen atom. White: hydrogen atom. Purple: catalase.', 'Rojo: átomo de oxígeno. Blanco: átomo de hidrógeno. Morado: catalasa.', 'Đỏ: nguyên tử oxy. Trắng: nguyên tử hydro. Tím: catalaza.'], n: { r: ['peroxide', 'peróxido', 'hydro peroxit'], w: ['water', 'agua', 'nước'], o: ['oxygen', 'oxígeno', 'oxy'] },
  E: ['E. Your own test', 'E. Tu propia prueba', 'E. Thử nghiệm của em'], intro: ['You are the scientist. Pick a food, set the temperature and pH, then drop it in. The graph keeps your last 5 tests.', 'Tú eres el científico. Elige una comida, ajusta la temperatura y el pH, y échala. La gráfica guarda tus últimas 5 pruebas.', 'Em là nhà khoa học. Chọn thực phẩm, chỉnh nhiệt độ và độ pH, rồi thả vào. Biểu đồ giữ 5 lần thử gần nhất.'],
  temp: ['Temperature', 'Temperatura', 'Nhiệt độ'], drop: ['Drop it in', 'Echar la comida', 'Thả vào'], clear: ['Clear the graph', 'Borrar la gráfica', 'Xóa biểu đồ'], got: ['Foam: {0} cm', 'Espuma: {0} cm', 'Bọt: {0} cm'],
  fair: ['Fair test: change only ONE thing each time.', 'Prueba justa: cambia solo UNA cosa cada vez.', 'Thí nghiệm công bằng: mỗi lần chỉ đổi MỘT thứ.']
};
/* model numbers chosen to match the worksheet (potato, 22 °C, pH 7 = 4). They are not measured data. */
const foamModel = (food, T, pH) => Math.min(5, 5 * { liver: 1.3, potato: 1, chicken: .5, apple: .25 }[food] * curve([[0, .15], [2, .25], [22, .8], [37, 1], [45, .8], [55, .35], [65, .05], [70, 0]], T) * curve([[2, .05], [3, .25], [5, .6], [7, 1], [8, .9], [10, .5], [12, .05]], pH));
const FOOD_C = { liver: '#7a2e22', potato: '#f0dfa6', chicken: '#efc3ae', apple: '#f6efc9' };
class FoamScene extends Scene {
  /* tubes: [{k: food, n: name, r: final foam in cm, T: temperature, used: already-used liquid}] opts: can(i) may run?, order, kinds: pieces differ, done(i) */
  constructor(tubes, o) { super(); Object.assign(this, o); this.tb = tubes.map((t, i) => ({ ...t, i, foam: 0, on: false, fin: false, bub: [], wob: 0, cy: 0 })); this.bg = '#f3f8fc'; this.items = this.tb.map(t => ({ id: 'p' + t.i, t, w: 48, h: 40 })); this.graph = new Graph({ xm: 10, ym: 5, xl: SW.time, yl: CX.y }); this.graph.series = this.tb.map(t => ({ n: () => L(t.n), c: 0, p: t.p = [] })); }
  layout() { const n = this.tb.length; this.W = this.narrow ? 440 : n === 1 ? 420 : n * 190; this.H = 372; this.tb.forEach((t, i) => { t.x = (i + .5) * this.W / n - 12; t.y = 112; const it = this.items[i]; if (!t.on) { it.hx = t.x + 12; it.hy = 40; } }); }
  drop(it, x, y) { const t = this.tb.find(t => Math.abs(x - t.x) < 48 && y > 50); if (!t) return; if (this.kinds && t !== it.t) return this.tell(CX.same); this.start(t.on || this.kinds ? it.t.i : t.i, it); }
  start(i, it) {
    const t = this.tb[i]; if (t.on) return; const e = this.can(i); if (e) return this.tell(e); this.tell(null); const own = this.items[i]; if (it && it !== own) { [own.x, own.y, it.x, it.y] = [it.x, it.y, own.x, own.y]; } own.lock = true; t.on = true; own.hide = true; t.fall = { x: own.x, y: own.y };
    this.go(.28, p => { t.fx = lerp(t.fall.x, t.x, p); t.cy = lerp(t.fall.y, t.y - 16, p); }, () => { const y0 = t.cy; this.go(.55, p => { t.fx = t.x; t.cy = lerp(y0, t.y + 176, p * p); if (p > .75) t.wob = 1; }, () => {
      this.go(calm() ? 60 : 10, p => { const s = p * 10; t.foam = t.r * (1 - Math.exp(-s * (.25 + t.r * .09))) / (1 - Math.exp(-10 * (.25 + t.r * .09))); if (!t.p.length || s - t.p[t.p.length - 1][0] > .12 || p === 1) t.p.push([s, t.foam]); t.act = Math.max(.12, 1 - p) * (t.r > 0); }, () => { t.fin = true; this.done(i); this.redraw(); }); }); });
    this.redraw();
  }
  step(dt) { for (const t of this.tb) { t.wob = Math.max(0, t.wob - dt * .8); if (t.on && t.r > 0 && t.p.length && Math.random() < dt * (3 + t.r * 9) * (t.act || .1)) t.bub.push({ x: rand(-14, 14), y: t.y + 166, r: rand(1.5, 4), s: rand(40, 80) }); for (const b of t.bub) { b.y -= b.s * dt; b.x += Math.sin(b.y * .15) * 12 * dt; } const top = t.y + 140; t.bub = t.bub.filter(b => b.y > top); } }
  draw(c) {
    box(c, 0, 0, this.W, 74, 0, '#e3edf5'); box(c, 0, 62, this.W, 9, 0, '#b9cbd9'); const cm = 26;
    for (const t of this.tb) { const x = t.x, y = t.y, T = t.T, top = y + 200 - 60;
      /* bath around the tube: ice or warm water */ if (T !== undefined && !t.cooled && (T < 12 || T > 30)) { box(c, x - 40, y + 118, 80, 98, 10, T < 12 ? 'rgba(150,205,240,.55)' : `rgba(240,${Math.round(190 - T)},120,.45)`, '#5d7488', 2.5); if (T < 12) for (const [a, b] of [[-34, 128], [22, 134], [-35, 164], [24, 176], [-30, 194]]) box(c, x + a, y + b, 14, 13, 3, '#f4fbff', '#8db3cc', 1.5); else if (T > 60) for (let i = 0; i < 5; i++) { const q = (this.t * .8 + i * .21) % 1; dot(c, x + (i % 2 ? 33 : -33), y + 214 - q * 84, 2 + q * 2.5, '#fff'); } }
      if (this.held && !t.on) target(c, x, y + 80, 70, 200, this.t);
      glassTube(c, x, y, { lvl: .3, col: t.used ? '#dcebf3' : '#c6e2f4', wob: t.wob, t: this.t, foam: t.foam * cm, chunk: t.on && t.cy > y - 14 ? this.col(t) : null, chunkY: t.cy, bub: t.bub });
      if (t.on && t.cy <= y - 14) box(c, t.fx - 14, t.cy - 11, 28, 22, 6, this.col(t), 'rgba(0,0,0,.4)', 1.5);
      const rx = x + 34; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(rx, top); c.lineTo(rx, top - 5 * cm); for (let i = 0; i <= 5; i++) { c.moveTo(rx, top - i * cm); c.lineTo(rx + 9, top - i * cm); } c.stroke(); for (let i = 0; i <= 5; i++) txt(c, i, rx + 18, top - i * cm, { size: 16 }); txt(c, 'cm', rx + 15, top + 20, { size: 14 });
      if (t.on && !t.fin && t.p.length) { const s = t.p[t.p.length - 1][0]; txt(c, Math.floor(s) + ' s', x, y - 16, { size: 17 }); }
      txt(c, L(t.n), t.x + 10, 342, { size: this.narrow ? 13.5 : 16.5, max: this.W / this.tb.length - 8 }); }
    for (const it of this.items) if (!it.hide) { box(c, it.x - 19, it.y - 14, 38, 28, 8, this.col(it.t), 'rgba(0,0,0,.45)', 2); if (it.t.k === 'liver') dot(c, it.x - 6, it.y - 4, 4, 'rgba(255,255,255,.25)'); if (this.kinds) txt(c, L(it.t.n), it.hx, 88, { size: this.narrow ? 13 : 15 }); }
  }
  col(t) { return t.T > 60 ? mix(FOOD_C[t.k], '#d8d2c0', .55) : FOOD_C[t.k]; }
}
/* ZOOM: catalase at work. r = rate 0-5, T = temperature, den = denatured, empty = no peroxide left */
class CatLens extends Scene {
  constructor(o) { super(); Object.assign(this, { r: 4, T: 22 }, o); this.bg = '#fbfdff'; }
  layout() { const w = this.W; this.W = this.narrow || this.sq ? 420 : 640; this.H = this.sq ? 372 : this.narrow ? 380 : 330; if (!this.E || w !== this.W) this.fill(); }
  fill() { const W = this.W, H = this.H, R = () => new Mol(rand(20, W - 20), rand(20, H - 40)); this.E = Array.from({ length: 3 }, (_, i) => ({ x: W * (i * 2 + 1) / 6, y: H * (i % 2 ? .62 : .36), s: i * 2, got: [], due: .4 * i, fl: 0 })); this.P = this.empty ? [] : Array.from({ length: 16 }, R); this.Q = this.empty ? Array.from({ length: 22 }, R) : []; this.O = []; this.n = { w: 0, o: 0 }; }
  step(dt) {
    const v = 26 + this.T * 1.6, W = this.W, H = this.H - 26, act = this.den ? 0 : this.r / 5; for (const m of this.P) m.move(dt, v, 20, 20, W - 20, H - 12); for (const m of this.Q) m.move(dt, v, 14, 14, W - 14, H - 8);
    for (const e of this.E) { e.fl = Math.max(0, e.fl - dt * 2); if (!act) continue; e.due += dt * act * 1.5; for (const g of e.got) g.p = Math.min(1, g.p + dt * 5);
      if (e.got.length === 2 && e.got[1].p === 1 && e.due > 1.2) { e.got = []; e.due = 0; e.fl = 1; this.n.w += 2; this.n.o++; for (const d of [-2.2, -.9]) this.Q.push(new Mol(e.x, e.y - 26, { d })); this.O.push({ x: e.x, y: e.y - 40, a: rand(0, 3) }); if (this.Q.length > 26) this.Q.shift(); this.P.push(new Mol(20, rand(20, H - 20)), new Mol(W - 20, rand(20, H - 20))); }
      else if (e.got.length < 2 && e.due > .35 * (e.got.length + 1)) { const i = this.P.findIndex(m => Math.hypot(m.x - e.x, m.y - e.y + 20) < 60 + e.due * 60); if (i >= 0) { const m = this.P.splice(i, 1)[0]; e.got.push({ x: m.x, y: m.y, a: m.a, p: 0 }); } } }
    for (const o of this.O) { o.y -= (34 + this.T * .4) * dt; o.x += Math.sin(o.y * .06) * 16 * dt; o.a += dt; } this.O = this.O.filter(o => o.y > -24);
  }
  draw(c) {
    for (const m of this.Q) water(c, m.x, m.y, .85, m.a); for (const m of this.P) peroxide(c, m.x, m.y, .95, m.a);
    for (const e of this.E) { const y = e.y + Math.sin(this.t + e.s) * 4; c.save(); c.translate(e.x, y); if (e.fl) dot(c, 0, 0, 62, `rgba(255,210,63,${e.fl * .45})`); c.beginPath();
      if (this.den) for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 42 + Math.sin(a * 3 + e.s) * 10 + Math.sin(a * 5 + e.s * 3 + this.t) * 6; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * .85); } else { c.moveTo(-34, -26); for (let i = 0; i <= 30; i++) { const a = -Math.PI * .79 - i / 30 * Math.PI * 1.42; c.lineTo(Math.cos(a) * 46, Math.sin(a) * 42); } c.lineTo(34, -26); c.lineTo(30, -12); c.lineTo(3, -12); c.lineTo(0, -20); c.lineTo(-3, -12); c.lineTo(-30, -12); }
      c.closePath(); c.fillStyle = this.den ? '#a9a0b8' : '#8f6cc9'; c.fill(); c.strokeStyle = '#241a35'; c.lineWidth = 3; c.stroke(); txt(c, L(VOCAB.catalase[0]), 0, 12, { size: 16, color: this.den ? INK : '#fff' }); e.got.forEach((g, i) => peroxide(c, lerp(g.x - e.x, i ? 17 : -17, g.p), lerp(g.y - y, -20, g.p), .82, lerp(g.a % TAU, 0, g.p))); c.restore(); }
    for (const o of this.O) oxygen(c, o.x, o.y, .95, o.a); box(c, 0, this.H - 30, this.W, 30, 0, '#e3edf5'); const n = CX.n, k = this.W / 3, y = this.H - 16; peroxide(c, 22, y, .7); txt(c, 'H₂O₂ ' + (this.W < 500 ? '' : L(n.r)), 40, y, { align: 'left', size: 15 }); water(c, k + 20, y - 2, .8); txt(c, `H₂O ${L(n.w)}: ${this.n.w}`, k + 34, y, { align: 'left', size: 15 }); oxygen(c, 2 * k + 20, y, .7); txt(c, `O₂ ${L(n.o)}: ${this.n.o}`, 2 * k + 38, y, { align: 'left', size: 15 });
  }
  say() { return L(CX.lens[this.empty ? 'empty' : this.den ? 'den' : this.r <= 2 ? 'slow' : 'work']) }
}
