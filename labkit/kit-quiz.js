/* LAB KIT - Practice, Test (2 of 2), TEST PREP (10 questions, 1 miss allowed, certificate) and the Home screen.
   Questions come from LAB_QS (fixed) and LAB_MAKERS (functions that make a fresh question each time).
   A question: {t: lab, c: idea (never asked twice in a round), p: question, o: [correct, wrong...], w: why, h: hint, fig: picture function} */
const Qs = window.LAB_QS || [], MAKERS = window.LAB_MAKERS || [];
const QT = {
  leave: ['Leave test prep', 'Salir de TEST PREP', 'Thoát TEST PREP'], topic: ['Choose a lab', 'Elige un laboratorio', 'Chọn bài'], all: ['All labs', 'Todos', 'Tất cả'], hint: ['Hint', 'Pista', 'Gợi ý'], streak: ['Correct in a row', 'Correctas seguidas', 'Số câu đúng liên tiếp'], newQ: ['New question', 'Nueva pregunta', 'Câu mới'],
  prL: ['Practice as long as you want. You get hints and can try again.', 'Practica todo lo que quieras. Hay pistas y puedes intentar otra vez.', 'Luyện tập bao lâu tùy thích. Có gợi ý và được thử lại.'], tsL: ['Two questions. Get both right to pass. No hints.', 'Dos preguntas. Contesta bien las dos para pasar. Sin pistas.', 'Hai câu hỏi. Đúng cả hai để đạt. Không có gợi ý.'], ppL: ['10 questions. You may miss 1. The second miss ends the test.', '10 preguntas. Puedes fallar 1. El segundo error termina la prueba.', '10 câu hỏi. Được sai 1 câu. Sai câu thứ hai là kết thúc.'],
  q: ['Question {0} of {1}', 'Pregunta {0} de {1}', 'Câu {0} / {1}'], ans: ['The answer is', 'La respuesta es', 'Đáp án là'], pass: ['You passed! 2 out of 2', '¡Pasaste! 2 de 2', 'Em đã đạt! 2 trên 2'], fail: ['Not this time', 'Esta vez no', 'Lần này chưa đạt'], again: ['Try again', 'Intentar otra vez', 'Thử lại'], close: ['Close', 'Cerrar', 'Đóng'],
  end: ['Second miss. Test prep is over.', 'Segundo error. Terminó TEST PREP.', 'Sai lần hai. TEST PREP kết thúc.'], sure: ['Leave test prep? You will lose your progress.', '¿Salir de TEST PREP? Perderás tu avance.', 'Thoát TEST PREP? Em sẽ mất phần đã làm.'], stay: ['Stay', 'Quedarme', 'Ở lại'], won: ['You passed! {0} out of 10', '¡Pasaste! {0} de 10', 'Em đã đạt! {0} trên 10'], name: ['Your name', 'Tu nombre', 'Tên của em'], per: ['Period', 'Período', 'Tiết học'], make: ['Make my certificate', 'Crear mi certificado', 'Tạo giấy chứng nhận'], cert: ['Certificate', 'Certificado', 'Giấy chứng nhận'], copy: ['Copy certificate', 'Copiar certificado', 'Sao chép giấy chứng nhận'], copied: ['Copied! Paste it into your Google Doc with Ctrl+V.', '¡Copiado! Pégalo en tu Google Doc con Ctrl+V.', 'Đã sao chép! Dán vào Google Doc bằng Ctrl+V.'], cant: ['Right-click the picture and choose "Copy image". Then paste it into your Google Doc.', 'Haz clic derecho en la imagen y elige "Copiar imagen". Luego pégala en tu Google Doc.', 'Bấm chuột phải vào hình, chọn "Sao chép hình ảnh", rồi dán vào Google Doc.'],
  line: LAB.line
};
const qRead = q => readBtn(L(q.p) + '. ' + q.ord.map(i => L(q.o[i])).join('. '));
const qBody = (q, picked, reveal) => `<p class="prompt">${L(q.p)}</p>${q.fig ? `<div class="fig">${q.fig()}</div>` : ''}<div class="choices">${q.ord.map((i, n) => B('ans', i, 'ABCD'[n] + '. ' + L(q.o[i]), { off: reveal, c: reveal && i === 0 ? 'right' : picked.includes(i) ? 'wrong' : '' })).join('')}</div>`;
/* pick a question for a lab ('all' = any); skip = ideas already used */
let lastIdea = '';
function makeQ(topic, skip = []) {
  const pool = [...Qs, ...MAKERS.flatMap(m => [m(), m()])].filter(q => (topic === 'all' || q.t === topic) && !skip.includes(q.c)), fresh = pool.filter(q => q.c !== lastIdea);
  const q = { ...pick(fresh.length ? fresh : pool) }; lastIdea = q.c; q.ord = shuffle(q.o.map((_, i) => i)); return q;
}
/* ---- Practice ---- */
const PR = { topic: 'all', q: null, picked: [], hint: false, run: 0 };
VIEWS.practice = {
  render() {
    if (!PR.q) { PR.q = makeQ(PR.topic); PR.picked = []; PR.hint = false; }
    const q = PR.q, win = PR.picked.includes(0);
    return `<div class="quiz"><h2>${L(W.practice)}</h2><p class="lead">${L(QT.prL)}</p><div class="row"><label for="tp"><b>${L(QT.topic)}:</b></label><select id="tp" class="b">${['all', ...(LAB.practiceTopics || ORDER)].map(k => `<option value="${k}" ${PR.topic === k ? 'selected' : ''}>${k === 'all' ? L(QT.all) : L(VIEWS[k].short)}</option>`).join('')}</select></div>
    <div class="card">${qBody(q, PR.picked, win)}${win ? msg(ok(L(W.right) + ' ' + L(q.w))) : PR.picked.length ? msg(no(L(W.notYet))) : ''}${PR.hint && !win ? msg(info(L(q.h))) : ''}<div class="row">${win ? B('new', '', L(QT.newQ), { c: 'go' }) : B('hint', '', L(QT.hint))}${qRead(q)}</div></div><p>${L(QT.streak)}: <b>${PR.run}</b></p></div>`;
  },
  ready() { $('tp').addEventListener('change', e => { PR.topic = e.target.value; PR.q = null; paint(); }); },
  act(a, v) { if (a === 'ans') { if (+v === 0) PR.run = PR.picked.length ? 0 : PR.run + 1; else PR.run = 0; PR.picked.push(+v); } if (a === 'hint') PR.hint = true; if (a === 'new') PR.q = null; paint(); }
};

