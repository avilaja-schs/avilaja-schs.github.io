/* HOMEOSTASIS - four labs. Every lab uses the same negative feedback loop:
   change -> sensor -> control center -> effector -> response -> back to normal. */
Object.assign(VOCAB, {
  homeo: [['Homeostasis', 'Homeostasis', 'Cân bằng nội môi'], ['Keeping conditions inside the body steady, like temperature, sugar and water.', 'Mantener estables las condiciones dentro del cuerpo, como la temperatura, el azúcar y el agua.', 'Giữ ổn định các điều kiện bên trong cơ thể, như nhiệt độ, đường và nước.']],
  negfb: [['Negative feedback', 'Retroalimentación negativa', 'Phản hồi âm'], ['The body senses a change and does the opposite to bring it back to normal.', 'El cuerpo detecta un cambio y hace lo contrario para volver a lo normal.', 'Cơ thể cảm nhận thay đổi và làm điều ngược lại để trở về bình thường.']],
  sensor: [['Sensor (receptor)', 'Sensor (receptor)', 'Bộ phận cảm nhận (thụ thể)'], ['Notices the change. Example: nerve endings in the skin.', 'Nota el cambio. Ejemplo: terminaciones nerviosas de la piel.', 'Nhận biết thay đổi. Ví dụ: đầu dây thần kinh ở da.']],
  control: [['Control center', 'Centro de control', 'Trung tâm điều khiển'], ['Decides what to do. For temperature it is the hypothalamus in the brain.', 'Decide qué hacer. Para la temperatura es el hipotálamo, en el cerebro.', 'Quyết định phải làm gì. Với nhiệt độ, đó là vùng dưới đồi trong não.']],
  effector: [['Effector', 'Efector', 'Bộ phận thực hiện'], ['The part that acts: sweat glands, muscles, blood vessels, the pancreas, the kidneys.', 'La parte que actúa: glándulas sudoríparas, músculos, vasos sanguíneos, páncreas, riñones.', 'Bộ phận hành động: tuyến mồ hôi, cơ, mạch máu, tuyến tụy, thận.']],
  insulin: [['Insulin', 'Insulina', 'Insulin'], ['A hormone from the pancreas that LOWERS blood sugar. It helps cells take in sugar.', 'Una hormona del páncreas que BAJA el azúcar en la sangre. Ayuda a las células a tomar azúcar.', 'Hoóc-môn từ tuyến tụy làm GIẢM đường huyết. Nó giúp tế bào hấp thụ đường.']],
  glucagon: [['Glucagon', 'Glucagón', 'Glucagon'], ['A hormone from the pancreas that RAISES blood sugar. It tells the liver to release stored sugar.', 'Una hormona del páncreas que SUBE el azúcar en la sangre. Le dice al hígado que suelte azúcar guardado.', 'Hoóc-môn từ tuyến tụy làm TĂNG đường huyết. Nó báo gan giải phóng đường dự trữ.']],
  diabetes: [['Diabetes', 'Diabetes', 'Bệnh tiểu đường'], ['A disease where blood sugar stays too high. In type 1, the pancreas makes no insulin.', 'Una enfermedad en la que el azúcar en la sangre se queda muy alta. En el tipo 1, el páncreas no hace insulina.', 'Bệnh khiến đường huyết luôn quá cao. Ở loại 1, tuyến tụy không tạo insulin.']],
  adh: [['ADH', 'ADH (hormona antidiurética)', 'ADH (hoóc-môn chống bài niệu)'], ['A hormone from the brain (pituitary) that tells the kidneys to keep water.', 'Una hormona del cerebro (hipófisis) que le dice a los riñones que guarden agua.', 'Hoóc-môn từ não (tuyến yên) báo thận giữ nước lại.']],
  kidney: [['Kidneys', 'Riñones', 'Thận'], ['Organs that clean the blood and control how much water leaves as urine.', 'Órganos que limpian la sangre y controlan cuánta agua sale como orina.', 'Cơ quan lọc máu và điều chỉnh lượng nước thải ra thành nước tiểu.']],
  osmoreg: [['Osmoregulation', 'Osmorregulación', 'Điều hòa thẩm thấu'], ['Controlling the balance of water and salt in the body.', 'Controlar el equilibrio de agua y sal en el cuerpo.', 'Điều chỉnh cân bằng nước và muối trong cơ thể.']]
});
const LOOP = [['Change', 'Cambio', 'Thay đổi'], ['Sensor', 'Sensor', 'Cảm nhận'], ['Control center', 'Centro de control', 'Trung tâm điều khiển'], ['Effector', 'Efector', 'Thực hiện'], ['Back to normal', 'Vuelve a lo normal', 'Trở về bình thường']];
const loopHTML = (on, labels) => `<div class="loop" aria-label="${esc(LOOP.map(L).join(', '))}">${LOOP.map((s, i) => `<span class="${i <= on ? 'on' : ''}">${L(s)}${labels && labels[i] ? `<br><small>${L(labels[i])}</small>` : ''}</span>`).join('<i aria-hidden="true">→</i>')}</div>`;
{
  /* ---------- LAB 1: BODY TEMPERATURE ---------- */
  ORDER.push('temp');
  const T = {
    short: ['Body temperature', 'Temperatura', 'Nhiệt độ cơ thể'], blurb: ['You are the brain. Keep the body near 37 °C.', 'Eres el cerebro. Mantén el cuerpo cerca de 37 °C.', 'Em là bộ não. Giữ cơ thể gần 37 °C.'],
    lead: ['A healthy body stays near 37 °C (98.6 °F). Your hypothalamus (in the brain) is the control center. Pick what the body should do in each situation, then send the signals.', 'Un cuerpo sano se mantiene cerca de 37 °C (98.6 °F). Tu hipotálamo (en el cerebro) es el centro de control. Elige qué debe hacer el cuerpo en cada situación y envía las señales.', 'Cơ thể khỏe mạnh giữ gần 37 °C (98,6 °F). Vùng dưới đồi (trong não) là trung tâm điều khiển. Chọn việc cơ thể nên làm trong mỗi tình huống, rồi gửi tín hiệu.'],
    sc: [
      { t: ['Running laps in PE on a hot September day', 'Corriendo vueltas en educación física un día caluroso de septiembre', 'Chạy vòng trong giờ thể dục vào một ngày tháng Chín nóng'], d: +1.3, ok: [0, 1] },
      { t: ['Swimming at Santa Cruz in winter (the ocean is about 13 °C / 55 °F)', 'Nadando en Santa Cruz en invierno (el mar está a unos 13 °C / 55 °F)', 'Bơi ở Santa Cruz vào mùa đông (nước biển khoảng 13 °C / 55 °F)'], d: -1.2, ok: [2, 3, 4] },
      { t: ['Waiting for the bus on a cold, foggy January morning', 'Esperando el autobús una mañana fría y con neblina de enero', 'Chờ xe buýt vào một buổi sáng tháng Giêng lạnh và nhiều sương mù'], d: -.8, ok: [2, 3, 4] },
      { t: ['Playing soccer at lunch in a thick hoodie', 'Jugando fútbol en el almuerzo con una sudadera gruesa', 'Đá bóng giờ ăn trưa trong áo hoodie dày'], d: +1.0, ok: [0, 1] }],
    resp: [['Sweat', 'Sudar', 'Đổ mồ hôi'], ['Widen blood vessels in the skin (skin turns red)', 'Ensanchar los vasos sanguíneos de la piel (la piel se pone roja)', 'Giãn mạch máu ở da (da đỏ lên)'], ['Shiver', 'Temblar (tiritar)', 'Run lẩy bẩy'], ['Narrow blood vessels in the skin (skin turns pale)', 'Estrechar los vasos sanguíneos de la piel (la piel se pone pálida)', 'Co mạch máu ở da (da tái đi)'], ['Goosebumps (hairs stand up)', 'Piel de gallina (se paran los vellos)', 'Nổi da gà (lông dựng lên)']],
    send: ['Send the signals', 'Enviar las señales', 'Gửi tín hiệu'], next: ['Next situation', 'Siguiente situación', 'Tình huống tiếp theo'],
    hot: ['Too hot!', '¡Demasiado calor!', 'Quá nóng!'], cold: ['Too cold!', '¡Demasiado frío!', 'Quá lạnh!'], good: ['Back to normal. Homeostasis!', 'De vuelta a lo normal. ¡Homeostasis!', 'Trở về bình thường. Cân bằng nội môi!'],
    pickSome: ['Pick one or more responses.', 'Elige una o más respuestas.', 'Chọn một hoặc nhiều phản ứng.'],
    why: { 0: ['Sweat evaporates and cools the skin.', 'El sudor se evapora y enfría la piel.', 'Mồ hôi bay hơi làm mát da.'], 1: ['More blood near the skin lets heat leave the body.', 'Más sangre cerca de la piel deja salir el calor.', 'Nhiều máu gần da giúp nhiệt thoát ra.'], 2: ['Shivering muscles make heat.', 'Los músculos al temblar producen calor.', 'Cơ run tạo ra nhiệt.'], 3: ['Less blood near the skin keeps heat inside.', 'Menos sangre cerca de la piel guarda el calor.', 'Ít máu gần da giữ nhiệt bên trong.'], 4: ['Raised hairs trap a little warm air. (It helps furry animals more than people.)', 'Los vellos parados atrapan un poco de aire tibio. (Ayuda más a los animales con pelo que a las personas.)', 'Lông dựng lên giữ một ít không khí ấm. (Giúp động vật có lông nhiều hơn con người.)'] },
    labels: [null, ['Nerves in skin and brain', 'Nervios de la piel y el cerebro', 'Dây thần kinh ở da và não'], ['Hypothalamus', 'Hipotálamo', 'Vùng dưới đồi'], ['Sweat glands, muscles, blood vessels', 'Glándulas sudoríparas, músculos, vasos', 'Tuyến mồ hôi, cơ, mạch máu'], null],
    score: ['Situations solved: {0} of 4', 'Situaciones resueltas: {0} de 4', 'Tình huống đã giải: {0} / 4']
  };
  const S = { i: 0, pick: new Set(), sent: false, temp: 37, solved: new Set() };
  const startTemp = () => +(37 + T.sc[S.i].d).toFixed(1);
  S.temp = startTemp();
  const F = c => (c * 9 / 5 + 32).toFixed(1);
  function thermo(t) { const y = v => 230 - (v - 34) / 6 * 200;
    return `<svg viewBox="0 0 150 270" style="width:140px;height:auto" role="img" aria-label="${t} °C"><rect x="54" y="20" width="30" height="214" rx="15" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><rect x="56" y="${y(37.5)}" width="26" height="${y(36.5) - y(37.5)}" fill="rgba(0,158,115,.3)"/><rect x="62" y="${Math.min(y(t), 226)}" width="14" height="${236 - Math.min(y(t), 226)}" rx="7" fill="${t > 37.5 ? '#d55e00' : t < 36.5 ? '#0b5c9e' : '#19733f'}" style="transition:all .8s"/><circle cx="69" cy="242" r="20" fill="${t > 37.5 ? '#d55e00' : t < 36.5 ? '#0b5c9e' : '#19733f'}"/>${[35, 36, 37, 38, 39].map(v => `<path d="M86 ${y(v)}h10" stroke="var(--ink)" stroke-width="2"/><text x="100" y="${y(v) + 5}" font-size="14" fill="var(--ink)">${v}°</text>`).join('')}</svg>`; }
  VIEWS.temp = {
    short: T.short, blurb: T.blurb,
    pic: () => `<g transform="translate(40 10) scale(.6)">${thermo(38.4).replace(/<\/?svg[^>]*>/g, '')}</g><circle cx="190" cy="80" r="34" fill="#f3c9a0"/><path d="M170 120 q20 30 40 0" fill="#f3c9a0"/>${[0, 1, 2].map(i => `<path d="M${172 + i * 16} 60 q-4 8 0 12" stroke="#56b4e9" stroke-width="4" fill="none"/>`).join('')}`,
    render() {
      const sc = T.sc[S.i], hot = sc.d > 0, inBand = S.temp >= 36.5 && S.temp <= 37.5;
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="two"><div class="card"><p class="small">${S.i + 1} / 4</p><h3>${L(sc.t)}</h3>${readBtn(L(sc.t))}
        <p class="big">${S.temp.toFixed(1)} °C · ${F(S.temp)} °F — ${inBand ? L(T.good) : S.temp > 37.5 ? L(T.hot) : L(T.cold)}</p>
        <p>${L(T.pickSome)}</p><div class="choices">${T.resp.map((r, i) => B('resp', i, L(r), { on: S.sent ? undefined : S.pick.has(i), off: S.sent, c: S.sent ? (sc.ok.includes(i) ? 'right' : S.pick.has(i) ? 'wrong' : '') : '' })).join('')}</div>
        <div class="row">${S.sent ? B('next', '', L(T.next), { c: 'go' }) : B('send', '', L(T.send), { c: 'go', off: !S.pick.size })}</div>
        ${S.sent ? `<ul>${[...S.pick].map(i => `<li>${sc.ok.includes(i) ? '✓' : '✗'} ${L(T.resp[i])}: ${L(T.why[i])}</li>`).join('')}</ul>` : ''}
        <p><b>${fill(T.score, S.solved.size)}</b></p></div>
      <div class="card" style="text-align:center">${thermo(S.temp)}<p class="small">36.5–37.5 °C = 97.7–99.5 °F</p></div></div>
      <div class="card"><h3>${L(VOCAB.negfb[0])}</h3>${loopHTML(S.sent ? (inBand ? 4 : 3) : 2, T.labels)}<p>${L(VOCAB.negfb[1])}</p></div>
      ${vocab(['homeo', 'negfb', 'sensor', 'control', 'effector'])}${labQs('temp')}`;
    },
    act(a, v) {
      const sc = T.sc[S.i];
      if (a === 'resp') { const i = +v; S.pick.has(i) ? S.pick.delete(i) : S.pick.add(i); }
      if (a === 'send') {
        S.sent = true; let t = startTemp();
        // each right response moves the temperature back toward 37; a wrong one pushes it the wrong way
        S.pick.forEach(i => { const right = sc.ok.includes(i); t += (sc.d > 0 ? -1 : 1) * (right ? Math.abs(sc.d) / sc.ok.length * 1.05 : -.3); });
        S.temp = +t.toFixed(1); if (S.temp >= 36.5 && S.temp <= 37.5 && sc.ok.every(i => S.pick.has(i))) S.solved.add(S.i);
        if (S.solved.size >= 3) finish('temp');
      }
      if (a === 'next') { S.i = (S.i + 1) % 4; S.pick = new Set(); S.sent = false; S.temp = startTemp(); }
      paint();
    }
  };
  /* ---------- LAB 2: BLOOD SUGAR ---------- */
  ORDER.push('sugar');
  const G = {
    short: ['Blood sugar', 'Azúcar en la sangre', 'Đường huyết'], blurb: ['You are the pancreas. Keep sugar in the green zone.', 'Eres el páncreas. Mantén el azúcar en la zona verde.', 'Em là tuyến tụy. Giữ đường trong vùng xanh.'],
    lead: ['Your cells need sugar (glucose) for energy, but too much or too little is dangerous. The pancreas watches blood sugar all day. Insulin lowers it. Glucagon raises it. Keep it between 70 and 140 mg/dL.', 'Tus células necesitan azúcar (glucosa) para tener energía, pero mucha o muy poca es peligrosa. El páncreas vigila el azúcar todo el día. La insulina la baja. El glucagón la sube. Mantenla entre 70 y 140 mg/dL.', 'Tế bào cần đường (glucose) để có năng lượng, nhưng quá nhiều hay quá ít đều nguy hiểm. Tuyến tụy theo dõi đường huyết cả ngày. Insulin làm giảm. Glucagon làm tăng. Hãy giữ trong khoảng 70 đến 140 mg/dL.'],
    ev: [[7, ['7:00 Wake up', '7:00 Despertar', '7:00 Thức dậy'], 0], [7.5, ['7:30 Cereal and juice', '7:30 Cereal y jugo', '7:30 Ngũ cốc và nước trái cây'], 75], [10, ['10:00 Bag of chips', '10:00 Bolsa de papitas', '10:00 Một gói khoai tây chiên'], 30], [12.5, ['12:30 Skipped lunch', '12:30 No almorzó', '12:30 Bỏ bữa trưa'], -40], [15.5, ['3:30 Soccer practice', '3:30 Práctica de fútbol', '3:30 Tập bóng đá'], -45], [18, ['6:00 Rice and chicken dinner', '6:00 Cena de arroz con pollo', '6:00 Bữa tối cơm gà'], 70], [20, ['8:00 Can of soda', '8:00 Lata de refresco', '8:00 Một lon nước ngọt'], 55], [23, ['11:00 Sleeping', '11:00 Durmiendo', '11:00 Đang ngủ'], -20]],
    ins: ['Release insulin (lower)', 'Soltar insulina (bajar)', 'Tiết insulin (giảm)'], shot: ['Take an insulin shot (lower)', 'Ponerse insulina (bajar)', 'Tiêm insulin (giảm)'], glu: ['Release glucagon (raise)', 'Soltar glucagón (subir)', 'Tiết glucagon (tăng)'], wait: ['Do nothing', 'No hacer nada', 'Không làm gì'],
    auto: ['Let a healthy body do it', 'Dejar que lo haga un cuerpo sano', 'Để cơ thể khỏe mạnh tự làm'], t1: ['Type 1 diabetes', 'Diabetes tipo 1', 'Tiểu đường loại 1'], restart: ['Start the day again', 'Empezar el día otra vez', 'Bắt đầu lại ngày'],
    t1txt: ['In type 1 diabetes the pancreas makes no insulin. People check their blood sugar and take insulin with a shot or a pump. The pancreas can still make glucagon.', 'En la diabetes tipo 1 el páncreas no produce insulina. Las personas revisan su azúcar y se ponen insulina con una inyección o una bomba. El páncreas todavía puede hacer glucagón.', 'Ở bệnh tiểu đường loại 1, tuyến tụy không tạo insulin. Người bệnh đo đường huyết và dùng insulin bằng mũi tiêm hoặc bơm. Tuyến tụy vẫn có thể tạo glucagon.'],
    now: ['Now: {0}', 'Ahora: {0}', 'Bây giờ: {0}'], sugar: ['Blood sugar: {0} mg/dL', 'Azúcar: {0} mg/dL', 'Đường huyết: {0} mg/dL'],
    high: ['Too high!', '¡Muy alta!', 'Quá cao!'], low: ['Too low!', '¡Muy baja!', 'Quá thấp!'], fine: ['In the green zone.', 'En la zona verde.', 'Trong vùng xanh.'],
    end: ['Day over! Green-zone score: {0} of 8.', '¡Terminó el día! Puntos en zona verde: {0} de 8.', 'Hết ngày! Điểm vùng xanh: {0} / 8.'],
    choose: ['What does the pancreas do?', '¿Qué hace el páncreas?', 'Tuyến tụy làm gì?'],
    y: ['Blood sugar (mg/dL)', 'Azúcar (mg/dL)', 'Đường huyết (mg/dL)'], x: ['Time of day (hour)', 'Hora del día', 'Giờ trong ngày'], band: ['healthy', 'sano', 'khỏe mạnh']
  };
  const P = { i: 0, g: 85, hist: [85], score: 0, t1: false, done: false, phase: 'act' };
  // event already happened: sugar after the event, before the pancreas acts
  function eventApply() { P.g = Math.max(40, P.g + G.ev[P.i][2]); }
  function act(kind) {
    if (kind === 'ins') P.g -= 45; if (kind === 'glu') P.g += 35;
    if (kind === 'auto') { while (P.g > 140) P.g -= 45; while (P.g < 70) P.g += 35; }
    P.g = Math.max(40, Math.min(260, P.g)); P.hist.push(P.g); if (P.g >= 70 && P.g <= 140) P.score++;
    P.i++; if (P.i >= G.ev.length) { P.done = true; if (P.score >= 6) finish('sugar'); } else eventApply();
  }
  const resetDay = () => { Object.assign(P, { i: 0, g: 85, hist: [], score: 0, done: false }); eventApply(); };
  resetDay();
  VIEWS.sugar = {
    short: G.short, blurb: G.blurb,
    pic: () => `<rect x="20" y="50" width="240" height="60" fill="rgba(0,158,115,.2)"/><path d="M20 100 L60 90 L90 40 L130 80 L170 120 L210 70 L260 85" stroke="#0b5c9e" stroke-width="5" fill="none"/><ellipse cx="200" cy="140" rx="50" ry="16" fill="#f3b48c"/><text x="200" y="146" text-anchor="middle" font-size="14" font-weight="800" fill="#5a2a00">pancreas</text>`,
    render() {
      const e = G.ev[Math.min(P.i, 7)], st = P.g > 140 ? G.high : P.g < 70 ? G.low : G.fine;
      const xs = G.ev.slice(0, P.hist.length).map(x => x[0]);
      return `<h2>${L(G.short)}</h2><p class="lead">${L(G.lead)}</p>${readBtn(L(G.lead))}
      <div class="row">${B('t1', '', L(G.t1), { on: P.t1 })}${B('restart', '', L(G.restart))}</div>${P.t1 ? `<div class="frame">${L(G.t1txt)}</div>` : ''}
      <div class="two"><div class="card">${lineChart({ x: xs.length ? xs : [7], series: [{ v: P.hist.length ? P.hist : [null], color: KC.blue, dots: true }], xmin: 7, xmax: 23, ymin: 40, ymax: 260, yticks: [40, 70, 100, 140, 200, 260], band: { lo: 70, hi: 140, label: L(G.band) }, xlab: L(G.x), ylab: L(G.y), xticks: [7, 10, 13, 16, 19, 22].map(h => ({ at: h, label: (h > 12 ? h - 12 : h) + (h >= 12 ? 'pm' : 'am') })), alt: L(G.y) })}</div>
      <div class="card">${P.done ? msg(P.score >= 6 ? ok(fill(G.end, P.score)) : no(fill(G.end, P.score))) + B('restart', '', L(G.restart), { c: 'go' }) :
        `<p class="big">${fill(G.now, L(e[1]))}</p><p class="big">${fill(G.sugar, P.g)}</p>${msg(P.g > 140 ? no(L(st)) : P.g < 70 ? no(L(st)) : ok(L(st)))}<p><b>${L(G.choose)}</b></p>
        <div class="choices">${B('do', 'ins', L(P.t1 ? G.shot : G.ins))}${B('do', 'glu', L(G.glu))}${B('do', 'wait', L(G.wait))}${P.t1 ? '' : B('do', 'auto', L(G.auto))}</div>`}
        ${loopHTML(P.done ? 4 : 2, [null, ['Pancreas cells sense sugar', 'Células del páncreas detectan el azúcar', 'Tế bào tụy cảm nhận đường'], ['Pancreas', 'Páncreas', 'Tuyến tụy'], ['Liver and body cells', 'Hígado y células del cuerpo', 'Gan và tế bào cơ thể'], null])}</div></div>
      ${vocab(['insulin', 'glucagon', 'diabetes', 'negfb'])}${labQs('sugar')}`;
    },
    act(a, v) { if (a === 'do') act(v); if (a === 't1') { P.t1 = !P.t1; resetDay(); } if (a === 'restart') resetDay(); paint(); }
  };
  /* ---------- LAB 3: WATER BALANCE ---------- */
  ORDER.push('water');
  const H = {
    short: ['Water balance', 'Equilibrio del agua', 'Cân bằng nước'], blurb: ['Kidneys, ADH and the color of urine.', 'Riñones, ADH y el color de la orina.', 'Thận, ADH và màu nước tiểu.'],
    lead: ['Your body loses water when you sweat, breathe and pee. When you are low on water, your brain releases ADH. ADH tells the kidneys to keep water, so you make less, darker urine, and you feel thirsty.', 'Tu cuerpo pierde agua al sudar, respirar y orinar. Cuando te falta agua, tu cerebro suelta ADH. La ADH le dice a los riñones que guarden agua, así que haces menos orina y más oscura, y sientes sed.', 'Cơ thể mất nước khi đổ mồ hôi, thở và đi tiểu. Khi thiếu nước, não tiết ADH. ADH báo thận giữ nước, nên em đi tiểu ít hơn, nước tiểu sẫm màu hơn, và em thấy khát.'],
    drink: ['Water you drink today', 'Agua que tomas hoy', 'Lượng nước em uống hôm nay'], sweat: ['How much you sweat', 'Cuánto sudas', 'Em đổ mồ hôi bao nhiêu'], sw: [['A little (cool day, sitting)', 'Poco (día fresco, sentado)', 'Ít (ngày mát, ngồi yên)'], ['Medium (walking, warm day)', 'Medio (caminando, día tibio)', 'Vừa (đi bộ, ngày ấm)'], ['A lot (hot day, sports)', 'Mucho (día caluroso, deportes)', 'Nhiều (ngày nóng, chơi thể thao)']],
    adh: ['ADH level', 'Nivel de ADH', 'Mức ADH'], lv: [['Low', 'Bajo', 'Thấp'], ['Medium', 'Medio', 'Vừa'], ['High', 'Alto', 'Cao']],
    urine: ['Urine', 'Orina', 'Nước tiểu'], ur: [['A lot, very pale', 'Mucha, muy clara', 'Nhiều, rất nhạt'], ['Normal amount, pale yellow', 'Cantidad normal, amarillo claro', 'Lượng bình thường, vàng nhạt'], ['A little, dark yellow', 'Poca, amarillo oscuro', 'Ít, vàng sẫm']],
    thirst: ['Thirsty?', '¿Sed?', 'Khát không?'], yes: ['Yes', 'Sí', 'Có'], no: ['No', 'No', 'Không'],
    state: [['You have extra water. The kidneys let it go.', 'Tienes agua de más. Los riñones la dejan salir.', 'Em có dư nước. Thận cho nó thải ra.'], ['Balanced. Water in = water out.', 'Equilibrado. Agua que entra = agua que sale.', 'Cân bằng. Nước vào = nước ra.'], ['Low on water. The kidneys keep water and you feel thirsty. Drink water!', 'Te falta agua. Los riñones guardan agua y sientes sed. ¡Toma agua!', 'Thiếu nước. Thận giữ nước và em thấy khát. Hãy uống nước!']],
    L: ['liters', 'litros', 'lít'],
    q: { p: ['After a long soccer game on a hot day, what happens to ADH and urine?', 'Después de un partido largo de fútbol en un día caluroso, ¿qué pasa con la ADH y la orina?', 'Sau trận bóng dài vào ngày nóng, ADH và nước tiểu thay đổi thế nào?'], o: [['ADH goes up; less, darker urine', 'La ADH sube; menos orina y más oscura', 'ADH tăng; nước tiểu ít và sẫm hơn'], ['ADH goes down; more, paler urine', 'La ADH baja; más orina y más clara', 'ADH giảm; nước tiểu nhiều và nhạt hơn'], ['Nothing changes', 'No cambia nada', 'Không có gì thay đổi']], w: ['Sweating lost water, so the body keeps water: more ADH, less urine.', 'Al sudar se perdió agua, así que el cuerpo la guarda: más ADH, menos orina.', 'Đổ mồ hôi làm mất nước nên cơ thể giữ nước: nhiều ADH hơn, ít nước tiểu hơn.'] }
  };
  const Wt = { drink: 2, sweat: 1, q: { pick: null }, moved: new Set() };
  function balance() { const need = [1.6, 2.2, 3.2][Wt.sweat]; const d = Wt.drink - need; return d > .5 ? 0 : d < -.5 ? 2 : 1; }
  const URC = ['#fbf8d8', '#f4e27a', '#d9a520'];
  VIEWS.water = {
    short: H.short, blurb: H.blurb,
    pic: () => `<path d="M90 40 q-40 50 0 100 q20 10 30 -10 q-20 -40 0 -80 q-10 -20 -30 -10z" fill="#b5523b"/><path d="M190 40 q40 50 0 100 q-20 10 -30 -10 q20 -40 0 -80 q10 -20 30 -10z" fill="#b5523b"/>${URC.map((c, i) => `<rect x="${110 + i * 22}" y="120" width="18" height="34" rx="4" fill="${c}" stroke="#8a7a40"/>`).join('')}`,
    render() {
      const b = balance(), lvl = b;
      return `<h2>${L(H.short)}</h2><p class="lead">${L(H.lead)}</p>${readBtn(L(H.lead))}
      <div class="two"><div class="card"><label for="dr"><b>${L(H.drink)}: <span id="drv">${Wt.drink.toFixed(1)}</span> ${L(H.L)}</b></label><input id="dr" type="range" min="0.5" max="4" step="0.5" value="${Wt.drink}">
        <p><b>${L(H.sweat)}</b></p><div class="choices">${H.sw.map((s, i) => B('sweat', i, L(s), { on: Wt.sweat === i })).join('')}</div></div>
      <div class="card"><p class="big">${L(H.adh)}: ${L(H.lv[lvl])}</p><p class="big">${L(H.urine)}: ${L(H.ur[lvl])}</p>
        <svg viewBox="0 0 220 120" style="width:220px;height:auto" aria-hidden="true"><path d="M60 20 h100 l-12 92 h-76z" fill="${URC[lvl]}" stroke="var(--ink)" stroke-width="3" style="transition:fill .6s"/><path d="M60 20 h100" stroke="var(--ink)" stroke-width="3"/></svg>
        <p class="big">${L(H.thirst)} ${lvl === 2 ? L(H.yes) : L(H.no)}</p>${msg(lvl === 2 ? no(L(H.state[2])) : ok(L(H.state[lvl])))}</div></div>
      ${loopHTML(lvl === 1 ? 4 : 3, [null, ['Brain senses blood water', 'El cerebro detecta el agua de la sangre', 'Não cảm nhận nước trong máu'], ['Hypothalamus and pituitary (ADH)', 'Hipotálamo e hipófisis (ADH)', 'Vùng dưới đồi và tuyến yên (ADH)'], ['Kidneys', 'Riñones', 'Thận'], null])}
      ${miniQ('w', H.q, Wt.q)}${vocab(['adh', 'kidney', 'homeo'])}${labQs('water')}`;
    },
    ready() { $('dr').addEventListener('input', e => { Wt.drink = +e.target.value; Wt.moved.add(Wt.drink); paint(); $('dr').focus(); }); },
    act(a, v) { if (a === 'sweat') Wt.sweat = +v; if (a === 'mini') { Wt.q.pick = +v.split(':')[1]; if (Wt.q.pick === 0) finish('water'); } paint(); }
  };
  /* ---------- LAB 4: FISH IN SALT WATER vs FRESH WATER ---------- */
  ORDER.push('fish');
  const K = {
    short: ['Salt or fresh water?', '¿Agua salada o dulce?', 'Nước mặn hay nước ngọt?'], blurb: ['Help a salmon go from the ocean to the river.', 'Ayuda a un salmón a ir del mar al río.', 'Giúp cá hồi đi từ biển vào sông.'],
    lead: ['Chinook salmon grow up in the Pacific Ocean, then swim up the Sacramento River to lay eggs. Their blood is less salty than the ocean but saltier than the river. So water moves out of the fish in the ocean and into the fish in the river (osmosis). Sort each card to the right place.', 'El salmón Chinook crece en el océano Pacífico y luego sube por el río Sacramento para poner huevos. Su sangre es menos salada que el mar pero más salada que el río. Por eso el agua sale del pez en el mar y entra al pez en el río (ósmosis). Pon cada tarjeta en su lugar.', 'Cá hồi Chinook lớn lên ở Thái Bình Dương rồi bơi ngược sông Sacramento để đẻ trứng. Máu của chúng ít mặn hơn nước biển nhưng mặn hơn nước sông. Vì vậy nước đi ra khỏi cá khi ở biển và đi vào cá khi ở sông (thẩm thấu). Hãy xếp mỗi thẻ vào đúng chỗ.'],
    ocean: ['In the ocean (salt water)', 'En el mar (agua salada)', 'Ở biển (nước mặn)'], river: ['In the river (fresh water)', 'En el río (agua dulce)', 'Ở sông (nước ngọt)'],
    cards: [[['Water leaves its body', 'El agua sale de su cuerpo', 'Nước rời khỏi cơ thể nó'], 0], [['Water comes into its body', 'El agua entra a su cuerpo', 'Nước đi vào cơ thể nó'], 1], [['Drinks a lot of water', 'Toma mucha agua', 'Uống nhiều nước'], 0], [['Almost never drinks', 'Casi nunca toma agua', 'Hầu như không uống'], 1], [['Makes a little, salty urine', 'Hace poca orina salada', 'Đi tiểu ít, nước tiểu mặn'], 0], [['Makes lots of watery urine', 'Hace mucha orina aguada', 'Đi tiểu nhiều, nước tiểu loãng'], 1], [['Gills pump extra salt OUT', 'Las branquias sacan la sal extra', 'Mang bơm muối thừa RA'], 0], [['Gills take salt IN', 'Las branquias toman sal', 'Mang hấp thu muối VÀO'], 1]],
    tap: ['Choose where each card goes.', 'Elige dónde va cada tarjeta.', 'Chọn nơi mỗi thẻ thuộc về.'],
    right: ['Correct!', '¡Correcto!', 'Đúng rồi!'], wrong: ['Not yet. Think about which way water moves.', 'Todavía no. Piensa hacia dónde se mueve el agua.', 'Chưa đúng. Hãy nghĩ xem nước di chuyển theo hướng nào.'],
    done: ['All sorted! Salmon change how their gills and kidneys work when they move between salt and fresh water.', '¡Todo ordenado! Los salmones cambian cómo trabajan sus branquias y riñones al pasar entre agua salada y dulce.', 'Đã xếp xong! Cá hồi thay đổi cách mang và thận hoạt động khi di chuyển giữa nước mặn và nước ngọt.'],
    again: ['Shuffle again', 'Mezclar otra vez', 'Xáo trộn lại']
  };
  const Fs = { order: shuffle(K.cards.map((_, i) => i)), got: {}, say: null };
  const fish = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-60 0 Q-20 -30 40 -6 L62 -20 L58 0 L62 20 L40 6 Q-20 30 -60 0z" fill="#9aa9b8" stroke="#40566b" stroke-width="3"/><path d="M-60 0 Q-20 -30 40 -6 L40 6 Q-20 30 -60 0z" fill="#d8a0a0" opacity=".45"/><circle cx="-42" cy="-4" r="4" fill="#111"/><path d="M-30 -10 q6 10 0 20" stroke="#40566b" stroke-width="2.5" fill="none"/></g>`;
  const arrows = (out) => [-1, 1].map(s => `<path d="M${s * (out ? 70 : 120)} ${s * 10} H${s * (out ? 120 : 70)}" stroke="#0b5c9e" stroke-width="5" marker-end="url(#ah)"/>`).join('');
  VIEWS.fish = {
    short: K.short, blurb: K.blurb,
    pic: () => `<rect width="140" height="176" fill="#1f5f8b"/><rect x="140" width="140" height="176" fill="#8ec9e8"/>${fish(70, 88, .8)}${fish(210, 88, .8)}`,
    render() {
      const all = Object.keys(Fs.got).length === K.cards.length;
      const scene = (o) => `<svg viewBox="-150 -60 300 120" style="width:100%;height:auto;background:${o ? '#1f5f8b' : '#8ec9e8'};border-radius:12px" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd23f"/></marker></defs>${fish(0, 0, 1)}${arrows(o)}</svg>`;
      return `<h2>${L(K.short)}</h2><p class="lead">${L(K.lead)}</p>${readBtn(L(K.lead))}
      <div class="two"><div><p><b>${L(K.tap)}</b></p><div class="cards">${Fs.order.map(i => { const [t, ans] = K.cards[i], g = Fs.got[i]; return `<div class="sort ${g != null ? 'ok' : ''}"><p>${L(t)}</p>${g != null ? `✓ ${L(ans ? K.river : K.ocean)}` : `<div class="row">${B('put', i + ':0', '🌊 ' + L(K.ocean).split('(')[0])}${B('put', i + ':1', '🏞️ ' + L(K.river).split('(')[0])}</div>`}</div>`; }).join('')}</div>${msg(all ? ok(L(K.done)) : Fs.say)}${all ? B('again', '', L(K.again)) : ''}</div>
      <div><div class="card"><h3>${L(K.ocean)}</h3>${scene(true)}<ul>${K.cards.map((c, i) => Fs.got[i] != null && c[1] === 0 ? `<li>${L(c[0])}</li>` : '').join('')}</ul></div>
        <div class="card"><h3>${L(K.river)}</h3>${scene(false)}<ul>${K.cards.map((c, i) => Fs.got[i] != null && c[1] === 1 ? `<li>${L(c[0])}</li>` : '').join('')}</ul></div></div></div>
      ${vocab(['osmoreg', 'homeo'])}${labQs('fish')}`;
    },
    act(a, v) {
      if (a === 'put') { const [i, w] = v.split(':').map(Number); if (K.cards[i][1] === w) { Fs.got[i] = w; Fs.say = ok(L(K.right)); } else Fs.say = no(L(K.wrong)); if (Object.keys(Fs.got).length === K.cards.length) finish('fish'); }
      if (a === 'again') { Fs.order = shuffle(K.cards.map((_, i) => i)); Fs.got = {}; Fs.say = null; }
      paint();
    }
  };
}
