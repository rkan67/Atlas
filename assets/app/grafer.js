// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Grafer, klimadiagram og byggesten til opslag: vejr og Wikipedia
'use strict';

// ================================================= grafer
const pTrin = (s, n) => { const r = s / n, p = Math.pow(10, Math.floor(Math.log10(r || 1))), f = r / p; return (f > 5 ? 10 : f > 2 ? 5 : f > 1 ? 2 : 1) * p; };
// Samme tal som i grafen, til skærmlæsere og til at kopiere
const grafTabel = (hoved, raekker) => AtlasSprog.skabelon`<details class="somtabel"><summary>Vis som tabel</summary><table class="tal"><tr>${hoved.map((h, i) => AtlasSprog.skabelon`<th scope="col"${i ? ' class="r"' : ''}>${esc(h)}</th>`).join('')}</tr>${raekker.map(r => AtlasSprog.skabelon`<tr>${r.map((c, i) => AtlasSprog.skabelon`<td${i ? ' class="r"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></details>`;
function graf(el, serier, k) {            // serier: [{n, f, p: [[år, værdi]]}]
  const alle = serier.flatMap(s => s.p); if (alle.length < 2) { el.innerHTML = AtlasSprog.html('<p class="vent">Der er ingen udvikling at vise for dette tal.</p>'); return; }
  const B = 370, H = 190, v = 52, t = 22, b = 24, x0 = Math.min(...alle.map(p => p[0])), x1 = Math.max(...alle.map(p => p[0]));
  let y0 = Math.min(...alle.map(p => p[1])), y1 = Math.max(...alle.map(p => p[1])); if (y0 > 0 && y0 < y1 * .55) y0 = 0; if (y0 === y1) { y0 -= 1; y1 += 1; }
  const tr = pTrin(y1 - y0, 4); y0 = Math.floor(y0 / tr) * tr; y1 = Math.ceil(y1 / tr) * tr;
  const X = a => v + (a - x0) / (x1 - x0) * (B - v - 8), Y = a => H - b - (a - y0) / (y1 - y0) * (H - b - t);
  let g = ''; for (let a = y0; a <= y1 + tr / 2; a += tr) g += AtlasSprog.skabelon`<line x1="${v}" x2="${B - 8}" y1="${Y(a)}" y2="${Y(a)}" stroke="#e3e8ec"/><text x="${v - 6}" y="${Y(a) + 4}" text-anchor="end">${Math.abs(a) >= 1e6 ? mia(a) : tal(a, tr < 1 ? 1 : 0)}</text>`;
  const at = pTrin(x1 - x0, 5); for (let a = Math.ceil(x0 / at) * at; a <= x1; a += at) g += AtlasSprog.skabelon`<text x="${X(a)}" y="${H - 6}" text-anchor="middle">${a}</text>`;
  for (const s of serier) g += AtlasSprog.skabelon`<path d="M${s.p.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${s.f}" stroke-width="2.2" stroke-linejoin="round"/>`;
  el.innerHTML = AtlasSprog.skabelon`<svg class="graf" viewBox="0 0 ${B} ${H}" role="img" aria-label="${esc(D.def[k].n)} fra ${x0} til ${x1}">${g}<text class="v" x="${v}" y="13" style="font-weight:600"></text><g class="m"></g></svg>` + grafTabel([AtlasSprog.tekst('År'), ...serier.map(s => serier.length > 1 ? s.n : D.def[k].n)], [...new Set(alle.map(p => p[0]))].sort((a, b) => b - a).map(a => [a, ...serier.map(s => { const p = s.p.find(q => q[0] === a); return p ? fmt(k, p[1]) : '–'; })]));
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
  el.innerHTML = AtlasSprog.skabelon`<svg class="graf" viewBox="0 0 ${B} ${H}" role="img" aria-label="Klimadiagram">${g}<text x="4" y="12">°C</text><text x="${B - 26}" y="12">mm</text><text class="v" x="${B / 2}" y="12" text-anchor="middle" style="font-weight:600">${std}</text></svg><p class="kilde" style="margin-top:4px">Gennemsnit ${d.fra}–${d.til}. Rød kurve er middeltemperatur, blå søjler er nedbør.</p>` + grafTabel([AtlasSprog.tekst('Måned'), AtlasSprog.tekst('Nat °C'), AtlasSprog.tekst('Dag °C'), AtlasSprog.tekst('Nedbør mm')], m.map((q, i) => [new Date(2024, i, 15).toLocaleDateString(AtlasSprog.locale, { month: 'long' }), tal(q[1], 1), tal(q[0], 1), tal(q[2])]));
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
const SPN = i => esc(AtlasSprog.tekst({ da: 'dansk', en: 'engelsk' }[i] || i));
const webAdr = u => /^https?:\/\//i.test(u) ? u : '';       // et link fra en kilde må kun føre til en hjemmeside
const wikiHtml = w => w.tekst ? AtlasSprog.skabelon`<h3>Kort fortalt</h3>${w.billede ? AtlasSprog.skabelon`<img class="billede" src="${esc(w.billede)}" alt="" referrerpolicy="no-referrer">` : ''}<p class="tekst"${w.sprog === 'en' ? ' lang="en"' : ' lang="da"'}>${esc(w.tekst)}</p><a class="knap" href="${esc(webAdr(w.url))}" target="_blank" rel="noopener">Læs mere på Wikipedia${w.sprog && w.sprog !== AtlasSprog.id ? ' (' + SPN(w.sprog) + ')' : ''}</a><p class="kilde">Tekst: Wikipedia, CC BY-SA 4.0</p>` : '';
const fyld = (id, mit, lover, html, stille) => lover.then(d => { const e = $('#' + id); if (mit === nr && e) { const h = html(d, e); if (typeof h === 'string') e.innerHTML = h; } }).catch(f => { const e = $('#' + id); if (mit === nr && e) e.innerHTML = stille ? '' : AtlasSprog.skabelon`<p class="vent">Kunne ikke hentes: ${esc(f.message)}</p>`; });
const ur = z => { try { return new Date().toLocaleTimeString(AtlasSprog.locale, { hour: '2-digit', minute: '2-digit', timeZone: z }) + ', ' + new Date().toLocaleDateString(AtlasSprog.locale, { weekday: 'long', timeZone: z }); } catch { return ''; } };
setInterval(() => $$('[data-ur]').forEach(e => e.textContent = ur(e.dataset.ur)), 10000);
