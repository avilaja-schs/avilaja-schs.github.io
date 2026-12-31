/* WORLD 1 - PEPPERED MOTHS. The student is the bird: tap the moths you can see on the tree bark.
   Survivors have babies that look like them, so the next generation changes. 3 time periods = 3 kinds of bark. */
ORDER.push('moths');
Object.assign(VOCAB, {
  variation: [['Variation', 'Variación', 'Biến dị'], ['Differences between living things of the same kind, like light and dark moths.', 'Diferencias entre seres vivos de la misma especie, como polillas claras y oscuras.', 'Sự khác nhau giữa các cá thể cùng loài, như bướm sáng màu và tối màu.']],
  trait: [['Trait', 'Rasgo', 'Đặc điểm'], ['A feature that can be passed from parents to babies, like color or beak size.', 'Una característica que pasa de padres a crías, como el color o el tamaño del pico.', 'Một đặc điểm truyền từ bố mẹ sang con, như màu sắc hoặc kích thước mỏ.']],
  camo: [['Camouflage', 'Camuflaje', 'Ngụy trang'], ['Colors or shapes that help a living thing blend in so predators do not see it.', 'Colores o formas que ayudan a un ser vivo a esconderse para que los depredadores no lo vean.', 'Màu sắc hoặc hình dạng giúp sinh vật lẫn vào môi trường để kẻ săn mồi không thấy.']],
  predator: [['Predator', 'Depredador', 'Kẻ săn mồi'], ['An animal that hunts and eats other animals.', 'Un animal que caza y come otros animales.', 'Động vật săn và ăn động vật khác.']],
  natsel: [['Natural selection', 'Selección natural', 'Chọn lọc tự nhiên'], ['Living things with helpful traits survive and have more babies. Over many generations, the helpful trait becomes common.', 'Los seres vivos con rasgos útiles sobreviven y tienen más crías. Con muchas generaciones, el rasgo útil se vuelve común.', 'Sinh vật có đặc điểm có lợi sống sót và sinh nhiều con hơn. Qua nhiều thế hệ, đặc điểm có lợi trở nên phổ biến.']],
  generation: [['Generation', 'Generación', 'Thế hệ'], ['Parents are one generation. Their babies are the next generation.', 'Los padres son una generación. Sus crías son la siguiente generación.', 'Bố mẹ là một thế hệ. Con của chúng là thế hệ tiếp theo.']]
});
{
  const T = {
    short: ['Moths', 'Polillas', 'Bướm đêm'],
    blurb: ['Be the bird! Hunt moths on tree bark.', '¡Sé el pájaro! Caza polillas en la corteza.', 'Hãy làm con chim! Săn bướm trên vỏ cây.'],
    lead: ['Peppered moths live in England. Some are light. Some are dark. Birds eat the moths they can see. You are the bird.', 'Las polillas moteadas viven en Inglaterra. Algunas son claras. Otras son oscuras. Los pájaros comen las polillas que pueden ver. Tú eres el pájaro.', 'Bướm đêm tiêu sống ở nước Anh. Có con màu sáng, có con màu tối. Chim ăn những con bướm mà chúng nhìn thấy. Em là con chim.'],
    era: [['1. Clean forest (before 1850)', '1. Bosque limpio (antes de 1850)', '1. Rừng sạch (trước 1850)'], ['2. Smoky factories (1850–1950)', '2. Fábricas con humo (1850–1950)', '2. Nhà máy nhiều khói (1850–1950)'], ['3. Clean air again (after 1956)', '3. Aire limpio otra vez (después de 1956)', '3. Không khí sạch trở lại (sau 1956)']],
    eraTxt: [['The bark is light, with pale lichens on it.', 'La corteza es clara, con líquenes pálidos.', 'Vỏ cây màu sáng, có địa y nhạt màu.'], ['Soot from coal smoke turned the bark black. The lichens died.', 'El hollín del humo de carbón ennegreció la corteza. Los líquenes murieron.', 'Bồ hóng từ khói than làm vỏ cây đen lại. Địa y chết.'], ['Clean-air laws stopped most soot. Lichens grew back. The bark is light again.', 'Las leyes de aire limpio pararon casi todo el hollín. Los líquenes volvieron. La corteza es clara otra vez.', 'Luật không khí sạch ngăn phần lớn bồ hóng. Địa y mọc lại. Vỏ cây sáng màu trở lại.']],
    how: ['Tap 8 moths as fast as you can. The moths you do not catch will have babies.', 'Toca 8 polillas lo más rápido que puedas. Las que no atrapes tendrán crías.', 'Chạm vào 8 con bướm nhanh nhất có thể. Những con em không bắt được sẽ sinh con.'],
    gen: ['Generation', 'Generación', 'Thế hệ'], left: ['Moths left to catch', 'Polillas por atrapar', 'Số bướm còn phải bắt'],
    light: ['light', 'claras', 'sáng'], dark: ['dark', 'oscuras', 'tối'],
    babies: ['Survivors have babies', 'Las sobrevivientes tienen crías', 'Những con sống sót sinh con'],
    auto: ['Let birds hunt for 10 generations', 'Deja que los pájaros cacen 10 generaciones', 'Để chim săn trong 10 thế hệ'],
    reset: ['Start over', 'Empezar de nuevo', 'Bắt đầu lại'],
    caught: ['You caught {0} light and {1} dark moths.', 'Atrapaste {0} polillas claras y {1} oscuras.', 'Em đã bắt {0} con sáng và {1} con tối.'],
    secs: ['Time: {0} seconds', 'Tiempo: {0} segundos', 'Thời gian: {0} giây'],
    mut: ['A dark moth was born by mutation (a change in DNA).', 'Nació una polilla oscura por mutación (un cambio en el ADN).', 'Một con bướm tối màu ra đời do đột biến (thay đổi trong ADN).'],
    chartY: ['Dark moths (%)', 'Polillas oscuras (%)', 'Bướm tối màu (%)'], chartX: ['Generation', 'Generación', 'Thế hệ'],
    now: ['Now: {0} light, {1} dark ({2}% dark)', 'Ahora: {0} claras, {1} oscuras ({2}% oscuras)', 'Hiện tại: {0} sáng, {1} tối ({2}% tối)'],
    realT: ['What really happened', 'Lo que pasó de verdad', 'Điều đã thực sự xảy ra'],
    real: ['In Manchester, England, the first dark peppered moth was caught in 1848. By 1895, about 98 out of 100 peppered moths there were dark. After clean-air laws (1956), the light moths came back. Today dark peppered moths are rare. Scientists watched birds eat the moths that did not match the bark.', 'En Mánchester, Inglaterra, la primera polilla moteada oscura se atrapó en 1848. Para 1895, cerca de 98 de cada 100 polillas moteadas allí eran oscuras. Después de las leyes de aire limpio (1956), volvieron las polillas claras. Hoy las polillas moteadas oscuras son raras. Los científicos vieron a los pájaros comer las polillas que no combinaban con la corteza.', 'Ở Manchester, Anh, con bướm đêm tiêu tối màu đầu tiên được bắt năm 1848. Đến năm 1895, khoảng 98 trên 100 con bướm đêm tiêu ở đó có màu tối. Sau luật không khí sạch (1956), bướm sáng màu quay trở lại. Ngày nay bướm tối màu rất hiếm. Các nhà khoa học đã thấy chim ăn những con bướm không hợp màu với vỏ cây.'],
    note: ['Note: peppered moths live in Europe, not California. They are the most famous example of natural selection.', 'Nota: las polillas moteadas viven en Europa, no en California. Son el ejemplo más famoso de selección natural.', 'Lưu ý: bướm đêm tiêu sống ở châu Âu, không phải California. Đây là ví dụ nổi tiếng nhất về chọn lọc tự nhiên.'],
    frame: ['Claim: In the smoky years, dark moths became common because ____. Evidence: in my hunt, ____. ', 'Afirmación: En los años de humo, las polillas oscuras se volvieron comunes porque ____. Evidencia: en mi caza, ____.', 'Nhận định: Trong những năm nhiều khói, bướm tối màu trở nên phổ biến vì ____. Bằng chứng: khi em săn, ____.']
  };
  const Q = { p: ['Why did dark moths become common near the smoky factories?', '¿Por qué las polillas oscuras se volvieron comunes cerca de las fábricas con humo?', 'Vì sao bướm tối màu trở nên phổ biến gần các nhà máy nhiều khói?'],
    o: [['Birds could not see them on black bark, so more dark moths survived and had babies.', 'Los pájaros no las veían en la corteza negra, así que más polillas oscuras sobrevivieron y tuvieron crías.', 'Chim không thấy chúng trên vỏ cây đen, nên nhiều bướm tối sống sót và sinh con hơn.'],
      ['The soot painted the light moths black.', 'El hollín pintó de negro a las polillas claras.', 'Bồ hóng sơn bướm sáng thành màu đen.'],
      ['The moths decided to change color to hide.', 'Las polillas decidieron cambiar de color para esconderse.', 'Bướm quyết định đổi màu để trốn.']],
    w: ['Moths do not choose their color. Dark moths were already there. They lived longer on black bark and passed the dark trait to their babies.', 'Las polillas no eligen su color. Las oscuras ya existían. Vivían más en la corteza negra y pasaban el rasgo oscuro a sus crías.', 'Bướm không chọn màu của mình. Bướm tối đã có sẵn. Chúng sống lâu hơn trên vỏ cây đen và truyền đặc điểm tối màu cho con.'] };
  const N = 20, CATCH = 8, BARK = ['light', 'dark', 'light'];
  const S = { era: 0, gen: 1, moths: [], hist: [10], eras: [0], caught: [0, 0], t0: 0, secs: 0, phase: 'hunt', msg: null, q: { pick: null }, seen: new Set([0]) };
  // place moths on a 5 x 4 grid with random jitter so they do not overlap
  function newMoths(pDark) {
    let dark = Math.round(pDark * N); const cells = shuffle([...Array(N).keys()]);
    return cells.map((c, i) => ({ x: 40 + (c % 5) * 116 + Math.random() * 60, y: 34 + Math.floor(c / 5) * 80 + Math.random() * 34, r: Math.random() * 360, d: i < dark, gone: false }));
  }
  S.moths = newMoths(.1);
  const pct = () => Math.round(S.moths.filter(m => m.d).length / N * 100);
  // tree bark drawing. Same random pattern each time (seeded) so it does not jump.
  function bark(kind) {
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const base = kind === 'dark' ? '#35312d' : '#bdb9a4', spots = kind === 'dark' ? ['#2a2623', '#403b35', '#2f2b27'] : ['#d8dbc6', '#a7ab8f', '#cfc9b3', '#e6e6d6'];
    let s = `<rect width="680" height="380" fill="${base}"/>`;
    for (let i = 0; i < 26; i++) s += `<path d="M${r() * 680} 0 C ${r() * 680} 120 ${r() * 680} 260 ${r() * 680} 380" stroke="${kind === 'dark' ? '#1d1a18' : '#8f8a76'}" stroke-width="${1 + r() * 3}" fill="none" opacity=".7"/>`;
    for (let i = 0; i < 160; i++) s += `<ellipse cx="${r() * 680}" cy="${r() * 380}" rx="${6 + r() * 22}" ry="${4 + r() * 12}" fill="${spots[Math.floor(r() * spots.length)]}" opacity="${.5 + r() * .5}"/>`;
    for (let i = 0; i < 500; i++) s += `<circle cx="${r() * 680}" cy="${r() * 380}" r="${.8 + r() * 1.6}" fill="${kind === 'dark' ? '#4a4540' : '#2e2b25'}" opacity=".55"/>`;
    return s;
  }
  // a moth: two pairs of wings and a body, speckled like the real moth
  const moth = (m, i) => { const w = m.d ? '#2b2724' : '#e9e5d6', sp = m.d ? '#4b4640' : '#2a2620';
    return `<g class="moth" data-i="${i}" transform="translate(${m.x.toFixed(0)} ${m.y.toFixed(0)}) rotate(${m.r.toFixed(0)}) scale(1.3)"><ellipse cx="-11" cy="-3" rx="15" ry="9" fill="${w}"/><ellipse cx="11" cy="-3" rx="15" ry="9" fill="${w}"/><ellipse cx="-8" cy="7" rx="9" ry="6" fill="${w}"/><ellipse cx="8" cy="7" rx="9" ry="6" fill="${w}"/>${[[-14, -5], [-6, -7], [-10, 2], [12, -5], [6, -8], [10, 2], [-18, -1], [17, -2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.7" fill="${sp}"/>`).join('')}<rect x="-2.2" y="-10" width="4.4" height="22" rx="2.2" fill="${m.d ? '#1c1916' : '#cfc9b6'}"/><circle r="22" fill="transparent"/></g>`; };
  let timer = 0;
  function tick() { S.secs = ((performance.now() - S.t0) / 1000).toFixed(1); const e = $('secs'); if (e) e.textContent = fill(T.secs, S.secs); }
  function chart() {
    return lineChart({ x: S.hist.map((_, i) => i + 1), series: [{ v: S.hist, color: KC.orange, dots: true }], ymin: 0, ymax: 100, yticks: [0, 25, 50, 75, 100], xmin: 1, xmax: Math.max(10, S.hist.length), xlab: L(T.chartX), ylab: L(T.chartY), h: 250,
      marks: S.eras.map((e, i) => i && S.eras[i] !== S.eras[i - 1] ? { at: i + .5, label: String(S.eras[i] + 1), color: KC.blue } : null).filter(Boolean), alt: L(T.chartY) });
  }
  // next generation: babies look like the survivors (20 moths again)
  function breed() {
    const live = S.moths.filter(m => !m.gone), p = live.filter(m => m.d).length / live.length;
    let pd = p; S.msg = null;
    if (pd === 0 && BARK[S.era] === 'dark') { pd = 1 / N; S.msg = info(() => L(T.mut)); }
    S.moths = newMoths(pd); S.gen++; S.hist.push(pct()); S.eras.push(S.era); S.caught = [0, 0]; S.phase = 'hunt'; S.t0 = 0; S.secs = 0;
  }
  // birds hunt on their own: moths that do not match the bark are eaten more often
  function autoRun() {
    let p = pct() / 100; const big = 400;
    for (let g = 0; g < 10; g++) {
      // chance to be eaten in one generation: the moth that does not match the bark is eaten more
      const eatLight = BARK[S.era] === 'dark' ? .45 : .12, eatDark = BARK[S.era] === 'dark' ? .12 : .45;
      let d = 0, l = 0; for (let i = 0; i < big; i++) { const isD = Math.random() < p; if (Math.random() > (isD ? eatDark : eatLight)) isD ? d++ : l++; }
      p = d / (d + l || 1); if (p === 0 && BARK[S.era] === 'dark') p = .01;
      S.hist.push(Math.round(p * 100)); S.eras.push(S.era); S.gen++;
    }
    S.moths = newMoths(p); S.caught = [0, 0]; S.phase = 'hunt'; S.t0 = 0;
  }
  VIEWS.moths = {
    short: T.short, blurb: T.blurb,
    pic: () => `<rect width="280" height="176" fill="#bdb9a4"/><g transform="translate(80 70) scale(1.6)">${moth({ x: 0, y: 0, r: 10, d: false })}</g><g transform="translate(190 110) scale(1.6)">${moth({ x: 0, y: 0, r: -20, d: true })}</g>`,
    stop() { clearInterval(timer); },
    render() {
      const nd = S.moths.filter(m => m.d).length, left = CATCH - S.caught[0] - S.caught[1];
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead) + ' ' + L(T.how))}
      <div class="row" role="group" aria-label="${L(T.short)}">${T.era.map((e, i) => B('era', i, L(e), { on: S.era === i })).join('')}</div>
      <p><b>${L(T.eraTxt[S.era])}</b></p>
      <div class="two"><div><div class="stage"><svg id="bark" viewBox="0 0 680 380" style="display:block;width:100%;height:auto;touch-action:manipulation;cursor:crosshair" aria-label="${esc(L(T.how))}">${bark(BARK[S.era])}${S.moths.map((m, i) => m.gone ? '' : moth(m, i)).join('')}</svg></div>
        <div class="row"><span class="pill">${L(T.gen)} ${S.gen}</span>${S.phase === 'hunt' ? `<span class="pill">${L(T.left)}: <b>${left}</b></span><span class="pill" id="secs">${fill(T.secs, S.secs)}</span>` : ''}</div>
        ${S.phase === 'hunt' ? `<p>${L(T.how)}</p>` : `${msg(ok(fill(T.caught, S.caught[0], S.caught[1])))}<div class="row">${B('breed', '', L(T.babies), { c: 'go' })}</div>`}
        ${msg(S.msg)}
        <div class="row">${B('auto', '', L(T.auto))}${B('reset', '', L(T.reset))}</div></div>
      <div><div class="card"><p class="big">${fill(T.now, N - nd, nd, Math.round(nd / N * 100))}</p>${chart()}</div>
        <div class="card"><h3>${L(T.realT)}</h3><p>${L(T.real)}</p><p class="small">${L(T.note)}</p>${readBtn(L(T.real))}</div></div></div>
      ${S.seen.size === 3 && S.hist.length >= 4 ? miniQ('m', Q, S.q) + `<div class="frame">${L(T.frame)}</div>` : ''}
      ${vocab(['variation', 'trait', 'camo', 'predator', 'natsel', 'generation'])}${labQs('moths')}`;
    },
    ready() {
      $('bark').addEventListener('pointerdown', e => {
        const g = e.target.closest('.moth'); if (!g || S.phase !== 'hunt') return;
        if (!S.t0) { S.t0 = performance.now(); clearInterval(timer); timer = setInterval(tick, 100); }
        const m = S.moths[+g.dataset.i]; if (m.gone) return; m.gone = true; S.caught[m.d ? 1 : 0]++;
        if (S.caught[0] + S.caught[1] >= CATCH) { clearInterval(timer); tick(); S.phase = 'done'; paint(); } else { g.remove(); const p = $('main').querySelector('.pill b'); if (p) p.textContent = CATCH - S.caught[0] - S.caught[1]; }
      });
    },
    act(a, v) {
      if (a === 'era') { S.era = +v; S.seen.add(S.era); S.moths = S.moths.map(m => ({ ...m, gone: false })); S.caught = [0, 0]; S.phase = 'hunt'; S.t0 = 0; S.secs = 0; S.msg = null; clearInterval(timer); }
      if (a === 'breed') breed();
      if (a === 'auto') { clearInterval(timer); autoRun(); S.msg = null; }
      if (a === 'reset') { clearInterval(timer); Object.assign(S, { era: 0, gen: 1, hist: [10], eras: [0], caught: [0, 0], phase: 'hunt', t0: 0, secs: 0, msg: null, q: { pick: null }, seen: new Set([0]) }); S.moths = newMoths(.1); }
      if (a === 'mini') { S.q.pick = +v.split(':')[1]; if (S.q.pick === 0) finish('moths'); }
      paint();
    }
  };
  window.MOTH = { moth, bark, Q };
}
