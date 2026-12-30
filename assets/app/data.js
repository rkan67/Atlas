// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Data og opdatering, hjælp, start uden server
'use strict';

// ================================================= data og opdatering
let koerer = false;
const statusTekst = t => $('#status').textContent = t;
function rolig() { if (D.uden) return statusTekst(D.uden > 1 ? AtlasSprog.saetning`Serveren svarer ikke. Viser tal gemt ${dato(D.uden)}` : AtlasSprog.tekst('Serveren svarer ikke. Viser grundtal')); const m = D.kilder.filter(k => k.hentet).map(k => k.hentet), f = D.kilder.filter(k => k.fejl).length; statusTekst(m.length ? AtlasSprog.saetning`Data hentet ${dato(Math.max(...m))}${f ? AtlasSprog.saetning` · ${f} kilder svarede ikke` : ''}` : AtlasSprog.tekst('Data fra nettet er ikke hentet endnu')); }
async function opdater(tving) {
  if (koerer || D.uden) return; koerer = true; let ko = 0, ny = 0;
  const a = D.kilder.filter(k => tving || k.hent);
  for (let i = 0; i < a.length; i++) {
    statusTekst(AtlasSprog.saetning`Henter ${i + 1} af ${a.length}: ${a[i].navn} …`);
    try { const r = await api('opdater', { k: a[i].id, ...(tving ? { tving: 1 } : {}) }, true); Object.assign(D.kilder.find(k => k.id === r.id), AtlasSprog.kilde({ ...r })); if (r.fejl) ko = r.fejl.startsWith('Ingen forbindelse') ? ko + 1 : 0; else { ny++; ko = 0; } } catch (e) { D.kilder.find(k => k.id === a[i].id).fejl = e.message; ko++; }
    if (visning === 'data') data(); if (ko >= 3) break;
  }
  if (ny) { try { const d = await api('start'); D = AtlasSprog.stat(d); arv = await api('arv'); Kort.arv(arv); bygRegister(); parkHent(); stil(Kort.v.stil); if (visning === 'land' && valgt && ind.scrollTop < 60) land(valgt, false); if (Kort.lag.arv) Kort.bestil(); } catch {} }
  koerer = false; rolig(); if (visning === 'data') data();
}
function data() {
  const st = ind.scrollTop, samme = visning === 'data';
  vis('data', AtlasSprog.skabelon`<h2>Data</h2>${D.uden ? AtlasSprog.html('<div class="besked"><b>Serveren svarer ikke.</b> Kort, søgning, historie og klassikere virker. Vejr og opslag fra Wikipedia kan kun vises, hvis de er gemt fra før. Atlasset prøver selv igen hvert halve minut.<div class="knapper"><button class="knap" id="opi">Prøv igen</button><a class="knap" href="tjek.php">Åbn tjek.php</a></div></div>') : ''}<p class="under">Atlasset henter selv nye tal, når de gemte bliver for gamle. Alle kilder er gratis.</p>${D.ejer ? AtlasSprog.skabelon`<div class="knapper"><button class="knap h" id="op"${koerer ? ' disabled' : ''}>${koerer ? AtlasSprog.tekst('Henter …') : AtlasSprog.tekst('Opdatér alt nu')}</button><a class="knap" href="kvalitet.php">Kvalitetskontrol</a><a class="knap" href="indberetninger.php">${AtlasSprog.tekst('Indberetninger')}${D.nye ? ` (${tal(D.nye)})` : ''}</a></div>` : ''}${D.kilder.some(k => k.fejl) ? AtlasSprog.html('<div class="besked">Nogle kilder svarede ikke. De gamle tal bruges imens, og atlasset prøver selv igen senere.</div>') : ''}
      <table class="tal"><tr><th>Data</th><th class="r">Hentet</th></tr>${D.kilder.map(k => AtlasSprog.skabelon`<tr><td>${esc(k.navn)}<small>${esc(AtlasSprog.tekst(k.fra))}${k.antal ? ', ' + AtlasSprog.saetning`${tal(k.antal)} poster` : ''}</small>${k.fejl ? AtlasSprog.skabelon`<small style="color:#a0280f">${esc(AtlasSprog.fejl(k.fejl))}</small>` : ''}</td><td class="r">${k.hentet ? dato(k.hentet) : AtlasSprog.tekst('Ikke endnu')}</td></tr>`).join('')}</table>
      <h3>Uden forbindelse</h3><div id="off">${offHtml()}</div>
      <h3>Om Atlas</h3><p>Version ${esc(D.version)}<br>Copyright © Rasmus Andersen</p><p>Atlas er fri software under licensen <a href="LICENSE" target="_blank">GNU AGPL 3.0</a>. Du må bruge, ændre og dele det på licensens vilkår. Der følger ingen garanti med.</p><p class="under">Kort og data har deres egne licenser, se <a href="LAES-MIG.txt" target="_blank">LAES-MIG.txt</a>.</p>${/^https?:\/\//.test(D.kildekode || '') ? AtlasSprog.skabelon`<div class="knapper"><a class="knap" href="${esc(D.kildekode)}" target="_blank" rel="noopener">Hent kildekoden</a></div>` : ''}
      <h3>Privatliv</h3><p>Atlasset har ingen reklamer, ingen konto og ingen statistik over, hvad du ser på.</p><div class="knapper"><button class="knap" id="opriv">Læs mere om privatliv</button></div>`);
  $('#opriv').onclick = () => hjaelp(HJAELP.findIndex(h => h[0] === AtlasSprog.tekst('Privatliv')));
  if (samme) ind.scrollTop = st; if ($('#opi')) $('#opi').onclick = async e => { e.target.disabled = true; try { await startProev(); } catch { if (e.target.isConnected) { e.target.disabled = false; e.target.textContent = AtlasSprog.tekst('Svarer stadig ikke'); } } }; if ($('#op')) $('#op').onclick = () => { opdater(true); data(); };
}

