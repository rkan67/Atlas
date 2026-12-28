// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DANSK = AtlasSprog.id === 'da', I = ' ' + AtlasSprog.tekst('i') + ' ', stedN = AtlasSprog.sted, byN = n => stedN(['b', n]);
  const nf = d => new Intl.NumberFormat(AtlasSprog.locale, { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const tal = (v, d = 0) => nf(d).format(v).replace(/^[-−]0$/, '0');
  const api = async (a, p = {}, post) => {
    let r, d;
    try { r = await fetch('api.php?' + new URLSearchParams({ a, ...p, ...(['wiki', 'by', 'naerved'].includes(a) ? { lang: AtlasSprog.id } : {}) }), post ? { method: 'POST' } : {}); d = await r.json(); }
    catch { throw Error(AtlasSprog.tekst('Serveren svarede ikke rigtigt. Kontrollér, at PHP kører.')); }
    if (!r.ok || d.fejl && !d.id) throw Error(AtlasSprog.fejl(d.fejl || 'Ukendt fejl'));
    return d;
  };
  let L = {}, S = [], D = null, arv = [], valgt = null, by = null, visning = null, fok = null, nr = 0;
  const husk = (() => { try { return JSON.parse(localStorage.atlas || '{}'); } catch { return {}; } })();
  let laas = false;                          // åbnes et delt link, må det ikke ændre brugerens egne valg
  const gem = (k, v) => { if (laas) return; husk[k] = v; try { localStorage.atlas = JSON.stringify(husk); } catch {} };
  const DELE = { Europa: [14, 54, 3.9], Asien: [90, 32, 2], Afrika: [18, 2, 2.3], Nordamerika: [-95, 48, 1.9], Sydamerika: [-60, -22, 2.3], Oceanien: [152, -22, 2.4], Antarktis: [0, -85, 1.6], Norden: [12, 65, 5.2] };
  const NORDEN = ['DNK', 'NOR', 'SWE', 'FIN', 'ISL', 'FRO', 'GRL', 'ALA'];
  const TEMA = ['#fff7bc', '#fee391', '#fec44f', '#fe9929', '#ec7014', '#cc4c02', '#8c2d04'];
  const ART = { b: AtlasSprog.tekst('By'), h: AtlasSprog.tekst('Hav'), m: AtlasSprog.tekst('Bjergkæde'), o: AtlasSprog.tekst('Ørken'), g: AtlasSprog.tekst('Landskab'), i: AtlasSprog.tekst('Ø'), t: AtlasSprog.tekst('Bjerg'), f: AtlasSprog.tekst('Flod'), s: AtlasSprog.tekst('Sø') };
  const AREAL = 'AG.SRF.TOTL.K2';
  const mia = v => Math.abs(v) >= 1e12 ? tal(v / 1e12, 2) + ' ' + AtlasSprog.tekst('bio.') : Math.abs(v) >= 1e9 ? tal(v / 1e9, 1) + ' ' + AtlasSprog.tekst('mia.') : Math.abs(v) >= 1e6 ? tal(v / 1e6, 1) + ' ' + AtlasSprog.tekst('mio.') : tal(v);
  const fmt = (k, v, kort) => { const d = D.def[k]; const t = k === 'NY.GDP.MKTP.CD' || kort && Math.abs(v) >= 1e6 ? mia(v) : tal(v, d.d); return d.e === 'US$' ? DANSK ? t + ' $' : v < 0 ? '−$' + t.replace(/^[-−]/, '') : '$' + t : d.e === '%' || d.e === '% om året' ? t + ' ' + AtlasSprog.tekst(d.e) : d.e ? t + ' ' + AtlasSprog.tekst(d.e) : t; };
  const valutaNavn = c => { if (AtlasSprog.id === 'da') return c[1]; try { return new Intl.DisplayNames([AtlasSprog.locale], {type:'currency'}).of(c[0]) || AtlasSprog.tekst(c[1]); } catch { return AtlasSprog.tekst(c[1]); } };
  // Wikidata har navne på begge sprog. Er de engelske ikke hentet endnu, bruges de danske.
  const fakta = k => { const f = D.fakta[k] || {}; if (DANSK) return f; const u = { ...f }; for (const q of ['form', 'stat', 'reg', 'top']) if (f[q + ':en']) u[q] = f[q + ':en']; return u; };
  const arvNavn = a => DANSK ? a.n : a.en || a.n;
  const vaerdi = (k, l) => { const v = D.tal[k] && D.tal[k][l]; return v ? v[0] : null; };
  const grad = (v, p, m) => { const a = Math.abs(v), g = Math.floor(a), n = Math.round((a - g) * 60); return `${n === 60 ? g + 1 : g}°${String(n === 60 ? 0 : n).padStart(2, '0')}′ ${v < 0 ? m : p}`; };
  const posT = (x, y) => `${grad(y, 'N', 'S')}, ${grad(x, DANSK ? 'Ø' : 'E', DANSK ? 'V' : 'W')}`;
  const dato = t => new Date(t * 1000).toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const mOver = h => h < 0 ? AtlasSprog.saetning`${tal(-h)} m under havets overflade` : AtlasSprog.saetning`${tal(h)} m over havet`;
  const landLink = k => L[k] ? AtlasSprog.skabelon`<button class="link" data-land="${k}">${esc(L[k].n)}</button>` : '';
  const wbLink = (k, l) => `https://data.worldbank.org/indicator/${k}` + (l ? `?locations=${L[l].i2.toUpperCase()}` : '');
  const kildeT = (k, l) => { const v = D.tal[k] && D.tal[k][l]; return !v ? '' : AtlasSprog.tekst('Kilde:') + ' ' + (k === AREAL ? 'world-countries' : v[2] ? 'Natural Earth' : AtlasSprog.tekst('Verdensbanken')) + (v[1] ? ', ' + v[1] : ''); };
  const aarSpan = a => { const y = a.map(v => v[1]).filter(Boolean); if (!y.length) return ''; const x = Math.min(...y), z = Math.max(...y); return x === z ? String(z) : x + '–' + z; };
  const kildeK = k => k === AREAL ? 'world-countries' : [...new Set(Object.values(D.tal[k] || {}).map(v => v[2] ? 'Natural Earth' : AtlasSprog.tekst('Verdensbanken')))].sort().reverse().join(', ');
  const rang = (k, l) => { if (!L[l].selv) return null; const v = vaerdi(k, l); if (v === null) return null; let r = 1, n = 0; for (const q in D.tal[k]) if (L[q] && L[q].selv) { n++; if (D.tal[k][q][0] > v) r++; } return [r, n]; };

  // ================================================= panel og vinduer
  const panel = $('#panel'), ind = $('#indhold'), vin = $('#vindue');
  function vis(navn, html) { if (visning === 'rejser' && navn !== 'rejser') opdStop(); visning = navn; panel.hidden = false; ind.innerHTML = html; ind.scrollTop = 0; $$('#menu button').forEach(b => b.setAttribute('aria-pressed', b.dataset.vis === navn || b.dataset.vis === 'maal' && maaler || b.dataset.vis === 'her' && herTil || b.dataset.vis === 'klassikere' && navn === 'rejser')); return ++nr; }
  function luk() { if (visning === 'rejser') opdStop(); panel.hidden = true; visning = null; nr++; valgt = null; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); Kort.engang(null); $$('#menu button').forEach(b => b.setAttribute('aria-pressed', b.dataset.vis === 'maal' && maaler || b.dataset.vis === 'her' && herTil)); history.replaceState(null, '', location.pathname + location.search); document.title = 'Atlas'; }
  $('#luk').onclick = luk;
  function vindue(html, bred) { vin.className = bred === true ? 'bred' : bred || ''; vin.innerHTML = AtlasSprog.skabelon`<button class="lukv" aria-label="Luk">×</button>${html}`; $('.lukv', vin).onclick = () => vin.close(); if (!vin.open) vin.showModal(); }
  vin.addEventListener('click', e => { if (e.target === vin) vin.close(); });

  // ================================================= grafer
  const pTrin = (s, n) => { const r = s / n, p = Math.pow(10, Math.floor(Math.log10(r || 1))), f = r / p; return (f > 5 ? 10 : f > 2 ? 5 : f > 1 ? 2 : 1) * p; };
  function graf(el, serier, k) {            // serier: [{n, f, p: [[år, værdi]]}]
    const alle = serier.flatMap(s => s.p); if (alle.length < 2) { el.innerHTML = AtlasSprog.html('<p class="vent">Der er ingen udvikling at vise for dette tal.</p>'); return; }
    const B = 370, H = 190, v = 52, t = 22, b = 24, x0 = Math.min(...alle.map(p => p[0])), x1 = Math.max(...alle.map(p => p[0]));
    let y0 = Math.min(...alle.map(p => p[1])), y1 = Math.max(...alle.map(p => p[1])); if (y0 > 0 && y0 < y1 * .55) y0 = 0; if (y0 === y1) { y0 -= 1; y1 += 1; }
    const tr = pTrin(y1 - y0, 4); y0 = Math.floor(y0 / tr) * tr; y1 = Math.ceil(y1 / tr) * tr;
    const X = a => v + (a - x0) / (x1 - x0) * (B - v - 8), Y = a => H - b - (a - y0) / (y1 - y0) * (H - b - t);
    let g = ''; for (let a = y0; a <= y1 + tr / 2; a += tr) g += AtlasSprog.skabelon`<line x1="${v}" x2="${B - 8}" y1="${Y(a)}" y2="${Y(a)}" stroke="#e3e8ec"/><text x="${v - 6}" y="${Y(a) + 4}" text-anchor="end">${Math.abs(a) >= 1e6 ? mia(a) : tal(a, tr < 1 ? 1 : 0)}</text>`;
    const at = pTrin(x1 - x0, 5); for (let a = Math.ceil(x0 / at) * at; a <= x1; a += at) g += AtlasSprog.skabelon`<text x="${X(a)}" y="${H - 6}" text-anchor="middle">${a}</text>`;
    for (const s of serier) g += AtlasSprog.skabelon`<path d="M${s.p.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${s.f}" stroke-width="2.2" stroke-linejoin="round"/>`;
    el.innerHTML = AtlasSprog.skabelon`<svg class="graf" viewBox="0 0 ${B} ${H}" role="img" aria-label="${esc(D.def[k].n)} fra ${x0} til ${x1}">${g}<text class="v" x="${v}" y="13" style="font-weight:600"></text><g class="m"></g></svg>`;
    const sv = $('svg', el), tx = $('.v', sv), m = $('.m', sv);
    const saet = aar => { const f = serier.map(s => ({ s, p: s.p.reduce((a, p) => Math.abs(p[0] - aar) < Math.abs(a[0] - aar) ? p : a, [1e9, 0]) })).filter(q => q.p[0] < 1e8);
      tx.innerHTML = AtlasSprog.skabelon`<tspan>${Math.round(aar)}: </tspan>` + f.map(q => AtlasSprog.skabelon`<tspan fill="${serier.length > 1 ? q.s.f : '#23292f'}">${serier.length > 1 ? esc(q.s.n) + ' ' : ''}${esc(fmt(k, q.p[1], true))}</tspan>`).join(AtlasSprog.html('<tspan>  ·  </tspan>'));
      m.innerHTML = f.map(q => AtlasSprog.skabelon`<circle cx="${X(q.p[0])}" cy="${Y(q.p[1])}" r="4" fill="${q.s.f}" stroke="#fff" stroke-width="1.5"/>`).join(''); };
    saet(x1); sv.onpointermove = e => { const r = sv.getBoundingClientRect(); saet(Math.max(x0, Math.min(x1, Math.round(x0 + ((e.clientX - r.left) / r.width * B - v) / (B - v - 8) * (x1 - x0))))); }; sv.onpointerleave = () => saet(x1);
  }
  const MDR = !DANSK ? Array.from({ length: 12 }, (_, i) => new Date(2024, i, 15).toLocaleDateString(AtlasSprog.locale, { month: 'short' })) : ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  function klimaGraf(el, d) {
    const m = d.m, B = 370, H = 230, v = 34, hh = 34, t = 26, b = 22, w = (B - v - hh) / 12, mid = m.map(q => (q[0] + q[1]) / 2);
    let y0 = Math.min(0, Math.floor(Math.min(...m.map(q => q[1])) / 5) * 5), y1 = Math.ceil(Math.max(...m.map(q => q[0])) / 5) * 5; const n1 = Math.max(100, Math.ceil(Math.max(...m.map(q => q[2])) / 50) * 50);
    const T = a => H - b - (a - y0) / (y1 - y0) * (H - b - t), N = a => H - b - a / n1 * (H - b - t), X = i => v + w * (i + .5), st = y1 - y0 > 30 ? 10 : 5;
    let g = ''; for (let a = Math.ceil(y0 / st) * st; a <= y1; a += st) g += AtlasSprog.skabelon`<line x1="${v}" x2="${B - hh}" y1="${T(a)}" y2="${T(a)}" stroke="${a ? '#e3e8ec' : '#9aa5ae'}"/><text x="${v - 5}" y="${T(a) + 4}" text-anchor="end">${a}</text>`;
    for (let i = 0; i <= 4; i++) g += AtlasSprog.skabelon`<text x="${B - hh + 5}" y="${N(n1 * i / 4) + 4}">${tal(n1 * i / 4)}</text>`;
    m.forEach((q, i) => g += AtlasSprog.skabelon`<rect x="${X(i) - w * .34}" y="${N(q[2])}" width="${w * .68}" height="${H - b - N(q[2])}" fill="#7fb2dc"/><text x="${X(i)}" y="${H - 6}" text-anchor="middle">${MDR[i][0].toUpperCase()}</text>`);
    g += AtlasSprog.skabelon`<path d="M${m.map((q, i) => X(i) + ',' + T(q[0])).join('L')}L${m.map((q, i) => X(i) + ',' + T(q[1])).reverse().join('L')}Z" fill="#cd1e28" opacity=".13"/><path d="M${mid.map((q, i) => X(i) + ',' + T(q)).join('L')}" fill="none" stroke="#cd1e28" stroke-width="2.4"/>`;
    const std = AtlasSprog.saetning`År: ${tal(mid.reduce((a, q) => a + q, 0) / 12, 1)} °C  ·  ${tal(m.reduce((a, q) => a + q[2], 0))} mm nedbør`;
    el.innerHTML = AtlasSprog.skabelon`<svg class="graf" viewBox="0 0 ${B} ${H}" role="img" aria-label="Klimadiagram">${g}<text x="4" y="12">°C</text><text x="${B - 26}" y="12">mm</text><text class="v" x="${B / 2}" y="12" text-anchor="middle" style="font-weight:600">${std}</text></svg><p class="kilde" style="margin-top:4px">Gennemsnit ${d.fra}–${d.til}. Rød kurve er middeltemperatur, blå søjler er nedbør.</p>`;
    const sv = $('svg', el), tx = $('.v', sv); sv.onpointermove = e => { const r = sv.getBoundingClientRect(), i = Math.floor(((e.clientX - r.left) / r.width * B - v) / w); if (m[i]) tx.textContent = AtlasSprog.saetning`${MDR[i]}: ${tal(m[i][1], 1)} til ${tal(m[i][0], 1)} °C  ·  ${tal(m[i][2])} mm`; }; sv.onpointerleave = () => tx.textContent = std;
  }
  const VEJR = k => k === 0 ? ['☀️', AtlasSprog.tekst('Klart')] : k <= 2 ? ['🌤️', AtlasSprog.tekst('Let skyet')] : k === 3 ? ['☁️', AtlasSprog.tekst('Overskyet')] : k <= 48 ? ['🌫️', AtlasSprog.tekst('Tåge')] : k <= 57 ? ['🌦️', AtlasSprog.tekst('Støvregn')] : k <= 67 ? ['🌧️', AtlasSprog.tekst('Regn')] : k <= 77 ? ['🌨️', AtlasSprog.tekst('Sne')] : k <= 82 ? ['🌧️', AtlasSprog.tekst('Regnbyger')] : k <= 86 ? ['🌨️', AtlasSprog.tekst('Snebyger')] : ['⛈️', AtlasSprog.tekst('Torden')];
  const RETN = g => ['nord', AtlasSprog.tekst('nordøst'), AtlasSprog.tekst('øst'), AtlasSprog.tekst('sydøst'), 'syd', 'sydvest', 'vest', 'nordvest'].map(AtlasSprog.tekst)[Math.round(g / 45) % 8];
  function vejrHtml(d) {
    const n = d.nu, [s, t] = VEJR(n.weather_code), q = d.dage || {}, kl = z => (z || '').slice(11, 16);
    const nat = n.is_day === 0 && n.weather_code <= 1 ? '🌙' : s;
    return AtlasSprog.skabelon`<div class="vejr"><span class="sym">${nat}</span><div><b>${tal(n.temperature_2m)} °C</b><p>${t}, føles som ${tal(n.apparent_temperature)} °C</p><p>Vind ${tal(n.wind_speed_10m)} m/s fra ${RETN(n.wind_direction_10m)}, fugtighed ${tal(n.relative_humidity_2m)} %</p><p>${q.sunrise && kl(q.sunrise[0]) ? AtlasSprog.saetning`Sol op ${kl(q.sunrise[0])}, ned ${kl(q.sunset[0])}` : ''}</p></div></div>` +
      (q.time ? AtlasSprog.skabelon`<div class="dage">${q.time.slice(1).map((z, i) => AtlasSprog.skabelon`<div>${new Date(z + 'T12:00').toLocaleDateString(AtlasSprog.locale, { weekday: 'short' })}<span title="${VEJR(q.weather_code[i + 1])[1]}">${VEJR(q.weather_code[i + 1])[0]}</span>${tal(q.temperature_2m_max[i + 1])}° / ${tal(q.temperature_2m_min[i + 1])}°</div>`).join('')}</div>` : '') + (d.gammel ? AtlasSprog.html('<p class="vent">Vejret kunne ikke hentes igen – dette er den seneste måling.</p>') : '');
  }
  const SPN = i => AtlasSprog.tekst({ da: 'dansk', en: 'engelsk' }[i] || i);
  const wikiHtml = w => w.tekst ? AtlasSprog.skabelon`<h3>Kort fortalt</h3>${w.billede ? AtlasSprog.skabelon`<img class="billede" src="${esc(w.billede)}" alt="" referrerpolicy="no-referrer">` : ''}<p class="tekst"${w.sprog === 'en' ? ' lang="en"' : ' lang="da"'}>${esc(w.tekst)}</p><a class="knap" href="${esc(w.url)}" target="_blank" rel="noopener">Læs mere på Wikipedia${w.sprog && w.sprog !== AtlasSprog.id ? ' (' + SPN(w.sprog) + ')' : ''}</a><p class="kilde">Tekst: Wikipedia, CC BY-SA 4.0</p>` : '';
  const fyld = (id, mit, lover, html, stille) => lover.then(d => { const e = $('#' + id); if (mit === nr && e) { const h = html(d, e); if (typeof h === 'string') e.innerHTML = h; } }).catch(f => { const e = $('#' + id); if (mit === nr && e) e.innerHTML = stille ? '' : AtlasSprog.skabelon`<p class="vent">Kunne ikke hentes: ${esc(f.message)}</p>`; });
  const ur = z => { try { return new Date().toLocaleTimeString(AtlasSprog.locale, { hour: '2-digit', minute: '2-digit', timeZone: z }) + ', ' + new Date().toLocaleDateString(AtlasSprog.locale, { weekday: 'long', timeZone: z }); } catch { return ''; } };
  setInterval(() => $$('[data-ur]').forEach(e => e.textContent = ur(e.dataset.ur)), 10000);

  // ================================================= land
  const hovedby = k => { const b = S.filter(q => q[0] === 'b' && q[4] === k), h = L[k].hs[0]; return b.find(q => q[1] === h) || b.find(q => q[7]); };
  function land(k, flyv = true) {
    const l = L[k]; if (!l) return; valgt = k; by = null;
    if (fok && !fok.has(k)) verdensdel('');
    const f = fakta(k), hb = hovedby(k), z = D.zoner[k] || [];
    const rk = (n, v) => v ? AtlasSprog.skabelon`<dt>${n}</dt><dd>${v}</dd>` : '', li = a => a ? esc(a.map(AtlasSprog.tekst).join(', ')) : '';
    const kurs = c => { const r = D.kurser && D.kurser.r[c]; return r && c !== 'DKK' ? AtlasSprog.skabelon` <small>(100 ${c} = ${tal(100 / r, 2)} kr.)</small>` : ''; };
    const status = l.selv ? AtlasSprog.tekst('Selvstændig stat') : k === 'ATA' ? AtlasSprog.tekst('Ingen stat – styres efter Antarktistraktaten') : ['XKX', 'TWN', 'PSE', 'ESH'].includes(k) ? AtlasSprog.tekst('Omstridt status') : AtlasSprog.tekst('Område under et andet land');
    const byer = S.filter(q => q[0] === 'b' && q[4] === k && q[5] > 0).sort((a, b) => b[5] - a[5]).slice(0, 8);
    const steder = arv.map((a, i) => [a, i]).filter(q => q[0].l.includes(k));
    const mit = vis('land', AtlasSprog.skabelon`<img class="flag" src="flag/${l.i2}.svg" alt="${esc(l.n)}s flag">
      <h2>${esc(l.n)}</h2><p class="under">${esc([l.hj !== (l.da || l.n) ? l.hj : '', status].filter(Boolean).join(' · '))}</p>
      <div class="knapper"><button class="knap h" id="zl">Zoom til landet</button>${hb ? AtlasSprog.skabelon`<button class="knap" data-sted="${hb.i}">Om ${esc(AtlasSprog.sted(hb))}</button>` : ''}<button class="knap" id="sl">Sammenlign</button></div><div class="knapper" id="ml"></div>
      <h3>Land og folk</h3><dl>${rk(AtlasSprog.tekst('Hovedstad'), hb ? l.hs.map((h, i) => i ? esc(byN(h)) : AtlasSprog.skabelon`<button class="link" data-sted="${hb.i}">${esc(byN(h))}</button>`).join(', ') || esc(AtlasSprog.sted(hb)) : esc(l.hs.map(byN).join(', ')))}${rk(AtlasSprog.tekst('Verdensdel'), esc(AtlasSprog.tekst(l.kd) + (l.sub && l.sub !== l.kd ? ` (${AtlasSprog.tekst(l.sub)})` : '')))}${rk(AtlasSprog.tekst('Officielle sprog'), li(l.sprog))}${rk(AtlasSprog.tekst('Nabolande'), l.naboer.map(landLink).filter(Boolean).join(', ') || (k === 'ATA' ? '' : AtlasSprog.tekst('Ingen landegrænser')))}${rk(AtlasSprog.tekst('Klokken'), z.length ? AtlasSprog.skabelon`<span data-ur="${esc(hb ? naerZone(k, hb) : z[0])}">${ur(hb ? naerZone(k, hb) : z[0])}</span>${z.length > 1 ? AtlasSprog.html(' <small>(landet har flere tidszoner)</small>') : ''}` : '')}</dl>
      <h3>Styre</h3><dl>${rk(AtlasSprog.tekst('Styreform'), li(f.form))}${rk(AtlasSprog.tekst('Statsoverhoved'), li(f.stat))}${rk(AtlasSprog.tekst('Regeringschef'), li(f.reg))}${f.form || f.stat ? '' : AtlasSprog.html('<dt>Styre</dt><dd>Hentes fra Wikidata ved næste opdatering</dd>')}</dl>
      ${aFor(k).length ? AtlasSprog.skabelon`<h3>Forsvarsalliancer</h3><p>${aFor(k).map(id => { const q = AL[id], y = q.m[aLand(id, k)]; return AtlasSprog.skabelon`<button class="link" data-alp="${id}"><i class="farve" style="background:${q.f}"></i>${esc(q.n)}</button>${y ? AtlasSprog.skabelon` <small>(${id === 'nato' || id === 'csto' ? AtlasSprog.tekst('med siden') : AtlasSprog.tekst('fra')} ${y}${(q.passiv || {})[k] ? ', ' + AtlasSprog.tekst('deltager ikke') : ''})</small>` : (q.passiv || {})[k] ? AtlasSprog.html(' <small>(deltager ikke)</small>') : ''}`; }).join(AtlasSprog.html('<br>'))}</p>` : ''}
      <h3>Tal og udvikling</h3><table class="tal"><tr><th>Tal</th><th class="r">Værdi</th><th class="r">Plads</th></tr>${Object.keys(D.def).map(q => { const v = D.tal[q] && D.tal[q][k]; if (!v) return ''; const r = rang(q, k); return AtlasSprog.skabelon`<tr data-graf="${q}" tabindex="0"><td>${esc(D.def[q].n)}</td><td class="r" title="${esc(kildeT(q, k))}">${esc(fmt(q, v[0]))}${q === 'NY.GDP.PCAP.CD' && D.kurser && D.kurser.r.USD ? AtlasSprog.skabelon`<small>ca. ${tal(Math.round(v[0] / D.kurser.r.USD / 1000) * 1000)} kr.</small>` : ''}${v[1] ? AtlasSprog.skabelon`<small>${v[1]}</small>` : ''}</td><td class="r">${r ? r[0] + (DANSK ? '.' : '') : '–'}</td></tr>`; }).join('')}</table><div id="lgraf"></div>
      <h3>Praktisk</h3><dl>${rk(AtlasSprog.tekst('Valuta'), l.valuta.map(c => esc(valutaNavn(c)) + kurs(c[0])).join(AtlasSprog.html('<br>')))}${rk(AtlasSprog.tekst('Højeste punkt'), f.top ? esc(f.top[0]) + (f.top[1] ? ` (${tal(f.top[1])} m)` : '') : '')}${rk(AtlasSprog.tekst('Kørsel i'), f.side ? /venstre/i.test(f.side[0]) ? AtlasSprog.tekst('Venstre side') : AtlasSprog.tekst('Højre side') : '')}${rk(AtlasSprog.tekst('Telefonkode'), esc(l.tlf))}${rk(AtlasSprog.tekst('Internetdomæne'), esc(l.tld))}${rk(AtlasSprog.tekst('ISO-koder'), `${l.i2.toUpperCase()} / ${k}`)}</dl>
      ${hb ? AtlasSprog.skabelon`<h3>Vejret i ${esc(AtlasSprog.sted(hb))}</h3><div id="lvejr"><p class="vent">Henter vejret …</p></div>` : ''}
      <div id="lwiki"><p class="vent">Henter fra Wikipedia …</p></div>
      ${byer.length ? AtlasSprog.skabelon`<h3>Største byer</h3><div class="liste">${byer.map(q => AtlasSprog.skabelon`<button class="rk" data-sted="${q.i}"><span>${esc(stedN(q))}</span><small>${tal(q[5])}</small></button>`).join('')}</div>` : ''}
      ${steder.length ? AtlasSprog.skabelon`<h3>UNESCO’s verdensarv (${steder.length})</h3><div class="liste">${steder.map(([a, i]) => AtlasSprog.skabelon`<button class="rk" data-arv="${i}"><span>${esc(arvNavn(a))}</span><small>${a.aar || ''}</small></button>`).join('')}</div>` : ''}
      <p class="kilde">Kilder: Verdensbanken (CC BY 4.0), Wikidata (CC0), Natural Earth, world-countries (ODbL)${D.kurser ? AtlasSprog.html(', <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>') : ''}</p>`);
    mLand(k, mit); $('#zl').onclick = () => Kort.tilLand(k); $('#sl').onclick = () => sammen(k);
    const visGraf = q => { if (q === AREAL) { $$('[data-graf]', ind).forEach(e => e.classList.toggle('valgt', e.dataset.graf === q)); $('#lgraf').innerHTML = AtlasSprog.html('<p class="vent">Arealet er et fast tal, så der er ingen udvikling at vise.</p>'); return; } $$('[data-graf]', ind).forEach(e => e.classList.toggle('valgt', e.dataset.graf === q)); const e = $('#lgraf'); e.innerHTML = AtlasSprog.html('<p class="vent">Henter udviklingen …</p>'); fyld('lgraf', mit, api('historik', { land: k, k: q }), (d, el) => { if ($('.valgt', ind).dataset.graf === q) { graf(el, [{ n: l.n, f: '#1e4678', p: d.p }], q); el.insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<p class="kilde" style="margin-top:4px">Kilde: <a href="${wbLink(q, k)}" target="_blank" rel="noopener">Verdensbanken</a>, ${esc(D.def[q].f)}</p>`); } }); };
    $$('[data-graf]', ind).forEach(e => { e.onclick = () => visGraf(e.dataset.graf); e.onkeydown = t => { if (t.key === 'Enter') visGraf(e.dataset.graf); }; });
    if ($('[data-graf]', ind)) visGraf('SP.POP.TOTL' in D.tal && D.tal['SP.POP.TOTL'][k] ? 'SP.POP.TOTL' : $('[data-graf]', ind).dataset.graf);
    if (hb) fyld('lvejr', mit, api('vejr', { land: k }), vejrHtml);
    fyld('lwiki', mit, api('wiki', { land: k }), wikiHtml, true);
    Kort.vaelg(k); Kort.maerk(null); Kort.fremhaev(null); if (flyv) Kort.tilLand(k);
    history.replaceState(null, '', '#land=' + k); document.title = l.n + ' – Atlas'; gem('land', k);
  }
  // Tidszonen for hovedstaden: PHP's liste er alfabetisk, så lande med flere zoner slås op her.
  const HZ = { USA: 'America/New_York', RUS: 'Europe/Moscow', CAN: 'America/Toronto', AUS: 'Australia/Sydney', BRA: 'America/Sao_Paulo', MEX: 'America/Mexico_City', IDN: 'Asia/Jakarta', CHN: 'Asia/Shanghai', ESP: 'Europe/Madrid', PRT: 'Europe/Lisbon', FRA: 'Europe/Paris', DEU: 'Europe/Berlin', ARG: 'America/Argentina/Buenos_Aires', CHL: 'America/Santiago', NZL: 'Pacific/Auckland', GRL: 'America/Nuuk', KAZ: 'Asia/Almaty', MNG: 'Asia/Ulaanbaatar', UKR: 'Europe/Kyiv', COD: 'Africa/Kinshasa', ECU: 'America/Guayaquil', KIR: 'Pacific/Tarawa', FSM: 'Pacific/Pohnpei', PNG: 'Pacific/Port_Moresby', MYS: 'Asia/Kuala_Lumpur', PSE: 'Asia/Hebron', CYP: 'Asia/Nicosia', UZB: 'Asia/Tashkent', VNM: 'Asia/Ho_Chi_Minh', MHL: 'Pacific/Majuro', PYF: 'Pacific/Tahiti' };
  const naerZone = k => HZ[k] || (D.zoner[k] || [])[0];

  // ================================================= steder
  function sted(i, flyv = true) {
    const q = S[i]; if (!q) return; by = i; valgt = null;
    const erBy = q[0] === 'b', l = L[q[4]], andet = [q[8], q[1]].find(n => n && n !== stedN(q));
    if (fok && l && !fok.has(q[4])) verdensdel('');
    const mit = vis('sted', AtlasSprog.skabelon`<h2>${esc(stedN(q))}</h2><p class="under">${esc(erBy && q[7] ? AtlasSprog.tekst('Hovedstad') : ART[q[0]])}${l ? I + landLink(q[4]) : ''}</p>
      <dl id="fakta">${q[5] ? AtlasSprog.skabelon`<dt>${q[0] === 't' ? AtlasSprog.tekst('Højde') : AtlasSprog.tekst('Indbyggere')}</dt><dd>${tal(q[5])}${q[0] === 't' ? ' m' : ''}</dd>` : ''}<dt>Beliggenhed</dt><dd>${posT(q[2], q[3])}</dd>${andet ? AtlasSprog.skabelon`<dt>Andet navn</dt><dd>${esc(andet)}</dd>` : ''}</dl>
      <div class="knapper"><button class="knap h" id="zs">Vis på kortet</button><a class="knap" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${q[3]}&mlon=${q[2]}#map=${erBy ? 12 : 9}/${q[3]}/${q[2]}">Gadekort</a>${erBy ? AtlasSprog.html('<button class="knap" id="sur">Føj til mine ure</button><button class="knap" id="smin">Gem i mine steder</button>') : ''}</div>
      ${erBy ? AtlasSprog.html('<h3>Vejret lige nu</h3><div id="svejr"><p class="vent">Henter vejret …</p></div><h3>Klima</h3><div id="sklima"><p class="vent">Beregner klimadiagrammet …</p></div>') : ''}
      <div id="swiki"><p class="vent">Henter fra Wikipedia …</p></div><p class="kilde">Kilder: Natural Earth${erBy ? AtlasSprog.html(', GeoNames (CC BY 4.0), Wikidata, <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0)') : ''}</p>`);
    const til = () => Kort.til(q[2], q[3], erBy ? 26 : { h: 2.5 + q[6] * 2, m: 5, o: 5, g: 5, i: 8, t: 22, f: 4, s: 9 }[q[0]]);
    $('#zs').onclick = til; if (erBy) { $('#sur').onclick = () => tilfoej(q); $('#smin').onclick = () => mGemPunkt([q[2], q[3]], stedN(q)); }
    if (erBy) {
      fyld('svejr', mit, api('vejr', { sted: i }), d => { if (d.zone) $('#fakta').insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<dt>Klokken</dt><dd data-ur="${esc(d.zone)}">${ur(d.zone)}</dd>`); return vejrHtml(d); });
      fyld('sklima', mit, api('klima', { sted: i }), (d, el) => { klimaGraf(el, d); });
      const hoej = () => api('hoejde', { lat: q[3], lon: q[2] }).then(d => { if (mit === nr) $('#fakta').insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<dt>Højde</dt><dd>${mOver(d.h)} <small>(i centrum)</small></dd>`); }).catch(() => {});
      api('by', { sted: i }).then(d => { if (mit !== nr) return; if (!d.fundet || d.hoejde === null) hoej(); if (!d.fundet) return; const r = (n, v) => v ? AtlasSprog.skabelon`<dt>${n}</dt><dd>${v}</dd>` : '';
        const e = $('#fakta'); if (d.bef && q[5] > 0 && q[0] === 'b') $('dd', e).innerHTML = tal(d.bef) + (d.befAar ? AtlasSprog.skabelon` <small>(${d.befAar})</small>` : '');
        e.insertAdjacentHTML('beforeend', r(AtlasSprog.tekst('Område'), esc(d.region)) + r(AtlasSprog.tekst('Areal'), d.areal ? tal(d.areal, 1) + ' km²' : '') + r(AtlasSprog.tekst('Tæthed'), d.areal && d.bef ? tal(d.bef / d.areal) + ' ' + AtlasSprog.tekst('pr. km²') : '') + r(AtlasSprog.tekst('Højde over havet'), d.hoejde !== null ? tal(d.hoejde) + ' m' : '') + r(AtlasSprog.tekst('Borgmester'), esc(d.borgmester)) + r(AtlasSprog.tekst('Grundlagt'), esc(d.grundlagt.replace('f.Kr.', AtlasSprog.tekst('f.Kr.')))) + r(AtlasSprog.tekst('Hjemmeside'), d.web ? AtlasSprog.skabelon`<a href="${esc(d.web)}" target="_blank" rel="noopener">${esc(d.web.replace(/^https?:\/\/(www\.)?|\/$/g, ''))}</a>` : '')); }).catch(hoej);
    }
    fyld('swiki', mit, api('wiki', { sted: i }), wikiHtml, true);
    Kort.vaelg(null); Kort.fremhaev(q[0] === 'f' || q[0] === 's' ? q[1] : null, q[0]); Kort.maerk('btis'.includes(q[0]) ? [q[2], q[3]] : null); if (flyv) til();
    history.replaceState(null, '', '#sted=' + encodeURIComponent(q[1]) + ',' + q[2] + ',' + q[3]); document.title = AtlasSprog.sted(q) + ' – Atlas';
  }
  function visArv(i, flyv) {
    const a = arv[i]; if (!a) return; valgt = null; const be = DANSK ? a.b : a.be || a.b, wl = DANSK ? a.w : 'https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(arvNavn(a));
    vis('arv', AtlasSprog.skabelon`${a.img ? AtlasSprog.skabelon`<img class="billede" src="${esc(a.img)}?width=640" alt="${esc(arvNavn(a))}" referrerpolicy="no-referrer" style="margin:0 0 14px">` : ''}<h2>${esc(arvNavn(a))}</h2><p class="under">${{ k: AtlasSprog.tekst('Kulturarv'), n: AtlasSprog.tekst('Naturarv'), b: AtlasSprog.tekst('Kultur- og naturarv'), u: AtlasSprog.tekst('Verdensarv') }[a.t]}${a.l.length ? I + a.l.map(landLink).join(', ') : ''}</p>${be ? AtlasSprog.skabelon`<p>${esc(be[0].toUpperCase() + be.slice(1))}</p>` : ''}
      <dl>${a.aar ? AtlasSprog.skabelon`<dt>Optaget på listen</dt><dd>${a.aar}</dd>` : ''}${a.kr ? AtlasSprog.skabelon`<dt>Kriterier</dt><dd>${esc(a.kr)} <small>(i–vi er kultur, vii–x er natur)</small></dd>` : ''}<dt>Beliggenhed</dt><dd>${posT(a.x, a.y)}</dd></dl>
      <div class="knapper"><button class="knap h" id="za">Vis på kortet</button>${wl ? AtlasSprog.skabelon`<a class="knap" target="_blank" rel="noopener" href="${esc(wl)}">Wikipedia</a>` : ''}<a class="knap" target="_blank" rel="noopener" href="https://whc.unesco.org/en/list/${esc(a.whs)}">UNESCO’s side</a></div><p class="kilde">Kilder: Wikidata og Wikimedia Commons</p>`);
    const til = () => Kort.til(a.x, a.y, 16); $('#za').onclick = til; Kort.vaelg(null); Kort.fremhaev(null); Kort.maerk([a.x, a.y]); if (flyv) til();
  }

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
      ...arv.map((a, i) => ({ n: arvNavn(a), a: [a.en, a.n], t: 'arv', id: i, art: AtlasSprog.tekst('Verdensarv'), l: a.l.map(k => L[k] && L[k].n).filter(Boolean).join(', '), v: 1e4 }))];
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
  const aabn = r => r.t === 'xy' ? her(r.g, 12) : r.t === 'l' ? land(r.id) : r.t === 'arv' ? visArv(r.id, true) : sted(r.id);
  let rb = '', rk0 = '', rq = '', rant = 200;
  function register() {
    vis('register', AtlasSprog.skabelon`<h2>Navneregister</h2><p class="under">${tal(reg.length)} navne med beliggenhed</p><div class="felter"><input type="search" id="rs" placeholder="Søg i registret" value="${esc(rq)}" aria-label="Søg i registret"><select id="rk" aria-label="Kategori">${[['', AtlasSprog.tekst('Alle navne')], ['l', AtlasSprog.tekst('Lande og områder')], ['b', AtlasSprog.tekst('Byer')], ['f', AtlasSprog.tekst('Floder')], ['s', AtlasSprog.tekst('Søer')], ['h', AtlasSprog.tekst('Have og stræder')], ['t', AtlasSprog.tekst('Bjergtoppe')], ['m', AtlasSprog.tekst('Bjergkæder, ørkener og øer')], ['arv', AtlasSprog.tekst('UNESCO’s verdensarv')]].map(o => AtlasSprog.skabelon`<option value="${o[0]}"${o[0] === rk0 ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div><div class="abc">${['Alle', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...(DANSK ? 'ÆØÅ' : '')].map(b => AtlasSprog.skabelon`<button data-b="${b === 'Alle' ? '' : b}" aria-pressed="${(b === 'Alle' ? '' : b) === rb}">${esc(b === 'Alle' ? AtlasSprog.tekst(b) : b)}</button>`).join('')}</div><div class="liste" id="rl"></div>`);
    const tegn = () => {
      let a = reg; const ok = r => (!rk0 || r.t === rk0) && (!rb || (!DANSK ? bog(r.s)[0] === rb.toLowerCase() : rb === 'Å' ? /^(å|aa)/.test(r.n.toLowerCase()) : 'ÆØ'.includes(rb) ? r.n[0].toUpperCase() === rb : r.s[0] === rb.toLowerCase() && !/^(å|aa)/i.test(r.n)));
      if (rq.trim()) { const [p, q] = find(rq, ok); a = [...p, ...q]; } else a = a.filter(ok);
      $('#rl').innerHTML = AtlasSprog.skabelon`<p class="vent">${tal(a.length)} navne</p>` + a.slice(0, rant).map(r => AtlasSprog.skabelon`<button class="rk" data-r="${r.ix}"><span>${esc(r.n)}</span><small>${esc(r.art)}</small><small style="text-align:left">${esc(r.l)}</small></button>`).join('') + (a.length > rant ? AtlasSprog.html('<div class="knapper"><button class="knap" id="fl">Vis flere</button></div>') : '');
      if ($('#fl')) $('#fl').onclick = () => { rant += 400; tegn(); };
    };
    $('#rs').oninput = e => { rq = e.target.value; rant = 200; tegn(); }; $('#rk').onchange = e => { rk0 = e.target.value; rant = 200; tegn(); };
    $('.abc').onclick = e => { const b = e.target.closest('button'); if (!b) return; rb = b.dataset.b; rant = 200; $$('.abc button').forEach(q => q.setAttribute('aria-pressed', q === b)); tegn(); };
    tegn();
  }
  const sf = $('#soeg'), fl = $('#forslag'); let sv = -1, sr = [];
  const lukF = () => { fl.hidden = true; sf.setAttribute('aria-expanded', false); };
  function forslag() { const q = sf.value; if (q.trim().length < 1) return lukF(); const g = Regn.koord(q); let gaet = false; sr = bedst(q, g ? 6 : 12); if (!sr.length && !g) { sr = ligner(q); gaet = sr.length > 0; } if (g) sr.unshift({ t: 'xy', g, n: posT(...g), art: AtlasSprog.tekst('Position'), l: AtlasSprog.tekst('Hvad er der her?') }); sv = sr.length ? 0 : -1;
    fl.innerHTML = sr.length ? (gaet ? AtlasSprog.html('<p class="vent" style="padding:6px 12px 2px;margin:0">Mente du:</p>') : '') + sr.map((r, i) => AtlasSprog.skabelon`<button role="option" data-f="${i}" aria-selected="${i === sv}" tabindex="-1"><span>${esc(r.n)}</span><small>${esc(r.art)}${r.t !== 'l' ? ', ' + esc(r.l) : ''}</small></button>`).join('') : AtlasSprog.html('<p class="vent" style="padding:4px 12px">Ingen navne passer. Prøv en anden stavemåde.</p>'); fl.hidden = false; sf.setAttribute('aria-expanded', true); }
  const tag = i => { if (!sr[i]) return; lukF(); sf.value = ''; sf.blur(); aabn(sr[i]); };
  sf.oninput = forslag; sf.onfocus = forslag; sf.onblur = () => setTimeout(lukF, 180); fl.onpointerdown = e => { const b = e.target.closest('[data-f]'); if (b) { e.preventDefault(); tag(+b.dataset.f); } };
  sf.onkeydown = e => { if (e.key === 'Enter') tag(sv); else if (e.key === 'Escape') { sf.value = ''; sf.blur(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sv = Math.max(0, Math.min(sr.length - 1, sv + (e.key === 'ArrowDown' ? 1 : -1))); $$('button', fl).forEach((b, i) => { b.setAttribute('aria-selected', i === sv); if (i === sv) b.scrollIntoView({ block: 'nearest' }); }); } };

  // ================================================= rangliste, sammenligning, dagens land
  let rgV = 1, rgS = true, rgD = '';
  const temaValg = v => { const g = {}; for (const k in D.def) (g[D.def[k].g] ??= []).push(k); return Object.entries(g).map(([n, a]) => AtlasSprog.skabelon`<optgroup label="${esc(n)}">${a.map(k => AtlasSprog.skabelon`<option value="${k}"${k === v ? ' selected' : ''}>${esc(D.def[k].n)}</option>`).join('')}</optgroup>`).join(''); };
  const temaListe = v => { $('#tema').innerHTML = temaValg(D.def[v] ? v : 'EN.POP.DNST') + AtlasSprog.skabelon`<optgroup label="Politik"><option value="${ALLI}"${v === ALLI ? ' selected' : ''}>Forsvarsalliancer</option></optgroup>`; };
  const iDel = (k, d) => !d || (d === 'Norden' ? NORDEN.includes(k) : L[k].kd === d);
  function rangliste(k = husk.rang || 'AG.SRF.TOTL.K2') {
    if (!D.def[k]) k = AREAL;
    gem('rang', k);
    const a = Object.entries(D.tal[k] || {}).filter(([q]) => L[q] && (!rgS || L[q].selv) && iDel(q, rgD)).sort((p, q) => (q[1][0] - p[1][0]) * rgV), mx = Math.max(...a.map(q => Math.abs(q[1][0])));
    vis('rang', AtlasSprog.skabelon`<h2>Rangliste</h2><p class="under">${esc(D.def[k].f)}</p><div class="felter"><select id="gk" aria-label="Sortér efter">${temaValg(k)}</select><div class="to"><select id="gd" aria-label="Verdensdel"><option value="">Hele verden</option>${Object.keys(DELE).map(d => AtlasSprog.skabelon`<option value="${esc(d)}"${d === rgD ? ' selected' : ''}>${esc(AtlasSprog.tekst(d))}</option>`).join('')}</select><button class="knap" id="gv">${rgV > 0 ? AtlasSprog.tekst('Største først') : AtlasSprog.tekst('Mindste først')}</button></div><label><input type="checkbox" id="gs"${rgS ? ' checked' : ''} style="width:auto"> Kun selvstændige stater</label></div>
      <div class="liste rang">${a.map(([q, v], i) => AtlasSprog.skabelon`<button class="rk" data-land="${q}"><small>${i + 1}${DANSK ? '.' : ''}</small><span>${esc(L[q].n)}</span><span title="${esc(kildeT(k, q))}">${esc(fmt(k, v[0]))}${v[1] ? AtlasSprog.skabelon` <em class="aar">${v[1]}</em>` : ''}</span><i class="bar" style="width:${Math.max(.5, Math.abs(v[0]) / mx * 100)}%"></i></button>`).join('') || AtlasSprog.html('<p class="vent">Tallene er ikke hentet endnu. Åbn Data for at hente dem.</p>')}</div><div class="knapper"><button class="knap" id="gc">Kopiér listen</button></div><p class="kilde">Kilde: ${k === AREAL ? esc(kildeK(k)) : AtlasSprog.skabelon`<a href="${wbLink(k)}" target="_blank" rel="noopener">${esc(kildeK(k))}</a>`}. ${k === AREAL ? '' : AtlasSprog.tekst('Årstallet viser, hvor gammelt hvert tal er.')}</p>`);
    $('#gk').onchange = e => rangliste(e.target.value); $('#gd').onchange = e => { rgD = e.target.value; rangliste(k); }; $('#gv').onclick = () => { rgV = -rgV; rangliste(k); }; $('#gs').onchange = e => { rgS = e.target.checked; rangliste(k); };
    $('#gc').onclick = async e => { const t = a.map(([q, v], i) => [i + 1, L[q].n, DANSK ? String(v[0]).replace('.', ',') : String(v[0]), v[1] || ''].join('\t')).join('\n'); try { await navigator.clipboard.writeText([AtlasSprog.tekst('Nr.'), AtlasSprog.tekst('Land'), D.def[k].n, AtlasSprog.tekst('År')].join('\t') + '\n' + t); } catch { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); document.execCommand('copy'); x.remove(); } e.target.textContent = AtlasSprog.tekst('Kopieret'); };
  }
  function sammen(a = husk.sa || valgt || 'DNK', b = husk.sb || 'SWE', k = 'SP.POP.TOTL') {
    if (a === b) b = a === 'SWE' ? 'DNK' : 'SWE'; gem('sa', a); gem('sb', b); valgt = null;
    const A = L[a], B = L[b], fa = fakta(a), fb = fakta(b), C = new Intl.Collator(AtlasSprog.locale);
    const valg = v => Object.values(L).sort((p, q) => C.compare(p.n, q.n)).map(l => AtlasSprog.skabelon`<option value="${l.k}"${l.k === v ? ' selected' : ''}>${esc(l.n)}</option>`).join('');
    const r = (n, p, q) => p || q ? AtlasSprog.skabelon`<tr><td>${esc(p || '–')}</td><td>${n}</td><td>${esc(q || '–')}</td></tr>` : '', j = x => (x || []).map(AtlasSprog.tekst).join(', '), si = x => x.side ? /venstre/i.test(x.side[0]) ? AtlasSprog.tekst('Venstre side') : AtlasSprog.tekst('Højre side') : '';
    const tr = q => { const p = vaerdi(q, a), s = vaerdi(q, b); if (p === null && s === null) return ''; const m = Math.max(Math.abs(p || 0), Math.abs(s || 0)) || 1, g = p > 0 && s > 0 ? Math.max(p, s) / Math.min(p, s) : 0;
      const c = (v, st, l) => AtlasSprog.skabelon`<td class="${st ? 'st' : ''}" title="${esc(kildeT(q, l))}">${v === null ? '–' : esc(fmt(q, v, true))}${v !== null && D.tal[q][l][1] ? AtlasSprog.skabelon` <em class="aar">${D.tal[q][l][1]}</em>` : ''}<div class="bar" style="width:${v === null ? 0 : Math.max(1, Math.abs(v) / m * 100)}%"></div></td>`; return AtlasSprog.skabelon`<tr>${c(p, p > s, a)}<td>${esc(D.def[q].n)}${g >= 1.1 ? AtlasSprog.skabelon`<br><small>${tal(g, g < 10 ? 1 : 0)} gange</small>` : ''}</td>${c(s, s > p, b)}</tr>`; };
    const mit = vis('sammen', AtlasSprog.skabelon`<h2>Sammenlign lande</h2><div class="felter"><div class="to"><select id="ma" aria-label="Første land">${valg(a)}</select><select id="mb" aria-label="Andet land">${valg(b)}</select></div><button class="knap" id="mo">Byt om</button></div>
      <table class="sml"><tr><td><img src="flag/${A.i2}.svg" alt=""></td><td></td><td><img src="flag/${B.i2}.svg" alt=""></td></tr>${r(AtlasSprog.tekst('Hovedstad'), A.hs.map(byN).join(', '), B.hs.map(byN).join(', '))}${r(AtlasSprog.tekst('Verdensdel'), AtlasSprog.tekst(A.kd), AtlasSprog.tekst(B.kd))}${r(AtlasSprog.tekst('Styreform'), j(fa.form), j(fb.form))}${r(AtlasSprog.tekst('Statsoverhoved'), j(fa.stat), j(fb.stat))}${r(AtlasSprog.tekst('Sprog'), j(A.sprog), j(B.sprog))}${r(AtlasSprog.tekst('Valuta'), A.valuta.map(valutaNavn).join(', '), B.valuta.map(valutaNavn).join(', '))}${r(AtlasSprog.tekst('Kørsel i'), si(fa), si(fb))}${r(AtlasSprog.tekst('Telefonkode'), A.tlf, B.tlf)}${Object.keys(D.def).map(tr).join('')}</table>
      <h3>Udvikling</h3><div class="felter"><select id="mk" aria-label="Tal i grafen">${temaValg(k)}</select></div><div id="mg"><p class="vent">Henter udviklingen …</p></div><p class="kilde">Kilder: Verdensbanken (CC BY 4.0), Wikidata (CC0), world-countries (ODbL). Hold musen over et tal for at se dets kilde.</p>`);
    $('#ma').onchange = e => sammen(e.target.value, b, k); $('#mb').onchange = e => sammen(a, e.target.value, k); $('#mo').onclick = () => sammen(b, a, k);
    const hent = q => q === AREAL ? $('#mg').innerHTML = AtlasSprog.html('<p class="vent">Arealet er et fast tal, så der er ingen udvikling at vise.</p>') : fyld('mg', mit, Promise.all([api('historik', { land: a, k: q }), api('historik', { land: b, k: q })]), ([p, s], el) => { if ($('#mk').value === q) graf(el, [{ n: A.n, f: '#2f6db0', p: p.p }, { n: B.n, f: '#c96a0c', p: s.p }], q); });
    $('#mk').onchange = e => { k = e.target.value; $('#mg').innerHTML = AtlasSprog.html('<p class="vent">Henter udviklingen …</p>'); hent(k); }; hent(k);
  }
  function overrask(k) {                     // samme pointsystem som i Delphi-udgaven
    const l = L[k], ud = [], t = (s, p) => ud.push([p, s]), f = fakta(k), dk = k === 'DNK', gg = x => tal(x, x >= 10 ? 0 : 1);
    const R = q => { const r = rang(q, k); return r && r[1] >= 20 ? { r: r[0], n: r[1], top: r[0] <= 10, bund: r[0] > r[1] - 10, p: r[0] <= 10 ? 15 - r[0] : r[0] - r[1] + 14, v: vaerdi(q, k), d: vaerdi(q, 'DNK') } : null; };
    let a = R('AG.SRF.TOTL.K2'); if (a) { if (a.r === 1) t(AtlasSprog.saetning`${l.n} er verdens største land.`, 20); else if (a.top) t(AtlasSprog.saetning`${l.n} er verdens ${a.r}. største land.`, a.p); else if (a.bund) t(AtlasSprog.saetning`${l.n} er et af verdens mindste lande – kun ${tal(a.v)} km².`, a.p); else if (!dk && a.d) a.v > a.d * 1.5 ? t(AtlasSprog.saetning`Landet er ${gg(a.v / a.d)} gange så stort som Danmark.`, 2.5) : a.v < a.d / 1.5 ? t(AtlasSprog.saetning`Danmark er ${gg(a.d / a.v)} gange så stort som ${l.n}.`, 2.5) : t(AtlasSprog.tekst('Landet er omtrent lige så stort som Danmark.'), 3); }
    a = R('SP.POP.TOTL'); if (a) { if (a.top) t(AtlasSprog.id === 'en' ? (a.r === 1 ? `The country has the world's largest population: ${mia(a.v)} inhabitants.` : `The country ranks ${a.r} in the world by population, with ${mia(a.v)} inhabitants.`) : `Landet har verdens ${a.r === 1 ? '' : a.r + '. '}største befolkning: ${mia(a.v)} indbyggere.`, a.p); else if (a.bund) t(AtlasSprog.saetning`Der bor kun ${tal(a.v)} mennesker i hele landet.`, a.p); else if (!dk) a.v > a.d * 1.5 ? t(AtlasSprog.saetning`Der bor ${gg(a.v / a.d)} gange så mange mennesker som i Danmark.`, 2) : a.v < a.d / 1.5 ? t(AtlasSprog.saetning`Der bor ${mia(a.v)} mennesker – det er ${tal(a.v / a.d * 100)} % af Danmarks befolkning.`, 2) : t(AtlasSprog.saetning`Der bor omtrent lige så mange mennesker som i Danmark (${mia(a.v)}).`, 3); }
    a = R('EN.POP.DNST'); if (a && a.top) t(AtlasSprog.saetning`Et af verdens tættest befolkede lande med ${tal(a.v)} indbyggere pr. km².`, a.p); else if (a && a.bund) t(AtlasSprog.saetning`Et af verdens tyndest befolkede lande – kun ${tal(a.v, 1)} indbyggere pr. km².`, a.p);
    a = R('SP.DYN.LE00.IN'); if (a) { if (a.top) t(AtlasSprog.saetning`Man lever blandt de længste i verden: ${tal(a.v, 1)} år i gennemsnit.`, a.p); else if (a.bund) t(AtlasSprog.saetning`Middellevetiden er kun ${tal(a.v, 1)} år – blandt de laveste i verden.`, a.p); else if (!dk && a.d && Math.abs(a.v - a.d) >= 5) t(AtlasSprog.saetning`Man lever i gennemsnit ${tal(Math.abs(a.v - a.d))} år ${a.v > a.d ? AtlasSprog.tekst('længere') : AtlasSprog.tekst('kortere')} end i Danmark.`, 3); }
    a = R('NY.GDP.PCAP.CD'); if (a && a.top) t(AtlasSprog.saetning`Et af verdens rigeste lande: BNP pr. indbygger er ${tal(a.v)} $.`, a.p); else if (a && a.bund) t(AtlasSprog.saetning`Et af verdens fattigste lande: BNP pr. indbygger er kun ${tal(a.v)} $.`, a.p);
    a = R('SP.DYN.TFRT.IN'); if (a && a.top) t(AtlasSprog.saetning`Kvinder får i gennemsnit ${tal(a.v, 1)} børn – et af verdens højeste fødselstal.`, a.p); else if (a && a.bund) t(AtlasSprog.saetning`Kvinder får i gennemsnit kun ${tal(a.v, 2)} børn – et af verdens laveste fødselstal.`, a.p);
    a = R('AG.LND.FRST.ZS'); if (a && a.top) t(AtlasSprog.saetning`Skov dækker hele ${tal(a.v)} % af landet.`, a.p); else if (a && a.v < 1) t(AtlasSprog.tekst('Der er næsten ingen skov – under 1 % af landet.'), 7);
    a = vaerdi('SP.URB.TOTL.IN.ZS', k); if (a >= 98) t(AtlasSprog.saetning`Næsten alle bor i byer (${tal(a)} %).`, 6); else if (a && a <= 20) t(AtlasSprog.saetning`Kun ${tal(a)} % af befolkningen bor i byer.`, 6);
    const n = l.naboer.length; if (!n) t(AtlasSprog.tekst('Landet har ingen landegrænser til andre lande.'), 5); else if (n >= 8) t(AtlasSprog.saetning`Landet grænser op til hele ${n} lande.`, n - 4); else if (n === 1) t(AtlasSprog.saetning`Landet grænser kun op til ét andet land: ${L[l.naboer[0]].n}.`, 6);
    if (l.sprog.length >= 3) t(AtlasSprog.saetning`Landet har ${l.sprog.length} officielle sprog: ${l.sprog.map(AtlasSprog.tekst).join(', ')}.`, 4 + Math.min(10, l.sprog.length) / 2); if (f.side && /venstre/i.test(f.side[0])) t(AtlasSprog.tekst('Her kører man i venstre side af vejen.'), 3.5);
    const h = hovedby(k), st = S.filter(q => q[0] === 'b' && q[4] === k).sort((p, q) => q[5] - p[5])[0]; if (h && st && st !== h && st[5] > h[5] * 1.2) t(AtlasSprog.saetning`Hovedstaden ${AtlasSprog.sted(h)} er ikke landets største by – det er ${AtlasSprog.sted(st)}.`, 8);
    if (arv.length) { const c = arv.filter(q => q.l.includes(k)).length; c >= 20 ? t(AtlasSprog.saetning`Landet har hele ${c} steder på UNESCO’s verdensarvsliste.`, 7) : c ? t(AtlasSprog.saetning`Landet har ${c} ${c === 1 ? AtlasSprog.tekst('sted') : AtlasSprog.tekst('steder')} på UNESCO’s verdensarvsliste.`, 1.5) : t(AtlasSprog.tekst('Landet har ingen steder på UNESCO’s verdensarvsliste.'), 2); }
    if (f.top) t(AtlasSprog.saetning`Højeste punkt: ${f.top[0]}${f.top[1] ? ` (${tal(f.top[1])} m)` : ''}.`, 1);
    return ud.sort((p, q) => q[0] - p[0]).slice(0, 6).map(q => q[1]);
  }
  function dagens(spring = 0) {
    const a = Object.values(L).filter(l => l.selv && l.f).sort((p, q) => p.k < q.k ? -1 : 1), nu = new Date(), dag = Math.round((Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate()) - Date.UTC(2000, 0, 1)) / 864e5) + spring, l = a[dag * 7919 % a.length];
    vindue(AtlasSprog.skabelon`<div class="dtop"><img src="flag/${l.i2}.svg" alt=""><div><p>${spring ? AtlasSprog.tekst('Et andet land') : AtlasSprog.tekst('Dagens land,') + ' ' + nu.toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'long' })}</p><h2>${esc(l.n)}</h2></div></div><div class="dbund"><ul>${overrask(l.k).map(t => AtlasSprog.skabelon`<li>${esc(t)}</li>`).join('')}</ul><div class="knapper"><button class="knap h" id="dv">Vis landet</button><button class="knap" id="da">Et andet land</button></div><label><input type="checkbox" id="ds"${husk.dagens === false ? '' : ' checked'}> Vis Dagens land, når atlasset åbnes</label></div>`);
    $('#dv').onclick = () => { vin.close(); land(l.k); }; $('#da').onclick = () => dagens(spring + 1); $('#ds').onchange = e => gem('dagens', e.target.checked);
  }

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
  const ALLI = 'ALLIANCER';
  function stil(s, k = $('#tema').value) {
    if (s !== 'historisk' && hi) { Kort.v.stil = s; hSlut(); } const nyH = s === 'historisk' && !hi; Kort.v.stil = s; if (nyH) hStart(); gem('stil', s); $$('#stil button').forEach(b => b.setAttribute('aria-pressed', b.dataset.stil === s)); $('#tema').hidden = $('#rejs').hidden = s !== 'tema'; if (s !== 'tema' && rejse) rejsSlut(); const f = $('#forklaring'); f.hidden = s !== 'tema'; $('#kvalg').hidden = s !== 'klima'; f.classList.toggle('zoner', s === 'klima' || s === 'tema' && k === ALLI); if (visning === 'alliance' && !(s === 'tema' && k === ALLI)) luk(); if (s === 'klima') return zKort($('#kvalg').value); if (visning === 'klima') luk();
    if (s !== 'tema') return Kort.bestil(); gem('tema', k); if (k === ALLI) { $('#rejs').hidden = true; if (rejse) rejsSlut(); return aKort(); } if (rejse) return rejse.k === k ? rejsTegn() : rejs(k);
    const a = Object.entries(D.tal[k] || {}).filter(([q]) => L[q] && L[q].f && (!fok || fok.has(q))).map(q => q[1][0]).sort((p, q) => p - q);
    temaFarver(k, a, q => vaerdi(k, q), kildeK(k) + (t => t ? ', ' + t : '')(aarSpan(Object.entries(D.tal[k] || {}).filter(([q]) => L[q] && (!fok || fok.has(q))).map(q => q[1]))));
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
  // På telefoner flytter knapperne ind under Lag, så de ikke dækker kortet
  const smal = matchMedia('(max-width:760px)'), pladsKnapper = () => { const l = ['dag', 'vejr', 'tid', 'stroem', 'uro'].map(i => $('#' + i)); if (smal.matches) $('#lagboks>div').prepend(...l); else $('#lagboks').before(...l); }; pladsKnapper(); smal.addEventListener('change', pladsKnapper);
  $('#lagboks').addEventListener('click', e => { if (e.target.closest('.kn')) $('#lagboks').open = false; });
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
    const l = [['flag', AtlasSprog.tekst('Flagtavlen'), AtlasSprog.tekst('Alle verdens flag på ét opslag'), 'F'], ['opd', AtlasSprog.tekst('De store opdagelsesrejser'), AtlasSprog.tekst('Følg Columbus, Magellan, Bering og de andre'), 'U'], ['bf', AtlasSprog.tekst('Bjerge og floder'), AtlasSprog.tekst('Side om side efter højde og længde'), 'B'], ['kl', AtlasSprog.tekst('Klimazoner og plantebælter'), AtlasSprog.tekst('De farvede kort fra skoleatlasset'), 'C'], ['st', AtlasSprog.tekst('Havstrømme'), AtlasSprog.tekst('Varme strømme i rødt, kolde i blåt'), 'O'], ['al', AtlasSprog.tekst('Forsvarsalliancer'), AtlasSprog.tekst('NATO og andre aftaler'), ''], ['hi', AtlasSprog.tekst('Historisk atlas'), AtlasSprog.tekst('Verdens grænser gennem tiden'), 'H']];
    vis('klassikere', AtlasSprog.skabelon`<h2>Klassikere</h2><p class="tekst">Opslagene fra de gode gamle atlas.</p><div class="klas">${l.map(q => AtlasSprog.skabelon`<button data-kla="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span>${q[3] ? AtlasSprog.skabelon`<kbd>${q[3]}</kbd>` : ''}</button>`).join('')}</div>`);
    const f = { flag: flagtavle, opd: () => opdagelser(), bf: tavle, kl: () => { luk(); if (Kort.v.stil !== 'klima') stil('klima'); }, st: () => strPaa ? strPanel() : strSkift(true), al: () => { $('#tema').value = ALLI; stil('tema', ALLI); aPanel(); }, hi: () => { luk(); if (!hi) stil('historisk'); } }; $$('[data-kla]', ind).forEach(b => b.onclick = f[b.dataset.kla]);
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
  const rejsSkift = () => { if (rejse) { rejsSlut(); stil('tema'); } else { if ($('#tema').value === ALLI) $('#tema').value = 'SP.DYN.LE00.IN'; if (Kort.v.stil !== 'tema' || visning === 'alliance') stil('tema'); rejs($('#tema').value); } };
  $('#rejs').onclick = $('#rluk').onclick = rejsSkift; $('#rspil').onclick = rejsSpil; $('#rskyd').oninput = e => { rejsStop(); rejsAar(+e.target.value); }; $('#rfart').onchange = () => { if (rTid) { rejsStop(); rejsSpil(); } };

  // ================================================= dag og nat
  let dTid = null;                           // null = lige nu
  const isoDag = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function dagVis() {
    const d = dTid || new Date(), s = Kort.solen(d); Kort.tid(dTid);
    $('#dkl').textContent = d.toLocaleTimeString(AtlasSprog.locale, { hour: '2-digit', minute: '2-digit' }); $('#dst').textContent = dTid ? AtlasSprog.tekst('din tid') : AtlasSprog.tekst('lige nu'); $('#dsk').value = d.getHours() * 60 + d.getMinutes(); $('#ddt').value = isoDag(d); $('#dnu').disabled = !dTid; $('#dso').textContent = posT(...s);
  }
  function dag(t = !Kort.lag.dag) {
    Kort.lag.dag = t; dTid = tzLag && tFlyt ? tzNu() : null; gem('lag', { ...Kort.lag }); $('#dag').setAttribute('aria-pressed', t); const b = $('#dagboks'); b.hidden = !t; if (!t) { b.innerHTML = ''; return Kort.tid(null); }
    b.innerHTML = AtlasSprog.skabelon`<b><span id="dkl"></span> <small id="dst" style="font:13px 'Segoe UI',system-ui,sans-serif;color:var(--svag)"></small></b><input type="range" id="dsk" min="0" max="1439" step="5" aria-label="Klokkeslæt"><div class="rk1"><input type="date" id="ddt" aria-label="Dato"><button class="knap" id="dnu">Lige nu</button></div><p><i style="background:#ffd23c"></i>Her står solen op</p><p><i style="background:#ff7a3c"></i>Her går solen ned</p><p>Solen står lodret over <span id="dso"></span></p>`;
    const saet = () => { const [a, m, g] = $('#ddt').value.split('-').map(Number), k = +$('#dsk').value; if (!a) return; dTid = new Date(a, m - 1, g, Math.floor(k / 60), k % 60); dagVis(); };
    $('#dsk').oninput = saet; $('#ddt').onchange = saet; $('#dnu').onclick = () => { dTid = null; dagVis(); }; dagVis();
  }
  $('#dag').onclick = () => dag(); setInterval(() => { if (Kort.lag.dag && !dTid && $('#dkl')) dagVis(); }, 20000);

  // ================================================= jordskælv og vulkaner
  let uro = null, uTid = 0;                  // {s, v, p: vis?, per, skaelv, vulk, fejl}
  const RETNING = { N: 'nord', S: 'syd', E: AtlasSprog.tekst('øst'), W: 'vest', NE: AtlasSprog.tekst('nordøst'), NW: 'nordvest', SE: AtlasSprog.tekst('sydøst'), SW: 'sydvest', NNE: AtlasSprog.tekst('nordnordøst'), ENE: AtlasSprog.tekst('østnordøst'), ESE: AtlasSprog.tekst('østsydøst'), SSE: AtlasSprog.tekst('sydsydøst'), SSW: 'sydsydvest', WSW: 'vestsydvest', WNW: 'vestnordvest', NNW: 'nordnordvest' };
  let enDa = null;
  const landDa = t => { enDa ??= Object.fromEntries(Object.values(L).map(l => [l.en.toLowerCase(), l.n])); return enDa[t.toLowerCase()] || { CA: 'Californien', California: 'Californien', 'U.S. Virgin Islands': AtlasSprog.tekst('De Amerikanske Jomfruøer'), 'Burma (Myanmar)': 'Myanmar', 'Russia': 'Rusland' }[t] || t; };
  function stedDa(s) {
    if (AtlasSprog.id === 'en') return s;
    let m = /^(\d+) km ([NSEW]{1,3}) of (.+)$/.exec(s), foran = ''; if (m) { foran = AtlasSprog.saetning`${m[1]} km ${AtlasSprog.tekst(RETNING[m[2]] || m[2])} for `; s = m[3]; }
    const i = s.lastIndexOf(', '); s = i > 0 ? s.slice(0, i) + ', ' + landDa(s.slice(i + 2)) : landDa(s);
    if (!m) for (const [a, b] of [[/^near the (?:\w+ )?coast of /i, AtlasSprog.tekst('Ved kysten af ')], [/^off the (?:\w+ )?coast of /i, AtlasSprog.tekst('Ud for kysten af ')], [/^south of /i, AtlasSprog.tekst('Syd for ')], [/^north of /i, AtlasSprog.tekst('Nord for ')], [/^east of /i, AtlasSprog.tekst('Øst for ')], [/^west of /i, AtlasSprog.tekst('Vest for ')], [/^southeast of /i, AtlasSprog.tekst('Sydøst for ')], [/^southwest of /i, AtlasSprog.tekst('Sydvest for ')], [/^northeast of /i, AtlasSprog.tekst('Nordøst for ')], [/^northwest of /i, AtlasSprog.tekst('Nordvest for ')], [/^(.*) region$/i, AtlasSprog.tekst('Området ved $1')], [/the /g, '']]) s = s.replace(a, b);
    return foran + s;
  }
  const siden = t => { const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)); return m < 60 ? AtlasSprog.saetning`for ${m} min. siden` : m < 1440 ? AtlasSprog.saetning`for ${Math.round(m / 60)} ${Math.round(m / 60) === 1 ? AtlasSprog.tekst('time') : AtlasSprog.tekst('timer')} siden` : AtlasSprog.saetning`for ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? AtlasSprog.tekst('dag') : AtlasSprog.tekst('dage')} siden`; };
  const sFarve = t => { const a = Date.now() / 1000 - t; return a < 3600 ? '#f08a94' : a < 86400 ? '#f9b368' : '#f8dc6c'; };
  const styrke = m => m >= 8 ? AtlasSprog.tekst('Meget voldsomt skælv') : m >= 7 ? AtlasSprog.tekst('Voldsomt skælv') : m >= 6 ? AtlasSprog.tekst('Kraftigt skælv') : m >= 5 ? AtlasSprog.tekst('Moderat skælv') : m >= 4 ? AtlasSprog.tekst('Let skælv') : AtlasSprog.tekst('Svagt skælv');
  const uAar = w => w.aar === null ? AtlasSprog.tekst('Ukendt') : w.aar < 0 ? tal(-w.aar) + ' ' + AtlasSprog.tekst('f.Kr.') : String(w.aar);
  const VT = { stratovolcano: AtlasSprog.tekst('Stratovulkan'), shield: AtlasSprog.tekst('Skjoldvulkan'), caldera: AtlasSprog.tekst('Caldera'), submarine: AtlasSprog.tekst('Undersøisk vulkan'), 'volcanic field': AtlasSprog.tekst('Vulkanfelt'), 'pyroclastic cone': AtlasSprog.tekst('Slaggekegle'), 'lava dome': AtlasSprog.tekst('Lavadom'), 'fissure vent': AtlasSprog.tekst('Spaltevulkan'), complex: AtlasSprog.tekst('Sammensat vulkan'), compound: AtlasSprog.tekst('Sammensat vulkan'), cone: AtlasSprog.tekst('Vulkankegle'), 'crater rows': AtlasSprog.tekst('Kraterrække'), maar: AtlasSprog.tekst('Maar'), 'tuff cone': AtlasSprog.tekst('Tufkegle'), 'tuff ring': AtlasSprog.tekst('Tufring'), subglacial: AtlasSprog.tekst('Vulkan under is'), 'explosion crater': AtlasSprog.tekst('Eksplosionskrater'), cluster: AtlasSprog.tekst('Vulkangruppe') };
  const vType = t => VT[t.toLowerCase().replace(/\((s|es)\)/g, '').replace(/s$/, '').trim()] || VT[t.toLowerCase().replace(/\((s|es)\)/g, '').trim()] || t;
  const vLand = t => t.split('-').map(q => landDa(q.trim())).join(' ' + AtlasSprog.tekst('og') + ' ');
  const uKort = () => Kort.uro(uro && { s: uro.s, v: uro.v, p: uro.p, skaelv: uro.skaelv, vulk: uro.vulk });
  async function uHent(hvad) {
    const mig = uro; if (!mig) return;
    const s = api('skaelv', { p: mig.per }).then(d => { mig.skaelv = d.l.sort((a, b) => b.m - a.m); mig.sTid = d.hentet; mig.sGl = d.gammel; mig.sFejl = ''; }).catch(e => { mig.sFejl = e.message; });
    const w = hvad === 's' ? 0 : api('vulkaner').then(d => { mig.vulk = d.l.map(q => ({ ...q, akt: d.a[q.nr] })).sort((a, b) => !!b.akt - !!a.akt || (b.aar ?? -9e9) - (a.aar ?? -9e9)); mig.vUkendt = d.ukendt; mig.vFejl = ''; }).catch(e => { mig.vFejl = e.message; });
    await Promise.all([s, w]); mig.klar = true; if (uro === mig) { uKort(); if (visning === 'uro') uroPanel(true); }
  }
  function uroPanel(bliv) {
    const st = bliv ? ind.scrollTop : 0, u = uro, a = [...u.skaelv].sort((p, q) => q.t - p.t), ak = u.vulk.filter(q => q.akt), fl = u.flere ? 400 : 12;
    vis('uro', AtlasSprog.skabelon`<h2>Jordskælv og vulkaner</h2><p class="under">${u.sTid ? AtlasSprog.saetning`Jordskælv hentet kl. ${new Date(u.sTid * 1000).toLocaleTimeString(AtlasSprog.locale, { hour: '2-digit', minute: '2-digit' })}. Hentes igen hvert 5. minut.` : AtlasSprog.tekst('Henter de nyeste tal …')}</p>
      <div class="flueben">${[['s', AtlasSprog.tekst('Jordskælv')], ['v', AtlasSprog.tekst('Vulkaner')], ['p', AtlasSprog.tekst('Pladegrænser')]].map(q => AtlasSprog.skabelon`<label><input type="checkbox" data-u="${q[0]}"${u[q[0]] ? ' checked' : ''}>${q[1]}</label>`).join('')}</div>
      <div class="felter"><select id="uper" aria-label="Jordskælv i perioden">${[['dag', AtlasSprog.tekst('Seneste døgn, styrke 2,5 og op')], ['uge', AtlasSprog.tekst('Seneste uge, styrke 4,5 og op')], ['maaned', AtlasSprog.tekst('Seneste måned, styrke 4,5 og op')]].map(q => AtlasSprog.skabelon`<option value="${q[0]}"${q[0] === u.per ? ' selected' : ''}>${q[1]}</option>`).join('')}</select></div>
      ${u.sFejl ? AtlasSprog.skabelon`<div class="besked">Jordskælvene kunne ikke hentes: ${esc(u.sFejl)}</div>` : ''}${u.sGl ? AtlasSprog.html('<div class="besked">USGS svarer ikke lige nu. Du ser de senest hentede skælv.</div>') : ''}${u.vFejl ? AtlasSprog.skabelon`<div class="besked">Vulkanerne kunne ikke hentes: ${esc(u.vFejl)}</div>` : ''}${u.vUkendt ? AtlasSprog.html('<div class="besked">Kilderne til aktive vulkaner svarer ikke, så ingen er vist som aktive.</div>') : ''}
      <div class="nogle"><i style="background:#d0021b"></i>Skælv den seneste time<i style="background:#f5820b"></i>Skælv det seneste døgn<i style="background:#f7cf2e"></i>Ældre skælv<i class="tk" style="background:#d0021b"></i>Vulkan i udbrud eller uro<i class="tk" style="background:#a8541c"></i>Udbrud siden år 1900<i class="tk" style="background:#8b8178"></i>Andre vulkaner (zoom ind)<i class="st"></i>Grænse mellem jordens plader</div>
      ${a.length ? AtlasSprog.skabelon`<h3>${tal(a.length)} jordskælv</h3><p class="under">Det kraftigste var ${tal(u.skaelv[0].m, 1)}: <button class="link" data-skaelv="${esc(u.skaelv[0].id)}">${esc(stedDa(u.skaelv[0].s))}</button></p><div class="liste uroliste">${a.slice(0, fl).map(q => AtlasSprog.skabelon`<button class="rk" data-skaelv="${esc(q.id)}"><span class="mag" style="background:${sFarve(q.t)}">${q.m.toLocaleString(AtlasSprog.locale, { minimumFractionDigits: 1 })}</span><span>${esc(stedDa(q.s))}</span><small>${siden(q.t)}, ${tal(q.d)} km nede</small></button>`).join('')}</div>${a.length > fl ? AtlasSprog.html('<div class="knapper"><button class="knap" id="ufl">Vis alle</button></div>') : ''}` : u.klar && !u.sFejl ? AtlasSprog.html('<p>Ingen skælv i perioden.</p>') : ''}
      ${ak.length ? AtlasSprog.skabelon`<h3>${ak.length} aktive vulkaner</h3><div class="liste">${ak.sort((p, q) => p.n.localeCompare(q.n, AtlasSprog.locale)).map(q => AtlasSprog.skabelon`<button class="rk" data-vulkan="${q.nr}"><span>${esc(q.n)}</span><small>${esc(vLand(q.l))}</small></button>`).join('')}</div>` : ''}
      <p class="kilde">Kilder: USGS, Smithsonian Global Volcanism Program, NASA EONET. Pladegrænser: Peter Bird, Hugo Ahlenius og Nordpil (ODC-By). Atlas er ikke et varslingssystem.</p>`);
    if (bliv) ind.scrollTop = st;
    $$('[data-u]', ind).forEach(i => i.onchange = () => { u[i.dataset.u] = i.checked; gem('uro', { s: u.s, v: u.v, p: u.p, per: u.per }); uKort(); });
    $('#uper').onchange = e => { u.per = e.target.value; gem('uro', { s: u.s, v: u.v, p: u.p, per: u.per }); uHent('s'); }; if ($('#ufl')) $('#ufl').onclick = () => { u.flere = true; uroPanel(true); };
  }
  function uroSkift(t = !uro) {
    clearInterval(uTid); $('#uro').setAttribute('aria-pressed', t);
    if (!t) { uro = null; Kort.uro(null); if (['uro', 'skaelv', 'vulkan'].includes(visning)) luk(); return; }
    uro = { s: true, v: true, p: true, per: 'dag', ...husk.uro, skaelv: [], vulk: [] }; Kort.maerk(null); uKort(); uroPanel(); uHent(); uTid = setInterval(() => { if (!document.hidden) uHent('s'); }, 3e5);
  }
  const tilUro = AtlasSprog.html('<button class="knap" data-tiluro="1">Tilbage til listen</button>');
  function skaelv(id, flyv) {
    const q = uro && uro.skaelv.find(p => p.id === id); if (!q) return; valgt = null;
    const naer = S.filter(b => b[0] === 'b' && b[5] >= 50000 && Math.abs(b[3] - q.y) < 12).map(b => [Kort.km([b[2], b[3]], [q.x, q.y]), b]).sort((a, b) => a[0] - b[0]).slice(0, 3).filter(b => b[0] < 1000);
    vis('skaelv', AtlasSprog.skabelon`<h2>${q.m.toLocaleString(AtlasSprog.locale, { minimumFractionDigits: 1 })} ${styrke(q.m).toLowerCase()}</h2><p class="under">${esc(stedDa(q.s))}</p><dl><dt>Tidspunkt</dt><dd>${new Date(q.t * 1000).toLocaleString(AtlasSprog.locale, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} <small>(din tid, ${siden(q.t)})</small></dd><dt>Dybde</dt><dd>${tal(q.d)} km <small>(${q.d < 70 ? AtlasSprog.tekst('nær overfladen') : q.d < 300 ? AtlasSprog.tekst('middeldybt') : AtlasSprog.tekst('dybt')})</small></dd><dt>Beliggenhed</dt><dd>${posT(q.x, q.y)}</dd>${q.f ? AtlasSprog.skabelon`<dt>Mærket af</dt><dd>${tal(q.f)} ${q.f === 1 ? AtlasSprog.tekst('person har') : AtlasSprog.tekst('personer har')} meldt det til USGS</dd>` : ''}${q.a ? AtlasSprog.skabelon`<dt>USGS’ skadesskøn</dt><dd>${{ green: AtlasSprog.tekst('Grøn: få eller ingen skader ventet'), yellow: AtlasSprog.tekst('Gul: nogle skader mulige'), orange: AtlasSprog.tekst('Orange: betydelige skader sandsynlige'), red: AtlasSprog.tekst('Rød: omfattende skader sandsynlige') }[q.a] || esc(q.a)}</dd>` : ''}</dl>
      ${q.ts ? AtlasSprog.html('<div class="besked">USGS henviser til tsunamivarslingen for dette skælv. Det betyder ikke nødvendigvis, at der er en tsunami. Se <a href="https://www.tsunami.gov" target="_blank" rel="noopener">tsunami.gov</a> og de lokale myndigheder.</div>') : ''}
      <div class="knapper"><button class="knap h" id="zu">Vis på kortet</button><a class="knap" href="${esc(q.u)}" target="_blank" rel="noopener">Detaljer hos USGS</a>${tilUro}</div>${naer.length ? AtlasSprog.skabelon`<h3>Nærmeste større byer</h3><div class="liste">${naer.map(([d, b]) => AtlasSprog.skabelon`<button class="rk" data-sted="${b.i}"><span>${esc(stedN(b))}</span><small>${tal(d)} km væk</small></button>`).join('')}</div>` : ''}<p class="kilde">Kilde: USGS. Tallene kan blive rettet i timerne efter et skælv.</p>`);
    const til = () => Kort.til(q.x, q.y, 8); $('#zu').onclick = til; Kort.vaelg(null); Kort.fremhaev(null); Kort.maerk([q.x, q.y]); if (flyv) til();
  }
  function vulkan(nr1, flyv) {
    const w = uro && uro.vulk.find(q => q.nr === nr1); if (!w) return; valgt = null;
    const mit = vis('vulkan', AtlasSprog.skabelon`<h2>${esc(w.n)}</h2><p class="under">${esc(vType(w.t))}${I}${esc(vLand(w.l))}</p>${w.akt ? AtlasSprog.skabelon`<div class="besked" style="border-color:#d0021b">${w.akt.k === 'uge' ? AtlasSprog.saetning`${w.akt.ny ? AtlasSprog.tekst('Ny aktivitet') : AtlasSprog.tekst('Fortsat aktivitet')} ifølge Smithsonians seneste ugerapport` : AtlasSprog.tekst('Åbent udbrud på NASA’s liste, senest registreret der')}${w.akt.d ? ` (${new Date(w.akt.d + 'T12:00').toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'long', year: 'numeric' })})` : ''}.</div>` : ''}<dl><dt>Højde</dt><dd>${w.h < 0 ? AtlasSprog.saetning`${tal(-w.h)} m under havet` : tal(w.h) + ' m'}</dd><dt>Seneste kendte udbrud</dt><dd>${uAar(w)}</dd><dt>Beliggenhed</dt><dd>${posT(w.x, w.y)}</dd></dl><div class="knapper"><button class="knap h" id="zu">Vis på kortet</button><a class="knap" href="https://volcano.si.edu/volcano.cfm?vn=${w.nr}" target="_blank" rel="noopener">Mere hos Smithsonian</a>${tilUro}</div><div id="vwiki"><p class="vent">Henter fra Wikipedia …</p></div><p class="kilde">Kilde: Smithsonian Institution, Global Volcanism Program</p>`);
    fyld('vwiki', mit, api('wiki', { vulkan: w.nr }), wikiHtml, true);
    const til = () => Kort.til(w.x, w.y, 14); $('#zu').onclick = til; Kort.vaelg(null); Kort.fremhaev(null); Kort.maerk([w.x, w.y]); if (flyv) til();
  }
  $('#uro').onclick = () => uroSkift();
  ind.addEventListener('click', e => { const b = e.target.closest('[data-skaelv],[data-vulkan],[data-tiluro]'); if (!b || !uro) return; if (b.dataset.skaelv) skaelv(b.dataset.skaelv, true); else if (b.dataset.vulkan) vulkan(+b.dataset.vulkan, true); else { Kort.maerk(null); uroPanel(); } });

  // ================================================= tidszoner
  let tzF = null, tzLag = false, tFlyt = 0;  // tFlyt: minutter i forhold til nu
  const MIN = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Copenhagen', TZF = ['#f6b8b0', '#f9dc9a', '#bfe0a8', '#a9d8dc', '#b9c3ef', '#dfb8e4'];
  const tzNu = () => new Date(Date.now() + tFlyt * 6e4), dtf = {};
  // Browserens egen tidszonedatabase giver forskellen til UTC, så sommertid altid er rigtig.
  function utc(z, d = tzNu()) {
    if (/^HAV/.test(z)) return +z.slice(3) * 60;
    try { const f = dtf[z] ??= new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }), p = {}; for (const q of f.formatToParts(d)) p[q.type] = +q.value; return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(d / 6e4) * 6e4) / 6e4); } catch { return 0; }
  }
  const lok = (z, d = tzNu()) => new Date(d.getTime() + utc(z, d) * 6e4);     // læses med getUTC…
  const to2 = n => String(n).padStart(2, '0'), kl = (z, d) => { const t = lok(z, d); return to2(t.getUTCHours()) + (DANSK ? '.' : ':') + to2(t.getUTCMinutes()); };
  const uT = m => 'UTC' + (m < 0 ? '−' : '+') + Math.floor(Math.abs(m) / 60) + (m % 60 ? ':' + to2(Math.abs(m) % 60) : '');
  const varighed = m => { const t = Math.floor(m / 60), r = m % 60; return [t ? `${t} ${t === 1 ? AtlasSprog.tekst('time') : AtlasSprog.tekst('timer')}` : '', r ? `${r} min.` : ''].filter(Boolean).join(' ' + AtlasSprog.tekst('og') + ' '); };
  const forskel = z => { const m = utc(z) - utc(MIN); return m ? m > 0 ? AtlasSprog.saetning`${varighed(m)} foran dig` : AtlasSprog.saetning`${varighed(-m)} efter dig` : AtlasSprog.tekst('samme tid som dig'); };
  const dagN = z => { const f = (Math.floor(lok(z) / 864e5) - Math.floor(lok(MIN) / 864e5)); return f > 0 ? AtlasSprog.tekst('i morgen') : f < 0 ? AtlasSprog.tekst('i går') : ''; };
  function skift(z) {                         // næste skift mellem sommer- og vintertid
    let a = Date.now(), o = utc(z, new Date(a)); for (let i = 1; i <= 366; i++) { const b = a + 864e5; if (utc(z, new Date(b)) !== o) { let l = a, h = b; while (h - l > 6e4) { const m = (l + h) / 2; utc(z, new Date(m)) === o ? l = m : h = m; } return { d: new Date(l - 6e4), f: utc(z, new Date(h)) - o }; } a = b; } return null;
  }
  const tzVedPunkt = g => { for (const [a, b] of [[0, 0], [.15, 0], [-.15, 0], [0, .15], [0, -.15]]) { const z = Kort.tzVed(tzF, [g[0] + a, g[1] + b]); if (z) return z; } return null; };
  const byZone = q => q.tz ??= tzVedPunkt([q[2], q[3]]) || naerZone(q[4]) || 'HAV' + Math.round(q[2] / 15);
  const tzKlar = async () => { tzF ??= await Kort.tzHent(); };
  const ure = () => husk.ure || (husk.ure = [['København', 'Europe/Copenhagen'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['New Delhi', 'Asia/Kolkata'], ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney']]);
  const tzKort = () => Kort.tz(tzLag ? { f: tzF, farve: z => { const m = utc(z); return [TZF[((Math.floor(m / 60) % 6) + 6) % 6], m % 60 !== 0]; }, by: q => kl(byZone(q)), hav: i => [kl('HAV' + i), i ? (i > 0 ? '+' : '−') + Math.abs(i) : 'UTC'] } : null);
  const tidAendret = () => { tzKort(); if (Kort.lag.dag) { dTid = tFlyt ? tzNu() : null; dagVis(); } };
  function urHtml([n, z], i) {
    const mid = new Date(tzNu()); mid.setHours(0, 0, 0, 0); const nu = (tzNu() - mid) / 864e5; let c = '';
    for (let t = 0; t < 24; t++) { const h = lok(z, new Date(mid.getTime() + t * 36e5)).getUTCHours(); c += AtlasSprog.skabelon`<i class="${h >= 8 && h < 17 ? 'a' : h >= 7 && h < 22 ? 'k' : ''}">${h}</i>`; }
    const dn = dagN(z); return AtlasSprog.skabelon`<div class="ur"><div class="l1"><span>${esc(byN(n))}</span><small>${forskel(z)}</small><b>${kl(z)}</b><button class="fj" data-fjern="${i}" aria-label="Fjern ${esc(byN(n))}">×</button></div>${dn ? AtlasSprog.skabelon`<small>${dn}, ${lok(z).toLocaleDateString(AtlasSprog.locale, { weekday: 'long', timeZone: 'UTC' })}</small>` : ''}<button class="strip" data-strip aria-label="Vælg tidspunkt for ${esc(byN(n))}">${c}<u style="left:${nu * 100}%"></u></button></div>`;
  }
  function tidRaekker() { if (!$('#ture')) return; $('#ture').innerHTML = ure().map(urHtml).join('') || AtlasSprog.html('<p class="vent">Du har ingen ure. Tilføj en by herunder.</p>'); $('#tkl').textContent = kl(MIN); $('#tdag').textContent = tzNu().toLocaleDateString(AtlasSprog.locale, { weekday: 'long', day: 'numeric', month: 'long' }) + (tFlyt ? '' : ', ' + AtlasSprog.tekst('lige nu')); $('#tnu').disabled = !tFlyt; $('#tsk').value = tFlyt; }
  function tidPanel() {
    const s = skift(MIN);
    vis('tid', AtlasSprog.skabelon`<h2>Tidszoner</h2><p class="under">Din tid</p><p class="stort" id="tkl"></p><p class="under" id="tdag" style="margin-top:4px"></p><input type="range" id="tsk" min="-1440" max="1440" step="15" aria-label="Flyt tiden" style="width:100%"><div class="knapper" style="margin:6px 0 12px"><button class="knap" id="tnu">Lige nu</button></div>
      ${s ? AtlasSprog.skabelon`<p class="under">${s.f > 0 ? AtlasSprog.tekst('Sommertid begynder') : AtlasSprog.tekst('Vintertid begynder')} hos dig ${s.d.toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'long', year: 'numeric' })}. Uret stilles ${varighed(Math.abs(s.f))} ${s.f > 0 ? AtlasSprog.tekst('frem') : AtlasSprog.tekst('tilbage')}.</p>` : ''}
      <h3>Mine ure</h3><div class="nogle" style="grid-template-columns:auto auto auto auto auto 1fr"><i style="border:0;border-radius:2px;background:#8fcf97"></i>8–17<i style="border:0;border-radius:2px;background:#f6dc8a"></i>Vågen<i style="border:0;border-radius:2px;background:#33507a"></i>Nat</div><p class="under">Klik i en stribe for at vælge et tidspunkt. Er striberne grønne lige over hinanden, er det arbejdstid begge steder.</p><div id="ture"></div>
      <div class="felter"><input type="search" id="tsoeg" placeholder="Tilføj en by" aria-label="Tilføj en by" autocomplete="off"></div><div id="tforslag"></div>
      <p class="kilde">Klik på kortet for at se tiden et bestemt sted. Stribede zoner afviger med halve eller kvarte timer. Zonegrænser: Timezone Boundary Builder og OpenStreetMap-bidragydere (ODbL).</p>`);
    tidRaekker(); $('#tsk').oninput = e => { tFlyt = +e.target.value; tidRaekker(); tidAendret(); }; $('#tnu').onclick = () => { tFlyt = 0; tidRaekker(); tidAendret(); };
    const f = $('#tsoeg'), u = $('#tforslag'); let r = [];
    f.oninput = () => { if (!f.value.trim()) return u.innerHTML = ''; const [a, b] = find(f.value, q => q.t === 'b'); r = [...a.sort((p, q) => q.v - p.v), ...b].slice(0, 6); u.innerHTML = r.map((q, i) => AtlasSprog.skabelon`<button data-tilfoej="${i}">${esc(q.n)} <small>${esc(q.l)}</small></button>`).join('') || AtlasSprog.html('<p class="vent">Ingen byer passer.</p>'); };
    f.onkeydown = e => { if (e.key === 'Enter' && r[0]) tilfoej(S[r[0].id]); }; u.onclick = e => { const b = e.target.closest('[data-tilfoej]'); if (b) tilfoej(S[r[+b.dataset.tilfoej].id]); };
    $('#ture').onclick = e => { const j = e.target.closest('[data-fjern]'), t = e.target.closest('[data-strip]'); if (j) { ure().splice(+j.dataset.fjern, 1); gem('ure', husk.ure); tidRaekker(); } else if (t && e.clientX) { const b = t.getBoundingClientRect(), m = new Date(tzNu()); m.setHours(0, 0, 0, 0); const kvart = Math.floor((e.clientX - b.left) / b.width * 96) * 15; tFlyt = Math.round((m.getTime() + kvart * 6e4 - Date.now()) / 6e4); tidRaekker(); tidAendret(); } };
  }
  async function tilfoej(q) { await tzKlar(); const u = ure(), z = byZone(q); if (!u.some(p => p[0] === q[1] && p[1] === z)) u.push([q[1], z]); gem('ure', u); if (!tzLag) await tidSkift(true); else tidPanel(); }
  function zone(g, k) {
    const z = tzVedPunkt(g) || 'HAV' + Math.round(g[0] / 15), hav = z.startsWith('HAV'), s = hav ? null : skift(z), l = L[k]; valgt = null;
    const byer = hav ? [] : S.filter(q => q[0] === 'b' && q[5] > 8e5 && byZone(q) === z).sort((a, b) => b[5] - a[5]).slice(0, 8);
    vis('zone', AtlasSprog.skabelon`<p class="stort" data-zkl="${esc(z)}">${kl(z)}</p><p class="under">${lok(z).toLocaleDateString(AtlasSprog.locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}${l ? I + esc(l.n) : hav ? AtlasSprog.tekst(' på åbent hav') : ''}</p><dl><dt>Tidszone</dt><dd>${uT(utc(z))}</dd><dt>Forskel</dt><dd>${forskel(z)}</dd>${hav ? '' : AtlasSprog.skabelon`<dt>Sommertid</dt><dd>${s ? AtlasSprog.saetning`Skifter ${s.d.toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: z })}. Uret stilles ${varighed(Math.abs(s.f))} ${s.f > 0 ? AtlasSprog.tekst('frem') : AtlasSprog.tekst('tilbage')}.` : AtlasSprog.tekst('Uret stilles ikke det næste år')}</dd>`}<dt>Sted</dt><dd>${posT(...g)}</dd></dl>
      <div class="knapper">${l ? AtlasSprog.skabelon`<button class="knap h" data-land="${k}">Se ${esc(l.n)}</button>` : ''}<button class="knap" id="ztil">Mine ure</button></div>${byer.length ? AtlasSprog.skabelon`<h3>Storbyer med samme tid og regler</h3><div class="liste">${byer.map(q => AtlasSprog.skabelon`<button class="rk" data-sted="${q.i}"><span>${esc(stedN(q))}</span><small>${esc(L[q[4]] ? L[q[4]].n : '')}</small></button>`).join('')}</div>` : ''}${hav ? AtlasSprog.html('<p class="kilde">Til havs følger skibe normalt en tidszone for hver 15 længdegrader. Skibet bestemmer dog selv sit ur.</p>') : ''}`);
    Kort.vaelg(null); Kort.fremhaev(null); Kort.maerk(g); $('#ztil').onclick = () => { Kort.maerk(null); tidPanel(); };
  }
  async function tidSkift(t = !tzLag) {
    const b = $('#tid'); if (t && !tzF) { b.disabled = true; try { await tzKlar(); } catch (e) { b.disabled = false; return vindue(AtlasSprog.skabelon`<div class="dbund"><h2>Tidszonerne kunne ikke hentes</h2><p>${esc(e.message)}</p></div>`); } b.disabled = false; }
    tzLag = t; b.setAttribute('aria-pressed', t); if (!t) tFlyt = 0; tidAendret(); if (t) { Kort.maerk(null); tidPanel(); } else if (['tid', 'zone'].includes(visning)) luk();
  }
  $('#tid').onclick = () => tidSkift(); setInterval(() => { if (tzLag && !document.hidden) { tzKort(); if (visning === 'tid') tidRaekker(); $$('[data-zkl]', ind).forEach(e => e.textContent = kl(e.dataset.zkl)); } }, 15000);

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
    let fs; try { fs = await hHent(y); } catch (e) { if (mit === hNr) { hStop(); statusTekst(AtlasSprog.tekst('Kortet kunne ikke hentes:') + ' ' + e.message); } return; }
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
    if (!hStart.d) { statusTekst(AtlasSprog.tekst('Henter det historiske atlas …')); try { hStart.d = await fetch('kort/historie/navne.json?v=' + window.VERSION).then(r => { if (!r.ok) throw Error(AtlasSprog.tekst('Filerne mangler')); return r.json(); }); } catch (e) { stil('fysisk'); return vindue(AtlasSprog.skabelon`<div class="dbund"><h2>Det historiske atlas kunne ikke hentes</h2><p>${esc(e.message)}</p></div>`); } if (!koerer) rolig(); }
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
      ${av.length ? AtlasSprog.skabelon`<h3>UNESCO’s verdensarv</h3><div class="liste">${av.map(([d, a, i]) => AtlasSprog.skabelon`<button class="rk" data-arv="${i}"><span>${esc(arvNavn(a))}</span><small>${kmT(d)}</small></button>`).join('')}</div>` : ''}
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
    history.replaceState(null, '', `#her=${g[1]},${g[0]}`); document.title = ($('h2', ind) ? $('h2', ind).textContent : titel) + ' – Atlas';
  }
  const tilfaeldig = () => { const x = Math.random() * 360 - 180, y = Math.asin(Math.random() * 1.9 - .95) * 180 / Math.PI; let g = [x, y]; if (!Kort.landHer(g) && Math.random() < .75) { for (let i = 0; i < 60; i++) { const q = [Math.random() * 360 - 180, Math.asin(Math.random() * 1.7 - .75) * 180 / Math.PI], k = Kort.landHer(q); if (k && k !== 'ATA') { g = q; break; } } } her(g, 7); };
  ind.addEventListener('click', e => { const b = e.target.closest('[data-hers]'); if (!b) return; if (b.dataset.hers === 'x') tilfaeldig(); else { const q = HERS[+b.dataset.hers]; her([q[1], q[2]], 6, q[0]); } });

  // ================================================= mine steder (gemmes kun i brugerens egen browser)
  const MA = { b: [AtlasSprog.tekst('Besøgt'), '#2f8f55'], v: [AtlasSprog.tekst('Vil gerne hen'), '#d99a14'], f: [AtlasSprog.tekst('Favorit'), '#c2315b'], h: [AtlasSprog.tekst('Hjem'), '#2f62b0'] };
  const mig = { steder: [], lande: {}, egne: {}, gamle: {}, hvor: new Map(), mini: new Map(), klar: null, venter: null }, mVis = () => ({ pins: true, lande: true, ...husk.mine });
  const datoT = d => d ? new Date(d + 'T12:00').toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  // Et land er besøgt, når der ligger et sted i det, eller når brugeren selv har trykket Har besøgt (mig.egne).
  // Før 1.8.2 blev begge dele gemt ens. De gamle mærker ligger i mig.gamle, til de er blevet afklaret.
  const mStedLand = s => { let k = mig.hvor.get(s.id); if (!k && (k = Kort.landHer([s.x, s.y]))) mig.hvor.set(s.id, k); return k === 'ATA' ? null : k; };
  const mILand = k => mig.steder.filter(s => s.art !== 'v' && mStedLand(s) === k);
  function mLande() {
    const l = { ...mig.gamle, ...mig.egne };
    for (const s of mig.steder) { const k = s.art !== 'v' && mStedLand(s); if (!k) continue; l[k] = 'b'; if (mig.gamle[k]) { delete mig.gamle[k]; Mine.gemLand(k, '').catch(() => {}); } }
    mig.lande = l;
  }
  function mKort() {
    mLande();
    const o = mVis(), pins = mig.steder.map(s => { const m = s.fotos.length && mig.mini.get(s.fotos[0]); let im = null; if (m) { im = m.im ??= Object.assign(new Image(), { onload: () => Kort.bestil(), src: m.src }); } return { ...s, farve: MA[s.art][1], im }; });
    Kort.mine({ pins: o.pins ? pins : null, lande: o.lande && Object.keys(mig.lande).length ? mig.lande : null });
  }
  const mKlar = () => mig.klar ??= (async () => { const [s, l] = await Promise.all([Mine.steder(), Mine.lande()]); mig.steder = s; mig.hvor.clear(); for (const [n, m] of [['egne', 1], ['gamle', 0]]) mig[n] = Object.fromEntries(l.filter(q => L[q.k] && !!q.m === !!m).map(q => [q.k, q.s])); for (const a of s) if (a.fotos[0]) await mMini(a.fotos[0]); mKort(); Kort.finKlar(() => { mig.hvor.clear(); mKort(); }); })().catch(e => { mig.klar = null; throw e; });
  async function mMini(i) { if (!mig.mini.has(i)) { const f = await Mine.foto(i); if (f) mig.mini.set(i, { src: f.mini }); } return (mig.mini.get(i) || {}).src || ''; }
  const mFejl = e => vindue(AtlasSprog.skabelon`<div class="dbund"><h2>Det lykkedes ikke</h2><p>${esc(e.message || e)}</p></div>`);
  const mPrik = s => s.fotos.length && mig.mini.get(s.fotos[0]) ? AtlasSprog.skabelon`<img class="ib" src="${mig.mini.get(s.fotos[0]).src}" alt="">` : AtlasSprog.skabelon`<span class="ib" style="background:${MA[s.art][1]}">${esc(s.n[0].toUpperCase())}</span>`;
  async function minePanel() {
    Kort.engang(null); Kort.vaelg(null); Kort.maerk(null); valgt = null; const mit = vis('mine', AtlasSprog.html('<h2>Mine steder</h2><p class="vent">Henter …</p>')); try { await mKlar(); } catch (e) { if (mit === nr) ind.innerHTML = AtlasSprog.skabelon`<h2>Mine steder</h2><div class="besked">${esc(e.message)}</div>`; return; } if (mit !== nr) return;
    const o = mVis(), b = Object.keys(mig.lande).filter(k => mig.lande[k] === 'b'), oe = Object.keys(mig.lande).filter(k => mig.lande[k] === 'v'), selv = b.filter(k => L[k].selv).length, alle = Object.values(L).filter(l => l.selv).length, ar = b.reduce((a, k) => a + L[k].areal, 0) / 148.9e6 * 100, st = [...mig.steder].sort((p, q) => (q.dato || '').localeCompare(p.dato || '') || q.aendret - p.aendret), C = new Intl.Collator(AtlasSprog.locale).compare, nf2 = st.reduce((a, s) => a + s.fotos.length, 0);
    vis('mine', AtlasSprog.skabelon`<h2>Mine steder</h2><p class="under">Gemt i din egen browser. Andre, der bruger atlasset, har deres egne og kan ikke se dine.</p>
      <div class="knapper"><button class="knap h" id="mny">Sæt en nål</button><label class="knap filknap">Tilføj fra fotos<input type="file" id="mfo" accept="image/jpeg,image/png,image/webp,.dng,.tif,.tiff" multiple></label></div><div id="mst"></div>
      ${b.length ? AtlasSprog.skabelon`<h3>Lande</h3><p>Du har besøgt <b>${selv} af ${alle} selvstændige stater</b>${b.length > selv ? ` ${AtlasSprog.tekst('og')} ${b.length - selv} ${b.length - selv === 1 ? AtlasSprog.tekst('andet område') : AtlasSprog.tekst('andre områder')}` : ''}. Landene dækker ${tal(ar, ar < 1 ? 1 : 0)} % af jordens landareal.</p><p>${b.sort((p, q) => C(L[p].n, L[q].n)).map(landLink).join(', ')}</p>` : ''}${oe.length ? AtlasSprog.skabelon`<p><b>Vil gerne til:</b> ${oe.sort((p, q) => C(L[p].n, L[q].n)).map(landLink).join(', ')}</p>` : ''}
      ${st.length ? AtlasSprog.skabelon`<h3>${st.length} ${st.length === 1 ? AtlasSprog.tekst('sted') : AtlasSprog.tekst('steder')}${nf2 ? ` ${AtlasSprog.tekst('og')} ${nf2} ${nf2 === 1 ? AtlasSprog.tekst('foto') : AtlasSprog.tekst('fotos')}` : ''}</h3><div class="liste mst">${st.map(s => AtlasSprog.skabelon`<button class="rk" data-mit="${s.id}">${mPrik(s)}<span>${esc(s.n)}</span><small>${esc([MA[s.art][0], datoT(s.dato), s.fotos.length > 1 ? s.fotos.length + ' ' + AtlasSprog.tekst('fotos') : ''].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>` : AtlasSprog.skabelon`<h3>Kom i gang</h3><p>Tryk på Sæt en nål, og klik på kortet. Eller vælg fotos med position, så lægger de sig selv på kortet. På et landeopslag kan du markere, at du har besøgt landet.</p>`}
      <h3>Vis på kortet</h3><div class="flueben"><label><input type="checkbox" id="mvp"${o.pins ? ' checked' : ''}>Mine nåle</label><label><input type="checkbox" id="mvl"${o.lande ? ' checked' : ''}>Farvelæg mine lande</label></div>${b.length || oe.length ? AtlasSprog.html('<p class="under" style="margin-top:6px"><i class="farve" style="background:#3f9d63"></i>Besøgt &nbsp; <i class="farve" style="background:#e8b53a"></i>Vil gerne hen</p>') : ''}
      <h3>Sikkerhedskopi</h3><p class="under">Rydder du browserens data, forsvinder dine steder. Gem en kopi en gang imellem. Den kan også hentes ind på en anden computer eller telefon.</p><div class="flueben"><label><input type="checkbox" id="mmf" checked>Tag fotos med</label></div><div class="knapper"><button class="knap" id="mgem">Gem en kopi</button><label class="knap filknap">Hent en kopi<input type="file" id="mhent" accept=".atlas"></label></div>`);
    const gl = Object.keys(mig.gamle).filter(k => mig.gamle[k] === 'b').sort((p, q) => C(L[p].n, L[q].n));
    if (gl.length) {                         // lande, der hang fast, da deres sted blev slettet – eller som er sat med vilje; det ved kun brugeren
      $('#mst').innerHTML = AtlasSprog.skabelon`<div class="besked"><b>Har du besøgt ${gl.length === 1 ? AtlasSprog.tekst('dette land') : AtlasSprog.tekst('disse lande')}?</b> ${gl.length === 1 ? AtlasSprog.tekst('Det er') : AtlasSprog.tekst('De er')} farvet, men har ingen gemte steder. Fjern fluebenet ved dem, der ikke skal være der.<div class="flueben" style="margin:8px 0">${gl.map(k => AtlasSprog.skabelon`<label><input type="checkbox" checked data-gl="${k}">${esc(L[k].n)}</label>`).join('')}</div><button class="knap" id="mgl">Gem valget</button></div>`;
      $('#mgl').onclick = async () => { try { for (const i of $$('[data-gl]', ind)) { const k = i.dataset.gl, s = i.checked ? 'b' : ''; await Mine.gemLand(k, s); delete mig.gamle[k]; if (s) mig.egne[k] = s; } mKort(); minePanel(); } catch (x) { mFejl(x); } };
    }
    $('#mny').onclick = () => mNy(); $('#mfo').onchange = e => mFotos([...e.target.files]); $('#mvp').onchange = $('#mvl').onchange = () => { gem('mine', { pins: $('#mvp').checked, lande: $('#mvl').checked }); mKort(); };
    $('#mgem').onclick = async e => { const k = e.target; k.disabled = true; k.textContent = AtlasSprog.tekst('Pakker …'); try { const f = await Mine.kopi($('#mmf').checked), l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = `${AtlasSprog.tekst('mine-steder')}-${isoDag(new Date())}.atlas`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 30000); } catch (x) { mFejl(x); } k.disabled = false; k.textContent = AtlasSprog.tekst('Gem en kopi'); };
    $('#mhent').onchange = async e => { const f = e.target.files[0]; if (!f) return; const m = $('#mst'); m.innerHTML = AtlasSprog.html('<div class="besked">Henter kopien ind …</div>'); try { const r = await Mine.hentKopi(f, k => !!L[k]); mig.klar = null; mig.mini.clear(); await minePanel(); $('#mst').innerHTML = AtlasSprog.skabelon`<div class="besked">Hentet: ${r.steder} ${r.steder === 1 ? AtlasSprog.tekst('sted') : AtlasSprog.tekst('steder')} og ${r.fotos} fotos. Det, du havde i forvejen, er beholdt.</div>`; } catch (x) { m.innerHTML = ''; mFejl(x); } };
  }
  // En storby dækker sine forstæder: jo flere indbyggere, jo længere ud gælder dens navn.
  function stedNavn(g) { const h = hvor(g), stor = naermest(g, beboet, 60, 25).filter(([d, q]) => d < Math.sqrt(q[5] / 25000)).sort((a, b) => b[1][5] - a[1][5])[0]; if (stor && stor[1][5] > 3e5) return stedN(stor[1]); const b = naermest(g, beboet)[0]; return b && b[0] < 12 ? stedN(b[1]) : h.landskab[0] ? AtlasSprog.tekst(h.landskab[0]) : h.k ? L[h.k].n : AtlasSprog.tekst(h.hav); }
  async function mNy(fotos) {
    if (herTil) herSkift(false); if (maaler) maal(false); const mit = vis('mine', AtlasSprog.skabelon`<h2>Sæt en nål</h2><p>Klik på kortet, hvor nålen skal stå. Du kan flytte og zoome først.</p>${fotos ? AtlasSprog.skabelon`<p class="under">${fotos.length} ${fotos.length === 1 ? AtlasSprog.tekst('foto') : AtlasSprog.tekst('fotos')} bliver lagt på stedet.</p>` : ''}<div class="knapper"><button class="knap" id="mfor">Fortryd</button></div>`); $('#mfor').onclick = minePanel;
    Kort.engang(async g => { if (mit !== nr) return; if (!omr) await Kort.omraader().then(o => omr = o).catch(() => {}); mRet({ id: Mine.id(), n: stedNavn(g), x: +g[0].toFixed(5), y: +g[1].toFixed(5), note: '', art: 'b', dato: fotos ? fotos.map(f => f.dato).filter(Boolean).sort()[0] || '' : '', fotos: [], aendret: 0 }, true, fotos ? fotos.map(f => f.foto) : []); });
  }
  async function mGemPunkt(g, n) { try { await mKlar(); } catch (e) { return mFejl(e); } mRet({ id: Mine.id(), n: n || stedNavn(g), x: g[0], y: g[1], note: '', art: 'b', dato: '', fotos: [], aendret: 0 }, true); }
  async function mGem(s, nye = []) {
    for (const f of nye) { await Mine.gemFoto(f); mig.mini.set(f.id, { src: f.mini }); if (!s.fotos.includes(f.id)) s.fotos.push(f.id); }
    s.aendret = Date.now(); const r = Mine.rensSted(s); await Mine.gemSted(r); const i = mig.steder.findIndex(q => q.id === s.id); if (i < 0) mig.steder.push(r); else mig.steder[i] = r;
    mKort(); return r;
  }
  function mRet(s, ny, nye = []) {           // formular til nyt eller rettet sted
    s = { ...s, fotos: [...s.fotos] }; let fj = []; Kort.maerk([s.x, s.y]);
    vis('mine', AtlasSprog.skabelon`<h2>${ny ? AtlasSprog.tekst('Nyt sted') : AtlasSprog.tekst('Ret stedet')}</h2><p class="under">${posT(s.x, s.y)}</p><div class="felter"><label class="f">Navn<input id="rn" maxlength="120" value="${esc(s.n)}"></label><div class="to"><label class="f">Slags<select id="ra">${Object.entries(MA).map(([k, v]) => AtlasSprog.skabelon`<option value="${k}"${k === s.art ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><label class="f">Dato<input type="date" id="rd" value="${esc(s.dato)}"></label></div><label class="f">Noter<textarea id="rt" maxlength="10000" placeholder="Hvad vil du huske?">${esc(s.note)}</textarea></label></div><div class="fgrid" id="rf"></div><div class="knapper"><label class="knap filknap">Tilføj fotos<input type="file" id="rfo" accept="image/jpeg,image/png,image/webp,.dng,.tif,.tiff" multiple></label></div><div id="rm"></div><div class="knapper"><button class="knap h" id="rg">Gem</button><button class="knap" id="rx">Fortryd</button></div>`);
    const tegn = async () => { const a = []; for (const i of s.fotos) a.push([i, await mMini(i)]); if (!$('#rf')) return; $('#rf').innerHTML = [...a, ...nye.map(f => [f.id, f.mini])].map(([i, m]) => AtlasSprog.skabelon`<span><img src="${m}" alt=""><button class="xx" data-fx="${i}" aria-label="Fjern foto">×</button></span>`).join(''); }; tegn();
    $('#rf').onclick = e => { const b = e.target.closest('[data-fx]'); if (!b) return; const i = b.dataset.fx; if (s.fotos.includes(i)) { fj.push(i); s.fotos = s.fotos.filter(q => q !== i); } nye = nye.filter(f => f.id !== i); tegn(); };
    $('#rfo').onchange = async e => { let f0 = 0; $('#rm').innerHTML = AtlasSprog.html('<p class="vent">Læser fotos …</p>'); for (const f of e.target.files) try { const q = await Mine.laes(f); nye.push(q.foto); if (!$('#rd').value && q.dato) $('#rd').value = q.dato; } catch { f0++; } if ($('#rm')) $('#rm').innerHTML = f0 ? AtlasSprog.skabelon`<div class="besked">${f0} ${f0 === 1 ? AtlasSprog.tekst('fil') : AtlasSprog.tekst('filer')} kunne ikke læses.</div>` : ''; tegn(); };
    $('#rx').onclick = () => ny ? minePanel() : mSted(s.id); $('#rg').onclick = async e => { e.target.disabled = true; Object.assign(s, { n: $('#rn').value.trim() || AtlasSprog.tekst('Uden navn'), art: $('#ra').value, dato: $('#rd').value, note: $('#rt').value.trim() }); try { const r = await mGem(s, nye); for (const i of fj) { await Mine.sletFoto(i); mig.mini.delete(i); } mKort(); mSted(r.id); } catch (x) { e.target.disabled = false; mFejl(x); } };
  }
  async function mSted(i, flyv) {
    await mKlar(); const s = mig.steder.find(q => q.id === i); if (!s) return; for (const f of s.fotos) await mMini(f); const k = Kort.landHer([s.x, s.y]); valgt = null; Kort.vaelg(null); Kort.maerk(null);
    vis('mitsted', AtlasSprog.skabelon`<h2>${esc(s.n)}</h2><p class="under"><i class="farve" style="background:${MA[s.art][1]}"></i>${esc([MA[s.art][0], datoT(s.dato)].filter(Boolean).join(' · '))}${k ? ' · ' + landLink(k) : ''}</p>${s.fotos.length ? AtlasSprog.skabelon`<div class="fgrid">${s.fotos.map((f, n) => AtlasSprog.skabelon`<button data-ff="${n}" aria-label="Vis foto ${n + 1}"><img src="${(mig.mini.get(f) || {}).src || ''}" alt=""></button>`).join('')}</div>` : ''}${s.note ? AtlasSprog.skabelon`<p class="note">${esc(s.note)}</p>` : ''}
      <div class="knapper"><button class="knap h" id="sv">Vis på kortet</button><button class="knap" id="sr">Ret</button><button class="knap" id="sh">Hvad er der her?</button></div><dl><dt>Position</dt><dd>${posT(s.x, s.y)}</dd></dl><div class="knapper"><button class="knap" id="sa">Alle mine steder</button><button class="knap" id="ss" style="color:#a0280f">Slet</button></div>`);
    const til = () => Kort.til(s.x, s.y, Math.max(20, Kort.v.k)); $('#sv').onclick = til; if (flyv) til(); $('#sr').onclick = () => mRet(s); $('#sh').onclick = () => her([s.x, s.y]); $('#sa').onclick = minePanel;
    let sikker = false; $('#ss').onclick = async e => { if (!sikker) { sikker = true; e.target.textContent = AtlasSprog.tekst('Slet stedet og dets fotos? Tryk igen'); return; } try { const l = mStedLand(s); await Mine.sletSted(s); mig.steder = mig.steder.filter(q => q.id !== s.id); s.fotos.forEach(f => mig.mini.delete(f)); mig.hvor.delete(s.id); mKort(); await minePanel(); if (l && s.art !== 'v' && mig.egne[l] === 'b' && !mILand(l).length && $('#mst')) $('#mst').innerHTML = AtlasSprog.skabelon`<div class="besked">Stedet er slettet. ${esc(L[l].n)} er stadig farvet, fordi du selv har trykket Har besøgt på landet. ${landLink(l)}</div>`; } catch (x) { mFejl(x); } };
    $$('[data-ff]', ind).forEach(b => b.onclick = () => mFoto(s, +b.dataset.ff));
  }
  async function mFoto(s, n) {
    n = (n + s.fotos.length) % s.fotos.length; const f = await Mine.foto(s.fotos[n]); if (!f) return; const u = URL.createObjectURL(f.stor);
    vindue(AtlasSprog.skabelon`<div class="fvis"><img src="${u}" alt="${esc(s.n)}"></div><div class="fbar"><span>${esc(s.n)}${s.fotos.length > 1 ? ', ' + AtlasSprog.saetning`${n + 1} af ${s.fotos.length}` : ''}</span>${s.fotos.length > 1 ? AtlasSprog.html('<button class="knap" id="fp">Forrige</button><button class="knap h" id="fn">Næste</button>') : ''}</div>`, true); $('.fvis img').onload = () => URL.revokeObjectURL(u); if ($('#fp')) { $('#fp').onclick = () => mFoto(s, n - 1); $('#fn').onclick = () => mFoto(s, n + 1); $('#fn').focus(); }
  }
  async function mFotos(filer) {             // fotos med position bliver til steder; tæt på hinanden samles de
    if (!filer.length) return; const m = $('#mst'), ud = [], uden = []; let fejl = 0, nye = 0, lagt = 0; if (!omr) await Kort.omraader().then(o => omr = o).catch(() => {});
    for (let i = 0; i < filer.length; i++) { m.innerHTML = AtlasSprog.skabelon`<div class="besked">Læser foto ${i + 1} af ${filer.length} …</div>`; try { const f = await Mine.laes(filer[i]); (f.x === undefined ? uden : ud).push(f); } catch { fejl++; } }
    const gr = []; for (const f of ud) { const g = gr.find(q => Kort.km([q.x, q.y], [f.x, f.y]) < 1); if (g) g.l.push(f); else gr.push({ x: f.x, y: f.y, l: [f] }); }
    try { for (const g of gr) { const f = mig.steder.find(s => Kort.km([s.x, s.y], [g.x, g.y]) < 1), fo = g.l.map(q => q.foto); if (f) await mGem({ ...f, fotos: [...f.fotos] }, fo); else { await mGem({ id: Mine.id(), n: stedNavn([g.x, g.y]), x: +g.x.toFixed(5), y: +g.y.toFixed(5), note: '', art: 'b', dato: g.l.map(q => q.dato).filter(Boolean).sort()[0] || '', fotos: [], aendret: 0 }, fo); nye++; } lagt += fo.length; } } catch (e) { mFejl(e); }
    await minePanel(); $('#mst').innerHTML = AtlasSprog.skabelon`<div class="besked">${lagt ? AtlasSprog.saetning`${lagt} ${lagt === 1 ? AtlasSprog.tekst('foto er') : AtlasSprog.tekst('fotos er')} lagt på kortet${nye ? AtlasSprog.saetning`, og ${nye} ${nye === 1 ? AtlasSprog.tekst('nyt sted') : AtlasSprog.tekst('nye steder')} er oprettet` : ''}. ` : ''}${uden.length ? AtlasSprog.saetning`${uden.length} ${uden.length === 1 ? AtlasSprog.tekst('foto har') : AtlasSprog.tekst('fotos har')} ingen position. ` : ''}${fejl ? AtlasSprog.saetning`${fejl} ${fejl === 1 ? AtlasSprog.tekst('fil') : AtlasSprog.tekst('filer')} kunne ikke læses.` : ''}${uden.length ? AtlasSprog.html('<div class="knapper" style="margin:8px 0 0"><button class="knap" id="muden">Sæt dem på kortet selv</button></div>') : ''}</div>`; if ($('#muden')) $('#muden').onclick = () => mNy(uden);
    if (gr.length === 1) Kort.til(gr[0].x, gr[0].y, 14); else if (gr.length) { const x = gr.reduce((a, g) => a + g.x, 0) / gr.length, y = gr.reduce((a, g) => a + g.y, 0) / gr.length, r = Math.max(...gr.map(g => Kort.km([x, y], [g.x, g.y]))); Kort.til(x, y, Math.max(1, Math.min(14, 3800 / Math.max(60, r)))); }
  }
  const mLandKnap = k => AtlasSprog.skabelon`<button class="knap" data-ml="b" aria-pressed="${mig.lande[k] === 'b'}">${mig.lande[k] === 'b' ? AtlasSprog.tekst('✓ Besøgt') : AtlasSprog.tekst('Har besøgt')}</button><button class="knap" data-ml="v" aria-pressed="${mig.lande[k] === 'v'}">${mig.lande[k] === 'v' ? AtlasSprog.tekst('✓ Vil gerne hen') : AtlasSprog.tekst('Vil gerne hen')}</button>`;
  const mLand = (k, mit) => mKlar().then(() => { const e = $('#ml'); if (mit !== nr || !e) return; e.innerHTML = mLandKnap(k); e.onclick = async q => { const b = q.target.closest('[data-ml]'); if (!b) return; const st = mILand(k), s = st.length || mig.lande[k] === b.dataset.ml ? '' : b.dataset.ml; try { await Mine.gemLand(k, s); delete mig.gamle[k]; if (s) mig.egne[k] = s; else delete mig.egne[k]; mKort(); e.innerHTML = mLandKnap(k) + (st.length ? AtlasSprog.skabelon`<p class="under" style="flex-basis:100%">Landet er besøgt, fordi du har gemt ${st.length === 1 ? AtlasSprog.tekst('et sted') : AtlasSprog.saetning`${st.length} steder`} her: ${st.slice(0, 5).map(q => AtlasSprog.skabelon`<a href="#" class="link" data-mit="${q.id}">${esc(q.n)}</a>`).join(', ')}${st.length > 5 ? ' …' : ''}</p>` : ''); } catch (x) { mFejl(x); } }; }).catch(() => {});
  ind.addEventListener('click', e => { const b = e.target.closest('[data-mit]'); if (b) { e.preventDefault(); mSted(b.dataset.mit, true); } });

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
    if (ny) { try { const d = await api('start'); D = AtlasSprog.stat(d); arv = await api('arv'); Kort.arv(arv); bygRegister(); stil(Kort.v.stil); if (visning === 'land' && valgt && ind.scrollTop < 60) land(valgt, false); if (Kort.lag.arv) Kort.bestil(); } catch {} }
    koerer = false; rolig(); if (visning === 'data') data();
  }
  function data() {
    const st = ind.scrollTop, samme = visning === 'data';
    vis('data', AtlasSprog.skabelon`<h2>Data</h2>${D.uden ? AtlasSprog.html('<div class="besked"><b>Serveren svarer ikke.</b> Kort, søgning, historie og klassikere virker, men vejr, opslag på Wikipedia og nye tal gør ikke. Atlasset prøver selv igen hvert halve minut.<div class="knapper"><button class="knap" id="opi">Prøv igen</button><a class="knap" href="tjek.php">Åbn tjek.php</a></div></div>') : ''}<p class="under">Atlasset henter selv nye tal, når de gemte bliver for gamle. Alle kilder er gratis.</p><div class="knapper"><button class="knap h" id="op"${koerer ? ' disabled' : ''}>${koerer ? AtlasSprog.tekst('Henter …') : AtlasSprog.tekst('Opdatér alt nu')}</button></div>${D.kilder.some(k => k.fejl) ? AtlasSprog.html('<div class="besked">Nogle kilder svarede ikke. De gamle tal bruges imens, og atlasset prøver selv igen senere.</div>') : ''}
      <table class="tal"><tr><th>Data</th><th class="r">Hentet</th></tr>${D.kilder.map(k => AtlasSprog.skabelon`<tr><td>${esc(k.navn)}<small>${esc(AtlasSprog.tekst(k.fra))}${k.antal ? ', ' + AtlasSprog.saetning`${tal(k.antal)} poster` : ''}</small>${k.fejl ? AtlasSprog.skabelon`<small style="color:#a0280f">${esc(AtlasSprog.fejl(k.fejl))}</small>` : ''}</td><td class="r">${k.hentet ? dato(k.hentet) : AtlasSprog.tekst('Ikke endnu')}</td></tr>`).join('')}</table>
      <h3>Om Atlas</h3><p>Version ${esc(D.version)}<br>Copyright © Rasmus Andersen</p><p>Atlas er fri software under licensen <a href="LICENSE" target="_blank">GNU AGPL 3.0</a>. Du må bruge, ændre og dele det på licensens vilkår. Der følger ingen garanti med.</p><p class="under">Kort og data har deres egne licenser, se <a href="LAES-MIG.txt" target="_blank">LAES-MIG.txt</a>.</p>${/^https?:\/\//.test(D.kildekode || '') ? AtlasSprog.skabelon`<div class="knapper"><a class="knap" href="${esc(D.kildekode)}" target="_blank" rel="noopener">Hent kildekoden</a></div>` : ''}`);
    if (samme) ind.scrollTop = st; if ($('#opi')) $('#opi').onclick = async e => { e.target.disabled = true; try { await startProev(); } catch { if (e.target.isConnected) { e.target.disabled = false; e.target.textContent = AtlasSprog.tekst('Svarer stadig ikke'); } } }; $('#op').onclick = () => { opdater(true); data(); };
  }

  // ================================================= hjælp
  function hjaelp(emne = 0) {
    vindue(AtlasSprog.skabelon`<div class="hj"><div><input type="search" placeholder="Søg i hjælpen" aria-label="Søg i hjælpen"><div id="hl"></div></div><article id="ha"></article></div>`, true);
    const li = q => { const a = HJAELP.map((h, i) => [h, i]).filter(([h]) => !q || (h[0] + ' ' + h[1]).toLowerCase().includes(q.toLowerCase())); $('#hl').innerHTML = a.map(([h, i]) => AtlasSprog.skabelon`<button class="em" data-e="${i}">${esc(h[0])}</button>`).join('') || AtlasSprog.html('<p class="vent">Ingen emner passer.</p>'); if (a.length) aab(q ? a[0][1] : emne); };
    const aab = i => { emne = i; $$('.em', vin).forEach(b => +b.dataset.e === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); $('#ha').innerHTML = AtlasSprog.skabelon`<h2>${esc(HJAELP[i][0])}</h2>` + hjTekst(HJAELP[i][1]); $('#ha').scrollTop = 0; };
    $('.hj input').oninput = e => li(e.target.value.trim()); $('#hl').onclick = e => { const b = e.target.closest('.em'); if (b) aab(+b.dataset.e); }; li('');
  }
  function hjTekst(t) { let ud = '', l = ''; const slut = () => { if (l) { ud += l === 'u' ? AtlasSprog.html('</ul>') : AtlasSprog.html('</table>'); l = ''; } };
    for (const a of t.trim().split('\n').map(q => q.trim())) { if (!a) { slut(); continue; } if (a.startsWith('## ')) { slut(); ud += AtlasSprog.skabelon`<h3>${esc(a.slice(3))}</h3>`; } else if (a.startsWith('- ')) { if (l !== 'u') { slut(); ud += AtlasSprog.html('<ul>'); l = 'u'; } ud += AtlasSprog.skabelon`<li>${esc(a.slice(2))}</li>`; } else if (a.startsWith('* ')) { if (l !== 't') { slut(); ud += AtlasSprog.html('<table>'); l = 't'; } const [k, f] = a.slice(2).split('|'); ud += AtlasSprog.skabelon`<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(f)}</td></tr>`; } else { slut(); ud += AtlasSprog.skabelon`<p>${esc(a)}</p>`; } } slut(); return ud; }

  // ================================================= hændelser
  const VIS = { dagens: () => dagens(), register, rang: () => rangliste(), sammen: () => sammen(valgt || undefined), maal: () => maal(), her: () => herSkift(), klassikere, mine: minePanel, data, hjaelp: () => hjaelp() };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vis],[data-land],[data-sted],[data-arv],[data-r]'); if (!$('#lagboks').contains(e.target)) $('#lagboks').open = false; if (!b || !D) return;
    if (b.dataset.vis) { if (visning === b.dataset.vis && b.closest('#menu')) luk(); else VIS[b.dataset.vis](); } else if (b.dataset.land) land(b.dataset.land); else if (b.dataset.sted) sted(+b.dataset.sted); else if (b.dataset.arv) visArv(+b.dataset.arv, true); else aabn(reg[+b.dataset.r]);
  });
  $('#stil').onclick = e => { const b = e.target.closest('button'); if (b) { stil(b.dataset.stil); if (b.dataset.stil === 'tema' && $('#tema').value === ALLI) aPanel(); } }; $('#tema').onchange = e => { stil('tema', e.target.value); if (e.target.value === ALLI) aPanel(); }; $('#del').onchange = e => verdensdel(e.target.value);
  const globus = t => { Kort.v.globus = t; gem('globus', t); $('#globus').setAttribute('aria-pressed', t); Kort.bestil(); }; $('#globus').onclick = () => globus(!Kort.v.globus);
  const hele = () => fok ? verdensdel('') : Kort.til(12, 20, 1); $('#ind').onclick = () => Kort.zoom(1.6); $('#ud').onclick = () => Kort.zoom(1 / 1.6); $('#hele').onclick = hele;
  $$('[data-lag]').forEach(i => { const k = i.dataset.lag; if (husk.lag && k in husk.lag) Kort.lag[k] = husk.lag[k]; i.checked = Kort.lag[k]; i.onchange = () => { Kort.lag[k] = i.checked; gem('lag', { ...Kort.lag }); if (k === 'arv' && i.checked && !arv.length) statusTekst(AtlasSprog.tekst('Verdensarven er ikke hentet endnu – se Data')); Kort.bestil(); }; });
  async function byer(n) {
    $('#niveau').value = n; if (n && n < 15000) statusTekst(AtlasSprog.tekst('Henter byer …'));
    try { await Kort.byniveau(n); niv = n; gem('byer', n); bygRegister(); if (visning === 'register') register(); } catch (e) { $('#niveau').value = niv; }
    if (!koerer) rolig();
  }
  $('#niveau').onchange = e => byer(+e.target.value);
  // ================================================= del eller gem kortet
  const LAGK = { b: 'byer', v: 'vand', n: 'natur', g: 'net', a: 'arv' }, ryd = n => +n.toFixed(3);
  // Linket: først opslaget som før (#land=DNK), derefter kortets indstillinger som &navn=værdi
  function linkLav() {
    const h = location.hash.slice(1).split('&')[0], v = Kort.v, u = [['k', v.stil], ['m', [ryd(v.lon), ryd(v.lat), ryd(v.k)].join()], ['l', Object.keys(LAGK).filter(k => Kort.lag[LAGK[k]]).join('') || '0'], ['n', niv]];
    if (v.globus) u.push(['g', 1]); if ($('#del').value) u.push(['d', Object.keys(DELE).indexOf($('#del').value) + 1]);
    if (v.stil === 'tema') { u.push(['t', $('#tema').value]); if (rejse) u.push(['y', rejse.aar]); if ($('#tema').value === ALLI && aValgt) u.push(['al', aValgt]); }
    if (v.stil === 'klima') { u.push(['q', $('#kvalg').value]); if (zFrem) u.push(['z', zFrem[1]]); } if (hi) u.push(['y', hi.aar[hi.i]]);
    if (Kort.lag.dag) u.push(['dn', dTid ? Math.round(dTid / 6e4) : 1]); if (tzLag) u.push(['tz', 1]); if (strPaa) u.push(['s', 1]); if (uro) u.push(['u', uro.per]);
    if (wk) u.push(['w', wk.felt + (wk.d ? ',' + wk.d.tid : '')]); if (visning === 'rejser') u.push(['r', opdValgt ?? 'alle']);
    const opslag = { land: 'land', sted: 'sted', punkt: 'her' }[visning]; return location.origin + location.pathname + '#' + [opslag && h.startsWith(opslag + '=') ? h : 'kort', ...u.map(([a, b]) => a + '=' + encodeURIComponent(b).replace(/%2C/g, ','))].join('&');
  }
  function linkLaes() {                      // [opslag, indstillinger eller null]
    const af = t => { try { return decodeURIComponent(t); } catch { return ''; } }, [h, ...r] = location.hash.slice(1).split('&'), o = {}; for (const q of r) { const i = q.indexOf('='); if (i > 0) o[q.slice(0, i)] = af(q.slice(i + 1)); }
    return o.k ? [af(h), o] : [af(location.hash.slice(1)), null];   // gamle links har ingen indstillinger
  }
  const vente = async (ok, ms = 8000) => { const t = Date.now(); while (!ok() && Date.now() - t < ms) await new Promise(r => setTimeout(r, 60)); };
  async function linkBrug(o) {               // alt i linket kontrolleres, så et forkert link højst giver standardkortet
    laas = true;
    try {
      if (o.l !== undefined) for (const k in LAGK) { Kort.lag[LAGK[k]] = o.l.includes(k); const i = $(`[data-lag=${LAGK[k]}]`); if (i) i.checked = Kort.lag[LAGK[k]]; }
      if (['0', '1000', '5000', '15000'].includes(o.n) && +o.n !== niv) await byer(+o.n);
      globus(o.g === '1'); verdensdel(Object.keys(DELE)[o.d - 1] || '', false); if (Kort.lag.dag !== !!o.dn) dag(!!o.dn); if (+o.dn > 1) { const t = new Date(+o.dn * 6e4); if (!isNaN(t)) { dTid = t; dagVis(); } }
      const k = ['fysisk', 'politisk', 'tema', 'klima', 'historisk'].includes(o.k) ? o.k : 'fysisk';
      if (k === 'tema' && (Object.hasOwn(D.def, o.t || '') || o.t === ALLI)) $('#tema').value = o.t; if (k === 'klima') { $('#kvalg').value = o.q === 'plante' ? 'plante' : 'klima'; }
      if (k === 'historisk') hOensk = +o.y; stil(k); if (k === 'historisk') { await vente(() => hi && hi.fs); hOensk = null; }
      if (k === 'klima' && /^\d+$/.test(o.z) && KLASSISK[$('#kvalg').value].zoner[+o.z]) { await vente(() => zKort.v === $('#kvalg').value); await zPanel($('#kvalg').value, +o.z); }
      if (k === 'tema' && $('#tema').value === ALLI) aPanel(Object.hasOwn(AL, o.al || '') ? o.al : undefined); else if (k === 'tema' && +o.y > 1900 && $('#tema').value !== AREAL) await rejs($('#tema').value, +o.y);
      if (strPaa !== !!o.s) strSkift(!!o.s); if (o.tz) await tidSkift(true); if (['dag', 'uge', 'maaned'].includes(o.u)) { uroSkift(true); uro.per = o.u; $('#uper').value = o.u; uHent('s'); }
      if (o.r !== undefined) opdagelser(/^\d+$/.test(o.r) && REJSER[+o.r] ? +o.r : undefined);
      if (o.w) { const [f, t] = o.w.split(','); vejrSkift(true); if (Object.hasOwn(WF, f)) wk.felt = f; const n = Math.round((+t - Date.now() / 1000) / 10800); if (n > 0 && n <= 40) wGaa(n); wPanel(); }
    } catch (e) { console.warn(e); } finally { laas = false; }
  }
  function linkUdsnit(o) { const [a, b, k] = (o.m || '').split(',').map(Number); if (Math.abs(a) <= 180 && Math.abs(b) <= 90 && k > 0) Kort.til(a, b, Math.max(1, Math.min(220, k)), true); }

  function kortNavn() {                      // forslag til overskrift
    const d = $('#del').value ? AtlasSprog.tekst($('#del').value) : '', s = Kort.v.stil, t = $('#tema').value;
    if (visning === 'rejser' && opdValgt !== null) return REJSER[opdValgt].n + ', ' + REJSER[opdValgt].aar; if (wk && wk.d) return WF[wk.felt].n + ', ' + wT(wk.d.tid); if (hi) return AtlasSprog.tekst('Verden') + ' ' + aarT(hi.aar[hi.i]);
    const n = s === 'tema' ? t === ALLI ? aValgt ? AL[aValgt].n : AtlasSprog.tekst('Forsvarsalliancer') : D.def[t].n + (rejse ? ' ' + rejse.aar : '') : s === 'klima' ? KLASSISK[$('#kvalg').value].navn : uro ? AtlasSprog.tekst('Jordskælv og vulkaner') : strPaa ? AtlasSprog.tekst('Havstrømme') : '';
    return d && n ? d + ': ' + n : d || n || (valgt && L[valgt] ? L[valgt].n : AtlasSprog.tekst('Verden'));
  }
  function forklar() {                       // signaturforklaringen som [{t: overskrift, r: [[farve, tekst, form]], g: farveskala}]
    const u = [], f = $('#forklaring'), s = Kort.v.stil;
    if (!f.hidden && (s === 'tema' || s === 'klima')) {
      let r = $$('div,button', f).filter(e => $('i', e) && !$('div,button', e)); const v = r.filter(e => e.getAttribute('aria-pressed') === 'true'); if (v.length) r = v;
      u.push({ t: $('b', f).textContent, r: r.map(e => [getComputedStyle($('i', e)).backgroundColor, e.textContent.trim()]) });
    }
    if (wk && wk.d) { const F = WF[wk.felt]; u.push({ t: `${F.n} (${F.e})`, g: F.s.map(q => q[1]), fra: tal(F.s[0][0], 1), til: tal(F.s[F.s.length - 1][0], 1) }); }
    if (uro) { const r = []; if (uro.s) r.push(['#d0021b', AtlasSprog.tekst('Skælv den seneste time'), 'o'], ['#f5820b', AtlasSprog.tekst('Skælv det seneste døgn'), 'o'], ['#f7cf2e', AtlasSprog.tekst('Ældre skælv'), 'o']); if (uro.v) r.push(['#d0021b', AtlasSprog.tekst('Vulkan i udbrud eller uro'), 't'], ['#a8541c', AtlasSprog.tekst('Udbrud siden år 1900'), 't']); if (r.length) u.push({ t: AtlasSprog.tekst('Jordskælv og vulkaner'), r }); }
    if (strPaa) u.push({ t: AtlasSprog.tekst('Havstrømme'), r: [['#d2342a', AtlasSprog.tekst('Varm')], ['#1f63b8', AtlasSprog.tekst('Kold')]] });
    if (mVis().lande && Object.keys(mig.lande).length && (s === 'fysisk' || s === 'politisk')) u.push({ t: AtlasSprog.tekst('Mine steder'), r: [['#3f9d63', AtlasSprog.tekst('Besøgt')], ['#e8b53a', AtlasSprog.tekst('Vil gerne hen')]] });
    return u;
  }
  function kortKilder() {
    const s = Kort.v.stil, t = $('#tema').value, k = ['Natural Earth']; if (niv && Kort.lag.byer) k.push('GeoNames (CC BY 4.0)');
    if (hi) k.unshift('Historical Basemaps, André Ourednik (GPL 3.0)'); else if (s === 'fysisk') k.push('NASA'); else if (s === 'klima') k.unshift($('#kvalg').value === 'plante' ? 'RESOLVE Ecoregions 2017 (CC BY 4.0)' : 'Köppen-Geiger, Rubel et al. 2017');
    else if (s === 'tema') k.unshift(t === ALLI ? AtlasSprog.tekst('Forsvarsalliancer') + ' ' + AtlasSprog.tekst(ALLIANCER.kontrolleret) : rejse ? AtlasSprog.tekst('Verdensbanken') + ' (CC BY 4.0), ' + rejse.aar : (kildeK(t) + ', ' + aarSpan(Object.values(D.tal[t] || {}))).replace(/, $/, ''));
    if (wk) k.push('NOAA GFS, PacIOOS'); if (uro) k.push('USGS', 'Smithsonian GVP', 'NASA EONET'); if (tzLag) k.push('Timezone Boundary Builder, OpenStreetMap (ODbL)'); if (Kort.lag.arv) k.push('UNESCO, Wikidata'); return [...new Set(k)].join(' · ');
  }
  function billedLav(titel, medForkl) {
    Kort.tegnNu(); const a = Kort.lerred, f = a.width / a.clientWidth, W = a.clientWidth, H0 = a.clientHeight;
    const halv = Kort.v.globus ? H0 : 1.3173 * Kort.skala() + 14, H = Math.min(H0, Math.round(2 * halv)), fra = (H0 - H) / 2;   // tomt papir over og under verdenskortet skæres væk
    const S = '"Segoe UI",system-ui,sans-serif', u = document.createElement('canvas'), g = u.getContext('2d'), top = titel ? 52 : 0, M = 16;
    const op = [], skrift = (t, x, y, font, farve = '#23292f') => op.push(() => { g.font = font; g.fillStyle = farve; g.fillText(t, x, y); }), maal = (t, font) => { g.font = font; return g.measureText(t).width; };
    let y = 24;                              // bunden lægges først ud, så højden kendes, og tegnes bagefter
    if (medForkl) for (const o of forklar()) {
      let x = M; const F = `13px ${S}`; skrift(o.t, x, y, `700 13px ${S}`); x += maal(o.t, `700 13px ${S}`) + 16; if (x > W * .45) { x = M; y += 21; }
      if (o.g) { const x0 = x, y0 = y, b = Math.min(240, W - M - x - 90), p = maal(o.fra, F) + 7; skrift(o.fra, x0, y0, F); op.push(() => { const q = g.createLinearGradient(x0 + p, 0, x0 + p + b, 0); o.g.forEach((c, i) => q.addColorStop(i / (o.g.length - 1), c)); g.fillStyle = q; g.fillRect(x0 + p, y0 - 11, b, 13); }); skrift(o.til, x0 + p + b + 7, y0, F); }
      else for (const [c, t, form] of o.r) { const b = 24 + maal(t, F) + 16; if (x + b - 16 > W - M && x > M) { x = M; y += 21; } const x0 = x, y0 = y; op.push(() => { g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); if (form === 'o') g.arc(x0 + 9, y0 - 4.5, 6, 0, 7); else if (form === 't') { g.moveTo(x0 + 9, y0 - 11); g.lineTo(x0 + 16, y0 + 1); g.lineTo(x0 + 2, y0 + 1); g.closePath(); } else g.rect(x0, y0 - 11, 18, 12); g.fill(); g.stroke(); }); skrift(t, x0 + 24, y0, F); x += b; }
      y += 27;
    }
    const mst = $('#maalestok'), bar = mst.style.visibility === 'hidden' ? 0 : parseFloat($('i', mst).style.width) || 0, bt = $('b', mst).textContent, y1 = y; let hoj = W - M;
    if (bar) { const b = bar + 8 + maal(bt, `12px ${S}`), x0 = W - M - b; hoj = x0 - 24; op.push(() => { g.strokeStyle = '#23292f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y1 - 8); g.lineTo(x0, y1); g.lineTo(x0 + bar, y1); g.lineTo(x0 + bar, y1 - 8); g.stroke(); }); skrift(bt, x0 + bar + 8, y1, `12px ${S}`); }
    let l = ''; const F2 = `12px ${S}`, linje = () => { skrift(l, M, y, F2, '#4d5963'); y += 17; }; for (const o of (AtlasSprog.tekst('Kilder:') + ' ' + kortKilder()).split(' ')) { if (l && maal(l + ' ' + o, F2) > (y < y1 + 8 ? hoj : W - M) - M) { linje(); l = o; } else l += (l ? ' ' : '') + o; } linje();
    skrift(`Atlas, © Rasmus Andersen · ${dato(Date.now() / 1000)}`, M, y, F2, '#4d5963'); y += 12;
    u.width = a.width; u.height = Math.round((top + H + y) * f); g.scale(f, f); g.fillStyle = '#fff'; g.fillRect(0, 0, W, top + H + y);
    if (titel) { let z = 25; while (z > 13 && maal(titel, `700 ${z}px Georgia,serif`) > W - 2 * M) z--; g.font = `700 ${z}px Georgia,serif`; g.fillStyle = '#1e4678'; g.fillText(titel, M, 34); }
    const ud = q => { const k = q.height / H0; g.drawImage(q, 0, fra * k, q.width, H * k, 0, top, W, H); }; ud(a); if (wk && wk.vind) ud(Kort.vindLaerred); g.strokeStyle = '#c6ced6'; g.lineWidth = 1; g.strokeRect(.5, top + .5, W - 1, H - 1); g.translate(0, top + H); op.forEach(q => q()); return u;
  }
  function delVindue() {
    if (!D) return; const link = linkLav(), lokal = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1)/.test(location.hostname) || !location.hostname.includes('.');
    vindue(AtlasSprog.skabelon`<div class="dbund del"><h2>Del eller gem kortet</h2><h3>Link til dette kort</h3><div class="dellink"><input id="dl" readonly value="${esc(link)}" aria-label="Link til dette kort"><button class="knap h" id="dk">Kopiér link</button></div><p class="under" style="margin-top:6px">Linket husker korttype, udsnit, årstal og lag. Mine steder kommer ikke med.${lokal ? AtlasSprog.tekst(' Det virker kun for dem, der kan åbne din server på dit eget netværk.') : ''}</p>
      <h3>Gem som billede</h3><div class="felter"><input id="dt" maxlength="90" value="${esc(kortNavn())}" placeholder="Titel (kan udelades)" aria-label="Titel (kan udelades)"></div><div class="flueben"><label><input type="checkbox" id="df" checked>Signaturforklaring</label></div><img id="dp" alt="Sådan bliver billedet"><div class="knapper"><button class="knap h" id="dg">Gem billede</button></div></div>`);
    const lav = () => billedLav($('#dt').value.trim(), $('#df').checked), vis1 = () => { if (!$('#dp')) return; const a = lav(), c = document.createElement('canvas'); c.width = Math.min(1100, a.width); c.height = Math.round(a.height * c.width / a.width); c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); $('#dp').src = c.toDataURL('image/jpeg', .85); }; let ur1 = 0;
    $('#df').closest('.flueben').hidden = !forklar().length; vis1(); $('#df').onchange = vis1; $('#dt').oninput = () => { clearTimeout(ur1); ur1 = setTimeout(vis1, 250); };
    $('#dk').onclick = async e => { const i = $('#dl'); try { await navigator.clipboard.writeText(link); } catch { i.focus(); i.select(); document.execCommand('copy'); } e.target.textContent = AtlasSprog.tekst('Kopieret'); };
    $('#dg').onclick = () => { const n = $('#dt').value.trim().toLowerCase().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, ''); lav().toBlob(b => { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = AtlasSprog.tekst('atlas-kort') + (n ? '-' + n : '') + '.png'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); }); };
  }
  $('#gem').onclick = $('#del1').onclick = delVindue;
  Object.assign(Kort.h, {
    klikRejse, klikLand: (k, g) => visning === 'rejser' ? null : hi ? (() => { const f = g && k && hi.fs && hVed(hi.fs, g); if (f) { hi.g = g; Kort.maerk(null); rige(f.properties.n, false); } else if (k) hSted(g); else if (visning !== 'hist') { hi.valgt = null; Kort.maerk(null); hTilKort(); hPanel(); } })() : tzLag && g ? zone(g, k) : k && g && Kort.v.stil === 'klima' ? zKlik(g) : k ? land(k, false) : ['land', 'klima'].includes(visning) && luk(), klikStroem: i => strPanel(i), klikSted: i => sted(i, false), klikArv: i => visArv(i, false), klikHer: g => her(g), klikMin: l => mSted(l[0].id), klikUro: (t, q) => t === 's' ? skaelv(q.id, false) : vulkan(q.nr, false),
    hover(l, i, p, a, u, mi, st, rj) {
      const s = $('#skilt'); if (l) $('#pos').textContent = posT(...l.g); if (!p || !D) { s.hidden = true; return; }
      const q = i !== null && i !== undefined ? S[i] : null; let t = '';
      if (mi) t = mi.length > 1 ? AtlasSprog.skabelon`${mi.length} af mine steder<small>Klik for at zoome ind</small>` : esc(mi[0].n) + AtlasSprog.skabelon`<small>${esc([MA[mi[0].art][0], datoT(mi[0].dato)].filter(Boolean).join(', '))}</small>`; else if (u) t = u[3] === 's' ? AtlasSprog.skabelon`Styrke ${tal(u[4].m, 1)}<small>${esc(stedDa(u[4].s))}, ${siden(u[4].t)}</small>` : esc(u[4].n) + AtlasSprog.skabelon`<small>${u[4].akt ? AtlasSprog.tekst('Aktiv vulkan') : AtlasSprog.tekst('Vulkan, seneste kendte udbrud:') + ' ' + uAar(u[4]).toLowerCase()}</small>`; else if (a !== null && a !== undefined) t = esc(arvNavn(arv[a])) + AtlasSprog.html('<small>UNESCO’s verdensarv</small>'); else if (q) t = esc(stedN(q)) + AtlasSprog.skabelon`<small>${ART[q[0]]}${q[0] === 'b' ? ' – ' + AtlasSprog.tekst('klik for vejr og klima') : ''}</small>`; else if (rj) { const r = REJSER[rj.nr]; t = rj.stop ? (q => esc(q.g[2]) + (q.g[3] ? AtlasSprog.skabelon`<small>${esc(q.g[3])}</small>` : ''))(Kort.rute(r).stop[rj.stop - 1]) : esc(r.n) + AtlasSprog.skabelon`<small>${esc(r.aar)}</small>`; } else if (st !== null && st !== undefined && Kort.lag) { const r = KLASSISK.STROEM[st]; t = esc(r[0]) + AtlasSprog.skabelon`<small>${r[1] === 'v' ? AtlasSprog.tekst('Varm') : AtlasSprog.tekst('Kold')} havstrøm</small>`; } else if (hi && hi.fs && l && l.k) { const f = hi.fs.filter(e => Kort.indeni(e, l.g)).sort((a, b) => a.r - b.r)[0]; if (f) t = esc(hNavn(f.properties.n)) + (f.properties.s !== f.properties.n ? AtlasSprog.skabelon`<small>Hører under ${esc(hNavn(f.properties.s))}</small>` : '') + AtlasSprog.skabelon`<small>I dag: ${esc(L[l.k].n)}</small>`; } else if (l && l.k) { const alli = Kort.v.stil === 'tema' && $('#tema').value === ALLI, k = $('#tema').value, rv = rejse && rejsV(l.k), v = alli ? null : rejse ? rv && rv[0] : vaerdi(k, l.k); t = esc(L[l.k].n) + (Kort.v.stil === 'klima' && zKort.im ? (n => n < 0 ? '' : AtlasSprog.skabelon`<small>${esc(KLASSISK[zKort.v].zoner[n][0])}</small>`)(zNr(zKort.v)[Kort.zoneNr(zKort.im, l.g)]) : '') + (alli ? aFor(l.k).map(id => AtlasSprog.skabelon`<small>${esc(AL[id].kort)}</small>`).join('') || AtlasSprog.html('<small>Ikke med i de viste alliancer</small>') : Kort.v.stil === 'tema' ? AtlasSprog.skabelon`<small>${v === null ? AtlasSprog.tekst('Ingen tal') : esc(fmt(k, v, true)) + (rv ? I + rv[1] : D.tal[k] && D.tal[k][l.k] && D.tal[k][l.k][1] ? ` (${D.tal[k][l.k][1]})` : '')}</small>` : '') + (wk && wk.d ? AtlasSprog.skabelon`<small>${tal(Kort.vejrVed(wk.d.temp, l.g))} °C, vind ${tal(Kort.vejrVed(wk.d.vind, l.g))} m/s, ${(r => r >= .1 ? AtlasSprog.saetning`nedbør ${tal(r, 1)} mm/t` : AtlasSprog.tekst('tørvejr'))(Kort.vejrVed(wk.d.regn, l.g))}</small>` : '') + (tzLag ? (z => z ? AtlasSprog.skabelon`<small>Klokken ${kl(z)}, ${forskel(z)}</small>` : '')(tzVedPunkt(l.g)) : ''); }
      if (!t && wk && wk.d && l && l.g) t = AtlasSprog.skabelon`På havet<small>${tal(Kort.vejrVed(wk.d.temp, l.g))} °C, vind ${tal(Kort.vejrVed(wk.d.vind, l.g))} m/s, lufttryk ${tal(Kort.vejrVed(wk.d.tryk, l.g))} hPa</small>`;
      s.hidden = !t; if (t) { s.innerHTML = t; const w = Kort.lerred.clientWidth; s.style.left = Math.min(p[0] + 14, w - s.offsetWidth - 6) + 'px'; s.style.top = Math.max(4, p[1] + (p[1] > 80 ? -s.offsetHeight - 10 : 18)) + 'px'; }
    },
    flyt(v, s) { const km = 6371 / s * 110, p = Math.pow(10, Math.floor(Math.log10(km))), r = [5, 2, 1].find(q => q * p <= km) * p; $('#maalestok i').style.width = r / 6371 * s + 'px'; $('#maalestok b').textContent = tal(r, 1) + ' km'; $('#maalestok').style.visibility = v.k < 1.6 && !v.globus ? 'hidden' : ''; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'F1') { e.preventDefault(); return hjaelp(); } if (!D || vin.open) return; const i = e.target.matches('input:not([type=checkbox]),select,textarea');
    if (e.key === 'Escape') { if (maaler) return maal(false); if (herTil) return herSkift(false); if (rejse) return rejsSkift(); if (wk && visning !== 'vejr' && panel.hidden) return vejrSkift(false); if (!i) luk(); return; } if (i || e.altKey) return;
    if (e.ctrlKey || e.metaKey) { if (e.key.toLowerCase() === 'f') { e.preventDefault(); sf.focus(); sf.select(); } else if (e.key.toLowerCase() === 's') { e.preventDefault(); delVindue(); } return; }
    const k = e.key.toLowerCase(), t = { r: () => rangliste(), k: VIS.sammen, n: register, t: () => dagens(), d: () => maal(), g: () => globus(!Kort.v.globus), j: rejsSkift, h: () => stil(hi ? 'fysisk' : 'historisk'), m: () => dag(), v: () => uroSkift(), w: () => vejrSkift(), x: () => herSkift(), e: () => visning === 'mine' ? luk() : minePanel(), z: () => tidSkift(), c: () => stil(Kort.v.stil === 'klima' ? 'fysisk' : 'klima'), o: () => strSkift(), b: () => tavle(), f: () => flagtavle(), u: () => visning === 'rejser' ? luk() : opdagelser(), l: () => valgt && Kort.tilLand(valgt), 0: hele, home: hele, backspace: () => Kort.maalFjern(), s: () => sf.focus(), p: delVindue }[k];
    if (t) { e.preventDefault(); t(); } else if (/^[1-8]$/.test(k)) verdensdel(Object.keys(DELE)[k - 1]);
  });

  // ================================================= start uden server
  // Seneste svar gemmes i browseren. Mangler det, bruges grundtallene fra kortmaterialet.
  const startGem = d => { try { localStorage.atlasStart = JSON.stringify({ v: window.VERSION, t: Math.round(Date.now() / 1000), d }); } catch {} };
  function startUden() {
    let g = null; try { g = JSON.parse(localStorage.atlasStart || 'null'); } catch {}
    const ok = g && g.v === window.VERSION && g.d && g.d.def && g.d.tal; return { ...(ok ? g.d : Regn.grunddata(L)), version: window.VERSION, uden: ok ? g.t : 1 };
  }
  async function startNaa(d) {               // serveren svarer igen
    if (!D.uden) return; startGem(d); D = AtlasSprog.stat(d); arv = await api('arv').catch(() => []); Kort.arv(arv); bygRegister(); const t = $('#tema').value; temaListe(t); if (Kort.v.stil === 'tema') stil('tema'); rolig();
    if (visning === 'data') data(); else if (visning === 'land' && valgt && ind.scrollTop < 60) land(valgt, false); opdater(false);
  }
  const startProev = () => api('start').then(startNaa);
  function startIgen() { const u = setInterval(() => { if (!D.uden) return clearInterval(u); if (!document.hidden) startProev().catch(() => {}); }, 30000); addEventListener('online', () => { if (D.uden) startProev().catch(() => {}); }); }

  // ================================================= start
  (async () => {
    try {
      const svar = api('start'); svar.catch(() => {}); const k = await Kort.hent(); L = k.lande; S = k.steder;
      // Kortet skal kunne bruges, selv om serveren er langsom eller ikke svarer.
      const d = await Promise.race([svar.catch(() => null), new Promise(r => setTimeout(r, 5000, null))]);
      if (d) startGem(d); D = AtlasSprog.stat(d || startUden()); arv = d ? await api('arv').catch(() => []) : []; Kort.arv(arv); bygRegister(); if (!d) { svar.then(startNaa).catch(() => {}); startIgen(); }
      $('#kvalg').value = husk.klima === 'plante' ? 'plante' : 'klima'; if (husk.stroem) { strPaa = true; $('#stroem').setAttribute('aria-pressed', true); Kort.stroem({ l: KLASSISK.STROEM, valgt: null }); } temaListe(husk.tema); $('#del').innerHTML = AtlasSprog.html('<option value="">Hele verden</option>') + Object.keys(DELE).map(q => AtlasSprog.skabelon`<option value="${esc(q)}">${esc(AtlasSprog.tekst(q))}</option>`).join('');
      globus(!!husk.globus); if (Kort.lag.dag) dag(true); stil(husk.stil === 'historisk' ? 'fysisk' : husk.stil || 'fysisk'); rolig();
      mKlar().catch(() => {}); const klar = byer(niv); if (/^#(sted=|.*&n=)/.test(location.hash)) await klar;
      const [h, valg] = linkLaes(); let m; if (valg) await linkBrug(valg);
      if ((m = /^land=(\w{3})$/.exec(h)) && L[m[1]]) land(m[1], !valg); else if (m = /^sted=(.*),([-\d.]+),([-\d.]+)$/.exec(h)) { const q = S.find(q => q[1] === m[1] && q[2] === +m[2] && q[3] === +m[3]); if (q) sted(q.i, !valg); } else if ((m = /^her=([-\d.]+),([-\d.]+)$/.exec(h)) && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) her([+m[2], +m[1]], valg ? 0 : 7); else if (!valg) { if (husk.del) verdensdel(husk.del); if (husk.dagens !== false) dagens(); }
      if (valg) linkUdsnit(valg); addEventListener('hashchange', () => location.reload()); if (D.uden) rolig(); else opdater(false);
    } catch (e) { vis('fejl', AtlasSprog.skabelon`<h2>Atlas kunne ikke starte</h2><div class="besked">${esc(e.message)}</div><p>Åbn <a href="tjek.php">tjek.php</a> for at se, om serveren mangler noget.</p>`); }
  })();
})();
