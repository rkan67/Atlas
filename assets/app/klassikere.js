// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// De gode gamle: klimazoner, plantebælter, havstrømme, opdagelsesrejser, flagtavle, bjerge og floder
'use strict';

// ================================================= klimazoner og plantebælter
const zKat = {}; let zFrem = null, zSkygge = false;
const zHent = v => zKat[v] ??= new Promise((ok, fejl) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete zKat[v]; fejl(Error(AtlasSprog.tekst('Kortet mangler. Pak zip-filen ud igen.'))); }; i.src = `kort/${KLASSISK[v].fil}.png?v=${window.VERSION}`; });
// Fra kortets klassenummer til zonens plads i listen
const zNr = v => { const K = KLASSISK[v]; return K.nr ??= Array.from({ length: 32 }, (_, i) => K.zoner.findIndex(z => z[2].includes(K.kode ? K.kode[i] : i))); };
const zAndel = (v, i) => KLASSISK[v].andel.reduce((a, b, n) => a + (zNr(v)[n] === i ? b : 0), 0);
const zVed = async (v, g) => { const nr = Kort.zoneNr(await zHent(v), g), i = zNr(v)[nr]; return i < 0 ? null : { i, z: KLASSISK[v].zoner[i], kode: KLASSISK[v].kode ? KLASSISK[v].kode[nr] : '' }; };
const aProcent = a => `${tal(a, a < 10 ? 1 : 0)} %`;
async function zKort(v) {
  const K = KLASSISK[v], f = $('#forklaring'); gem('klima', v); $('#kvalg').value = v; let im; try { im = await zHent(v); } catch (e) { stil('fysisk'); return vindue(AtlasSprog.skabelon`<div class="dbund"><h2>Kortet kunne ikke hentes</h2><p>${esc(e.message)}</p></div>`); }
  if (Kort.v.stil !== 'klima' || $('#kvalg').value !== v) return;
  if (!zSkygge) { zSkygge = true; const q = new Image(); q.onload = () => Kort.skygge(q); q.src = 'kort/skygge.jpg?v=' + window.VERSION; }
  if (zFrem && zFrem[0] !== v) zFrem = null; const pal = new Array(128).fill(255);
  zNr(v).forEach((i, n) => { const h = i < 0 ? '#d6d6d2' : K.zoner[i][1]; for (let c = 0; c < 3; c++) { let q = parseInt(h.slice(1 + c * 2, 3 + c * 2), 16); if (zFrem && zFrem[1] !== i) q = q * .16 + 232 * .84; pal[n * 4 + c] = q; } });
  Kort.zone({ id: v, im, pal }); f.hidden = false; zKort.im = im; zKort.v = v; const aaben = $('details', f) ? $('details', f).open : innerWidth > 760 && innerHeight > 620;
  f.innerHTML = AtlasSprog.skabelon`<details${aaben ? ' open' : ''}><summary><b>${K.navn}</b></summary>${K.zoner.map((z, i) => AtlasSprog.skabelon`<button data-zone="${i}" aria-pressed="${!!zFrem && zFrem[1] === i}"><i style="background:${z[1]}"></i>${esc(z[0])}</button>`).join('')}</details>`;
  $$('[data-zone]', f).forEach(b => b.onclick = () => { const i = +b.dataset.zone; if (zFrem && zFrem[1] === i) { zFrem = null; if (visning === 'klima') luk(); return zKort(v); } zPanel(v, i); });
}
async function zPanel(v, i, g, kode) {     // en zone, og måske det punkt, der blev klikket på
  const K = KLASSISK[v], z = K.zoner[i], a = zAndel(v, i); zFrem = g ? null : [v, i]; valgt = null; Kort.vaelg(null); Kort.maerk(g || null); if (Kort.v.stil === 'klima') zKort(v);
  const l = g && L[Kort.landHer(g)], anden = v === 'klima' ? 'plante' : 'klima', A = KLASSISK[anden], nu = g ? await zVed(anden, g).catch(() => null) : null, im = await zHent(v);
  const byer1 = S.filter(q => q[0] === 'b' && q[5] >= 5e5 && zNr(v)[Kort.zoneNr(im, [q[2], q[3]])] === i).sort((p, q) => q[5] - p[5]), farve = c => AtlasSprog.skabelon`<i class="farve" style="background:${c}"></i>`;
  const mit = vis('klima', AtlasSprog.skabelon`<h2>${esc(z[0])}</h2><p class="under">${farve(z[1])}${K.en}${l ? ' · ' + landLink(l.k) : ''}</p><p class="tekst">${esc(z[3])}</p>
      <dl><dt>Andel af landjorden</dt><dd>${aProcent(a)}</dd>${kode ? AtlasSprog.skabelon`<dt>Køppen-kode</dt><dd>${esc(kode)} <small>her på stedet</small></dd>` : K.kode ? AtlasSprog.skabelon`<dt>Køppen-koder</dt><dd>${z[2].join(', ')}</dd>` : ''}${g ? AtlasSprog.skabelon`<dt>Position</dt><dd>${posT(...g)}</dd>` : ''}${nu ? AtlasSprog.skabelon`<dt>${A.en}</dt><dd><button class="link" id="zanden">${esc(nu.z[0])}</button></dd>` : ''}</dl>
      <div class="knapper">${g ? AtlasSprog.html('<button class="knap h" id="zfrem">Vis hele zonen</button><button class="knap" id="zher">Hvad er der her?</button>') : AtlasSprog.skabelon`<button class="knap h" id="zalle">Vis alle zoner</button>`}</div>
      ${g ? AtlasSprog.html('<h3>Klimaet her</h3><div id="zkl"><p class="vent">Henter klimaet …</p></div>') : ''}
      ${byer1.length ? AtlasSprog.skabelon`<h3>Storbyer i ${v === 'klima' ? AtlasSprog.tekst('samme klima') : AtlasSprog.tekst('samme plantebælte')}</h3><div class="liste">${byer1.slice(0, 12).map(q => AtlasSprog.skabelon`<button class="rk" data-sted="${q.i}"><span>${esc(stedN(q))}</span><small>${esc(L[q[4]] ? L[q[4]].n : '')}</small></button>`).join('')}</div>` : AtlasSprog.html('<h3>Storbyer</h3><p class="under">Ingen byer med over 500.000 indbyggere ligger her.</p>')}
      <p class="kilde">${K.kilde}${g ? AtlasSprog.html(' Klimadiagram: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0).') : ''} Grænserne er i virkeligheden glidende.${v === 'plante' ? AtlasSprog.tekst(' Kortet viser den natur, der ville være uden landbrug og byer.') : ''}</p>`);
  if (g) { $('#zfrem').onclick = () => { zPanel(v, i); Kort.til(12, 20, 1); }; $('#zher').onclick = () => her(g); fyld('zkl', mit, api('klima', { lat: g[1], lon: g[0] }), (d, el) => { klimaGraf(el, d); }); } else $('#zalle').onclick = () => { zFrem = null; luk(); zKort(v); };
  if (nu) $('#zanden').onclick = () => { if (Kort.v.stil === 'klima') { $('#kvalg').value = anden; stil('klima'); } zPanel(anden, nu.i, g, nu.kode); };
}
async function zKlik(g) { const v = $('#kvalg').value; g = g.map(q => Math.round(q * 1000) / 1000); try { const q = await zVed(v, g); if (q) zPanel(v, q.i, g, q.kode); } catch {} }
$('#kvalg').onchange = e => { zFrem = null; if (visning === 'klima') luk(); zKort(e.target.value); };

