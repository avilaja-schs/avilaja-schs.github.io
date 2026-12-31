/* TIDE SET - three labs that share one set of real tide data from NOAA station 9413450 (Monterey, CA).
   On load the page asks NOAA for live data. If that fails (no internet, blocked), it uses the saved snapshot in data.js.
   Lab 1 Read the tides · Lab 2 Moon and tides (spring and neap) · Lab 3 Intertidal zones + plan a tide pool trip. */
Object.assign(VOCAB, {
  tide: [['Tide', 'Marea', 'Thủy triều'], ['The daily rise and fall of the ocean, caused mostly by the pull of the moon (and the sun).', 'La subida y bajada diaria del mar, causada sobre todo por la atracción de la luna (y el sol).', 'Mực nước biển dâng lên và hạ xuống mỗi ngày, chủ yếu do lực hút của mặt trăng (và mặt trời).']],
  hightide: [['High tide / low tide', 'Marea alta / marea baja', 'Triều cường / triều thấp'], ['High tide: the water is at its highest. Low tide: the water is at its lowest.', 'Marea alta: el agua está en su punto más alto. Marea baja: en su punto más bajo.', 'Triều cường: nước cao nhất. Triều thấp: nước thấp nhất.']],
  range: [['Tide range', 'Rango de marea', 'Biên độ triều'], ['High tide height minus low tide height.', 'La altura de la marea alta menos la de la marea baja.', 'Độ cao triều cường trừ độ cao triều thấp.']],
  mllw: [['MLLW (0 feet)', 'MLLW (0 pies)', 'MLLW (0 feet)'], ['"Mean lower low water": the average of the lowest tide each day. Tide heights are measured from it. A minus tide is lower than that.', '"Nivel medio de la bajamar más baja": el promedio de la marea más baja de cada día. Las alturas se miden desde ahí. Una marea negativa es más baja.', '"Mực nước ròng thấp trung bình": trung bình của mức triều thấp nhất mỗi ngày. Độ cao thủy triều được đo từ mức này. Triều âm là thấp hơn mức đó.']],
  spring: [['Spring tide', 'Marea viva', 'Triều cường lớn (triều sóc vọng)'], ['Extra-big tide range. It happens near the new moon and full moon, when the sun, Earth and moon line up. (It has nothing to do with the season spring.)', 'Rango de marea muy grande. Ocurre cerca de la luna nueva y la luna llena, cuando el sol, la Tierra y la luna se alinean. (No tiene que ver con la primavera.)', 'Biên độ triều rất lớn. Xảy ra gần ngày trăng mới và trăng tròn, khi mặt trời, Trái Đất và mặt trăng thẳng hàng. (Không liên quan đến mùa xuân.)']],
  neap: [['Neap tide', 'Marea muerta', 'Triều kém'], ['Small tide range. It happens near the quarter moons, when the sun and moon pull at right angles.', 'Rango de marea pequeño. Ocurre cerca de los cuartos de luna, cuando el sol y la luna jalan en ángulo recto.', 'Biên độ triều nhỏ. Xảy ra gần ngày trăng thượng huyền và hạ huyền, khi mặt trời và mặt trăng kéo vuông góc.']],
  intertidal: [['Intertidal zone', 'Zona intermareal', 'Vùng gian triều'], ['The shore between the highest and lowest tides. It is underwater at high tide and in the air at low tide.', 'La costa entre las mareas más altas y más bajas. Está bajo el agua en marea alta y al aire en marea baja.', 'Bờ biển nằm giữa mức triều cao nhất và thấp nhất. Bị ngập khi triều lên và lộ ra khi triều xuống.']],
  desiccation: [['Drying out', 'Desecación', 'Bị khô'], ['Losing water in the air and sun. High-zone animals must survive it.', 'Perder agua al aire y al sol. Los animales de la zona alta deben resistirlo.', 'Mất nước khi ở ngoài không khí và nắng. Sinh vật vùng cao phải chịu được.']]
});
/* ---------- the data ---------- */
const NOAA = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=9413450&datum=MLLW&units=english&time_zone=lst_ldt&format=json&application=avilasci_school';
const D = { live: false, hilo: TIDE_SNAP.HILO, hourly: TIDE_SNAP.HOURLY, measured: TIDE_SNAP.MEASURED, today: TIDE_SNAP.HOURLY.start.slice(0, 10), when: TIDE_SNAP.saved };
// times are station clock times written "YYYY-MM-DD HH:MM". Treat them as UTC numbers so the student's computer time zone cannot shift them.
const tMs = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), +s.slice(11, 13) || 0, +s.slice(14, 16) || 0);
const LOC = () => ['en-US', 'es-US', 'vi-VN'][lang];
const fmtTime = s => new Date(tMs(s)).toLocaleTimeString(LOC(), { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
const fmtDay = s => new Date(tMs(s)).toLocaleDateString(LOC(), { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const fmtDayLong = s => new Date(tMs(s)).toLocaleDateString(LOC(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const addDays = (d, n) => new Date(tMs(d) + n * 864e5).toISOString().slice(0, 10);
const ft = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' ft';
const hourAt = (h, i) => new Date(tMs(h.start) + i * 36e5).toISOString().slice(0, 16).replace('T', ' ');
const dayTides = d => D.hilo.filter(x => x[0].startsWith(d));
function dayRange(d) { const t = dayTides(d), H = t.filter(x => x[2] === 'H').map(x => x[1]), Lw = t.filter(x => x[2] === 'L').map(x => x[1]); return H.length && Lw.length ? +(Math.max(...H) - Math.min(...Lw)).toFixed(2) : null; }
/* moon phases: saved list (Jan-Jun 2027); for other months, an estimate from the average moon cycle (29.53 days) */
const SYN = 29.530589, NEW0 = tMs('2027-01-07 12:24');
function moonsIn(month) { // month = "YYYY-MM"
  const saved = TIDE_SNAP.MOON.filter(m => m[0].startsWith(month)); if (saved.length) return saved.map(m => ({ d: m[0], k: m[1], est: false }));
  const out = [], a = tMs(month + '-01 00:00'), b = tMs(addDays(month + '-28', 4) + ' 00:00');
  for (let n = Math.floor((a - NEW0) / 864e5 / SYN) - 1; n < Math.ceil((b - NEW0) / 864e5 / SYN) + 1; n++) ['new', 'first', 'full', 'third'].forEach((k, i) => { const t = NEW0 + (n + i / 4) * SYN * 864e5, d = new Date(t).toISOString().slice(0, 10); if (d.startsWith(month)) out.push({ d, k, est: true }); });
  return out;
}
const MOON = { new: ['New moon', 'Luna nueva', 'Trăng mới'], first: ['First quarter', 'Cuarto creciente', 'Trăng thượng huyền'], full: ['Full moon', 'Luna llena', 'Trăng tròn'], third: ['Third quarter', 'Cuarto menguante', 'Trăng hạ huyền'] };
const moonIcon = (k, r = 12) => `<svg viewBox="-14 -14 28 28" width="${r * 2}" height="${r * 2}" aria-hidden="true" style="vertical-align:middle"><circle r="12" fill="${k === 'full' ? '#f5e7a1' : '#334'}" stroke="#889" stroke-width="1.5"/>${k === 'first' ? '<path d="M0 -12 A12 12 0 0 1 0 12z" fill="#f5e7a1"/>' : k === 'third' ? '<path d="M0 -12 A12 12 0 0 0 0 12z" fill="#f5e7a1"/>' : ''}</svg>`;
/* ask NOAA for live data; quietly keep the snapshot if anything fails */
async function loadLive() {
  try {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()), B = today.replace(/-/g, ''), get = async q => { const r = await fetch(NOAA + q); const j = await r.json(); if (j.error) throw new Error(j.error.message); return j; };
    const [hl, hr] = await Promise.all([get(`&product=predictions&interval=hilo&begin_date=${B}&end_date=${addDays(today, 62).replace(/-/g, '')}`), get(`&product=predictions&interval=h&begin_date=${B}&end_date=${addDays(today, 7).replace(/-/g, '')}`)]);
    D.hilo = hl.predictions.map(p => [p.t, +(+p.v).toFixed(2), p.type]); D.hourly = { start: hr.predictions[0].t, v: hr.predictions.map(p => +(+p.v).toFixed(2)) }; D.today = today; D.live = true; D.when = today;
    try { // measured water level for the last 3 days (preliminary)
      const [wl, pr] = await Promise.all([get('&product=water_level&date=recent'), get('&product=predictions&interval=h&date=recent')]);
      const obs = {}; wl.data.forEach(p => { if (p.t.endsWith(':00') && p.v !== '') obs[p.t] = +(+p.v).toFixed(2); });
      D.measured = { start: pr.predictions[0].t, pred: pr.predictions.map(p => +(+p.v).toFixed(2)), obs: pr.predictions.map(p => obs[p.t] ?? null), live: true };
    } catch (e) { /* keep saved measured data */ }
    if (['tides', 'moon', 'zones'].includes(view)) paint();
  } catch (e) { D.live = false; }
}
const srcBadge = () => `<p><span class="pill">${D.live ? '🟢 ' + L(['Live data from NOAA', 'Datos en vivo de NOAA', 'Dữ liệu trực tiếp từ NOAA']) : '💾 ' + L(['Saved NOAA data (downloaded Dec 31, 2026)', 'Datos guardados de NOAA (descargados el 31 de dic. de 2026)', 'Dữ liệu NOAA đã lưu (tải ngày 31/12/2026)'])}</span> <span class="small">NOAA 9413450 · Monterey, CA</span></p>`;
{
  /* ---------- LAB 1: READ THE TIDES ---------- */
  ORDER.push('tides');
  const T = {
    short: ['Read the tides', 'Lee las mareas', 'Đọc thủy triều'], blurb: ['Real tide graph for Monterey this week.', 'Gráfica real de mareas de Monterey esta semana.', 'Đồ thị thủy triều thật ở Monterey tuần này.'],
    lead: ['These are real tide predictions for Monterey from NOAA. Monterey usually has 2 high tides and 2 low tides every day, and they are different heights. Each day the tides come about 50 minutes later.', 'Estas son predicciones reales de mareas para Monterey de NOAA. Monterey casi siempre tiene 2 mareas altas y 2 bajas cada día, de alturas diferentes. Cada día las mareas llegan unos 50 minutos más tarde.', 'Đây là dự báo thủy triều thật cho Monterey từ NOAA. Monterey thường có 2 lần triều lên và 2 lần triều xuống mỗi ngày, với độ cao khác nhau. Mỗi ngày thủy triều đến muộn hơn khoảng 50 phút.'],
    pick: ['Pick a day', 'Elige un día', 'Chọn một ngày'], tbl: ['High and low tides', 'Mareas altas y bajas', 'Triều lên và triều xuống'], time: ['Time', 'Hora', 'Giờ'], h: ['Height', 'Altura', 'Độ cao'], type: ['Tide', 'Marea', 'Loại'], H: ['High', 'Alta', 'Cao'], Lw: ['Low', 'Baja', 'Thấp'],
    y: ['Tide height (feet)', 'Altura de la marea (pies)', 'Độ cao thủy triều (feet)'], x: ['Hour', 'Hora', 'Giờ'],
    rangeIs: ['Tide range today: {0} − ({1}) = {2}', 'Rango de marea hoy: {0} − ({1}) = {2}', 'Biên độ triều hôm nay: {0} − ({1}) = {2}'],
    qLow: ['On {0}, at what time is the LOWEST tide?', 'El {0}, ¿a qué hora es la marea MÁS BAJA?', 'Ngày {0}, triều THẤP NHẤT lúc mấy giờ?'], qRange: ['On {0}, what is the tide range (highest high minus lowest low)?', 'El {0}, ¿cuál es el rango de marea (la marea alta más alta menos la baja más baja)?', 'Ngày {0}, biên độ triều là bao nhiêu (triều cao nhất trừ triều thấp nhất)?'],
    measT: ['Measured vs. predicted', 'Medido vs. previsto', 'Đo thực tế và dự báo'],
    meas: ['The tide gauge in Monterey measures the real water level. Weather can push the water higher or lower than predicted: storms, strong winds, low air pressure and warm ocean water can all raise it.', 'El mareógrafo de Monterey mide el nivel real del agua. El clima puede subir o bajar el agua más de lo previsto: tormentas, vientos fuertes, baja presión del aire y agua tibia pueden subirla.', 'Máy đo triều ở Monterey đo mực nước thật. Thời tiết có thể đẩy nước cao hơn hoặc thấp hơn dự báo: bão, gió mạnh, áp suất không khí thấp và nước biển ấm đều có thể làm nước dâng.'],
    measured: ['Measured', 'Medido', 'Đo được'], predicted: ['Predicted', 'Previsto', 'Dự báo'], avgDiff: ['On average the real water was {0} {1} than predicted.', 'En promedio el agua real estuvo {0} {1} que lo previsto.', 'Trung bình nước thật {1} hơn dự báo {0}.'], higher: ['higher', 'más alta', 'cao'], lower: ['lower', 'más baja', 'thấp'],
    frame: ['I notice the tide ____ two times each day. The highest tide on my day was ____ ft at ____.', 'Noto que la marea ____ dos veces al día. La marea más alta de mi día fue ____ pies a las ____.', 'Em thấy thủy triều ____ hai lần mỗi ngày. Triều cao nhất trong ngày em chọn là ____ ft lúc ____.']
  };
  const S = { day: null, src: null, q1: { pick: null }, q2: { pick: null } };
  function days() { const out = []; for (let i = 0; i < Math.floor(D.hourly.v.length / 24); i++) out.push(hourAt(D.hourly, i * 24).slice(0, 10)); return out.slice(0, 7); }
  function lowQ(d) { const t = dayTides(d), lows = t.filter(x => x[2] === 'L'), low = lows.reduce((a, b) => b[1] < a[1] ? b : a), others = t.filter(x => x !== low).slice(0, 2);
    return { p: [0, 1, 2].map(i => fill([T.qLow[i]], fmtDay(d))), o: [low, ...others].map(x => fmtTime(x[0]) + ' (' + ft(x[1]) + ')'), w: [`${fmtTime(low[0])}: ${ft(low[1])}`, `${fmtTime(low[0])}: ${ft(low[1])}`, `${fmtTime(low[0])}: ${ft(low[1])}`] }; }
  function rangeQ(d) { const r = dayRange(d), t = dayTides(d), hi = Math.max(...t.filter(x => x[2] === 'H').map(x => x[1])), lo = Math.min(...t.filter(x => x[2] === 'L').map(x => x[1]));
    const o = [r, +(hi + lo).toFixed(2), +hi.toFixed(2)].filter((v, i, a) => a.indexOf(v) === i); if (o.length < 3) o.push(+(r + 1).toFixed(2));
    return { p: [0, 1, 2].map(i => fill([T.qRange[i]], fmtDay(d))), o: o.map(v => v.toFixed(1) + ' ft'), w: [0, 1, 2].map(i => fill([T.rangeIs[i]], ft(hi), ft(lo), ft(r))) }; }
  VIEWS.tides = {
    short: T.short, blurb: T.blurb,
    pic: () => `<path d="M0 100 C 35 40, 70 40, 105 95 S 175 150, 210 80 S 260 50, 280 70 V176 H0z" fill="#56b4e9" opacity=".8"/><path d="M0 100 C 35 40, 70 40, 105 95 S 175 150, 210 80 S 260 50, 280 70" stroke="#0b5c9e" stroke-width="4" fill="none"/><circle cx="52" cy="52" r="6" fill="#d55e00"/><circle cx="160" cy="132" r="6" fill="#0b5c9e"/>`,
    render() {
      const ds = days(); if (S.src !== D.when) { S.src = D.when; S.day = null; }
      if (!ds.includes(S.day)) { S.day = ds[0]; S.q1 = { pick: null }; S.q2 = { pick: null }; }
      const i0 = ds.indexOf(S.day) * 24, n = Math.min(48, D.hourly.v.length - i0), xs = Array.from({ length: n }, (_, i) => i), vals = D.hourly.v.slice(i0, i0 + n);
      const pts = D.hilo.filter(x => tMs(x[0]) >= tMs(S.day + ' 00:00') && tMs(x[0]) < tMs(S.day + ' 00:00') + n * 36e5).map(x => ({ x: (tMs(x[0]) - tMs(S.day + ' 00:00')) / 36e5, y: x[1], color: x[2] === 'H' ? KC.orange : KC.blue, label: fmtTime(x[0]).replace(/:00/, ''), below: x[2] === 'L' }));
      const t = dayTides(S.day), m = D.measured, mx = m.pred.map((_, i) => i), diffs = m.obs.map((o, i) => o == null ? null : o - m.pred[i]).filter(v => v != null), avg = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : 0;
      return `<h2>${L(T.short)}</h2>${srcBadge()}<p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead))}
      <div class="row"><b>${L(T.pick)}:</b>${ds.map(d => B('day', d, fmtDay(d), { on: S.day === d })).join('')}</div>
      <div class="two"><div class="card">${lineChart({ x: xs, series: [{ v: vals, color: KC.blue }], points: pts, ymin: Math.min(-2, ...vals) - .5, ymax: Math.max(7, ...vals) + .5, xlab: L(T.x) + ' (' + fmtDay(S.day) + ' → ' + fmtDay(addDays(S.day, 1)) + ')', ylab: L(T.y), xticks: [0, 6, 12, 18, 24, 30, 36, 42, 48].filter(v => v < n + 1).map(v => ({ at: v, label: ['12a', '6a', '12p', '6p'][(v / 6) % 4] })), marks: [{ at: 24, label: fmtDay(addDays(S.day, 1)) }], band: { lo: -3, hi: 0, color: 'rgba(85,85,85,.10)' }, alt: L(T.y) })}<p class="small">0 ft = MLLW</p></div>
      <div class="card"><h3>${L(T.tbl)}: ${fmtDayLong(S.day)}</h3><div class="scroll"><table><tr><th>${L(T.type)}</th><th>${L(T.time)}</th><th>${L(T.h)}</th></tr>${t.map(x => `<tr><td>${x[2] === 'H' ? '🔺 ' + L(T.H) : '🔻 ' + L(T.Lw)}</td><td>${fmtTime(x[0])}</td><td><b>${ft(x[1])}</b></td></tr>`).join('')}</table></div>${readBtn(t.map(x => (x[2] === 'H' ? L(T.H) : L(T.Lw)) + ', ' + fmtTime(x[0]) + ', ' + x[1].toFixed(1)).join('. '))}</div></div>
      ${t.some(x => x[2] === 'L') ? miniQ('q1', lowQ(S.day), S.q1) + miniQ('q2', rangeQ(S.day), S.q2) : ''}
      <div class="frame">${L(T.frame)}</div>
      <div class="card"><h3>${L(T.measT)}</h3><p>${L(T.meas)}</p>${lineChart({ x: mx, series: [{ v: m.pred, color: KC.grey, dash: true, name: L(T.predicted) }, { v: m.obs, color: KC.green, name: L(T.measured) }], w: 1000, h: 320, xlab: fmtDay(m.start) + ' → ' + fmtDay(hourAt(m, m.pred.length - 1)), ylab: L(T.y), xticks: mx.filter(i => i % 24 === 0).map(i => ({ at: i, label: fmtDay(hourAt(m, i)) })), alt: L(T.measT) })}
        <p><b>${fill(T.avgDiff, Math.abs(avg).toFixed(1) + ' ft', L(avg >= 0 ? T.higher : T.lower))}</b></p>${readBtn(L(T.meas))}</div>
      ${vocab(['tide', 'hightide', 'range', 'mllw'])}${labQs('tides')}`;
    },
    act(a, v) { if (a === 'day') { S.day = v; S.q1 = { pick: null }; S.q2 = { pick: null }; } if (a === 'mini') { const [id, i] = v.split(':'); S[id].pick = +i; if (S.q1.pick === 0 && S.q2.pick === 0) finish('tides'); } paint(); }
  };
  /* ---------- LAB 2: MOON AND TIDES ---------- */
  ORDER.push('moon');
  const M = {
    short: ['Moon and tides', 'La luna y las mareas', 'Mặt trăng và thủy triều'], blurb: ['Find the spring and neap tide pattern.', 'Encuentra el patrón de mareas vivas y muertas.', 'Tìm quy luật triều cường và triều kém.'],
    lead: ['Each bar is one day: how far the water moved from its lowest low to its highest high (the tide range). The moon icons show the moon phases. Look for a pattern.', 'Cada barra es un día: cuánto se movió el agua de la marea más baja a la más alta (el rango de marea). Los íconos muestran las fases de la luna. Busca un patrón.', 'Mỗi cột là một ngày: nước thay đổi bao nhiêu từ mức thấp nhất đến cao nhất (biên độ triều). Biểu tượng mặt trăng cho biết pha mặt trăng. Hãy tìm quy luật.'],
    month: ['Month', 'Mes', 'Tháng'], y: ['Tide range (feet)', 'Rango de marea (pies)', 'Biên độ triều (feet)'], x: ['Day of the month', 'Día del mes', 'Ngày trong tháng'], est: ['Moon dates for this month are estimates (±1 day).', 'Las fechas de la luna de este mes son aproximadas (±1 día).', 'Ngày pha mặt trăng tháng này là ước tính (±1 ngày).'],
    big: ['Biggest range: {0} ({1})', 'Rango más grande: {0} ({1})', 'Biên độ lớn nhất: {0} ({1})'], small: ['Smallest range: {0} ({1})', 'Rango más pequeño: {0} ({1})', 'Biên độ nhỏ nhất: {0} ({1})'],
    view: [['Spring tide (lined up)', 'Marea viva (alineados)', 'Triều cường lớn (thẳng hàng)'], ['Neap tide (right angle)', 'Marea muerta (ángulo recto)', 'Triều kém (vuông góc)']],
    why: [['At new moon and full moon, the sun, Earth and moon are in a line. Their pulls add together, so high tides are higher and low tides are lower.', 'En luna nueva y luna llena, el sol, la Tierra y la luna están en línea. Sus atracciones se suman, así que las mareas altas son más altas y las bajas más bajas.', 'Khi trăng mới và trăng tròn, mặt trời, Trái Đất và mặt trăng thẳng hàng. Lực hút cộng lại nên triều cao càng cao và triều thấp càng thấp.'], ['At the quarter moons, the sun and moon pull at a right angle. Their pulls partly cancel, so the tide range is small.', 'En los cuartos de luna, el sol y la luna jalan en ángulo recto. Sus atracciones se cancelan en parte, así que el rango es pequeño.', 'Khi trăng thượng huyền và hạ huyền, mặt trời và mặt trăng kéo vuông góc. Lực hút triệt tiêu một phần nên biên độ triều nhỏ.']],
    q: { p: ['Look at your graph. When are the tide ranges biggest?', 'Mira tu gráfica. ¿Cuándo son más grandes los rangos de marea?', 'Nhìn đồ thị. Khi nào biên độ triều lớn nhất?'], o: [['Near the new moon and full moon', 'Cerca de la luna nueva y la luna llena', 'Gần trăng mới và trăng tròn'], ['Near the quarter moons', 'Cerca de los cuartos de luna', 'Gần trăng thượng huyền và hạ huyền'], ['Always on Mondays', 'Siempre los lunes', 'Luôn vào thứ Hai']], w: ['Spring tides come around new and full moon (often a day or two after).', 'Las mareas vivas llegan alrededor de la luna nueva y llena (a menudo uno o dos días después).', 'Triều cường lớn đến quanh trăng mới và trăng tròn (thường sau một hai ngày).'] }
  };
  const Mo = { month: null, sv: 0, q: { pick: null } };
  const months = () => [...new Set(D.hilo.map(x => x[0].slice(0, 7)))].filter(m => D.hilo.filter(x => x[0].startsWith(m)).length > 40);
  function sunMoon(k) { const mx = k ? 0 : 0, my = k ? -70 : 0; return `<svg viewBox="-200 -100 400 200" style="width:100%;max-width:420px;height:auto" aria-hidden="true"><circle cx="-170" cy="0" r="26" fill="#ffd23f"/><text x="-170" y="48" text-anchor="middle" font-size="14" fill="var(--ink)">${L(['Sun', 'Sol', 'Mặt trời'])}</text><ellipse cx="0" cy="0" rx="${k ? 34 : 50}" ry="${k ? 50 : 34}" fill="#56b4e9" opacity=".45"/><circle r="26" fill="#0b5c9e"/><circle r="26" fill="#19733f" opacity=".5"/><text x="0" y="70" text-anchor="middle" font-size="14" fill="var(--ink)">${L(['Earth', 'Tierra', 'Trái Đất'])}</text><circle cx="${k ? mx : 90}" cy="${k ? my : 0}" r="10" fill="#bbb"/><text x="${k ? 22 : 90}" y="${k ? -68 : 30}" font-size="14" fill="var(--ink)">${L(['Moon', 'Luna', 'Mặt trăng'])}</text><path d="M-140 0 H-60" stroke="#d55e00" stroke-width="3" marker-end="url(#ar)"/>${k ? '<path d="M0 -58 V-36" stroke="#6a3fa0" stroke-width="3" marker-end="url(#ar)"/>' : '<path d="M78 0 H54" stroke="#6a3fa0" stroke-width="3" marker-end="url(#ar)"/>'}<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs></svg>`; }
  VIEWS.moon = {
    short: M.short, blurb: M.blurb,
    pic: () => `${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => `<rect x="${14 + i * 18}" y="${150 - (40 + 50 * Math.abs(Math.cos(i / 14 * Math.PI)))}" width="13" height="${40 + 50 * Math.abs(Math.cos(i / 14 * Math.PI))}" fill="#56b4e9"/>`).join('')}<g transform="translate(20 22)">${moonIcon('new').replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(140 22)">${moonIcon('first').replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(255 22)">${moonIcon('full').replace(/<\/?svg[^>]*>/g, '')}</g>`,
    render() {
      const ms = months(); if (!ms.includes(Mo.month)) Mo.month = ms[0];
      const nd = new Date(Date.UTC(+Mo.month.slice(0, 4), +Mo.month.slice(5, 7), 0)).getUTCDate(), ds = Array.from({ length: nd }, (_, i) => Mo.month + '-' + String(i + 1).padStart(2, '0')), rs = ds.map(dayRange);
      const mn = moonsIn(Mo.month), valid = rs.map((r, i) => [r, ds[i]]).filter(x => x[0] != null), big = valid.reduce((a, b) => b[0] > a[0] ? b : a), sm = valid.reduce((a, b) => b[0] < a[0] ? b : a);
      const bars = ds.map((d, i) => ({ label: String(i + 1), v: rs[i] || 0, color: mn.some(m => Math.abs(tMs(m.d + ' 00:00') - tMs(d + ' 00:00')) <= 864e5 * 1.5 && (m.k === 'new' || m.k === 'full')) ? KC.orange : KC.sky }));
      return `<h2>${L(M.short)}</h2>${srcBadge()}<p class="lead">${L(M.lead)}</p>${readBtn(L(M.lead))}
      <div class="row"><b>${L(M.month)}:</b>${ms.map(m => B('month', m, new Date(tMs(m + '-01 00:00')).toLocaleDateString(LOC(), { month: 'long', year: 'numeric', timeZone: 'UTC' }), { on: Mo.month === m })).join('')}</div>
      <div class="card"><div class="row">${mn.map(m => `<span class="pill">${moonIcon(m.k)} ${L(MOON[m.k])}: ${fmtDay(m.d)}</span>`).join('')}</div>${mn.some(m => m.est) ? `<p class="small">${L(M.est)}</p>` : ''}
        ${barChart(bars, { ymax: Math.ceil(Math.max(...valid.map(v => v[0]))) + 1, xlab: L(M.x), ylab: L(M.y), alt: L(M.y), h: 280 })}
        <p>${fill(M.big, fmtDay(big[1]), ft(big[0]))} · ${fill(M.small, fmtDay(sm[1]), ft(sm[0]))}</p></div>
      ${miniQ('m', M.q, Mo.q)}
      <div class="card"><div class="row">${M.view.map((v, i) => B('sv', i, L(v), { on: Mo.sv === i })).join('')}</div><div style="text-align:center">${sunMoon(Mo.sv)}</div><p>${L(M.why[Mo.sv])}</p>${readBtn(L(M.why[Mo.sv]))}</div>
      ${vocab(['spring', 'neap', 'range'])}${labQs('moon')}`;
    },
    act(a, v) { if (a === 'month') Mo.month = v; if (a === 'sv') Mo.sv = +v; if (a === 'mini') { Mo.q.pick = +v.split(':')[1]; if (Mo.q.pick === 0) finish('moon'); } paint(); }
  };
  /* ---------- LAB 3: INTERTIDAL ZONES ---------- */
  ORDER.push('zones');
  // zone heights in feet above MLLW (approximate for Monterey Bay rocky shores)
  const Z = [{ k: 'splash', lo: 5.5, hi: 9, c: '#d7c9a8', n: ['Splash zone', 'Zona de salpicadura', 'Vùng sóng vỗ'], d: ['Above the highest tides. Only wave spray reaches it.', 'Arriba de las mareas más altas. Solo llega la espuma de las olas.', 'Cao hơn mức triều cao nhất. Chỉ bọt sóng bắn tới.'] },
    { k: 'high', lo: 3, hi: 5.5, c: '#c9b27c', n: ['High zone', 'Zona alta', 'Vùng cao'], d: ['Covered only at high tide. In the air most of the day: hot, dry and windy.', 'Cubierta solo en marea alta. Al aire casi todo el día: caliente, seca y con viento.', 'Chỉ bị ngập khi triều cao. Ở ngoài không khí phần lớn thời gian: nóng, khô và nhiều gió.'] },
    { k: 'mid', lo: 0, hi: 3, c: '#8fae6e', n: ['Middle zone', 'Zona media', 'Vùng giữa'], d: ['Covered and uncovered about twice a day. Crowded with life.', 'Se cubre y se descubre unas dos veces al día. Llena de vida.', 'Ngập và lộ ra khoảng hai lần mỗi ngày. Rất đông sinh vật.'] },
    { k: 'low', lo: -2.5, hi: 0, c: '#5b8f6b', n: ['Low zone', 'Zona baja', 'Vùng thấp'], d: ['Uncovered only during minus tides (below 0 ft), a few days each month.', 'Se descubre solo con mareas negativas (bajo 0 pies), pocos días al mes.', 'Chỉ lộ ra khi có triều âm (dưới 0 ft), vài ngày mỗi tháng.'] }];
  const ORG = [
    ['periwinkle', 'splash', ['Eroded periwinkle (tiny snail)', 'Bígaro erosionado (caracol pequeño)', 'Ốc mút nhỏ (ốc periwinkle)'], ['Can live out of water for weeks, wet only by spray.', 'Puede vivir fuera del agua por semanas, mojado solo por la espuma.', 'Sống được ngoài nước nhiều tuần, chỉ ướt nhờ bọt sóng.']],
    ['barnacle', 'high', ['Acorn barnacle', 'Bellota de mar (percebe)', 'Hà bám (con hà)'], ['Shuts its plates to hold water in while the tide is out.', 'Cierra sus placas para guardar agua mientras la marea está baja.', 'Đóng các tấm vỏ để giữ nước khi triều xuống.']],
    ['rockweed', 'high', ['Rockweed (brown seaweed)', 'Alga parda "rockweed"', 'Rong đá (tảo nâu)'], ['Can dry out and recover when the water returns.', 'Puede secarse y recuperarse cuando vuelve el agua.', 'Có thể khô đi rồi hồi phục khi nước trở lại.']],
    ['turban', 'high', ['Black turban snail', 'Caracol turbante negro', 'Ốc nón đen'], ['Hides in cracks and pulls into its shell.', 'Se esconde en grietas y se mete en su concha.', 'Trốn trong khe đá và rút vào vỏ.']],
    ['mussel', 'mid', ['California mussel', 'Mejillón de California', 'Vẹm California'], ['Forms thick beds on wave-beaten rocks.', 'Forma camas gruesas en rocas golpeadas por las olas.', 'Tạo thành bãi dày trên đá bị sóng đánh.']],
    ['gooseneck', 'mid', ['Gooseneck barnacle', 'Percebe cuello de ganso', 'Hà cổ ngỗng'], ['Grows in clumps with mussels where waves crash.', 'Crece en grupos con los mejillones donde rompen las olas.', 'Mọc thành cụm cùng vẹm nơi sóng vỗ.']],
    ['ochre', 'mid', ['Ochre sea star', 'Estrella de mar ocre', 'Sao biển màu đất son'], ['Hunts mussels at the bottom of the mussel beds.', 'Caza mejillones en la parte baja de las camas de mejillones.', 'Săn vẹm ở phía dưới bãi vẹm.']],
    ['aggregating', 'mid', ['Aggregating anemone', 'Anémona agregada', 'Hải quỳ sống thành đàn'], ['Lives in groups and covers itself with bits of shell to stay moist.', 'Vive en grupos y se cubre con pedacitos de concha para no secarse.', 'Sống thành nhóm và phủ mảnh vỏ lên mình để giữ ẩm.']],
    ['giantgreen', 'low', ['Giant green anemone', 'Anémona verde gigante', 'Hải quỳ xanh khổng lồ'], ['Needs to stay underwater most of the time.', 'Necesita estar bajo el agua casi todo el tiempo.', 'Cần ở dưới nước gần như mọi lúc.']],
    ['urchin', 'low', ['Purple sea urchin', 'Erizo de mar morado', 'Nhím biển tím'], ['Drills into rock in the low zone and eats kelp.', 'Hace huecos en la roca de la zona baja y come kelp.', 'Khoét lỗ vào đá ở vùng thấp và ăn tảo bẹ.']],
    ['surfgrass', 'low', ['Surfgrass (a flowering plant!)', 'Pasto de mar (¡una planta con flor!)', 'Cỏ sóng (một loài thực vật có hoa!)'], ['Bright green blades that dry out fast, so it stays low.', 'Hojas verde brillante que se secan rápido, por eso vive abajo.', 'Lá xanh tươi khô rất nhanh nên nó sống ở vùng thấp.']],
    ['batstar', 'low', ['Bat star', 'Estrella murciélago', 'Sao biển dơi'], ['Lives low on the shore and in tide pools.', 'Vive en la parte baja de la costa y en las pozas.', 'Sống ở phần thấp của bờ và trong vũng triều.']]];
  // simple drawings of each living thing (not photos)
  const ICON = { periwinkle: '<path d="M-10 6 q0 -16 12 -14 q10 2 6 12 q-4 6 -10 2" fill="#6b5b4b" stroke="#3b2e22" stroke-width="2"/>', barnacle: '<path d="M-14 10 L-7 -8 H7 L14 10z" fill="#e8e2d0" stroke="#8a826c" stroke-width="2"/><path d="M-4 -8 L0 -2 L4 -8" stroke="#8a826c" stroke-width="2" fill="none"/>', rockweed: '<path d="M0 14 V-2 M0 2 l-8 -10 M0 -2 l8 -10 M-8 -8 l-4 -6 M8 -12 l4 -4" stroke="#8a6a20" stroke-width="4" stroke-linecap="round" fill="none"/>', turban: '<path d="M-11 10 L0 -12 L11 10z" fill="#222"/><path d="M-6 0 H6" stroke="#555"/>', mussel: '<ellipse rx="15" ry="7" transform="rotate(-25)" fill="#1e2a44" stroke="#4a5d86" stroke-width="2"/>', gooseneck: '<rect x="-4" y="0" width="8" height="14" rx="3" fill="#7a5a44"/><path d="M-9 0 L0 -14 L9 0z" fill="#efe9dc" stroke="#8a826c" stroke-width="2"/>', ochre: '<path d="M0 -15 L4 -4 15 -4 6 3 9 14 0 7 -9 14 -6 3 -15 -4 -4 -4z" fill="#7d3c98" stroke="#4a2059" stroke-width="2" stroke-linejoin="round"/>', aggregating: '<circle r="10" fill="#7fbf7f"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${Math.cos(i * .785) * 11}" cy="${Math.sin(i * .785) * 11}" r="3" fill="#e58fb5"/>`).join(''), giantgreen: '<circle r="14" fill="#3fbf7f"/><circle r="6" fill="#1f8f5a"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${Math.cos(i * .628) * 8} ${Math.sin(i * .628) * 8} L${Math.cos(i * .628) * 15} ${Math.sin(i * .628) * 15}" stroke="#2faa6a" stroke-width="3"/>`).join(''), urchin: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<path d="M0 0 L${Math.cos(i * .52) * 15} ${Math.sin(i * .52) * 15}" stroke="#6a2c8a" stroke-width="2.5"/>`).join('') + '<circle r="8" fill="#6a2c8a"/>', surfgrass: '<path d="M-8 14 q2 -20 -2 -28 M0 14 q2 -22 4 -30 M8 14 q-2 -18 6 -26" stroke="#2ecc40" stroke-width="3.5" fill="none" stroke-linecap="round"/>', batstar: '<path d="M0 -14 Q5 -5 13 -4 Q7 3 9 12 Q0 7 -9 12 Q-7 3 -13 -4 Q-5 -5 0 -14z" fill="#e8743b" stroke="#a24a1e" stroke-width="2"/>' };
  const icon = (k, s = 1) => `<svg viewBox="-18 -18 36 36" width="${36 * s}" height="${36 * s}" aria-hidden="true" style="vertical-align:middle">${ICON[k]}</svg>`;
  const Zs = { day: null, hour: 12, put: {}, say: null, q: { pick: null } };
  // best days to see the low zone: minus tides in daylight (7:00 to 17:30)
  const bestLows = () => D.hilo.filter(x => x[2] === 'L' && x[1] < 0 && x[0].slice(11) >= '07:00' && x[0].slice(11) <= '17:30').sort((a, b) => a[1] - b[1]);
  const upcoming = () => D.hilo.filter(x => x[2] === 'L' && x[1] < 0.5 && x[0].slice(11) >= '07:00' && x[0].slice(11) <= '17:30').slice(0, 10);
  // height at any minute of a day, from the high/low list (cosine between tides, the same way tide tables are drawn)
  function heightAt(ms) { const h = D.hilo; for (let i = 0; i < h.length - 1; i++) { const a = tMs(h[i][0]), b = tMs(h[i + 1][0]); if (ms >= a && ms <= b) { const f = (1 - Math.cos(Math.PI * (ms - a) / (b - a))) / 2; return h[i][1] + (h[i + 1][1] - h[i][1]) * f; } } return 3; }
  function shore(level) { const Y = v => 305 - (v + 2.5) * 25, X = v => 110 + (v + 2.5) * 48; // feet -> pixels
    let s = `<svg viewBox="0 0 680 320" style="width:100%;height:auto;display:block" role="img" aria-label="${esc(L(['Water level', 'Nivel del agua', 'Mực nước']) + ' ' + ft(level))}"><rect width="680" height="320" fill="#cfe9f7"/>`;
    Z.forEach(z => { s += `<path d="M${X(z.lo)} ${Y(z.lo)} L680 ${Y(z.lo)} L680 ${Y(z.hi)} L${X(z.hi)} ${Y(z.hi)}z" fill="${z.c}"/><text x="672" y="${(Y(z.lo) + Y(Math.min(z.hi, 8))) / 2 + 5}" text-anchor="end" font-size="15" font-weight="800" fill="#1d2a1d">${esc(L(z.n))}</text>`; });
    s += `<path d="M${X(-2.5)} ${Y(-2.5)} L${X(9)} ${Y(9)}" stroke="#5a4a32" stroke-width="3"/>`;
    // organisms that were placed correctly sit in their zone
    ORG.forEach(([k, z], i) => { if (Zs.put[k] !== z) return; const zz = Z.find(q => q.k === z), f = (i % 4 + 1) / 5, v = zz.lo + (Math.min(zz.hi, 7.5) - zz.lo) * f; s += `<g transform="translate(${X(v) + 40 + (i % 3) * 26} ${Y(v) - 4})">${ICON[k]}</g>`; });
    s += `<rect x="0" y="${Y(level)}" width="680" height="${320 - Y(level)}" fill="#1f78b4" opacity=".55"/><path d="M0 ${Y(level)} H680" stroke="#0b4a80" stroke-width="3"/>`;
    [-2, 0, 2, 4, 6, 8].forEach(v => { s += `<path d="M0 ${Y(v)} h14" stroke="#14202e" stroke-width="2"/><text x="18" y="${Y(v) + 5}" font-size="13" fill="#14202e">${v} ft</text>`; });
    return s + '</svg>'; }
  VIEWS.zones = {
    short: ['Intertidal zones', 'Zonas intermareales', 'Các vùng gian triều'], blurb: ['Move the real tide. Sort the tide pool life.', 'Mueve la marea real. Ordena la vida de las pozas.', 'Di chuyển thủy triều thật. Xếp sinh vật vũng triều.'],
    pic: () => `<path d="M30 176 L280 20 V176z" fill="#8fae6e"/><path d="M110 126 L280 20" stroke="#5a4a32" stroke-width="3"/><rect y="120" width="280" height="56" fill="#1f78b4" opacity=".55"/><g transform="translate(150 100)">${ICON.ochre}</g><g transform="translate(205 60)">${ICON.barnacle}</g><g transform="translate(110 150)">${ICON.giantgreen}</g>`,
    render() {
      const bl = bestLows(), up = upcoming(), dayOpts = [...new Set([D.today, ...bl.slice(0, 4).map(x => x[0].slice(0, 10))])].filter(d => D.hilo.some(x => x[0].startsWith(d))).sort();
      if (!dayOpts.includes(Zs.day)) VIEWS.zones.act('zday', bl[0] ? bl[0][0].slice(0, 10) : D.today, null, true);
      const ms = tMs(Zs.day + ' 00:00') + Zs.hour * 36e5, lv = heightAt(ms);
      const dry = Z.filter(z => z.lo >= lv).map(z => L(z.n)), part = Z.find(z => lv > z.lo && lv < z.hi);
      const T3 = {
        lead: ['Rocky shores have zones, from the splash zone at the top to the low zone at the bottom. Drag the slider to move through a real day of tides. Watch which zones are covered by water.', 'Las costas rocosas tienen zonas, desde la zona de salpicadura arriba hasta la zona baja abajo. Mueve el control para avanzar por un día real de mareas. Observa qué zonas cubre el agua.', 'Bờ đá có các vùng, từ vùng sóng vỗ ở trên cùng đến vùng thấp ở dưới cùng. Kéo thanh trượt để đi qua một ngày thủy triều thật. Quan sát vùng nào bị nước phủ.'],
        day: ['Day', 'Día', 'Ngày'], at: ['At {0}, the water is {1}.', 'A las {0}, el agua está a {1}.', 'Lúc {0}, mực nước là {1}.'], dry: ['In the air:', 'Al aire:', 'Lộ ra ngoài:'], none: ['none', 'ninguna', 'không có'],
        sortT: ['Sort the tide pool life', 'Ordena la vida de las pozas', 'Xếp sinh vật vũng triều'], sortL: ['Choose the zone where each one lives. Think: how long can it stay out of the water?', 'Elige la zona donde vive cada uno. Piensa: ¿cuánto tiempo puede estar fuera del agua?', 'Chọn vùng mỗi sinh vật sống. Hãy nghĩ: nó chịu ở ngoài nước được bao lâu?'],
        right: ['Correct!', '¡Correcto!', 'Đúng rồi!'], wrong: ['Not that zone. Think about drying out.', 'No es esa zona. Piensa en secarse.', 'Không phải vùng đó. Hãy nghĩ về việc bị khô.'],
        planT: ['Plan a tide pool trip', 'Planea una visita a las pozas', 'Lên kế hoạch đi xem vũng triều'], planL: ['To see the low zone, go during a minus tide in daylight. These are the lowest daytime tides coming up in this data:', 'Para ver la zona baja, ve durante una marea negativa con luz de día. Estas son las mareas de día más bajas que vienen en estos datos:', 'Để xem vùng thấp, hãy đi khi có triều âm vào ban ngày. Đây là những lần triều thấp nhất ban ngày sắp tới trong dữ liệu:'],
        rules: ['Tide pool rules: never turn your back on the waves · walk on bare rock, not on animals · touch gently with one wet finger, or just look · leave every animal and rock where you found it · in Marine Protected Areas, taking anything is against the law.', 'Reglas de las pozas: nunca le des la espalda a las olas · camina sobre roca, no sobre animales · toca con cuidado con un dedo mojado, o solo mira · deja cada animal y roca donde estaba · en las Áreas Marinas Protegidas, llevarse algo es ilegal.', 'Quy tắc vũng triều: không bao giờ quay lưng với sóng · đi trên đá trống, không giẫm lên sinh vật · chạm nhẹ bằng một ngón tay ướt, hoặc chỉ nhìn · để mọi sinh vật và đá ở nguyên chỗ cũ · ở Khu bảo tồn biển, lấy bất cứ thứ gì là phạm luật.'],
        q: { p: ['You want to see giant green anemones in the low zone. Which tide is best?', 'Quieres ver anémonas verdes gigantes en la zona baja. ¿Qué marea es mejor?', 'Em muốn xem hải quỳ xanh khổng lồ ở vùng thấp. Mức triều nào tốt nhất?'], o: [['A minus tide (below 0 ft) during the day', 'Una marea negativa (bajo 0 pies) de día', 'Triều âm (dưới 0 ft) vào ban ngày'], ['A high tide at noon', 'Una marea alta al mediodía', 'Triều cao lúc trưa'], ['A +3 ft low tide at night', 'Una marea baja de +3 pies de noche', 'Triều thấp +3 ft vào ban đêm']], w: ['The low zone is only uncovered when the water drops below 0 ft, and you need daylight to see.', 'La zona baja solo se descubre cuando el agua baja de 0 pies, y necesitas luz para ver.', 'Vùng thấp chỉ lộ ra khi nước xuống dưới 0 ft, và em cần ánh sáng để nhìn.'] }
      };
      const hh = h => fmtTime(Zs.day + ' ' + String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0'));
      return `<h2>${L(this.short)}</h2>${srcBadge()}<p class="lead">${L(T3.lead)}</p>${readBtn(L(T3.lead))}
      <div class="row"><b>${L(T3.day)}:</b>${dayOpts.map(d => B('zday', d, fmtDay(d), { on: Zs.day === d })).join('')}</div>
      <div class="stage">${shore(lv)}</div>
      <label for="hr"><b>${fill(T3.at, hh(Zs.hour), ft(lv))}</b></label><input id="hr" type="range" min="0" max="23.5" step="0.5" value="${Zs.hour}" aria-valuetext="${esc(hh(Zs.hour) + ', ' + ft(lv))}">
      <p>${L(T3.dry)} <b>${dry.length ? dry.join(', ') : L(T3.none)}</b>${part ? ` · ${L(['Water edge in', 'Orilla del agua en', 'Mép nước ở'])}: <b>${L(part.n)}</b>` : ''}</p>
      <div class="grid3">${Z.map(z => `<div class="card" style="border-left:8px solid ${z.c}"><h3>${L(z.n)}</h3><p class="small">${z.hi > 8 ? '> ' + ft(z.lo) : ft(z.lo) + ' to ' + ft(z.hi)}</p><p>${L(z.d)}</p></div>`).join('')}</div>
      <div class="card"><h3>${L(T3.sortT)}</h3><p>${L(T3.sortL)}</p>${readBtn(L(T3.sortL))}<div class="cards">${ORG.map(([k, z, n, why]) => `<div class="sort ${Zs.put[k] === z ? 'ok' : ''}"><p>${icon(k, 1.3)} ${L(n)}</p>${Zs.put[k] === z ? `✓ ${L(Z.find(q => q.k === z).n)} — ${L(why)}` : `<div class="row">${Z.map(q => B('put', k + ':' + q.k, L(q.n))).join('')}</div>`}</div>`).join('')}</div>${msg(Zs.say)}</div>
      <div class="card"><h3>${L(T3.planT)}</h3><p>${L(T3.planL)}</p><div class="scroll"><table><tr><th>${L(['Date', 'Fecha', 'Ngày'])}</th><th>${L(['Time', 'Hora', 'Giờ'])}</th><th>${L(['Low tide', 'Marea baja', 'Triều thấp'])}</th></tr>${up.map(x => `<tr><td>${fmtDay(x[0])}</td><td>${fmtTime(x[0])}</td><td><b>${ft(x[1])}</b>${x[1] < 0 ? ' ⭐' : ''}</td></tr>`).join('')}</table></div>
        ${miniQ('z', T3.q, Zs.q)}<div class="frame">${L(T3.rules)}</div>${readBtn(L(T3.rules))}</div>
      ${vocab(['intertidal', 'desiccation', 'mllw'])}${labQs('zones')}`;
    },
    ready() { const r = $('hr'); if (r) r.addEventListener('input', e => { Zs.hour = +e.target.value; paint(); $('hr').focus(); }); },
    act(a, v, b, quiet) {
      if (a === 'zday') { Zs.day = v; const lo = dayTides(v).filter(x => x[2] === 'L').sort((p, q) => p[1] - q[1])[0]; Zs.hour = lo ? Math.round((+lo[0].slice(11, 13) + +lo[0].slice(14, 16) / 60) * 2) / 2 : 12; }
      if (a === 'put') { const [k, z] = v.split(':'), o = ORG.find(x => x[0] === k); if (o[1] === z) { Zs.put[k] = z; Zs.say = ok(L(['Correct!', '¡Correcto!', 'Đúng rồi!'])); } else Zs.say = no(L(['Not that zone. Think about drying out.', 'No es esa zona. Piensa en secarse.', 'Không phải vùng đó. Hãy nghĩ về việc bị khô.'])); if (Object.keys(Zs.put).length === ORG.length) finish('zones'); }
      if (a === 'mini') Zs.q.pick = +v.split(':')[1];
      if (!quiet) paint();
    }
  };
  window.TIDE = { ORG, Z, icon, bestLows, dayTides, dayRange };
}
loadLive();
