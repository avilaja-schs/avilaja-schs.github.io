/* KELP FOREST - Lab 1: food web puzzle (predict up / down / same). Lab 2: Reef Manager game. */
Object.assign(VOCAB, {
  cascade: [['Trophic cascade', 'Cascada trófica', 'Hiệu ứng dây chuyền dinh dưỡng'], ['A change at the top of a food web that ripples down. Fewer otters → more urchins → less kelp.', 'Un cambio arriba en la red alimentaria que afecta hacia abajo. Menos nutrias → más erizos → menos kelp.', 'Một thay đổi ở đỉnh lưới thức ăn lan xuống dưới. Ít rái cá → nhiều nhím biển → ít tảo bẹ.']],
  keystone: [['Keystone species', 'Especie clave', 'Loài then chốt'], ['A species that has a huge effect on its ecosystem for its numbers, like the sea otter.', 'Una especie con un efecto enorme en su ecosistema, como la nutria marina.', 'Loài có ảnh hưởng rất lớn đến hệ sinh thái, như rái cá biển.']],
  producer: [['Producer', 'Productor', 'Sinh vật sản xuất'], ['Makes its own food from sunlight. Kelp is a producer.', 'Hace su propio alimento con la luz del sol. El kelp es un productor.', 'Tự tạo thức ăn từ ánh sáng mặt trời. Tảo bẹ là sinh vật sản xuất.']],
  herbivore: [['Herbivore', 'Herbívoro', 'Động vật ăn thực vật'], ['Eats producers. Urchins eat kelp.', 'Come productores. Los erizos comen kelp.', 'Ăn sinh vật sản xuất. Nhím biển ăn tảo bẹ.']],
  barren: [['Urchin barren', 'Desierto de erizos', 'Bãi nhím biển trơ trụi'], ['A sea floor covered with urchins and almost no kelp.', 'Un fondo marino cubierto de erizos y casi sin kelp.', 'Đáy biển phủ đầy nhím biển và gần như không còn tảo bẹ.']],
  heatwave: [['Marine heatwave', 'Ola de calor marina', 'Đợt nóng trên biển'], ['A long time of unusually warm ocean water. Warm water has fewer nutrients for kelp.', 'Un tiempo largo de agua de mar muy caliente. El agua caliente tiene menos nutrientes para el kelp.', 'Một thời gian dài nước biển nóng bất thường. Nước ấm có ít chất dinh dưỡng cho tảo bẹ.']]
});
const SP = {
  kelp: { n: ['Kelp', 'Kelp', 'Tảo bẹ'], c: '#7a8b2a' }, urchin: { n: ['Purple urchins', 'Erizos morados', 'Nhím biển tím'], c: '#6a2c8a' }, otter: { n: ['Sea otters', 'Nutrias marinas', 'Rái cá biển'], c: '#7a5a3a' },
  star: { n: ['Sunflower sea stars', 'Estrellas girasol', 'Sao biển hướng dương'], c: '#e8743b' }, fish: { n: ['Rockfish', 'Peces roca', 'Cá đá'], c: '#c0392b' }, abalone: { n: ['Red abalone', 'Abulón rojo', 'Bào ngư đỏ'], c: '#b5523b' } };
