// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Dag og nat, tidszoner
'use strict';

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
  const dn = dagN(z); return AtlasSprog.skabelon`<div class="ur"><div class="l1"><span>${esc(byN(n))}</span><small>${forskel(z)}</small><b>${kl(z)}</b><button class="fj" data-fjern="${i}" aria-label="Fjern ${esc(byN(n))}">×</button></div>${dn ? AtlasSprog.skabelon`<small>${dn}, ${lok(z).toLocaleDateString(AtlasSprog.locale, { weekday: 'long', timeZone: 'UTC' })}</small>` : ''}<button class="strip" data-strip aria-label="${kl(z)}, ${esc(byN(n))}. Piletaster ændrer tidspunktet">${c}<u style="left:${nu * 100}%"></u></button></div>`;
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
  $('#ture').onkeydown = e => {              // et kvarter ad gangen, som når man trykker på døgnet
    const t = e.target.closest('[data-strip]'), d = { ArrowLeft: -15, ArrowRight: 15 }[e.key]; if (!t || !d) return; e.preventDefault(); const i = $$('[data-strip]', ind).indexOf(t);
    tFlyt = (tFlyt || 0) + d; tidRaekker(); tidAendret(); const n = $$('[data-strip]', ind)[i]; if (n) n.focus();
  };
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
