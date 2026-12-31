/* LAB KIT - simple SVG graphs (line graph and bar graph). Every graph has labeled axes.
   lineChart({ w, h, x: [numbers], series: [{ v: [numbers], color, name, dash, dots }], ymin, ymax, xlab, ylab,
               xticks: [{ at, label }], yticks: [numbers], band: { lo, hi, color, label }, marks: [{ at, label, color }], now }) */
'use strict';
const KC = { blue: '#0b5c9e', orange: '#d55e00', green: '#009e73', purple: '#6a3fa0', sky: '#56b4e9', gold: '#e69f00', grey: '#7f8c99', pink: '#cc79a7' }; // colorblind-safe (Okabe-Ito)
function niceTicks(lo, hi, n = 5) {
  const span = hi - lo || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || step0;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6)); return out;
}
function lineChart(o) {
  const w = o.w || 640, h = o.h || 300, P = { l: 62, r: 16, t: 14, b: 52 }, iw = w - P.l - P.r, ih = h - P.t - P.b;
  const xs = o.x, x0 = o.xmin ?? Math.min(...xs), x1 = o.xmax ?? Math.max(...xs);
  const all = o.series.flatMap(s => s.v.filter(v => v != null));
  const y0 = o.ymin ?? Math.min(...all), y1 = o.ymax ?? Math.max(...all);
  const X = v => P.l + (x1 === x0 ? iw / 2 : (v - x0) / (x1 - x0) * iw), Y = v => P.t + ih - (v - y0) / ((y1 - y0) || 1) * ih;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || '')}">`;
  if (o.band) s += `<rect x="${P.l}" y="${Y(Math.min(o.band.hi, y1))}" width="${iw}" height="${Math.max(0, Y(Math.max(o.band.lo, y0)) - Y(Math.min(o.band.hi, y1)))}" fill="${o.band.color || 'rgba(0,158,115,.16)'}"/>${o.band.label ? `<text x="${P.l + 6}" y="${Y(Math.min(o.band.hi, y1)) + 16}" font-size="13" font-weight="700" fill="var(--ok)">${esc(o.band.label)}</text>` : ''}`;
  (o.yticks || niceTicks(y0, y1)).forEach(v => { s += `<path d="M${P.l} ${Y(v)}H${P.l + iw}" stroke="var(--line)" stroke-width="1"/><text x="${P.l - 7}" y="${Y(v) + 5}" text-anchor="end" font-size="13" fill="var(--soft)">${v}</text>`; });
  (o.xticks || niceTicks(x0, x1, 6).map(v => ({ at: v, label: v }))).forEach(t => { s += `<path d="M${X(t.at)} ${P.t + ih}v6" stroke="var(--soft)"/><text x="${X(t.at)}" y="${P.t + ih + 21}" text-anchor="middle" font-size="13" fill="var(--soft)">${esc(t.label)}</text>`; });
  (o.marks || []).forEach(m => { s += `<path d="M${X(m.at)} ${P.t}V${P.t + ih}" stroke="${m.color || 'var(--soft)'}" stroke-dasharray="4 4"/>${m.label ? `<text x="${X(m.at) + 4}" y="${P.t + 13}" font-size="12" font-weight="700" fill="${m.color || 'var(--soft)'}">${esc(m.label)}</text>` : ''}`; });
  if (o.now != null && o.now >= x0 && o.now <= x1) s += `<path d="M${X(o.now)} ${P.t}V${P.t + ih}" stroke="#d55e00" stroke-width="2.5"/><text x="${X(o.now) + 4}" y="${P.t + ih - 6}" font-size="13" font-weight="800" fill="#d55e00">${esc(o.nowLabel || '')}</text>`;
  s += `<path d="M${P.l} ${P.t}V${P.t + ih}H${P.l + iw}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`;
  o.series.forEach(se => {
    let d = '', pen = false; se.v.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
    s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width || 3}" ${se.dash ? 'stroke-dasharray="7 5"' : ''} stroke-linejoin="round"/>`;
    if (se.dots) se.v.forEach((v, i) => { if (v != null) s += `<circle cx="${X(xs[i])}" cy="${Y(v)}" r="4.5" fill="${se.color}"/>`; });
  });
  (o.points || []).forEach(p => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="6" fill="${p.color || '#d55e00'}" stroke="#fff" stroke-width="2"/>${p.label ? `<text x="${X(p.x)}" y="${Y(p.y) + (p.below ? 22 : -10)}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">${esc(p.label)}</text>` : ''}`; });
  s += `<text x="${P.l + iw / 2}" y="${h - 8}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${esc(o.xlab || '')}</text>`;
  s += `<text transform="translate(15 ${P.t + ih / 2}) rotate(-90)" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${esc(o.ylab || '')}</text>`;
  if (o.series.some(x => x.name)) s += `</svg><div class="key">${o.series.filter(x => x.name).map(x => `<span><i style="background:${x.color}${x.dash ? ';background:repeating-linear-gradient(90deg,' + x.color + ' 0 7px,transparent 7px 11px)' : ''}"></i>${esc(x.name)}</span>`).join('')}</div>`;
  else s += '</svg>';
  return s;
}
/* bars: [{ label, v, color }] ; o: { w, h, ymax, ylab, xlab } */
function barChart(bars, o = {}) {
  const w = o.w || 640, h = o.h || 260, P = { l: 56, r: 10, t: 12, b: 50 }, iw = w - P.l - P.r, ih = h - P.t - P.b, ymax = o.ymax || Math.max(1, ...bars.map(b => b.v));
  const bw = iw / bars.length, Y = v => P.t + ih - v / ymax * ih;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || '')}">`;
  niceTicks(0, ymax, 4).forEach(v => { s += `<path d="M${P.l} ${Y(v)}H${P.l + iw}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y(v) + 5}" text-anchor="end" font-size="13" fill="var(--soft)">${v}</text>`; });
  bars.forEach((b, i) => { const x = P.l + i * bw; s += `<rect x="${x + bw * .12}" y="${Y(b.v)}" width="${bw * .76}" height="${Math.max(0, P.t + ih - Y(b.v))}" rx="3" fill="${b.color || KC.blue}" ${b.stroke ? `stroke="${b.stroke}" stroke-width="2"` : ''}/>`; if (bars.length <= 16 || i % 2 === 0) s += `<text x="${x + bw / 2}" y="${P.t + ih + 19}" text-anchor="middle" font-size="12.5" fill="var(--soft)">${esc(b.label)}</text>`; });
  s += `<path d="M${P.l} ${P.t}V${P.t + ih}H${P.l + iw}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`;
  s += `<text x="${P.l + iw / 2}" y="${h - 8}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${esc(o.xlab || '')}</text><text transform="translate(14 ${P.t + ih / 2}) rotate(-90)" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${esc(o.ylab || '')}</text>`;
  return s + '</svg>';
}
