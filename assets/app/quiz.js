// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Geografisk quiz: lande, byer, hovedstæder og flag
'use strict';

// ================================================= geografisk quiz
const QUIZ = {
  land: [AtlasSprog.tekst('Find landet'), AtlasSprog.tekst('Klik på landet på et kort uden navne')],
  by: [AtlasSprog.tekst('Find byen'), AtlasSprog.tekst('Klik så tæt på byen, som du kan')],
  navn: [AtlasSprog.tekst('Hvilket land er det?'), AtlasSprog.tekst('Landet er farvet på kortet')],
  hs: [AtlasSprog.tekst('Hovedstæder'), AtlasSprog.tekst('Vælg den rigtige af fire')],
  flag: [AtlasSprog.tekst('Flag'), AtlasSprog.tekst('Hvilket land hører flaget til?')],
  mix: [AtlasSprog.tekst('Blandet'), AtlasSprog.tekst('Lidt af det hele')],
};
const QF = { ret: '#3f9d63', galt: '#d2342a', sp: '#3b78c2' }, QENS = [['ROU', 'TCD'], ['IDN', 'MCO'], ['NLD', 'LUX']];   // flag, der næsten er ens, må ikke stå over for hinanden
const QTVIST = ['ISR', 'PSE'];                                                                   // hovedstaden er omstridt
let qz = null, qValg = { del: '', svaer: false, ...(husk.quizvalg || {}) };
const quizIGang = () => !!qz && !qz.slut;
const qBland = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const qKendt = l => { const b = l.bef ? l.bef[0] : 0; return b > 9e6 || l.lr <= 4 && b > 3e6 || l.lr <= 3 && b > 1e6 || l.k === 'ISL' || qValg.del === 'Norden'; };
const qLande = (alle = qValg.svaer) => { const u = Object.values(L).filter(l => (l.selv || qValg.del === 'Norden') && l.k !== 'ATA' && iDel(l.k, qValg.del) && (alle || qKendt(l))); return u.length < 8 && !alle ? qLande(true) : u; };
const qByer = (alle = qValg.svaer) => { const n = qValg.del === 'Norden', u = S.filter(q => beboet(q) && L[q[4]] && iDel(q[4], qValg.del) && (alle ? q[7] || q[5] >= (n ? 4e4 : 5e5) : n ? q[7] || q[5] >= 1.2e5 : q[7] ? q[5] >= 5e5 && qKendt(L[q[4]]) : q[5] >= 3e6)); return u.length < 10 && !alle ? qByer(true) : u; };
const qHs = l => l.hs.length === 1 && !QTVIST.includes(l.k) && !rens(l.hs[0]).includes(rens(l.n)) && !rens(byN(l.hs[0])).includes(rens(l.n)) && !rens(l.n).includes(rens(byN(l.hs[0])));
const qNoegle = t => [t, qValg.del, qValg.svaer ? 's' : 'l'].join();

