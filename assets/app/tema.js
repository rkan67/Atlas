// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Korttype, måling, verdensdel, temakort, tidsrejse og forsvarsalliancer
'use strict';

// ================================================= måling, verdensdel, tema
let maaler = false;
function maal(t = !maaler) { if (t && herTil) herSkift(false); maaler = t; Kort.maal(t); $('#maalboks').hidden = !t; $('#menu [data-vis=maal]').setAttribute('aria-pressed', t); if (t) maalt([]); }
function maalt(p) {
  let i = 0; const r = p.slice(1).map((q, n) => { const d = Kort.km(p[n].g, q.g); i += d; return AtlasSprog.skabelon`<li>${esc(p[n].n || posT(...p[n].g))} – ${esc(q.n || posT(...q.g))}: ${tal(d)} km</li>`; }), t = Math.round((i / 850 + .5) * 60);
  $('#maalboks').innerHTML = (p.length > 1 ? AtlasSprog.skabelon`<strong>${tal(i)} km</strong><p>Direkte fly ca. ${Math.floor(t / 60)} t ${t % 60} min</p><ol>${r.join('')}</ol>` : AtlasSprog.skabelon`<p>${p.length ? AtlasSprog.saetning`Fra ${esc(p[0].n || posT(...p[0].g))}. Klik på næste sted.` : AtlasSprog.tekst('Klik på kortet eller på en by for at sætte det første punkt.')}</p>`) + AtlasSprog.skabelon`<div class="knapper" style="margin:8px 0 0"><button class="knap" id="mf"${p.length ? '' : ' disabled'}>Fortryd punkt</button><button class="knap" id="ms">Afslut</button></div>`;
  $('#mf').onclick = () => Kort.maalFjern(); $('#ms').onclick = () => maal(false);
}
Kort.h.maalt = maalt;
function verdensdel(d, flyv = true) {
  $('#del').value = d; gem('del', d); fok = d ? new Set(Object.keys(L).filter(k => iDel(k, d))) : null; Kort.fokus(fok); const o = $('#overskrift'); o.hidden = !d;
  if (d) { const s = [...fok].filter(k => L[k].selv).length, b = [...fok].reduce((a, k) => a + (vaerdi('SP.POP.TOTL', k) || 0), 0); o.innerHTML = AtlasSprog.skabelon`<b>${esc(AtlasSprog.tekst(d))}</b>${s ? AtlasSprog.saetning`${s} selvstændige stater · ${mia(b)} indbyggere` : AtlasSprog.tekst('Ingen fast befolkning')}`; if (flyv) Kort.til(...DELE[d]); } else if (flyv) Kort.til(12, 20, 1);
  stil(Kort.v.stil);
}
const ALLI = 'ALLIANCER', RELI = 'RELIGION', SPRO = 'SPROG';   // emner, der ikke er tal
const KUL = { [RELI]: [() => relKort(), () => religion(relV, false), () => relTitel()], [SPRO]: [() => sprKort(), () => sprogfam(sprG, false), () => sprTitel()] };
function stil(s, k = $('#tema').value) {
  if (s !== 'historisk' && hi) { Kort.v.stil = s; hSlut(); } const nyH = s === 'historisk' && !hi; Kort.v.stil = s; if (nyH) hStart(); gem('stil', s); $$('#stil button').forEach(b => b.setAttribute('aria-pressed', b.dataset.stil === s)); $('#tema').hidden = $('#rejs').hidden = s !== 'tema'; if (s !== 'tema' && rejse) rejsSlut(); const f = $('#forklaring'); f.hidden = s !== 'tema'; $('#kvalg').hidden = s !== 'klima'; f.classList.toggle('zoner', s === 'klima' || s === 'tema' && (k === ALLI || !!KUL[k])); if (visning === 'religion' && !(s === 'tema' && k === RELI) || visning === 'sprog' && !(s === 'tema' && k === SPRO)) luk(); if (visning === 'alliance' && !(s === 'tema' && k === ALLI)) luk(); if (s === 'klima') return zKort($('#kvalg').value); if (visning === 'klima') luk();
  if (s !== 'tema') return Kort.bestil(); gem('tema', k); if (k === ALLI) { $('#rejs').hidden = true; if (rejse) rejsSlut(); return aKort(); } if (KUL[k]) { $('#rejs').hidden = true; if (rejse) rejsSlut(); return KUL[k][0](); } if (rejse) return rejse.k === k ? rejsTegn() : rejs(k);
  const a = Object.entries(D.tal[k] || {}).filter(([q]) => L[q] && L[q].f && (!fok || fok.has(q))).map(q => q[1][0]).filter(v => !usikker(k, v)).sort((p, q) => p - q);
  temaFarver(k, a, q => { const v = vaerdi(k, q); return usikker(k, v) ? null : v; }, kildeK(k) + (t => t ? ', ' + t : '')(aarSpan(Object.entries(D.tal[k] || {}).filter(([q]) => L[q] && (!fok || fok.has(q))).map(q => q[1]))));
}
function temaFarver(k, a, hent, kilde) {          // a: alle værdier i stigende orden, hent: landets værdi
  const f = $('#forklaring'), n = Math.min(7, a.length), gr = []; for (let i = 1; i < n; i++) gr.push(a[Math.floor(i * a.length / n)]);
  const c = v => { let i = 0; while (i < gr.length && v >= gr[i]) i++; return i; }, fa = i => TEMA[n > 1 ? Math.round(i * 6 / (n - 1)) : 3], F = v => fmt(k, v, true).replace(' ' + AtlasSprog.tekst(D.def[k].e || '¤'), '').replace(DANSK ? / \$$/ : /\$/, '');
  Kort.tema(q => { const v = hent(q); return v === null ? '#d6d6d2' : fa(c(v)); });
  f.innerHTML = AtlasSprog.skabelon`<b>${esc(D.def[k].n)}${D.def[k].e ? ` (${esc(AtlasSprog.tekst(D.def[k].e))})` : ''}</b>` + (n ? Array.from({ length: n }, (_, i) => AtlasSprog.skabelon`<div><i style="background:${fa(i)}"></i>${F(i ? gr[i - 1] : a[0])} – ${F(i < n - 1 ? gr[i] : a[a.length - 1])}</div>`).join('') + AtlasSprog.html('<div><i style="background:#d6d6d2"></i>Ingen tal</div>') : AtlasSprog.html('<div>Tallene er ikke hentet endnu</div>')) + (n && kilde ? AtlasSprog.skabelon`<small>${esc(kilde)}</small>` : '');
}

