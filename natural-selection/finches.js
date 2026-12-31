/* WORLD 2 - DARWIN'S FINCHES (medium ground finch, Daphne Major, Galápagos).
   Part A: be a finch and try to eat enough seeds in a normal year and in a drought.
   Part B: the real 1977 drought - beak depth before, survivors, and their chicks (numbers from the Grants' study). */
ORDER.push('finches');
Object.assign(VOCAB, {
  adapt: [['Adaptation', 'Adaptación', 'Sự thích nghi'], ['A trait that helps a living thing survive and reproduce where it lives.', 'Un rasgo que ayuda a un ser vivo a sobrevivir y reproducirse donde vive.', 'Một đặc điểm giúp sinh vật sống sót và sinh sản ở nơi nó sống.']],
  inherit: [['Inherited', 'Heredado', 'Di truyền'], ['Passed from parents to babies through DNA.', 'Pasado de padres a crías por el ADN.', 'Được truyền từ bố mẹ sang con qua ADN.']],
  fitness: [['Fitness', 'Aptitud', 'Mức thích nghi'], ['How well a living thing survives AND has babies. It is not about muscles.', 'Qué tan bien un ser vivo sobrevive Y tiene crías. No se trata de músculos.', 'Sinh vật sống sót VÀ sinh con tốt đến mức nào. Không phải là cơ bắp.']],
  drought: [['Drought', 'Sequía', 'Hạn hán'], ['A long time with very little rain.', 'Un tiempo largo con muy poca lluvia.', 'Thời gian dài rất ít mưa.']],
  average: [['Average (mean)', 'Promedio (media)', 'Trung bình'], ['Add all the numbers, then divide by how many numbers there are.', 'Suma todos los números y divide entre cuántos números hay.', 'Cộng tất cả các số rồi chia cho số lượng các số.']]
});
{
  const T = {
    short: ['Finches', 'Pinzones', 'Chim sẻ'],
    blurb: ['Real data: a drought changed finch beaks.', 'Datos reales: una sequía cambió los picos.', 'Dữ liệu thật: hạn hán làm thay đổi mỏ chim.'],
    lead: ['Medium ground finches live on Daphne Major, a tiny island in the Galápagos. They crack seeds with their beaks. Beak size is inherited: chicks get beaks like their parents.', 'Los pinzones terrestres medianos viven en Daphne Mayor, una isla pequeña de Galápagos. Rompen semillas con el pico. El tamaño del pico es heredado: los polluelos tienen picos como sus padres.', 'Chim sẻ đất cỡ vừa sống trên Daphne Major, một hòn đảo nhỏ ở Galápagos. Chúng dùng mỏ để tách hạt. Kích thước mỏ là di truyền: chim con có mỏ giống bố mẹ.'],
    pA: ['Part A. Be a finch', 'Parte A. Sé un pinzón', 'Phần A. Hãy làm chim sẻ'], pB: ['Part B. The real drought of 1977', 'Parte B. La sequía real de 1977', 'Phần B. Trận hạn hán thật năm 1977'],
    beak: ['Your beak', 'Tu pico', 'Mỏ của em'], beaks: [['Small (8 mm)', 'Pequeño (8 mm)', 'Nhỏ (8 mm)'], ['Medium (9.5 mm)', 'Mediano (9.5 mm)', 'Vừa (9,5 mm)'], ['Large (11 mm)', 'Grande (11 mm)', 'Lớn (11 mm)']],
    year: [['Normal year', 'Año normal', 'Năm bình thường'], ['Drought year', 'Año de sequía', 'Năm hạn hán']],
    howA: ['Tap seeds to eat. You get 12 tries. Small seeds = 1 food. Big spiky seeds = 3 food, but only a large beak can crack them. You need 10 food to survive.', 'Toca semillas para comer. Tienes 12 intentos. Semilla pequeña = 1 de comida. Semilla grande con espinas = 3, pero solo un pico grande puede romperla. Necesitas 10 de comida para sobrevivir.', 'Chạm vào hạt để ăn. Em có 12 lần thử. Hạt nhỏ = 1 thức ăn. Hạt to có gai = 3 thức ăn, nhưng chỉ mỏ lớn mới tách được. Em cần 10 thức ăn để sống sót.'],
    food: ['Food', 'Comida', 'Thức ăn'], tries: ['Tries left', 'Intentos', 'Lượt còn lại'], hard: ['Too hard! Your beak cannot crack it.', '¡Muy dura! Tu pico no puede romperla.', 'Cứng quá! Mỏ của em không tách được.'],
    live: ['You survived! You can have chicks with your kind of beak.', '¡Sobreviviste! Puedes tener polluelos con tu tipo de pico.', 'Em đã sống sót! Em có thể sinh chim con có mỏ giống em.'], die: ['Not enough food. This finch did not survive the year.', 'No hubo suficiente comida. Este pinzón no sobrevivió el año.', 'Không đủ thức ăn. Con chim sẻ này không sống qua năm.'],
    again: ['New round', 'Nueva ronda', 'Vòng mới'],
    tryAll: ['Try all 3 beaks in the drought year.', 'Prueba los 3 picos en el año de sequía.', 'Hãy thử cả 3 loại mỏ trong năm hạn hán.'],
    steps: [['1976: before the drought', '1976: antes de la sequía', '1976: trước hạn hán'], ['1977: the drought', '1977: la sequía', '1977: hạn hán'], ['1978: the chicks', '1978: los polluelos', '1978: chim con']],
    s0: ['Scientists measured the beak depth (how tall the beak is) of the finches. Most beaks are medium. A few are small or large. This is variation.', 'Los científicos midieron la altura del pico de los pinzones. La mayoría son medianos. Algunos son pequeños o grandes. Esto es variación.', 'Các nhà khoa học đo độ dày (chiều cao) mỏ của chim sẻ. Phần lớn mỏ cỡ vừa. Một vài con có mỏ nhỏ hoặc lớn. Đó là biến dị.'],
    s1: ['In 1977 almost no rain fell. Small seeds ran out. Big, hard, spiky seeds were left. Most finches died. The bars show the birds that survived.', 'En 1977 casi no llovió. Se acabaron las semillas pequeñas. Quedaron semillas grandes, duras y con espinas. La mayoría de los pinzones murieron. Las barras muestran los que sobrevivieron.', 'Năm 1977 gần như không có mưa. Hạt nhỏ hết sạch. Chỉ còn hạt to, cứng, có gai. Phần lớn chim sẻ chết. Các cột cho thấy những con sống sót.'],
    s2: ['The survivors had chicks. The chicks inherited bigger beaks. The average beak of the whole population got bigger. The population evolved.', 'Los sobrevivientes tuvieron polluelos. Los polluelos heredaron picos más grandes. El pico promedio de toda la población se hizo más grande. La población evolucionó.', 'Những con sống sót sinh chim con. Chim con thừa hưởng mỏ to hơn. Mỏ trung bình của cả quần thể to lên. Quần thể đã tiến hóa.'],
    predict: { p: ['Predict: in the drought only big, hard seeds are left. Which finches will survive best?', 'Predice: en la sequía solo quedan semillas grandes y duras. ¿Qué pinzones sobrevivirán mejor?', 'Dự đoán: trong hạn hán chỉ còn hạt to và cứng. Những con chim sẻ nào sẽ sống sót tốt nhất?'],
      o: [['Finches with deeper (bigger) beaks', 'Los pinzones con picos más grandes', 'Chim sẻ có mỏ dày (to) hơn'], ['Finches with smaller beaks', 'Los pinzones con picos más pequeños', 'Chim sẻ có mỏ nhỏ hơn'], ['All finches survive the same', 'Todos sobreviven igual', 'Tất cả sống sót như nhau']],
      w: ['Big beaks can crack big, hard seeds, so those birds get food.', 'Los picos grandes pueden romper semillas grandes y duras, así que esos pájaros consiguen comida.', 'Mỏ to tách được hạt to và cứng, nên những con chim đó có thức ăn.'] },
    next: ['Show what happened', 'Mostrar lo que pasó', 'Xem điều đã xảy ra'],
    count: ['Number of finches', 'Número de pinzones', 'Số chim sẻ'], depth: ['Beak depth (mm)', 'Altura del pico (mm)', 'Độ dày mỏ (mm)'],
    avg: ['Average', 'Promedio', 'Trung bình'], before: ['Before (1976)', 'Antes (1976)', 'Trước (1976)'], surv: ['Survivors', 'Sobrevivientes', 'Con sống sót'], chicks: ['Chicks (1978)', 'Polluelos (1978)', 'Chim con (1978)'],
    model: ['Model of 200 birds. The real numbers are in the table.', 'Modelo de 200 aves. Los números reales están en la tabla.', 'Mô hình 200 con chim. Số liệu thật ở trong bảng.'],
    realT: ['Real measurements (Peter and Rosemary Grant)', 'Medidas reales (Peter y Rosemary Grant)', 'Số đo thật (Peter và Rosemary Grant)'],
    rows: [['Finches on the island', 'Pinzones en la isla', 'Số chim sẻ trên đảo'], ['about 1,400', 'unos 1,400', 'khoảng 1.400'], ['a few hundred', 'unos cientos', 'vài trăm con'], ['Average beak depth', 'Altura promedio del pico', 'Độ dày mỏ trung bình'], ['Adults before the drought', 'Adultos antes de la sequía', 'Chim trưởng thành trước hạn hán'], ['Adults that survived and bred', 'Adultos que sobrevivieron y criaron', 'Chim sống sót và sinh sản'], ['Their chicks', 'Sus polluelos', 'Con của chúng']],
    later: ['Later, very wet years (1983) brought lots of small seeds. Then smaller beaks did better. Natural selection depends on the environment.', 'Después, años muy lluviosos (1983) trajeron muchas semillas pequeñas. Entonces los picos más pequeños tuvieron ventaja. La selección natural depende del ambiente.', 'Sau đó, những năm rất nhiều mưa (1983) mang lại nhiều hạt nhỏ. Khi đó mỏ nhỏ hơn lại có lợi. Chọn lọc tự nhiên phụ thuộc vào môi trường.']
  };
  // seeded random numbers so the model shows the same birds every time
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const norm = () => { const u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const BIRDS = Array.from({ length: 200 }, () => +(9.2 + .85 * norm()).toFixed(1));
  // survival in the drought rises with beak depth (big beaks crack big seeds)
  const SURV = BIRDS.filter(b => rnd() < .9 / (1 + Math.exp(-(b - 9.9) / .45)));
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  // chicks: beak depth is strongly inherited (about 70%), so their average moves most of the way toward the survivors
  const CHICKS = Array.from({ length: 200 }, () => +(mean(BIRDS) + .7 * (mean(SURV) - mean(BIRDS)) + .85 * norm()).toFixed(1));
  const BINS = [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5];
  const hist = a => BINS.map(b => a.filter(x => x >= b && x < b + .5).length);
  const S = { beak: 0, year: 1, seeds: [], food: 0, tries: 12, say: null, triedDrought: new Set(), step: 0, q: { pick: null } };
  function newSeeds() {
    const small = S.year ? 3 : 16, big = S.year ? 13 : 4, cells = shuffle([...Array(24).keys()]);
    S.seeds = cells.slice(0, small + big).map((c, i) => ({ big: i >= small, x: 40 + (c % 8) * 75 + rnd() * 30, y: 40 + Math.floor(c / 8) * 70 + rnd() * 25, gone: false }));
    S.food = 0; S.tries = 12; S.say = null;
  }
  newSeeds();
  const seedSVG = (s, i) => s.gone ? '' : s.big
    ? `<g class="seed" data-i="${i}" transform="translate(${s.x.toFixed(0)} ${s.y.toFixed(0)})"><circle r="30" fill="transparent"/><path d="M0 -20L6 -7 20 -6 9 3 13 18 0 9 -13 18 -9 3 -20 -6 -6 -7z" fill="#8a6a2f" stroke="#4d3a14" stroke-width="2"/><circle r="6" fill="#b08a45"/></g>`
    : `<g class="seed" data-i="${i}" transform="translate(${s.x.toFixed(0)} ${s.y.toFixed(0)})"><circle r="26" fill="transparent"/><ellipse rx="7" ry="5" fill="#c9a15a" stroke="#6e5222" stroke-width="1.5"/></g>`;
  // a finch head with the chosen beak size
  const finch = (k, sc = 1) => { const d = [12, 17, 23][k]; return `<g transform="scale(${sc})"><ellipse cx="0" cy="0" rx="34" ry="30" fill="#3c3530"/><circle cx="8" cy="-8" r="5" fill="#fff"/><circle cx="9" cy="-8" r="2.6" fill="#111"/><path d="M26 ${-d / 2 - 2} Q${34 + d} 0 26 ${d / 2 + 2}Z" fill="#e3b04b" stroke="#8a6a20" stroke-width="2"/></g>`; };
  function done() { return S.tries <= 0 || S.seeds.every(s => s.gone); }
  VIEWS.finches = {
    short: T.short, blurb: T.blurb,
    pic: () => `<g transform="translate(100 92)">${finch(2, 1.6)}</g><g transform="translate(205 70)"><path d="M0 -20L6 -7 20 -6 9 3 13 18 0 9 -13 18 -9 3 -20 -6 -6 -7z" fill="#8a6a2f" stroke="#4d3a14" stroke-width="2" transform="scale(1.4)"/></g><g fill="#c9a15a"><ellipse cx="200" cy="130" rx="8" ry="6"/><ellipse cx="225" cy="140" rx="8" ry="6"/></g>`,
    render() {
      const over = done(), lived = S.food >= 10;
      const tbl = `<div class="scroll"><table><tr><th></th><th>1976</th><th>1978</th></tr><tr><td>${L(T.rows[0])}</td><td>${L(T.rows[1])}</td><td>${L(T.rows[2])}</td></tr></table><table style="margin-top:8px"><tr><th>${L(T.rows[3])}</th><th>mm</th></tr><tr><td>${L(T.rows[4])}</td><td>9.2</td></tr><tr><td>${L(T.rows[5])}</td><td>9.9</td></tr><tr><td>${L(T.rows[6])}</td><td>9.7</td></tr></table></div>`;
      const show = [[BIRDS, KC.blue, T.before]]; if (S.step >= 1) show.push([SURV, KC.orange, T.surv]); if (S.step >= 2) show.push([CHICKS, KC.green, T.chicks]);
      const cur = show[show.length - 1], hv = hist(cur[0]);
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="card"><h3>${L(T.pA)}</h3><p>${L(T.howA)}</p>${readBtn(L(T.howA))}
        <div class="row"><b>${L(T.beak)}:</b>${T.beaks.map((b, i) => B('beak', i, L(b), { on: S.beak === i })).join('')}</div>
        <div class="row">${T.year.map((y, i) => B('year', i, L(y), { on: S.year === i })).join('')}</div>
        <div class="two"><div class="stage"><svg id="seeds" viewBox="0 0 680 260" style="display:block;width:100%;height:auto;touch-action:manipulation;background:${S.year ? '#d9c79c' : '#b9cf8f'}">${S.seeds.map(seedSVG).join('')}</svg></div>
        <div><svg viewBox="-50 -40 140 80" style="width:150px;height:auto" aria-hidden="true">${finch(S.beak)}</svg>
          <p class="big">${L(T.food)}: <span id="food">${S.food}</span> / 10</p><p>${L(T.tries)}: <b id="tries">${S.tries}</b></p>
          <div id="fsay">${over ? msg(lived ? ok(L(T.live)) : no(L(T.die))) : msg(S.say)}</div>${over ? B('again', '', L(T.again), { c: 'go' }) : ''}
          <p class="small">${L(T.tryAll)} ${[0, 1, 2].map(k => S.triedDrought.has(k) ? '✓' : '○').join(' ')}</p></div></div></div>
      <div class="card"><h3>${L(T.pB)}</h3><div class="row">${T.steps.map((s, i) => B('step', i, L(s), { on: S.step === i, off: i > S.step + 1 || (i === 1 && S.q.pick !== 0 && S.step === 0) })).join('')}</div>
        <p>${L([T.s0, T.s1, T.s2][S.step])}</p>${readBtn(L([T.s0, T.s1, T.s2][S.step]))}
        ${S.step === 0 ? miniQ('f', T.predict, S.q) : ''}
        <div class="two"><div>${barChart(BINS.map((b, i) => ({ label: b.toFixed(1), v: hv[i], color: cur[1] })), { ymax: 60, xlab: L(T.depth), ylab: L(T.count), alt: L(cur[2]) })}
          <div class="key">${show.map(([a, c, n]) => `<span><i style="background:${c}"></i>${L(n)}: ${a.length} · ${L(T.avg)} ${mean(a).toFixed(1)} mm</span>`).join('')}</div><p class="small">${L(T.model)}</p></div>
        <div><h3>${L(T.realT)}</h3>${tbl}${S.step === 2 ? `<p>${L(T.later)}</p>` : ''}</div></div></div>
      ${vocab(['adapt', 'inherit', 'fitness', 'drought', 'average'])}${labQs('finches')}`;
    },
    ready() {
      $('seeds').addEventListener('pointerdown', e => {
        const g = e.target.closest('.seed'); if (!g || done()) return; const s = S.seeds[+g.dataset.i];
        S.tries--; if (!s.big) { S.food += 1; s.gone = true; S.say = null; } else if (S.beak === 2) { S.food += 3; s.gone = true; S.say = null; } else S.say = no(L(T.hard));
        if (done()) { if (S.year) S.triedDrought.add(S.beak); if (S.triedDrought.size === 3 && S.step === 2) finish('finches'); return paint(); }
        if (s.gone) g.remove(); $('food').textContent = S.food; $('tries').textContent = S.tries; $('fsay').innerHTML = msg(S.say);
      });
    },
    act(a, v) {
      if (a === 'beak') { S.beak = +v; newSeeds(); }
      if (a === 'year') { S.year = +v; newSeeds(); }
      if (a === 'again') newSeeds();
      if (a === 'mini') S.q.pick = +v.split(':')[1];
      if (a === 'step') { S.step = +v; if (S.step === 2 && S.triedDrought.size === 3) finish('finches'); }
      paint();
    }
  };
  window.FINCH = { finch, BIRDS, SURV, CHICKS, mean };
}
