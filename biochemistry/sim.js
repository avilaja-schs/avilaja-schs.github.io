/* BIOCHEMISTRY LABS - moving pictures (loaded after core.js, before the labs)
   A Scene is one moving picture on a <canvas>. It keeps its own state, so the page around it can be redrawn at any time.
     layout()   sets the size (W, H) and where things go; runs again when the screen changes
     step(dt)   moves things; dt = seconds since the last picture (0 when paused, small in slow motion)
     draw(c)    draws one picture
     items      things a student can drag: {id, x, y, hx, hy, w, h, draw}   (hx, hy = home spot)
     drop(it, x, y)  runs when a dragged item is let go
   Everything a student can drag can also be done with a button under the picture. */
const CLOCK = { spd: 1, paused: calm() };           // Pause and Slow motion change every picture on the page together
const SIMS = new Set();
let simLast = 0, simOn = false, paintLater = false;
const SW = {
  pause: ['Pause', 'Pausar', 'Tạm dừng'], play: ['Play', 'Reproducir', 'Chạy'], slow: ['Slow motion', 'Cámara lenta', 'Quay chậm'], norm: ['Normal speed', 'Velocidad normal', 'Tốc độ thường'],
  zoom: ['Zoom in: see the molecules', 'Acercar: ver las moléculas', 'Phóng to: xem phân tử'], time: ['Time (seconds)', 'Tiempo (segundos)', 'Thời gian (giây)'],
  drag: ['Drag the tools with your finger or mouse. You can also use the buttons.', 'Arrastra las herramientas con el dedo o el ratón. También puedes usar los botones.', 'Kéo dụng cụ bằng ngón tay hoặc chuột. Em cũng có thể dùng các nút.']
};
class Scene {
  constructor() { this.items = []; this.anims = []; this.t = 0; this.held = null; this.W = 640; this.H = 400; this.bg = '#eaf3fa'; }
  layout() { } step() { } draw() { } drop() { }
  attach(id) {
    const cv = $(id); if (!cv) return; this.cv = cv; this.c = cv.getContext('2d'); this.fit(); SIMS.add(this); this.held = null;
    cv.addEventListener('pointerdown', e => { const [x, y] = this.pt(e), it = this.hit(x, y); if (!it) return; this.held = it; it.ox = it.x - x; it.oy = it.y - y; cv.setPointerCapture(e.pointerId); if (this.grab) this.grab(it); });
    cv.addEventListener('pointermove', e => { const [x, y] = this.pt(e), it = this.held; if (!it) { cv.style.cursor = this.hit(x, y) ? 'grab' : ''; return; } cv.style.cursor = 'grabbing'; const nx = Math.max(10, Math.min(this.W - 10, x + it.ox)), ny = Math.max(10, Math.min(this.H - 10, y + it.oy)); it.path = (it.path || 0) + Math.abs(nx - it.x); it.x = nx; it.y = ny; if (this.drag) this.drag(it); });
    const up = e => { const it = this.held; if (!it) return; this.held = null; it.path = 0; cv.style.cursor = ''; if (e.type === 'pointerup') { CLOCK.paused = false; syncBar(); this.drop(it, it.x, it.y); } if (paintLater) { paintLater = false; paint(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('touchstart', e => { const [x, y] = this.pt(e.touches[0]); if (this.hit(x, y)) e.preventDefault(); }, { passive: false });  // dragging a tool must not scroll the page
    simKick();
  }
  fit() { this.narrow = innerWidth < 600; this.layout(); this.cv.style.aspectRatio = this.W + '/' + this.H; for (const it of this.items) if (it.x === undefined) { it.x = it.hx; it.y = it.hy; } }
  pt(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height]; }
  hit(x, y) { for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; if (!it.lock && !it.hide && Math.abs(x - it.x) < it.w / 2 + 8 && Math.abs(y - it.y) < it.h / 2 + 8) return it; } return null; }
  /* run fn(0..1) over some seconds, then end() */
  go(dur, fn, end) { CLOCK.paused = false; syncBar(); this.anims.push({ d: calm() ? dur * .15 : dur, t: 0, fn, end }); }
  redraw() { if (!this.cv || !this.cv.isConnected) return; for (const s of SIMS) if (s.held) { paintLater = true; return; } paint(); }
  frame(real) {
    const dt = CLOCK.paused ? 0 : real * CLOCK.spd, c = this.c, cv = this.cv, dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * dpr), h = Math.round(w * this.H / this.W);
    if ((innerWidth < 600) !== this.narrow) this.fit(); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    this.t += dt; const A = this.anims; this.anims = [];
    for (const a of A) { a.t += dt; const p = Math.min(1, a.t / a.d); a.fn && a.fn(p); if (p < 1) this.anims.push(a); else if (a.end) a.end(); }
    for (const it of this.items) if (it !== this.held) { const k = calm() ? 1 : Math.min(1, real * 11); it.x += (it.hx - it.x) * k; it.y += (it.hy - it.y) * k; }
    this.step(dt); c.setTransform(w / this.W, 0, 0, w / this.W, 0, 0); c.globalAlpha = 1; c.fillStyle = this.bg; c.fillRect(0, 0, this.W, this.H); c.lineJoin = c.lineCap = 'round'; this.draw(c);
  }
}
function simKick() { if (!simOn) { simOn = true; simLast = performance.now(); requestAnimationFrame(simFrame); } }
function simFrame(now) {
  const dt = Math.min(.05, Math.max(0, (now - simLast) / 1000)); simLast = now;
  for (const s of [...SIMS]) { if (!s.cv.isConnected) SIMS.delete(s); else s.frame(dt); }
  if (SIMS.size) requestAnimationFrame(simFrame); else simOn = false;
}
/* page parts: the picture, the Pause / Slow motion buttons, a slider */
const simCanvas = (id, label) => `<canvas id="${id}" class="sim" role="img" aria-label="${esc(label)}"></canvas>`;
const simBar = () => `<div class="row simbar"><button class="b" data-sim="pause">${L(CLOCK.paused ? SW.play : SW.pause)}</button><button class="b" data-sim="slow" aria-pressed="${CLOCK.spd < 1}">${L(SW.slow)}</button><button class="b" data-sim="norm" aria-pressed="${CLOCK.spd === 1}">${L(SW.norm)}</button></div>`;
function syncBar() { document.querySelectorAll('[data-sim=pause]').forEach(b => b.textContent = L(CLOCK.paused ? SW.play : SW.pause)); document.querySelectorAll('[data-sim=slow]').forEach(b => b.setAttribute('aria-pressed', CLOCK.spd < 1)); document.querySelectorAll('[data-sim=norm]').forEach(b => b.setAttribute('aria-pressed', CLOCK.spd === 1)); }
document.addEventListener('click', e => { const b = e.target.closest('[data-sim]'); if (!b) return; const v = b.dataset.sim; if (v === 'pause') CLOCK.paused = !CLOCK.paused; else { CLOCK.spd = v === 'slow' ? .3 : 1; CLOCK.paused = false; } syncBar(); });
const slider = (key, label, min, max, step, val, unit = '') => `<label class="slide"><span>${label}</span><output id="o-${key}">${val}${unit}</output><input type="range" data-slide="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
document.addEventListener('input', e => { const d = e.target.dataset; if (!d || !d.slide) return; $('o-' + d.slide).textContent = e.target.value + d.unit; if (VIEWS[view].slide) VIEWS[view].slide(d.slide, +e.target.value); });
document.addEventListener('change', e => { const d = e.target.dataset; if (d && d.slide && VIEWS[view].slid) VIEWS[view].slid(d.slide, +e.target.value); });

/* ---- drawing helpers. All colors are fixed, so pictures look the same in light and dark mode ---- */
const INK = '#14202e', CF = '"Atkinson Hyperlegible Next",Verdana,sans-serif', lerp = (a, b, p) => a + (b - a) * p, TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, p) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], Math.max(0, Math.min(1, p)))).toString(16).padStart(2, '0')).join(''); };
const ramp = (cols, p) => { const x = Math.max(0, Math.min(.9999, p)) * (cols.length - 1), i = Math.floor(x); return mix(cols[i], cols[i + 1], x - i); };
/* value from a list of [x, y] points, straight lines between them */
const curve = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
function dot(c, x, y, r, fill, line, lw = 1.5) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } }
function box(c, x, y, w, h, r, fill, line, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } }
function txt(c, s, x, y, o = {}) {
  const z = o.size || 17; c.font = `${o.w || 700} ${z}px ${CF}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; const lines = [];
  if (o.max) { let l = ''; for (const w of String(s).split(' ')) { const t = l ? l + ' ' + w : w; if (l && c.measureText(t).width > o.max) { lines.push(l); l = w; } else l = t; } lines.push(l); } else lines.push(String(s));
  lines.forEach((l, i) => { const Y = y + i * z * 1.15; if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = 5; c.strokeText(l, x, Y); } c.fillStyle = o.color || INK; c.fillText(l, x, Y); }); return lines.length;
}
function ngon(c, x, y, r, n, rot, fill, line = INK, lw = 1.8) { c.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } }
function water(c, x, y, s = 1, a = 0) { c.save(); c.translate(x, y); c.rotate(a); dot(c, -6.5 * s, 5 * s, 4.2 * s, '#fff', '#2a4a66', 1.1); dot(c, 6.5 * s, 5 * s, 4.2 * s, '#fff', '#2a4a66', 1.1); dot(c, 0, 0, 7 * s, '#e0433b', '#6d1511', 1.2); c.restore(); }
function peroxide(c, x, y, s = 1, a = 0) { c.save(); c.translate(x, y); c.rotate(a); dot(c, -13 * s, -6 * s, 4.2 * s, '#fff', '#2a4a66', 1.1); dot(c, 13 * s, 6 * s, 4.2 * s, '#fff', '#2a4a66', 1.1); dot(c, -6 * s, 0, 7 * s, '#e0433b', '#6d1511', 1.2); dot(c, 6 * s, 0, 7 * s, '#e0433b', '#6d1511', 1.2); c.restore(); }
function oxygen(c, x, y, s = 1, a = 0) { c.save(); c.translate(x, y); c.rotate(a); dot(c, 0, 0, 17 * s, 'rgba(255,255,255,.75)', '#8db3cc', 1); dot(c, -6 * s, 0, 7 * s, '#e0433b', '#6d1511', 1.2); dot(c, 6 * s, 0, 7 * s, '#e0433b', '#6d1511', 1.2); c.restore(); }
function arrow(c, x, y, a, len, w, col) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0); c.moveTo(len - w * 1.7, -w * 1.5); c.lineTo(len, 0); c.lineTo(len - w * 1.7, w * 1.5); c.stroke(); c.restore(); }
/* a dashed ring that says "drop it here" */
function target(c, x, y, w, h, t) { c.save(); c.setLineDash([9, 7]); c.lineDashOffset = -t * 26; box(c, x - w / 2, y - h / 2, w, h, 14, 'rgba(184,64,28,.10)', '#b8401c', 3.5); c.restore(); }
/* dropper: tip at (x, y + 45) */
function dropper(c, x, y, col, squeeze = 0) { box(c, x - 6, y - 12, 12, 42, 4, '#fbfdff', '#5d7488'); box(c, x - 4, y + 2 + squeeze * 18, 8, 26 - squeeze * 18, 3, col); c.beginPath(); c.moveTo(x - 6, y + 28); c.lineTo(x - 2, y + 45); c.lineTo(x + 2, y + 45); c.lineTo(x + 6, y + 28); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#5d7488'; c.lineWidth = 2; c.stroke(); box(c, x - 10 + squeeze * 3, y - 42, 20 - squeeze * 6, 32, 9, '#b8401c', '#6d2410'); }
/* test tube with liquid. x = middle, y = top. o: lvl (0-1), col, wob, ppt, fat, tilt, foam, chunk, chunkY, bub (list of bubbles) */
function glassTube(c, x, y, o) {
  const h = 200, r = 25, bot = y + h; c.save();
  if (o.tilt) { c.translate(x, y + 60); c.rotate(o.tilt); c.translate(-x, -y - 60); }
  c.save(); c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, bot - r); c.arc(x, bot - r, r, Math.PI, 0, true); c.lineTo(x + r, y); c.closePath(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.clip();
  const top = bot - (o.lvl || 0) * 200, w = o.wob || 0;
  if (o.lvl > .01) { c.beginPath(); c.moveTo(x - r - 2, bot + 4); for (let i = -r - 2; i <= r + 2; i += 4) c.lineTo(x + i, top + Math.sin(i * .11 + (o.t || 0) * 9) * w * 6 - (o.tilt || 0) * i); c.lineTo(x + r + 2, bot + 4); c.closePath(); c.fillStyle = o.col; c.fill(); }
  if (o.ppt) { c.fillStyle = o.pptCol; c.beginPath(); c.ellipse(x, bot + 2, 27, 20 * o.ppt, 0, 0, TAU); c.fill(); }
  if (o.streak) for (const s of o.streak) { c.globalAlpha = s.a; dot(c, x + s.x, top + s.y, s.r, s.c); c.globalAlpha = 1; }
  if (o.fat) for (const [i, [dx, dy, q]] of [[-14, 6, 7], [0, 4, 8], [14, 7, 7], [-7, 15, 6], [8, 16, 6]].entries()) dot(c, x + dx, lerp(bot - 14 - i * 5, top + dy, o.fat), q * (.5 + .5 * o.fat), mix('#efd98a', '#c4161c', o.fat));
  if (o.foam > 0) { const fh = o.foam; c.fillStyle = '#fff'; c.fillRect(x - r, top - fh, r * 2, fh + 2); for (let q = 0, row = 0; q < fh; q += 8, row++) for (let j = -2; j <= 2; j++) dot(c, x + j * 11 + (row % 2) * 5, top - fh + q + 4, 4 + ((row * 7 + j * 3 + 20) % 4) * .7, '#fff', '#9db4c6', 1.1); }
  if (o.chunk) { box(c, x - 14, o.chunkY - 11, 28, 22, 6, o.chunk, 'rgba(0,0,0,.4)', 1.5); }
  if (o.bub) for (const b of o.bub) dot(c, x + b.x, b.y, b.r, 'rgba(255,255,255,.85)', '#7fa0b8', 1);
  c.restore();
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, bot - r); c.arc(x, bot - r, r, Math.PI, 0, true); c.lineTo(x + r, y); c.moveTo(x - r - 5, y); c.lineTo(x + r + 5, y); c.strokeStyle = '#5d7488'; c.lineWidth = 3.4; c.stroke();
  c.beginPath(); c.moveTo(x - r + 8, y + 16); c.lineTo(x - r + 8, bot - 46); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 4; c.stroke(); c.restore();
}