// ================================================= havstrømme
let strPaa = false;
function strSkift(t = !strPaa) { strPaa = t; gem('stroem', t); $('#stroem').setAttribute('aria-pressed', t); Kort.stroem(t ? { l: KLASSISK.STROEM, valgt: null } : null); if (t) strPanel(); else if (visning === 'stroem') luk(); }
function strPanel(i) {
  const l = KLASSISK.STROEM, q = i === undefined ? null : l.find(p => p[0] === l[i][0] && p[3]); Kort.stroem({ l, valgt: q && q[0] }); Kort.vaelg(null); Kort.maerk(null); valgt = null; const uden = (f, n) => l.map((p, k) => [p, k]).filter(([p]) => p[1] === f && p[3]).map(([p, k]) => AtlasSprog.skabelon`<button class="rk" data-str="${k}"><span>${esc(p[0])}</span><small></small></button>`).join('');
  vis('stroem', q ? AtlasSprog.skabelon`<h2>${esc(q[0])}</h2><p class="under"><i class="farve" style="background:${q[1] === 'v' ? '#d2342a' : '#1f63b8'}"></i>${q[1] === 'v' ? AtlasSprog.tekst('Varm havstrøm') : AtlasSprog.tekst('Kold havstrøm')}</p><p class="tekst">${esc(q[3])}</p><div class="knapper"><button class="knap h" id="strvis">Vis på kortet</button><button class="knap" id="stralle">Alle havstrømme</button></div>`
    : AtlasSprog.skabelon`<h2>Havstrømme</h2><p class="tekst">Havet er i bevægelse. Vinden og forskelle i varme og saltindhold driver vandet rundt om jorden i store ringe: med uret på den nordlige halvkugle og mod uret på den sydlige.</p><p><i class="farve" style="background:#d2342a"></i>Varme strømme fører varme væk fra ækvator.<br><i class="farve" style="background:#1f63b8"></i>Kolde strømme gør kysterne køligere og ofte tørre.</p><p class="under">Klik på en strøm for at læse om den. Tykke pile er store strømme.</p><h3>Varme strømme</h3><div class="liste">${uden('v')}</div><h3>Kolde strømme</h3><div class="liste">${uden('k')}</div><p class="kilde">Strømmene er tegnet til dette atlas som i et skoleatlas. De viser hovedretningen, ikke det præcise forløb, som ændrer sig med årstid og vind.</p>`);
  if (q) { $('#stralle').onclick = () => strPanel(); $('#strvis').onclick = () => { const p = q[4], m = p[Math.floor(p.length / 2)], r = Math.max(...p.map(a => Kort.km(a, m))); Kort.til(m[0], m[1], Math.max(1, Math.min(9, 5200 / Math.max(400, r)))); }; }
}

