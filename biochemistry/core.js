/* BIOCHEMISTRY LABS - shared parts (loaded first)
   Every text is a list of three: [English, Spanish, Vietnamese]. L(text) gives the one the student chose.
   Every screen ("view") has:  render() -> the page as text   ready() -> runs after it is on the page
                               act(action, value) -> a button was pressed   stop() -> leaving the screen */
'use strict';
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('bio-' + k); localStorage.setItem('bio-' + k, v); } catch (e) { return null; } };
let lang = Math.max(0, ['en', 'es', 'vi'].indexOf(store('lang') || 'en'));
const L = a => Array.isArray(a) ? (a[lang] || a[0]) : a;
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fill = (a, ...v) => L(a).replace(/\{(\d)\}/g, (_, i) => v[i]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- words used on many screens ---- */
const W = {
  title: ['Biochemistry Labs', 'Laboratorios de Bioquímica', 'Phòng thí nghiệm Hóa sinh'],
  home: ['All labs', 'Todos', 'Tất cả'], practice: ['Practice', 'Práctica', 'Luyện tập'], test: ['Test', 'Prueba', 'Kiểm tra'],
  read: ['Read aloud', 'Leer en voz alta', 'Đọc to'], stopRead: ['Stop', 'Parar', 'Dừng'],
  noVoice: ['This device has no voice for this language.', 'Este dispositivo no tiene voz para este idioma.', 'Thiết bị này không có giọng đọc cho ngôn ngữ này.'],
  words: ['Words to know', 'Palabras clave', 'Từ cần biết'], done: ['Finished', 'Terminado', 'Đã xong'],
  qs: ['Practice questions for this lab', 'Preguntas de práctica de este laboratorio', 'Câu hỏi luyện tập cho bài này'],
  right: ['Correct!', '¡Correcto!', 'Đúng rồi!'], notYet: ['Not yet. Try again.', 'Todavía no. Inténtalo otra vez.', 'Chưa đúng. Thử lại nhé.'],
  next: ['Next', 'Siguiente', 'Tiếp theo'], again: ['Start again', 'Empezar de nuevo', 'Làm lại'],
  model: ['This is a model. Shapes, colors and numbers are simplified. Real results can be a little different.', 'Esto es un modelo. Las formas, los colores y los números están simplificados. Los resultados reales pueden variar un poco.', 'Đây là mô hình. Hình dạng, màu sắc và số liệu đã được đơn giản hóa. Kết quả thật có thể hơi khác.']
};
const VOCAB = {
  enzyme: [['Enzyme', 'Enzima', 'Enzim'], ['A protein that speeds up a chemical reaction. It is not used up.', 'Una proteína que acelera una reacción química. No se gasta.', 'Một loại protein làm phản ứng hóa học nhanh hơn. Nó không bị mất đi.']],
  substrate: [['Substrate', 'Sustrato', 'Cơ chất'], ['The molecule that the enzyme works on.', 'La molécula sobre la que trabaja la enzima.', 'Phân tử mà enzim tác động lên.']],
  active: [['Active site', 'Sitio activo', 'Trung tâm hoạt động'], ['The place on the enzyme where the substrate fits.', 'El lugar de la enzima donde encaja el sustrato.', 'Chỗ trên enzim nơi cơ chất gắn vào.']],
  product: [['Product', 'Producto', 'Sản phẩm'], ['What is made by the reaction.', 'Lo que se forma en la reacción.', 'Chất được tạo ra sau phản ứng.']],
  reusable: [['Reusable', 'Reutilizable', 'Dùng lại được'], ['Can be used again and again.', 'Se puede usar una y otra vez.', 'Có thể dùng nhiều lần.']],
  denature: [['Denature', 'Desnaturalizar', 'Biến tính'], ['To change the shape of a protein so it stops working.', 'Cambiar la forma de una proteína y dejar de funcionar.', 'Làm protein đổi hình dạng nên không hoạt động nữa.']],
  catalase: [['Catalase', 'Catalasa', 'Catalaza'], ['An enzyme in many cells. It breaks hydrogen peroxide into water and oxygen.', 'Una enzima de muchas células. Rompe el peróxido de hidrógeno en agua y oxígeno.', 'Enzim có trong nhiều tế bào. Nó phân hủy hydro peroxit thành nước và oxy.']],
  indicator: [['Indicator', 'Indicador', 'Chất chỉ thị'], ['A chemical that changes color to show what is in a sample.', 'Una sustancia que cambia de color para mostrar qué hay en una muestra.', 'Chất đổi màu để cho biết mẫu có gì.']],
  positive: [['Positive / negative', 'Positivo / negativo', 'Dương tính / âm tính'], ['Positive (+): the nutrient is there. Negative (−): it is not there.', 'Positivo (+): el nutriente está. Negativo (−): no está.', 'Dương tính (+): có chất đó. Âm tính (−): không có chất đó.']],
  control: [['Control', 'Control', 'Mẫu đối chứng'], ['The tube you compare with. Here it has only water.', 'El tubo con el que comparas. Aquí solo tiene agua.', 'Ống dùng để so sánh. Ở đây chỉ có nước.']],
  macro: [['Macromolecule', 'Macromolécula', 'Đại phân tử'], ['A very large molecule made of smaller parts.', 'Una molécula muy grande hecha de partes más pequeñas.', 'Phân tử rất lớn được tạo từ các phần nhỏ hơn.']],
  monomer: [['Monomer / polymer', 'Monómero / polímero', 'Đơn phân / đa phân'], ['A monomer is one small unit. A polymer is a long chain of units.', 'Un monómero es una unidad pequeña. Un polímero es una cadena larga de unidades.', 'Đơn phân là một đơn vị nhỏ. Đa phân là chuỗi dài gồm nhiều đơn vị.']],
  dehyd: [['Dehydration synthesis', 'Síntesis por deshidratación', 'Phản ứng tổng hợp loại nước'], ['Joining units. One water molecule leaves for each new bond.', 'Unir unidades. Sale una molécula de agua por cada enlace nuevo.', 'Nối các đơn vị. Mỗi liên kết mới giải phóng một phân tử nước.']],
  hydro: [['Hydrolysis', 'Hidrólisis', 'Phản ứng thủy phân'], ['Using water to break a bond.', 'Usar agua para romper un enlace.', 'Dùng nước để cắt một liên kết.']],
  disorder: [['Enzyme disorder', 'Trastorno enzimático', 'Rối loạn enzim'], ['A condition where an enzyme is missing or does not work well.', 'Una condición en la que falta una enzima o no funciona bien.', 'Tình trạng thiếu một enzim hoặc enzim hoạt động kém.']]
};
function vocab(keys) {
  return `<details><summary>${L(W.words)}</summary><dl>${keys.map(k => { const [t, d] = VOCAB[k]; return `<dt>${L(t)}${lang ? ` <span class="small">(English: ${t[0]})</span>` : ''}</dt><dd>${L(d)}</dd>`; }).join('')}</dl>${readBtn(keys.map(k => L(VOCAB[k][0]) + '. ' + L(VOCAB[k][1])).join(' '))}<p></p></details>`;
}

/* ---- read aloud ---- */
const SPK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const readBtn = text => `<button class="b read" data-read="${esc(String(text).replace(/<[^>]*>/g, ' ').replace(/−/g, ' '))}">${SPK}<span>${L(W.read)}</span></button>`;
let speaking = null;
function speak(b) {
  const s = window.speechSynthesis, lab = x => x && x.isConnected && (x.querySelector('span').textContent = L(W.read));
  if (!s) { b.querySelector('span').textContent = L(W.noVoice); return; }
  const same = speaking === b; s.cancel(); lab(speaking); speaking = null; if (same) return;
  const code = ['en', 'es', 'vi'][lang], v = s.getVoices(), mine = v.find(x => x.lang.toLowerCase().startsWith(code));
  if (v.length && !mine) { b.querySelector('span').textContent = L(W.noVoice); return; }
  const u = new SpeechSynthesisUtterance(b.dataset.read); u.lang = ['en-US', 'es-US', 'vi-VN'][lang]; if (mine) u.voice = mine; u.rate = .88;
  u.onend = u.onerror = () => { if (speaking === b) { lab(b); speaking = null; } };
  speaking = b; b.querySelector('span').textContent = L(W.stopRead); s.speak(u);
}

/* ---- small building blocks ---- */
const B = (a, v, text, o = {}) => `<button class="b ${o.c || ''}" data-a="${a}" data-v="${v}" ${o.on !== undefined ? `aria-pressed="${!!o.on}"` : ''} ${o.off ? 'disabled' : ''} ${o.label ? `aria-label="${esc(o.label)}"` : ''}>${text}</button>`;
// a message can be text, or a small function so it changes when the student switches language
const msg = (m) => m ? `<div class="msg ${m.k}" role="status">${typeof m.t === 'function' ? m.t() : m.t}</div>` : '';
const ok = t => ({ k: 'ok', t }), no = t => ({ k: 'no', t }), info = t => ({ k: '', t });
const labQs = topic => `<div class="row">${B('goPractice', topic, L(W.qs))}</div>`;

/* Small question used inside a lab. State q = {pick:null}. opts: first one is correct; ord = shuffled order */
function miniQ(id, q, st) {
  st.ord = st.ord || shuffle(q.o.map((_, i) => i));
  const solved = st.pick === 0;
  return `<div class="card"><p class="prompt">${L(q.p)}</p><div class="choices">${st.ord.map(i => B('mini', id + ':' + i, L(q.o[i]), { c: st.pick === i ? (i ? 'wrong' : 'right') : '', off: solved })).join('')}</div>${st.pick == null ? '' : msg(solved ? ok(L(W.right) + ' ' + L(q.w)) : no(L(W.notYet)))}${readBtn(L(q.p) + '. ' + st.ord.map(i => L(q.o[i])).join('. '))}</div>`;
}

/* A test tube drawing. o: color, level(0-1), foam(cm), ruler, chunk(color), drops, ppt, grow, bubbles */
let tid = 0;
function tube(o) {
  const id = 'tb' + (++tid), bot = 226, top = bot - (o.level || 0) * 200, cm = 26;
  let s = `<svg viewBox="0 0 ${o.ruler ? 124 : 92} 240" aria-hidden="true"><defs><clipPath id="${id}"><path d="M22 8V203a24 24 0 0 0 48 0V8z"/></clipPath></defs><g clip-path="url(#${id})">`;
  if (o.level) s += `<rect x="20" y="${top}" width="52" height="${bot - top + 6}" fill="${o.color || '#cfe6f5'}" style="transition:fill 1.2s"/>`;
  if (o.ppt) s += `<ellipse cx="46" cy="224" rx="25" ry="13" fill="${o.ppt}"/>`;
  if (o.chunk) s += `<rect x="31" y="198" width="28" height="22" rx="6" fill="${o.chunk}" stroke="rgba(0,0,0,.35)"/>`;
  if (o.drops) s += [[32, 6, 7], [46, 4, 8], [60, 7, 7], [39, 15, 6], [54, 16, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${top + y}" r="${r}" fill="#c4161c"/>`).join('');
  if (o.foam > 0) {
    const h = o.foam * cm; s += `<g class="foam ${o.grow ? 'grow' : ''}"><rect x="20" y="${top - h}" width="52" height="${h}" fill="#fff"/>`;
    for (let y = 5, i = 0; y < h; y += 9, i++) s += [27, 38, 49, 60].map((x, j) => `<circle cx="${x + (i % 2) * 5}" cy="${top - y}" r="${4 + (i + j) % 3}" fill="#fff" stroke="#9db4c6" stroke-width="1.3"/>`).join('');
    s += '</g>';
  }
  if (o.bubbles) s += [32, 44, 57].map((x, i) => `<circle class="bub" cx="${x}" cy="${bot - 26}" r="3.4" fill="#fff" stroke="#7fa0b8" style="animation-delay:${i * .4}s"/>`).join('');
  s += `</g><path d="M17 8H75M22 8V203a24 24 0 0 0 48 0V8" fill="none" stroke="var(--glass)" stroke-width="3.5" stroke-linecap="round"/>`;
  if (o.ruler) { for (let i = 0; i <= 6; i++) { const y = top - i * cm; s += `<path d="M80 ${y}h12" stroke="var(--ink)" stroke-width="2"/><text x="97" y="${y + 5}" font-size="15" font-weight="700" fill="var(--ink)">${i}</text>`; } s += `<path d="M80 ${top}V${top - 6 * cm}" stroke="var(--ink)" stroke-width="2"/><text x="82" y="${top + 24}" font-size="14" fill="var(--ink)">cm</text>`; }
  return s + '</svg>';
}

/* ---- pop-up and confetti ---- */
let popBack = null;
function pop(html, cls) { popBack = popBack || document.activeElement; $('popBox').className = 'box ' + (cls || ''); $('popBox').innerHTML = html; $('pop').hidden = false; const f = $('popBox').querySelector('input,button'); if (f) f.focus(); }
function unpop() { $('pop').hidden = true; if (popBack && popBack.isConnected) popBack.focus(); popBack = null; }
function confetti() {
  if (calm()) return; const c = $('confetti'), x = c.getContext('2d'); c.hidden = false; c.width = innerWidth; c.height = innerHeight;
  const cols = ['#b8401c', '#ffd23f', '#0b5c9e', '#6a3fa0', '#2a9a5a', '#f08a24'], P = Array.from({ length: 130 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, v: 2 + Math.random() * 4, d: (Math.random() - .5) * 3, r: 4 + Math.random() * 5, a: Math.random() * 6, c: pick(cols) }));
  const t0 = performance.now();
  (function f(t) { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.x += p.d; p.y += p.v; p.a += .1; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); }); if (t - t0 < 2600) requestAnimationFrame(f); else c.hidden = true; })(t0);
}

