// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Knapper, taster og start. Resten af programmet ligger i mappen app og hentes først, i den rækkefølge index.php angiver.
// Filerne deler navne: Det, der står yderst i én fil, kan bruges i de andre. Et navn må derfor kun findes ét sted.
'use strict';

// ================================================= hændelser
const VIS = { dagens: () => dagens(), register, rang: () => rangliste(), sammen: () => sammen(valgt || undefined), maal: () => maal(), her: () => herSkift(), klassikere, quiz: quizMenu, senest, del: () => delVindue(), flagtavle, tavle: () => tavle(), jorden: () => jorden(), rejser: () => opdagelser(), krig: () => krige(), erhverv: () => erhverv(), park: () => nationalparker(), dyr: () => dyreliv(), mine: minePanel, data, meld: () => meld(), ordbog: () => ordbog(), hjaelp: () => hjaelp() };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vis],[data-land],[data-sted],[data-arv],[data-park],[data-r]'); if (!$('#lagboks').contains(e.target)) $('#lagboks').open = false; if (!b || !D) return;
  if (b.dataset.vis) { if (visning === b.dataset.vis && b.closest('#menu')) luk(); else VIS[b.dataset.vis](); } else if (b.dataset.land) land(b.dataset.land); else if (b.dataset.sted) sted(+b.dataset.sted); else if (b.dataset.arv) visArv(+b.dataset.arv, true); else if (b.dataset.park) visPark(+b.dataset.park, true); else aabn(reg[+b.dataset.r]);
});
$('#stil').onclick = e => { const b = e.target.closest('button'); if (b) { stil(b.dataset.stil); if (b.dataset.stil === 'tema' && $('#tema').value === ALLI) aPanel(); } }; $('#tema').onchange = e => { stil('tema', e.target.value); if (e.target.value === ALLI) aPanel(); }; $('#del').onchange = e => verdensdel(e.target.value);
const globus = t => { Kort.v.globus = t; gem('globus', t); $('#globus').setAttribute('aria-pressed', t); Kort.bestil(); }; $('#globus').onclick = () => globus(!Kort.v.globus);
const hele = () => krig ? krigUdsnit(krig.k.b) : quizIGang() ? quizHjem() : fok ? verdensdel('') : Kort.til(12, 20, 1); $('#ind').onclick = () => Kort.zoom(1.6); $('#ud').onclick = () => Kort.zoom(1 / 1.6); $('#hele').onclick = hele;
$$('[data-lag]').forEach(i => { const k = i.dataset.lag; if (husk.lag && k in husk.lag) Kort.lag[k] = husk.lag[k]; i.checked = Kort.lag[k]; i.onchange = () => { Kort.lag[k] = i.checked; gem('lag', { ...Kort.lag }); if (k === 'arv' && i.checked && !arv.length) statusTekst(AtlasSprog.tekst('Verdensarven er ikke hentet endnu – se Data')); Kort.bestil(); }; });
async function byer(n) {
  $('#niveau').value = n; if (n && n < 15000) statusTekst(AtlasSprog.tekst('Henter byer …'));
  try { await Kort.byniveau(n); niv = n; gem('byer', n); bygRegister(); if (visning === 'register') register(); } catch (e) { $('#niveau').value = niv; }
  if (!koerer) rolig();
}
$('#niveau').onchange = e => byer(+e.target.value);

$('#lagboks').addEventListener('click', e => { if (e.target.closest('.kn')) $('#lagboks').open = false; });