// ================================================= forsvarsalliancer (et emne under Tema)
const AL = ALLIANCER.liste; let aValgt = null, aAar = null, aUr = 0; const aMoenster = new Map();
const aLand = (id, k) => { const a = AL[id], q = a.omr && a.omr[k] || k; return q in a.m ? q : null; };
const aFor = k => Object.keys(AL).filter(id => aLand(id, k));
// Oversigten viser kun EU's farve for lande, der ikke er med i andet; ellers ville det meste af Europa være stribet
const aVis = k => { const l = aFor(k); return l.length > 1 ? l.filter(id => id !== 'eu') : l; };
const lysere = (h, d) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - d) + 236 * d).toString(16).padStart(2, '0')).join('');
function aStriber(l) {                     // skrå striber, når et land er med i flere alliancer
  const n = l.join(); if (aMoenster.has(n)) return aMoenster.get(n); const b = 7, B = b * l.length, c = document.createElement('canvas'); c.width = c.height = B; const x = c.getContext('2d');
  for (let i = -l.length; i < l.length * 2; i++) { x.fillStyle = l[(i % l.length + l.length) % l.length]; x.beginPath(); x.moveTo(i * b, 0); x.lineTo((i + 1) * b + .5, 0); x.lineTo((i + 1) * b + .5 - B, B); x.lineTo(i * b - B, B); x.fill(); }
  const p = x.createPattern(c, 'repeat'); aMoenster.set(n, p); return p;
}
function aFarve(k) {
  const INGEN = '#e6e3dc', passiv = id => (AL[id].passiv || {})[k];
  if (aValgt) { const a = AL[aValgt], q = aLand(aValgt, k); if (!q || aAar && a.m[q] > aAar) return INGEN; return passiv(aValgt) ? lysere(a.f, .55) : aAar && a.m[q] === aAar && aAar > a.start ? '#e08a1e' : a.f; }
  const l = aVis(k).map(id => passiv(id) ? lysere(AL[id].f, .55) : AL[id].f); return l.length > 1 ? aStriber(l) : l[0] || INGEN;
}
function aKort() {
  const f = $('#forklaring'); Kort.tema(aFarve); f.hidden = false; const aaben = $('details', f) ? $('details', f).open : innerWidth > 760 && innerHeight > 620;
  f.innerHTML = AtlasSprog.skabelon`<details${aaben ? ' open' : ''}><summary><b>Forsvarsalliancer</b></summary>${Object.entries(AL).map(([id, a]) => AtlasSprog.skabelon`<button data-al="${id}" aria-pressed="${aValgt === id}"><i style="background:${a.f}"></i>${esc(a.kort)}</button>`).join('')}</details>`;
  $$('[data-al]', f).forEach(b => b.onclick = () => aValgt === b.dataset.al ? aPanel() : aPanel(b.dataset.al));
}
function aStop() { clearInterval(aUr); aUr = 0; if ($('#aspil')) $('#aspil').textContent = AtlasSprog.tekst('Afspil'); }
function aPanel(id) {
  aStop(); aValgt = id || null; aAar = null; valgt = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); aKort(); const C = new Intl.Collator(AtlasSprog.locale).compare;
  if (!id) return vis('alliance', AtlasSprog.skabelon`<h2>Forsvarsalliancer</h2><p class="tekst">Lande, der har lovet hinanden hjælp, hvis de bliver angrebet. Stribede lande er med i flere aftaler. Lande uden farve er ikke med i nogen af dem, men kan godt have andre forsvarsaftaler.</p><div class="liste">${Object.entries(AL).map(([k, a]) => AtlasSprog.skabelon`<button class="rk" data-alp="${k}"><span><i class="farve" style="background:${a.f}"></i>${esc(a.n)}</span><small>${Object.keys(a.m).length} lande</small></button>`).join('')}</div><p class="kilde">${AtlasSprog.tekst(ALLIANCER.kilde)} Kontrolleret ${AtlasSprog.tekst(ALLIANCER.kontrolleret)}.</p>`);
  const a = AL[id], m = Object.keys(a.m).sort((p, q) => C(L[p].n, L[q].n)), sum = m.reduce((s, k) => s + (vaerdi('SP.POP.TOTL', k) || 0), 0), P = a.passiv || {}, tid = id === 'nato', iAar = new Date().getFullYear(), aarene = [...new Set(m.map(k => a.m[k]))].sort((p, q) => p - q);
  vis('alliance', AtlasSprog.skabelon`<h2>${esc(a.n)}</h2><p class="under"><i class="farve" style="background:${a.f}"></i>${esc(a.type)}</p><p class="tekst">${esc(a.t)}</p>
      <dl><dt>Lande</dt><dd>${m.length}</dd><dt>Aftale fra</dt><dd>${a.start}</dd>${sum ? AtlasSprog.skabelon`<dt>Indbyggere</dt><dd>${mia(sum)}</dd>` : ''}</dl>
      ${tid ? AtlasSprog.skabelon`<h3>NATO gennem tiden</h3><div class="nogle" style="grid-template-columns:auto auto auto 1fr"><i style="border:0;background:${a.f}"></i>Medlem<i style="border:0;background:#e08a1e"></i>Ny det år</div><p style="margin:0"><output id="aaar" style="font:700 28px Georgia,serif;color:var(--bla)">${iAar}</output> <span id="aant">${m.length} lande</span></p><input type="range" id="askyd" min="1949" max="${iAar}" value="${iAar}" style="width:100%" aria-label="Årstal"><div class="knapper" style="margin-top:6px"><button class="knap h" id="aspil">Afspil</button></div>` : ''}
      ${Object.values(P).map(q => AtlasSprog.skabelon`<div class="besked">${esc(q)}</div>`).join('')}${a.note ? AtlasSprog.skabelon`<p class="under">${esc(a.note)}</p>` : ''}
      <h3>Medlemmer</h3>${tid ? AtlasSprog.skabelon`<dl>${aarene.map(y => AtlasSprog.skabelon`<dt>${y}</dt><dd>${m.filter(k => a.m[k] === y).map(landLink).join(', ')}</dd>`).join('')}</dl>` : AtlasSprog.skabelon`<p>${m.map(k => landLink(k) + (P[k] ? AtlasSprog.html(' <small>(deltager ikke)</small>') : '')).join(', ')}</p>`}
      <div class="knapper"><button class="knap" id="aalle">Alle alliancer</button></div><p class="kilde">${AtlasSprog.tekst(ALLIANCER.kilde)} Kontrolleret ${AtlasSprog.tekst(ALLIANCER.kontrolleret)}.</p>`);
  $('#aalle').onclick = () => aPanel();
  if (tid) {
    const s = $('#askyd'), saet = y => { aAar = y >= iAar ? null : y; s.value = y; $('#aaar').textContent = y; const n = m.filter(k => a.m[k] <= y), ny = m.filter(k => a.m[k] === y && y > a.start); $('#aant').textContent = AtlasSprog.saetning`${n.length} lande` + (ny.length ? '. ' + AtlasSprog.tekst('Nye:') + ' ' + ny.map(k => L[k].n).join(', ') : ''); Kort.tema(aFarve); };
    s.oninput = () => { aStop(); saet(+s.value); }; $('#aspil').onclick = () => { if (aUr) return aStop(); let i = 0; $('#aspil').textContent = AtlasSprog.tekst('Stop'); const skridt = () => { if (visning !== 'alliance' || !$('#askyd')) return aStop(); if (i >= aarene.length) { saet(iAar); return aStop(); } saet(aarene[i++]); }; aUr = setInterval(skridt, 1500); skridt(); };
  }
}
ind.addEventListener('click', e => { const b = e.target.closest('[data-alp]'); if (!b) return; if (Kort.v.stil !== 'tema' || $('#tema').value !== ALLI) { if (wk) vejrSkift(false); $('#tema').value = ALLI; stil('tema', ALLI); } aPanel(b.dataset.alp); });