$('#stroem').onclick = () => strSkift(); ind.addEventListener('click', e => { const b = e.target.closest('[data-str]'); if (b) { strPanel(+b.dataset.str); $('#strvis').click(); } });

// ================================================= opdagelsesrejser
let opdUr = 0, opdValgt = null, opdGlobus = false, opdSpil = null;
const opdPause = () => { cancelAnimationFrame(opdUr); opdUr = 0; opdSpil = null; const b = $('#oafs'); if (b) b.textContent = AtlasSprog.tekst('Følg rejsen'); };
function opdStop() { opdPause(); opdValgt = null; Kort.rejser(null); if (opdGlobus) { opdGlobus = false; globus(false); } }
const kmCa = d => { const t = d > 10000 ? 1000 : d > 1000 ? 100 : 10; return tal(Math.round(d / t) * t) + ' km'; };
function opdTil(r) {                       // zoom, så hele ruten er med
  if (r.midt) return Kort.til(...r.midt); let a = [], f = null; for (const q of Kort.rute(r).u) { let x = q.g[0]; if (f !== null) { while (x - f > 180) x -= 360; while (x - f < -180) x += 360; } f = x; a.push([x, q.g[1]]); }
  const xs = a.map(q => q[0]), ys = a.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), sp = Math.max((x1 - x0) * Math.cos((y0 + y1) / 2 * Math.PI / 180), (y1 - y0) * 1.7);
  if (Kort.v.globus) return Kort.til((((x0 + x1) / 2 + 540) % 360 + 360) % 360 - 180, Math.max(-80, (y0 + y1) / 2), Math.max(.95, Math.min(5, 85 / Math.max(10, sp)))); if (x1 - x0 > 200) return Kort.til(12, 0, 1); Kort.til((x0 + x1) / 2, (y0 + y1) / 2, Math.max(1, Math.min(7, 200 / Math.max(10, sp))));
}
function opdagelser(i) {
  opdPause(); if (hi) stil('fysisk'); valgt = null; by = null; if (visning && visning !== 'rejser') luk(); Kort.vaelg(null); Kort.maerk(null); const skift = r => { const g = !!(r && r.globus); if (g && !Kort.v.globus) { opdGlobus = true; globus(true); } else if (!g && opdGlobus) { opdGlobus = false; globus(false); } };
  if (i === undefined || i === null) {
    opdValgt = null; skift(null); Kort.rejser({ l: REJSER, valgt: null, t: null, stop: null }); Kort.til(12, 10, 1);
    return vis('rejser', AtlasSprog.skabelon`<h2>De store opdagelsesrejser</h2><p class="tekst">Klik på en rute på kortet eller i listen for at følge rejsen. Hele linjer er til søs, og stiplede er over land.</p><div class="liste">${REJSER.map((r, k) => AtlasSprog.skabelon`<button class="rk" data-rejse="${k}"><span><i class="farve" style="background:${r.f}"></i>${esc(r.n)}</span><small>${esc(r.aar)}</small></button>`).join('')}</div><p class="under">Det meste af det, de rejsende »opdagede«, var kendt og beboet i forvejen. Rejserne er med, fordi de bandt verdensdelene sammen.</p><p class="kilde">Ruterne er tegnet til dette atlas og viser hovedtrækkene. Stoppene er de vigtigste, ikke alle.</p>`);
  }
  const r = REJSER[i], R = Kort.rute(r); opdValgt = i; skift(r); const tilstand = (t, stop) => Kort.rejser({ l: REJSER, valgt: i, t, stop }); tilstand(null, null); opdTil(r);
  vis('rejser', AtlasSprog.skabelon`<h2>${esc(r.n)}</h2><p class="under"><i class="farve" style="background:${r.f}"></i>${esc(r.aar)}</p><p class="tekst">${esc(r.t)}</p><dl><dt>Ruten på kortet</dt><dd>cirka ${kmCa(R.km)}</dd><dt>Stop</dt><dd>${R.stop.length}</dd></dl>
      <div class="knapper"><button class="knap h" id="oafs">Følg rejsen</button><button class="knap" id="ohele">Vis hele ruten</button><button class="knap" id="oalle">Alle rejser</button></div>
      <h3>Undervejs</h3><ol class="stop">${R.stop.map(q => AtlasSprog.skabelon`<li><button data-stop="${q.n}"><i style="background:${r.f}">${q.n}</i><span><b>${esc(q.g[2])}</b>${q.g[3] ? AtlasSprog.skabelon`<small>${esc(q.g[3])}</small>` : ''}${q.g[4] ? AtlasSprog.skabelon`<em>${esc(q.g[4])}</em>` : ''}</span></button></li>`).join('')}</ol>
      <div class="knapper"><button class="knap" id="ofor">Forrige rejse</button><button class="knap" id="onae">Næste rejse</button></div><p class="kilde">Ruten er tegnet til dette atlas og viser hovedtrækkene. Datoer før 1800-tallet kan afvige nogle dage, fordi man brugte forskellige kalendere.</p>`);
  const maerk = (n, rul = true) => { $$('[data-stop]', ind).forEach(b => { const s = +b.dataset.stop === n; b.setAttribute('aria-current', s); if (s && rul) { const a = b.getBoundingClientRect(), c = ind.getBoundingClientRect(); if (a.top < c.top || a.bottom > c.bottom) ind.scrollTop += a.top - c.top - c.height / 3; } }); };
  $$('[data-stop]', ind).forEach(b => b.onclick = () => { opdPause(); const q = R.stop[+b.dataset.stop - 1]; tilstand(null, q.n); maerk(q.n, false); Kort.til(q.g[0], q.g[1], Math.max(Kort.v.k, 3.5)); });
  $('#oalle').onclick = () => opdagelser(); $('#ohele').onclick = () => { opdPause(); tilstand(null, null); maerk(0); opdTil(r); }; $('#ofor').onclick = () => opdagelser((i + REJSER.length - 1) % REJSER.length); $('#onae').onclick = () => opdagelser((i + 1) % REJSER.length);
  $('#oafs').onclick = () => {
    if (opdSpil) { const s = opdSpil.stop; opdPause(); tilstand(null, s); return; } $('#oafs').textContent = AtlasSprog.tekst('Stop'); opdTil(r); let s = 0, fra = performance.now(); opdSpil = { stop: 1 }; tilstand(0, 1); maerk(1);
    const VENT = 900, trin = nu => { if (visning !== 'rejser' || opdValgt !== i || !opdSpil) return; const a = R.stop[s], b = R.stop[s + 1]; if (!b) { opdPause(); tilstand(null, a.n); return; }
      const t = (nu - fra - VENT) / 1500; if (t >= 1) { s++; fra = nu; opdSpil.stop = b.n; tilstand(b.i, b.n); maerk(b.n); if (r.midt) Kort.til(b.g[0], Math.max(-75, b.g[1]), Kort.v.k); } else if (t > 0) tilstand(a.i + (b.i - a.i) * t, a.n); opdUr = requestAnimationFrame(trin); };
    opdUr = requestAnimationFrame(trin);
  };
}
ind.addEventListener('click', e => { const b = e.target.closest('[data-rejse]'); if (b) opdagelser(+b.dataset.rejse); });
function klikRejse(q) { if (q.stop) { const b = $(`[data-stop="${q.stop}"]`, ind); if (b) { b.click(); b.scrollIntoView({ block: 'center' }); } } else if (opdValgt === null) opdagelser(q.nr); }