// ================================================= hjælp
function hjaelp(emne = 0) {
  vindue(AtlasSprog.skabelon`<div class="hj"><div><input type="search" placeholder="Søg i hjælpen" aria-label="Søg i hjælpen"><div id="hl"></div></div><article id="ha"></article></div>`, true);
  const li = q => { const a = HJAELP.map((h, i) => [h, i]).filter(([h]) => !q || (h[0] + ' ' + h[1]).toLowerCase().includes(q.toLowerCase())); $('#hl').innerHTML = a.map(([h, i]) => AtlasSprog.skabelon`<button class="em" data-e="${i}">${esc(h[0])}</button>`).join('') || AtlasSprog.html('<p class="vent">Ingen emner passer.</p>'); if (a.length) aab(q ? a[0][1] : emne); };
  const aab = i => { emne = i; $$('.em', vin).forEach(b => +b.dataset.e === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); $('#ha').innerHTML = AtlasSprog.skabelon`<h2>${esc(HJAELP[i][0])}</h2>` + hjTekst(HJAELP[i][1]) + (D && D.ansvarlig && HJAELP[i][0] === AtlasSprog.tekst('Privatliv') ? AtlasSprog.skabelon`<h3>Hvem er ansvarlig for siden?</h3><p>${esc(D.ansvarlig)}</p>` : ''); $('#ha').scrollTop = 0; };
  $('.hj input').oninput = e => li(e.target.value.trim()); $('#hl').onclick = e => { const b = e.target.closest('.em'); if (b) aab(+b.dataset.e); }; li('');
}
function hjTekst(t) { let ud = '', l = ''; const slut = () => { if (l) { ud += l === 'u' ? AtlasSprog.html('</ul>') : AtlasSprog.html('</table>'); l = ''; } };
  for (const a of t.trim().split('\n').map(q => q.trim())) { if (!a) { slut(); continue; } if (a.startsWith('## ')) { slut(); ud += AtlasSprog.skabelon`<h3>${esc(a.slice(3))}</h3>`; } else if (a.startsWith('- ')) { if (l !== 'u') { slut(); ud += AtlasSprog.html('<ul>'); l = 'u'; } ud += AtlasSprog.skabelon`<li>${esc(a.slice(2))}</li>`; } else if (a.startsWith('* ')) { if (l !== 't') { slut(); ud += AtlasSprog.html('<table>'); l = 't'; } const [k, f] = a.slice(2).split('|'); ud += AtlasSprog.skabelon`<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(f)}</td></tr>`; } else { slut(); ud += AtlasSprog.skabelon`<p>${esc(a)}</p>`; } } slut(); return ud; }

// ================================================= start uden server
// Seneste svar gemmes i browseren. Mangler det, bruges grundtallene fra kortmaterialet.
const startGem = d => { try { localStorage.atlasStart = JSON.stringify({ v: window.VERSION, t: Math.round(Date.now() / 1000), d: { ...d, ejer: false } }); } catch {} };
function startUden() {
  let g = null; try { g = JSON.parse(localStorage.atlasStart || 'null'); } catch {}
  const ok = g && g.v === window.VERSION && g.d && g.d.def && g.d.tal; return { ...(ok ? g.d : Regn.grunddata(L)), version: window.VERSION, uden: ok ? g.t : 1 };
}
async function startNaa(d) {               // serveren svarer igen
  if (!D.uden) return; startGem(d); D = AtlasSprog.stat(d); arv = await api('arv').catch(() => []); Kort.arv(arv); bygRegister(); parkHent(); const t = $('#tema').value; temaListe(t); if (Kort.v.stil === 'tema') stil('tema'); rolig();
  if (visning === 'data') data(); else if (visning === 'land' && valgt && ind.scrollTop < 60) land(valgt, false); opdater(false);
}
const startProev = () => api('start').then(startNaa);
function startIgen() { const u = setInterval(() => { if (!D.uden) return clearInterval(u); if (!document.hidden) startProev().catch(() => {}); }, 30000); addEventListener('online', () => { if (D.uden) startProev().catch(() => {}); }); }