$('#del1').onclick = () => delVindue();
Object.assign(Kort.h, {
  klikRejse, klikErhverv: i => eSted(i, false), klikDyr: i => dyreliv(DYR.D[i].id), klikFelt: n => krig && krig.frem(krig.nr === n ? null : n, true), klikLand: (k, g) => visning === 'rejser' ? null : hi ? (() => { const f = g && k && hi.fs && hVed(hi.fs, g); if (f) { hi.g = g; Kort.maerk(null); rige(f.properties.n, false); } else if (k) hSted(g); else if (visning !== 'hist') { hi.valgt = null; Kort.maerk(null); hTilKort(); hPanel(); } })() : tzLag && g ? zone(g, k) : k && g && Kort.v.stil === 'klima' ? zKlik(g) : k ? land(k, false) : ['land', 'klima'].includes(visning) && luk(), klikStroem: i => strPanel(i), klikSted: i => sted(i, false), klikArv: i => visArv(i, false), klikPark: i => visPark(i, false), klikHer: g => her(g), klikMin: l => mSted(l[0].id), klikUro: (t, q) => t === 's' ? skaelv(q.id, false) : vulkan(q.nr, false),
  hover(l, i, p, a, u, mi, st, rj, ev, pk, dy) {
    const s = $('#skilt'); if (l) $('#pos').textContent = posT(...l.g); if (!p || !D) { s.hidden = true; return; }
    const q = i !== null && i !== undefined ? S[i] : null; let t = '';
    if (dy !== null && dy !== undefined) t = esc(DYR.D[dy].n) + AtlasSprog.skabelon`<small><i>${esc(DYR.D[dy].la)}</i></small>`; else if (ev !== null && ev !== undefined) { const r = ERHVERV.S[ev]; t = esc(ETYPE.get(r[0]).n) + AtlasSprog.skabelon`<small>${esc(r[3])}</small>`; } else if (mi) t = mi.length > 1 ? AtlasSprog.skabelon`${mi.length} af mine steder<small>Klik for at zoome ind</small>` : esc(mi[0].n) + AtlasSprog.skabelon`<small>${esc([MA[mi[0].art][0], datoT(mi[0].dato)].filter(Boolean).join(', '))}</small>`; else if (u) t = u[3] === 's' ? AtlasSprog.skabelon`Styrke ${tal(u[4].m, 1)}<small>${esc(stedDa(u[4].s))}, ${siden(u[4].t)}</small>` : esc(u[4].n) + AtlasSprog.skabelon`<small>${u[4].akt ? AtlasSprog.tekst('Aktiv vulkan') : AtlasSprog.tekst('Vulkan, seneste kendte udbrud:') + ' ' + uAar(u[4]).toLowerCase()}</small>`; else if (a !== null && a !== undefined) t = esc(arvNavn(arv[a])) + AtlasSprog.html('<small>UNESCO’s verdensarv</small>'); else if (pk !== null && pk !== undefined && parker[pk]) t = esc(parkNavn(parker[pk])) + AtlasSprog.skabelon`<small>${esc(parkSlags(parker[pk]))}</small>`; else if (q) t = esc(stedN(q)) + AtlasSprog.skabelon`<small>${ART[q[0]]}${q[0] === 'b' ? ' – ' + AtlasSprog.tekst('klik for vejr og klima') : ''}</small>`; else if (rj) { const r = REJSER[rj.nr]; t = rj.stop ? (q => esc(q.g[2]) + (q.g[3] ? AtlasSprog.skabelon`<small>${esc(q.g[3])}</small>` : ''))(Kort.rute(r).stop[rj.stop - 1]) : esc(r.n) + AtlasSprog.skabelon`<small>${esc(r.aar)}</small>`; } else if (st !== null && st !== undefined && Kort.lag) { const r = KLASSISK.STROEM[st]; t = esc(r[0]) + AtlasSprog.skabelon`<small>${r[1] === 'v' ? AtlasSprog.tekst('Varm') : AtlasSprog.tekst('Kold')} havstrøm</small>`; } else if (hi && hi.fs && l && l.k) { const f = hi.fs.filter(e => Kort.indeni(e, l.g)).sort((a, b) => a.r - b.r)[0]; if (f) t = esc(hNavn(f.properties.n)) + (f.properties.s !== f.properties.n ? AtlasSprog.skabelon`<small>Hører under ${esc(hNavn(f.properties.s))}</small>` : '') + AtlasSprog.skabelon`<small>I dag: ${esc(L[l.k].n)}</small>`; } else if (l && l.k) { const alli = Kort.v.stil === 'tema' && $('#tema').value === ALLI, k = $('#tema').value, rv = rejse && rejsV(l.k), v = alli ? null : rejse ? rv && rv[0] : vaerdi(k, l.k); t = esc(L[l.k].n) + (Kort.v.stil === 'klima' && zKort.im ? (n => n < 0 ? '' : AtlasSprog.skabelon`<small>${esc(KLASSISK[zKort.v].zoner[n][0])}</small>`)(zNr(zKort.v)[Kort.zoneNr(zKort.im, l.g)]) : '') + (alli ? aFor(l.k).map(id => AtlasSprog.skabelon`<small>${esc(AL[id].kort)}</small>`).join('') || AtlasSprog.html('<small>Ikke med i de viste alliancer</small>') : Kort.v.stil === 'tema' ? AtlasSprog.skabelon`<small>${v === null ? AtlasSprog.tekst('Ingen tal') : esc(fmt(k, v, true)) + (rv ? I + rv[1] : D.tal[k] && D.tal[k][l.k] && D.tal[k][l.k][1] ? ` (${D.tal[k][l.k][1]})` : '')}</small>` : '') + (wk && wk.d ? AtlasSprog.skabelon`<small>${tal(Kort.vejrVed(wk.d.temp, l.g))} °C, vind ${tal(Kort.vejrVed(wk.d.vind, l.g))} m/s, ${(r => r >= .1 ? AtlasSprog.saetning`nedbør ${tal(r, 1)} mm/t` : AtlasSprog.tekst('tørvejr'))(Kort.vejrVed(wk.d.regn, l.g))}</small>` : '') + (tzLag ? (z => z ? AtlasSprog.skabelon`<small>Klokken ${kl(z)}, ${forskel(z)}</small>` : '')(tzVedPunkt(l.g)) : ''); }
    if (!t && wk && wk.d && l && l.g) t = AtlasSprog.skabelon`På havet<small>${tal(Kort.vejrVed(wk.d.temp, l.g))} °C, vind ${tal(Kort.vejrVed(wk.d.vind, l.g))} m/s, lufttryk ${tal(Kort.vejrVed(wk.d.tryk, l.g))} hPa</small>`;
    s.hidden = !t; if (t) { s.innerHTML = t; const w = Kort.lerred.clientWidth; s.style.left = Math.min(p[0] + 14, w - s.offsetWidth - 6) + 'px'; s.style.top = Math.max(4, p[1] + (p[1] > 80 ? -s.offsetHeight - 10 : 18)) + 'px'; }
  },
  flyt(v, s) { const km = 6371 / s * 110, p = Math.pow(10, Math.floor(Math.log10(km))), r = [5, 2, 1].find(q => q * p <= km) * p; $('#maalestok i').style.width = r / 6371 * s + 'px'; $('#maalestok b').textContent = tal(r, 1) + ' km'; $('#maalestok').style.visibility = v.k < 1.6 && !v.globus ? 'hidden' : ''; }
});
// Kortet med taster: Enter slår midten op, og når man har flyttet, siges det, hvad der er midt på
let sigUr; const midt = () => [Kort.v.lon, Kort.v.lat];
$('#kort').addEventListener('keydown', e => {
  if (!D || e.ctrlKey || e.altKey || e.metaKey) return; if (quizIGang()) { if (e.key === 'Enter' && qz.sp[qz.nr].point === undefined) { e.preventDefault(); e.stopPropagation(); Kort.quizMidt(); } return; } if (e.key === 'Enter' && !krig && !erhv && !dyrV) { e.preventDefault(); return her(midt(), 0); }
  if (/^Arrow|^[+=-]$/.test(e.key)) { clearTimeout(sigUr); sigUr = setTimeout(async () => { if (!omr) try { omr = await Kort.omraader(); } catch {} const g = midt(), h = hvor(g), b = naermest(g, beboet, 1, 300)[0]; $('#sige').textContent = [h.k ? L[h.k].n : AtlasSprog.tekst(h.hav), h.landskab[0] && AtlasSprog.tekst(h.landskab[0]), b && AtlasSprog.saetning`${kmT(b[0])} fra ${stedN(b[1])}`].filter(Boolean).join(', '); }, 700); }
});
// Billeder fra Wikipedia kan ikke vises uden forbindelse
ind.addEventListener('error', e => { if (e.target.matches && e.target.matches('img.billede')) e.target.remove(); }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'F1') { e.preventDefault(); return hjaelp(); } if (!D || !$('#tema').options.length || vin.open) return; if (quizIGang()) return quizTast(e); const i = e.target.matches('input:not([type=checkbox]),select,textarea');
  if (e.key === 'Escape') { if (maaler) return maal(false); if (herTil) return herSkift(false); if (rejse) return rejsSkift(); if (wk && visning !== 'vejr' && panel.hidden) return vejrSkift(false); if (!i) luk(); return; } if (i || e.altKey) return;
  if (e.ctrlKey || e.metaKey) { if (e.key.toLowerCase() === 'f') { e.preventDefault(); sf.focus(); sf.select(); } else if (e.key.toLowerCase() === 's') { e.preventDefault(); delVindue(); } return; }
  if (['krig', 'erhverv', 'dyr'].includes(visning) && 'hjmvzwoc'.includes(e.key.toLowerCase())) luk();   // korttypen skifter, så det historiske kort lukkes først
  const k = e.key.toLowerCase(), t = { r: () => rangliste(), k: VIS.sammen, n: register, t: () => dagens(), d: () => maal(), g: () => globus(!Kort.v.globus), j: rejsSkift, h: () => stil(hi ? 'fysisk' : 'historisk'), m: () => dag(), v: () => uroSkift(), w: () => vejrSkift(), x: () => herSkift(), e: () => visning === 'mine' ? luk() : minePanel(), z: () => tidSkift(), c: () => stil(Kort.v.stil === 'klima' ? 'fysisk' : 'klima'), o: () => strSkift(), b: () => tavle(), i: () => jorden(), a: () => visning === 'krig' ? luk() : krige(), 9: () => visning === 'erhverv' ? luk() : erhverv(), q: () => visning === 'quiz' ? luk() : quizMenu(), f: () => flagtavle(), u: () => visning === 'rejser' ? luk() : opdagelser(), l: () => valgt && Kort.tilLand(valgt), 0: hele, home: hele, backspace: () => Kort.maalFjern(), s: () => sf.focus(), p: () => delVindue(), y: () => visning === 'senest' ? luk() : senest() }[k];
  if (t) { e.preventDefault(); t(); } else if (/^[1-8]$/.test(k)) verdensdel(Object.keys(DELE)[k - 1]);
});

