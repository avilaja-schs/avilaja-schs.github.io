/* WORLD 3 - PLANET ZORB (made up, for fun). Blobbits come in 3 colors and 2 leg lengths.
   The student picks the ground color and the predator, then runs generations and tries to finish 3 challenges. */
ORDER.push('aliens');
Object.assign(VOCAB, {
  mutation: [['Mutation', 'Mutación', 'Đột biến'], ['A change in DNA. It can make a new trait appear.', 'Un cambio en el ADN. Puede hacer que aparezca un rasgo nuevo.', 'Một thay đổi trong ADN. Nó có thể làm xuất hiện một đặc điểm mới.']],
  population: [['Population', 'Población', 'Quần thể'], ['All the living things of one kind in one place.', 'Todos los seres vivos de una especie en un lugar.', 'Tất cả sinh vật cùng loài ở cùng một nơi.']],
  evolve: [['Evolution', 'Evolución', 'Tiến hóa'], ['Change in the traits of a population over many generations.', 'Cambio en los rasgos de una población a lo largo de muchas generaciones.', 'Sự thay đổi đặc điểm của một quần thể qua nhiều thế hệ.']]
});
{
  const COL = ['#8e5bd6', '#f08a24', '#18a999'], GROUND = ['#5b2f9a', '#c8661a', '#0f7a6e'], GROUND2 = ['#7a4bc4', '#e08a3a', '#16998a'];
  const T = {
    short: ['Planet Zorb', 'Planeta Zorb', 'Hành tinh Zorb'],
    blurb: ['Make-believe aliens. Can you steer evolution?', 'Alienígenas inventados. ¿Puedes guiar la evolución?', 'Người ngoài hành tinh tưởng tượng. Em có điều khiển được tiến hóa không?'],
    lead: ['On Planet Zorb live the Blobbits. They can be purple, orange or teal. Some have short legs, some have long legs. Babies look like their parents. You control the planet. Can you finish the 3 challenges?', 'En el planeta Zorb viven los Blobbits. Pueden ser morados, anaranjados o verde azulado. Algunos tienen patas cortas y otros largas. Las crías se parecen a sus padres. Tú controlas el planeta. ¿Puedes completar los 3 retos?', 'Trên hành tinh Zorb có loài Blobbit. Chúng có thể màu tím, cam hoặc xanh ngọc. Có con chân ngắn, có con chân dài. Con giống bố mẹ. Em điều khiển hành tinh. Em có hoàn thành được 3 thử thách không?'],
    colors: [['purple', 'morado', 'tím'], ['orange', 'anaranjado', 'cam'], ['teal', 'verde azulado', 'xanh ngọc']],
    ground: ['Ground color', 'Color del suelo', 'Màu mặt đất'],
    pred: ['Predator', 'Depredador', 'Kẻ săn mồi'],
    preds: [['None', 'Ninguno', 'Không có'], ['Sky Snatcher (hunts by sight)', 'Atrapa-cielos (caza con la vista)', 'Chim Chộp Trời (săn bằng mắt)'], ['Gloop Runner (chases on the ground)', 'Corredor Gloop (persigue por el suelo)', 'Gloop Chạy Nhanh (đuổi trên mặt đất)'], ['Both', 'Los dos', 'Cả hai']],
    predTxt: [['No one is hunting. Every Blobbit has the same chance.', 'Nadie caza. Todos los Blobbits tienen la misma oportunidad.', 'Không ai săn. Mọi Blobbit có cơ hội như nhau.'], ['The Sky Snatcher flies over and grabs Blobbits that do not match the ground.', 'El Atrapa-cielos vuela y agarra a los Blobbits que no combinan con el suelo.', 'Chim Chộp Trời bay qua và bắt những Blobbit không hợp màu với mặt đất.'], ['The Gloop Runner chases Blobbits. Long legs help them run away.', 'El Corredor Gloop persigue a los Blobbits. Las patas largas les ayudan a escapar.', 'Gloop Chạy Nhanh đuổi Blobbit. Chân dài giúp chúng chạy thoát.'], ['Both predators hunt.', 'Los dos depredadores cazan.', 'Cả hai kẻ săn mồi cùng săn.']],
    next: ['Next generation', 'Siguiente generación', 'Thế hệ tiếp theo'], ten: ['Run 10 generations', 'Correr 10 generaciones', 'Chạy 10 thế hệ'], mut: ['Surprise mutation!', '¡Mutación sorpresa!', 'Đột biến bất ngờ!'], reset: ['New planet', 'Planeta nuevo', 'Hành tinh mới'],
    gen: ['Generation', 'Generación', 'Thế hệ'], long: ['long legs', 'patas largas', 'chân dài'],
    eaten: ['{0} Blobbits were caught. {1} survived and had babies.', 'Atraparon a {0} Blobbits. {1} sobrevivieron y tuvieron crías.', '{0} Blobbit bị bắt. {1} con sống sót và sinh con.'],
    mutSay: ['3 babies were born with a mutation: a new color or new legs.', 'Nacieron 3 crías con una mutación: color nuevo o patas nuevas.', '3 con non ra đời với đột biến: màu mới hoặc chân mới.'],
    chal: ['Challenges', 'Retos', 'Thử thách'],
    ch: [['Make more than 80% of the Blobbits orange.', 'Haz que más del 80% de los Blobbits sean anaranjados.', 'Làm cho hơn 80% Blobbit có màu cam.'], ['Make more than 80% of the Blobbits have long legs.', 'Haz que más del 80% de los Blobbits tengan patas largas.', 'Làm cho hơn 80% Blobbit có chân dài.'], ['Flip it: get more than 80% teal, then more than 80% purple.', 'Cámbialo: logra más del 80% verde azulado y después más del 80% morado.', 'Đảo ngược: đạt hơn 80% xanh ngọc, rồi hơn 80% tím.']],
    noChoice: ['Remember: no Blobbit chose to change. The ones that fit the planet lived longer and had more babies like them. The population changed, not the individuals.', 'Recuerda: ningún Blobbit eligió cambiar. Los que encajaban con el planeta vivieron más y tuvieron más crías como ellos. Cambió la población, no los individuos.', 'Hãy nhớ: không Blobbit nào chọn thay đổi. Những con hợp với hành tinh sống lâu hơn và sinh nhiều con giống chúng hơn. Quần thể thay đổi, không phải từng cá thể.'],
    gone: ['A color is gone! Only a mutation can bring it back.', '¡Un color desapareció! Solo una mutación puede traerlo de vuelta.', 'Một màu đã biến mất! Chỉ đột biến mới đưa nó trở lại.'],
    chartY: ['Percent of Blobbits', 'Porcentaje de Blobbits', 'Phần trăm Blobbit'], chartX: ['Generation', 'Generación', 'Thế hệ']
  };
  const N = 30;
  const S = { ground: 1, pred: 1, gen: 1, pop: [], hist: [], say: null, stars: [false, false, false], tealDone: false };
  const rand = () => Math.random();
  function newPop() { S.pop = Array.from({ length: N }, () => ({ c: Math.floor(rand() * 3), l: rand() < .3 ? 1 : 0, x: 30 + rand() * 620, y: 70 + rand() * 190 })); S.gen = 1; S.hist = [stats()]; S.say = null; S.tealDone = false; }
  function stats() { const n = S.pop.length || 1; return { c: [0, 1, 2].map(k => Math.round(S.pop.filter(b => b.c === k).length / n * 100)), l: Math.round(S.pop.filter(b => b.l).length / n * 100) }; }
  // one generation: the predators catch some Blobbits, the survivors have babies like them
  function generation() {
    const eat = b => { let p = .08; if (S.pred === 1 || S.pred === 3) p += b.c === S.ground ? 0 : .45; if (S.pred === 2 || S.pred === 3) p += b.l ? .05 : .4; return Math.min(.92, p); };
    const live = S.pop.filter(b => rand() > eat(b)), caught = S.pop.length - live.length, par = live.length ? live : [S.pop[0]];
    S.pop = Array.from({ length: N }, () => { const p = par[Math.floor(rand() * par.length)], b = { c: p.c, l: p.l, x: 30 + rand() * 620, y: 70 + rand() * 190 };
      if (rand() < .02) { if (rand() < .5) b.c = Math.floor(rand() * 3); else b.l = 1 - b.l; } return b; });
    S.gen++; S.hist.push(stats()); return [caught, live.length];
  }
  function check() {
    const s = stats();
    if (s.c[1] > 80) S.stars[0] = true; if (s.l > 80) S.stars[1] = true;
    if (s.c[2] > 80) S.tealDone = true; if (S.tealDone && s.c[0] > 80) S.stars[2] = true;
    if (S.stars.filter(Boolean).length >= 2) finish('aliens');
  }
  newPop();
  const blob = (b, i, sc = 1) => { const leg = b.l ? 22 : 9;
    return `<g transform="translate(${b.x.toFixed(0)} ${b.y.toFixed(0)}) scale(${sc})"><path d="M-9 8 l-4 ${leg} M9 8 l4 ${leg}" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><path d="M-4 -16 q-6 -12 -12 -14 M4 -16 q6 -12 12 -14" stroke="#222" stroke-width="2.5" fill="none"/><circle cx="-16" cy="-30" r="3.5" fill="${COL[b.c]}" stroke="#222"/><circle cx="16" cy="-30" r="3.5" fill="${COL[b.c]}" stroke="#222"/><ellipse rx="18" ry="16" fill="${COL[b.c]}" stroke="rgba(0,0,0,.35)" stroke-width="2"/><circle cx="-6" cy="-4" r="5" fill="#fff"/><circle cx="6" cy="-4" r="5" fill="#fff"/><circle cx="-5" cy="-3" r="2.4" fill="#111"/><circle cx="7" cy="-3" r="2.4" fill="#111"/><path d="M-5 6 q5 4 10 0" stroke="#222" stroke-width="2" fill="none"/></g>`; };
  function planet() {
    let s = `<rect width="680" height="300" fill="${GROUND[S.ground]}"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 97) % 680}" cy="${40 + (i * 53) % 260}" r="${6 + (i * 7) % 16}" fill="${GROUND2[S.ground]}" opacity=".7"/>`;
    s += `<rect width="680" height="46" fill="#0d1030"/>${[60, 180, 330, 470, 610].map((x, i) => `<circle cx="${x}" cy="${12 + (i * 11) % 26}" r="1.8" fill="#fff"/>`).join('')}<circle cx="560" cy="22" r="15" fill="#f5d76e"/>`;
    if (S.pred === 1 || S.pred === 3) s += `<g transform="translate(120 26)"><path d="M-30 0 Q-15 -14 0 0 Q15 -14 30 0" stroke="#e8e8e8" stroke-width="5" fill="none"/><circle r="6" fill="#e8e8e8"/></g>`;
    if (S.pred === 2 || S.pred === 3) s += `<g transform="translate(640 270)"><ellipse rx="26" ry="16" fill="#c0392b"/><circle cx="-14" cy="-6" r="4" fill="#fff"/><path d="M-26 6 l-8 10 M26 6 l8 10" stroke="#222" stroke-width="3"/></g>`;
    return s + S.pop.map((b, i) => blob(b, i)).join('');
  }
  VIEWS.aliens = {
    short: T.short, blurb: T.blurb,
    pic: () => `<rect width="280" height="176" fill="#5b2f9a"/>${blob({ x: 80, y: 105, c: 0, l: 1 }, 0, 1.6)}${blob({ x: 150, y: 110, c: 1, l: 0 }, 0, 1.6)}${blob({ x: 220, y: 100, c: 2, l: 1 }, 0, 1.6)}`,
    render() {
      const s = stats(), gone = s.c.some(v => v === 0);
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="row"><b>${L(T.ground)}:</b>${T.colors.map((c, i) => B('ground', i, `<span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:${GROUND[i]};vertical-align:-2px"></span> ${L(c)}`, { on: S.ground === i })).join('')}</div>
      <div class="row"><b>${L(T.pred)}:</b>${T.preds.map((c, i) => B('pred', i, L(c), { on: S.pred === i })).join('')}</div>
      <p>${L(T.predTxt[S.pred])}</p>
      <div class="two"><div><div class="stage"><svg viewBox="0 0 680 300" style="display:block;width:100%;height:auto" role="img" aria-label="${esc(s.c.map((v, i) => v + '% ' + L(T.colors[i])).join(', ') + ', ' + s.l + '% ' + L(T.long))}">${planet()}</svg></div>
        <div class="row"><span class="pill">${L(T.gen)} ${S.gen}</span>${s.c.map((v, i) => `<span class="pill" style="border-color:${COL[i]}">${v}% ${L(T.colors[i])}</span>`).join('')}<span class="pill">${s.l}% ${L(T.long)}</span></div>
        <div class="row">${B('next', '', L(T.next), { c: 'go' })}${B('ten', '', L(T.ten))}${B('mut', '', L(T.mut))}${B('reset', '', L(T.reset))}</div>${msg(S.say)}${gone ? msg(info(L(T.gone))) : ''}</div>
      <div><div class="card"><h3>${L(T.chal)} <span class="stars" aria-label="${S.stars.filter(Boolean).length} / 3">${S.stars.map(x => x ? '★' : '☆').join('')}</span></h3><ol>${T.ch.map((c, i) => `<li>${S.stars[i] ? '✓ ' : ''}${L(c)}</li>`).join('')}</ol>${readBtn(T.ch.map(L).join(' '))}</div>
        <div class="card">${lineChart({ x: S.hist.map((_, i) => i + 1), xmin: 1, xmax: Math.max(10, S.hist.length), ymin: 0, ymax: 100, yticks: [0, 50, 100], h: 240, xlab: L(T.chartX), ylab: L(T.chartY), alt: L(T.chartY),
          series: [0, 1, 2].map(k => ({ v: S.hist.map(h => h.c[k]), color: COL[k], name: L(T.colors[k]) })).concat([{ v: S.hist.map(h => h.l), color: '#444', dash: true, name: L(T.long) }]) })}</div></div></div>
      <div class="frame">${L(T.noChoice)}</div>${readBtn(L(T.noChoice))}
      ${vocab(['mutation', 'population', 'evolve', 'natsel'])}${labQs('aliens')}`;
    },
    act(a, v) {
      if (a === 'ground') S.ground = +v;
      if (a === 'pred') S.pred = +v;
      if (a === 'next') { const [c, l] = generation(); S.say = info(fill(T.eaten, c, l)); check(); }
      if (a === 'ten') { for (let i = 0; i < 10; i++) { generation(); check(); } S.say = null; }
      if (a === 'mut') { for (let i = 0; i < 3; i++) { const b = S.pop[Math.floor(rand() * N)]; if (rand() < .6) b.c = (b.c + 1 + Math.floor(rand() * 2)) % 3; else b.l = 1 - b.l; } S.hist[S.hist.length - 1] = stats(); S.say = info(L(T.mutSay)); check(); }
      if (a === 'reset') newPop();
      paint();
    }
  };
  window.ZORB = { blob, COL };
}
