/* OCEAN ACIDIFICATION - three labs.
   The beaker model solves real carbonate chemistry (25 °C): seawater has a buffer (carbonate, bicarbonate, borate);
   distilled water has none. Each "puff" adds the same amount of CO2 (25 micromol per kg) to a beaker. */
Object.assign(VOCAB, {
  ph: [['pH', 'pH', 'pH'], ['A scale from 0 to 14. 7 is neutral. Lower = more acidic. Higher = more basic. Each step is 10 times different.', 'Una escala de 0 a 14. 7 es neutro. Más bajo = más ácido. Más alto = más básico. Cada paso es 10 veces diferente.', 'Thang đo từ 0 đến 14. 7 là trung tính. Thấp hơn = axit hơn. Cao hơn = bazơ hơn. Mỗi bậc khác nhau 10 lần.']],
  acidif: [['Ocean acidification', 'Acidificación del océano', 'Axit hóa đại dương'], ['The ocean\'s pH going down because it absorbs CO₂ from the air.', 'La bajada del pH del océano porque absorbe CO₂ del aire.', 'pH của đại dương giảm vì nó hấp thụ CO₂ từ không khí.']],
  buffer: [['Buffer', 'Amortiguador (buffer)', 'Dung dịch đệm'], ['Chemicals that soak up acid so the pH changes only a little. Seawater has a natural buffer.', 'Sustancias que absorben ácido para que el pH cambie poco. El agua de mar tiene un amortiguador natural.', 'Các chất hấp thụ axit để pH chỉ thay đổi ít. Nước biển có hệ đệm tự nhiên.']],
  carbonic: [['Carbonic acid', 'Ácido carbónico', 'Axit cacbonic'], ['CO₂ + water → carbonic acid (H₂CO₃). It releases hydrogen ions (H⁺).', 'CO₂ + agua → ácido carbónico (H₂CO₃). Suelta iones de hidrógeno (H⁺).', 'CO₂ + nước → axit cacbonic (H₂CO₃). Nó giải phóng ion hiđrô (H⁺).']],
  carbonate: [['Carbonate ion', 'Ion carbonato', 'Ion cacbonat'], ['CO₃²⁻. Animals join it with calcium to build shells (calcium carbonate). Acid takes it away.', 'CO₃²⁻. Los animales lo unen con calcio para hacer conchas (carbonato de calcio). El ácido se lo lleva.', 'CO₃²⁻. Động vật kết hợp nó với canxi để tạo vỏ (canxi cacbonat). Axit lấy mất nó.']],
  indicator2: [['Bromothymol blue', 'Azul de bromotimol', 'Bromothymol xanh'], ['An indicator: blue above pH 7.6, green from 6.0 to 7.6, yellow below 6.0.', 'Un indicador: azul arriba de pH 7.6, verde de 6.0 a 7.6, amarillo abajo de 6.0.', 'Chất chỉ thị: xanh dương khi pH trên 7,6, xanh lá từ 6,0 đến 7,6, vàng khi dưới 6,0.']]
});
/* carbonate chemistry: pH from total alkalinity (TA) and dissolved inorganic carbon (DIC), in mol/kg, at 25 °C */
function carb(TA, DIC, sea) {
  const K1 = sea ? 10 ** -5.86 : 10 ** -6.35, K2 = sea ? 10 ** -8.92 : 10 ** -10.33, Kw = sea ? 10 ** -13.22 : 1e-14, KB = 10 ** -8.6, BT = sea ? 416e-6 : 0;
  let lo = 2, hi = 12;
  for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2, H = 10 ** -p, D = H * H + K1 * H + K1 * K2, ta = DIC * (K1 * H + 2 * K1 * K2) / D + BT * KB / (KB + H) + Kw / H - H; if (ta > TA) hi = p; else lo = p; }
  const p = (lo + hi) / 2, H = 10 ** -p; return { pH: p, CO3: DIC * K1 * K2 / (H * H + K1 * H + K1 * K2) };
}
const TA0 = 2300e-6, DIC0 = 1947e-6, PUFF = 25e-6; // seawater starts at pH 8.1
const seaPH = n => carb(TA0, DIC0 + n * PUFF, true).pH, waterPH = n => carb(0, 1e-9 + n * PUFF, false).pH;
const btb = p => p > 7.6 ? '#2f6fd6' : p >= 6 ? '#3f9f4f' : '#e2c227';
const btbName = p => p > 7.6 ? ['blue', 'azul', 'xanh dương'] : p >= 6 ? ['green', 'verde', 'xanh lá'] : ['yellow', 'amarillo', 'vàng'];
const CO2 = [[1960, 316.91], [1970, 325.68], [1980, 338.76], [1990, 354.45], [2000, 369.71], [2010, 390.10], [2020, 414.21], [2023, 421.08]];
{
  /* ---------- LAB 1: THE CHEMISTRY ---------- */
  ORDER.push('chem');
  const T = {
    short: ['What is it?', '¿Qué es?', 'Đó là gì?'], blurb: ['CO₂ + seawater → acid. Step by step.', 'CO₂ + agua de mar → ácido. Paso a paso.', 'CO₂ + nước biển → axit. Từng bước.'],
    lead: ['Burning fossil fuels puts extra CO₂ in the air. About 30% of it (almost one third) dissolves into the ocean. Follow the 4 steps.', 'Quemar combustibles fósiles pone CO₂ extra en el aire. Cerca del 30% (casi un tercio) se disuelve en el océano. Sigue los 4 pasos.', 'Đốt nhiên liệu hóa thạch thải thêm CO₂ vào không khí. Khoảng 30% lượng đó (gần một phần ba) hòa tan vào đại dương. Hãy theo 4 bước.'],
    st: [['1. CO₂ from the air dissolves in seawater.', '1. El CO₂ del aire se disuelve en el agua de mar.', '1. CO₂ từ không khí hòa tan vào nước biển.'], ['2. CO₂ + water (H₂O) make carbonic acid (H₂CO₃).', '2. CO₂ + agua (H₂O) forman ácido carbónico (H₂CO₃).', '2. CO₂ + nước (H₂O) tạo thành axit cacbonic (H₂CO₃).'], ['3. Carbonic acid lets go of a hydrogen ion (H⁺). More H⁺ = lower pH = more acidic.', '3. El ácido carbónico suelta un ion de hidrógeno (H⁺). Más H⁺ = pH más bajo = más ácido.', '3. Axit cacbonic nhả ra một ion hiđrô (H⁺). Nhiều H⁺ = pH thấp hơn = axit hơn.'], ['4. H⁺ grabs carbonate ions (CO₃²⁻) and turns them into bicarbonate (HCO₃⁻). Now there is less carbonate for animals to build shells.', '4. El H⁺ atrapa iones carbonato (CO₃²⁻) y los convierte en bicarbonato (HCO₃⁻). Ahora hay menos carbonato para que los animales hagan conchas.', '4. H⁺ bắt ion cacbonat (CO₃²⁻) và biến chúng thành bicacbonat (HCO₃⁻). Giờ còn ít cacbonat hơn để động vật làm vỏ.']],
    nxt: ['Next step', 'Siguiente paso', 'Bước tiếp theo'], back: ['Start over', 'Empezar de nuevo', 'Làm lại'],
    dataT: ['Real data: CO₂ in the air (Mauna Loa, Hawaii)', 'Datos reales: CO₂ en el aire (Mauna Loa, Hawái)', 'Dữ liệu thật: CO₂ trong không khí (Mauna Loa, Hawaii)'], y: ['CO₂ (parts per million)', 'CO₂ (partes por millón)', 'CO₂ (phần triệu)'], x: ['Year', 'Año', 'Năm'],
    fact: ['Since the 1700s, the ocean\'s surface pH has dropped from about 8.2 to about 8.1. That sounds small, but pH is a ×10 scale: the ocean is now about 30% more acidic. Seawater is still basic (above 7); it is becoming LESS basic.', 'Desde los años 1700, el pH de la superficie del océano bajó de unos 8.2 a unos 8.1. Parece poco, pero el pH es una escala de ×10: el océano ahora es cerca de 30% más ácido. El agua de mar sigue siendo básica (más de 7); se está volviendo MENOS básica.', 'Từ thế kỷ 18, pH bề mặt đại dương đã giảm từ khoảng 8,2 xuống khoảng 8,1. Nghe thì nhỏ, nhưng pH là thang ×10: đại dương nay axit hơn khoảng 30%. Nước biển vẫn có tính bazơ (trên 7); nó đang trở nên ÍT bazơ hơn.'],
    q: { p: ['When CO₂ dissolves in seawater, what happens to the pH?', 'Cuando el CO₂ se disuelve en el agua de mar, ¿qué pasa con el pH?', 'Khi CO₂ hòa tan vào nước biển, pH thay đổi thế nào?'], o: [['It goes down (more acidic)', 'Baja (más ácido)', 'Giảm (axit hơn)'], ['It goes up (more basic)', 'Sube (más básico)', 'Tăng (bazơ hơn)'], ['It stays exactly the same', 'Se queda exactamente igual', 'Giữ nguyên hoàn toàn']], w: ['CO₂ makes carbonic acid, which adds H⁺ and lowers pH.', 'El CO₂ forma ácido carbónico, que añade H⁺ y baja el pH.', 'CO₂ tạo axit cacbonic, thêm H⁺ và làm giảm pH.'] }
  };
  const S = { step: 0, q: { pick: null } };
  const mol = (x, y, lab, col, r = 22) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${col}" stroke="rgba(0,0,0,.3)" stroke-width="2"/><text y="5" text-anchor="middle" font-size="${r > 20 ? 14 : 12}" font-weight="800" fill="#fff">${lab}</text></g>`;
  function scene(k) {
    let s = `<svg viewBox="0 0 640 260" style="width:100%;height:auto;display:block" aria-hidden="true"><rect width="640" height="90" fill="#dff1fb"/><rect y="90" width="640" height="170" fill="#1f78b4"/><path d="M0 90 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="#1f78b4"/>`;
    s += [70, 200, 330, 470, 590].map((x, i) => mol(x, 40 + (i % 2) * 10, 'CO₂', '#555')).join('');
    if (k >= 0) s += mol(120, 140, 'CO₂', '#555') + `<path d="M120 70 V112" stroke="#555" stroke-width="3" stroke-dasharray="5 4"/>`;
    if (k >= 1) s += `<text x="160" y="146" font-size="22" fill="#fff">+</text>` + mol(200, 140, 'H₂O', '#56b4e9') + `<text x="240" y="148" font-size="24" fill="#fff">→</text>` + mol(300, 140, 'H₂CO₃', '#d55e00', 30);
    if (k >= 2) s += `<text x="340" y="148" font-size="24" fill="#fff">→</text>` + mol(390, 120, 'H⁺', '#c0392b', 16) + mol(410, 170, 'HCO₃⁻', '#e69f00', 26);
    if (k >= 3) s += mol(520, 140, 'CO₃²⁻', '#009e73', 26) + `<path d="M404 118 Q470 90 500 126" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="5 4"/><text x="470" y="230" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${esc(L(['less carbonate for shells', 'menos carbonato para conchas', 'ít cacbonat hơn để làm vỏ']))}</text>`;
    return s + '</svg>';
  }
  VIEWS.chem = {
    short: T.short, blurb: T.blurb,
    pic: () => `<g transform="scale(.44) translate(0 70)">${scene(3).replace(/<\/?svg[^>]*>/g, '')}</g>`,
    render() {
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="stage">${scene(S.step)}</div>
      <div class="card">${T.st.slice(0, S.step + 1).map((s, i) => `<p ${i === S.step ? 'class="big"' : ''}>${L(s)}</p>`).join('')}${readBtn(L(T.st[S.step]))}
        <div class="row">${S.step < 3 ? B('next', '', L(T.nxt), { c: 'go' }) : B('back', '', L(T.back))}</div></div>
      <div class="two"><div class="card"><h3>${L(T.dataT)}</h3>${lineChart({ x: CO2.map(c => c[0]), series: [{ v: CO2.map(c => c[1]), color: KC.orange, dots: true }], ymin: 300, ymax: 440, xlab: L(T.x), ylab: L(T.y), h: 260, xticks: [1960, 1980, 2000, 2020].map(v => ({ at: v, label: v })), alt: L(T.dataT) })}
        <p class="small">${CO2.map(c => c[0] + ': ' + c[1]).join(' · ')}</p></div>
      <div class="card"><p>${L(T.fact)}</p>${readBtn(L(T.fact))}</div></div>
      ${miniQ('c', T.q, S.q)}${vocab(['acidif', 'ph', 'carbonic', 'carbonate'])}${labQs('chem')}`;
    },
    act(a, v) { if (a === 'next') S.step++; if (a === 'back') S.step = 0; if (a === 'mini') { S.q.pick = +v.split(':')[1]; if (S.q.pick === 0 && S.step === 3) finish('chem'); } if (S.step === 3 && S.q.pick === 0) finish('chem'); paint(); }
  };
  /* ---------- LAB 2: BUFFER BEAKERS ---------- */
  ORDER.push('beakers');
  const U = {
    short: ['Buffer beakers', 'Vasos con y sin buffer', 'Cốc có và không có đệm'], blurb: ['Add CO₂ to seawater and to water with no buffer.', 'Agrega CO₂ al agua de mar y al agua sin buffer.', 'Thêm CO₂ vào nước biển và nước không có đệm.'],
    lead: ['Both beakers have a few drops of bromothymol blue and a pH meter. Add the same puff of CO₂ to each one (like blowing through a straw). Record the pH in the table. Which one changes more?', 'Los dos vasos tienen unas gotas de azul de bromotimol y un medidor de pH. Agrega el mismo soplo de CO₂ a cada uno (como soplar con un popote). Anota el pH en la tabla. ¿Cuál cambia más?', 'Cả hai cốc có vài giọt bromothymol xanh và một máy đo pH. Thêm cùng một lượng CO₂ vào mỗi cốc (giống như thổi qua ống hút). Ghi pH vào bảng. Cốc nào thay đổi nhiều hơn?'],
    sea: ['Seawater (has a buffer)', 'Agua de mar (tiene buffer)', 'Nước biển (có đệm)'], water: ['Distilled water (no buffer)', 'Agua destilada (sin buffer)', 'Nước cất (không có đệm)'],
    add: ['Add 1 puff of CO₂ to both', 'Agregar 1 soplo de CO₂ a los dos', 'Thêm 1 lần CO₂ vào cả hai'], add5: ['Add 5 puffs', 'Agregar 5 soplos', 'Thêm 5 lần'], reset: ['Fresh beakers', 'Vasos nuevos', 'Cốc mới'],
    puffs: ['Puffs of CO₂', 'Soplos de CO₂', 'Số lần CO₂'], color: ['Color', 'Color', 'Màu'], y: ['pH', 'pH', 'pH'],
    after1: ['After 1 puff: seawater dropped {0} pH units; water dropped {1}. The water changed about {2} times more.', 'Después de 1 soplo: el agua de mar bajó {0} unidades de pH; el agua bajó {1}. El agua cambió unas {2} veces más.', 'Sau 1 lần: nước biển giảm {0} đơn vị pH; nước cất giảm {1}. Nước cất thay đổi nhiều hơn khoảng {2} lần.'],
    why: ['Why? Seawater has carbonate, bicarbonate and borate. They grab the extra H⁺, so the pH changes slowly. But every bit of buffer used up means less carbonate left for shells.', '¿Por qué? El agua de mar tiene carbonato, bicarbonato y borato. Atrapan el H⁺ extra, así que el pH cambia despacio. Pero cada parte del buffer que se usa deja menos carbonato para las conchas.', 'Vì sao? Nước biển có cacbonat, bicacbonat và borat. Chúng bắt H⁺ dư nên pH thay đổi chậm. Nhưng mỗi phần đệm bị dùng hết là bớt cacbonat cho việc làm vỏ.'],
    note: ['Model note: perfectly pure distilled water starts at pH 7.0. Real distilled water left open to air takes in a little CO₂ and is often about pH 5.6.', 'Nota del modelo: el agua destilada totalmente pura empieza en pH 7.0. El agua destilada real que queda al aire toma un poco de CO₂ y suele tener pH de unos 5.6.', 'Lưu ý mô hình: nước cất tinh khiết tuyệt đối bắt đầu ở pH 7,0. Nước cất thật để ngoài không khí hấp thụ một chút CO₂ và thường có pH khoảng 5,6.'],
    tryIt: ['Try it in class (with your teacher): put bromothymol blue in two cups, one with seawater (or salt water with a pinch of baking soda) and one with distilled water. Blow gently through a straw into each for the same time. Never suck on the straw.', 'Pruébalo en clase (con tu maestro): pon azul de bromotimol en dos vasos, uno con agua de mar (o agua salada con una pizca de bicarbonato) y otro con agua destilada. Sopla suave con un popote en cada uno el mismo tiempo. Nunca succiones.', 'Thử trên lớp (cùng thầy cô): cho bromothymol xanh vào hai cốc, một cốc nước biển (hoặc nước muối với chút muối nở) và một cốc nước cất. Thổi nhẹ qua ống hút vào mỗi cốc cùng một khoảng thời gian. Không bao giờ hút vào.'],
    q: { p: ['Which beaker\'s pH dropped faster, and why?', '¿El pH de qué vaso bajó más rápido y por qué?', 'pH của cốc nào giảm nhanh hơn, và vì sao?'], o: [['Distilled water, because it has no buffer', 'El agua destilada, porque no tiene buffer', 'Nước cất, vì nó không có đệm'], ['Seawater, because it is salty', 'El agua de mar, porque es salada', 'Nước biển, vì nó mặn'], ['Both dropped the same', 'Los dos bajaron igual', 'Cả hai giảm như nhau']], w: ['Without a buffer, nothing soaks up the H⁺, so the pH falls fast.', 'Sin buffer, nada absorbe el H⁺, así que el pH baja rápido.', 'Không có đệm, không gì hấp thụ H⁺ nên pH giảm nhanh.'] }
  };
  const Bk = { n: 0, q: { pick: null } }, MAX = 30;
  function beaker(p, lab) { return `<div class="beaker"><svg viewBox="0 0 200 230" style="width:200px;max-width:100%;height:auto" role="img" aria-label="${esc(lab + ': pH ' + p.toFixed(2))}"><path d="M40 30 V200 q0 16 16 16 H144 q16 0 16 -16 V30" fill="none" stroke="var(--glass)" stroke-width="5"/><path d="M45 70 V198 q0 12 12 12 H143 q12 0 12 -12 V70z" fill="${btb(p)}" opacity=".85" style="transition:fill .8s"/>${Bk.n ? [60, 100, 135].map((x, i) => `<circle class="bub" cx="${x}" cy="190" r="4" fill="#fff" opacity=".8" style="animation-delay:${i * .3}s"/>`).join('') : ''}<rect x="120" y="8" width="12" height="150" rx="6" fill="#666"/><circle cx="126" cy="160" r="9" fill="#999"/></svg><p><b>${lab}</b></p><span class="meter">pH ${p.toFixed(2)}</span><p>${L(U.color)}: ${L(btbName(p))}</p></div>`; }
  VIEWS.beakers = {
    short: U.short, blurb: U.blurb,
    pic: () => `<path d="M40 30 V150 q0 10 10 10 H110 q10 0 10 -10 V30" fill="none" stroke="#7f95a8" stroke-width="5"/><path d="M44 60 V148 q0 8 8 8 H108 q8 0 8 -8 V60z" fill="#2f6fd6"/><path d="M160 30 V150 q0 10 10 10 H230 q10 0 10 -10 V30" fill="none" stroke="#7f95a8" stroke-width="5"/><path d="M164 60 V148 q0 8 8 8 H228 q8 0 8 -8 V60z" fill="#e2c227"/>`,
    render() {
      const ns = Array.from({ length: Bk.n + 1 }, (_, i) => i), sp = ns.map(seaPH), wp = ns.map(waterPH), d1s = seaPH(0) - seaPH(1), d1w = waterPH(0) - waterPH(1);
      return `<h2>${L(U.short)}</h2><p class="lead">${L(U.lead)}</p>${readBtn(L(U.lead))}
      <div class="beakers">${beaker(sp[Bk.n], L(U.sea))}${beaker(wp[Bk.n], L(U.water))}</div>
      <div class="row" style="justify-content:center">${B('add', 1, L(U.add), { c: 'go', off: Bk.n >= MAX })}${B('add', 5, L(U.add5), { off: Bk.n >= MAX })}${B('reset', '', L(U.reset))}<span class="pill">${L(U.puffs)}: ${Bk.n}</span></div>
      ${Bk.n >= 1 ? msg(info(fill(U.after1, d1s.toFixed(2), d1w.toFixed(2), Math.round(d1w / d1s)))) : ''}
      <div class="two"><div class="card">${lineChart({ x: ns.length > 1 ? ns : [0, 1], series: [{ v: sp, color: KC.blue, dots: true, name: L(U.sea) }, { v: wp, color: KC.orange, dots: true, name: L(U.water) }], xmin: 0, xmax: Math.max(10, Bk.n), ymin: 4, ymax: 8.5, yticks: [4, 5, 6, 7, 8], xlab: L(U.puffs), ylab: L(U.y), band: { lo: 7, hi: 7.02, color: 'rgba(0,0,0,.25)' }, alt: L(U.y) })}</div>
        <div class="card"><div class="scroll" style="max-height:330px;overflow:auto"><table><tr><th>${L(U.puffs)}</th><th>${L(U.sea)}</th><th>${L(U.water)}</th></tr>${ns.map(i => `<tr><td>${i}</td><td>${sp[i].toFixed(2)}</td><td>${wp[i].toFixed(2)}</td></tr>`).join('')}</table></div></div></div>
      ${Bk.n >= 1 ? `<div class="frame">${L(U.why)}</div>${readBtn(L(U.why))}${miniQ('b', U.q, Bk.q)}` : ''}
      <div class="card"><p>${L(U.tryIt)}</p>${readBtn(L(U.tryIt))}<p class="small">${L(U.note)}</p></div>
      ${vocab(['buffer', 'ph', 'indicator2'])}${labQs('beakers')}`;
    },
    act(a, v) { if (a === 'add') Bk.n = Math.min(MAX, Bk.n + +v); if (a === 'reset') { Bk.n = 0; Bk.q = { pick: null }; } if (a === 'mini') { Bk.q.pick = +v.split(':')[1]; if (Bk.q.pick === 0) finish('beakers'); } paint(); }
  };
  /* ---------- LAB 3: SHELL BUILDERS ---------- */
  ORDER.push('shells');
  const V = {
    short: ['Shell builders', 'Constructores de conchas', 'Sinh vật làm vỏ'], blurb: ['What happens to shells as pH drops?', '¿Qué pasa con las conchas cuando baja el pH?', 'Vỏ thay đổi thế nào khi pH giảm?'],
    lead: ['Oysters, mussels, sea urchins, corals and tiny sea snails called pteropods build shells from calcium and carbonate. Move the slider to change the ocean\'s pH.', 'Las ostras, los mejillones, los erizos, los corales y unos caracolitos marinos llamados pterópodos hacen conchas con calcio y carbonato. Mueve el control para cambiar el pH del océano.', 'Hàu, vẹm, nhím biển, san hô và loài ốc biển tí hon gọi là ốc bướm (pteropod) làm vỏ từ canxi và cacbonat. Kéo thanh trượt để thay đổi pH đại dương.'],
    marks: [[8.2, ['About 1750 (before factories)', 'Cerca de 1750 (antes de las fábricas)', 'Khoảng năm 1750 (trước khi có nhà máy)']], [8.1, ['Today', 'Hoy', 'Hiện nay']], [7.8, ['About 2100, if CO₂ keeps rising fast', 'Cerca de 2100, si el CO₂ sigue subiendo rápido', 'Khoảng năm 2100, nếu CO₂ tiếp tục tăng nhanh']]],
    co3: ['Carbonate ions for shells', 'Iones carbonato para conchas', 'Ion cacbonat để làm vỏ'], vs: ['{0}% of the 1750 amount', '{0}% de la cantidad de 1750', '{0}% so với năm 1750'],
    ptero: ['Pteropod (sea butterfly), about the size of a lentil', 'Pterópodo (mariposa de mar), del tamaño de una lenteja', 'Ốc bướm biển, cỡ bằng hạt đậu lăng'],
    state: [['Smooth, strong shell', 'Concha lisa y fuerte', 'Vỏ trơn và chắc'], ['Shell gets rough and thin', 'La concha se pone áspera y delgada', 'Vỏ bị sần và mỏng đi'], ['Shell has holes; building it costs much more energy', 'La concha tiene huecos; hacerla cuesta mucha más energía', 'Vỏ bị thủng; làm vỏ tốn nhiều năng lượng hơn nhiều']],
    stories: ['Real stories from the Pacific coast', 'Historias reales de la costa del Pacífico', 'Câu chuyện thật từ bờ Thái Bình Dương'],
    s1: ['Oregon, 2007–2008: at the Whiskey Creek oyster hatchery, billions of baby oysters died. Scientists found that the cold, deep water rising to the coast was too acidic (high in CO₂) for the larvae to build their first shells. The hatchery now checks the water and adds buffer.', 'Oregón, 2007–2008: en el criadero de ostras Whiskey Creek murieron miles de millones de ostras bebé. Los científicos encontraron que el agua fría y profunda que sube a la costa era demasiado ácida (con mucho CO₂) para que las larvas hicieran sus primeras conchas. Ahora el criadero revisa el agua y le agrega buffer.', 'Oregon, 2007–2008: tại trại nuôi hàu Whiskey Creek, hàng tỉ con hàu non đã chết. Các nhà khoa học thấy nước sâu và lạnh trồi lên bờ quá axit (nhiều CO₂) khiến ấu trùng không làm được vỏ đầu tiên. Nay trại kiểm tra nước và thêm chất đệm.'],
    s2: ['U.S. West Coast, 2011: scientists found pteropods with damaged, dissolving shells in the waters off California, Oregon and Washington. Pteropods are food for salmon, herring and whales.', 'Costa oeste de EE. UU., 2011: científicos encontraron pterópodos con conchas dañadas y disolviéndose en las aguas de California, Oregón y Washington. Los pterópodos son alimento de salmones, arenques y ballenas.', 'Bờ Tây Hoa Kỳ, 2011: các nhà khoa học phát hiện ốc bướm có vỏ bị hư và đang tan ở vùng biển California, Oregon và Washington. Ốc bướm là thức ăn của cá hồi, cá trích và cá voi.'],
    q: { p: ['Why is a lower ocean pH bad for animals with shells?', '¿Por qué un pH más bajo es malo para los animales con concha?', 'Vì sao pH đại dương thấp hơn có hại cho động vật có vỏ?'], o: [['There is less carbonate to build shells, and shells can dissolve', 'Hay menos carbonato para hacer conchas y las conchas se pueden disolver', 'Có ít cacbonat hơn để làm vỏ, và vỏ có thể bị tan'], ['The water gets too cold', 'El agua se pone muy fría', 'Nước trở nên quá lạnh'], ['There is too much calcium', 'Hay demasiado calcio', 'Có quá nhiều canxi']], w: ['Acid uses up carbonate ions, so building shells is harder.', 'El ácido gasta los iones carbonato, así que hacer conchas es más difícil.', 'Axit dùng hết ion cacbonat nên việc làm vỏ khó hơn.'] }
  };
  const Sh = { ph: 8.1, q: { pick: null } };
  const dicFor = p => { let a = 1500e-6, b = 2400e-6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (carb(TA0, m, true).pH > p) a = m; else b = m; } return a; };
  const co3At = p => carb(TA0, dicFor(p), true).CO3;
  function ptero(p) { const dmg = Math.max(0, Math.min(1, (8.2 - p) / .5)); let s = `<svg viewBox="0 0 220 170" style="width:240px;max-width:100%;height:auto" aria-hidden="true"><path d="M110 30 C150 30 175 70 160 110 C150 140 120 150 105 140 C80 125 70 90 85 60 C92 45 100 32 110 30z" fill="${dmg > .6 ? '#d9d2c3' : '#eee8d8'}" stroke="#a39a83" stroke-width="3"/><path d="M110 40 C135 50 150 80 140 110" stroke="#b8ae95" stroke-width="2" fill="none"/>`;
    s += `<path d="M85 70 C40 40 20 70 40 95 C55 110 75 95 88 85z" fill="#f3c6a8" opacity=".85"/><path d="M150 70 C195 40 215 70 195 95 C180 110 160 95 147 85z" fill="#f3c6a8" opacity=".85"/>`;
    for (let i = 0; i < Math.round(dmg * 14); i++) s += `<circle cx="${95 + (i * 37) % 60}" cy="${50 + (i * 23) % 85}" r="${2 + (i % 3) * 1.5 * dmg}" fill="#8f8570" opacity="${.4 + dmg * .5}"/>`;
    return s + '</svg>'; }
  VIEWS.shells = {
    short: V.short, blurb: V.blurb,
    pic: () => `<g transform="translate(30 10)">${ptero(8.2).replace(/<\/?svg[^>]*>/g, '')}</g>`,
    render() {
      const c = co3At(Sh.ph), c0 = co3At(8.2), pct = Math.round(c / c0 * 100), st = Sh.ph >= 8.15 ? 0 : Sh.ph >= 7.95 ? 1 : 2, near = V.marks.find(m => Math.abs(m[0] - Sh.ph) < .001);
      return `<h2>${L(V.short)}</h2><p class="lead">${L(V.lead)}</p>${readBtn(L(V.lead))}
      <div class="card"><label for="ph"><b>pH ${Sh.ph.toFixed(2)}</b>${near ? ' — ' + L(near[1]) : ''}</label><input id="ph" type="range" min="7.7" max="8.2" step="0.05" value="${Sh.ph}" aria-valuetext="pH ${Sh.ph.toFixed(2)}">
        <div class="row">${V.marks.map(m => B('mark', m[0], m[0].toFixed(1) + ' · ' + L(m[1]), { on: Math.abs(m[0] - Sh.ph) < .001 })).join('')}</div></div>
      <div class="two"><div class="card" style="text-align:center">${ptero(Sh.ph)}<p class="small">${L(V.ptero)}</p><p class="big">${L(V.state[st])}</p></div>
        <div class="card"><h3>${L(V.co3)}</h3>${barChart([{ label: '1750 (8.2)', v: 100, color: KC.green }, { label: 'pH ' + Sh.ph.toFixed(2), v: pct, color: pct < 70 ? KC.orange : KC.green }], { ymax: 110, ylab: '%', w: 420, h: 240, alt: L(V.co3) })}<p class="big">${fill(V.vs, pct)}</p></div></div>
      <div class="card"><h3>${L(V.stories)}</h3><p>${L(V.s1)}</p>${readBtn(L(V.s1))}<p>${L(V.s2)}</p>${readBtn(L(V.s2))}</div>
      ${miniQ('s', V.q, Sh.q)}${vocab(['carbonate', 'acidif', 'ph'])}${labQs('shells')}`;
    },
    ready() { $('ph').addEventListener('input', e => { Sh.ph = +e.target.value; paint(); $('ph').focus(); }); },
    act(a, v) { if (a === 'mark') Sh.ph = +v; if (a === 'mini') { Sh.q.pick = +v.split(':')[1]; if (Sh.q.pick === 0) finish('shells'); } paint(); }
  };
}