// little drawings (not photos)
const DRAW = {
  kelp: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 C -10 10, 10 -10, 0 -40" stroke="#5c6b1a" stroke-width="4" fill="none"/>${[-28, -12, 6, 22].map((t, i) => `<ellipse cx="${i % 2 ? 9 : -9}" cy="${t}" rx="10" ry="4" transform="rotate(${i % 2 ? 30 : -30} ${i % 2 ? 9 : -9} ${t})" fill="#9aae3a"/>`).join('')}</g>`,
  urchin: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[...Array(14)].map((_, i) => `<path d="M0 0 L${Math.cos(i * .45) * 18} ${Math.sin(i * .45) * 18}" stroke="#6a2c8a" stroke-width="2.5"/>`).join('')}<circle r="9" fill="#6a2c8a"/></g>`,
  otter: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="26" ry="11" fill="#7a5a3a"/><circle cx="-24" cy="-6" r="10" fill="#c9b49a"/><circle cx="-27" cy="-8" r="1.8" fill="#111"/><path d="M26 0 q12 -2 16 6" stroke="#7a5a3a" stroke-width="6" fill="none"/></g>`,
  star: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[...Array(16)].map((_, i) => `<path d="M0 0 L${Math.cos(i * .39) * 22} ${Math.sin(i * .39) * 22}" stroke="#e8743b" stroke-width="6" stroke-linecap="round"/>`).join('')}<circle r="9" fill="#d65f2a"/></g>`,
  fish: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 Q0 -14 18 0 Q0 14 -22 0z" fill="#c0392b"/><path d="M18 0 L30 -9 L30 9z" fill="#c0392b"/><circle cx="-12" cy="-3" r="2.2" fill="#fff"/></g>`,
  abalone: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="20" ry="13" fill="#b5523b"/><path d="M-14 -4 q14 -10 28 0" stroke="#7e3626" stroke-width="2" fill="none"/>${[-10, -3, 4, 11].map(x => `<circle cx="${x}" cy="-8" r="1.8" fill="#4a2015"/>`).join('')}</g>`
};
{
  /* ---------- LAB 1: FOOD WEB PUZZLE ---------- */
  ORDER.push('web');
  const T = {
    short: ['Food web puzzle', 'Rompecabezas de la red', 'Câu đố lưới thức ăn'], blurb: ['Predict what happens when one species changes.', 'Predice qué pasa cuando cambia una especie.', 'Dự đoán điều gì xảy ra khi một loài thay đổi.'],
    lead: ['In a California kelp forest, sea otters and sunflower sea stars eat purple urchins. Urchins eat kelp. Kelp is a home and food for fish and abalone. Arrows point from the food to the eater.', 'En un bosque de kelp de California, las nutrias marinas y las estrellas girasol comen erizos morados. Los erizos comen kelp. El kelp es casa y comida para peces y abulones. Las flechas van de la comida al que come.', 'Trong rừng tảo bẹ California, rái cá biển và sao biển hướng dương ăn nhím biển tím. Nhím biển ăn tảo bẹ. Tảo bẹ là nhà và thức ăn cho cá và bào ngư. Mũi tên chỉ từ thức ăn đến loài ăn nó.'],
    up: ['goes up', 'sube', 'tăng'], down: ['goes down', 'baja', 'giảm'], same: ['stays the same', 'igual', 'không đổi'],
    check: ['Check my prediction', 'Revisar mi predicción', 'Kiểm tra dự đoán'], next: ['Next event', 'Siguiente evento', 'Sự kiện tiếp theo'], score: ['Correct predictions: {0}', 'Predicciones correctas: {0}', 'Dự đoán đúng: {0}'],
    ev: [
      { t: ['1800s: Fur hunters remove almost all the sea otters from California.', 'Años 1800: Los cazadores de pieles eliminan casi todas las nutrias de California.', 'Thế kỷ 19: Thợ săn lông thú giết gần hết rái cá biển ở California.'], a: { urchin: 'up', kelp: 'down', fish: 'down' }, w: ['No otters to eat urchins → urchins boom → they eat the kelp → fish lose their home. A trophic cascade!', 'Sin nutrias que coman erizos → los erizos aumentan → se comen el kelp → los peces pierden su casa. ¡Una cascada trófica!', 'Không có rái cá ăn nhím → nhím bùng nổ → chúng ăn tảo bẹ → cá mất nhà. Hiệu ứng dây chuyền!'] },
      { t: ['1900s: Sea otters are protected by law, and their numbers grow along the Central Coast.', 'Años 1900: Las nutrias quedan protegidas por la ley y aumentan en la Costa Central.', 'Thế kỷ 20: Rái cá biển được luật bảo vệ và số lượng tăng dọc Bờ biển Trung tâm.'], a: { urchin: 'down', kelp: 'up', fish: 'up' }, w: ['Otters eat urchins, so kelp grows back and fish return.', 'Las nutrias comen erizos, así que el kelp vuelve a crecer y regresan los peces.', 'Rái cá ăn nhím, nên tảo bẹ mọc lại và cá quay về.'] },
      { t: ['2013: Sea star wasting disease kills most sunflower sea stars.', '2013: La enfermedad del desgaste mata a la mayoría de las estrellas girasol.', '2013: Bệnh hao mòn sao biển giết phần lớn sao biển hướng dương.'], a: { urchin: 'up', kelp: 'down', abalone: 'down' }, w: ['Sunflower stars ate urchins. Without them, urchins increase, kelp drops, and abalone lose their food.', 'Las estrellas girasol comían erizos. Sin ellas, los erizos aumentan, el kelp baja y los abulones pierden su comida.', 'Sao biển hướng dương ăn nhím. Không có chúng, nhím tăng, tảo bẹ giảm, và bào ngư mất thức ăn.'] },
      { t: ['2014–2016: A marine heatwave warms the water. Warm water has few nutrients for kelp.', '2014–2016: Una ola de calor marina calienta el agua. El agua caliente tiene pocos nutrientes para el kelp.', '2014–2016: Đợt nóng trên biển làm nước ấm lên. Nước ấm có ít chất dinh dưỡng cho tảo bẹ.'], a: { kelp: 'down', urchin: 'up', abalone: 'down' }, w: ['Kelp grew poorly. In Northern California, purple urchins increased about 60 times and over 90% of the bull kelp was lost. Abalone starved, and the red abalone fishery closed in 2018.', 'El kelp creció mal. En el norte de California, los erizos morados aumentaron unas 60 veces y se perdió más del 90% del kelp toro. Los abulones pasaron hambre y la pesca de abulón rojo cerró en 2018.', 'Tảo bẹ mọc kém. Ở Bắc California, nhím biển tím tăng khoảng 60 lần và hơn 90% tảo bẹ bò bị mất. Bào ngư bị đói, và nghề đánh bắt bào ngư đỏ đóng cửa năm 2018.'] },
      { t: ['Today: Divers remove purple urchins from a small reef.', 'Hoy: Buzos quitan erizos morados de un arrecife pequeño.', 'Ngày nay: Thợ lặn dọn nhím biển tím khỏi một rạn nhỏ.'], a: { urchin: 'down', kelp: 'up', abalone: 'up' }, w: ['Fewer urchins let kelp grow back, which feeds abalone. It works on small areas but costs a lot of work.', 'Menos erizos dejan que el kelp vuelva a crecer, lo que alimenta a los abulones. Funciona en áreas pequeñas pero cuesta mucho trabajo.', 'Ít nhím giúp tảo bẹ mọc lại, nuôi bào ngư. Cách này hiệu quả ở vùng nhỏ nhưng tốn nhiều công sức.'] }]
  };
  const S = { i: 0, pick: {}, checked: false, right: 0, done: new Set() };
  function web(hi) { const P = { otter: [110, 50], star: [330, 50], urchin: [220, 140], kelp: [220, 235], fish: [90, 235], abalone: [350, 235] };
    const ar = (a, b) => { const [x1, y1] = P[a], [x2, y2] = P[b], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); return `<path d="M${x1 + dx / d * 30} ${y1 + dy / d * 30} L${x2 - dx / d * 34} ${y2 - dy / d * 34}" stroke="var(--ink)" stroke-width="2.5" marker-end="url(#kar)"/>`; };
    const mark = k => hi && hi[k] ? `<text x="${P[k][0] + 30}" y="${P[k][1] - 16}" font-size="28" font-weight="800" fill="${hi[k] === 'up' ? '#19733f' : hi[k] === 'down' ? '#c0392b' : '#555'}">${hi[k] === 'up' ? '▲' : hi[k] === 'down' ? '▼' : '='}</text>` : '';
    return `<svg viewBox="0 0 440 290" style="width:100%;max-width:560px;height:auto;display:block;margin:auto;background:#d7eef6;border-radius:12px" aria-hidden="true"><defs><marker id="kar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>
      ${ar('urchin', 'otter')}${ar('urchin', 'star')}${ar('kelp', 'urchin')}${ar('kelp', 'fish')}${ar('kelp', 'abalone')}
      ${Object.keys(P).map(k => DRAW[k](P[k][0], P[k][1], k === 'kelp' ? 1.1 : 1.2) + `<text x="${P[k][0]}" y="${P[k][1] + (k === 'kelp' ? 52 : 34)}" text-anchor="middle" font-size="14" font-weight="700" fill="#14202e">${esc(L(SP[k].n))}</text>` + mark(k)).join('')}</svg>`; }
  VIEWS.web = {
    short: T.short, blurb: T.blurb,
    pic: () => `<g transform="scale(.62) translate(8 -6)">${web().replace(/<\/?svg[^>]*>/g, '')}</g>`,
    render() {
      const e = T.ev[S.i], keys = Object.keys(e.a), allPicked = keys.every(k => S.pick[k]);
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="two"><div>${web(S.checked ? e.a : null)}</div>
      <div class="card"><p class="small">${S.i + 1} / ${T.ev.length}</p><h3>${L(e.t)}</h3>${readBtn(L(e.t))}
        ${keys.map(k => `<div class="vote"><b>${L(SP[k].n)}</b>${['up', 'down', 'same'].map(d => B('pick', k + ':' + d, d === 'up' ? '▲' : d === 'down' ? '▼' : '=', { on: S.checked ? undefined : S.pick[k] === d, off: S.checked, label: L(SP[k].n) + ' ' + L(T[d]), c: S.checked ? (e.a[k] === d ? 'right' : S.pick[k] === d ? 'wrong' : '') : '' })).join('')}</div>`).join('')}
        <div class="row">${S.checked ? B('next', '', L(T.next), { c: 'go' }) : B('check', '', L(T.check), { c: 'go', off: !allPicked })}</div>
        ${S.checked ? msg(info(L(e.w))) + readBtn(L(e.w)) : ''}<p><b>${fill(T.score, S.right)}</b></p></div></div>
      ${vocab(['cascade', 'keystone', 'producer', 'herbivore', 'barren'])}${labQs('web')}`;
    },
    act(a, v) {
      const e = T.ev[S.i];
      if (a === 'pick') { const [k, d] = v.split(':'); S.pick[k] = d; }
      if (a === 'check') { S.checked = true; Object.keys(e.a).forEach(k => { if (S.pick[k] === e.a[k]) S.right++; }); S.done.add(S.i); if (S.done.size === T.ev.length) finish('web'); }
      if (a === 'next') { S.i = (S.i + 1) % T.ev.length; S.pick = {}; S.checked = false; }
      paint();
    }
  };
  /* ---------- LAB 2: REEF MANAGER GAME ---------- */
  ORDER.push('manager');
  const G = {
    short: ['Reef Manager game', 'Juego: Guardián del arrecife', 'Trò chơi Quản lý rạn'], blurb: ['Keep the kelp alive for 20 years.', 'Mantén vivo el kelp por 20 años.', 'Giữ tảo bẹ sống trong 20 năm.'],
    lead: ['You manage a kelp forest on the California coast. Each year, pick ONE action. Actions cost coins. A healthy forest brings more coins (fishing and tourism). Goal: keep kelp at 40% or more for as many years as you can. Watch out for surprise events!', 'Tú cuidas un bosque de kelp en la costa de California. Cada año, elige UNA acción. Las acciones cuestan monedas. Un bosque sano da más monedas (pesca y turismo). Meta: mantener el kelp en 40% o más el mayor número de años. ¡Cuidado con los eventos sorpresa!', 'Em quản lý một rừng tảo bẹ ở bờ biển California. Mỗi năm, chọn MỘT hành động. Hành động tốn xu. Rừng khỏe mang lại nhiều xu hơn (đánh cá và du lịch). Mục tiêu: giữ tảo bẹ từ 40% trở lên càng nhiều năm càng tốt. Coi chừng sự kiện bất ngờ!'],
    acts: { divers: [['Send divers to remove urchins', 'Enviar buzos a quitar erizos', 'Cử thợ lặn dọn nhím biển'], 3], otters: [['Protect sea otters', 'Proteger a las nutrias', 'Bảo vệ rái cá biển'], 2], plant: [['Help kelp regrow (only works with few urchins)', 'Ayudar al kelp a crecer (solo sirve con pocos erizos)', 'Giúp tảo bẹ mọc lại (chỉ hiệu quả khi ít nhím)'], 2], none: [['Save money this year', 'Ahorrar este año', 'Tiết kiệm năm nay'], 0] },
    coins: ['Coins', 'Monedas', 'Xu'], year: ['Year {0} of 20', 'Año {0} de 20', 'Năm {0} / 20'], good: ['Good kelp years', 'Años buenos de kelp', 'Số năm tảo bẹ tốt'],
    evs: { normal: ['A normal year.', 'Un año normal.', 'Một năm bình thường.'], cool: ['Cold, nutrient-rich upwelling water! Kelp grows fast.', '¡Agua fría y rica en nutrientes sube del fondo! El kelp crece rápido.', 'Nước lạnh giàu dinh dưỡng trồi lên! Tảo bẹ mọc nhanh.'], heat: ['Marine heatwave! Warm water, few nutrients. Kelp shrinks and hungry urchins come out.', '¡Ola de calor marina! Agua caliente, pocos nutrientes. El kelp se encoge y salen los erizos hambrientos.', 'Đợt nóng trên biển! Nước ấm, ít dinh dưỡng. Tảo bẹ co lại và nhím đói bò ra.'], disease: ['Sea star wasting disease! Most sunflower stars die.', '¡Enfermedad del desgaste! Mueren casi todas las estrellas girasol.', 'Bệnh hao mòn sao biển! Phần lớn sao biển hướng dương chết.'] },
    over: ['20 years done! Good kelp years: {0} of 20.', '¡20 años terminados! Años buenos de kelp: {0} de 20.', 'Xong 20 năm! Số năm tảo bẹ tốt: {0} / 20.'], again: ['Play again', 'Jugar otra vez', 'Chơi lại'],
    noMoney: ['Not enough coins.', 'No hay suficientes monedas.', 'Không đủ xu.'],
    y: ['Percent', 'Porcentaje', 'Phần trăm'], x: ['Year', 'Año', 'Năm'],
    tip: ['Tip: urchins above about 30% start eating the kelp faster than it grows. Then the forest can flip into an urchin barren.', 'Consejo: cuando los erizos pasan de 30%, comen el kelp más rápido de lo que crece. Entonces el bosque puede volverse un desierto de erizos.', 'Mẹo: khi nhím biển vượt khoảng 30%, chúng ăn tảo bẹ nhanh hơn tảo mọc. Khi đó rừng có thể biến thành bãi nhím trơ trụi.'],
    real: ['Real world: In Northern California, where there are no sea otters, the kelp mostly turned into urchin barrens after 2014. In Monterey Bay, where sea otters live, more kelp survived. Divers, scientists and fishers are now removing urchins and testing ways to bring kelp back.', 'En la vida real: En el norte de California, donde no hay nutrias, el kelp se volvió casi todo desierto de erizos después de 2014. En la bahía de Monterey, donde viven nutrias, sobrevivió más kelp. Buzos, científicos y pescadores ahora quitan erizos y prueban formas de recuperar el kelp.', 'Thực tế: Ở Bắc California, nơi không có rái cá biển, tảo bẹ phần lớn biến thành bãi nhím sau năm 2014. Ở vịnh Monterey, nơi rái cá sinh sống, nhiều tảo bẹ sống sót hơn. Thợ lặn, nhà khoa học và ngư dân đang dọn nhím và thử cách đưa tảo bẹ trở lại.']
  };
  const M = {};
  function newGame() {
    const ev = Array(20).fill('normal'), d = 2 + Math.floor(Math.random() * 3), h = 5 + Math.floor(Math.random() * 6);
    ev[d] = 'disease'; ev[h] = 'heat'; ev[h + 1] = 'heat'; for (let i = 0; i < 20; i++) if (ev[i] === 'normal') { const r = Math.random(); if (r < .1) ev[i] = 'heat'; else if (r < .25) ev[i] = 'cool'; }
    Object.assign(M, { year: 0, coins: 6, s: { K: 70, U: 20, O: 15, S: 80, F: 70 }, hist: [], ev, last: null, good: 0, say: null });
    M.hist.push({ ...M.s });
  }
  // one year of the model (all values 0-100). Predators eat urchins; urchins over 30 eat kelp faster than it grows.
  function step(s, act, ev) {
    s = { ...s };
    if (act === 'divers') s.U *= .65; if (act === 'otters') s.O = Math.min(100, s.O + 10); if (act === 'plant' && s.U < 35) s.K += 10;
    if (ev === 'disease') s.S = 5; if (ev === 'heat') s.U *= 1.15;
    const pred = (.45 * s.O + .35 * s.S) / 100; s.U = Math.min(100, s.U * 1.35 * (1 - pred) + 2);
    const g = ev === 'heat' ? -20 : ev === 'cool' ? 30 : 20, graze = s.U > 30 ? (s.U - 30) * .9 : 0;
    s.K = Math.max(0, Math.min(100, s.K + (g > 0 ? g * (1 - s.K / 100) * (s.K < 5 ? .5 : 1) : g) - graze + (s.K < 3 ? 3 : 0)));
    s.O = Math.max(0, Math.min(100, s.O + (s.K > 30 ? 2 : -3))); s.S = Math.min(100, s.S + 2); s.F = Math.round(.6 * s.F + .4 * s.K);
    return s;
  }
  newGame();
  const meter = (k, v, col) => `<div class="mt"><b>${L(k)}</b> ${Math.round(v)}%<div class="bar"><i style="width:${Math.round(v)}%;background:${col}"></i></div></div>`;
  function scene(s) { let out = `<svg viewBox="0 0 680 260" style="width:100%;height:auto;display:block" role="img" aria-label="${esc(L(SP.kelp.n) + ' ' + Math.round(s.K) + '%, ' + L(SP.urchin.n) + ' ' + Math.round(s.U) + '%')}"><defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb3d9"/><stop offset="1" stop-color="#0d4a6b"/></linearGradient></defs><rect width="680" height="260" fill="url(#sea)"/><rect y="235" width="680" height="25" fill="#6b5a45"/>`;
    const nk = Math.round(s.K / 100 * 16); for (let i = 0; i < nk; i++) out += DRAW.kelp(30 + i * 40, 195, 1.6 + (i % 3) * .2);
    const nu = Math.round(s.U / 100 * 30); for (let i = 0; i < nu; i++) out += DRAW.urchin(20 + (i * 47) % 650, 238 - (i % 2) * 6, .7);
    if (s.O > 5) for (let i = 0; i < Math.max(1, Math.round(s.O / 25)); i++) out += DRAW.otter(90 + i * 120, 18, .9);
    if (s.S > 10) for (let i = 0; i < Math.max(1, Math.round(s.S / 30)); i++) out += DRAW.star(400 + i * 90, 232, .6);
    for (let i = 0; i < Math.round(s.F / 25); i++) out += DRAW.fish(150 + i * 110, 120 + (i % 2) * 30, .9);
    return out + '</svg>'; }
  VIEWS.manager = {
    short: G.short, blurb: G.blurb,
    pic: () => `<g transform="scale(.42)">${scene({ K: 70, U: 25, O: 40, S: 60, F: 70 }).replace(/<\/?svg[^>]*>/g, '')}</g>`,
    render() {
      const s = M.s, over = M.year >= 20, stars = M.good >= 18 ? 3 : M.good >= 12 ? 2 : M.good >= 6 ? 1 : 0;
      return `<h2>${L(G.short)}</h2><p class="lead">${L(G.lead)}</p>${readBtn(L(G.lead))}
      <div class="row"><span class="pill">${fill(G.year, Math.min(20, M.year + 1))}</span><span class="pill">🪙 ${L(G.coins)}: <b>${M.coins}</b></span><span class="pill">${L(G.good)}: <b>${M.good}</b></span></div>
      <div class="stage">${scene(s)}</div>
      <div class="meters">${meter(SP.kelp.n, s.K, '#7a8b2a')}${meter(SP.urchin.n, s.U, '#6a2c8a')}${meter(SP.otter.n, s.O, '#7a5a3a')}${meter(SP.star.n, s.S, '#e8743b')}${meter(SP.fish.n, s.F, '#c0392b')}</div>
      ${M.last ? msg(M.last === 'heat' || M.last === 'disease' ? no(L(G.evs[M.last])) : M.last === 'cool' ? ok(L(G.evs[M.last])) : info(L(G.evs[M.last]))) : ''}${msg(M.say)}
      ${over ? `<div class="card">${msg(stars >= 2 ? ok(fill(G.over, M.good)) : no(fill(G.over, M.good)))}<p class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>${B('again', '', L(G.again), { c: 'go' })}<p>${L(G.real)}</p>${readBtn(L(G.real))}</div>` :
        `<div class="choices">${Object.entries(G.acts).map(([k, [n, c]]) => B('act', k, `${L(n)} ${c ? `(🪙 ${c})` : '(+🪙)'}`, { off: c > M.coins })).join('')}</div>`}
      <p class="small">${L(G.tip)}</p>
      <div class="card">${lineChart({ x: M.hist.map((_, i) => i), xmin: 0, xmax: 20, ymin: 0, ymax: 100, yticks: [0, 40, 100], h: 240, xlab: L(G.x), ylab: L(G.y), band: { lo: 40, hi: 100, color: 'rgba(122,139,42,.12)' }, alt: L(G.y),
        series: [{ v: M.hist.map(h => h.K), color: '#7a8b2a', name: L(SP.kelp.n) }, { v: M.hist.map(h => h.U), color: '#6a2c8a', name: L(SP.urchin.n) }, { v: M.hist.map(h => h.O), color: '#7a5a3a', dash: true, name: L(SP.otter.n) }] })}</div>
      ${vocab(['cascade', 'keystone', 'barren', 'heatwave'])}${labQs('manager')}`;
    },
    act(a, v) {
      if (a === 'again') newGame();
      if (a === 'act' && M.year < 20) { const cost = G.acts[v][1]; if (cost > M.coins) { M.say = no(L(G.noMoney)); return paint(); }
        M.coins -= cost; const ev = M.ev[M.year]; M.s = step(M.s, v, ev); M.coins += M.s.F > 50 ? 2 : 1; if (v === 'none') M.coins += 1; M.last = ev; M.say = null;
        if (M.s.K >= 40) M.good++; M.year++; M.hist.push({ ...M.s }); if (M.year >= 20 && M.good >= 12) finish('manager'); }
      paint();
    }
  };
  window.KELP = { DRAW, SP, step };
}
