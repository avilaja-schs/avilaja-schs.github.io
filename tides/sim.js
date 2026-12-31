/* LAB 4 - EARTH, MOON AND TIDES SIMULATOR
   Top-down view from above the North Pole. The sun stays on the left; Earth spins; the moon orbits.
   The blue water shape is the simple "pull" model (moon + sun bulges). The graph is the REAL NOAA tide for the chosen place.
   Moon and sun positions: low-precision formulas from the Astronomical Almanac (good to about 1 degree).
   Real tides: NOAA high/low predictions (live, or the saved copy in simdata.js), joined with the standard cosine curve. */
Object.assign(VOCAB, {
  bulge: [['Tidal bulge', 'Abultamiento de marea', 'Phần nước phình do thủy triều'], ['The ocean is pulled into two bulges: one facing the moon and one on the opposite side. Places inside a bulge have high tide.', 'El océano forma dos abultamientos: uno hacia la luna y otro del lado opuesto. Los lugares dentro de un abultamiento tienen marea alta.', 'Đại dương bị kéo thành hai chỗ phình: một phía hướng mặt trăng và một ở phía đối diện. Nơi nằm trong chỗ phình có triều cao.']],
  lunarday: [['Lunar day', 'Día lunar', 'Ngày âm (ngày mặt trăng)'], ['About 24 hours 50 minutes: the time for a place on Earth to come back under the moon. That is why tides are about 50 minutes later each day.', 'Unas 24 horas y 50 minutos: lo que tarda un lugar de la Tierra en volver a quedar bajo la luna. Por eso las mareas llegan unos 50 minutos más tarde cada día.', 'Khoảng 24 giờ 50 phút: thời gian để một nơi trên Trái Đất trở lại ngay dưới mặt trăng. Vì vậy thủy triều đến muộn hơn khoảng 50 phút mỗi ngày.']],
  diurnal: [['Diurnal / semidiurnal / mixed', 'Diurna / semidiurna / mixta', 'Nhật triều / bán nhật triều / hỗn hợp'], ['Diurnal: 1 high tide a day. Semidiurnal: 2 equal highs. Mixed: 2 highs of different heights (California).', 'Diurna: 1 marea alta al día. Semidiurna: 2 altas iguales. Mixta: 2 altas de alturas diferentes (California).', 'Nhật triều: 1 lần triều cao mỗi ngày. Bán nhật triều: 2 lần cao bằng nhau. Hỗn hợp: 2 lần cao khác nhau (California).']]
});
{
  ORDER.push('sim');
  const RAD = Math.PI / 180, nrm = a => ((a % 360) + 360) % 360, E0 = Date.UTC(2027, 0, 1);
  // places: NOAA station id, latitude, longitude, time zone
  const PL = [
    { id: '9413450', n: ['Monterey', 'Monterey', 'Monterey'], lat: 36.609, lon: -121.891, tz: 'America/Los_Angeles' },
    { id: '9413745', n: ['Santa Cruz', 'Santa Cruz', 'Santa Cruz'], lat: 36.958, lon: -122.017, tz: 'America/Los_Angeles' },
    { id: '9414290', n: ['San Francisco (Golden Gate)', 'San Francisco (Golden Gate)', 'San Francisco (Cầu Cổng Vàng)'], lat: 37.806, lon: -122.466, tz: 'America/Los_Angeles' },
    { id: '8729840', n: ['Pensacola, Florida', 'Pensacola, Florida', 'Pensacola, Florida'], lat: 30.404, lon: -87.211, tz: 'America/Chicago', far: 1 },
    { id: '9455920', n: ['Anchorage, Alaska', 'Anchorage, Alaska', 'Anchorage, Alaska'], lat: 61.238, lon: -149.890, tz: 'America/Anchorage', far: 2 }];
  const T = {
    short: ['Earth, Moon and Tides', 'Tierra, Luna y mareas', 'Trái Đất, Mặt Trăng và thủy triều'], blurb: ['Spin the Earth. Watch the moon pull the tides.', 'Gira la Tierra. Mira cómo la luna jala las mareas.', 'Quay Trái Đất. Xem mặt trăng kéo thủy triều.'],
    lead: ['We are looking down on Earth from above the North Pole. The sun is to the left. Earth spins once a day, and the moon goes around Earth about once a month. The pin is your place. The graph shows the REAL tide there from NOAA.', 'Miramos la Tierra desde arriba del Polo Norte. El sol está a la izquierda. La Tierra gira una vez al día y la luna da la vuelta a la Tierra más o menos una vez al mes. El alfiler es tu lugar. La gráfica muestra la marea REAL de ese lugar según NOAA.', 'Chúng ta nhìn Trái Đất từ phía trên Bắc Cực. Mặt trời ở bên trái. Trái Đất tự quay mỗi ngày một vòng, và mặt trăng quay quanh Trái Đất khoảng mỗi tháng một vòng. Cây ghim là nơi em chọn. Đồ thị cho thấy thủy triều THẬT ở đó theo NOAA.'],
    place: ['Place', 'Lugar', 'Địa điểm'], play: ['▶ Play', '▶ Reproducir', '▶ Chạy'], pause: ['❚❚ Pause', '❚❚ Pausa', '❚❚ Dừng'], speed: ['Speed', 'Velocidad', 'Tốc độ'],
    sp: [['1 hour / second', '1 hora / segundo', '1 giờ / giây'], ['4 hours / second', '4 horas / segundo', '4 giờ / giây'], ['1 day / second', '1 día / segundo', '1 ngày / giây']],
    jump: ['Jump to', 'Ir a', 'Đến'], now: ['Now', 'Ahora', 'Bây giờ'], jn: { new: ['New moon', 'Luna nueva', 'Trăng mới'], first: ['First quarter', 'Cuarto creciente', 'Thượng huyền'], full: ['Full moon', 'Luna llena', 'Trăng tròn'], third: ['Third quarter', 'Cuarto menguante', 'Hạ huyền'] },
    hr: ['+1 hour', '+1 hora', '+1 giờ'], hrb: ['−1 hour', '−1 hora', '−1 giờ'], day: ['+1 day', '+1 día', '+1 ngày'],
    localTime: ['Time in {0}', 'Hora en {0}', 'Giờ ở {0}'], tideNow: ['Real tide now', 'Marea real ahora', 'Thủy triều thật lúc này'], rising: ['rising ↑', 'subiendo ↑', 'đang lên ↑'], falling: ['falling ↓', 'bajando ↓', 'đang xuống ↓'],
    nextT: ['Next {0}: {1} ({2})', 'Próxima {0}: {1} ({2})', '{0} tiếp theo: {1} ({2})'], high: ['high tide', 'marea alta', 'triều cao'], low: ['low tide', 'marea baja', 'triều thấp'],
    moonPos: ['Moon', 'Luna', 'Mặt trăng'], mp: { over: ['overhead (highest in the sky)', 'arriba (lo más alto en el cielo)', 'trên đỉnh đầu (cao nhất trên trời)'], under: ['on the opposite side of Earth', 'del otro lado de la Tierra', 'ở phía bên kia Trái Đất'], rise: ['rising in the east', 'saliendo por el este', 'đang mọc ở phía đông'], set: ['setting in the west', 'poniéndose por el oeste', 'đang lặn ở phía tây'] },
    phase: ['Moon phase', 'Fase lunar', 'Pha mặt trăng'], ph: [['New moon', 'Luna nueva', 'Trăng mới'], ['Waxing crescent', 'Creciente', 'Trăng lưỡi liềm đầu tháng'], ['First quarter', 'Cuarto creciente', 'Trăng thượng huyền'], ['Waxing gibbous', 'Gibosa creciente', 'Trăng khuyết đầu tháng'], ['Full moon', 'Luna llena', 'Trăng tròn'], ['Waning gibbous', 'Gibosa menguante', 'Trăng khuyết cuối tháng'], ['Third quarter', 'Cuarto menguante', 'Trăng hạ huyền'], ['Waning crescent', 'Menguante', 'Trăng lưỡi liềm cuối tháng']],
    spring: ['Sun and moon lined up: bulges add together → spring tides (big range)', 'Sol y luna alineados: los abultamientos se suman → mareas vivas (rango grande)', 'Mặt trời và mặt trăng thẳng hàng: chỗ phình cộng lại → triều cường (biên độ lớn)'], neap: ['Sun and moon at a right angle: bulges partly cancel → neap tides (small range)', 'Sol y luna en ángulo recto: los abultamientos se cancelan en parte → mareas muertas (rango pequeño)', 'Mặt trời và mặt trăng vuông góc: chỗ phình triệt tiêu một phần → triều kém (biên độ nhỏ)'], between: ['In between spring and neap', 'Entre marea viva y muerta', 'Giữa triều cường và triều kém'],
    chartY: ['Tide (feet)', 'Marea (pies)', 'Thủy triều (feet)'], chartX: ['Hours ({0} time)', 'Horas (hora de {0})', 'Giờ (giờ {0})'], transit: ['moon overhead', 'luna arriba', 'trăng trên đỉnh'],
    lag: ['At {0}, the high tide usually comes about {1} hours after the moon is overhead (average this month). The water needs time to move around the continents and ocean basins, so tides never line up exactly with the moon.', 'En {0}, la marea alta suele llegar unas {1} horas después de que la luna está arriba (promedio de este mes). El agua tarda en moverse alrededor de los continentes y las cuencas oceánicas, así que las mareas nunca coinciden exactamente con la luna.', 'Ở {0}, triều cao thường đến khoảng {1} giờ sau khi mặt trăng ở trên đỉnh (trung bình tháng này). Nước cần thời gian di chuyển quanh các lục địa và lòng đại dương, nên thủy triều không bao giờ khớp hoàn toàn với mặt trăng.'],
    far: { 1: ['Pensacola usually gets just ONE high tide a day (a diurnal tide), and the range is small, about 1–2 feet. The shape of the Gulf of Mexico changes how the water sloshes.', 'Pensacola casi siempre tiene solo UNA marea alta al día (marea diurna), y el rango es pequeño, de 1 a 2 pies. La forma del Golfo de México cambia cómo se mueve el agua.', 'Pensacola thường chỉ có MỘT lần triều cao mỗi ngày (nhật triều), và biên độ nhỏ, khoảng 1–2 feet. Hình dạng Vịnh Mexico làm thay đổi cách nước dao động.'],
      2: ['Anchorage sits at the end of Cook Inlet, a long funnel-shaped bay. The funnel squeezes the tide, so the range can be about 30 feet, one of the biggest in the United States.', 'Anchorage está al final de Cook Inlet, una bahía larga con forma de embudo. El embudo aprieta la marea, así que el rango puede ser de unos 30 pies, uno de los más grandes de Estados Unidos.', 'Anchorage nằm cuối vịnh Cook, một vịnh dài hình phễu. Hình phễu ép thủy triều nên biên độ có thể khoảng 30 feet, một trong những mức lớn nhất ở Hoa Kỳ.'] },
    model: ['Not to scale: the moon is really about 30 Earths away, and the sun is much farther. The water bulges are drawn much bigger than real so you can see them.', 'No está a escala: la luna está a unas 30 Tierras de distancia y el sol mucho más lejos. Los abultamientos están dibujados mucho más grandes para que se vean.', 'Không theo tỉ lệ: mặt trăng thật ra cách xa khoảng 30 lần đường kính Trái Đất, còn mặt trời xa hơn nhiều. Chỗ phình nước được vẽ to hơn thật rất nhiều để dễ thấy.'],
    sun: ['Sunlight', 'Luz del sol', 'Ánh nắng'], live: ['Live NOAA data', 'Datos en vivo de NOAA', 'Dữ liệu NOAA trực tiếp'], saved: ['Saved NOAA data (Jan–Jun 2027)', 'Datos guardados de NOAA (ene–jun 2027)', 'Dữ liệu NOAA đã lưu (tháng 1–6/2027)'],
    predT: ['Predict, then check', 'Predice y luego comprueba', 'Dự đoán rồi kiểm tra'], show: ['Show me', 'Muéstrame', 'Cho em xem'], next: ['Next question', 'Siguiente pregunta', 'Câu tiếp theo']
  };
  /* ---- the sky: moon and sun positions ---- */
  function astro(ms) {
    const d = ms / 864e5 + 2440587.5 - 2451545.0, e = 23.4397 * RAD;
    const Lm = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d;
    const lam = (Lm + 6.289 * Math.sin(M * RAD)) * RAD, bet = 5.128 * Math.sin(F * RAD) * RAD;
    const mRA = nrm(Math.atan2(Math.sin(lam) * Math.cos(e) - Math.tan(bet) * Math.sin(e), Math.cos(lam)) / RAD);
    const g = (357.529 + .98560028 * d) * RAD, ls = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD;
    const sRA = nrm(Math.atan2(Math.cos(e) * Math.sin(ls), Math.cos(ls)) / RAD);
    return { mRA, sRA, gmst: nrm(280.46061837 + 360.98564736629 * d), elong: nrm(lam / RAD - ls / RAD) };
  }
  const hourAngle = (a, lon) => ((a.gmst + lon - a.mRA) % 360 + 540) % 360 - 180; // 0 = moon overhead
  /* ---- tide data: [time ms, feet, high?] for each place ---- */
  const DATA = {}, LIVE = {};
  PL.forEach(p => { DATA[p.id] = SIM_SNAP[p.id].map(r => [E0 + r[0] * 6e4, r[1] / 100, r[2] === 1]); });
  async function loadLivePlace(p) {
    if (LIVE[p.id] !== undefined) return; LIVE[p.id] = false;
    try {
      const f = d => d.toISOString().slice(0, 10).replace(/-/g, ''), a = new Date(Date.now() - 3 * 864e5), b = new Date(Date.now() + 45 * 864e5);
      const r = await fetch(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=${p.id}&datum=MLLW&units=english&time_zone=gmt&format=json&application=avilasci_school&product=predictions&interval=hilo&begin_date=${f(a)}&end_date=${f(b)}`);
      const j = await r.json(); if (!j.predictions) throw 0;
      DATA[p.id] = j.predictions.map(q => [Date.parse(q.t.replace(' ', 'T') + 'Z'), +(+q.v).toFixed(2), q.type === 'H']); LIVE[p.id] = true;
      if (S.place === p && S.wantNow) { S.t = Date.now(); S.wantNow = false; }
      if (view === 'sim') paint();
    } catch (e) { LIVE[p.id] = false; }
  }
  const rng = id => [DATA[id][0][0], DATA[id][DATA[id].length - 1][0]];
  function tideAt(id, ms) { const h = DATA[id]; let lo = 0, hi = h.length - 1; if (ms <= h[0][0]) return h[0][1]; if (ms >= h[hi][0]) return h[hi][1];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (h[m][0] <= ms) lo = m; else hi = m; }
    const a = h[lo], b = h[hi], f = (1 - Math.cos(Math.PI * (ms - a[0]) / (b[0] - a[0]))) / 2; return a[1] + (b[1] - a[1]) * f; }
  const nextTide = (id, ms) => DATA[id].find(x => x[0] > ms);
  // average hours from moon overhead to the next high tide, over 30 days around now (computed from the data, not a textbook number)
  function avgLag(p, ms) { const out = []; let prev = null;
    for (let t = ms - 15 * 864e5; t < ms + 15 * 864e5; t += 6e5) { const H = hourAngle(astro(t), p.lon); if (prev !== null && prev < 0 && H >= 0) { const hi = DATA[p.id].find(x => x[2] && x[0] > t); if (hi && hi[0] - t < 14 * 36e5) out.push((hi[0] - t) / 36e5); } prev = H; }
    return out.length ? out.reduce((a, b) => a + b, 0) / out.length : null; }
  /* ---- state ---- */
  const S = { place: PL[0], t: null, playing: false, speed: 0, raf: 0, last: 0, q: 0, ans: null, wantNow: true };
  const SPEEDS = [1, 4, 24]; // simulated hours per real second
  function clampT() { const [a, b] = rng(S.place.id); if (S.t == null) S.t = Math.min(Math.max(Date.now(), a), b); S.t = Math.min(Math.max(S.t, a), b); }
  const fmt = (ms, o) => new Date(ms).toLocaleString(LOC(), Object.assign({ timeZone: S.place.tz }, o));
  function nextPhase(k) { // find the next time the moon reaches this phase (elongation 0/90/180/270)
    const target = { new: 0, first: 90, full: 180, third: 270 }[k]; let t = S.t + 36e5, prev = nrm(astro(t).elong - target + 180) - 180;
    for (let i = 0; i < 24 * 32; i++) { t += 36e5; const d = nrm(astro(t).elong - target + 180) - 180; if (prev < 0 && d >= 0) return t; prev = d; }
    return S.t; }
  /* ---- drawing ---- */
  function scene() {
    const a = astro(S.t), p = S.place, W = 520, H = 420, cx = 300, cy = 210, R = 62;
    const scr = ra => (180 + ra - a.sRA) * RAD;  // sun is always on the left (angle 180)
    const pt = (ang, r) => [cx + r * Math.cos(ang), cy - r * Math.sin(ang)];
    const th_m = scr(a.mRA), th_s = scr(a.sRA), th_p = scr(a.gmst + p.lon);
    // simple model water shape: moon bulge + sun bulge (sun's pull on tides is about 46% of the moon's)
    let d = ''; for (let i = 0; i <= 180; i++) { const th = i / 180 * 2 * Math.PI, r = R + 9 + 15 * Math.cos(2 * (th - th_m)) + 7 * Math.cos(2 * (th - th_s)), [x, y] = pt(th, r); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    const [mx, my] = pt(th_m, 175), [px, py] = pt(th_p, R * Math.cos(p.lat * RAD)), [ex, ey] = pt(th_p, R + 40);
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;background:#0b1026;border-radius:12px" role="img" aria-label="${esc(L(T.short))}">`;
    s += [...Array(40)].map((_, i) => `<circle cx="${(i * 131) % W}" cy="${(i * 71) % H}" r="${1 + i % 2 * .6}" fill="#fff" opacity=".6"/>`).join('');
    s += `<g><circle cx="-60" cy="${cy}" r="110" fill="#ffd23f"/>${[-60, -30, 0, 30, 60].map(o => `<path d="M60 ${cy + o} h40" stroke="#ffd23f" stroke-width="3" marker-end="url(#sar)"/>`).join('')}<text x="12" y="${cy + 92}" font-size="15" font-weight="800" fill="#ffd23f">${esc(L(T.sun))}</text></g>`;
    s += `<defs><marker id="sar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd23f"/></marker><clipPath id="nightc"><rect x="${cx}" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
    s += `<circle cx="${cx}" cy="${cy}" r="175" fill="none" stroke="#56607a" stroke-dasharray="4 6"/>`;
    s += `<path d="${d}z" fill="#3b8fd6" opacity=".55"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#2e8b57"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#000" opacity=".45" clip-path="url(#nightc)"/><circle cx="${cx}" cy="${cy}" r="5" fill="#fff"/>`;
    s += `<path d="M${cx} ${cy} L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#ffd23f" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" fill="#e8463b" stroke="#fff" stroke-width="2.5"/>`;
    s += `<text x="${ex.toFixed(1)}" y="${(ey + (ey > cy ? 16 : -6)).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${esc(L(p.n).split(' (')[0].split(',')[0])}</text>`;
    // the half of the moon facing the sun (left) is always lit; from Earth we see part of that lit half = the phase
    s += `<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})"><circle r="16" fill="#3a3a3a"/><path d="M0 -16 A16 16 0 0 0 0 16z" fill="#eee"/><circle r="16" fill="none" stroke="#bbb"/></g>`;
    s += `<text x="${mx.toFixed(1)}" y="${(my + 32).toFixed(1)}" text-anchor="middle" font-size="13" fill="#ddd">${esc(L(T.moonPos))}</text>`;
    s += `<text x="${W - 8}" y="${H - 10}" text-anchor="end" font-size="12" fill="#9aa">N ↑ ${esc(L(['view from above the North Pole', 'vista desde arriba del Polo Norte', 'nhìn từ trên Bắc Cực']))}</text>`;
    return s + '</svg>';
  }
  function readouts() {
    const a = astro(S.t), p = S.place, h = tideAt(p.id, S.t), up = tideAt(p.id, S.t + 6e5) > h, nx = nextTide(p.id, S.t), Hm = hourAngle(a, p.lon);
    const mpos = Math.abs(Hm) < 20 ? T.mp.over : Math.abs(Hm) > 160 ? T.mp.under : Hm < 0 ? T.mp.rise : T.mp.set, ph = T.ph[Math.round(a.elong / 45) % 8];
    const sep = Math.abs(((a.elong + 90) % 180) - 90), sp = sep < 25 ? T.spring : sep > 65 ? T.neap : T.between;
    return `<p class="big">${fill(T.localTime, L(p.n).split(' (')[0])}: ${fmt(S.t, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
      <p class="big">${L(T.tideNow)}: ${ft(h)} <span class="pill">${L(up ? T.rising : T.falling)}</span></p>
      ${nx ? `<p>${fill(T.nextT, L(nx[2] ? T.high : T.low), fmt(nx[0], { hour: 'numeric', minute: '2-digit' }), ft(nx[1]))}</p>` : ''}
      <p><b>${L(T.moonPos)}:</b> ${L(mpos)} · <b>${L(T.phase)}:</b> ${moonIcon(['new', 'new', 'first', 'full', 'full', 'full', 'third', 'new'][Math.round(a.elong / 45) % 8])} ${L(ph)}</p><p class="small">${L(sp)}</p>`;
  }
  function chart() {
    const p = S.place, start = S.t - 18 * 36e5, n = 49, xs = [...Array(n)].map((_, i) => i), v = xs.map(i => +tideAt(p.id, start + i * 36e5).toFixed(2));
    const marks = []; let prev = null; for (let t = start; t < start + 48 * 36e5; t += 6e5) { const H = hourAngle(astro(t), p.lon); if (prev !== null && prev < 0 && H >= 0) marks.push({ at: (t - start) / 36e5, label: '☽ ' + L(T.transit), color: '#6a3fa0' }); prev = H; }
    const lo = Math.min(...v), hi = Math.max(...v);
    return lineChart({ x: xs, series: [{ v, color: KC.blue }], points: [{ x: 18, y: +tideAt(p.id, S.t).toFixed(2), color: '#e8463b' }], marks, ymin: Math.floor(lo - 1), ymax: Math.ceil(hi + 1), h: 250,
      xticks: [0, 6, 12, 18, 24, 30, 36, 42, 48].map(i => ({ at: i, label: fmt(start + i * 36e5, { hour: 'numeric' }) })), xlab: fill(T.chartX, L(p.n).split(' (')[0].split(',')[0]), ylab: L(T.chartY), alt: L(T.chartY) });
  }
  // fast refresh while playing: redraw only the picture, numbers and graph (not the buttons)
  function refresh() { const a = $('simScene'), b = $('simRead'), c = $('simChart'); if (a) a.innerHTML = scene(); if (b) b.innerHTML = readouts(); if (c) c.innerHTML = chart(); }
  function loop(ts) {
    if (!S.playing) return; if (!S.last) S.last = ts;
    const dt = (ts - S.last) / 1000; if (dt >= 1 / 15) { S.last = ts; S.t += dt * SPEEDS[S.speed] * 36e5; const [, b] = rng(S.place.id); if (S.t >= b) { S.t = b; S.playing = false; paint(); return; } refresh(); }
    S.raf = requestAnimationFrame(loop);
  }
  /* ---- predict, then check ---- */
  const PQ = [
    { p: ['Jump to a FULL moon. Will the tide range that day be big or small?', 'Ve a una luna LLENA. ¿El rango de marea ese día será grande o pequeño?', 'Đến ngày trăng TRÒN. Biên độ triều hôm đó lớn hay nhỏ?'], o: [['Big (spring tide)', 'Grande (marea viva)', 'Lớn (triều cường)'], ['Small (neap tide)', 'Pequeño (marea muerta)', 'Nhỏ (triều kém)']], go: () => { S.t = nextPhase('full'); }, w: ['Sun, moon and Earth line up, so the bulges add together.', 'El sol, la luna y la Tierra se alinean, así que los abultamientos se suman.', 'Mặt trời, mặt trăng và Trái Đất thẳng hàng nên chỗ phình cộng lại.'] },
    { p: ['Jump to a FIRST QUARTER moon. Big or small tide range?', 'Ve a un CUARTO CRECIENTE. ¿Rango grande o pequeño?', 'Đến ngày trăng THƯỢNG HUYỀN. Biên độ lớn hay nhỏ?'], o: [['Small (neap tide)', 'Pequeño (marea muerta)', 'Nhỏ (triều kém)'], ['Big (spring tide)', 'Grande (marea viva)', 'Lớn (triều cường)']], go: () => { S.t = nextPhase('first'); }, w: ['The sun pulls at a right angle to the moon, so the bulges partly cancel.', 'El sol jala en ángulo recto con la luna, así que los abultamientos se cancelan en parte.', 'Mặt trời kéo vuông góc với mặt trăng nên chỗ phình triệt tiêu một phần.'] },
    { p: ['Earth has 2 bulges. About how many high tides does Monterey get in one day?', 'La Tierra tiene 2 abultamientos. ¿Cuántas mareas altas tiene Monterey en un día?', 'Trái Đất có 2 chỗ phình. Monterey có khoảng mấy lần triều cao mỗi ngày?'], o: [['2', '2', '2'], ['1', '1', '1'], ['4', '4', '4']], go: () => { S.place = PL[0]; clampT(); S.speed = 1; S.playing = true; }, w: ['Monterey spins through both bulges each lunar day (24 h 50 min).', 'Monterey pasa por los dos abultamientos cada día lunar (24 h 50 min).', 'Monterey đi qua cả hai chỗ phình mỗi ngày âm (24 giờ 50 phút).'] },
    { p: ['Is high tide in Monterey exactly when the moon is overhead?', '¿La marea alta en Monterey es justo cuando la luna está arriba?', 'Triều cao ở Monterey có đúng lúc mặt trăng trên đỉnh không?'], o: [['No, it comes hours later', 'No, llega horas después', 'Không, nó đến sau vài giờ'], ['Yes, exactly at the same time', 'Sí, exactamente a la misma hora', 'Có, đúng cùng lúc']], go: () => { S.place = PL[0]; clampT(); }, w: ['Look at the purple "moon overhead" lines on the graph: the high tide comes later. Water takes time to move around continents.', 'Mira las líneas moradas de "luna arriba" en la gráfica: la marea alta llega después. El agua tarda en moverse alrededor de los continentes.', 'Xem các đường tím "trăng trên đỉnh" trên đồ thị: triều cao đến sau. Nước cần thời gian di chuyển quanh các lục địa.'] },
    { p: ['Pick Pensacola, Florida. How many high tides a day there?', 'Elige Pensacola, Florida. ¿Cuántas mareas altas al día hay allí?', 'Chọn Pensacola, Florida. Ở đó có mấy lần triều cao mỗi ngày?'], o: [['Usually 1', 'Normalmente 1', 'Thường là 1'], ['Always 2', 'Siempre 2', 'Luôn là 2'], ['None', 'Ninguna', 'Không có']], go: () => { S.place = PL[3]; loadLivePlace(PL[3]); clampT(); }, w: ['The Gulf of Mexico\'s shape gives Pensacola a diurnal tide: one high, one low each day.', 'La forma del Golfo de México le da a Pensacola una marea diurna: una alta y una baja al día.', 'Hình dạng Vịnh Mexico cho Pensacola nhật triều: một lần cao, một lần thấp mỗi ngày.'] },
    { p: ['Pick Anchorage, Alaska. Is its tide range bigger or smaller than Monterey\'s?', 'Elige Anchorage, Alaska. ¿Su rango de marea es mayor o menor que el de Monterey?', 'Chọn Anchorage, Alaska. Biên độ triều ở đó lớn hơn hay nhỏ hơn Monterey?'], o: [['Much bigger', 'Mucho mayor', 'Lớn hơn nhiều'], ['Smaller', 'Menor', 'Nhỏ hơn'], ['The same', 'Igual', 'Như nhau']], go: () => { S.place = PL[4]; loadLivePlace(PL[4]); clampT(); }, w: ['The funnel-shaped Cook Inlet squeezes the tide, so the range can reach about 30 feet.', 'Cook Inlet, con forma de embudo, aprieta la marea y el rango puede llegar a unos 30 pies.', 'Vịnh Cook hình phễu ép thủy triều nên biên độ có thể đạt khoảng 30 feet.'] }];
  VIEWS.sim = {
    short: T.short, blurb: T.blurb,
    pic: () => `<rect width="280" height="176" fill="#0b1026"/><circle cx="-30" cy="88" r="60" fill="#ffd23f"/><ellipse cx="150" cy="88" rx="62" ry="44" fill="#3b8fd6" opacity=".6" transform="rotate(-20 150 88)"/><circle cx="150" cy="88" r="36" fill="#2e8b57"/><circle cx="244" cy="54" r="12" fill="#eee"/><circle cx="160" cy="62" r="5" fill="#e8463b" stroke="#fff" stroke-width="2"/>`,
    enter() { clampT(); loadLivePlace(S.place); },
    stop() { S.playing = false; cancelAnimationFrame(S.raf); },
    render() {
      clampT(); const p = S.place, lag = !p.far ? avgLag(p, S.t) : null, q = PQ[S.q];
      return `<h2>${L(T.short)}</h2><p><span class="pill">${LIVE[p.id] ? '🟢 ' + L(T.live) : '💾 ' + L(T.saved)}</span> <span class="small">NOAA ${p.id}</span></p><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="row"><b>${L(T.place)}:</b>${PL.map((x, i) => B('place', i, L(x.n), { on: x === p })).join('')}</div>
      <div class="two"><div><div class="stage" id="simScene">${scene()}</div><p class="small">${L(T.model)}</p></div>
        <div><div class="card" id="simRead" aria-live="off">${readouts()}</div>
          <div class="card"><div class="row">${B('play', '', L(S.playing ? T.pause : T.play), { c: 'go' })}${B('step', -1, L(T.hrb))}${B('step', 1, L(T.hr))}${B('step', 24, L(T.day))}</div>
            <div class="row"><b>${L(T.speed)}:</b>${T.sp.map((x, i) => B('speed', i, L(x), { on: S.speed === i })).join('')}</div>
            <div class="row"><b>${L(T.jump)}:</b>${B('now', '', L(T.now))}${Object.keys(T.jn).map(k => B('jump', k, moonIcon(k) + ' ' + L(T.jn[k]))).join('')}</div></div></div></div>
      <div class="card" id="simChart">${chart()}</div>
      ${p.far ? msg(info(L(T.far[p.far]))) + readBtn(L(T.far[p.far])) : lag ? `<div class="frame">${fill(T.lag, L(p.n).split(' (')[0], lag.toFixed(1))}</div>` : ''}
      <div class="card"><h3>${L(T.predT)} (${S.q + 1}/${PQ.length})</h3><p class="prompt">${L(q.p)}</p>${readBtn(L(q.p))}
        <div class="choices">${q.o.map((o, i) => B('pq', i, L(o), { on: S.ans === i, off: S.ans != null && S.ans < 0 })).join('')}</div>
        <div class="row">${B('check', '', L(T.show), { c: 'go', off: S.ans == null || S.ans < 0 })}${B('pnext', '', L(T.next))}</div>
        ${S.ans != null && S.ans < 0 ? msg((-S.ans - 1) === 0 ? ok(L(W.right) + ' ' + L(q.w)) : no(L(W.notYet) + ' ' + L(q.w))) : ''}</div>
      ${vocab(['bulge', 'lunarday', 'diurnal', 'spring', 'neap'])}${labQs('sim')}`;
    },
    act(a, v) {
      if (a === 'place') { S.place = PL[+v]; loadLivePlace(S.place); clampT(); }
      if (a === 'play') { S.playing = !S.playing; S.last = 0; if (S.playing) { paint(); S.raf = requestAnimationFrame(loop); return; } }
      if (a === 'step') S.t += +v * 36e5;
      if (a === 'speed') S.speed = +v;
      if (a === 'now') S.t = Date.now();
      if (a === 'jump') S.t = nextPhase(v);
      if (a === 'pq') S.ans = +v;
      if (a === 'check') { const pick = S.ans; PQ[S.q].go(); S.ans = -(pick + 1); if (pick === 0) { S.done = (S.done || 0) + 1; if (S.done >= 4) finish('sim'); } }
      if (a === 'pnext') { S.q = (S.q + 1) % PQ.length; S.ans = null; }
      clampT(); const was = S.playing; paint(); if (was && a !== 'play') { S.last = 0; cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(loop); }
    }
  };
  window.SIM = { astro, hourAngle, tideAt, PL, DATA, avgLag };
}
