/* LAB 5 - BUILD A MACROMOLECULE. Joining = dehydration synthesis (water leaves). Breaking = hydrolysis (water goes in). */
{
  const U = {
    glu: { n: ['Glucose', 'Glucosa', 'Glucose'], svg: () => '<polygon points="66,37 51,62 23,62 8,37 23,12 51,12" fill="#f0b429" stroke="#222" stroke-width="3"/>', lab: ['Glu'] },
    aa: { n: ['Amino acid', 'Aminoácido', 'Axit amin'], svg: c => `<circle cx="37" cy="37" r="28" fill="${c || '#8f6cc9'}" stroke="#222" stroke-width="3"/>`, lab: ['Met', 'Gly', 'Ala', 'Ser'], col: ['#a98be0', '#f2a65a', '#7cc0d8', '#e58bab'] },
    nuc: { n: ['Nucleotide', 'Nucleótido', 'Nucleotit'], svg: c => `<circle cx="16" cy="18" r="11" fill="#e0433b" stroke="#222" stroke-width="2.5"/><path d="M24 25L32 32" stroke="#222" stroke-width="4"/><polygon points="40,24 54,34 49,50 31,50 26,34" fill="#fff" stroke="#222" stroke-width="2.5"/><rect x="28" y="48" width="42" height="24" rx="4" fill="${c || '#5fae7c'}" stroke="#222" stroke-width="2.5"/>`, lab: ['A', 'T', 'G', 'C'], col: ['#7cc98f', '#f2c14e', '#7cc0d8', '#e58bab'] },
    gly: { n: ['Glycerol', 'Glicerol', 'Glycerol'], svg: () => '<rect x="22" y="4" width="28" height="66" rx="6" fill="#e67e3c" stroke="#222" stroke-width="3"/>', lab: [''] },
    fat: { n: ['Fatty acid', 'Ácido graso', 'Axit béo'], svg: () => '<path d="M4 38l12-14 13 26 13-26 13 26 13-22" fill="none" stroke="#222" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 38l12-14 13 26 13-26 13 26 13-22" fill="none" stroke="#f7d774" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>', lab: [''] }
  };
  const M = {
    carb: { n: ['Carbohydrate (starch)', 'Carbohidrato (almidón)', 'Carbohydrate (tinh bột)'], need: ['glu', 'glu', 'glu', 'glu'], hint: ['Starch is a chain of one kind of simple sugar.', 'El almidón es una cadena de un solo tipo de azúcar simple.', 'Tinh bột là chuỗi gồm một loại đường đơn.'], job: ['Quick energy. Plants store energy as starch.', 'Energía rápida. Las plantas guardan energía como almidón.', 'Năng lượng nhanh. Thực vật dự trữ năng lượng dưới dạng tinh bột.'], ex: ['bread, rice, potatoes', 'pan, arroz, papas', 'bánh mì, cơm, khoai tây'], unit: 'glu' },
    lipid: { n: ['Lipid (fat)', 'Lípido (grasa)', 'Lipid (chất béo)'], need: ['gly', 'fat', 'fat', 'fat'], hint: ['A fat has 1 glycerol and 3 fatty acids. Start with glycerol.', 'Una grasa tiene 1 glicerol y 3 ácidos grasos. Empieza con el glicerol.', 'Một chất béo có 1 glycerol và 3 axit béo. Bắt đầu với glycerol.'], job: ['Long-term energy storage. Other lipids build cell membranes.', 'Energía guardada a largo plazo. Otros lípidos forman las membranas celulares.', 'Dự trữ năng lượng lâu dài. Các lipid khác tạo màng tế bào.'], ex: ['oil, butter, avocado', 'aceite, mantequilla, aguacate', 'dầu ăn, bơ, quả bơ'], note: ['Fats are not polymers. They are not long chains of the same unit.', 'Las grasas no son polímeros. No son cadenas largas de la misma unidad.', 'Chất béo không phải là đa phân. Chúng không phải chuỗi dài của cùng một đơn vị.'], unit: 'fat' },
    protein: { n: ['Protein', 'Proteína', 'Protein'], need: ['aa', 'aa', 'aa', 'aa'], hint: ['Proteins are chains of amino acids. There are 20 common kinds.', 'Las proteínas son cadenas de aminoácidos. Hay 20 tipos comunes.', 'Protein là chuỗi axit amin. Có 20 loại phổ biến.'], job: ['Build tissues, carry materials, and work as enzymes.', 'Construyen tejidos, transportan materiales y trabajan como enzimas.', 'Xây dựng mô, vận chuyển chất và làm enzim.'], ex: ['meat, beans, eggs', 'carne, frijoles, huevos', 'thịt, đậu, trứng'], unit: 'aa' },
    nucleic: { n: ['Nucleic acid (DNA)', 'Ácido nucleico (ADN)', 'Axit nucleic (ADN)'], need: ['nuc', 'nuc', 'nuc', 'nuc'], hint: ['DNA is made of nucleotides.', 'El ADN está hecho de nucleótidos.', 'ADN được tạo từ các nucleotit.'], job: ['Stores the instructions for making proteins.', 'Guarda las instrucciones para hacer proteínas.', 'Lưu trữ chỉ dẫn để tạo protein.'], ex: ['found in the cells of all living things', 'está en las células de todos los seres vivos', 'có trong tế bào của mọi sinh vật'], unit: 'nuc' }
  };
  const T = {
    lead: ['Choose a macromolecule. Tap the units that build it. Watch the water leave each time a bond forms.', 'Elige una macromolécula. Toca las unidades que la forman. Mira cómo sale agua con cada enlace.', 'Chọn một đại phân tử. Bấm các đơn vị tạo nên nó. Xem nước thoát ra mỗi khi có liên kết mới.'],
    pickU: ['Pick a unit to add', 'Elige una unidad para agregar', 'Chọn đơn vị để thêm'], water: ['Water molecules released', 'Moléculas de agua liberadas', 'Số phân tử nước thoát ra'], wrong: ['That unit does not build this molecule.', 'Esa unidad no forma esta molécula.', 'Đơn vị đó không tạo nên phân tử này.'],
    built: ['You built it: {0}!', '¡Lo construiste: {0}!', 'Em đã tạo xong: {0}!'], job: ['Job', 'Función', 'Nhiệm vụ'], ex: ['Where', 'Dónde', 'Có ở đâu'], brk: ['Break one bond (add water)', 'Romper un enlace (agregar agua)', 'Cắt một liên kết (thêm nước)'], broke: ['Water went in and broke a bond. This is hydrolysis. Your body does this when you digest food, with help from enzymes.', 'Entró agua y rompió un enlace. Esto es hidrólisis. Tu cuerpo lo hace al digerir la comida, con ayuda de enzimas.', 'Nước đi vào và cắt liên kết. Đây là thủy phân. Cơ thể em làm vậy khi tiêu hóa thức ăn, nhờ enzim.'],
    joined: ['A bond formed and one water molecule left. This is dehydration synthesis.', 'Se formó un enlace y salió una molécula de agua. Esto es síntesis por deshidratación.', 'Một liên kết hình thành và một phân tử nước thoát ra. Đây là phản ứng tổng hợp loại nước.'], first: ['Good start. Add the next unit.', 'Buen comienzo. Agrega la siguiente unidad.', 'Bắt đầu tốt. Thêm đơn vị tiếp theo.'], table: ['What you built', 'Lo que construiste', 'Những gì em đã tạo'], made: ['Made of', 'Hecho de', 'Tạo từ'], all: ['You built all four!', '¡Construiste las cuatro!', 'Em đã tạo cả bốn!'], hint: ['Hint', 'Pista', 'Gợi ý']
  };
  const S = { k: 'carb', n: 0, m: null, done: new Set(), full: false };
  const unit = (u, i) => { const x = U[u], j = i % x.lab.length; return `<svg viewBox="0 0 74 74" aria-hidden="true">${x.svg(x.col && x.col[j])}<text x="${u === 'nuc' ? 49 : 37}" y="${u === 'nuc' ? 66 : 43}" text-anchor="middle" font-size="17" font-weight="800" fill="#111">${x.lab[j]}</text></svg>`; };
  VIEWS.build = {
    short: ['Build a macromolecule', 'Construye una macromolécula', 'Tạo đại phân tử'],
    blurb: ['Join small units to make carbs, lipids, proteins and DNA. Then break them apart.', 'Une unidades para formar carbohidratos, lípidos, proteínas y ADN. Luego sepáralas.', 'Nối các đơn vị thành carbohydrate, lipid, protein và ADN. Sau đó tách chúng ra.'],
    pic: () => ['#f0b429', '#f0b429', '#f0b429'].map((c, i) => `<polygon transform="translate(${70 + i * 72} 62)" points="30,0 15,26 -15,26 -30,0 -15,-26 15,-26" fill="${c}" stroke="#5b4300" stroke-width="3"/>`).join('') + '<path d="M100 62h12M172 62h12" stroke="#333" stroke-width="7"/>' + ['#a98be0', '#f2a65a', '#7cc0d8', '#e58bab'].map((c, i) => `<circle cx="${62 + i * 54}" cy="130" r="21" fill="${c}" stroke="#333" stroke-width="3"/>`).join('') + '<path d="M83 130h12M137 130h12M191 130h12" stroke="#333" stroke-width="7"/>',
    render() {
      const m = M[S.k], full = S.n === m.need.length, w = Math.max(0, S.n - 1);
      const chain = S.k === 'lipid' ? `<div class="unit"><div>${S.n ? unit('gly', 0).replace('<svg', '<svg style="height:210px;width:74px;margin-right:-24px" preserveAspectRatio="none"') : ''}</div><div>${Array.from({ length: Math.max(0, S.n - 1) }, (_, i) => `<div class="unit ${i === S.n - 2 && S.anim ? 'pop-in' : ''}"><span class="link"></span>${unit('fat', i)}</div>`).join('')}</div></div>` : Array.from({ length: S.n }, (_, i) => `<div class="unit ${i === S.n - 1 && S.anim ? 'pop-in' : ''}">${i ? '<span class="link"></span>' : ''}${unit(m.need[i], i)}</div>`).join('');
      S.anim = false;
      return `<h2>${L(this.short)}</h2><p class="lead">${L(T.lead)}</p><div class="row">${Object.keys(M).map(k => B('mol', k, L(M[k].n), { on: k === S.k, c: S.done.has(k) ? 'done' : '' })).join('')}</div>
      <div class="two"><div><div class="stage"><div class="chain" role="img" aria-label="${L(m.n)}: ${S.n} / ${m.need.length}">${chain || `<b>${L(T.pickU)}</b>`}</div><div class="cap" style="min-height:0">${L(T.water)}: ${w} H₂O</div></div>${msg(S.m)}
      ${full || S.full ? '' : `<h3>${L(T.pickU)}</h3><div class="units">${Object.keys(U).map(u => B('unit', u, unit(u, 0) + `<span>${L(U[u].n)}</span>`)).join('')}</div>`}
      ${S.full ? `<div class="row">${S.n > 1 ? B('brk', '', L(T.brk), { c: 'go' }) : ''}${B('re', '', L(W.again))}</div>` : ''}</div>
      <div>${S.full ? `<div class="card"><h3>${L(m.n)}</h3><p><b>${L(T.job)}:</b> ${L(m.job)}</p><p><b>${L(T.ex)}:</b> ${L(m.ex)}</p>${m.note ? `<p>${L(m.note)}</p>` : ''}${readBtn(`${L(m.n)}. ${L(m.job)} ${L(m.ex)}. ${m.note ? L(m.note) : ''}`)}</div>` : `<div class="card"><h3>${L(T.hint)}</h3><p>${L(m.hint)}</p>${readBtn(L(m.hint))}</div>`}
      ${S.done.size ? `<h3>${L(T.table)}</h3><table>${[...S.done].map(k => `<tr><td><b>${L(M[k].n)}</b></td><td>${L(T.made)}: ${k === 'lipid' ? L(U.gly.n).toLowerCase() + ' + 3 ' + L(U.fat.n).toLowerCase() : L(U[M[k].unit].n).toLowerCase()}</td></tr>`).join('')}</table>` : ''}${S.done.size === 4 ? msg(ok(L(T.all))) : ''}
      <p class="small">${L(W.model)}</p>${vocab(['macro', 'monomer', 'dehyd', 'hydro'])}${labQs('build')}</div></div>`;
    },
    act(a, v) {
      const m = M[S.k];
      if (a === 'mol' || a === 're') { if (v) S.k = v; S.n = 0; S.full = false; S.m = null; }
      if (a === 'unit') {
        if (v !== m.need[S.n]) S.m = no(() => L(S.k === 'lipid' && S.n === 0 && v === 'fat' ? m.hint : T.wrong));
        else { S.n++; S.anim = true; S.m = ok(() => L(S.n === 1 ? T.first : T.joined)); if (S.n === m.need.length) { S.full = true; S.done.add(S.k); S.m = ok(() => fill(T.built, L(m.n)) + ' ' + L(T.joined)); if (S.done.size === 4) { finish('build'); confetti(); } } }
      }
      if (a === 'brk') { S.n--; S.m = info(() => L(T.broke)); }
      paint();
    }
  };
}