// ================================================= tidsrejse
let rejse = null, rNr = 0, rTid = 0;       // {k, d, aar, a}
// Mangler et år, bruges det seneste tal, hvis det højst er fem år gammelt.
const rejsV = q => { const r = rejse.d.l[q]; if (!r) return null; for (let i = rejse.aar - rejse.d.fra, j = i; j >= 0 && i - j <= 5; j--) if (r[j] !== null) return [r[j], rejse.d.fra + j]; return null; };
function rejsTegn() {
  // Farvegrænserne er de samme i alle år, så man kan se udviklingen og ikke kun rækkefølgen.
  const a = []; for (const q in rejse.d.l) if (L[q] && L[q].f && (!fok || fok.has(q))) for (const v of rejse.d.l[q]) if (v !== null) a.push(v);
  temaFarver(rejse.k, a.sort((p, q) => p - q), q => { const v = rejsV(q); return v && v[0]; }); rejsAar(rejse.aar);
}
function rejsAar(n) {
  rejse.aar = Math.max(rejse.d.fra, Math.min(rejse.d.til, n)); $('#raar').textContent = rejse.aar; $('#rskyd').value = rejse.aar;
  const w = rejse.d.w && rejse.d.w[rejse.aar - rejse.d.fra]; $('#rverden').textContent = w === null || w === undefined ? '' : AtlasSprog.tekst('Verden') + ': ' + fmt(rejse.k, w, true); Kort.bestil();
}
const rejsStop = () => { clearInterval(rTid); rTid = 0; $('#rspil').textContent = AtlasSprog.tekst('Afspil'); };
function rejsSpil() {
  if (rTid) return rejsStop(); if (rejse.aar >= rejse.d.til) rejsAar(rejse.d.fra); $('#rspil').textContent = AtlasSprog.tekst('Pause');
  rTid = setInterval(() => { rejsAar(rejse.aar + 1); if (rejse.aar >= rejse.d.til) rejsStop(); }, +$('#rfart').value);
}
async function rejs(k, oensk) {
  if (wk) vejrSkift(false); if (k === AREAL) { rejsSlut(); stil('tema', k); return vindue(AtlasSprog.html('<div class="dbund"><h2>Areal kan ikke rejse i tid</h2><p>Arealet er et fast tal. Vælg et andet emne til tidsrejsen. Vil du se, hvordan grænserne har ændret sig, så vælg Historisk over kortet.</p></div>')); }
  const mit = ++rNr, b = $('#rejs'), spil = !!rTid, aar = oensk || rejse && rejse.aar; rejsStop(); b.disabled = true; b.textContent = AtlasSprog.tekst('Henter …');
  try {
    const d = await api('rejse', { k }); if (mit !== rNr) return;
    rejse = { k, d, aar: aar || d.fra }; const s = $('#rskyd'); s.min = d.fra; s.max = d.til; $('#rejseboks').hidden = false; $('#ramme').classList.add('rejser'); b.setAttribute('aria-pressed', true); rejsTegn(); if (spil || !aar) rejsSpil();
  } catch (e) { if (mit === rNr) { rejsSlut(); stil('tema', k); vindue(AtlasSprog.skabelon`<div class="dbund"><h2>Tidsrejsen kunne ikke starte</h2><p>${esc(e.message)}</p><p>Prøv igen lidt senere, eller vælg et andet tal.</p></div>`); } }
  if (mit === rNr) { b.disabled = false; b.textContent = AtlasSprog.tekst('Tidsrejse'); }
}
function rejsSlut() { rejsStop(); rNr++; rejse = null; $('#rejseboks').hidden = true; $('#ramme').classList.remove('rejser'); const b = $('#rejs'); b.setAttribute('aria-pressed', false); b.disabled = false; b.textContent = AtlasSprog.tekst('Tidsrejse'); }
const rejsSkift = () => { if (rejse) { rejsSlut(); stil('tema'); } else { if ($('#tema').value === ALLI || KUL[$('#tema').value]) $('#tema').value = 'SP.DYN.LE00.IN'; if (Kort.v.stil !== 'tema' || visning === 'alliance') stil('tema'); rejs($('#tema').value); } };
$('#rejs').onclick = $('#rluk').onclick = rejsSkift; $('#rspil').onclick = rejsSpil; $('#rskyd').oninput = e => { rejsStop(); rejsAar(+e.target.value); }; $('#rfart').onchange = () => { if (rTid) { rejsStop(); rejsSpil(); } };