// ================================================= start
(async () => {
  try {
    const svar = api('start'); svar.catch(() => {}); const k = await Kort.hent(); L = k.lande; S = k.steder;
    // Kortet skal kunne bruges, selv om serveren er langsom eller ikke svarer.
    const d = await Promise.race([svar.catch(() => null), new Promise(r => setTimeout(r, 5000, null))]);
    if (d) startGem(d); D = AtlasSprog.stat(d || startUden()); document.body.classList.toggle('ingenmeld', D.indberet === false); arv = await Promise.race([api('arv').catch(() => []), ...(d ? [] : [new Promise(r => setTimeout(r, 2000, []))])]); Kort.arv(arv); parkSaml([]); bygRegister(); parkHent(); if (!d) { svar.then(startNaa).catch(() => {}); startIgen(); }
    $('#kvalg').value = husk.klima === 'plante' ? 'plante' : 'klima'; if (husk.stroem) { strPaa = true; $('#stroem').setAttribute('aria-pressed', true); Kort.stroem({ l: KLASSISK.STROEM, valgt: null }); } temaListe(husk.tema); $('#del').innerHTML = AtlasSprog.html('<option value="">Hele verden</option>') + Object.keys(DELE).map(q => AtlasSprog.skabelon`<option value="${esc(q)}">${esc(AtlasSprog.tekst(q))}</option>`).join('');
    globus(!!husk.globus); if (Kort.lag.dag) dag(true); stil(husk.stil === 'historisk' ? 'fysisk' : husk.stil || 'fysisk'); rolig();
    mKlar().catch(() => {}); const klar = byer(niv); if (/^#(sted=|.*&n=)/.test(location.hash)) await klar;
    const [h, valg] = linkLaes(); if (valg) await linkBrug(valg);
    if (!aabnHash(h, !valg) && !valg) { if (husk.del) verdensdel(husk.del); if (husk.dagens !== false) dagens(); }
    if (valg) await linkUdsnit(valg); addEventListener('hashchange', () => location.reload()); if (D.uden) rolig(); else opdater(false); if (!(navigator.connection && navigator.connection.saveData)) offStart(); else { offTil = 'fra'; }
  } catch (e) { vis('fejl', AtlasSprog.skabelon`<h2>Atlas kunne ikke starte</h2><div class="besked">${esc(e.message)}</div><p>Åbn <a href="tjek.php">tjek.php</a> for at se, om serveren mangler noget.</p>`); }
})();