/* ---- Test and TEST PREP share this quiz ---- */
const QUIZ = { kind: '', qs: [], i: 0, miss: 0, right: 0, bad: null };
const MIX = LAB.mix; // TEST PREP: which lab each of the 10 questions comes from
function newQuiz(kind) {
  const topics = kind === 'prep' ? shuffle(MIX) : shuffle(LAB.testTopics || ORDER).slice(0, 2), used = [];
  Object.assign(QUIZ, { kind, i: 0, miss: 0, right: 0, bad: null, qs: topics.map(t => { const q = makeQ(t, used); used.push(q.c); return q; }) });
  document.body.classList.toggle('prep', kind === 'prep');
}
function startQuiz(kind) { newQuiz(kind); go('test'); }
function endQuiz(to) { QUIZ.kind = ''; document.body.classList.remove('prep'); unpop(); go(to || 'practice'); }
VIEWS.test = {
  enter() { if (!QUIZ.kind) newQuiz('test'); },
  stop() { if (QUIZ.kind === 'test') QUIZ.kind = ''; },
  render() {
    const q = QUIZ.qs[QUIZ.i], prep = QUIZ.kind === 'prep';
    return `<div class="quiz"><h2>${prep ? 'TEST PREP' : L(W.test)}</h2><p class="lead">${L(prep ? QT.ppL : QT.tsL)}</p><p><b>${fill(QT.q, QUIZ.i + 1, QUIZ.qs.length)}</b>${prep && QUIZ.miss ? ' · ✗ 1' : ''}</p><div class="card">${qBody(q, QUIZ.bad === null ? [] : [QUIZ.bad], QUIZ.bad !== null)}${QUIZ.bad === null ? '' : msg(no(`${L(QT.ans)}: ${L(q.o[0])}`)) + `<p>${L(q.w)}</p>`}<div class="row">${QUIZ.bad === null ? '' : B('next', '', L(W.next), { c: 'go' })}${qRead(q)}</div></div></div>`;
  },
  act(a, v) {
    const q = QUIZ.qs[QUIZ.i], step = () => { QUIZ.i++; QUIZ.bad = null; if (QUIZ.i < QUIZ.qs.length) { paint(); scrollTo(0, 0); return; } QUIZ.i--; win(); };
    if (a === 'next') return step(); if (a !== 'ans') return;
    if (+v === 0) { QUIZ.right++; return step(); }
    QUIZ.miss++; const say = `<p><b>${L(QT.ans)}:</b> ${L(q.o[0])}</p><p>${L(q.w)}</p>`;
    if (QUIZ.kind === 'test') return pop(`<h2>${L(QT.fail)}</h2>${say}<div class="row"><button class="b go" data-pop="retest">${L(QT.again)}</button><button class="b" data-pop="leave">${L(QT.close)}</button></div>`, 'no');
    if (QUIZ.miss === 1) { QUIZ.bad = +v; return paint(); }
    pop(`<h2>${L(QT.end)}</h2>${say}<div class="row"><button class="b go" data-pop="reprep">${L(QT.again)}</button><button class="b" data-pop="leave">${L(QT.leave)}</button></div>`, 'no');
  }
};
function win() {
  confetti();
  if (QUIZ.kind === 'test') pop(`<h2>${L(QT.pass)}</h2><div class="row"><button class="b go" data-pop="retest">${L(W.again)}</button><button class="b" data-pop="leave">${L(QT.close)}</button></div>`, 'ok');
  else pop(`<h2>${fill(QT.won, QUIZ.right)}</h2><label>${L(QT.name)}<input type="text" id="cName" autocomplete="off" maxlength="40"></label><label>${L(QT.per)}<input type="text" id="cPer" autocomplete="off" inputmode="numeric" maxlength="10"></label><div class="row"><button class="b go" data-pop="cert">${L(QT.make)}</button><button class="b" data-pop="leave">${L(QT.close)}</button></div><div id="certOut"></div>`, 'gold');
}
let certCanvas = null;
function makeCert() {
  const name = $('cName').value.trim(), per = $('cPer').value.trim(), c = certCanvas = document.createElement('canvas'), x = c.getContext('2d'), f = '"Atkinson Hyperlegible Next",Verdana,sans-serif'; c.width = 1100; c.height = 720;
  if (!name) { $('cName').focus(); return; }
  x.fillStyle = '#fffbe8'; x.fillRect(0, 0, 1100, 720); x.strokeStyle = '#e0a800'; x.lineWidth = 26; x.strokeRect(13, 13, 1074, 694); x.strokeStyle = '#0b5c9e'; x.lineWidth = 3; x.strokeRect(40, 40, 1020, 640);
  const w = (t, y, s, col, b = 800) => { x.fillStyle = col; do { x.font = `${b} ${s}px ${f}`; s -= 2; } while (x.measureText(t).width > 960); x.fillText(t, 550, y); }; x.textAlign = 'center';
  w('TEST PREP · ' + L(W.title), 115, 30, '#14202e'); w(L(QT.cert), 200, 58, '#14202e'); w(name, 320, 66, '#0b5c9e'); w(L(QT.line), 392, 31, '#14202e', 600); w(QUIZ.right + ' / 10', 470, 48, '#b8401c');
  const d = new Date(); w(`${L(QT.per)}: ${per || '—'}   ·   ${d.toLocaleDateString('en-US')} ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`, 540, 27, '#14202e', 600); w('Mr. Avila\'s Science', 640, 24, '#4c5b6b', 600);
  $('certOut').innerHTML = `<img src="${c.toDataURL('image/png')}" alt="${esc(L(QT.cert) + ': ' + name)}"><p></p><div class="row"><button class="b go" data-pop="copy">${L(QT.copy)}</button></div><p id="cMsg" role="status"></p>`; $('certOut').scrollIntoView({ block: 'nearest' });
}
async function popAct(p) {
  if (p === 'retest') { unpop(); startQuiz('test'); } else if (p === 'reprep') { unpop(); startQuiz('prep'); } else if (p === 'leave') endQuiz(); else if (p === 'stay') unpop(); else if (p === 'cert') makeCert();
  else if (p === 'copy') { try { const blob = await new Promise(r => certCanvas.toBlob(r, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); $('cMsg').textContent = L(QT.copied); } catch (e) { $('cMsg').textContent = L(QT.cant); } }
}
$('prepBtn').addEventListener('click', () => { if (QUIZ.kind !== 'prep') return startQuiz('prep'); if (QUIZ.i || QUIZ.bad !== null) pop(`<h2>${L(QT.sure)}</h2><div class="row"><button class="b go" data-pop="stay">${L(QT.stay)}</button><button class="b" data-pop="leave">${L(QT.leave)}</button></div>`, 'gold'); else endQuiz(); });
document.addEventListener('keydown', e => { if ($('pop').hidden) return; if (e.key === 'Escape' && $('popBox').querySelector('[data-pop=stay]')) unpop(); if (e.key === 'Tab') { const f = [...$('popBox').querySelectorAll('button,input')], a = document.activeElement; if (e.shiftKey && a === f[0]) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && a === f[f.length - 1]) { f[0].focus(); e.preventDefault(); } } });

/* ---- Home ---- */
const HOME = LAB.home || ['Pick a lab. Do them in order, or go to the one your teacher chose.', 'Elige un laboratorio. Hazlos en orden o ve al que eligió tu maestro.', 'Chọn một bài. Làm theo thứ tự hoặc vào bài thầy cô chọn.'];
VIEWS.home = {
  render() { const bg = LAB.colors || ['#d9cdf0', '#f6dccb', '#cfe6f5', '#f7e3a8', '#cfe8d5', '#efc9c0', '#c5e3f3']; return `<p class="lead" style="font-size:19px">${L(HOME)}</p><div class="grid">${ORDER.map((k, i) => `<button class="lab" data-go="${k}"><svg viewBox="0 0 280 176" aria-hidden="true"><rect width="280" height="176" fill="${bg[i]}"/>${VIEWS[k].pic()}</svg><span class="t"><b>${i + 1}. ${L(VIEWS[k].short)}</b>${L(VIEWS[k].blurb)}${finished.has(k) ? `<span class="d">✓ ${L(W.done)}</span>` : ''}</span></button>`).join('')}</div>`; }, act() { }
};
if (window.speechSynthesis) speechSynthesis.getVoices();
go(location.hash.slice(1) || 'home', true);