/* ---- finished labs are remembered on this device ---- */
const finished = new Set((store('done') || '').split(',').filter(Boolean));
function finish(id) { if (finished.has(id)) return; finished.add(id); store('done', [...finished].join(',')); nav(); }

/* ---- screens ---- */
const VIEWS = {}, ORDER = ['enzyme', 'foodtests', 'catalase', 'clinic', 'build', 'meal'];
let view = 'home';
const locked = () => typeof QUIZ !== 'undefined' && QUIZ.kind === 'prep';
function nav() {
  $('labnav').innerHTML = [['home', W.home], ...ORDER.map((k, i) => [k, VIEWS[k].short, i + 1]), ['practice', W.practice], ['test', W.test]]
    .map(([k, t, n]) => `<button data-go="${k}" class="${n ? '' : 'key'}" ${view === k ? 'aria-current="page"' : ''} ${locked() ? 'disabled' : ''}>${n ? n + '. ' : ''}${L(t)}${finished.has(k) ? ' ✓' : ''}</button>`).join('');
  const cur = $('labnav').querySelector('[aria-current]'); if (cur) $('labnav').scrollLeft = cur.offsetLeft - 60;
  document.title = L(W.title); $('h1').textContent = L(W.title); document.documentElement.lang = ['en', 'es', 'vi'][lang];
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.lang === lang));
  $('foot').innerHTML = L(FOOT); $('prepBtn').textContent = locked() ? L(QT.leave) : 'TEST PREP';
}
function paint() {
  const a = document.activeElement, key = a && a.dataset && a.dataset.a ? `[data-a="${a.dataset.a}"][data-v="${a.dataset.v}"]` : null;
  if (speaking) { speechSynthesis.cancel(); speaking = null; }
  $('main').innerHTML = VIEWS[view].render(); if (VIEWS[view].ready) VIEWS[view].ready();
  if (key) { const n = $('main').querySelector(key); if (n && !n.disabled) n.focus({ preventScroll: true }); }
}
function go(v, quiet) {
  if (!VIEWS[v]) v = 'home'; if (view !== v && VIEWS[view].stop) VIEWS[view].stop(); view = v;
  if (VIEWS[v].enter) VIEWS[v].enter(); nav(); paint(); scrollTo(0, 0);
  if (!quiet && location.hash.slice(1) !== v) location.hash = v;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.read !== undefined) return speak(b);
  if (d.lang) { lang = +d.lang; store('lang', ['en', 'es', 'vi'][lang]); nav(); return paint(); }
  if (d.go) return go(d.go);
  if (d.pop) return popAct(d.pop);
  if (d.a === 'goPractice') { PR.topic = d.v; PR.q = null; return go('practice'); }
  if (d.a) VIEWS[view].act(d.a, d.v, b);
});
// phone Back button (kit bar v1.1): inside a lab, go back to this page's list of labs first; in TEST PREP, ask before leaving
window.kitBack = () => { if (!$('pop').hidden) { unpop(); return true; } if (locked()) { $('prepBtn').click(); return true; } if (view !== 'home') { go('home'); return true; } return false; };
addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'home'; if (h === view) return; if (locked()) { location.hash = view; return; } go(h, true); });
const FOOT = [
  'Mr. Avila\'s Science · Biology. These labs are models with simplified shapes, colors and numbers. Never do lab tests at home without an adult. Facts checked with <a href="https://openstax.org/books/concepts-biology/pages/2-3-biological-molecules">OpenStax Biology</a> and <a href="https://medlineplus.gov/genetics/">MedlinePlus Genetics</a>.',
  'Ciencias del Sr. Avila · Biología. Estos laboratorios son modelos con formas, colores y números simplificados. No hagas pruebas de laboratorio en casa sin un adulto. Datos revisados con <a href="https://openstax.org/books/concepts-biology/pages/2-3-biological-molecules">OpenStax Biology</a> y <a href="https://medlineplus.gov/genetics/">MedlinePlus Genetics</a>.',
  'Lớp Khoa học của thầy Avila · Sinh học. Các bài này là mô hình với hình dạng, màu sắc và số liệu đơn giản hóa. Không tự làm thí nghiệm ở nhà khi không có người lớn. Thông tin được đối chiếu với <a href="https://openstax.org/books/concepts-biology/pages/2-3-biological-molecules">OpenStax Biology</a> và <a href="https://medlineplus.gov/genetics/">MedlinePlus Genetics</a>.'];
