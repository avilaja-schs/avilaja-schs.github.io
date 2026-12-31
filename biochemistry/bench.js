/* THE FOOD TEST BENCH - used by Lab 2 (learn and mystery) and Lab 6 (Murder and a Meal).
   Drag a sample dropper, then the indicator, then heat or shake the tube. The buttons do the same steps.
   b = { profile, sel, st: {tube: 0-3}, mark, m }   st: 0 empty, 1 sample in, 2 indicator in, 3 finished */
const BX = {
  bath: ['Hot water', 'Agua caliente', 'Nước nóng'], sample: ['Food sample', 'Muestra de comida', 'Mẫu thức ăn'],
  wrongInd: ['This tube is for the {0}. Use that indicator.', 'Este tubo es para la {0}. Usa ese indicador.', 'Ống này dành cho phép {0}. Hãy dùng chất chỉ thị đó.'],
  wrongCup: ['Put this sample in the tube with the same name.', 'Pon esta muestra en el tubo con el mismo nombre.', 'Cho mẫu này vào ống có cùng tên.'],
  how: ['1. Drag the food dropper to a tube. 2. Drag the indicator. 3. Drag the tube to the hot water, or shake it side to side.', '1. Arrastra el gotero de comida a un tubo. 2. Arrastra el indicador. 3. Arrastra el tubo al agua caliente o agítalo de lado a lado.', '1. Kéo ống nhỏ giọt mẫu đến ống. 2. Kéo chất chỉ thị. 3. Kéo ống vào nước nóng, hoặc lắc ống qua lại.'],
  min: ['min', 'min', 'phút'],
  lens: { sugar: [['Heat gives energy. The sugar changes blue copper into a red solid. The red solid sinks.', 'El calor da energía. El azúcar cambia el cobre azul en un sólido rojo. El sólido rojo se hunde.', 'Nhiệt cung cấp năng lượng. Đường biến đồng màu xanh thành chất rắn đỏ. Chất rắn đỏ chìm xuống.'], ['No simple sugar here. The copper stays blue.', 'Aquí no hay azúcar simple. El cobre sigue azul.', 'Ở đây không có đường đơn giản. Đồng vẫn màu xanh.']],
    starch: [['Starch is a long coil. Iodine slides inside the coil, and it looks blue-black.', 'El almidón es una espiral larga. El yodo entra en la espiral y se ve negro azulado.', 'Tinh bột là chuỗi xoắn dài. Iốt chui vào trong chuỗi xoắn và có màu xanh đen.'], ['No starch here. The iodine stays yellow-brown.', 'Aquí no hay almidón. El yodo sigue amarillo-marrón.', 'Ở đây không có tinh bột. Iốt vẫn màu vàng nâu.']],
    protein: [['Protein is a chain of amino acids. Blue copper holds on to the bonds in the chain and turns purple.', 'La proteína es una cadena de aminoácidos. El cobre azul se une a los enlaces de la cadena y se pone morado.', 'Protein là chuỗi axit amin. Đồng màu xanh bám vào các liên kết trong chuỗi và chuyển sang tím.'], ['No protein here. The copper stays blue.', 'Aquí no hay proteína. El cobre sigue azul.', 'Ở đây không có protein. Đồng vẫn màu xanh.']],
    fat: [['Fat does not mix with water. The red dye moves into the fat drops, and the drops float up.', 'La grasa no se mezcla con el agua. El colorante rojo entra en las gotas de grasa, y las gotas suben.', 'Chất béo không tan trong nước. Màu đỏ đi vào giọt béo, và các giọt nổi lên.'], ['No fat here. The dye stays spread out.', 'Aquí no hay grasa. El colorante queda repartido.', 'Ở đây không có chất béo. Màu đỏ vẫn phân tán đều.']] },
  parts: { sugar: ['blue: copper · yellow: sugar · dark red: red solid', 'azul: cobre · amarillo: azúcar · rojo oscuro: sólido rojo', 'xanh: đồng · vàng: đường · đỏ sẫm: chất rắn đỏ'], starch: ['coil: starch · brown pairs: iodine', 'espiral: almidón · pares marrones: yodo', 'chuỗi xoắn: tinh bột · cặp nâu: iốt'], protein: ['chain: protein · blue: copper · purple: copper on the chain', 'cadena: proteína · azul: cobre · morado: cobre en la cadena', 'chuỗi: protein · xanh: đồng · tím: đồng bám vào chuỗi'], fat: ['yellow: fat · red dots: dye', 'amarillo: grasa · puntos rojos: colorante', 'vàng: chất béo · chấm đỏ: màu nhuộm'] }
};
const SUGAR_RAMP = ['#4fa3e0', '#58a7a0', '#6fae4a', '#d8c23a', '#e08a2c', '#b5401f'];
class BenchScene extends Scene {
  /* tubes: [{id, k: test, pos, name(), sample: color}]   cups: [{id: tube id or 'all', name(), col}] */
  constructor(b, tubes, cups) {
    super(); this.b = b; this.tubes = tubes.map(t => ({ ...t, lvl: 0, col: t.sample, rx: 0, wob: 0, ppt: 0, fat: 0, drops: [], streak: [], bub: [] })); this.cups = cups; this.busy = {}; this.bg = '#f3f8fc'; this.steam = [];
    this.tests = [...new Set(tubes.map(t => t.k))]; this.heat = this.tests.includes('sugar');
    this.tools = [...cups.map(q => ({ id: 'cup-' + q.id, cup: q, col: q.col })), ...this.tests.map(k => ({ id: 'ind-' + k, k, col: TESTS[k].ind }))].map(q => Object.assign(q, { w: 34, h: 96, tool: true, sq: 0 }));
    this.tubes.forEach(t => { t.item = { id: 'tube-' + t.id, tube: t, w: 56, h: 210 }; }); this.items = [...this.tubes.map(t => t.item), ...this.tools];
  }
  layout() {
    const n = this.tubes.length, small = n < 3, N = this.narrow; this.W = small ? (N ? 440 : 640) : (N ? 440 : 900); this.H = !small && N ? 730 : 480; const W = this.W, rack = this.heat && (small || !N) ? W - (N ? 168 : 200) : W;
    this.tools.forEach((q, i) => { q.hx = (i + .5) * W / this.tools.length; q.hy = 66; }); this.tubes.forEach((t, i) => { t.x = (i + .5) * rack / n; t.y = 212; if (!t.bath) { t.item.hx = t.x; t.item.hy = t.y + 100; } });
    this.bath = !this.heat ? null : !small && N ? { x: W / 2, y: 490 } : { x: W - (N ? 84 : 102), y: 212 }; this.rackW = rack;
  }
  tubeAt(x, y, wide = 0) { return this.tubes.find(t => Math.abs(x - t.x) < 46 + wide && y > 120 && y < 440); }
  want(t) { return ['add', 'ind', TESTS[t.k].act][this.b.st[t.id]]; }
  drag(it) { if (it.tube) { const t = it.tube; t.wob = Math.min(1, t.wob + .08); if (it.path > 420 && this.b.st[t.id] === 2) { it.path = 0; it.shaken = true; } } }
  drop(it, x, y) {
    const b = this.b, say = f => { b.m = no(f); this.redraw(); };
    if (it.tube) { const t = it.tube, inBath = this.bath && Math.abs(x - this.bath.x) < 90 && Math.abs(y - this.bath.y - 100) < 150, sh = it.shaken; it.shaken = false; b.sel = t.id; if (inBath) this.step1(t, 'heat'); else if (sh) this.step1(t, 'mix'); else if (this.want(t) !== 'add') this.redraw(); return; }
    const t = this.tubeAt(x, y + 45) || this.tubeAt(x, y); if (!t) return; b.sel = t.id;
    if (it.cup) { if (it.cup.id !== 'all' && it.cup.id !== t.id && b.st[t.id] === 0) return say(() => L(BX.wrongCup)); return this.step1(t, 'add', it); }
    if (it.k !== t.k && b.st[t.id] === 1) return say(() => fill(BX.wrongInd, L(TESTS[t.k].n))); this.step1(t, 'ind', it);
  }
  /* one step on one tube; wrong steps get a hint */
  step1(t, a, tool) {
    const b = this.b, s = b.st[t.id], T = TESTS[t.k]; if (this.busy[t.id]) return; b.m = null;
    if (s > 2) return this.redraw(); const w = this.want(t);
    if (a !== w) { b.m = no(() => L(s === 0 ? BT.e1 : a === 'add' || (a === 'ind' && s === 2) ? BT.already : s === 1 ? BT.e2 : T.act === 'heat' ? BT.eHeat : BT.eMix)); return this.redraw(); }
    this.busy[t.id] = true; t.item.lock = true; const end = () => { this.busy[t.id] = false; t.item.lock = false; b.st[t.id]++; this.redraw(); };
    if (a === 'add' || a === 'ind') {
      tool = tool || this.tools.find(q => a === 'add' ? q.cup && (q.cup.id === 'all' || q.cup.id === t.id) : q.k === t.k); const own = tool.busy ? { ...tool } : tool; tool.busy = true; own.over = t; if (own !== tool) { this.extra = this.extra || []; this.extra.push(own); }
      const n = a === 'add' ? 12 : T.drops, l0 = t.lvl, l1 = a === 'add' ? .32 : .42, c0 = t.col; let out = 0;
      this.go(.35, null, () => this.go(a === 'add' ? 1.3 : .28 * n, p => { own.sq = p; while (out < Math.floor(p * n)) { out++; t.drops.push({ y: t.y - 8, v: 40, c: own.col, big: a === 'add' }); } t.lvl = lerp(l0, l1, p); if (a === 'ind') t.col = mix(c0, T.ind, p); },
        () => { own.sq = 0; own.over = null; tool.busy = false; if (this.extra) this.extra = this.extra.filter(q => q !== own); this.go(.3, null, end); }));
    } else if (a === 'heat') {
      t.bath = true; const i = this.tubes.filter(q => q.bath).indexOf(t), n = this.tubes.filter(q => q.k === 'sugar').length; t.item.hx = this.bath.x + (n > 1 ? (i ? 34 : -34) : 0); t.item.hy = this.bath.y + 96; t.clock = 0;
      this.go(.5, null, () => this.go(5.5, p => { t.clock = p * 180; t.rx = Math.max(0, (p - .15) / .85); this.react(t); }, () => { t.bath = false; t.clock = undefined; t.item.hx = t.x; t.item.hy = t.y + 100; this.go(.5, null, end); }));
    } else {
      const wait = T.drops > 5 ? 2.6 : 1.4; this.go(1.3, p => { t.tilt = Math.sin(p * Math.PI * 8) * .16 * (1 - p * .3); t.wob = 1; t.rx = p * .35; this.react(t); }, () => { t.tilt = 0; this.go(wait, p => { if (t.k === 'protein') t.clock = p * 120; t.rx = .35 + p * .65; this.react(t); }, () => { t.clock = undefined; end(); }); });
    }
  }
  react(t) { const T = TESTS[t.k], p = t.rx; if (!t.pos) { t.col = T.neg; return; } t.col = t.k === 'sugar' ? ramp(SUGAR_RAMP, p) : ramp([T.ind, T.pos, T.pos], p * 1.2); t.ppt = t.k === 'sugar' ? Math.max(0, p - .55) * 2.2 : 0; t.fat = t.k === 'fat' ? Math.max(0, (p - .25) / .75) : 0; }
  step(dt) {
    for (const t of this.tubes) { t.wob = Math.max(0, t.wob - dt * .9); const top = t.y + 200 - t.lvl * 200;
      for (const d of t.drops) { d.v += 900 * dt; d.y += d.v * dt; if (d.y > top) { d.gone = true; t.wob = Math.min(1, t.wob + .25); t.streak.push({ x: rand(-9, 9), y: 2, r: 5, a: .8, c: d.c }); } } t.drops = t.drops.filter(d => !d.gone);
      for (const s of t.streak) { s.y += 34 * dt; s.r += 9 * dt; s.a -= .75 * dt; } t.streak = t.streak.filter(s => s.a > .02);
      if (t.bath && dt && Math.random() < dt * 9) t.bub.push({ x: rand(-16, 16), y: t.item.y + 90, r: rand(1.5, 3.5) }); for (const q of t.bub) q.y -= 60 * dt; t.bub = t.bub.filter(q => q.y > t.item.y + 100 - t.lvl * 200); }
    if (this.bath && dt && Math.random() < dt * 7) this.steam.push({ x: this.bath.x + rand(-55, 55), y: this.bath.y + 60, a: .5, r: 7 }); for (const s of this.steam) { s.y -= 32 * dt; s.r += 7 * dt; s.a -= .2 * dt; s.x += Math.sin(this.t * 2 + s.r) * 8 * dt; } this.steam = this.steam.filter(s => s.a > 0);
    for (const q of [...this.tools, ...(this.extra || [])]) if (q.over) { q.tx = q.over.x; q.ty = q.over.y - 52; q.x = lerp(q.x, q.tx, Math.min(1, dt * 12)); q.y = lerp(q.y, q.ty, Math.min(1, dt * 12)); }
  }
  draw(c) {
    const W = this.W, h = this.held; box(c, 0, 0, W, 158, 0, '#e3edf5'); box(c, 0, 118, W, 9, 0, '#b9cbd9');
    for (const q of this.tools) { const x = q.hx, wd = W / this.tools.length - 6; if (q.cup) { c.beginPath(); c.moveTo(x - 27, 76); c.lineTo(x - 21, 118); c.lineTo(x + 21, 118); c.lineTo(x + 27, 76); c.closePath(); c.fillStyle = q.col; c.fill(); c.strokeStyle = '#5d7488'; c.lineWidth = 3; c.stroke(); } else { box(c, x - 19, 74, 38, 44, 7, mix(q.col, '#ffffff', .1), '#4a3218', 2.5); box(c, x - 9, 66, 18, 10, 3, '#fff', '#4a3218', 2); } txt(c, q.cup ? q.cup.name() : L(TESTS[q.k].n), x, 136, { size: wd < 100 ? 13.5 : 16, max: wd }); }
    /* rack */ box(c, 8, 252, this.rackW - 16, 13, 6, '#c99a63', '#8a6134', 2); box(c, 8, 398, this.rackW - 16, 20, 7, '#c99a63', '#8a6134', 2);
    if (this.bath) { const { x, y } = this.bath, bw = this.narrow && this.tubes.length < 3 ? 74 : 82; box(c, x - bw, y + 60, bw * 2, 150, 14, 'rgba(120,184,226,.55)', '#5d7488', 3); for (let i = 0; i < 9; i++) { const q = (this.t * .7 + i * .37) % 1; dot(c, x - bw + 16 + (i * 53) % (bw * 2 - 30), y + 200 - q * 130, 2 + q * 3, 'rgba(255,255,255,.8)'); } box(c, x - bw - 4, y + 214, bw * 2 + 8, 20, 6, '#3b4653'); box(c, x - bw + 14, y + 209, bw * 2 - 28, 6, 3, '#e2552f'); txt(c, L(BX.bath), x, y + 250, { size: 17 }); for (const s of this.steam) { c.globalAlpha = s.a; dot(c, s.x, s.y, s.r, '#fff'); c.globalAlpha = 1; } }
    if (h && h.tool) for (const t of this.tubes) if (!this.busy[t.id]) target(c, t.x, t.y + 70, 74, 190, this.t);
    if (h && h.tube && this.b.st[h.tube.id] === 2 && this.bath) target(c, this.bath.x, this.bath.y + 105, 176, 220, this.t);
    for (const t of this.tubes) { const x = t.item.x, y = t.item.y - 100, top = y + 200 - t.lvl * 200; for (const s of t.streak) s.y = Math.min(s.y, t.lvl * 200 - 8);
      if (this.b.sel === t.id && this.tubes.length > 2 && !t.bath) box(c, t.x - 42, t.y - 10, 84, 222, 14, 'rgba(11,92,158,.12)', '#0b5c9e', 2.5);
      glassTube(c, x, y, { lvl: t.lvl, col: t.col, wob: t.wob, t: this.t, tilt: h === t.item ? Math.max(-.3, Math.min(.3, Math.sin(this.t * 14) * .1)) : t.tilt || 0, ppt: t.ppt, pptCol: '#8a2c12', fat: t.fat, streak: t.streak, bub: t.bub });
      for (const d of t.drops) if (d.y < top) { c.beginPath(); c.arc(x, d.y, d.big ? 6 : 4.5, 0, Math.PI); c.lineTo(x, d.y - 11); c.closePath(); c.fillStyle = d.c; c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); }
      if (t.clock !== undefined) { const m = Math.floor(t.clock / 60), s = Math.floor(t.clock % 60); box(c, x - 34, y - 34, 68, 27, 8, INK); txt(c, m + ':' + String(s).padStart(2, '0'), x, y - 20, { size: 18, color: '#fff' }); }
      txt(c, t.name(), t.x, 434, { size: this.narrow ? 14.5 : 17, max: this.rackW / this.tubes.length - 8 }); }
    for (const q of [...this.tools, ...(this.extra || [])]) dropper(c, q.x, q.y, q.col, q.sq);
  }
}
/* ZOOM: what the molecules do. Left = the food, right = water. It follows the real tube, so it changes while the test runs. */
class NutLens extends Scene {
  constructor(k, food, water2, names) { super(); this.k = k; this.f = food; this.o = water2; this.names = names; this.ind = Array.from({ length: 2 }, (_, s) => Array.from({ length: k === 'starch' ? 15 : k === 'fat' ? 34 : 17 }, (_, i) => new Mol(rand(30, 290), rand(50, 230), { i, on: 0 }))); this.sug = Array.from({ length: 9 }, () => new Mol(rand(30, 290), rand(50, 230))); this.bg = '#dfeaf2'; }
  layout() { this.W = 640; this.H = this.narrow ? 560 : 280; if (this.narrow) this.W = 330; }
  chain(q) { const u = q / 12; return [30 + u * 260, 140 + Math.sin(u * 7 + this.t * .7) * 34]; }
  step(dt) {
    const hot = this.f.bath || this.o.bath, v = hot ? 95 : 42;
    [this.f, this.o].forEach((t, side) => this.ind[side].forEach(m => { const go = t.pos && t.rx > (m.i + .5) / this.ind[side].length; m.on = go ? Math.min(1, m.on + dt * 1.3) : Math.max(0, m.on - dt * 3);
      m.move(dt, m.on > .9 && this.k !== 'sugar' ? 0 : v, 18, 44, 302, 244); if (m.on && this.k === 'sugar') { m.y = Math.min(248 - (m.i % 3) * 9, m.y + 70 * dt * m.on); } }));
    this.sug.forEach(m => m.move(dt, v, 18, 44, 302, 236));
  }
  draw(c) {
    [this.f, this.o].forEach((t, s) => { c.save(); this.narrow ? c.translate(5, s * 280) : c.translate(s * 320, 0); const st = t.lvl > .33;
      box(c, 8, 34, 304, 238, 20, '#fbfdff', '#5d7488', 3); txt(c, this.names[s](), 160, 18, { size: 18 }); c.beginPath(); c.roundRect(10, 36, 300, 234, 18); c.clip(); const M = this.ind[s], k = this.k, food = t.pos && t.lvl > 0;
      if (k === 'sugar') { if (food) this.sug.forEach(m => ngon(c, m.x, m.y, 13, 6, m.a, '#f0b429')); if (st) M.forEach(m => m.on > .5 ? box(c, m.x - 8, m.y - 7, 16, 14, 3, '#a5321a', '#5c1608', 1.5) : dot(c, m.x, m.y, 8, '#3f97da', '#174f7c')); }
      if (k === 'starch') { const cx = i => 24 + i * 272 / 14, cy = i => 145 + Math.sin(i * .35 + this.t * .5) * 16; if (food) { const n = M.filter(m => m.on > .5).length / M.length; const col = mix('#c9b98f', '#1d1738', n), at = q => [cx(q * 14), cy(q * 14) + Math.sin(q * 14 * TAU) * 34]; for (const back of [true, false]) { if (!back && st) M.forEach(m => { if (m.on > 0) this.iod(c, lerp(m.x, cx(m.i), m.on), lerp(m.y, cy(m.i), m.on), m.on); }); c.strokeStyle = back ? mix(col, '#ffffff', .45) : col; c.lineWidth = 9; for (let i = 0; i < 280; i++) { if ((Math.cos(i / 280 * 14 * TAU) < 0) !== back) continue; const a = at(i / 280), b = at((i + 1) / 280); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } } } if (st) M.forEach(m => { if (!m.on) this.iod(c, m.x, m.y, 0); }); }
      if (k === 'protein') { if (food) { c.strokeStyle = '#8a6134'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 12; i++) c[i ? 'lineTo' : 'moveTo'](...this.chain(i)); c.stroke(); for (let i = 0; i <= 12; i++) dot(c, ...this.chain(i), 13, ['#f0b429', '#7fc08a', '#e58aa0', '#c9a7e6'][i % 4], INK); } if (st) M.forEach(m => { const q = food && m.i < 12 ? this.chain(m.i + .5) : [m.x, m.y], p = food && m.i < 12 ? m.on : 0; dot(c, lerp(m.x, q[0], p), lerp(m.y, q[1], p), 8, mix('#3f97da', '#7b46b5', p), '#26304a'); }); }
      if (k === 'fat') { const up = food ? t.fat : 0, F = [[80, 200, 34], [165, 215, 42], [246, 196, 32]].map(([x, y, r], i) => [x + Math.sin(this.t + i) * 5, lerp(y, 78 + i % 2 * 12, up) + Math.sin(this.t * 1.3 + i * 2) * 4, r]); c.strokeStyle = '#a9cbe2'; c.lineWidth = 2; if (food) F.forEach(([x, y, r]) => dot(c, x, y, r, mix('#f3d766', '#f2a07a', up), '#8a6a10', 2.5)); if (st) M.forEach(m => { const f = F[m.i % 3], a = m.i * 2.4, q = Math.sqrt((m.i % 11) / 11) * (f[2] - 7), p = food ? m.on : 0; dot(c, lerp(m.x, f[0] + Math.cos(a) * q, p), lerp(m.y, f[1] + Math.sin(a) * q, p), 5, '#c4161c', '#6d0a0e', 1); }); }
      c.restore(); });
  }
  iod(c, x, y, p) { const col = mix('#c07d1c', '#3a2f7a', p); dot(c, x - 6, y, 6.5, col, '#3d2503', 1.2); dot(c, x + 6, y, 6.5, col, '#3d2503', 1.2); }
}
/* page parts for the 4-tube bench (mystery sample) */
function benchScene(b) { return b.sc || (Object.defineProperty(b, 'sc', { value: new BenchScene(b, NK.map(k => ({ id: k, k, pos: b.profile.includes(k), name: () => L(TESTS[k].n), sample: '#e9e2cf' })), [{ id: 'all', name: () => L(BX.sample), col: '#dccfa8' }]), writable: true }), b.sc); }
function benchHTML(b) {
  const k = b.sel, s = k && b.st[k], pos = k && b.profile.includes(k), sc = benchScene(b);
  return `<div class="stage">${simCanvas('benchC', NK.map(t => L(TESTS[t].n) + ': ' + (b.st[t] === 3 ? L(TESTS[t][b.profile.includes(t) ? 'posT' : 'negT']) : '-')).join('. '))}</div>${simBar()}
  <div class="row">${NK.map(t => B('bsel', t, L(TESTS[t].n) + (b.mark[t] === undefined ? '' : b.mark[t] ? ' (+)' : ' (−)'), { on: k === t, c: b.mark[t] === undefined ? '' : 'done' })).join('')}</div>` +
    (benchDone(b) ? msg(ok(L(BT.after))) : !k ? msg(info(L(BX.how))) : '') +
    (k ? `<div class="card"><h3>${L(TESTS[k].n)}</h3>${s < 3 ? `<div class="row">${[['add', BT.add], ['ind', BT.ind], ['heat', BT.heat], ['mix', BT.mix]].map(([a, t]) => B('bdo', a, L(t))).join('')}</div>` : `<p class="prompt"><span class="sw" style="background:${k === 'fat' && pos ? '#c4161c' : TESTS[k][pos ? 'pos' : 'neg']}"></span>${L(TESTS[k][pos ? 'posT' : 'negT'])}</p>` + (b.mark[k] === undefined ? `<p>${L(BT.look)}</p><div class="row">${B('bmark', 1, L(BT.pos))}${B('bmark', 0, L(BT.neg))}</div>` : msg(ok(L(W.right))))}${msg(b.m)}</div>` : '');
}
function benchAct(b, a, v) {
  const k = b.sel; if (a === 'bsel') { b.m = null; b.sel = v; return true; }
  if (a === 'bdo') { const sc = benchScene(b); sc.step1(sc.tubes.find(t => t.id === k), v); return true; }
  if (a === 'bmark') { b.m = null; if (!!+v === b.profile.includes(k)) b.mark[k] = !!+v; else b.m = no(() => L(BT.bad)); return true; }
  return false;
}
