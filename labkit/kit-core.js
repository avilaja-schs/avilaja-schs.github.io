/* LAB KIT - shared parts for Mr. Avila's lab pages (loaded first, after the page's LAB settings)
   The page sets window.LAB = {key, title, foot, order, mix, testTopics, line, home, colors} before this file.
   Every text is a list of three: [English, Spanish, Vietnamese]. L(text) gives the one the student chose.
   Every screen ("view") has:  render() -> the page as text   ready() -> runs after it is on the page
                               act(action, value) -> a button was pressed   stop() -> leaving the screen */
'use strict';
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(LAB.key + '-' + k); localStorage.setItem(LAB.key + '-' + k, v); } catch (e) { return null; } };
let lang = Math.max(0, ['en', 'es', 'vi'].indexOf(store('lang') || (()=>{try{return localStorage.getItem('bio-lang')}catch(e){}})() || 'en'));
const L = a => Array.isArray(a) ? (a[lang] || a[0]) : a;
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fill = (a, ...v) => L(a).replace(/\{(\d)\}/g, (_, i) => v[i]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- words used on many screens ---- */
const W = {
  title: LAB.title,
  home: ['All labs', 'Todos', 'Tất cả'], practice: ['Practice', 'Práctica', 'Luyện tập'], test: ['Test', 'Prueba', 'Kiểm tra'],
  read: ['Read aloud', 'Leer en voz alta', 'Đọc to'], stopRead: ['Stop', 'Parar', 'Dừng'],
  noVoice: ['This device has no voice for this language.', 'Este dispositivo no tiene voz para este idioma.', 'Thiết bị này không có giọng đọc cho ngôn ngữ này.'],
  words: ['Words to know', 'Palabras clave', 'Từ cần biết'], done: ['Finished', 'Terminado', 'Đã xong'],
  qs: ['Practice questions for this lab', 'Preguntas de práctica de este laboratorio', 'Câu hỏi luyện tập cho bài này'],
  right: ['Correct!', '¡Correcto!', 'Đúng rồi!'], notYet: ['Not yet. Try again.', 'Todavía no. Inténtalo otra vez.', 'Chưa đúng. Thử lại nhé.'],
  next: ['Next', 'Siguiente', 'Tiếp theo'], again: ['Start again', 'Empezar de nuevo', 'Làm lại'],
  model: ['This is a model. Shapes, colors and numbers are simplified. Real results can be a little different.', 'Esto es un modelo. Las formas, los colores y los números están simplificados. Los resultados reales pueden variar un poco.', 'Đây là mô hình. Hình dạng, màu sắc và số liệu đã được đơn giản hóa. Kết quả thật có thể hơi khác.']
};
const VOCAB = {};  // each lab adds its own words: VOCAB.key = [[EN,ES,VI] word, [EN,ES,VI] meaning]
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
const VIEWS = {}, ORDER = LAB.order;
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
const FOOT = LAB.foot;
