// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Historisk atlas
'use strict';

// ================================================= historisk atlas
let hi = null, hTid = 0, hNr = 0;          // {aar: [...], navne: [...], i, fs, valgt, nutid, byer}
const hKort = new Map();                   // allerede hentede år
const aarT = y => y < 0 ? (-y < 10000 ? String(-y) : tal(-y)) + ' ' + AtlasSprog.tekst('f.Kr.') : y < 1000 ? (AtlasSprog.id === 'en' ? 'AD ' + y : y + ' ' + AtlasSprog.tekst('e.Kr.')) : String(y);
const hFil = y => y < 0 ? 'f' + -y : y;
const hHent = y => { if (!hKort.has(y)) { const p = Kort.histHent(hFil(y)); hKort.set(y, p); p.catch(() => hKort.delete(y)); } return hKort.get(y); };
// Samme magt har samme farve i alle år. De kendte har faste farver, resten får en ud fra navnet.
const FAST = { Danmark: '#d9555a', 'Danmark-Norge': '#d9555a', 'Danmark og Norge': '#d9555a', Kalmarunionen: '#d9555a', Danerne: '#d9555a', Storbritannien: '#f0a3b5', 'Storbritannien og Irland': '#f0a3b5', England: '#f0a3b5', 'England og Irland': '#f0a3b5', 'Det Britiske Ostindiske Kompagni': '#f0a3b5', 'Britisk Indien': '#f0a3b5', Frankrig: '#8fa5de', 'Kongeriget Frankrig': '#8fa5de', Frankerriget: '#8fa5de', Karolingerriget: '#8fa5de', Spanien: '#f0cf5e', 'Det spanske Habsburg': '#f0cf5e', Portugal: '#7fc08a', Nederlandene: '#f2a65a', Tyskland: '#a9a9a2', 'Det Tyske Kejserrige': '#a9a9a2', Preussen: '#8f979e', 'Det Tysk-Romerske Rige': '#d8c79a', Italien: '#a6cf9b', 'Kongeriget Italien': '#a6cf9b', Belgien: '#d9c26a', Sverige: '#7db6d8', 'Sverige-Norge': '#7db6d8', Norge: '#c98fc0', 'Kongeriget Norge': '#c98fc0', Rusland: '#9fc79a', 'Det Russiske Kejserrige': '#9fc79a', 'Zarriget Rusland': '#9fc79a', 'Storfyrstendømmet Moskva': '#9fc79a', Sovjetunionen: '#d77f6f', Romerriget: '#cf5f7a', 'Den Romerske Republik': '#cf5f7a', 'Det Vestromerske Rige': '#cf5f7a', 'Det Østromerske Rige': '#b06fae', 'Det Byzantinske Rige': '#b06fae', 'Det Osmanniske Rige': '#8dbb8f', Tyrkiet: '#8dbb8f', Mongolriget: '#e0a765', 'Den Gyldne Horde': '#e6c069', 'Yuan-dynastiet': '#e0a765', Ilkhanatet: '#cf9a7a', 'Chagatai-khanatet': '#d8b48e', Kina: '#eed36f', 'Qing-dynastiet': '#eed36f', 'Ming-dynastiet': '#eed36f', 'Tang-dynastiet': '#eed36f', 'Han-dynastiet': '#eed36f', 'Song-dynastiet': '#eed36f', USA: '#8cbfd0', Perserriget: '#c7a3d6', 'Alexander den Stores rige': '#9cb8e4', Østrig: '#e6b8a2', 'Østrig-Ungarn': '#e6b8a2', 'Kejserriget Østrig': '#e6b8a2', Japan: '#e79a8c', 'Det Japanske Kejserrige': '#e79a8c' };
const HP = ['#e8b9a0', '#c9d99a', '#b7cbe6', '#e6c7dc', '#ecd59a', '#a9d3c4', '#d8b7a7', '#c4bde0', '#dfe0a3', '#a8c9b0', '#e9b7b7', '#bfd3d9', '#d5c79f', '#cfe0c3'];
const hFarve = f => { const n = hi.navne[f.properties.s].n; if (FAST[n]) return FAST[n]; let k = 7; for (const t of n) k = (k * 31 + t.codePointAt(0)) >>> 0; return HP[k % HP.length]; };
const hNavn = i => DANSK ? hi.navne[i].n : hi.navne[i].en || hi.navne[i].n;
const hTilKort = () => Kort.hist(hi && hi.fs ? { fs: hi.fs, farve: hFarve, navn: hNavn, valgt: hi.valgt, nutid: hi.nutid, byer: hi.byer } : null);
const hStop = () => { clearInterval(hTid); hTid = 0; $('#hspil').textContent = AtlasSprog.tekst('Afspil'); };
async function hAar(i, bliv) {
  const mit = ++hNr; i = Math.max(0, Math.min(hi.aar.length - 1, i)); const y = hi.aar[i]; $('#haar').textContent = aarT(y); $('#hskyd').value = i; $('#hskyd').setAttribute('aria-valuetext', aarT(y));
  let fs; try { fs = await hHent(y); } catch (e) { if (mit === hNr) { hStop(); statusTekst(AtlasSprog.tekst('Kortet kunne ikke hentes:') + ' ' + fejlT(e)); } return; }
  if (mit !== hNr || !hi) return; hi.i = i; hi.fs = fs; gem('haar', y); if (!bliv) hi.valgt = null; hTilKort(); $('#hfoer').disabled = !i; $('#hnaeste').disabled = i === hi.aar.length - 1;
  if (visning === 'hist') hPanel(); else if (visning === 'rige' && hi.valgt !== null) rige(hi.valgt, false); if (hi.aar[i + 1] !== undefined) hHent(hi.aar[i + 1]).catch(() => {});
}
function hSpil() {
  if (hTid) return hStop(); if (hi.i >= hi.aar.length - 1) hAar(0, true); $('#hspil').textContent = AtlasSprog.tekst('Pause');
  hTid = setInterval(() => { if (hi.i >= hi.aar.length - 1) return hStop(); hAar(hi.i + 1, true); }, 2600);
}
let hOensk = null;                         // årstal fra et delt link
async function hStart() {
  if (wk) vejrSkift(false);
  $('#histboks').hidden = false; $('#ramme').classList.add('rejser');
  if (!hStart.d) { statusTekst(AtlasSprog.tekst('Henter det historiske atlas …')); try { hStart.d = await fetch('kort/historie/navne.json?v=' + window.VERSION).then(r => { if (!r.ok) throw Error(AtlasSprog.tekst('Filerne mangler')); return r.json(); }); } catch (e) { stil('fysisk'); if (!koerer) rolig(); return vindue(AtlasSprog.skabelon`<div class="dbund"><h2>Det historiske atlas kunne ikke hentes</h2><p>${esc(fejlT(e))}</p></div>`); } if (!koerer) rolig(); }
  if (Kort.v.stil !== 'historisk') return;
  hi = { aar: hStart.d.aar, navne: hStart.d.navne, i: 0, fs: null, valgt: null, nutid: false, byer: false }; $('#hskyd').max = hi.aar.length - 1; Kort.vaelg(null); Kort.maerk(null); visning = 'hist'; const i = hi.aar.indexOf(hOensk ?? husk.haar ?? 1400); await hAar(i < 0 ? 30 : i);
}
function hSlut() { hStop(); hNr++; hi = null; Kort.hist(null); $('#histboks').hidden = true; $('#ramme').classList.toggle('rejser', !!rejse); if (['hist', 'rige', 'hsted'].includes(visning)) luk(); }
const hAreal = v => v >= 1e6 ? tal(v / 1e6, 1) + ' ' + AtlasSprog.tekst('mio.') + ' km²' : tal(Math.round(v / 1e3) * 1e3 || Math.round(v)) + ' km²';
const hI = (n, y) => (n.y[y] || 0) + (n.k && n.k[y] || 0);
function hPanel() {
  const y = hi.aar[hi.i], t = HISTORIE[y] || ['', ''], a = hi.navne.map((n, i) => [i, hI(n, y)]).filter(q => q[1]).sort((p, q) => q[1] - p[1]).slice(0, 10);
  vis('hist', AtlasSprog.skabelon`<h2>Verden ${aarT(y)}</h2>${t[0] ? AtlasSprog.skabelon`<p>${esc(t[0])}</p><p class="dkh"><b>Danmark</b><br>${esc(t[1])}</p>` : ''}<p class="under">Klik på et rige for at læse mere, eller flyt i tiden nederst på kortet.</p>
      <h3>${y <= -3000 ? AtlasSprog.tekst('Største områder på kortet') : AtlasSprog.tekst('Største riger og områder')}</h3><div class="liste">${a.map(([i, v]) => AtlasSprog.skabelon`<button class="rk" data-rige="${i}"><span><i class="farve" style="background:${hFarve({ properties: { s: i } })}"></i>${esc(hNavn(i))}</span><small>${hAreal(v)}</small></button>`).join('')}</div>
      <h3>Find et rige</h3><div class="felter"><input type="search" id="hsoeg" placeholder="Fx Romerriget eller Mongolriget" aria-label="Find et rige" autocomplete="off"></div><div class="liste" id="hforslag"></div>
      <h3>Hvem har hersket her?</h3><p class="under">Klik på kortet, og vælg derefter Stedets historie. Eller prøv med:</p><div class="knapper" style="margin-top:0"><button class="knap" data-hsted="12.2,55.6,København">København</button><button class="knap" data-hsted="12.8,42,Rom">Rom</button><button class="knap" data-hsted="29.1,41.1,Istanbul">Istanbul</button></div>
      <h3>Vis også</h3><div class="flueben"><label><input type="checkbox" id="hnu"${hi.nutid ? ' checked' : ''}>Nutidens grænser</label><label><input type="checkbox" id="hby"${hi.byer ? ' checked' : ''}>Nutidens byer</label></div>
      <p class="kilde">Grænser i gamle dage var sjældent skarpe linjer, og kilderne er usikre. Stiplede grænser er omtrentlige. Kysten er nutidens i alle år. Kort: <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">Historical Basemaps</a> af André Ourednik m.fl. (GPL 3.0), forenklet og oversat.</p>`);
  $('#hnu').onchange = e => { hi.nutid = e.target.checked; hTilKort(); }; $('#hby').onchange = e => { hi.byer = e.target.checked; hTilKort(); };
  $('#hsoeg').oninput = e => { const q = rens(e.target.value.trim()); $('#hforslag').innerHTML = q ? hi.navne.map((n, i) => [n, i]).filter(([n]) => (Object.keys(n.y).length || n.k) && (rens(n.n).includes(q) || rens(n.en).includes(q))).sort((a, b) => rens(b[0].n).startsWith(q) - rens(a[0].n).startsWith(q) || stoerst(b[0])[1] - stoerst(a[0])[1]).slice(0, 8).map(([n, i]) => AtlasSprog.skabelon`<button class="rk" data-rige="${i}" data-hop="1"><span>${esc(hNavn(i))}</span><small>${aarT(stoerst(n)[0])}</small></button>`).join('') || AtlasSprog.html('<p class="vent">Ingen riger passer.</p>') : ''; };
}
const hAarene = n => [...new Set([...Object.keys(n.y), ...Object.keys(n.k || {})].map(Number))].sort((a, b) => a - b);
const stoerst = n => hAarene(n).map(y => [y, hI(n, y)]).reduce((a, b) => b[1] > a[1] ? b : a, [0, 0]);
async function rige(id, zoom, hop) {
  const n = hi.navne[id], a = hAarene(n), mx = stoerst(n); if (hop && !hI(n, hi.aar[hi.i])) await hAar(hi.aar.indexOf(mx[0]));
  hi.valgt = id; hTilKort(); const y = hi.aar[hi.i], nu = hi.fs.filter(f => f.properties.n === id), over = [...new Set(nu.filter(f => f.properties.s !== id).map(f => f.properties.s))], under = [...new Set(hi.fs.filter(f => f.properties.s === id && f.properties.n !== id).map(f => f.properties.n))];
  const mit = vis('rige', AtlasSprog.skabelon`<h2>${esc(hNavn(id))}</h2><p class="under">${esc([!DANSK ? '' : n.en !== n.n ? n.en : '', nu.length || under.length ? aarT(y) : AtlasSprog.tekst('findes ikke på kortet') + ' ' + aarT(y)].filter(Boolean).join(' · '))}</p>${over.length ? AtlasSprog.skabelon`<p>Hører under ${over.map(i => AtlasSprog.skabelon`<button class="link" data-rige="${i}">${esc(hNavn(i))}</button>`).join(', ')}.</p>` : ''}
      <div class="knapper"><button class="knap h" id="hz"${nu.length || under.length ? '' : ' disabled'}>Zoom til riget</button>${hi.g ? AtlasSprog.html('<button class="knap" id="hh">Stedets historie</button>') : ''}<button class="knap" id="ht">Verden ${aarT(y)}</button></div>
      <h3>Udstrækning gennem tiden</h3><p class="under">${a.length > 1 ? AtlasSprog.saetning`På kortene fra ${aarT(a[0])} til ${aarT(a[a.length - 1])}, størst ${aarT(mx[0]).replace(/\.$/, '')}. ` : ''}Klik på et år for at gå dertil. Arealerne er omtrentlige.</p><div class="liste rang">${a.map(q => AtlasSprog.skabelon`<button class="rk" style="grid-template-columns:92px 1fr${q === y ? ';background:var(--lys)' : ''}" data-haar="${q}"><span>${aarT(q)}</span><span style="text-align:right">${hAreal(hI(n, q))}</span><i class="bar" style="grid-column:1/3;width:${Math.max(1, hI(n, q) / mx[1] * 100)}%"></i></button>`).join('')}</div>
      ${under.length ? AtlasSprog.skabelon`<h3>Besiddelser og områder</h3><p>${under.slice(0, 30).map(i => AtlasSprog.skabelon`<button class="link" data-rige="${i}">${esc(hNavn(i))}</button>`).join(', ')}</p>` : ''}
      <div id="hwiki">${n.w ? AtlasSprog.html('<p class="vent">Henter fra Wikipedia …</p>') : AtlasSprog.skabelon`<div class="knapper"><a class="knap" target="_blank" rel="noopener" href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(n.en)}">Søg på Wikipedia</a></div>`}</div>`);
  $('#ht').onclick = () => { hi.valgt = null; hTilKort(); hPanel(); }; if ($('#hh')) $('#hh').onclick = () => hSted(hi.g); const til = () => { const k = Kort.kasse(nu.length ? nu : hi.fs.filter(f => f.properties.s === id)); if (k) Kort.til(...k); }; $('#hz').onclick = til; if (zoom) til();
  if (n.w && !hTid) fyld('hwiki', mit, api('wiki', { rige: id }), d => wikiHtml(d) || AtlasSprog.skabelon`<div class="knapper"><a class="knap" target="_blank" rel="noopener" href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(n.w)}">Søg på Wikipedia</a></div>`, true); else if (n.w) $('#hwiki').innerHTML = '';
}
// De gamle kort er grove ved kysten. Ligger punktet lige udenfor, bruges det nærmeste rige inden for cirka 80 km.
function hVed(fs, g) {
  const i = q => fs.filter(f => Kort.indeni(f, q)).sort((a, b) => a.r - b.r)[0]; let f = i(g); if (f) return f;
  for (const d of [.2, .4, .7]) for (let n = 0; n < 8; n++) { const v = n * Math.PI / 4; f = i([g[0] + Math.cos(v) * d / Math.max(.2, Math.cos(g[1] * Math.PI / 180)), g[1] + Math.sin(v) * d]); if (f) return f; } return null;
}
async function hSted(g, navn) {
  hStop(); hi.g = g; hi.valgt = null; hTilKort(); Kort.maerk(g); const mit = vis('hsted', AtlasSprog.skabelon`<h2>${navn ? AtlasSprog.saetning`${esc(byN(navn))} gennem tiden` : AtlasSprog.tekst('Stedets historie')}</h2><p class="under">${posT(...g)}</p><div id="hs"><p class="vent">Slår op i ${hi.aar.length} kort …</p></div>`);
  const r = []; let mangler = 0;
  for (const y of hi.aar) { try { const f = hVed(await hHent(y), g); r.push([y, f ? f.properties : null]); } catch { mangler++; } if (mit !== nr || !hi) return; }
  const s = []; for (const [y, p] of r) { const u = s[s.length - 1]; if (u && (u.p && u.p.n) === (p && p.n) && (u.p && u.p.s) === (p && p.s)) u.til = y; else s.push({ fra: y, til: y, p }); }
  $('#hs').innerHTML = AtlasSprog.skabelon`<div class="liste">${s.reverse().map(q => AtlasSprog.skabelon`<button class="rk" data-haar="${q.til}"${q.p ? ` data-vaelg="${q.p.n}"` : ''}><span>${q.p ? AtlasSprog.skabelon`<i class="farve" style="background:${hFarve({ properties: q.p })}"></i>${esc(hNavn(q.p.n))}${q.p.s !== q.p.n ? AtlasSprog.skabelon` <small>(${esc(hNavn(q.p.s))})</small>` : ''}` : AtlasSprog.html('<span style="color:var(--svag)">Intet navngivet rige</span>')}</span><small>${q.fra === q.til ? aarT(q.fra) : aarT(q.fra) + ' – ' + aarT(q.til)}</small></button>`).join('')}</div>${mangler ? AtlasSprog.skabelon`<div class="besked">${mangler} kort kunne ikke hentes.</div>` : ''}<p class="kilde">Årstallene er de kort, hvor stedet hører til riget, og ikke de præcise år for skiftet. Kortene er grove, så ved kyster og grænser bruges det nærmeste rige, og det kan ramme forkert.</p><div class="knapper"><button class="knap" id="ht">Tilbage til verden</button></div>`;
  $('#ht').onclick = () => { Kort.maerk(null); hPanel(); };
}
$('#hspil').onclick = hSpil; $('#hskyd').oninput = e => { hStop(); hAar(+e.target.value, true); }; $('#hfoer').onclick = () => { hStop(); hAar(hi.i - 1, true); }; $('#hnaeste').onclick = () => { hStop(); hAar(hi.i + 1, true); };
ind.addEventListener('click', async e => { const b = e.target.closest('[data-rige],[data-haar],[data-hsted]'); if (!b || !hi) return; hStop();
  if (b.dataset.rige) { hi.g = null; Kort.maerk(null); rige(+b.dataset.rige, true, !!b.dataset.hop); } else if (b.dataset.hsted) { const [x, y, n] = b.dataset.hsted.split(','); Kort.til(+x, +y, 5); hSted([+x, +y], n); }
  else { const v = b.dataset.vaelg; if (v) hi.valgt = +v; await hAar(hi.aar.indexOf(+b.dataset.haar), true); } });
