// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Register og søgefelt
'use strict';

// ================================================= register og søgning
const rens = Regn.rens, fold = Regn.fold;
const bog = s => s.replace(/å/g, 'a').replace(/ø/g, 'o').replace(/æ/g, 'ae');   // engelsk alfabet: Århus står under A
let reg = [];
const iNiveau = q => q[0] !== 'b' || (niv ? !q.n || q.n >= niv : !q[9]);
let niv = husk.byer ?? 5000;
function bygRegister() {
  const c = new Intl.Collator(AtlasSprog.locale);
  reg = [...Object.values(L).map(l => ({ n: l.n, a: [l.en, l.da, l.k], t: 'l', id: l.k, art: l.selv ? AtlasSprog.tekst('Land') : AtlasSprog.tekst('Område'), l: AtlasSprog.tekst(l.kd), v: 9e9 })),
    ...S.filter(iNiveau).map(q => ({ n: AtlasSprog.sted(q), a: [q[8], q[1]], t: 'moig'.includes(q[0]) ? 'm' : q[0], id: q.i, art: q[7] && q[0] === 'b' ? AtlasSprog.tekst('Hovedstad') : q[0] === 't' ? AtlasSprog.saetning`Bjerg, ${tal(q[5])} m` : ART[q[0]], l: L[q[4]] ? L[q[4]].n : posT(q[2], q[3]), v: q[5] + (q[0] === 'b' ? 0 : 6e5 - q[6] * 5e4) })),
    ...arv.map((a, i) => ({ n: arvNavn(a), a: [a.en, a.n], t: 'arv', id: i, art: AtlasSprog.tekst('Verdensarv'), l: a.l.map(k => L[k] && L[k].n).filter(Boolean).join(', '), v: 1e4 })),
    ...parker.map((a, i) => ({ n: parkNavn(a), a: [a.en, a.n], t: 'park', id: i, art: parkSlags(a), l: a.l.map(k => L[k] && L[k].n).filter(Boolean).join(', '), v: a.r ? 2e4 : 5e3 })),
    ...DYR.D.map(d => ({ n: d.n, a: [d.en, d.da, d.la], t: 'dyr', id: d.id, art: AtlasSprog.tekst('Dyr'), l: DYR.R.find(r => r.id === d.r).n, v: 3e4 })),
    ...ORDBOG.O.map(o => ({ n: o.n, a: [o.da, ...o.a], t: 'ord', id: o.id, art: AtlasSprog.tekst('Fagordbog'), l: ORDBOG.G[o.g], v: 2e4 }))];
  reg.forEach(r => { const u = r.n.replace(/^[^\p{L}\d]+/u, '') || r.n; r.s = rens(u); r.sa = [...new Set(r.a.filter(Boolean).map(rens))].filter(x => x !== r.s); const u1 = [r.s, ...r.sa], u2 = u1.map(fold); r.b = u2.every((x, i) => x === u1[i]) ? null : [...new Set(u2)]; r.o = u; delete r.a; }); reg.sort((a, b) => c.compare(a.o, b.o)); reg.forEach((r, i) => r.ix = i);
}
// 0: samme navn, 1: begynder med, 2: indeholder, 9: ikke fundet. En halv lægges til, når det kun passer uden særlige bogstaver.
function passer(r, q, qf) {
  if (r.s === q || r.sa.includes(q)) return 0; if (r.s.startsWith(q) || r.sa.some(x => x.startsWith(q))) return 1; if (r.s.includes(q) || r.sa.some(x => x.includes(q))) return 2;
  if (r.b) { if (r.b.includes(qf)) return .5; if (r.b.some(x => x.startsWith(qf))) return 1.5; if (r.b.some(x => x.includes(qf))) return 2.5; }
  else if (qf !== q) { if (r.s === qf || r.sa.includes(qf)) return .5; if (r.s.startsWith(qf) || r.sa.some(x => x.startsWith(qf))) return 1.5; }
  return 9;
}
function ligner(q, kun, antal = 8) {       // bedste gæt ved stavefejl
  q = fold(rens(q.trim())); const n = q.length; if (n < 4) return []; let max = n < 6 ? 1 : n < 9 ? 2 : 3; const u = [];
  for (const r of reg) {
    if (kun && !kun(r)) continue; let d = 9;
    for (const x of r.b || [r.s, ...r.sa]) { d = Math.min(d, Regn.afstand(q, x, max)); if (n >= 6 && x.length > n) d = Math.min(d, Regn.afstand(q, x.slice(0, n), max - 1) + .5); }
    if (d <= max) u.push([d, r]);
  }
  u.sort((a, b) => a[0] - b[0] || b[1].v - a[1].v); return u.filter(a => a[0] <= u[0][0] + .5).slice(0, antal).map(a => a[1]);
}
const find = (q, kun) => { q = rens(q.trim()); const qf = fold(q), a = [], b = []; for (const r of reg) { if (kun && !kun(r)) continue; const p = passer(r, q, qf); if (p < 2) a.push(r); else if (p < 9) b.push(r); } return a.length || b.length ? [a, b] : [ligner(q, kun, 40), []]; };
function bedst(q, antal) {                 // de bedste forslag uden at sortere hele registret
  q = rens(q.trim()); const qf = fold(q), u = [];
  for (const r of reg) {
    const p = passer(r, q, qf); if (p === 9) continue; if (u.length === antal) { const s = u[antal - 1]; if (p > s[0] || p === s[0] && r.v <= s[1].v) continue; u.pop(); }
    let i = u.length; while (i && (p < u[i - 1][0] || p === u[i - 1][0] && r.v > u[i - 1][1].v)) i--; u.splice(i, 0, [p, r]);
  } return u.map(a => a[1]);
}
const aabn = r => r.t === 'hash' ? aabnHash(r.h) : r.t === 'xy' ? her(r.g, 12) : r.t === 'l' ? land(r.id) : r.t === 'arv' ? visArv(r.id, true) : r.t === 'park' ? visPark(r.id, true) : r.t === 'dyr' ? dyreliv(r.id) : r.t === 'ord' ? begreb(r.id) : sted(r.id);
let rb = '', rk0 = '', rq = '', rant = 200;
function register() {
  vis('register', AtlasSprog.skabelon`<h2>Navneregister</h2><p class="under">${tal(reg.filter(r => r.t !== 'ord').length)} navne med beliggenhed</p><div class="felter"><input type="search" id="rs" placeholder="Søg i registret" value="${esc(rq)}" aria-label="Søg i registret"><select id="rk" aria-label="Kategori">${[['', AtlasSprog.tekst('Alle navne')], ['l', AtlasSprog.tekst('Lande og områder')], ['b', AtlasSprog.tekst('Byer')], ['f', AtlasSprog.tekst('Floder')], ['s', AtlasSprog.tekst('Søer')], ['h', AtlasSprog.tekst('Have og stræder')], ['t', AtlasSprog.tekst('Bjergtoppe')], ['m', AtlasSprog.tekst('Bjergkæder, ørkener og øer')], ['arv', AtlasSprog.tekst('UNESCO’s verdensarv')]].map(o => AtlasSprog.skabelon`<option value="${o[0]}"${o[0] === rk0 ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div><div class="abc">${['Alle', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...(DANSK ? 'ÆØÅ' : '')].map(b => AtlasSprog.skabelon`<button data-b="${b === 'Alle' ? '' : b}" aria-pressed="${(b === 'Alle' ? '' : b) === rb}">${esc(b === 'Alle' ? AtlasSprog.tekst(b) : b)}</button>`).join('')}</div><div class="liste" id="rl"></div>`);
  const tegn = () => {
    let a = reg; const ok = r => r.t !== 'ord' && (!rk0 || r.t === rk0) && (!rb || (!DANSK ? bog(r.s)[0] === rb.toLowerCase() : rb === 'Å' ? /^(å|aa)/.test(r.n.toLowerCase()) : 'ÆØ'.includes(rb) ? r.n[0].toUpperCase() === rb : r.s[0] === rb.toLowerCase() && !/^(å|aa)/i.test(r.n)));
    if (rq.trim()) { const [p, q] = find(rq, ok); a = [...p, ...q]; } else a = a.filter(ok);
    $('#rl').innerHTML = AtlasSprog.skabelon`<p class="vent">${tal(a.length)} navne</p>` + a.slice(0, rant).map(r => AtlasSprog.skabelon`<button class="rk" data-r="${r.ix}"><span>${esc(r.n)}</span><small>${esc(r.art)}</small><small style="text-align:left">${esc(r.l)}</small></button>`).join('') + (a.length > rant ? AtlasSprog.html('<div class="knapper"><button class="knap" id="fl">Vis flere</button></div>') : '');
    if ($('#fl')) $('#fl').onclick = () => { rant += 400; tegn(); };
  };
  $('#rs').oninput = e => { rq = e.target.value; rant = 200; tegn(); }; $('#rk').onchange = e => { rk0 = e.target.value; rant = 200; tegn(); };
  $('.abc').onclick = e => { const b = e.target.closest('button'); if (!b) return; rb = b.dataset.b; rant = 200; $$('.abc button').forEach(q => q.setAttribute('aria-pressed', q === b)); tegn(); };
  tegn();
}
const sf = $('#soeg'), fl = $('#forslag'); let sv = -1, sr = [];
const lukF = () => { fl.hidden = true; sf.setAttribute('aria-expanded', false); sf.removeAttribute('aria-activedescendant'); };
const fAktiv = () => sv >= 0 && sr.length ? sf.setAttribute('aria-activedescendant', 'f' + sv) : sf.removeAttribute('aria-activedescendant');
function forslag() { const q = sf.value; if (q.trim().length < 1) return forslagSenest(); const g = Regn.koord(q); let gaet = false; sr = bedst(q, g ? 6 : 12); if (!sr.length && !g) { sr = ligner(q); gaet = sr.length > 0; } if (g) sr.unshift({ t: 'xy', g, n: posT(...g), art: AtlasSprog.tekst('Position'), l: AtlasSprog.tekst('Hvad er der her?') }); sv = sr.length ? 0 : -1;
  fl.innerHTML = sr.length ? (gaet ? AtlasSprog.html('<p class="vent" style="padding:6px 12px 2px;margin:0">Mente du:</p>') : '') + sr.map((r, i) => AtlasSprog.skabelon`<button role="option" id="f${i}" data-f="${i}" aria-selected="${i === sv}" tabindex="-1"><span>${esc(r.n)}</span><small>${esc(r.art)}${r.t !== 'l' ? ', ' + esc(r.l) : ''}</small></button>`).join('') : AtlasSprog.html('<p class="vent" style="padding:4px 12px">Ingen navne passer. Prøv en anden stavemåde.</p>'); fl.hidden = false; sf.setAttribute('aria-expanded', true); fAktiv(); }
function forslagSenest() {                 // tomt søgefelt: de seneste opslag
  sr = D ? senestListe().slice(0, 7).map(q => ({ t: 'hash', h: q.h, n: q.n, art: q.art, l: q.l })) : []; sv = -1; if (!sr.length) return lukF();
  fl.innerHTML = AtlasSprog.html('<p class="vent" style="padding:6px 12px 2px;margin:0">Senest besøgte</p>') + sr.map((r, i) => AtlasSprog.skabelon`<button role="option" id="f${i}" data-f="${i}" aria-selected="false" tabindex="-1"><span>${esc(r.n)}</span><small>${esc([r.art, r.l].filter(Boolean).join(', '))}</small></button>`).join(''); fl.hidden = false; sf.setAttribute('aria-expanded', true); fAktiv();
}
const tag = i => { if (!sr[i]) return; lukF(); sf.value = ''; sf.blur(); aabn(sr[i]); };
sf.oninput = forslag; sf.onfocus = forslag; sf.onblur = () => setTimeout(lukF, 180); fl.onpointerdown = e => { const b = e.target.closest('[data-f]'); if (b) { e.preventDefault(); tag(+b.dataset.f); } };
sf.onkeydown = e => { if (e.key === 'Enter') tag(sv); else if (e.key === 'Escape') { sf.value = ''; sf.blur(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sv = Math.max(0, Math.min(sr.length - 1, sv + (e.key === 'ArrowDown' ? 1 : -1))); $$('button', fl).forEach((b, i) => { b.setAttribute('aria-selected', i === sv); if (i === sv) b.scrollIntoView({ block: 'nearest' }); }); fAktiv(); } };
