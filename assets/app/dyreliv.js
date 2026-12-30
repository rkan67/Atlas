// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Dyrenes geografiske udbredelse: dyreregioner, udbredelseskort, trækruter og observationer fra GBIF
'use strict';

// ================================================= dyrenes udbredelse
const DMOERK = { pal: '#4c7a46', nea: '#9a6d17', neo: '#4b7a26', afr: '#b0641a', ori: '#9a4b46', aus: '#74558a', hav: '#2f6690' };
const DTRIN = { LC: ['#3f8f4f', 'Ikke truet'], NT: ['#8a9a2c', 'Næsten truet'], VU: ['#d39a12', 'Sårbar'], EN: ['#d5701c', 'Truet'], CR: ['#c2362b', 'Kritisk truet'], EW: ['#5b2c6f', 'Uddød i naturen'] };
const dSymbol = d => { const [n, p, regel] = DYR.I[d.i]; return `<svg class="eik" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.8" fill="#fffdf6" stroke="${DMOERK[d.r]}" stroke-width="2"/><g transform="translate(5.5 5.5) scale(${21 / n})" fill="#2b2b2b"${regel ? ' fill-rule="evenodd"' : ''}>${p.map(q => `<path d="${q}"/>`).join('')}</g></svg>`; };
let dyrV = null, dyrOrden = 'region', dyrInfo = null, dyrSetNr = 0;   // dyrV: {valgt: id, region: id, set: punkter}
const dyrSetLager = new Map(), dyrMed = id => DYR.D.find(d => d.id === id);
function dyrSlut() { dyrV = null; dyrSetNr++; Kort.dyr(null); $('#ramme').classList.remove('felt'); if (location.hash.startsWith('#dyr=')) history.replaceState(null, '', location.pathname + location.search); }
function dyrKort() { Kort.dyr({ D: DYR.D, R: DYR.R, W: DYR.W, X: DYR.X, I: DYR.I, moerk: DMOERK, linje: AtlasSprog.tekst('Wallacelinjen'), valgt: dyrV.valgt ? DYR.D.findIndex(d => d.id === dyrV.valgt) : null, region: dyrV.region, set: dyrV.set }); }
const dyrKnap = d => AtlasSprog.skabelon`<button data-dyr="${d.id}">${dSymbol(d)}<span>${esc(d.n)}</span></button>`;
const dyrNet = a => AtlasSprog.skabelon`<div class="evare">${a.map(dyrKnap).join('')}</div>`;
const dyrHent = () => dyrInfo ? Promise.resolve(dyrInfo) : api('dyr').then(d => dyrInfo = Array.isArray(d) || !Object.keys(d).length ? null : d).catch(() => null);
const dyrAbc = a => [...a].sort((p, q) => new Intl.Collator(AtlasSprog.locale).compare(p.n, q.n));
function dyreliv(id = null, region = null, flyv = true) {
  if (!D) return; if (maaler) maal(false); if (herTil) herSkift(false); if (rejse) rejsSlut(); if (hi) stil('fysisk'); if (wk) vejrSkift(false); if (visning && visning !== 'dyr') luk(); valgt = null; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null);
  const nyt = !dyrV, d = id && dyrMed(id), r = !d && DYR.R.find(q => q.id === region); dyrSetNr++; dyrV = { valgt: d ? d.id : null, region: r ? r.id : null, set: null }; $('#ramme').classList.add('felt'); dyrKort();
  if (d) return dyrVis(d, flyv); history.replaceState(null, '', location.pathname + location.search);
  if (r) {
    vis('dyr', AtlasSprog.skabelon`<h2>${esc(r.n)}</h2>${r.s ? AtlasSprog.skabelon`<p class="under">${esc(r.s)}</p>` : ''}<p class="tekst">${esc(r.t)}</p>${dyrNet(dyrAbc(DYR.D.filter(q => q.r === r.id)))}<div class="knapper"><button class="knap h" id="dalle">Hele dyrekortet</button></div>`);
    $('#dalle').onclick = () => dyreliv(); if (flyv && r.id !== 'hav') Kort.til(r.p[0], r.p[1], { pal: 1.7, nea: 2, neo: 2, afr: 2.2, ori: 3.4, aus: 2.3 }[r.id]); else if (flyv) Kort.til(12, 0, 1); return;
  }
  const l = dyrOrden === 'navn' ? dyrNet(dyrAbc(DYR.D)) : dyrOrden === 'gruppe' ? Object.keys(DYR.G).map(g => AtlasSprog.skabelon`<h3>${esc(DYR.G[g])}</h3>${dyrNet(dyrAbc(DYR.D.filter(q => q.g === g)))}`).join('')
    : DYR.R.map(q => AtlasSprog.skabelon`<h3><button class="link dreg" data-dreg="${q.id}"><i class="farve" style="background:${q.f}"></i>${esc(q.n)}</button></h3>${dyrNet(dyrAbc(DYR.D.filter(a => a.r === q.id)))}`).join('');
  vis('dyr', AtlasSprog.skabelon`<h2>Dyrenes udbredelse</h2><p class="tekst">Hvorfor er der ingen pingviner på Nordpolen og ingen tigre i Afrika? Have, bjerge og ørkener har delt jorden op i store dyreregioner. Klik på et dyr for at se, hvor det lever.</p>
    <label class="psort">Ordnet efter <select id="dorden"><option value="region">Region</option><option value="gruppe">Dyregruppe</option><option value="navn">Navn</option></select></label><div>${l}</div>
    <h3>Wallacelinjen</h3><p>Den stiplede linje i Indonesien er opkaldt efter Alfred Russel Wallace. Mellem Bali og Lombok er der kun omkring 35 kilometer, men på den ene side lever dyr fra Asien og på den anden dyr i familie med Australiens. Havet i strædet er så dybt, at der heller ikke var land under istiden.</p>
    <p class="kilde">Regionerne følger i hovedsagen Wallace fra 1876. Udbredelsen er tegnet til dette atlas som i et skoleatlas og er stærkt forenklet. Symboler: <a href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noopener">Fluent Emoji</a> (MIT) og <a href="https://game-icons.net" target="_blank" rel="noopener">Game Icons</a> (CC BY 3.0).</p>`);
  $('#dorden').value = dyrOrden; $('#dorden').onchange = e => { dyrOrden = e.target.value; const t = ind.scrollTop; dyreliv(null, null, false); ind.scrollTop = t; $('#dorden').focus({ preventScroll: true }); };
  if (nyt && flyv && Kort.v.k > 4 || !nyt && flyv) Kort.til(12, 10, 1);
}
function dyrVis(d, flyv) {
  const r = DYR.R.find(q => q.id === d.r), a = dyrAbc(d.l.map(k => L[k]).filter(Boolean)), mit = dyrSetNr, wiki = `https://${DANSK ? 'da' : 'en'}.wikipedia.org/w/index.php?search=${encodeURIComponent(d.la)}`;
  vis('dyr', AtlasSprog.skabelon`<div id="dbil"></div><h2 class="eh">${dSymbol(d)}<span>${esc(d.n)}</span></h2><p class="under"><i lang="la">${esc(d.la)}</i> · ${esc(DYR.G[d.g])}</p><p class="tekst">${esc(d.t)}</p>
    <ul class="dfork">${d.a !== 'h' && d.r !== 'hav' ? AtlasSprog.html('<li><i class="farve" style="background:#e2904f"></i>Lever her i dag</li>') : ''}${d.a !== 'l' ? AtlasSprog.html('<li><i class="farve" style="background:#5f97c9"></i>Lever her i dag</li>') : d.r === 'hav' ? AtlasSprog.html('<li><i class="farve" style="background:#e2904f"></i>Yngler her</li>') : ''}${d.h.length ? AtlasSprog.html('<li><i class="farve skra"></i>Levede her tidligere</li>') : ''}${d.v.length ? AtlasSprog.html('<li><i class="farve pil"></i>Trækrute</li>') : ''}</ul>
    <label class="eg dset"><input type="checkbox" id="dset"${husk.dyrset ? ' checked' : ''}><span>Vis, hvor dyret er set</span></label><p class="under" id="dsett" aria-live="polite"></p>
    <dl><dt>Region</dt><dd><button class="link" data-dreg="${r.id}">${esc(r.n)}</button></dd><dt id="dtr0" hidden>Truethed</dt><dd id="dtr" hidden></dd></dl>
    ${a.length ? AtlasSprog.skabelon`<h3>Lande (${a.length})</h3><p>${(a.length > 24 ? a.slice(0, 24) : a).map(q => landLink(q.k)).join(', ')}${a.length > 24 ? AtlasSprog.skabelon`<span id="dflere"> <button class="link">og ${a.length - 24} mere</button></span>` : ''}</p><p class="under">${d.a === 'l' ? AtlasSprog.tekst('Lande med meget små bestande kan mangle.') : AtlasSprog.tekst('De vigtigste lande.')}</p>` : ''}
    <div class="knapper"><a class="knap" id="dwiki" target="_blank" rel="noopener" href="${esc(wiki)}">Wikipedia</a><button class="knap h" id="dalle">Hele dyrekortet</button></div><p class="kilde">Udbredelsen er tegnet til dette atlas og er stærkt forenklet. <span id="dkil"></span></p>`);
  $('#dalle').onclick = () => dyreliv(); if ($('#dflere')) $('#dflere button').onclick = () => { $('#dflere').outerHTML = ', ' + a.slice(24).map(q => landLink(q.k)).join(', '); };
  $('#dset').onchange = e => { gem('dyrset', e.target.checked); dyrSet(d, mit); }; if (husk.dyrset) dyrSet(d, mit);
  if (flyv) { const k = DUD[d.id] || [12, d.a === 'l' ? 25 : 5, 1]; Kort.til(...k); }
  dyrHent().then(i => {
    const q = i && i[d.id]; if (!q || mit !== dyrSetNr || !dyrV || dyrV.valgt !== d.id) return; const [nr1, img, s, da] = q;
    if (img) $('#dbil').innerHTML = AtlasSprog.skabelon`<img class="billede" src="https://commons.wikimedia.org/wiki/Special:FilePath/${esc(img)}?width=640" alt="${esc(d.n)}" referrerpolicy="no-referrer" style="margin:0 0 14px">`;
    if (DTRIN[s]) { $('#dtr0').hidden = $('#dtr').hidden = false; $('#dtr').innerHTML = AtlasSprog.skabelon`<i class="farve" style="background:${DTRIN[s][0]}"></i>${esc(AtlasSprog.tekst(DTRIN[s][1]))}`; }
    if (/^Q\d+$/.test(nr1)) $('#dwiki').href = `https://www.wikidata.org/wiki/Special:GoToLinkedPage/${DANSK && da ? 'da' : 'en'}wiki/${nr1}`; $('#dkil').textContent = AtlasSprog.tekst('Billede og truethed: Wikimedia Commons og Wikidata, efter IUCN’s rødliste.');
  });
  history.replaceState(null, '', '#dyr=' + d.id); document.title = d.n + ' – Atlas'; senestHusk('dyr=' + d.id, d.n);
}
// hvor kortet flyttes hen for de dyr, der lever på et mindre område
const DUD = { panda: [104, 33, 6], kamel: [94, 42, 5], takhi: [98, 46, 5], stenbuk: [10, 46, 14], pindsvin: [5, 50, 4.5], sneleopard: [85, 40, 3], stork: [15, 28, 2], krondyr: [15, 48, 3], bison: [-104, 46, 2.5], baever: [-100, 48, 2], vaskebjoern: [-50, 38, 1.6], havoern: [-105, 48, 2], alligator: [-88, 31, 6], bighorn: [-113, 40, 4], monark: [-95, 38, 2.6], moskusokse: [-40, 72, 1.5], jaguar: [-75, -2, 1.9], dovendyr: [-62, -4, 2.5], myresluger: [-62, -8, 2.4], capybara: [-60, -14, 2.4], guanaco: [-68, -34, 2.5], kondor: [-70, -22, 2.1], tukan: [-55, -14, 3], anaconda: [-60, -6, 3], ara: [-70, -2, 2.6], loeve: [40, 10, 1.7], elefant: [22, -5, 2.3], giraf: [25, -4, 2.3], zebra: [28, -10, 2.8], flodhest: [18, -4, 2.2], gorilla: [18, 0, 5], chimpanse: [10, 1, 3.4], struds: [18, -6, 2.1], hyaene: [18, -4, 2.2], gnu: [28, -14, 3.3], naesehorn: [25, -14, 2.6], lemur: [46, -20, 6], tiger: [92, 28, 2], leopard: [70, 10, 1.5], asiatisk: [95, 15, 2.6], orangutang: [108, 1, 6], panserhorn: [87, 27, 8], paafugl: [80, 20, 4], kobra: [103, 12, 2.7], komodo: [119, -7, 9], kaenguru: [134, -26, 3], koala: [146, -29, 3.6], naebdyr: [146, -30, 3.4], emu: [134, -26, 3], kiwi: [172, -41, 7], saltkrokodille: [122, -5, 2.3], isbjoern: [-40, 68, 2], hvalros: [20, 68, 1.8], aal: [-20, 44, 2], laks: [-10, 56, 2], torsk: [-20, 58, 2.2], graasael: [-20, 56, 2.2] };
async function dyrSet(d, mit) {            // to små billeder fra GBIF læses punkt for punkt
  const t = $('#dsett'), nu = () => mit === dyrSetNr && dyrV && dyrV.valgt === d.id && $('#dsett') === t; if (!husk.dyrset) { dyrV.set = null; t.textContent = ''; return dyrKort(); }
  try {
    if (!dyrSetLager.has(d.id)) {
      t.textContent = AtlasSprog.tekst('Henter observationer …'); const j = await api('dyrset', { id: d.id }), u = [];
      for (const [n, b] of j.b.entries()) {
        const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const c = document.createElement('canvas'), w = c.width = im.width, h1 = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const p = g.getImageData(0, 0, w, h1).data;
        for (let y = 0; y < h1; y += 2) for (let x = 0; x < w; x += 2) { let m = 0; for (const q of [0, 4, w * 4, w * 4 + 4]) m = Math.max(m, p[(y * w + x) * 4 + q + 3] || 0); if (m > 60) u.push([(x + 1) / w * 180 - 180 + n * 180, 90 - (y + 1) / h1 * 180]); }
      }
      dyrSetLager.set(d.id, u);
    }
    if (!nu() || !husk.dyrset) return; dyrV.set = dyrSetLager.get(d.id); dyrKort();
    t.innerHTML = dyrV.set.length ? AtlasSprog.html('<i class="farve" style="background:#5b1a78"></i>Set siden 1970 ifølge <a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a>. Dyr i fangenskab, forvildede dyr og fejl kan være med, og hvor få kigger efter, er der få prikker.') : AtlasSprog.tekst('GBIF har ingen observationer.');
  } catch (e) { if (nu()) t.textContent = AtlasSprog.saetning`Observationerne kunne ikke hentes: ${e.message}`; }
}
ind.addEventListener('click', e => { const b = e.target.closest('[data-dyr],[data-dreg]'); if (b) b.dataset.dyr ? dyreliv(b.dataset.dyr) : dyreliv(null, b.dataset.dreg); });
// til landeopslaget, Hvad er her?, links og eksport
function dyrLand(k) { const a = dyrAbc(DYR.D.filter(d => d.l.includes(k))); return a.length ? AtlasSprog.skabelon`<h3>Dyreliv</h3><p class="under" style="margin-bottom:6px">Nogle af de dyr, der lever her i naturen.</p>${dyrNet(a)}` : ''; }
function dyrNaer(g, paaLand) { const a = dyrAbc(DYR.D.filter(Kort.dyrHer(g, paaLand, DYR.X))); return a.length ? AtlasSprog.skabelon`<h3>Dyreliv</h3><p class="under" style="margin-bottom:6px">Dyr fra dyrekortet, som lever på disse kanter.</p>${dyrNet(a)}` : ''; }
const dyrTitel = () => dyrV.valgt ? AtlasSprog.saetning`${dyrMed(dyrV.valgt).n}: udbredelse` : dyrV.region ? AtlasSprog.saetning`Dyr: ${DYR.R.find(r => r.id === dyrV.region).n}` : AtlasSprog.tekst('Dyrenes udbredelse');
function dyrForklar() {
  const d = dyrV.valgt && dyrMed(dyrV.valgt); if (!d) return [{ t: dyrTitel(), r: DYR.R.filter(r => !dyrV.region || r.id === dyrV.region).map(r => [r.f, r.n]) }];
  return [{ t: dyrTitel(), r: [[d.a === 'l' ? '#e2904f' : '#5f97c9', d.r === 'hav' && d.a === 'l' ? AtlasSprog.tekst('Yngler her') : AtlasSprog.tekst('Lever her i dag')], ...(d.h.length ? [['#c9a988', AtlasSprog.tekst('Levede her tidligere')]] : []), ...(d.v.length ? [['#8d2c22', AtlasSprog.tekst('Trækrute')]] : []), ...(dyrV.set ? [['#5b1a78', AtlasSprog.tekst('Set siden 1970'), 'o']] : [])] }];
}
