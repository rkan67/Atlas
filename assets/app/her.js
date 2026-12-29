// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Hvad er der her?
'use strict';

// ================================================= hvad er der her?
let herTil = false, omr = null;
const HERS = [['Point Nemo', -123.39, -48.88], [AtlasSprog.tekst('Marianergraven'), 142.2, 11.35], ['Mount Everest', 86.925, 27.988], [AtlasSprog.tekst('Det Døde Hav'), 35.5, 31.5], [AtlasSprog.tekst('Midt i Sahara'), 11, 23.5], [AtlasSprog.tekst('Nordpolen'), 0, 89.9]];
function herSkift(t = !herTil) {
  if (t && maaler) maal(false); herTil = t; Kort.her(t); $('#menu [data-vis=her]').setAttribute('aria-pressed', t);
  if (!t) { if (visning === 'punkt') luk(); return; }
  vis('punkt', AtlasSprog.skabelon`<h2>Hvad er der her?</h2><p>Klik et sted på jorden, også midt på havet. Så får du højde eller havdybde, vejret, klokken, det nærmeste sted og historier fra omegnen.</p><p class="under">Du kan også altid højreklikke på kortet.</p><h3>Prøv et af disse</h3><div class="knapper" style="margin-top:0">${HERS.map((q, i) => AtlasSprog.skabelon`<button class="knap" data-hers="${i}">${q[0]}</button>`).join('')}</div><div class="knapper"><button class="knap h" data-hers="x">Et tilfældigt sted</button></div>`); Kort.maerk(null); Kort.vaelg(null);
}
const omv = g => [g[0] > 0 ? g[0] - 180 : g[0] + 180, -g[1]];
function retning(a, b) {                   // kompasretning fra a mod b
  return RETN(Regn.kurs(a, b));
}
const naermest = (g, ok, n = 1, max = 1e9) => { const u = []; for (const q of S) if (ok(q)) { const d = Kort.km(g, [q[2], q[3]]); if (d <= max && (u.length < n || d < u[u.length - 1][0])) { u.push([d, q]); u.sort((a, b) => a[0] - b[0]); if (u.length > n) u.pop(); } } return u; };
const kmT = d => d < 10 ? tal(d, 1) + ' km' : tal(d) + ' km';
const hvor = g => { const k = Kort.landHer(g), o = (omr || []).filter(f => (f.properties.t === 'h') === !k && Kort.indeni(f, g)).sort((a, b) => a.r - b.r); return { k, hav: k ? '' : (o[0] ? o[0].properties.n : AtlasSprog.tekst('Åbent hav')), landskab: k ? [...new Set(o.map(f => f.properties.n))].slice(0, 3) : [] }; };
function tvaersnit(el, p) {
  const B = 370, H = 170, v = 50, t = 14, b = 22, a = p.map(q => q ?? 0); let y0 = Math.min(0, ...a), y1 = Math.max(0, ...a); const s = Math.max(100, y1 - y0); y1 += s * .08; y0 -= y0 < 0 ? s * .08 : 0; if (y1 - y0 < 100) y1 = y0 + 100;
  const X = i => v + i / 40 * (B - v - 8), Y = q => H - b - (q - y0) / (y1 - y0) * (H - b - t), tr = pTrin(y1 - y0, 4); let g = '';
  if (y0 < 0) g += AtlasSprog.skabelon`<rect x="${v}" y="${Y(0)}" width="${B - v - 8}" height="${H - b - Y(0)}" fill="#bcdcee"/>`;
  for (let q = Math.ceil(y0 / tr) * tr; q <= y1; q += tr) g += AtlasSprog.skabelon`<line x1="${v}" x2="${B - 8}" y1="${Y(q)}" y2="${Y(q)}" stroke="${q ? '#dfe5ea' : '#5c9cc4'}"/><text x="${v - 5}" y="${Y(q) + 4}" text-anchor="end">${tal(q)}</text>`;
  g += AtlasSprog.skabelon`<path d="M${X(0)},${H - b}L${a.map((q, i) => X(i).toFixed(1) + ',' + Y(q).toFixed(1)).join('L')}L${X(40)},${H - b}Z" fill="#b99468" stroke="#6b4a20" stroke-width="1.4" stroke-linejoin="round"/><line x1="${X(20)}" x2="${X(20)}" y1="${t - 4}" y2="${Y(a[20])}" stroke="#b3261e" stroke-width="2"/><circle cx="${X(20)}" cy="${Y(a[20])}" r="4" fill="#b3261e" stroke="#fff"/><text x="${v}" y="${H - 6}">200 km vest</text><text x="${X(20)}" y="${H - 6}" text-anchor="middle">her</text><text x="${B - 8}" y="${H - 6}" text-anchor="end">200 km øst</text>`;
  el.innerHTML = AtlasSprog.skabelon`<svg class="graf" viewBox="0 0 ${B} ${H}" role="img" aria-label="Tværsnit af terrænet 200 km mod vest og øst">${g}</svg>`;
}
const afRetning = (d, a, b) => AtlasSprog.saetning`${kmT(d)} ${retning(a, b)} for`;   // 12 km nordøst for …
const iHav = n => !DANSK && AtlasSprog.id !== 'en' ? AtlasSprog.tekst('i') + ' ' + AtlasSprog.tekst(n) : AtlasSprog.id === 'en' ? 'in the ' + AtlasSprog.tekst(n).replace(/^the /i, '').replace(/^Open ocean$/, 'open ocean') : 'i ' + n.replace(/^(Det|Den|De) /, m => m.toLowerCase()).replace(/^(Nordlige|Sydlige) /, m => 'det ' + m.toLowerCase()).replace(/^Åbent hav$/, 'det åbne hav');
const beboet = q => q[0] === 'b' && q[1] !== 'Peter I Island' && (q[5] > 0 || q[4] === 'DNK');
async function her(g, flyv, navn) {
  g = [Math.round(((g[0] + 540) % 360 - 180) * 1000) / 1000, Math.round(g[1] * 1000) / 1000]; valgt = null; Kort.vaelg(null); Kort.fremhaev(null); Kort.maerk(g); if (flyv) Kort.til(g[0], g[1], flyv);
  const vent = vis('punkt', AtlasSprog.html('<h2>Ser efter …</h2>')); await Promise.all([tzKlar().catch(() => {}), omr ? 0 : Kort.omraader().then(o => omr = o).catch(() => {})]); if (vent !== nr) return;
  const h = hvor(g), l = L[h.k], by = naermest(g, beboet)[0], stor = naermest(g, q => q[0] === 'b' && q[5] >= 100000)[0], kbh = [12.57, 55.68], ak = Kort.km(g, kbh), z = tzF && tzVedPunkt(g) || 'HAV' + Math.round(g[0] / 15), m = omv(g), hm = hvor(m), nm = naermest(m, beboet)[0];
  const vedBy = ([d, q]) => d < 3 ? AtlasSprog.skabelon`<button class="link" data-sted="${q.i}">${esc(stedN(q))}</button>` : AtlasSprog.skabelon`${afRetning(d, [q[2], q[3]], g)} <button class="link" data-sted="${q.i}">${esc(stedN(q))}</button>${!l || q[4] !== h.k ? AtlasSprog.skabelon` <small>(${esc(L[q[4]] ? L[q[4]].n : '')})</small>` : ''}`;
  const natur = naermest(g, q => 'tsf'.includes(q[0]), 5, 250), av = arv.map((a, i) => [Kort.km(g, [a.x, a.y]), a, i]).filter(q => q[0] < 200).sort((a, b) => a[0] - b[0]).slice(0, 5), pol = Math.abs(g[1]) > 89.5;
  const titel = navn || (pol ? g[1] > 0 ? AtlasSprog.tekst('Nordpolen') : AtlasSprog.tekst('Sydpolen') : by[0] < 6 ? stedN(by[1]) : l ? h.landskab[0] || l.n : h.hav);
  const mit = vis('punkt', AtlasSprog.skabelon`<h2>${esc(navn || (titel === l?.n || by[1] && titel === stedN(by[1]) ? titel : AtlasSprog.tekst(titel)))}</h2><p class="under">${l ? `${landLink(h.k)}${h.landskab.filter(n => n !== titel).length ? ' · ' + esc(h.landskab.filter(n => n !== titel).map(AtlasSprog.tekst).join(', ')) : ''}` : titel === h.hav ? AtlasSprog.tekst('Ude på havet') : esc((t => t[0].toUpperCase() + t.slice(1))(iHav(h.hav)))}</p>
      <dl><dt>Position</dt><dd>${posT(...g)}</dd><dt id="ht0">Højde</dt><dd id="hh0"><span class="vent">Henter …</span></dd><dt>Klokken</dt><dd><span data-zkl="${esc(z)}">${kl(z)}</span> <small>(${forskel(z)})</small></dd><dt>Nærmeste by</dt><dd>${vedBy(by)}</dd>${stor && stor[1] !== by[1] ? AtlasSprog.skabelon`<dt>Nærmeste storby</dt><dd>${vedBy(stor)}</dd>` : ''}<dt>Til København</dt><dd>${kmT(ak)}</dd></dl><dl id="pzo"></dl>
      <div class="knapper"><button class="knap h" id="pz">Zoom ind</button>${l ? AtlasSprog.html('<button class="knap" id="ph">Stedets historie</button>') : ''}<a class="knap" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${g[1]}&mlon=${g[0]}#map=${l ? 13 : 7}/${g[1]}/${g[0]}">Gadekort</a><button class="knap" id="pgem">Gem i mine steder</button><button class="knap" data-hers="x">Et tilfældigt sted</button></div>
      <h3>Vejret lige nu</h3><div id="pv"><p class="vent">Henter vejret …</p></div>
      <h3>Tværsnit af landskabet</h3><div id="pt"><p class="vent">Henter højder …</p></div>
      <div id="pw"><h3>I nærheden</h3><p class="vent">Leder efter artikler …</p></div>
      ${natur.length ? AtlasSprog.skabelon`<h3>Bjerge, søer og floder</h3><div class="liste">${natur.map(([d, q]) => AtlasSprog.skabelon`<button class="rk" data-sted="${q.i}"><span>${esc(stedN(q))} <small>${ART[q[0]].toLowerCase()}${q[0] === 't' ? `, ${tal(q[5])} m` : ''}</small></span><small>${kmT(d)}</small></button>`).join('')}</div>` : ''}
      ${av.length ? AtlasSprog.skabelon`<h3>UNESCO’s verdensarv</h3><div class="liste">${av.map(([d, a, i]) => AtlasSprog.skabelon`<button class="rk" data-arv="${i}"><span>${esc(arvNavn(a))}</span><small>${kmT(d)}</small></button>`).join('')}</div>` : ''}${parkNaer(g)}
      <h3>Lige på den anden side af jorden</h3><p>Graver du lige ned, kommer du ud ${hm.k ? I.trim() + ' ' + esc(L[hm.k].n) : esc(iHav(hm.hav))}, ${nm[0] < 3 ? AtlasSprog.tekst('ved') : afRetning(nm[0], [nm[1][2], nm[1][3]], m)} ${esc(stedN(nm[1]))}${L[nm[1][4]] && nm[1][4] !== hm.k ? I + esc(L[nm[1][4]].n) : ''}.</p><div class="knapper"><button class="knap" id="pa">Rejs derhen</button></div>
      <p class="kilde">Kilder: Mapzen Terrain Tiles via OpenTopoData, <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a>, Wikipedia (CC BY-SA 4.0), Natural Earth, GeoNames. Højden gælder netop det punkt, du klikkede på. Få hundrede meter kan gøre stor forskel, og skarpe bjergtoppe bliver lidt for lave.</p>`);
  if (l) Promise.all(['klima', 'plante'].map(v => zVed(v, g))).then(a => { if (mit !== nr) return; $('#pzo').innerHTML = a.map((q, n) => q ? AtlasSprog.skabelon`<dt>${n ? AtlasSprog.tekst('Plantebælte') : AtlasSprog.tekst('Klimazone')}</dt><dd><button class="link" data-pz="${n}"><i class="farve" style="background:${q.z[1]}"></i>${esc(q.z[0])}</button></dd>` : '').join(''); $$('[data-pz]', ind).forEach(b => b.onclick = () => { const v = +b.dataset.pz ? 'plante' : 'klima', q = a[+b.dataset.pz]; if (herTil) herSkift(false); $('#kvalg').value = v; stil('klima'); zPanel(v, q.i, g, q.kode); }); }).catch(() => {});
  $('#pgem').onclick = () => { if (herTil) { herTil = false; Kort.her(false); } mGemPunkt(g, $('h2', ind).textContent); };
  $('#pz').onclick = () => Kort.til(g[0], g[1], Math.min(90, Math.max(18, Kort.v.k * 2.5))); $('#pa').onclick = () => her(m, Math.max(2.5, Math.min(8, Kort.v.k)));
  if ($('#ph')) $('#ph').onclick = async () => { herSkift(false); if (!hi) { stil('historisk'); for (let i = 0; i < 80 && !(hi && hi.fs); i++) await new Promise(r => setTimeout(r, 100)); } if (hi) hSted(g); };
  const p = { lat: g[1], lon: g[0] };
  fyld('pv', mit, api('vejr', p), vejrHtml);
  api('hoejde', p).then(d => { if (mit !== nr) return; const under = !l && d.h <= 0; $('#ht0').textContent = under ? AtlasSprog.tekst('Havdybde') : AtlasSprog.tekst('Højde'); $('#hh0').innerHTML = under ? tal(-d.h) + ' m' : d.h < 0 ? AtlasSprog.saetning`${tal(-d.h)} m under havets overflade` : mOver(d.h); tvaersnit($('#pt'), d.p); }).catch(e => { if (mit !== nr) return; $('#hh0').textContent = AtlasSprog.tekst('Kendes ikke'); $('#pt').innerHTML = AtlasSprog.skabelon`<p class="vent">Kunne ikke hentes: ${esc(e.message)}</p>`; });
  fyld('pw', mit, api('naerved', p), d => d.l.length ? AtlasSprog.skabelon`<h3>I nærheden</h3>${d.l.map(q => AtlasSprog.skabelon`<a class="wn" href="${esc(q.u)}" target="_blank" rel="noopener">${q.img ? AtlasSprog.skabelon`<img src="${esc(q.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span${q.img ? '' : ' style="grid-column:1/3"'}><b>${esc(q.n)}</b><small>${kmT(q.km)}${q.b ? ', ' + esc(q.b) : ''}${q.l !== AtlasSprog.id ? ' (' + SPN(q.l) + ')' : ''}</small></span></a>`).join('')}` : AtlasSprog.html('<h3>I nærheden</h3><p class="under">Wikipedia har ingen artikler om steder inden for 10 km. Her er virkelig øde.</p>'));
  history.replaceState(null, '', `#her=${g[1]},${g[0]}`); document.title = ($('h2', ind) ? $('h2', ind).textContent : titel) + ' – Atlas'; senestHusk(`her=${g[1]},${g[0]}`, $('h2', ind) ? $('h2', ind).textContent : titel);
}
const tilfaeldig = () => { const x = Math.random() * 360 - 180, y = Math.asin(Math.random() * 1.9 - .95) * 180 / Math.PI; let g = [x, y]; if (!Kort.landHer(g) && Math.random() < .75) { for (let i = 0; i < 60; i++) { const q = [Math.random() * 360 - 180, Math.asin(Math.random() * 1.7 - .75) * 180 / Math.PI], k = Kort.landHer(q); if (k && k !== 'ATA') { g = q; break; } } } her(g, 7); };
ind.addEventListener('click', e => { const b = e.target.closest('[data-hers]'); if (!b) return; if (b.dataset.hers === 'x') tilfaeldig(); else { const q = HERS[+b.dataset.hers]; her([q[1], q[2]], 6, q[0]); } });
