/* LAB 6 - MURDER AND A MEAL (from the "Murder and a Meal" handout, with made-up restaurants).
   Each menu has a different set of nutrients so the tests point to only one place. */
{
  const PL = {
    pizza: { n: ['Pier Pizza', 'Pier Pizza', 'Pier Pizza'], food: ['Thick crust pizza with cheese, sausage and tomato sauce', 'Pizza gruesa con queso, salchicha y salsa de tomate', 'Pizza đế dày với phô mai, xúc xích và sốt cà chua'], has: ['sugar', 'starch', 'protein', 'fat'], why: ['Crust: starch. Tomato sauce: sugar. Cheese and sausage: protein and fat.', 'Masa: almidón. Salsa de tomate: azúcar. Queso y salchicha: proteína y grasa.', 'Đế bánh: tinh bột. Sốt cà chua: đường. Phô mai và xúc xích: protein và chất béo.'] },
    wings: { n: ['Wing House', 'Wing House', 'Wing House'], food: ['Plain chicken wings, no sauce, no breading', 'Alitas de pollo sin salsa ni empanizado', 'Cánh gà không sốt, không tẩm bột'], has: ['protein', 'fat'], why: ['Chicken meat: protein. Chicken skin: fat.', 'Carne de pollo: proteína. Piel: grasa.', 'Thịt gà: protein. Da gà: chất béo.'] },
    fries: { n: ['Fry Shack', 'Fry Shack', 'Fry Shack'], food: ['French fries and orange juice', 'Papas fritas y jugo de naranja', 'Khoai tây chiên và nước cam'], has: ['sugar', 'starch', 'fat'], why: ['Potato: starch. Frying oil: fat. Orange juice: sugar.', 'Papa: almidón. Aceite: grasa. Jugo de naranja: azúcar.', 'Khoai tây: tinh bột. Dầu chiên: chất béo. Nước cam: đường.'] },
    yogurt: { n: ['Yogurt Bar', 'Yogurt Bar', 'Yogurt Bar'], food: ['Fat-free yogurt with grapes', 'Yogur sin grasa con uvas', 'Sữa chua không béo với nho'], has: ['sugar', 'protein'], why: ['Grapes and milk sugar: sugar. Yogurt: protein.', 'Uvas y azúcar de la leche: azúcar. Yogur: proteína.', 'Nho và đường sữa: đường. Sữa chua: protein.'] }
  };
  const T = {
    title: ['Murder and a Meal', 'Un crimen y una comida', 'Vụ án và bữa ăn'],
    story: ['Detectives need your help. The victim ate one last meal just before the crime. Find WHERE the victim ate, so the detectives know who to talk to. The lab has a sample of the stomach contents.', 'Los detectives necesitan tu ayuda. La víctima comió por última vez justo antes del crimen. Descubre DÓNDE comió, para que sepan con quién hablar. El laboratorio tiene una muestra del estómago.', 'Các thám tử cần em giúp. Nạn nhân đã ăn bữa cuối ngay trước vụ án. Hãy tìm nạn nhân đã ăn Ở ĐÂU để họ biết cần hỏi ai. Phòng thí nghiệm có mẫu thức ăn trong dạ dày.'],
    s1: ['Step 1: Predict', 'Paso 1: Predice', 'Bước 1: Dự đoán'], s2: ['Step 2: Test', 'Paso 2: Prueba', 'Bước 2: Thử nghiệm'], s3: ['Step 3: Decide', 'Paso 3: Decide', 'Bước 3: Quyết định'],
    pr: ['What nutrients are in each meal? Tap all that belong, then check.', '¿Qué nutrientes hay en cada comida? Toca todos los que correspondan y revisa.', 'Mỗi bữa ăn có chất gì? Bấm tất cả chất đúng rồi kiểm tra.'], chk: ['Check', 'Revisar', 'Kiểm tra'], miss: ['Not yet. {0} right. Think about each food.', 'Todavía no. {0} correctos. Piensa en cada alimento.', 'Chưa đúng. Đúng {0}. Nghĩ về từng món.'], show: ['Show me', 'Muéstrame', 'Cho em xem'],
    go2: ['Go to the lab', 'Ir al laboratorio', 'Vào phòng thí nghiệm'], go3: ['Decide where the victim ate', 'Decide dónde comió la víctima', 'Quyết định nạn nhân đã ăn ở đâu'], q: ['Where did the victim eat?', '¿Dónde comió la víctima?', 'Nạn nhân đã ăn ở đâu?'],
    no: ['The evidence does not match. {0} has: {1}.', 'La evidencia no coincide. {0} tiene: {1}.', 'Bằng chứng không khớp. {0} có: {1}.'], yes: ['Case solved! The victim ate at {0}.', '¡Caso resuelto! La víctima comió en {0}.', 'Phá án thành công! Nạn nhân đã ăn ở {0}.'],
    rep: ['Write your report', 'Escribe tu informe', 'Viết báo cáo'], fr: ['I think the victim ate at ___.\nMy evidence is that the ___ test turned ___, so the sample has ___.\nThe ___ test was negative, so the sample does not have ___.\nThis matches the menu because ___.', 'Creo que la víctima comió en ___.\nMi evidencia es que la prueba de ___ cambió a ___, así que la muestra tiene ___.\nLa prueba de ___ fue negativa, así que la muestra no tiene ___.\nEsto coincide con el menú porque ___.', 'Em nghĩ nạn nhân đã ăn ở ___.\nBằng chứng là phép thử ___ chuyển thành màu ___, nên mẫu có ___.\nPhép thử ___ âm tính, nên mẫu không có ___.\nĐiều này khớp với thực đơn vì ___.'],
    copy: ['Copy my report', 'Copiar mi informe', 'Sao chép báo cáo'], copied: ['Copied. Paste it into your Google Doc.', 'Copiado. Pégalo en tu Google Doc.', 'Đã sao chép. Dán vào Google Doc của em.'], cant: ['Could not copy. Select the text and press Ctrl+C.', 'No se pudo copiar. Selecciona el texto y presiona Ctrl+C.', 'Không sao chép được. Chọn chữ rồi bấm Ctrl+C.'], new: ['New case', 'Nuevo caso', 'Vụ án mới']
  };
  const S = { step: 1, g: {}, m: null, last: null, tries: 0 };
  const reset = () => { let k; do k = pick(Object.keys(PL)); while (k === S.last); S.last = S.ans = k; S.bench = newBench(PL[k].has); S.win = false; S.m = null; };
  reset(); Object.keys(PL).forEach(k => S.g[k] = new Set());
  let draft = store('report') || '';
  VIEWS.meal = {
    short: T.title, blurb: ['Predict, test the evidence, and find where the victim ate.', 'Predice, prueba la evidencia y descubre dónde comió la víctima.', 'Dự đoán, thử bằng chứng và tìm nơi nạn nhân đã ăn.'],
    pic: () => '<circle cx="118" cy="92" r="62" fill="#fff" stroke="#33465a" stroke-width="5"/><path d="M118 92L75 60A54 54 0 0 1 161 60Z" fill="#f3c14b" stroke="#7a4a10" stroke-width="4"/><circle cx="104" cy="62" r="7" fill="#b8401c"/><circle cx="132" cy="58" r="7" fill="#b8401c"/><circle cx="118" cy="76" r="6" fill="#b8401c"/><circle cx="190" cy="104" r="36" fill="rgba(190,224,245,.65)" stroke="#14202e" stroke-width="8"/><path d="M216 130l30 32" stroke="#14202e" stroke-width="13" stroke-linecap="round"/>',
    render() {
      const b = S.bench, d = benchDone(b), n = Object.keys(PL);
      const menu = k => `<b>${L(PL[k].n)}</b><br>${L(PL[k].food)}`;
      let h = `<h2>${L(T.title)}</h2><p class="lead">${L(T.story)}</p><div class="row">${readBtn(L(T.story))}${[T.s1, T.s2, T.s3].map((t, i) => B('step', i + 1, L(t), { on: S.step === i + 1, off: (i > 0 && !S.pred) || (i === 2 && !d) })).join('')}</div>`;
      if (S.step === 1) h += `<p class="prompt">${L(T.pr)}</p>` + n.map(k => `<div class="card"><p>${menu(k)}</p><div class="row">${NK.map(x => B('tog', k + ':' + x, L(NUT[x]), { on: S.g[k].has(x), off: S.pred })).join('')}</div>${S.pred ? `<p>${L(PL[k].why)}</p>` : ''}</div>`).join('') + msg(S.m) + `<div class="row">${S.pred ? B('step', 2, L(T.go2), { c: 'go' }) : B('chk', '', L(T.chk), { c: 'go' }) + (S.tries > 1 ? B('show', '', L(T.show)) : '')}</div>`;
      if (S.step === 2) h += `<div class="two"><div>${benchHTML(b)}${d ? `<div class="row">${B('step', 3, L(T.go3), { c: 'go' })}</div>` : ''}</div><div>${benchTable(b)}<h3>${L(BT.chart)}</h3>${resultsChart()}</div></div>`;
      if (S.step === 3) h += `<div class="two"><div><h3>${L(T.q)}</h3>${benchTable(b)}<div class="foods">${n.map(k => B('ans', k, `${L(PL[k].n)}<span>${L(PL[k].food)}</span>`, { off: S.win, c: S.win && k === S.ans ? 'right' : '' })).join('')}</div>${msg(S.m)}${S.win ? B('new', '', L(T.new), { c: 'go' }) : ''}</div><div><div class="card"><h3><label for="rep">${L(T.rep)}</label></h3><textarea id="rep" rows="9">${esc(draft || L(T.fr))}</textarea><p></p>${B('copy', '', L(T.copy))}<p id="cp" role="status"></p></div>${labQs('foodtests')}</div></div>`;
      return h;
    },
    ready() { if (S.step === 2) benchScene(S.bench).attach('benchC'); const r = $('rep'); if (r) r.addEventListener('input', () => { draft = r.value; store('report', draft); }); },
    act(a, v) {
      if (a === 'step') { S.step = +v; S.m = null; }
      if (a === 'tog') { const [k, x] = v.split(':'); S.g[k].has(x) ? S.g[k].delete(x) : S.g[k].add(x); S.m = null; }
      if (a === 'chk') { let r = 0; Object.keys(PL).forEach(k => NK.forEach(x => r += S.g[k].has(x) === PL[k].has.includes(x))); if (r === 16) { S.pred = true; S.m = ok(() => L(W.right)); } else { S.tries++; S.m = no(() => fill(T.miss, r + ' / 16')); } }
      if (a === 'show') { Object.keys(PL).forEach(k => S.g[k] = new Set(PL[k].has)); S.pred = true; S.m = null; }
      if (a === 'ans') { if (v === S.ans) { S.win = true; S.m = ok(() => fill(T.yes, L(PL[v].n)) + ' ' + L(PL[v].why)); finish('meal'); confetti(); } else S.m = no(() => fill(T.no, L(PL[v].n), contains(PL[v].has))); }
      if (a === 'new') { reset(); S.step = 2; }
      if (a === 'copy') { const t = $('rep').value; const say = x => $('cp') && ($('cp').textContent = L(x)); try { navigator.clipboard.writeText(t).then(() => say(T.copied), () => say(T.cant)); } catch (e) { say(T.cant); } return; }
      benchAct(S.bench, a, v); paint();
    }, _s: S
  };
}
