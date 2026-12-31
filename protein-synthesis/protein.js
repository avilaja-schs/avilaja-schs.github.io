/* PROTEIN SYNTHESIS - three labs share the genetic code and one real gene.
   Lab 1 Transcription: build mRNA from the DNA template strand (in the nucleus).
   Lab 2 Translation: read each codon and add the amino acid (at the ribosome).
   Lab 3 Mutations: change one base and see what happens to the protein (silent, missense, nonsense, frameshift). */
Object.assign(VOCAB, {
  dna: [['DNA', 'ADN', 'ADN'], ['The molecule with the instructions (genes) for making proteins. Bases: A, T, G, C.', 'La molécula con las instrucciones (genes) para hacer proteínas. Bases: A, T, G, C.', 'Phân tử chứa chỉ dẫn (gen) để tạo protein. Các base: A, T, G, C.']],
  mrna: [['mRNA', 'ARNm', 'mARN'], ['A copy of one gene that carries the message from the nucleus to a ribosome. Bases: A, U, G, C.', 'Una copia de un gen que lleva el mensaje del núcleo al ribosoma. Bases: A, U, G, C.', 'Bản sao của một gen mang thông tin từ nhân đến ribôxôm. Các base: A, U, G, C.']],
  transcription: [['Transcription', 'Transcripción', 'Phiên mã'], ['Copying DNA into mRNA. It happens in the nucleus.', 'Copiar el ADN en ARNm. Ocurre en el núcleo.', 'Sao chép ADN thành mARN. Diễn ra trong nhân.']],
  translation: [['Translation', 'Traducción', 'Dịch mã'], ['Reading mRNA to build a protein. It happens at a ribosome.', 'Leer el ARNm para construir una proteína. Ocurre en un ribosoma.', 'Đọc mARN để tạo protein. Diễn ra ở ribôxôm.']],
  codon: [['Codon', 'Codón', 'Bộ ba mã hóa (codon)'], ['3 mRNA bases in a row. Each codon stands for one amino acid or "stop".', '3 bases de ARNm seguidas. Cada codón significa un aminoácido o "paro".', '3 base mARN liền nhau. Mỗi codon chỉ một axit amin hoặc "dừng".']],
  anticodon: [['tRNA and anticodon', 'ARNt y anticodón', 'tARN và đối mã'], ['tRNA brings an amino acid. Its 3 bases (anticodon) match the codon.', 'El ARNt trae un aminoácido. Sus 3 bases (anticodón) encajan con el codón.', 'tARN mang một axit amin. 3 base của nó (đối mã) khớp với codon.']],
  amino: [['Amino acid', 'Aminoácido', 'Axit amin'], ['A building block of proteins. There are 20 kinds.', 'Una pieza de las proteínas. Hay 20 tipos.', 'Đơn vị xây dựng protein. Có 20 loại.']],
  ribosome: [['Ribosome', 'Ribosoma', 'Ribôxôm'], ['The cell part that builds proteins.', 'La parte de la célula que construye proteínas.', 'Bộ phận của tế bào tạo ra protein.']],
  mutationP: [['Mutation', 'Mutación', 'Đột biến'], ['A change in the DNA bases.', 'Un cambio en las bases del ADN.', 'Sự thay đổi các base trong ADN.']]
});
/* ---- the genetic code (standard table), read from mRNA ---- */
const BASES = 'UCAG', CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const AA = { F: ['Phe', 'Phenylalanine', 'Fenilalanina', 'Phenylalanin'], L: ['Leu', 'Leucine', 'Leucina', 'Leucin'], S: ['Ser', 'Serine', 'Serina', 'Serin'], Y: ['Tyr', 'Tyrosine', 'Tirosina', 'Tyrosin'], C: ['Cys', 'Cysteine', 'Cisteína', 'Cystein'], W: ['Trp', 'Tryptophan', 'Triptófano', 'Tryptophan'],
  P: ['Pro', 'Proline', 'Prolina', 'Prolin'], H: ['His', 'Histidine', 'Histidina', 'Histidin'], Q: ['Gln', 'Glutamine', 'Glutamina', 'Glutamin'], R: ['Arg', 'Arginine', 'Arginina', 'Arginin'], I: ['Ile', 'Isoleucine', 'Isoleucina', 'Isoleucin'], M: ['Met', 'Methionine (START)', 'Metionina (INICIO)', 'Methionin (BẮT ĐẦU)'],
  T: ['Thr', 'Threonine', 'Treonina', 'Threonin'], N: ['Asn', 'Asparagine', 'Asparagina', 'Asparagin'], K: ['Lys', 'Lysine', 'Lisina', 'Lysin'], V: ['Val', 'Valine', 'Valina', 'Valin'], A: ['Ala', 'Alanine', 'Alanina', 'Alanin'], D: ['Asp', 'Aspartic acid', 'Ácido aspártico', 'Axit aspartic'],
  E: ['Glu', 'Glutamic acid', 'Ácido glutámico', 'Axit glutamic'], G: ['Gly', 'Glycine', 'Glicina', 'Glycin'], '*': ['STOP', 'Stop', 'Paro', 'Dừng'] };