// ================================================= klassikerne samlet
function klassikere() {
  const l = [['flag', AtlasSprog.tekst('Flagtavlen'), AtlasSprog.tekst('Alle verdens flag på ét opslag'), 'F'], ['opd', AtlasSprog.tekst('De store opdagelsesrejser'), AtlasSprog.tekst('Følg Columbus, Magellan, Bering og de andre'), 'U'], ['erhv', AtlasSprog.tekst('Erhvervskort'), AtlasSprog.tekst('Hvede, kaffe, kul, jern og industri med symboler'), '9'], ['kul', AtlasSprog.tekst('Kulturgeografi'), AtlasSprog.tekst('Befolkning, storbyer, migration og uddannelse'), ''], ['dyr', AtlasSprog.tekst('Dyrenes udbredelse'), AtlasSprog.tekst('Hvor løver, ulve, hvaler og kænguruer lever'), ''], ['park', AtlasSprog.tekst('Nationalparker'), AtlasSprog.tekst('Verdens fredede natur, fra Thy til Serengeti'), ''], ['krig', AtlasSprog.tekst('Felttog og fronter'), AtlasSprog.tekst('Fra Napoleon i Rusland til Elben 1945'), 'A'], ['bf', AtlasSprog.tekst('Bjerge og floder'), AtlasSprog.tekst('Side om side efter højde og længde'), 'B'], ['lf', AtlasSprog.tekst('Landskabets former'), AtlasSprog.tekst('Fjord, delta og atol på én tegning'), ''], ['jo', AtlasSprog.tekst('Jordens opbygning'), AtlasSprog.tekst('Fra skorpen til kernen, og hvor pladerne mødes'), 'I'], ['kl', AtlasSprog.tekst('Klimazoner og plantebælter'), AtlasSprog.tekst('De farvede kort fra skoleatlasset'), 'C'], ['st', AtlasSprog.tekst('Havstrømme'), AtlasSprog.tekst('Varme strømme i rødt, kolde i blåt'), 'O'], ['al', AtlasSprog.tekst('Forsvarsalliancer'), AtlasSprog.tekst('NATO og andre aftaler'), ''], ['hi', AtlasSprog.tekst('Historisk atlas'), AtlasSprog.tekst('Verdens grænser gennem tiden'), 'H']];
  vis('klassikere', AtlasSprog.skabelon`<h2>Klassikere</h2><p class="tekst">Opslagene fra de gode gamle atlas.</p><div class="klas">${l.map(q => AtlasSprog.skabelon`<button data-kla="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span>${q[3] ? AtlasSprog.skabelon`<kbd>${q[3]}</kbd>` : ''}</button>`).join('')}</div>`);
  const f = { flag: flagtavle, opd: () => opdagelser(), erhv: () => erhverv(), park: () => nationalparker(), kul: () => kultur(), dyr: () => dyreliv(), krig: () => krige(), bf: tavle, lf: () => landskabet(), jo: () => jorden(), kl: () => { luk(); if (Kort.v.stil !== 'klima') stil('klima'); }, st: () => strPaa ? strPanel() : strSkift(true), al: () => { $('#tema').value = ALLI; stil('tema', ALLI); aPanel(); }, hi: () => { luk(); if (!hi) stil('historisk'); } }; $$('[data-kla]', ind).forEach(b => b.onclick = f[b.dataset.kla]);
}

// ================================================= flagtavlen
const flg = { del: '', q: '', omr: false, skjul: false };
function flagtavle() {
  const C = new Intl.Collator(AtlasSprog.locale).compare, alle = Object.values(L).filter(l => l.k !== 'ATA').sort((a, b) => C(a.n, b.n)), selv = alle.filter(l => l.selv).length, D1 = ['Europa', 'Asien', 'Afrika', 'Nordamerika', 'Sydamerika', 'Oceanien'];
  vindue(AtlasSprog.skabelon`<div class="tavle"><h2>Verdens flag</h2><div class="tvtop"><input type="search" id="fq" placeholder="Søg land" aria-label="Søg land" value="${esc(flg.q)}"><div class="tvf">${['', ...D1].map(d => AtlasSprog.skabelon`<button data-fd="${d}" aria-pressed="${flg.del === d}">${esc(AtlasSprog.tekst(d || 'Alle'))}</button>`).join('')}</div><div class="fvalg"><label><input type="checkbox" id="fo"${flg.omr ? ' checked' : ''}>Vis også områder og omstridte lande</label><label><input type="checkbox" id="fs"${flg.skjul ? ' checked' : ''}>Skjul navnene, og gæt selv</label></div></div><div id="fl"></div><p class="kilde">Klik på et flag for at slå landet op. Flagene er tegnet med samme højde og bredde (4:3). I virkeligheden har flagene forskellige formater; Schweiz’ er kvadratisk, og Nepals er ikke engang firkantet.</p></div>`, 'tavle');
  const byg = () => {
    const q = rens(flg.q.trim()), l = alle.filter(a => (flg.omr || a.selv) && (!flg.del || a.kd === flg.del) && (!q || rens(a.n).includes(q) || rens(a.en || '').includes(q)));
    const felt = a => AtlasSprog.skabelon`<button data-fl="${a.k}"${flg.skjul ? AtlasSprog.html('<i class="gem" aria-label="Skjult navn">').slice(2, -1) : ''}><img src="flag/${a.i2}.svg" alt="" loading="lazy" width="104" height="78"><span>${esc(a.n)}</span></button>`;
    $('#fl').innerHTML = !l.length ? AtlasSprog.html('<p class="vent">Ingen lande passer.</p>') : (flg.del || q ? [flg.del] : D1).map(d => { const m = d ? l.filter(a => a.kd === d) : l; return m.length ? AtlasSprog.skabelon`<h3>${esc(AtlasSprog.tekst(d || 'Fundet'))} <small>${m.length}</small></h3><div class="flagnet">${m.map(felt).join('')}</div>` : ''; }).join('');
  }; byg();
  $('#fq').oninput = e => { flg.q = e.target.value; byg(); }; $('#fo').onchange = e => { flg.omr = e.target.checked; byg(); }; $('#fs').onchange = e => { flg.skjul = e.target.checked; byg(); };
  $$('[data-fd]', vin).forEach(b => b.onclick = () => { flg.del = b.dataset.fd; $$('[data-fd]', vin).forEach(c => c.setAttribute('aria-pressed', c === b)); byg(); });
  $('#fl').onclick = e => { const b = e.target.closest('[data-fl]'); if (!b) return; if (b.classList.contains('gem')) { b.classList.remove('gem'); b.removeAttribute('aria-label'); return; } vin.close(); if (hi) stil('fysisk'); land(b.dataset.fl); };
}

// ================================================= tavlen: bjerge og floder side om side
let tvOrden = 'stor';
function tavle() {
  const K = KLASSISK, sorter = a => [...a].sort((p, q) => (tvOrden === 'del' ? Object.keys(K.VD).indexOf(p[3]) - Object.keys(K.VD).indexOf(q[3]) : 0) || q[2] - p[2]), B = sorter(K.BJERGE), F = sorter(K.FLODER);
  const V = 58, W = 1480, H1 = 660, bund = H1 - 26, top = 168, Y = m => bund - m / 9000 * (bund - top), nt = m => tal(m);
  const lys = (h, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - Math.abs(t)) + (t > 0 ? 255 : 0) * Math.abs(t)).toString(16).padStart(2, '0')).join('');
  let g = AtlasSprog.skabelon`<defs><linearGradient id="tvh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe2f0"/><stop offset="1" stop-color="#f8f5ea"/></linearGradient></defs><rect x="${V}" y="8" width="${W - V}" height="${bund - 8}" fill="url(#tvh)"/>`;
  for (let m = 0; m <= 9000; m += 1000) g += AtlasSprog.skabelon`<line x1="${V}" x2="${W}" y1="${Y(m)}" y2="${Y(m)}" stroke="#fff" stroke-opacity=".8"/><text x="${V - 7}" y="${Y(m) + 4}" text-anchor="end" class="akse">${nt(m)}</text>`;
  const db = (W - V - 100) / (B.length - 1), X = i => V + 76 + i * db, taer = (i, k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1;
  const bj = B.map((q, i) => {           // hvert bjerg får sin egen lidt ujævne kam
    const x0 = X(i), y = Y(q[2]), h = bund - y, b = Math.max(8, h * .155), side = s => { const p = []; for (let k = 1; k <= 5; k++) { const t = k / 5, u = k < 5 ? (taer(i, k * s) - .5) * b * .16 : 0; p.push([x0 + s * (b * Math.pow(t, 1.12) + u), y + h * t]); } return p; };
    const v = side(-1), r = side(1), f = K.VD[q[3]][1], sne = q[2] > 2600 ? Math.min(h * .3, (q[2] - 2200) / 9000 * (bund - top) * .5) : 0, P = p => p.map(a => a[0].toFixed(1) + ',' + a[1].toFixed(1)).join('L'), ryg = `${x0},${y}L${x0 + b * .1},${y + h * .22}L${x0 - b * .08},${y + h * .5}L${x0 + b * .14},${bund}`;
    const t = sne / h, br = b * Math.pow(t, 1.12), navn = AtlasSprog.tekst(q[1] || q[0]);
    return [q, i, AtlasSprog.skabelon`<g class="tv" data-tv="b${i}" tabindex="0" role="button" aria-label="${esc(navn)}, ${nt(q[2])} meter"><title>${esc(navn)}, ${nt(q[2])} m, ${K.VD[q[3]][0]}</title><path d="M${x0},${y}L${P(v)}L${P(r.reverse())}Z" fill="${f}" stroke="${lys(f, -.45)}" stroke-width=".8" stroke-linejoin="round"/><path d="M${ryg}L${P(r)}Z" fill="${lys(f, -.4)}" fill-opacity=".45"/>${sne ? AtlasSprog.skabelon`<path d="M${x0},${y}L${x0 - br},${y + sne}L${x0 - br * .45},${y + sne * .78}L${x0 - br * .1},${y + sne * 1.08}L${x0 + br * .4},${y + sne * .8}L${x0 + br},${y + sne}Z" fill="#fff" fill-opacity=".93"/>` : ''}</g>`, AtlasSprog.skabelon`<text class="tvn" data-tv="b${i}" transform="translate(${x0 + 4},${y - 7})rotate(-90)">${esc(navn)} <tspan>${nt(q[2])}</tspan></text>`];
  });
  g += [...bj].sort((a, b) => b[0][2] - a[0][2]).map(a => a[2]).join('') + bj.map(a => a[3]).join('') + AtlasSprog.skabelon`<line x1="${V}" x2="${W}" y1="${bund}" y2="${bund}" stroke="#4a5a68" stroke-width="1.5"/><text x="${V}" y="${H1 - 8}" class="akse">Havets overflade. Højder i meter.</text>`;
  const H2 = 690, t2 = 26, b2 = H2 - 178, Z = k => t2 + k / 7000 * (b2 - t2); let f = AtlasSprog.skabelon`<rect x="${V}" y="${t2}" width="${W - V}" height="${H2 - t2}" fill="#f8f5ea"/>`;
  for (let k = 0; k <= 7000; k += 1000) f += AtlasSprog.skabelon`<line x1="${V}" x2="${W}" y1="${Z(k)}" y2="${Z(k)}" stroke="#d9d3bf"/><text x="${V - 7}" y="${Z(k) + 4}" text-anchor="end" class="akse">${nt(k)}</text>`;
  const df = (W - V - 50) / (F.length - 1);
  f += F.map((q, i) => {                 // floden slynger sig, men længden aflæses lige ned
    const x0 = V + 24 + i * df, y1 = Z(q[2]), n = Math.max(1, Math.round((y1 - t2) / 26)), d = (y1 - t2) / n, c = K.VD[q[3]][1], navn = AtlasSprog.tekst(q[1] || q[0]); let p = `M${x0},${t2}`; for (let k = 0; k < n; k++) { const s = (k % 2 ? -1 : 1) * (4 + taer(i, k) * 7); p += `C${x0 + s},${t2 + d * (k + .3)} ${x0 + s},${t2 + d * (k + .7)} ${x0},${t2 + d * (k + 1)}`; }
    return AtlasSprog.skabelon`<g class="tv" data-tv="f${i}" tabindex="0" role="button" aria-label="${esc(navn)}, ${nt(q[2])} kilometer"><title>${esc(navn)}, ${nt(q[2])} km, ${K.VD[q[3]][0]}</title><rect x="${x0 - df / 2}" y="${t2}" width="${df}" height="${H2 - t2}" fill="transparent"/><path d="${p}" fill="none" stroke="#fff" stroke-width="6"/><path d="${p}" fill="none" stroke="#3b82b5" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x0}" cy="${t2}" r="4.5" fill="${c}" stroke="#fff"/><text class="tvn" transform="translate(${x0 + 4},${y1 + 9})rotate(-90)" text-anchor="end">${esc(navn)} <tspan>${nt(q[2])}</tspan></text></g>`;
  }).join('') + AtlasSprog.skabelon`<line x1="${V}" x2="${W}" y1="${t2}" y2="${t2}" stroke="#4a5a68" stroke-width="1.5"/><text x="${V}" y="${t2 - 9}" class="akse">Kilden. Længder i kilometer, målt fra den fjerneste kilde til udløbet.</text>`;
  vindue(AtlasSprog.skabelon`<div class="tavle"><h2>Bjerge og floder side om side</h2><div class="tvtop"><div class="tvf">${Object.entries(K.VD).map(([k, q]) => AtlasSprog.skabelon`<button data-vd="${k}" aria-pressed="false"><i style="background:${q[1]}"></i>${q[0]}</button>`).join('')}</div><label>Rækkefølge <select id="tvo"><option value="stor">Størst først</option><option value="del"${tvOrden === 'del' ? ' selected' : ''}>Efter verdensdel</option></select></label></div>
      <h3>Verdens bjerge</h3><div class="tvs"><svg viewBox="0 0 ${W} ${H1}" role="group" aria-label="Bjerge efter højde">${g}</svg></div><h3>Verdens floder</h3><div class="tvs"><svg viewBox="0 0 ${W} ${H2}" role="group" aria-label="Floder efter længde">${f}</svg></div>
      <p class="kilde">Et udvalg af kendte bjerge og floder, ikke en fuld rangliste. Klik på et bjerg eller en flod for at rejse derhen. Flodlængder er usikre og svinger fra kilde til kilde, fordi man ikke er enige om, hvor en flod begynder. Længderne er for hele flodsystemet efter Wikipedias liste, de mindste floder efter almindelige opslag.</p></div>`, 'tavle');
  $('#tvo').onchange = e => { tvOrden = e.target.value; tavle(); }; let vd = '';
  $$('[data-vd]', vin).forEach(b => b.onclick = () => { vd = vd === b.dataset.vd ? '' : b.dataset.vd; $$('[data-vd]', vin).forEach(q => q.setAttribute('aria-pressed', q.dataset.vd === vd)); $$('[data-tv]', vin).forEach(e => { const q = (e.dataset.tv[0] === 'b' ? B : F)[+e.dataset.tv.slice(1)]; e.classList.toggle('svag', !!vd && q[3] !== vd); }); });
  const til = n => { const q = (n[0] === 'b' ? B : F)[+n.slice(1)]; vin.close(); if (hi) stil('fysisk'); if (!q[0]) return her([q[4], q[5]], 60, q[1]); const s = S.filter(a => a[0] === (n[0] === 'b' ? 't' : 'f') && a[1] === q[0]).sort((a, b) => q[4] ? Math.abs(a[2] - q[4]) - Math.abs(b[2] - q[4]) : b[5] - a[5])[0]; if (s) sted(s.i); };
  const sv = $('.tavle', vin); sv.onclick = e => { const b = e.target.closest('[data-tv]'); if (b) til(b.dataset.tv); }; sv.onkeydown = e => { const b = e.target.closest('[data-tv]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); til(b.dataset.tv); } };
}
