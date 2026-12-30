// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Nationalparker og naturreservater: atlassets egne udvalgte og resten fra Wikidata
'use strict';

// ================================================= nationalparker og naturreservater
const PFARVE = { skov: '#2f7a3a', regnskov: '#0f5c4a', savanne: '#a06d14', orken: '#bb5a22', bjerg: '#676b77', vulkan: '#b03426', vand: '#2b7ab0', hav: '#1b4f8f', is: '#3f86a3' };
const PSTI = {
  skov: 'M12 2l6 8h-3l4 6h-5.5v6h-3v-6h-5.5l4-6h-3z',
  regnskov: 'M11 10h2.5l1 12h-4.5zM12 9c-2-5-6-6-9-3c3-1 6 1 9 3zM12 9c2-5 6-6 9-3c-3-1-6 1-9 3zM12 9c-5-2-8 0-9 5c2-3 5-4 9-5zM12 9c5-2 8 0 9 5c-2-3-5-4-9-5z',
  savanne: 'M2 9.500c2-6.500 18-6.500 20 0c-2.500 1.600-6 1.700-8.800 1.800l.6 10.200h-3.600l.6-10.200c-2.800-.1-6.300-.2-8.800-1.800z',
  orken: 'M10 22v-6.500h-2.500a3.500 3.500 0 0 1-3.500-3.500v-3.500h2.700v3.300a1 1 0 0 0 1 1h2.300v-8.800a2 2 0 0 1 4 0v11.300h2.300a1 1 0 0 0 1-1v-4.300h2.700v4.500a3.500 3.500 0 0 1-3.500 3.500h-2.500v4z',
  bjerg: 'M1 20.500l7.500-14l4.200 7.500l2.700-4.300l7.600 10.800z',
  vulkan: 'M2.500 21.500l6-10.500h7l6 10.500zM11 9.500v-6.500h2v6.500zM7.300 9l-2.600-4.600l1.700-1l2.600 4.600zM16.700 9l2.600-4.600l-1.700-1l-2.600 4.600z',
  vand: 'M2 8.500c3.300-3.800 6-3.800 9-.8s5.500 3 9-.7l2 0v2.800c-4 4.200-7.700 4.300-11.500.7c-2.300-2.200-4-2.200-6.500.8h-2zM2 15.800c3.300-3.800 6-3.800 9-.8s5.500 3 9-.7l2 0v2.800c-4 4.200-7.700 4.300-11.500.7c-2.300-2.200-4-2.200-6.500.8h-2z',
  hav: 'M2 12c4-6 11-7 15-1l5-4v10l-5-4c-4 6-11 5-15-1zM6.300 10.200h1.700v1.700h-1.700z',
  is: 'M' + Array.from({ length: 6 }, (_, i) => [[10.8, -.1], [10.8, .1], [2.700, .5236]].map(([r, v]) => { const a = i * Math.PI / 3 + Math.PI / 6 + v; return (12 + r * Math.cos(a)).toFixed(2) + ' ' + (12 + r * Math.sin(a)).toFixed(2); }).join('L')).join('L') + 'z'
};
const pIkon = t => `<svg class="eik" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="${PFARVE[t]}"/><path transform="translate(5.500 5.500) scale(.875)" fill="#fff" fill-rule="evenodd" d="${PSTI[t]}"/></svg>`;
const pPrik = '<svg class="eik" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="7" fill="#1f7a45"/></svg>';
let parker = [], parkType = null, parkValgt = null, parkOrden = 'del', parkKlar = false;   // de udvalgte står altid først i parker
const parkNavn = a => DANSK ? a.n : a.en, parkSlags = a => a.s === 'r' ? AtlasSprog.tekst('Naturreservat') : AtlasSprog.tekst('Nationalpark');
const parkVises = () => Kort.lag.park || visning === 'park';
const parkKern = s => rens(s).replace(/\b(nationalpark(en)?|national|park|and|preserve|reserve)\b/g, ' ').replace(/[^\p{L}\d]+/gu, ' ').trim();
function parkKort() { Kort.park({ P: parker, antal: PARKER.P.length, vis: visning === 'park', type: visning === 'park' ? parkType : null, valgt: visning === 'park' ? parkValgt : null, farve: PFARVE, sti: PSTI, navn: parkNavn }); }
function parkSlut() { parkValgt = null; visning = null; parkKort(); }
function parkSaml(w) {                     // står en udvalgt park også i Wikidata, låner den billedet derfra og vises kun én gang
  const ud = PARKER.P.map(q => ({ id: rens(q[4]).normalize('NFD').replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, ''), t: q[0], r: q[1], s: q[2], n: q[3], en: q[4], l: q[5], x: q[6], y: q[7], aar: q[8], km: q[9], tx: q[10], q: '', img: '', w: 0 })), m = new Map();
  for (const a of ud) for (const k of new Set([parkKern(a.n), parkKern(a.en)])) m.set(k, [...(m.get(k) || []), a]);
  for (const q of w) {
    if (!Array.isArray(q) || q.length < 10) continue; const [id, x, y, n, en, l, aar, km, img, da] = q;
    const a = [...(m.get(parkKern(en)) || []), ...(m.get(parkKern(n)) || [])].find(a => Kort.km([a.x, a.y], [x, y]) < 500);
    if (a) { a.q ||= id; a.img ||= img; a.w ||= da; continue; }
    ud.push({ id, r: 0, s: 'p', n, en, l: l.length ? l : [Kort.landHer([x, y])].filter(Boolean), x, y, aar, km, tx: '', q: id, img, w: da });
  }
  parker = ud; parkKort();
}
let parkUr = null;
const parkHent = () => parkUr = api('parker').then(w => { if (!Array.isArray(w) || !w.length) return; const id = parkValgt !== null && parker[parkValgt] && parker[parkValgt].id; parkSaml(w); parkKlar = true; bygRegister(); if (visning === 'park') { if (id) { const i = parker.findIndex(a => a.id === id); if (i >= 0) visPark(i, false); } else if (ind.scrollTop < 60) nationalparker(parkType); } }).catch(() => {});
function parkAabn(id, flyv) {
  const f = () => { const i = parker.findIndex(a => a.id === id); if (i >= 0) visPark(i, flyv); return i >= 0; };
  if (f()) return true; if (!/^Q\d+$/.test(id) || parkKlar) return false; (parkUr || parkHent()).then(f); return true;   // parkerne fra Wikidata kan være på vej
}
const parkRk = (a, i, h) => AtlasSprog.skabelon`<button class="rk prk" data-park="${i}">${a.t ? pIkon(a.t) : pPrik}<span>${esc(parkNavn(a))}</span><small>${esc(h)}</small></button>`;
const parkKm = a => a.km ? tal(a.km, a.km < 10 ? 1 : 0) + ' km²' : '';
const parkDel = a => { const k = a.l[0]; return k === 'RUS' && (a.x > 60 || a.x < 0) ? 'Asien' : L[k] ? L[k].kd : ''; };
function parkRyd() { if (maaler) maal(false); if (herTil) herSkift(false); if (rejse) rejsSlut(); if (hi) stil('fysisk'); if (visning && visning !== 'park') luk(); valgt = null; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); }
function nationalparker(type = null, land1 = null) {
  if (!D) return; const nyt = visning !== 'park'; parkRyd(); parkValgt = null; parkType = PARKER.G[type] ? type : null; const C = new Intl.Collator(AtlasSprog.locale).compare, landN = a => a.l.map(k => L[k] && L[k].n).filter(Boolean).join(', ');
  if (land1) {
    const a = parker.map((q, i) => [q, i]).filter(q => q[0].l.includes(land1)).sort((p, q) => C(parkNavn(p[0]), parkNavn(q[0])));
    vis('park', AtlasSprog.skabelon`<h2>${esc(L[land1].n)}</h2><p class="under">Nationalparker og naturreservater (${a.length})</p><div class="liste">${a.map(([q, i]) => parkRk(q, i, parkKm(q))).join('')}</div><div class="knapper">${landLink(land1)}<button class="knap" id="palle">Hele verden</button></div>`);
    $('#palle').onclick = () => nationalparker(); parkKort(); return;
  }
  const a = parker.slice(0, PARKER.P.length).map((q, i) => [q, i]).filter(q => !parkType || q[0].t === parkType), rest = parker.length - PARKER.P.length;
  let l; const abc = (p, q) => C(parkNavn(p[0]), parkNavn(q[0]));
  if (parkOrden === 'km') l = AtlasSprog.skabelon`<div class="liste">${a.filter(q => q[0].km).sort((p, q) => q[0].km - p[0].km).map(([q, i]) => parkRk(q, i, parkKm(q))).join('')}</div>`;
  else if (parkOrden === 'aar') l = AtlasSprog.skabelon`<div class="liste">${a.filter(q => q[0].aar).sort((p, q) => p[0].aar - q[0].aar || abc(p, q)).map(([q, i]) => parkRk(q, i, String(q.aar))).join('')}</div>`;
  else l = ['Europa', 'Nordamerika', 'Sydamerika', 'Afrika', 'Asien', 'Oceanien', 'Antarktis'].map(d => [d, a.filter(q => parkDel(q[0]) === d).sort(abc)]).filter(q => q[1].length).map(([d, b]) => AtlasSprog.skabelon`<h3>${esc(AtlasSprog.tekst(d))}</h3><div class="liste">${b.map(([q, i]) => parkRk(q, i, landN(q))).join('')}</div>`).join('');
  vis('park', AtlasSprog.skabelon`<h2>Nationalparker</h2><p class="tekst">Her får naturen lov at være sig selv. Yellowstone blev den første i 1872. Omkring 18 % af landjorden og 10 % af havet er fredet på en eller anden måde, og verdens lande har aftalt at nå 30 % i 2030.</p>
    <div class="evare">${Object.keys(PARKER.G).map(g => AtlasSprog.skabelon`<button data-ptype="${g}" aria-pressed="${g === parkType}">${pIkon(g)}<span>${esc(PARKER.G[g])}</span></button>`).join('')}</div>
    <label class="psort">Ordnet efter <select id="porden"><option value="del">Verdensdel</option><option value="km">Størrelse</option><option value="aar">Alder</option></select></label><div id="pliste">${l}</div>
    ${rest > 0 ? AtlasSprog.skabelon`<p class="under">De grønne prikker er ${tal(rest)} andre nationalparker fra Wikidata. Zoom ind, og klik på dem, eller find dem med søgefeltet.</p>` : AtlasSprog.html('<p class="under">Resten af verdens nationalparker kommer med, når serveren har hentet dem fra Wikidata. Se under Data.</p>')}
    <p class="kilde">Andelen af fredet natur: FN’s database over fredede områder (WDPCA), september 2026. Symbolerne viser områdets midte, ikke grænserne.</p>`);
  $('#porden').value = parkOrden; $('#porden').onchange = e => { parkOrden = e.target.value; const t = ind.scrollTop; nationalparker(parkType); ind.scrollTop = t; $('#porden').focus({ preventScroll: true }); };
  $$('[data-ptype]', ind).forEach(b => b.onclick = () => { const g = b.dataset.ptype === parkType ? null : b.dataset.ptype; nationalparker(g); $(`[data-ptype="${b.dataset.ptype}"]`, ind).focus({ preventScroll: true }); });
  parkKort(); history.replaceState(null, '', location.pathname + location.search); if (nyt && Kort.v.k > 4) Kort.til(12, 20, 1);
}
function visPark(i, flyv) {
  const a = parker[i]; if (!a || !D) return; parkRyd(); const n = parkNavn(a), gange = a.km / 42951, w = a.q ? `https://www.wikidata.org/wiki/Special:GoToLinkedPage/${DANSK && a.w ? 'da' : 'en'}wiki/${a.q}` : `https://${DANSK ? 'da' : 'en'}.wikipedia.org/w/index.php?search=${encodeURIComponent(n)}`;
  vis('park', AtlasSprog.skabelon`${a.img ? AtlasSprog.skabelon`<img class="billede" src="https://commons.wikimedia.org/wiki/Special:FilePath/${esc(a.img)}?width=640" alt="${esc(n)}" referrerpolicy="no-referrer" style="margin:0 0 14px">` : ''}<h2 class="eh">${a.t ? pIkon(a.t) : ''}<span>${esc(n)}</span></h2><p class="under">${esc(parkSlags(a))}${a.l.some(k => L[k]) ? I + a.l.map(landLink).filter(Boolean).join(', ') : ''}</p>${a.tx ? AtlasSprog.skabelon`<p class="tekst">${esc(a.tx)}</p>` : ''}
    <dl>${a.t ? AtlasSprog.skabelon`<dt>Landskab</dt><dd>${esc(PARKER.G[a.t])}</dd>` : ''}${a.aar ? AtlasSprog.skabelon`<dt>Oprettet</dt><dd>${a.aar}</dd>` : ''}${a.km ? AtlasSprog.skabelon`<dt>Areal</dt><dd>${parkKm(a)}${gange >= 2 ? AtlasSprog.skabelon` <small>(ca. ${tal(gange, gange < 10 ? 1 : 0)} gange Danmark)</small>` : ''}</dd>` : ''}<dt>Beliggenhed</dt><dd>${posT(a.x, a.y)}</dd></dl>
    <div class="knapper"><button class="knap h" id="za">Vis på kortet</button><a class="knap" target="_blank" rel="noopener" href="${esc(w)}">Wikipedia</a><button class="knap" id="palle">Alle nationalparker</button></div><p class="kilde">Symbolet viser områdets midte, ikke grænserne.${a.q ? ' ' + AtlasSprog.tekst('Kilder: Wikidata og Wikimedia Commons') : ''}</p>`);
  parkValgt = i; parkKort(); const til = () => Kort.til(a.x, a.y, Math.max(6, Math.min(40, 2200 / Math.sqrt(a.km || 5000)))); $('#za').onclick = til; $('#palle').onclick = () => nationalparker(parkType); if (flyv) til();
  history.replaceState(null, '', '#park=' + a.id); document.title = n + ' – Atlas'; senestHusk('park=' + a.id, n);
}
// til landeopslaget og Hvad er her?
function parkLand(k) {
  const a = parker.map((q, i) => [q, i]).filter(q => q[0].l.includes(k)); if (!a.length) return ''; const v = a.length > 14 ? a.slice(0, 10) : a;
  return AtlasSprog.skabelon`<h3>Nationalparker og naturreservater (${a.length})</h3><div class="liste">${v.map(([q, i]) => parkRk(q, i, parkKm(q))).join('')}</div>${v.length < a.length ? AtlasSprog.skabelon`<div class="knapper"><button class="knap" data-parkland="${k}">Se alle ${a.length}</button></div>` : ''}`;
}
ind.addEventListener('click', e => { const b = e.target.closest('[data-parkland]'); if (b) nationalparker(null, b.dataset.parkland); });
function parkNaer(g) {
  const a = parker.map((q, i) => [Kort.km(g, [q.x, q.y]), q, i]).filter(q => q[0] < 200).sort((p, q) => p[0] - q[0]).slice(0, 5);
  return a.length ? AtlasSprog.skabelon`<h3>Nationalparker og naturreservater</h3><div class="liste">${a.map(([d, q, i]) => parkRk(q, i, kmT(d))).join('')}</div>` : '';
}
