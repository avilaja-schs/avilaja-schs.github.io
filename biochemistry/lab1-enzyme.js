/* LAB 1 - ENZYME MODEL. The six steps match the "Enzyme Modeling Video Assignment". */
{
  const T = {
    lead: ['Watch one enzyme break sugars apart. Tap "Next step", or drag the sugar into the active site.', 'Mira cómo una enzima rompe azúcares. Toca "Siguiente paso" o arrastra el azúcar al sitio activo.', 'Xem một enzim cắt đường. Bấm "Bước tiếp" hoặc kéo đường vào trung tâm hoạt động.'],
    enz: ['Enzyme', 'Enzima', 'Enzim'], sug: ['Sugar (substrate)', 'Azúcar (sustrato)', 'Đường (cơ chất)'],
    next: ['Next step', 'Siguiente paso', 'Bước tiếp'], play: ['Play', 'Reproducir', 'Chạy'], pause: ['Pause', 'Pausar', 'Tạm dừng'], speed: ['Speed', 'Velocidad', 'Tốc độ'],
    slow: ['Slow', 'Lenta', 'Chậm'], norm: ['Normal', 'Normal', 'Vừa'], fast: ['Fast', 'Rápida', 'Nhanh'],
    n1: ['enzyme used', 'enzima usada', 'enzim đã dùng'], n2: ['sugars broken', 'azúcares rotos', 'đường đã bị cắt'], n3: ['products made', 'productos formados', 'sản phẩm tạo ra'],
    check: ['Your video must show', 'Tu video debe mostrar', 'Video của em phải có'],
    reuse: ['The enzyme used again (2 or more sugars)', 'La enzima usada otra vez (2 azúcares o más)', 'Enzim được dùng lại (2 đường trở lên)'],
    active: ['active site', 'sitio activo', 'trung tâm hoạt động'], product: ['product', 'producto', 'sản phẩm'], substrate: ['substrate', 'sustrato', 'cơ chất'], water: ['water', 'agua', 'nước'],
    nofit: ['It does not fit! {0} has a different shape, so {1} cannot break it. Each enzyme works on its own substrate.', '¡No encaja! {0} tiene otra forma, así que {1} no puede romperla. Cada enzima trabaja con su propio sustrato.', 'Không khớp! {0} có hình dạng khác nên {1} không cắt được. Mỗi enzim chỉ tác động lên cơ chất của nó.'],
    twice: ['The same enzyme broke 2 or more sugars. It was not used up. Enzymes are reusable!', 'La misma enzima rompió 2 azúcares o más. No se gastó. ¡Las enzimas son reutilizables!', 'Cùng một enzim đã cắt từ 2 đường trở lên. Nó không bị mất đi. Enzim dùng lại được!'],
    tryWrong: ['Now try a sugar that does not match the enzyme. What happens?', 'Ahora prueba un azúcar que no corresponde a la enzima. ¿Qué pasa?', 'Bây giờ thử loại đường không khớp với enzim. Điều gì xảy ra?']
  };
  const STEPS = [
    ['The enzyme by itself', 'La enzima sola', 'Enzim đứng một mình'],
    ['The substrate moves to the enzyme', 'El sustrato va hacia la enzima', 'Cơ chất đi tới enzim'],
    ['The substrate fits the active site', 'El sustrato encaja en el sitio activo', 'Cơ chất gắn vào trung tâm hoạt động'],
    ['The enzyme does its job', 'La enzima hace su trabajo', 'Enzim làm việc'],
    ['The products leave', 'Los productos salen', 'Sản phẩm rời đi'],
    ['The enzyme is ready again', 'La enzima está lista otra vez', 'Enzim sẵn sàng dùng tiếp']];
  const CAP = [
    ['This is {0}, an enzyme. The dip on top is the active site. It is empty.', 'Esta es {0}, una enzima. El hueco de arriba es el sitio activo. Está vacío.', 'Đây là {0}, một enzim. Chỗ lõm phía trên là trung tâm hoạt động. Nó đang trống.'],
    ['The substrate, {1}, moves toward the enzyme.', 'El sustrato, {1}, se mueve hacia la enzima.', 'Cơ chất, {1}, di chuyển tới enzim.'],
    ['{1} fits into the active site. The shapes match.', '{1} encaja en el sitio activo. Las formas coinciden.', '{1} gắn vào trung tâm hoạt động. Hình dạng khớp nhau.'],
    ['The enzyme helps water break the bond. One big sugar becomes two small sugars.', 'La enzima ayuda al agua a romper el enlace. Un azúcar grande se convierte en dos azúcares pequeños.', 'Enzim giúp nước cắt liên kết. Một đường lớn thành hai đường nhỏ.'],
    ['Two products leave: {2} and {3}.', 'Salen dos productos: {2} y {3}.', 'Hai sản phẩm rời đi: {2} và {3}.'],
    ['The enzyme did not change. It is ready for the next sugar.', 'La enzima no cambió. Está lista para el siguiente azúcar.', 'Enzim không thay đổi. Nó sẵn sàng cho đường tiếp theo.']];
  const N = { lactase: ['lactase', 'lactasa', 'lactaza'], sucrase: ['sucrase', 'sacarasa', 'sucraza'], lactose: ['Lactose (milk sugar)', 'Lactosa (azúcar de la leche)', 'Lactose (đường sữa)'], sucrose: ['Sucrose (table sugar)', 'Sacarosa (azúcar de mesa)', 'Sucrose (đường ăn)'],
    glu: ['glucose', 'glucosa', 'glucose'], gal: ['galactose', 'galactosa', 'galactose'], fru: ['fructose', 'fructosa', 'fructose'] };
  const FIT = { lactase: 'lactose', sucrase: 'sucrose' }, R = 46, CX = 400, PY = 262;
  const COL = { glu: '#f0b429', gal: '#e67e3c', fru: '#e0587d', lactase: '#8f6cc9', sucrase: '#4a9a8e' };
  const narrow = () => innerWidth < 600; // phones get a closer view so the words are big enough
  const S = { sec: 0, enz: 'lactase', sug: 'lactose', step: 0, n: 0, seen: new Set([0]), play: false, spd: 1, note: null, wrong: false, timer: 0 };
  const second = s => s === 'lactose' ? 'gal' : 'fru';
  // outline points of the right-hand sugar, as fractions of R around its own center
  const SH = { glu: [[1, 0], [.5, .87], [-.5, .87], [-1, 0], [-.5, -.87], [.5, -.87]], gal: [[1, 0], [.5, .87], [.25, .87], [0, 1.25], [-.25, .87], [-.5, .87], [-1, 0], [-.5, -.87], [.5, -.87]], fru: [[.95, .31], [0, 1], [-.95, .31], [-.59, -.81], [.59, -.81]] };
  const poly = (k, cx, cy, g = 0) => SH[k].map(([x, y]) => `${(cx + x * (R + g)).toFixed(1)},${(cy + y * (R + g)).toFixed(1)}`).join(' ');
  function pocket(k) { // active site = the lower outline of the sugar that fits, open at the top
    const g = 4, r = R + g, w = k === 'fru' ? .95 : 1;
    const left = [[-1, 0], [-.5, .87], [.5, .87], [1, 0]].map(([x, y]) => [CX - R + x * r, PY + y * r]);
    const right = (k === 'fru' ? [[-.95, .31], [0, 1], [.95, .31]] : [[-1, 0], [-.5, .87], [-.25, .87], [0, 1.27], [.25, .87], [.5, .87], [1, 0]]).map(([x, y]) => [CX + R * w + x * r, PY + y * r]);
    const mid = [...left.slice(0, 3), [CX, k === 'fru' ? PY + 16 : PY], ...right.slice(1)], a = mid[0][0], b = mid[mid.length - 1][0];
    return `M${a} 150V${mid[0][1]}` + mid.map(p => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('') + `V150`;
  }
  const sugarSvg = k => { const b = second(k), w = b === 'fru' ? .95 : 1; return `<g id="hA" class="mv"><polygon points="${poly('glu', -R, 0)}" fill="${COL.glu}" stroke="#1b1b1b" stroke-width="3"/><text x="${-R}" y="6" text-anchor="middle" font-size="17" style="fill:#1b1b1b">${L(N.glu)}</text></g><g id="hB" class="mv"><polygon points="${poly(b, R * w, 0)}" fill="${COL[b]}" stroke="#1b1b1b" stroke-width="3"/><text x="${R * w}" y="6" text-anchor="middle" font-size="16" style="fill:#1b1b1b">${L(N[b])}</text></g><path id="bond" d="M-9 0H9" stroke="#1b1b1b" stroke-width="7" stroke-linecap="round"/>`; };
  const capText = () => S.note ? L(S.note) : fill(CAP[S.step], L(N[S.enz]), L(N[S.sug]), L(N.glu), L(N[second(S.sug)])).replace(/^./, c => c.toUpperCase());
  const lab = (id, x, y, t, x2, y2) => `<g id="${id}" class="mv"><path d="M${x2} ${y2}L${x} ${y + 6}" stroke="var(--ink)" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="4" fill="var(--ink)"/><text x="${x}" y="${y}" text-anchor="middle" font-size="22" stroke="var(--stage)" stroke-width="6" paint-order="stroke">${t}</text></g>`;

  VIEWS.enzyme = {
    short: ['Enzyme model', 'Modelo de enzima', 'Mô hình enzim'],
    blurb: ['See a sugar fit into the active site and break apart. Then reuse the enzyme.', 'Mira cómo un azúcar encaja en el sitio activo y se rompe. Luego reutiliza la enzima.', 'Xem đường gắn vào trung tâm hoạt động và bị cắt. Sau đó dùng lại enzim.'],
    pic: () => `<path d="M50 175C40 90 95 75 118 88L118 100 140 100 151 119 173 119 184 100 195 119 217 119 228 100 240 88C270 78 318 95 306 175Z" transform="translate(-39 -2)" fill="#8f6cc9"/><g transform="translate(140 60)"><polygon points="0,0 -11,19 -33,19 -44,0 -33,-19 -11,-19" fill="#f0b429"/><polygon points="44,0 33,19 11,19 0,0 11,-19 33,-19" fill="#e67e3c"/></g>`,
    render() {
      const top = `<h2>${L(this.short)}</h2><div class="row">${EM.secs.map((t, i) => B('sec', i, L(t), { on: S.sec === i })).join('')}</div>`;
      if (S.sec) return top + manyView();
      const k = second(FIT[S.enz]);
      return top + `<p class="lead">${L(T.lead)}</p><div class="two"><div>
      <div class="row"><b>${L(T.enz)}:</b>${['lactase', 'sucrase'].map(e => B('enz', e, L(N[e]), { on: S.enz === e })).join('')}<b>${L(T.sug)}:</b>${['lactose', 'sucrose'].map(e => B('sug', e, L(N[e]), { on: S.sug === e })).join('')}</div>
      <div class="stage"><svg id="ez" viewBox="${narrow() ? '190 0 420 450' : '80 0 640 450'}" role="img" aria-label="${L(this.short)}">
      <g id="enzG" class="mv" style="transform-origin:400px 330px"><path d="M215 330C205 240 235 212 292 214H508C566 212 596 240 586 330C580 412 520 442 400 442S222 412 215 330Z" fill="${COL[S.enz]}" stroke="#241a35" stroke-width="4"/>
      <path d="${pocket(k)}" fill="var(--stage)"/><path d="${pocket(k).replace(/150/g, '214')}" fill="none" stroke="#241a35" stroke-width="4" stroke-linejoin="round"/>
      <text x="400" y="404" text-anchor="middle" font-size="27" style="fill:#fff" stroke="#241a35" stroke-width="5" paint-order="stroke">${L(N[S.enz])}</text></g>
      <g id="sug" class="mv"><rect x="-105" y="-58" width="210" height="126" fill="transparent"/>${sugarSvg(S.sug)}</g>
      <g id="wat" class="mv"><circle r="15" fill="#e0433b" stroke="#1b1b1b" stroke-width="2"/><circle cx="-14" cy="11" r="9" fill="#fff" stroke="#1b1b1b" stroke-width="2"/><circle cx="14" cy="11" r="9" fill="#fff" stroke="#1b1b1b" stroke-width="2"/><text x="0" y="-24" text-anchor="middle" font-size="19">${L(T.water)} H₂O</text></g>
      ${lab('lA', 400, 130, L(T.active), 368, 262)}${lab('lS', narrow() ? 540 : 610, 30, L(T.substrate), 480, 78)}${lab('lP1', narrow() ? 254 : 154, 56, L(T.product), narrow() ? 254 : 154, 86)}${lab('lP2', narrow() ? 546 : 646, 56, L(T.product), narrow() ? 546 : 646, 86)}
      </svg><div class="cap" id="cap" aria-live="polite"></div></div>
      <div class="row">${B('next', '', L(T.next), { c: 'go' })}${B('play', '', '')}<b>${L(T.speed)}:</b>${[[.55, T.slow], [1, T.norm], [1.8, T.fast]].map(([v, t]) => B('spd', v, L(t), { on: S.spd === v })).join('')}<span id="rd"></span></div>
      <p class="small">${L(W.model)}</p></div>
      <div><div class="card nums"><div><b>1</b>${L(T.n1)}</div><div><b id="c1"></b>${L(T.n2)}</div><div><b id="c2"></b>${L(T.n3)}</div></div>
      <div class="card"><h3>${L(T.check)}</h3><ol class="steps" id="six"></ol></div>
      <div id="tip"></div>${vocab(['enzyme', 'substrate', 'active', 'product', 'reusable'])}${labQs('enzyme')}</div></div>`;
    },
    ready() { if (S.sec) { EMS.attach('emC'); EMS.graph.attach('emG'); EMS.h = ''; EMS.say(); return; } this.update(); this.drag(); },
    slide(k, v) { manySlide(k, v); },
    update() {
      const s = S.step, out = narrow() ? 100 : 200, set = (id, x, y, o = 1) => { const g = $(id); g.style.transform = `translate(${x}px,${y}px)`; g.style.opacity = o; };
      $('ez').style.setProperty('--spd', 1.1 / S.spd + 's');
      if (S.wrong) { set('sug', CX, 128); set('hA', 0, 0); set('hB', 0, 0); }
      else { set('sug', CX, [-90, 92, PY, PY, PY, -90][s], s === 0 || s === 5 ? 0 : 1); const d = s === 3 ? 4 : 0; set('hA', s === 4 ? -out : -d, s === 4 ? -135 : 0); set('hB', s === 4 ? out : d, s === 4 ? -135 : 0); }
      $('bond').style.opacity = s >= 3 && !S.wrong ? 0 : 1;
      set('wat', s === 3 ? CX : 640, s === 3 ? 172 : 150, s === 3 && !S.wrong ? 1 : 0);
      $('enzG').style.transform = s === 3 && !S.wrong ? 'scale(.97,1.02)' : 'none';
      set('lA', 0, 0, (s === 0 || s === 5) && !S.wrong ? 1 : 0); set('lS', 0, 0, s === 1 && !S.wrong ? 1 : 0); set('lP1', 0, 0, s === 4 ? 1 : 0); set('lP2', 0, 0, s === 4 ? 1 : 0);
      $('cap').textContent = capText(); $('rd').innerHTML = readBtn(capText()); $('c1').textContent = S.n; $('c2').textContent = S.n * 2;
      const pb = document.querySelector('[data-a=play]'); pb.textContent = L(S.play ? T.pause : T.play); pb.disabled = FIT[S.enz] !== S.sug;
      $('six').innerHTML = STEPS.map((t, i) => `<li class="${i === s && !S.wrong ? 'now ' : ''}${S.seen.has(i) ? 'ok' : ''}">${L(t)}</li>`).join('') + `<li class="${S.n > 1 ? 'ok' : ''}">${L(T.reuse)}</li>`;
      $('tip').innerHTML = S.n > 1 ? msg(ok(L(T.twice))) + msg(info(L(T.tryWrong))) : '';
    },
    adv() {
      if (FIT[S.enz] !== S.sug) { S.wrong = true; S.note = [0, 1, 2].map(i => T.nofit[i].replace('{0}', N[S.sug][i]).replace('{1}', N[S.enz][i])); return this.update(); }
      S.note = null; S.wrong = false; S.step = S.step === 5 ? 1 : S.step + 1; S.seen.add(S.step); if (S.step === 4) S.n++; if (S.n > 1 && S.seen.size === 6) finish('enzyme'); this.update();
    },
    tick() { clearTimeout(S.timer); if (S.play) S.timer = setTimeout(() => { if (view !== 'enzyme' || S.sec) return; this.adv(); this.tick(); }, 2300 / S.spd); },
    stop() { S.play = false; clearTimeout(S.timer); },
    act(a, v) {
      if (a === 'sec') { this.stop(); S.sec = +v; return paint(); }
      if (S.sec) { manyAct(a); return paint(); }
      if (a === 'next') { this.stop(); return this.adv(); }
      if (a === 'play') { S.play = !S.play; if (S.play) this.adv(); this.tick(); return this.update(); }
      if (a === 'spd') S.spd = +v;
      if (a === 'enz' || a === 'sug') { this.stop(); S[a] = v; S.step = a === 'sug' ? 1 : 0; S.note = null; S.wrong = false; if (a === 'enz') { S.sug = FIT[v]; S.n = 0; S.seen = new Set([0]); } }
      paint(); if (a === 'spd') this.tick();
    },
    drag() { // drag the sugar with a finger or mouse; letting go near the active site drops it in
      const g = $('sug'), svg = $('ez'); let on = false, y = 0, x = 0;
      const pt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); x = p.x; y = p.y; };
      g.addEventListener('pointerdown', e => { if (S.step !== 1) return; this.stop(); on = true; g.setPointerCapture(e.pointerId); g.classList.add('drag'); });
      g.addEventListener('pointermove', e => { if (!on) return; pt(e); g.style.transform = `translate(${x}px,${y}px)`; });
      const up = () => { if (!on) return; on = false; g.classList.remove('drag'); if (Math.abs(x - CX) < 95 && y > 140) this.adv(); else this.update(); };
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    }
  };
}