function quizSlut() { qz = null; Kort.quiz(null); $('#ramme').classList.remove('quiz'); }
const quizHjem = () => Kort.til(...(DELE[qValg.del] || [12, 20, 1]));
function quizMenu() {
  if (!D) return; quizSlut();
  vis('quiz', AtlasSprog.skabelon`<h2>Quiz</h2><p>Hvor godt kender du verden? Du får op til ti spørgsmål og højst ti point for hvert.</p><div class="qvalg"><label>Område<select id="qdel"><option value="">Hele verden</option>${Object.keys(DELE).filter(d => d !== 'Antarktis').map(d => AtlasSprog.skabelon`<option value="${esc(d)}"${d === qValg.del ? ' selected' : ''}>${esc(AtlasSprog.tekst(d))}</option>`).join('')}</select></label><label>Sværhed<select id="qsv"><option value="">Let: de kendte</option><option value="1"${qValg.svaer ? ' selected' : ''}>Svær: alle</option></select></label></div><div class="klas" id="qtyper"></div>`);
  const typer = () => { const b = husk.quiz || {}; $('#qtyper').innerHTML = Object.entries(QUIZ).map(([k, q]) => AtlasSprog.skabelon`<button data-qt="${k}"><b>${q[0]}</b><span>${q[1]}</span>${b[qNoegle(k)] !== undefined ? AtlasSprog.skabelon`<em>Bedste: ${b[qNoegle(k)]} %</em>` : ''}</button>`).join(''); };
  const skift = () => { qValg = { del: $('#qdel').value, svaer: !!$('#qsv').value }; gem('quizvalg', qValg); typer(); }; typer(); $('#qdel').onchange = $('#qsv').onchange = skift; $('#qtyper').onclick = e => { const b = e.target.closest('[data-qt]'); if (b) quizStart(b.dataset.qt); };
}
function qValgmuligheder(t, l) {              // tre forkerte svar, helst fra samme verdensdel og i den svære udgave fra samme egn
  const ok = q => q.k !== l.k && (t !== 'hs' || qHs(q)) && !(t === 'flag' && QENS.some(p => p.includes(q.k) && p.includes(l.k))), pulje = qBland(Object.values(L).filter(q => (q.selv || qValg.del === 'Norden' && iDel(q.k, 'Norden')) && q.k !== 'ATA' && ok(q)));
  const v = q => (iDel(q.k, qValg.del) ? 0 : 8) + (q.kd === l.kd ? 0 : 4) + (qValg.svaer ? q.sub === l.sub ? 0 : 1 : qKendt(q) ? 0 : 2); return qBland([l, ...pulje.sort((a, b) => v(a) - v(b)).slice(0, 3)]).map(q => q.k);
}
function quizStart(type, igen) {
  const typer = type === 'mix' ? ['land', 'by', 'navn', 'hs', 'flag'] : [type], brugt = new Set(), pul = {}; let sp = igen;
  if (!sp) {
    sp = []; for (const t of typer) pul[t] = qBland(t === 'by' ? qByer() : t === 'hs' ? qLande().filter(qHs) : qLande());
    for (let i = 0; sp.length < 10 && i < 50; i++) { const t = typer[i % typer.length]; let q; while ((q = pul[t].pop()) && t !== 'by' && brugt.has(q.k)); if (!q) continue; if (t === 'by') sp.push({ t, i: q.i }); else { brugt.add(q.k); sp.push({ t, k: q.k }); } }
    sp = qBland(sp);
  }
  // ryd kortet for det, der kan forstyrre eller røbe svaret
  if (maaler) maal(false); if (herTil) herSkift(false); if (rejse) rejsSlut(); if (hi) stil('fysisk'); if (wk) vejrSkift(false); if (visning && visning !== 'quiz') luk();
  valgt = null; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); $('#ramme').classList.add('quiz');
  qz = { type, sp: sp.map(q => ({ t: q.t, k: q.k, i: q.i, sv: ['navn', 'hs', 'flag'].includes(q.t) ? qValgmuligheder(q.t, L[q.k]) : null })), nr: 0, point: 0, oevelse: !!igen, slut: false }; quizVis();
}
const qDele = () => new Set(Object.keys(L).filter(k => iDel(k, qValg.del)));
function qKort(o = {}) { Kort.quiz({ dele: qDele(), ringe: new Set(qLande(true).map(l => l.k)), farver: {}, navne: [], punkter: [], streg: null, klik: null, ...o }); }
function quizVis() {
  const q = qz.sp[qz.nr], l = L[q.k], s = S[q.i], kort = q.t === 'land' || q.t === 'by', top = AtlasSprog.skabelon`<p class="under">${AtlasSprog.saetning`Spørgsmål ${qz.nr + 1} af ${qz.sp.length}`} · ${AtlasSprog.saetning`${qz.point} point`}</p><div class="qbar"><i style="width:${(qz.nr + 1) / qz.sp.length * 100}%"></i></div>`;
  const sp = { land: () => AtlasSprog.skabelon`<p class="qs">Find landet på kortet</p><h2>${esc(l.n)}</h2>`, by: () => AtlasSprog.skabelon`<p class="qs">Find byen på kortet</p><h2>${esc(stedN(s))}</h2><p class="under">${esc(L[s[4]].n)}</p>`, navn: () => AtlasSprog.html('<h2>Hvilket land er farvet blåt?</h2>'), hs: () => AtlasSprog.skabelon`<p class="qs">Hvad hedder hovedstaden?</p><h2>${esc(l.n)}</h2>`, flag: () => AtlasSprog.skabelon`<h2>Hvilket land har dette flag?</h2><img class="qflag" src="flag/${l.i2}.svg" alt="Flaget, du skal genkende">` }[q.t]();
  vis('quiz', AtlasSprog.skabelon`${top}${sp}${kort ? AtlasSprog.html('<p>Klik på kortet. Zoom ind, hvis det er småt.</p>') : AtlasSprog.skabelon`<div class="qsvar">${q.sv.map((k, i) => AtlasSprog.skabelon`<button data-qs="${k}"><kbd>${i + 1}</kbd>${esc(q.t === 'hs' ? byN(L[k].hs[0]) : L[k].n)}</button>`).join('')}</div>`}<div id="qud" role="status"></div><div class="knapper"><button class="knap h" id="qn" hidden>Næste</button><button class="knap" id="qstop">Stop quizzen</button></div>`);
  $('#qstop').onclick = () => { qz = null; quizMenu(); }; $('#qn').onclick = quizNaeste; const v = $('.qsvar', ind); if (v) v.onclick = e => { const b = e.target.closest('[data-qs]'); if (b) quizSvar(b.dataset.qs); };
  if (kort) { qKort(q.t === 'land' ? { klik: quizKlik } : { klik: quizKlik, ringe: new Set() }); quizHjem(); if (tast) $('#kort').focus({ preventScroll: true }); } else if (q.t === 'flag') { qKort(); quizHjem(); } else { qKort({ farver: { [q.k]: QF.sp }, ringe: new Set() }); Kort.quizTil(q.k); }
}
function quizKlik(g, liste) {                 // liste: landene under klikket, også de helt små, der er vist med en ring
  if (!quizIGang() || qz.sp[qz.nr].point !== undefined) return; const q = qz.sp[qz.nr];
  if (q.t === 'by') {
    const s = S[q.i], m = [s[2], s[3]], d = Kort.km(g, m), fuld = qValg.del === 'Norden' ? 75 : 150, p = Math.max(0, Math.min(10, Math.round(10 * (1 - (d - fuld) / (fuld * 9))))), f = p >= 5 ? QF.ret : QF.galt;
    qKort({ ringe: new Set(), punkter: [[...g, f, ''], [...m, QF.sp, stedN(s)]], streg: [g, m] }); if (!Kort.synlig(m)) Kort.til(m[0], m[1], 4);
    return quizFacit(p, AtlasSprog.saetning`Du ramte ${kmT(d)} fra ${stedN(s)}.`);
  }
  if (!liste.length) { $('#qud').innerHTML = AtlasSprog.html('<p>Det er havet. Prøv igen.</p>'); return; }
  quizSvar(liste.includes(q.k) ? q.k : liste[0]);
}
function quizSvar(k) {
  if (!quizIGang() || qz.sp[qz.nr].point !== undefined) return; const q = qz.sp[qz.nr], ret = k === q.k, l = L[q.k], farver = { [q.k]: QF.ret }; if (!ret) farver[k] = QF.galt;
  qKort({ farver, navne: ret ? [q.k] : [q.k, k], ...(q.t === 'land' ? {} : { ringe: new Set() }) }); if (q.t === 'flag' || q.t === 'land' && !Kort.quizSes(q.k)) Kort.quizTil(q.k);
  $$('[data-qs]', ind).forEach(b => { b.disabled = true; if (b.dataset.qs === q.k) b.classList.add('ret'); else if (b.dataset.qs === k) b.classList.add('galt'); });
  quizFacit(ret ? 10 : 0, ret ? '' : q.t === 'land' ? AtlasSprog.saetning`Du klikkede på ${L[k].n}. ${l.n} er vist med grønt.` : q.t === 'hs' ? AtlasSprog.saetning`Hovedstaden hedder ${byN(l.hs[0])}.` : AtlasSprog.saetning`Det er ${l.n}.`);
}
function quizFacit(p, t) {
  qz.sp[qz.nr].point = p; qz.point += p; const h = p === 10 ? AtlasSprog.tekst('Rigtigt!') : p >= 5 ? AtlasSprog.tekst('Tæt på!') : AtlasSprog.tekst('Ikke helt.');
  $('#qud').innerHTML = AtlasSprog.skabelon`<p class="${p >= 5 ? 'qret' : 'qgalt'}"><b>${h}</b> ${esc(t)} ${AtlasSprog.saetning`${p} point`}</p>`; const n = $('#qn'); n.hidden = false; n.textContent = qz.nr + 1 < qz.sp.length ? AtlasSprog.tekst('Næste') : AtlasSprog.tekst('Se resultatet'); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
}
function quizNaeste() { if (!quizIGang() || qz.sp[qz.nr].point === undefined) return; if (++qz.nr < qz.sp.length) quizVis(); else quizResultat(); }
function quizResultat() {
  const r = qz, max = r.sp.length * 10, pct = Math.round(r.point / max * 100), k = qNoegle(r.type), b = husk.quiz || {}, rek = !r.oevelse && (b[k] === undefined || pct > b[k]), foer = b[k], galt = r.sp.filter(q => q.point < 5);
  if (rek) gem('quiz', { ...b, [k]: pct }); r.slut = true; Kort.quiz(null); $('#ramme').classList.remove('quiz'); quizHjem();
  const navn = q => q.t === 'by' ? AtlasSprog.skabelon`<button class="link" data-sted="${q.i}">${esc(stedN(S[q.i]))}</button>` : AtlasSprog.skabelon`<button class="link" data-land="${q.k}">${esc(L[q.k].n)}</button>${q.t === 'hs' ? AtlasSprog.skabelon` <small>${esc(byN(L[q.k].hs[0]))}</small>` : ''}`;
  vis('quiz', AtlasSprog.skabelon`<h2>${pct === 100 ? AtlasSprog.tekst('Alt rigtigt!') : pct >= 80 ? AtlasSprog.tekst('Flot klaret!') : pct >= 50 ? AtlasSprog.tekst('Godt gået!') : AtlasSprog.tekst('Godt forsøgt!')}</h2><p class="qpoint">${AtlasSprog.saetning`${r.point} af ${max} point`}</p><p class="under">${QUIZ[r.type][0]} · ${esc(AtlasSprog.tekst(qValg.del || 'Hele verden'))} · ${qValg.svaer ? AtlasSprog.tekst('Svært niveau') : AtlasSprog.tekst('Let niveau')}</p>${rek ? foer === undefined ? '' : AtlasSprog.skabelon`<p><b>Ny rekord!</b> Den gamle var ${foer} %.</p>` : r.oevelse ? '' : AtlasSprog.skabelon`<p>Din bedste er ${foer} %.</p>`}
    <div class="knapper"><button class="knap h" id="qigen">Spil igen</button>${galt.length ? AtlasSprog.skabelon`<button class="knap" id="qoev">Øv dem, du missede (${galt.length})</button>` : ''}<button class="knap" id="qmenu">Vælg en anden quiz</button></div><h3>Dine svar</h3><ol class="qliste">${r.sp.map(q => AtlasSprog.skabelon`<li class="${q.point >= 5 ? 'qret' : 'qgalt'}"><span>${navn(q)}</span><span>${AtlasSprog.saetning`${q.point} point`}</span></li>`).join('')}</ol><p class="under">Klik på et navn for at læse mere.</p>`);
  $('#qigen').onclick = () => quizStart(r.type); $('#qmenu').onclick = quizMenu; if (galt.length) $('#qoev').onclick = () => quizStart(r.type, qBland(galt));
}
function quizTast(e) {                        // under quizzen gælder kun quizzens egne taster
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select,textarea')) return; if (e.key === 'Escape') { e.preventDefault(); qz = null; return quizMenu(); }
  const b = /^[1-4]$/.test(e.key) && $$('[data-qs]', ind)[e.key - 1]; if (b && !b.disabled) { e.preventDefault(); quizSvar(b.dataset.qs); } else if (e.key === 'Home') { e.preventDefault(); quizHjem(); } else if (e.key === 'Enter' && !e.target.closest('button') && qz.sp[qz.nr].point !== undefined) { e.preventDefault(); quizNaeste(); }
}
