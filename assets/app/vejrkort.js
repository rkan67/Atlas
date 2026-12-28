// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Vejrkort
'use strict';

// ================================================= vejrkort
let wk = null, wNr = 0, wTid = 0; const wLager = new Map();
const WF = {
  temp: { n: AtlasSprog.tekst('Temperatur'), e: '°C', a: .8, s: [[-46, '#5b2a86'], [-30, '#3b4cc0'], [-15, '#4f9be0'], [-5, '#9fd8ef'], [0, '#e6f5f0'], [6, '#c7e8a5'], [13, '#f3ee8c'], [20, '#f8c04e'], [28, '#ee7b32'], [36, '#c8281f'], [46, '#6e0d1a']], m: [-50, -30, -15, 0, 13, 28, 46] },
  regn: { n: AtlasSprog.tekst('Regn og sne'), e: AtlasSprog.tekst('mm i timen'), a: .88, s: [[0, '#cfeafa'], [.4, '#8cc6ee'], [1.5, '#3f8ddb'], [4, '#2b4fbb'], [8, '#7a2aa8'], [16, '#d4237a']], sne: [[0, '#f4effb'], [.4, '#d9cdf0'], [1.5, '#b39adf'], [4, '#8b6cc4'], [16, '#5d3f99']], m: [.1, .4, 1.5, 4, 8, 16] },
  vind: { n: AtlasSprog.tekst('Vindstyrke'), e: 'm/s', a: .8, s: [[0, '#e8f3ee'], [5, '#a9dcc0'], [10, '#f4e285'], [15, '#f4a259'], [21, '#d9483b'], [30, '#7a1f5c'], [45, '#2d0f3a']], m: [0, 5, 10, 15, 21, 30, 45] },
  tryk: { n: AtlasSprog.tekst('Lufttryk'), e: 'hPa', a: .8, s: [[960, '#4f2f8f'], [985, '#8d7cc4'], [1003, '#dcd6ec'], [1013, '#f7f7f3'], [1025, '#fbd9a5'], [1040, '#e08214'], [1060, '#8c4a00']], m: [960, 985, 1013, 1025, 1040, 1060] },
};
const hexT = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function tabel(s) { const t = s.map(([v, h]) => [v, hexT(h)]), a = t[0][0], b = t[t.length - 1][0], N = 512, u = new Uint8Array((N + 1) * 3); let j = 0; for (let i = 0; i <= N; i++) { const v = a + (b - a) * i / N; while (j < t.length - 2 && v > t[j + 1][0]) j++; const p = Math.max(0, Math.min(1, (v - t[j][0]) / (t[j + 1][0] - t[j][0]))); for (let c = 0; c < 3; c++) u[i * 3 + c] = t[j][1][c] * (1 - p) + t[j + 1][1][c] * p; } return { a, b, u, N }; }
for (const k in WF) { WF[k].t = tabel(WF[k].s); if (WF[k].sne) WF[k].ts = tabel(WF[k].sne); }
async function wHent(n) {
  const g = wLager.get(n); if (g && Date.now() - g.t < 36e5) return g.p;
  const p = api('vejrkort', { n }).then(d => { const r = atob(d.d), u8 = Uint8Array.from(r, c => c.charCodeAt(0)), N = d.b * d.h, i8 = (o) => new Int8Array(u8.buffer, o, N), dv = new DataView(u8.buffer), t = new Float32Array(N); for (let i = 0; i < N; i++) t[i] = dv.getInt16(i * 2, true) / 10; const p0 = u8.subarray(4 * N, 5 * N), regn = new Float32Array(N), tryk = new Float32Array(N), styrke = new Float32Array(N), u = i8(2 * N), v = i8(3 * N); for (let i = 0; i < N; i++) { regn[i] = (p0[i] / 40) ** 2; tryk[i] = u8[5 * N + i] + 870; styrke[i] = Math.hypot(u[i], v[i]) / 2; } return { tid: d.tid, b: d.b, h: d.h, u, v, temp: t, regn, tryk, vind: styrke, gammel: d.gammel }; });
  wLager.set(n, { p, t: Date.now() }); p.catch(() => wLager.delete(n)); return p;
}
function wBillede(d, felt) {               // 1024 × 512 punkter med bløde overgange
  const im = new ImageData(1024, 512), o = im.data, F = WF[felt], a = d[felt], B = d.b, al = Math.round(F.a * 255);
  for (let y = 0, i = 0; y < 512; y++) { const fy = Math.min(d.h - 1.001, (y + .5) / 512 * (d.h - 1)), j = Math.floor(fy), q = fy - j, r0 = j * B, r1 = r0 + B;
    for (let x = 0; x < 1024; x++, i += 4) { const fx = (((x + .5) / 1024 * 360 - 180 + 360) % 360) / 360 * B, k = Math.floor(fx) % B, m = (k + 1) % B, p = fx - Math.floor(fx), f = z => (z[r0 + k] * (1 - p) + z[r0 + m] * p) * (1 - q) + (z[r1 + k] * (1 - p) + z[r1 + m] * p) * q, v = f(a); let T = F.t, alfa = al;
      if (felt === 'regn') { if (v < .08) continue; if (f(d.temp) < .5) T = F.ts; alfa = Math.min(1, .35 + (v - .08) * 1.6) * al; }
      const c = Math.max(0, Math.min(T.N, Math.round((v - T.a) / (T.b - T.a) * T.N))) * 3; o[i] = T.u[c]; o[i + 1] = T.u[c + 1]; o[i + 2] = T.u[c + 2]; o[i + 3] = alfa; } }
  return im;
}
const wGem = () => gem('vejr', { felt: wk.felt, vind: wk.vind });
const wKort = () => Kort.vejr(wk && wk.d ? { ...wk.d, vind: wk.vind, im: wBillede(wk.d, wk.felt), streg: wk.felt === 'regn' || wk.felt === 'tryk' ? 'rgba(18,48,92,.8)' : 'rgba(255,255,255,.95)', nr: wk.n + wk.felt } : null);
const wT = t => new Date(t * 1000).toLocaleString(AtlasSprog.locale, { weekday: 'long', hour: '2-digit', minute: '2-digit' });
const wOm = n => n ? AtlasSprog.tekst('om') + ' ' + varighed(n * 180) : AtlasSprog.tekst('lige nu');
async function wGaa(n, stil1) {
  const mit = ++wNr; wk.n = n; $('#wskyd').value = n; if (!stil1) $('#wtid').innerHTML = AtlasSprog.skabelon`${n ? AtlasSprog.tekst('Henter …') : AtlasSprog.tekst('Henter vejret …')}<small>${wOm(n)}</small>`;
  try { const d = await wHent(n); if (mit !== wNr || !wk) return false; wk.d = d; wk.fejl = ''; $('#wtid').innerHTML = AtlasSprog.skabelon`${esc(wT(d.tid))}<small>${wOm(n)}</small>`; $('#wskyd').setAttribute('aria-valuetext', wT(d.tid)); if (Kort.lag.dag) { dTid = n ? new Date(d.tid * 1000) : null; dagVis(); } wKort(); if (visning === 'vejr') wPanel(true); return true; }
  catch (e) { if (mit === wNr && wk) { wStop(); wk.fejl = e.message; $('#wtid').innerHTML = AtlasSprog.skabelon`Ikke hentet<small>${wOm(n)}</small>`; if (visning === 'vejr') wPanel(true); } return false; }
}
const wStop = () => { wTid++; $('#wspil').textContent = AtlasSprog.tekst('Afspil'); if (wk) wk.spil = false; };
async function wSpil() {
  if (wk.spil) return wStop(); const mit = ++wTid; wk.spil = true; $('#wspil').textContent = AtlasSprog.tekst('Pause'); if (wk.n >= 40) wk.n = -1;
  while (wk && wk.spil && mit === wTid && wk.n < 40) { const t = Date.now(); if (!await wGaa(wk.n + 1, true)) break; if (wk.n < 40) wHent(wk.n + 1).catch(() => {}); await new Promise(r => setTimeout(r, Math.max(120, 1100 - (Date.now() - t)))); } if (mit === wTid) wStop();
}
function wPanel(bliv) {
  const st = bliv ? ind.scrollTop : 0, F = WF[wk.felt], d = wk.d; let liste = '';
  if (d) {
    const hs = S.filter(q => q[0] === 'b' && q[7] && L[q[4]] && L[q[4]].selv).map(q => [q, Kort.vejrVed.call(null, d[wk.felt], [q[2], q[3]])]).sort((a, b) => b[1] - a[1]), rk = a => AtlasSprog.skabelon`<div class="liste">${a.map(([q, v]) => AtlasSprog.skabelon`<button class="rk" data-sted="${q.i}"><span>${esc(stedN(q))}</span><small>${tal(v, wk.felt === 'regn' ? 1 : 0)} ${F.e}</small></button>`).join('')}</div>`;
    const [a, b] = { temp: [AtlasSprog.tekst('Varmeste hovedstæder'), AtlasSprog.tekst('Koldeste hovedstæder')], vind: [AtlasSprog.tekst('Mest blæst i hovedstæderne'), ''], regn: [AtlasSprog.tekst('Mest nedbør i hovedstæderne'), ''], tryk: [AtlasSprog.tekst('Højeste lufttryk'), AtlasSprog.tekst('Laveste lufttryk')] }[wk.felt], op = hs.slice(0, 5).filter(q => wk.felt !== 'regn' || q[1] >= .1);
    liste = AtlasSprog.skabelon`<h3>${a}</h3>${op.length ? rk(op) : AtlasSprog.html('<p class="vent">Tørvejr i alle hovedstæder.</p>')}` + (b ? AtlasSprog.skabelon`<h3>${b}</h3>${rk(hs.slice(-5).reverse())}` : '');
  }
  const g = (T, m) => AtlasSprog.skabelon`<div class="skala" style="background:linear-gradient(90deg,${Array.from({ length: 24 }, (_, i) => { const c = Math.round(i / 23 * T.N) * 3; return `rgb(${T.u[c]},${T.u[c + 1]},${T.u[c + 2]})`; }).join(',')})"></div>`;
  vis('vejr', AtlasSprog.skabelon`<h2>Vejrkort</h2><p class="under">${d ? AtlasSprog.saetning`${esc(wT(d.tid))} din tid, ${wOm(wk.n)}` : wk.fejl ? '' : AtlasSprog.tekst('Henter vejret for hele verden …')}</p>${wk.fejl ? AtlasSprog.skabelon`<div class="besked">Vejret kunne ikke hentes: ${esc(wk.fejl)}</div><div class="knapper"><button class="knap" id="wigen">Prøv igen</button></div>` : ''}${d && d.gammel ? AtlasSprog.html('<div class="besked">Kilden svarer ikke lige nu. Du ser den senest hentede prognose.</div>') : ''}
      <div class="valg" role="group" aria-label="Vis på kortet">${Object.entries(WF).map(([k, f]) => AtlasSprog.skabelon`<button data-felt="${k}" aria-pressed="${k === wk.felt}">${f.n}</button>`).join('')}</div>
      ${wk.felt === 'regn' ? AtlasSprog.html('<p class="under" style="margin:8px 0 0">Regn</p>') : ''}${g(F.t)}${F.ts ? AtlasSprog.skabelon`<p class="under" style="margin:8px 0 0">Sne</p>${g(F.ts)}` : ''}<div class="skalat">${wk.felt === 'regn' ? AtlasSprog.html('<span>Let</span><span>Kraftig (16 mm i timen og op)</span>') : [F.t.a, (F.t.a + F.t.b) / 2, F.t.b].map(v => AtlasSprog.skabelon`<span>${tal(v)} ${F.e}</span>`).join('')}</div>
      <div class="flueben"><label><input type="checkbox" id="wv"${wk.vind ? ' checked' : ''}>Vis vinden som striber</label></div><p class="under" style="margin-top:8px">Træk i tidslinjen nederst for at se vejret op til fem dage frem. Hold musen over kortet for at se tallene.</p>${liste}
      <p class="kilde">Kilde: NOAA’s vejrmodel GFS via PacIOOS, University of Hawaii. Nettet er groft, cirka 1,5 grader, så lokale forhold som bjerge og kyster er ikke med. Klik på en by for at få en lokal udsigt. Brug ikke kortet til sejlads, flyvning eller varsler.</p>`);
  if (bliv) ind.scrollTop = st; $('.valg', ind).onclick = e => { const b = e.target.closest('button'); if (b) { wk.felt = b.dataset.felt; wGem(); wKort(); wPanel(true); } }; $('#wv').onchange = e => { wk.vind = e.target.checked; wGem(); wKort(); }; if ($('#wigen')) $('#wigen').onclick = () => wGaa(wk.n);
}
function vejrSkift(t = !wk) {
  $('#vejr').setAttribute('aria-pressed', t); $('#vejrboks').hidden = !t;
  if (!t) { wStop(); wNr++; wk = null; Kort.vejr(null); $('#ramme').classList.toggle('rejser', !!(rejse || hi)); if (Kort.lag.dag && dTid) { dTid = null; dagVis(); } if (visning === 'vejr') luk(); return; }
  if (rejse) rejsSkift(); if (hi) stil('fysisk'); wk = { felt: 'temp', vind: true, ...husk.vejr, n: 0, d: null }; if (!WF[wk.felt]) wk.felt = 'temp'; $('#ramme').classList.add('rejser'); Kort.vaelg(null); Kort.maerk(null); wPanel(); wGaa(0);
}
$('#vejr').onclick = () => vejrSkift(); $('#wluk').onclick = () => vejrSkift(false); $('#wspil').onclick = wSpil; let wV = 0; $('#wskyd').oninput = e => { wStop(); const n = +e.target.value; $('#wtid').innerHTML = AtlasSprog.skabelon`${wk.d ? esc(wT(wk.d.tid + (n - wk.n) * 10800)) : '…'}<small>${wOm(n)}</small>`; clearTimeout(wV); wV = setTimeout(() => wk && wGaa(n, true), 180); };