const aaOf = c => CODE[BASES.indexOf(c[0]) * 16 + BASES.indexOf(c[1]) * 4 + BASES.indexOf(c[2])];
const aaName = k => [AA[k][1], AA[k][2], AA[k][3]];
const pairRNA = { T: 'A', A: 'U', G: 'C', C: 'G' }, pairDNA = { A: 'T', T: 'A', G: 'C', C: 'G' }, pairAnti = { A: 'U', U: 'A', G: 'C', C: 'G' };
/* the real start of the human HBB gene (coding strand), cut to 8 codons + a stop codon */
const CODING = 'ATGGTGCATCTGACTCCTGAGGAGTAA', TEMPLATE = [...CODING].map(b => pairDNA[b]).join(''), MRNA = CODING.replace(/T/g, 'U');
const codons = s => s.match(/.{1,3}/g) || [];
function protein(m) { const out = []; for (const c of codons(m)) { if (c.length < 3) break; const k = aaOf(c); out.push(k); if (k === '*') break; } return out; }
const baseBox = (b, cls = '') => `<span class="base ${b === '·' ? 'empty' : b} ${cls}">${b}</span>`;
const chainHTML = (p, ref) => `<div class="chain">${p.map((k, i) => `<span class="aa ${k === '*' ? 'stop' : ''} ${ref && ref[i] !== k ? 'diff' : ''}" title="${esc(L(aaName(k)))}">${AA[k][0]}</span>`).join('<span aria-hidden="true">–</span>')}</div>`;
function codeTable(hi) {
  let s = `<div class="scroll"><table class="code"><tr><th></th>${[...BASES].map(b => `<th>${b}</th>`).join('')}</tr>`;
  for (const a of BASES) { s += `<tr><th>${a}</th>`; for (const b of BASES) s += `<td>${[...BASES].map(c => { const cd = a + b + c, k = aaOf(cd); return `<div ${hi === cd ? 'style="background:#ffd23f;border-radius:6px;color:#2b2200"' : ''}><b>${cd}</b> ${AA[k][0]}</div>`; }).join('')}</td>`; s += '</tr>'; }
  return s + '</table></div>';
}
const cellPic = () => `<svg viewBox="0 0 280 176" aria-hidden="true"><ellipse cx="140" cy="88" rx="132" ry="80" fill="#e6f2ea" stroke="#5a9a6e" stroke-width="3"/><circle cx="95" cy="88" r="42" fill="#d9cdf0" stroke="#6a3fa0" stroke-width="3"/><path d="M70 80 q8 -10 16 0 t16 0 t16 0" stroke="#0b5c9e" stroke-width="4" fill="none"/><path d="M118 98 Q160 120 200 92" stroke="#7a3fa0" stroke-width="4" fill="none" stroke-dasharray="6 4"/><ellipse cx="212" cy="88" rx="18" ry="13" fill="#b07a2a"/><ellipse cx="212" cy="76" rx="13" ry="9" fill="#c99245"/></svg>`;
{
  /* ---------- LAB 1: TRANSCRIPTION ---------- */
  ORDER.push('transcribe');
  const T = {
    short: ['Transcription', 'Transcripción', 'Phiên mã'], blurb: ['Copy DNA into mRNA in the nucleus.', 'Copia el ADN en ARNm en el núcleo.', 'Sao chép ADN thành mARN trong nhân.'],
    lead: ['This is part of the real gene for hemoglobin, the protein in red blood cells that carries oxygen. In the nucleus, the cell copies the DNA template strand into mRNA.', 'Esta es una parte del gen real de la hemoglobina, la proteína de los glóbulos rojos que lleva oxígeno. En el núcleo, la célula copia la hebra molde del ADN en ARNm.', 'Đây là một phần của gen thật tạo hemoglobin, protein trong hồng cầu vận chuyển oxy. Trong nhân, tế bào sao chép mạch khuôn ADN thành mARN.'],
    rule: ['Pairing rules for mRNA: DNA A → mRNA U · DNA T → mRNA A · DNA G → mRNA C · DNA C → mRNA G. mRNA has U (uracil) instead of T.', 'Reglas de pareo para ARNm: ADN A → ARNm U · ADN T → ARNm A · ADN G → ARNm C · ADN C → ARNm G. El ARNm tiene U (uracilo) en vez de T.', 'Quy tắc bắt cặp mARN: ADN A → mARN U · ADN T → mARN A · ADN G → mARN C · ADN C → mARN G. mARN có U (uraxin) thay cho T.'],
    tmpl: ['DNA template strand', 'Hebra molde de ADN', 'Mạch khuôn ADN'], m: ['mRNA you build', 'ARNm que construyes', 'mARN em tạo'],
    tap: ['Tap the mRNA base that pairs with the orange DNA base.', 'Toca la base de ARNm que se aparea con la base de ADN anaranjada.', 'Chạm vào base mARN bắt cặp với base ADN màu cam.'],
    wrong: ['Not yet. DNA {0} pairs with mRNA {1}.', 'Todavía no. ADN {0} se aparea con ARNm {1}.', 'Chưa đúng. ADN {0} bắt cặp với mARN {1}.'],
    fill: ['Finish the rest for me', 'Termina el resto por mí', 'Hoàn thành phần còn lại giúp em'],
    done: ['Done! The mRNA leaves the nucleus and goes to a ribosome. Next: Translation.', '¡Listo! El ARNm sale del núcleo y va a un ribosoma. Siguiente: Traducción.', 'Xong! mARN rời khỏi nhân và đến ribôxôm. Tiếp theo: Dịch mã.'],
    go2: ['Go to Translation', 'Ir a Traducción', 'Đến bài Dịch mã'], again: ['Start again', 'Empezar de nuevo', 'Làm lại'],
    q: { p: ['The DNA template base is A. Which base goes in the mRNA?', 'La base del ADN molde es A. ¿Qué base va en el ARNm?', 'Base trên mạch khuôn ADN là A. Base nào có trong mARN?'], o: [['U', 'U', 'U'], ['T', 'T', 'T'], ['A', 'A', 'A']], w: ['RNA has U instead of T, so A pairs with U.', 'El ARN tiene U en vez de T, así que A se aparea con U.', 'ARN có U thay cho T, nên A bắt cặp với U.'] }
  };
  const S = { built: '', say: null, q: { pick: null } };
  VIEWS.transcribe = {
    short: T.short, blurb: T.blurb, pic: cellPic,
    render() {
      const n = S.built.length, all = n === TEMPLATE.length;
      return `<h2>${L(T.short)}</h2><p class="lead">${L(T.lead)}</p>${readBtn(L(T.lead) + ' ' + L(T.rule))}
      <div class="frame">${L(T.rule)}</div>
      <div class="card"><p><b>${L(T.tmpl)}</b> (3′ → 5′)</p><div class="bases" aria-label="${esc(L(T.tmpl))}">${codons(TEMPLATE).map((c, ci) => `<span class="codon">${[...c].map((b, j) => baseBox(b, ci * 3 + j === n ? 'now' : '')).join('')}</span>`).join('')}</div>
        <p><b>${L(T.m)}</b> (5′ → 3′)</p><div class="bases" aria-live="polite">${codons(MRNA).map((c, ci) => `<span class="codon ${Math.floor(n / 3) === ci && !all ? 'now' : ''}">${[...c].map((_, j) => baseBox(S.built[ci * 3 + j] || '·')).join('')}</span>`).join('')}</div>
        ${all ? msg(ok(L(T.done))) + `<div class="row">${B('next', '', L(T.go2), { c: 'go' })}${B('again', '', L(T.again))}</div>` : `<p>${L(T.tap)}</p><div class="row keys">${['A', 'U', 'G', 'C'].map(b => B('base', b, b, { label: b })).join('')}</div>${msg(S.say)}${n >= 6 ? `<div class="row">${B('fill', '', L(T.fill))}</div>` : ''}`}</div>
      <style>.base.now{outline:4px solid #f08a24;outline-offset:2px}</style>
      ${miniQ('t', T.q, S.q)}${vocab(['dna', 'mrna', 'transcription'])}${labQs('transcribe')}`;
    },
    act(a, v) {
      if (a === 'base') { const want = pairRNA[TEMPLATE[S.built.length]]; if (v === want) { S.built += v; S.say = null; } else S.say = no(fill(T.wrong, TEMPLATE[S.built.length], want)); if (S.built.length === TEMPLATE.length) finish('transcribe'); }
      if (a === 'fill') { S.built = MRNA; finish('transcribe'); }
      if (a === 'again') { S.built = ''; S.say = null; }
      if (a === 'next') return go('translate');
      if (a === 'mini') S.q.pick = +v.split(':')[1];
      paint();
    }
  };
  /* ---------- LAB 2: TRANSLATION ---------- */
  ORDER.push('translate');
  const U = {
    short: ['Translation', 'Traducción', 'Dịch mã'], blurb: ['Read codons and build the protein.', 'Lee codones y construye la proteína.', 'Đọc codon và tạo protein.'],
    lead: ['The ribosome reads the mRNA 3 bases at a time. Each 3 bases is a codon. A tRNA brings the matching amino acid. Use the codon chart to find each amino acid.', 'El ribosoma lee el ARNm de 3 en 3 bases. Cada grupo de 3 es un codón. Un ARNt trae el aminoácido que corresponde. Usa la tabla de codones para encontrar cada aminoácido.', 'Ribôxôm đọc mARN mỗi lần 3 base. Mỗi 3 base là một codon. tARN mang axit amin phù hợp đến. Dùng bảng mã để tìm từng axit amin.'],
    how: ['Find the first letter on the left, the second letter at the top, and the third letter inside the box.', 'Busca la primera letra a la izquierda, la segunda arriba y la tercera dentro del cuadro.', 'Tìm chữ cái thứ nhất bên trái, chữ thứ hai ở trên cùng, và chữ thứ ba trong ô.'],
    codonNow: ['Codon {0}: {1}', 'Codón {0}: {1}', 'Codon {0}: {1}'], anti: ['tRNA anticodon: {0}', 'Anticodón del ARNt: {0}', 'Đối mã của tARN: {0}'],
    which: ['Which amino acid does this codon code for?', '¿Qué aminoácido indica este codón?', 'Codon này mã hóa axit amin nào?'],
    wrong: ['Not yet. Look again at the chart.', 'Todavía no. Mira la tabla otra vez.', 'Chưa đúng. Xem lại bảng mã.'],
    stop: ['STOP codon! The ribosome lets go. The new protein chain folds into its shape. The real beta-globin protein is about 146 amino acids long. We made the first 8.', '¡Codón de PARO! El ribosoma suelta la cadena. La proteína nueva se dobla y toma su forma. La beta-globina real tiene unos 146 aminoácidos. Hicimos los primeros 8.', 'Codon DỪNG! Ribôxôm thả chuỗi ra. Chuỗi protein mới gấp lại thành hình dạng của nó. Protein beta-globin thật dài khoảng 146 axit amin. Chúng ta làm 8 cái đầu tiên.'],
    chain: ['Protein chain', 'Cadena de proteína', 'Chuỗi protein'], go3: ['Go to Mutations', 'Ir a Mutaciones', 'Đến bài Đột biến'], again: ['Start again', 'Empezar de nuevo', 'Làm lại'],
    q: { p: ['How many bases are in one codon?', '¿Cuántas bases hay en un codón?', 'Một codon có bao nhiêu base?'], o: [['3', '3', '3'], ['2', '2', '2'], ['20', '20', '20']], w: ['A codon is 3 bases. Each codon stands for one amino acid or stop.', 'Un codón tiene 3 bases. Cada codón significa un aminoácido o paro.', 'Một codon gồm 3 base. Mỗi codon chỉ một axit amin hoặc dừng.'] }
  };
  const CS = codons(MRNA), R = { i: 0, made: [], opts: null, say: null, q: { pick: null } };
  function options() { const k = aaOf(CS[R.i]); if (k === '*') return null; const others = shuffle(Object.keys(AA).filter(x => x !== k && x !== '*')).slice(0, 2); return shuffle([k, ...others]); }
  R.opts = options();
  const ribo = () => { const show = CS.slice(Math.max(0, R.i - 2), R.i + 3), off = Math.max(0, R.i - 2);
    return `<svg viewBox="0 0 640 210" style="width:100%;height:auto;display:block" aria-hidden="true"><path d="M10 150 H630" stroke="#7a3fa0" stroke-width="5"/>${show.map((c, j) => { const x = 40 + j * 120, now = off + j === R.i; return `<g><rect x="${x}" y="152" width="108" height="34" rx="6" fill="${now ? '#ffd23f' : 'var(--panel)'}" stroke="#7a3fa0" stroke-width="2"/><text x="${x + 54}" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="${now ? '#2b2200' : 'var(--ink)'}" font-family="ui-monospace,Consolas,monospace">${c}</text></g>`; }).join('')}
    <ellipse cx="${40 + (R.i - off) * 120 + 54}" cy="150" rx="120" ry="44" fill="#b07a2a" opacity=".28"/><ellipse cx="${40 + (R.i - off) * 120 + 54}" cy="112" rx="88" ry="34" fill="#c99245" opacity=".35"/>
    ${R.i < CS.length && aaOf(CS[R.i]) !== '*' ? `<g transform="translate(${40 + (R.i - off) * 120 + 54} 70)"><path d="M-30 50 V10 H30 V50" fill="none" stroke="#19733f" stroke-width="5"/><text y="68" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)" font-family="ui-monospace,Consolas,monospace">${[...CS[R.i]].map(b => pairAnti[b]).join('')}</text><circle cy="-8" r="20" fill="#f3d9b1" stroke="#b07a2a" stroke-width="3"/><text y="-2" text-anchor="middle" font-size="15" font-weight="800" fill="#3a2600">?</text></g>` : ''}</svg>`; };
  VIEWS.translate = {
    short: U.short, blurb: U.blurb,
    pic: () => `<path d="M10 120 H270" stroke="#7a3fa0" stroke-width="5"/><ellipse cx="140" cy="118" rx="70" ry="30" fill="#b07a2a" opacity=".5"/><ellipse cx="140" cy="92" rx="52" ry="24" fill="#c99245" opacity=".6"/>${['Met', 'Val', 'His', 'Leu'].map((a, i) => `<circle cx="${60 + i * 34}" cy="${48 - i * 4}" r="15" fill="#f3d9b1" stroke="#b07a2a" stroke-width="2"/><text x="${60 + i * 34}" y="${53 - i * 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#3a2600">${a}</text>`).join('')}`,
    render() {
      const end = R.i >= CS.length || aaOf(CS[R.i]) === '*', cd = CS[Math.min(R.i, CS.length - 1)];
      return `<h2>${L(U.short)}</h2><p class="lead">${L(U.lead)}</p>${readBtn(L(U.lead) + ' ' + L(U.how))}
      <div class="stage">${ribo()}</div>
      <div class="two"><div class="card">${end ? msg(ok(L(U.stop))) + `<div class="row">${B('next', '', L(U.go3), { c: 'go' })}${B('again', '', L(U.again))}</div>` :
        `<p class="big">${fill(U.codonNow, R.i + 1, cd)}</p><p>${fill(U.anti, [...cd].map(b => pairAnti[b]).join(''))}</p><p><b>${L(U.which)}</b></p><div class="choices">${R.opts.map(k => B('aa', k, `${AA[k][0]} · ${L(aaName(k))}`)).join('')}</div>${msg(R.say)}`}
        <h3 style="margin-top:12px">${L(U.chain)}</h3>${R.made.length ? chainHTML(R.made) : '<p class="small">—</p>'}</div>
      <div class="card"><p class="small">${L(U.how)}</p>${codeTable(end ? null : cd)}</div></div>
      ${miniQ('u', U.q, R.q)}${vocab(['codon', 'anticodon', 'amino', 'ribosome', 'translation'])}${labQs('translate')}`;
    },
    act(a, v) {
      if (a === 'aa') { if (v === aaOf(CS[R.i])) { R.made.push(v); R.i++; R.say = null; if (aaOf(CS[R.i]) === '*') { R.made.push('*'); finish('translate'); } else R.opts = options(); } else R.say = no(L(U.wrong)); }
      if (a === 'again') { R.i = 0; R.made = []; R.say = null; R.opts = options(); }
      if (a === 'next') return go('mutate');
      if (a === 'mini') R.q.pick = +v.split(':')[1];
      paint();
    }
  };
  /* ---------- LAB 3: MUTATIONS ---------- */
  ORDER.push('mutate');
  const M = {
    short: ['Mutations', 'Mutaciones', 'Đột biến'], blurb: ['Change one base. What happens?', 'Cambia una base. ¿Qué pasa?', 'Đổi một base. Điều gì xảy ra?'],
    lead: ['A mutation is a change in the DNA. Try the 4 kinds below, or tap any mRNA base to change it yourself. Watch the protein.', 'Una mutación es un cambio en el ADN. Prueba los 4 tipos de abajo o toca cualquier base del ARNm para cambiarla. Observa la proteína.', 'Đột biến là sự thay đổi trong ADN. Hãy thử 4 loại dưới đây, hoặc chạm vào bất kỳ base mARN nào để tự đổi. Quan sát protein.'],
    presets: [['Sickle cell', 'Células falciformes', 'Hồng cầu hình liềm'], ['Silent', 'Silenciosa', 'Đột biến im lặng'], ['Nonsense (early stop)', 'Sin sentido (paro temprano)', 'Vô nghĩa (dừng sớm)'], ['Frameshift (extra base)', 'Corrimiento (base extra)', 'Dịch khung (thêm một base)'], ['Normal gene', 'Gen normal', 'Gen bình thường']],
    normal: ['Normal mRNA and protein', 'ARNm y proteína normales', 'mARN và protein bình thường'], yours: ['Your mRNA and protein', 'Tu ARNm y proteína', 'mARN và protein của em'],
    tapBase: ['Tap a base to change it (A → U → G → C).', 'Toca una base para cambiarla (A → U → G → C).', 'Chạm vào một base để đổi (A → U → G → C).'],
    kind: { same: ['No mutation. Same protein.', 'Sin mutación. La misma proteína.', 'Không có đột biến. Protein giống nhau.'],
      silent: ['Silent mutation: the base changed, but the codon still means the same amino acid. The protein is the same.', 'Mutación silenciosa: cambió la base, pero el codón significa el mismo aminoácido. La proteína es igual.', 'Đột biến im lặng: base đã đổi, nhưng codon vẫn chỉ cùng axit amin. Protein không đổi.'],
      missense: ['Missense mutation: one amino acid changed. The protein may fold or work differently.', 'Mutación de sentido erróneo: cambió un aminoácido. La proteína puede doblarse o funcionar diferente.', 'Đột biến sai nghĩa: một axit amin bị đổi. Protein có thể gấp hoặc hoạt động khác đi.'],
      nonsense: ['Nonsense mutation: a codon became STOP too early. The protein is too short and usually does not work.', 'Mutación sin sentido: un codón se volvió PARO muy pronto. La proteína queda muy corta y casi nunca funciona.', 'Đột biến vô nghĩa: một codon thành DỪNG quá sớm. Protein quá ngắn và thường không hoạt động.'],
      nostart: ['The start codon (AUG) is gone. The ribosome cannot find where to start, so this protein is not made.', 'El codón de inicio (AUG) desapareció. El ribosoma no encuentra dónde empezar, así que no se hace esta proteína.', 'Codon mở đầu (AUG) đã mất. Ribôxôm không tìm được chỗ bắt đầu nên protein này không được tạo ra.'],
      frameshift: ['Frameshift: a base was added, so every codon after it is read wrong. Many amino acids change.', 'Corrimiento del marco: se añadió una base, así que cada codón después se lee mal. Cambian muchos aminoácidos.', 'Đột biến dịch khung: thêm một base nên mọi codon sau đó bị đọc sai. Nhiều axit amin thay đổi.'] },
    sickle: ['This is the real sickle cell mutation: GAG → GUG in codon 7 (often called codon 6, because the first Met is cut off later). Glutamic acid (Glu) becomes valine (Val). The hemoglobin sticks together and red blood cells can bend into a sickle (C) shape.', 'Esta es la mutación real de las células falciformes: GAG → GUG en el codón 7 (a menudo llamado codón 6 porque la primera Met se corta después). El ácido glutámico (Glu) se vuelve valina (Val). La hemoglobina se pega y los glóbulos rojos pueden doblarse en forma de hoz (C).', 'Đây là đột biến hồng cầu hình liềm thật: GAG → GUG ở codon 7 (thường gọi là codon 6 vì Met đầu tiên bị cắt bỏ sau đó). Axit glutamic (Glu) thành valin (Val). Hemoglobin dính lại và hồng cầu có thể cong thành hình lưỡi liềm (chữ C).'],
    q: { p: ['A mutation changes GAG to GUG. Glu becomes Val. What kind of mutation is it?', 'Una mutación cambia GAG por GUG. Glu se vuelve Val. ¿Qué tipo de mutación es?', 'Đột biến đổi GAG thành GUG. Glu thành Val. Đó là loại đột biến nào?'], o: [['Missense', 'Sentido erróneo', 'Sai nghĩa'], ['Silent', 'Silenciosa', 'Im lặng'], ['Nonsense', 'Sin sentido', 'Vô nghĩa']], w: ['One amino acid changed to a different one: missense.', 'Un aminoácido cambió por otro: sentido erróneo.', 'Một axit amin đổi thành axit amin khác: sai nghĩa.'] }
  };
  const PRE = [MRNA.slice(0, 19) + 'U' + MRNA.slice(20), MRNA.slice(0, 11) + 'A' + MRNA.slice(12), MRNA.slice(0, 18) + 'U' + MRNA.slice(19), MRNA.slice(0, 6) + 'A' + MRNA.slice(6), MRNA];
  const X = { m: MRNA, pre: 4, q: { pick: null } };
  function kind(m) {
    if (m === MRNA) return 'same'; if (m.slice(0, 3) !== 'AUG') return 'nostart'; if (m.length !== MRNA.length) return 'frameshift';
    const a = protein(MRNA), b = protein(m); if (b.length < a.length && b[b.length - 1] === '*') return 'nonsense';
    return a.join() === b.join() ? 'silent' : 'missense';
  }
  VIEWS.mutate = {
    short: M.short, blurb: M.blurb,
    pic: () => `<g transform="translate(30 50)">${['G', 'A', 'G'].map((b, i) => `<rect x="${i * 34}" y="0" width="30" height="36" rx="6" fill="${b === 'G' ? '#19733f' : '#d55e00'}"/><text x="${i * 34 + 15}" y="26" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${b}</text>`).join('')}<path d="M110 18 h30" stroke="var(--ink)" stroke-width="4"/><path d="M134 8 l12 10 -12 10" fill="none" stroke="var(--ink)" stroke-width="4"/>${['G', 'U', 'G'].map((b, i) => `<rect x="${156 + i * 34}" y="0" width="30" height="36" rx="6" fill="${b === 'G' ? '#19733f' : '#7a3fa0'}"/><text x="${171 + i * 34}" y="26" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${b}</text>`).join('')}</g><path d="M90 120 q50 -40 100 0" stroke="#c0392b" stroke-width="16" fill="none" stroke-linecap="round"/>`,
    render() {
      const k = kind(X.m), ref = protein(MRNA), mine = protein(X.m);
      return `<h2>${L(M.short)}</h2><p class="lead">${L(M.lead)}</p>${readBtn(L(M.lead))}
      <div class="row">${M.presets.map((p, i) => B('pre', i, L(p), { on: X.pre === i })).join('')}</div>
      <div class="card"><h3>${L(M.normal)}</h3><div class="bases">${codons(MRNA).map(c => `<span class="codon">${[...c].map(b => baseBox(b)).join('')}</span>`).join('')}</div>${chainHTML(ref)}</div>
      <div class="card"><h3>${L(M.yours)}</h3><p class="small">${L(M.tapBase)}</p><div class="bases">${codons(X.m).map((c, ci) => `<span class="codon">${[...c].map((b, j) => `<button class="base mbase ${b}" data-a="flip" data-v="${ci * 3 + j}" aria-label="${b} ${ci * 3 + j + 1}" ${X.m[ci * 3 + j] !== MRNA[ci * 3 + j] || X.m.length !== MRNA.length ? 'style="outline:3px solid #c0392b"' : ''}>${b}</button>`).join('')}</span>`).join('')}</div>${k === 'nostart' ? '<p class="big">—</p>' : chainHTML(mine, ref)}
        ${msg(k === 'same' ? info(L(M.kind.same)) : k === 'silent' ? ok(L(M.kind.silent)) : no(L(M.kind[k])))}${X.pre === 0 ? `<p>${L(M.sickle)}</p>${readBtn(L(M.sickle))}` : ''}</div>
      ${miniQ('x', M.q, X.q)}${vocab(['mutationP', 'codon', 'amino'])}${labQs('mutate')}`;
    },
    act(a, v) {
      if (a === 'pre') { X.pre = +v; X.m = PRE[X.pre]; }
      if (a === 'flip') { const i = +v, nx = { A: 'U', U: 'G', G: 'C', C: 'A' }; X.m = X.m.slice(0, i) + nx[X.m[i]] + X.m.slice(i + 1); X.pre = -1; }
      if (a === 'mini') { X.q.pick = +v.split(':')[1]; if (X.q.pick === 0) finish('mutate'); }
      paint();
    }
  };
}