/* A graph that draws itself. series: [{n: name(), c: color, p: [[x, y], ...]}] */
const GC = ['#0b5c9e', '#b8401c', '#6a3fa0', '#19733f', '#8a5a00'], GD = [[], [10, 6], [3, 6], [14, 5, 3, 5], [6, 4]];
class Graph extends Scene {
  constructor(o) { super(); Object.assign(this, o); this.series = []; this.bg = '#ffffff'; }
  layout() { this.W = this.narrow ? 440 : 640; this.H = this.narrow ? 300 : 270; }
  draw(c) {
    const S = this.series.filter(s => s.p.length), rows = this.narrow ? S.length : Math.ceil(S.length / 2), x0 = 62, y0 = this.H - 50, x1 = this.W - 18, y1 = 20 + Math.max(1, rows) * 21, X = v => lerp(x0, x1, v / this.xm), Y = v => lerp(y0, y1, (v - (this.y0 || 0)) / (this.ym - (this.y0 || 0)));
    c.lineWidth = 1; for (let i = 0; i <= 4; i++) { const v = lerp(this.y0 || 0, this.ym, i / 4), y = Y(v); c.strokeStyle = '#dbe5ed'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); txt(c, Math.round(v * 10) / 10, x0 - 8, y, { size: 15, align: 'right', w: 400 }); }
    for (let i = 0; i <= 4; i++) txt(c, Math.round(this.xm * i / 4 * 10) / 10, X(this.xm * i / 4), y0 + 15, { size: 15, w: 400 });
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y1 - 4); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke(); txt(c, L(this.xl), (x0 + x1) / 2, this.H - 14, { size: 16 });
    c.save(); c.translate(14, (y0 + y1) / 2); c.rotate(-Math.PI / 2); txt(c, L(this.yl), 0, 0, { size: 16 }); c.restore();
    if (this.mark !== undefined) { c.setLineDash([5, 5]); c.strokeStyle = '#7f95a8'; c.beginPath(); c.moveTo(x0, Y(this.mark)); c.lineTo(x1, Y(this.mark)); c.stroke(); c.setLineDash([]); }
    S.forEach((s, i) => { const k = this.series.indexOf(s) % 5; c.strokeStyle = GC[k]; c.lineWidth = 3.4; c.setLineDash(GD[k]); c.beginPath(); s.p.forEach(([a, b], j) => c[j ? 'lineTo' : 'moveTo'](X(Math.min(this.xm, a)), Y(Math.min(this.ym, b)))); c.stroke(); const lx = this.narrow ? x0 + 6 : x0 + 6 + (i % 2) * 280, ly = 14 + (this.narrow ? i : Math.floor(i / 2)) * 21; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 30, ly); c.stroke(); c.setLineDash([]); const e = s.p[s.p.length - 1]; dot(c, X(Math.min(this.xm, e[0])), Y(Math.min(this.ym, e[1])), 5, GC[k], '#fff', 2); txt(c, s.n(), lx + 38, ly, { size: 15, align: 'left' }); });
  }
}
/* molecules wander, bounce off the walls and turn */
class Mol { constructor(x, y, o = {}) { Object.assign(this, { x, y, d: rand(0, TAU), a: rand(0, TAU), s: rand(-1, 1) }, o); }
  move(dt, v, x0, y0, x1, y1) { this.d += rand(-1, 1) * 5 * Math.sqrt(dt); this.x += Math.cos(this.d) * v * dt; this.y += Math.sin(this.d) * v * dt; this.a += this.s * dt * v * .03; if (this.x < x0) { this.x = x0; this.d = Math.PI - this.d; } if (this.x > x1) { this.x = x1; this.d = Math.PI - this.d; } if (this.y < y0) { this.y = y0; this.d = -this.d; } if (this.y > y1) { this.y = y1; this.d = -this.d; } } }
