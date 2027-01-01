// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Senest besøgte opslag og menuens grupper
'use strict';

// ================================================= senest besøgte
// Gemmes som [adresse, navn, tidspunkt] i brugerens egen browser, nyeste først
function senestHusk(h, n) { if (quizIGang()) return; const a = husk.senest || []; gem('senest', [[h, n, Math.round(Date.now() / 1000)], ...a.filter(q => q[0] !== h)].slice(0, 40)); }
const hashSted = h => { const m = /^sted=(.*),([-\d.]+),([-\d.]+)$/.exec(h); return m && [m, S.find(q => q[1] === m[1] && q[2] === +m[2] && q[3] === +m[3])]; };
function senestListe() {                   // navnene slås op igen, så de følger sproget
  return (Array.isArray(husk.senest) ? husk.senest : []).filter(q => Array.isArray(q) && typeof q[0] === 'string').map(([h, n, t]) => {
    const [slags, id] = [h.split('=')[0], h.slice(h.indexOf('=') + 1)]; n = String(n);
    if (slags === 'land') return L[id] ? { h, t, n: L[id].n, art: AtlasSprog.tekst('Land'), l: '' } : null;
    if (slags === 'sted') { const m = hashSted(h), q = m && m[1]; return q ? { h, t, n: stedN(q), art: ART[q[0]], l: L[q[4]] ? L[q[4]].n : '' } : { h, t, n, art: AtlasSprog.tekst('Sted'), l: '' }; }
    if (slags === 'arv') { const a = arv.find(q => String(q.whs) === id); return { h, t, n: a ? arvNavn(a) : n, art: AtlasSprog.tekst('Verdensarv'), l: '' }; }
    if (slags === 'park') { const a = parker.find(q => q.id === id); return { h, t, n: a ? parkNavn(a) : n, art: a ? parkSlags(a) : AtlasSprog.tekst('Nationalpark'), l: '' }; }
    if (slags === 'dyr') { const d = DYR.D.find(q => q.id === id); return d ? { h, t, n: d.n, art: AtlasSprog.tekst('Dyr'), l: '' } : null; }
    if (slags === 'ord') { const o = OID.get(id); return o ? { h, t, n: o.n, art: AtlasSprog.tekst('Fagordbog'), l: '' } : null; }
    return slags === 'her' ? { h, t, n, art: AtlasSprog.tekst('Position'), l: '' } : null;
  }).filter(Boolean);
}
function aabnHash(h, flyv = true) {        // åbner et opslag ud fra adressen; bruges også, når atlasset starter med et link
  let m; if ((m = /^land=(\w{3})$/.exec(h)) && L[m[1]]) { land(m[1], flyv); return true; }
  if (m = hashSted(h)) { if (m[1]) sted(m[1].i, flyv); else her([+m[0][2], +m[0][3]], flyv ? 12 : 0, m[0][1]); return true; }
  if ((m = /^her=([-\d.]+),([-\d.]+)$/.exec(h)) && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) { her([+m[2], +m[1]], flyv ? 7 : 0); return true; }
  if ((m = /^arv=(\w+)$/.exec(h))) { const i = arv.findIndex(q => String(q.whs) === m[1]); if (i >= 0) { visArv(i, flyv); return true; } }
  if ((m = /^park=([\w-]+)$/.exec(h))) return parkAabn(m[1], flyv);
  if ((m = /^dyr=([a-z]+)$/.exec(h)) && DYR.D.some(d => d.id === m[1])) { dyreliv(m[1]); return true; } if ((m = /^kultur(?:=([A-Z0-9.]+))?$/.exec(h))) { m[1] && KTEKST[m[1]] ? kulturTal(m[1], !rejse || rejse.k !== m[1]) : kultur(); return true; } if ((m = /^pyramide(?:=(\w{3}))?$/.exec(h))) { pyramide(m[1]); return true; } if ((m = /^storbyer(?:=(\d{4}))?$/.exec(h))) { storbyer(m[1] ? +m[1] : null, null, flyv); return true; }
  if ((m = /^religion(?:=(\w))?$/.exec(h))) { religion(m[1] || ''); return true; } if ((m = /^tro=(\w{3})$/.exec(h)) && L[m[1]]) { relV = ''; $('#tema').value = RELI; stil('tema', RELI); relLand(m[1]); return true; }
  if ((m = /^sprogfamilie(?:=([a-z]+))?$/.exec(h))) { sprogfam(Math.max(0, SPG.findIndex(q => q && q.k === m[1]))); return true; } if ((m = /^sprog=([a-z0-9]{8})$/.exec(h))) { const c = m[1]; sprHent().then(() => { const i = sprD.s.findIndex(q => q && q.kode === c); sprG = 0; i > 0 ? sprogVis(i, null, flyv) : sprogfam(0); }).catch(() => sprogfam(0)); return true; }
  if ((m = /^storby=(.+)$/.exec(h))) { const n = m[1]; stbHent().then(d => { const b = d.b.find(q => q.da === n); storbyer(null, b ? b.i : null, flyv); }).catch(() => storbyer()); return true; } if (h === 'ordbog') { ordbog(); return true; } if ((m = /^ord=([a-z]+)$/.exec(h)) && OID.has(m[1])) { begreb(m[1], flyv); return true; } return false;
}
function senest() {
  const a = senestListe(), dag1 = t => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t * 1000).setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? AtlasSprog.tekst('I dag') : d === 1 ? AtlasSprog.tekst('I går') : dato(t); }; let sidst = '';
  vis('senest', AtlasSprog.skabelon`<h2>Senest besøgte</h2>${a.length ? a.map((q, i) => { const d = dag1(q.t), h = d === sidst ? '' : AtlasSprog.skabelon`${i ? AtlasSprog.html('</div>') : ''}<h3>${d}</h3><div class="liste">`; sidst = d; return AtlasSprog.skabelon`${h}<button class="rk" data-h="${i}"><span>${esc(q.n)}</span><small>${esc([q.art, q.l].filter(Boolean).join(', '))}</small></button>`; }).join('') + AtlasSprog.html('</div><div class="knapper"><button class="knap" id="snslet">Ryd listen</button></div>') : AtlasSprog.html('<p>Her kommer de lande, byer og steder, du slår op.</p>')}<p class="under">Listen gemmes kun i din egen browser. Du kan også klikke i det tomme søgefelt for at se de seneste.</p>`);
  $$('[data-h]', ind).forEach(b => b.onclick = () => aabnHash(a[+b.dataset.h].h)); if ($('#snslet')) $('#snslet').onclick = () => { gem('senest', []); senest(); };
}

// ================================================= menuens grupper
let menuAaben = null;
function menuLuk(fokus) { if (!menuAaben) return; const [k, u] = menuAaben; menuAaben = null; u.hidden = true; k.setAttribute('aria-expanded', false); if (fokus) k.focus(); }
function menuAabn(k, fokus) {
  const u = k.nextElementSibling, var1 = menuAaben && menuAaben[0] === k; menuLuk(); if (var1 && !fokus) return; u.hidden = false; k.setAttribute('aria-expanded', true); menuAaben = [k, u];
  const r = k.getBoundingClientRect(); u.style.top = r.bottom + 4 + 'px'; u.style.left = Math.max(8, Math.min(r.left, innerWidth - u.offsetWidth - 8)) + 'px'; if (fokus) $('button', u).focus();
}
$('#menu').addEventListener('click', e => { const k = e.target.closest('.mk'); if (k) menuAabn(k); else if (e.target.closest('[data-vis]')) menuLuk(); });
$('#menu').addEventListener('keydown', e => {
  const k = e.target.closest('.mk'); if (k && e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); return menuAabn(k, true); } if (!menuAaben) return; const b = $$('button,a', menuAaben[1]), i = b.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); menuLuk(true); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); }
});
document.addEventListener('pointerdown', e => { if (menuAaben && !e.target.closest('#menu')) menuLuk(); }, true); addEventListener('resize', () => menuLuk()); $('#menu').addEventListener('scroll', () => menuLuk());
$('#menu').addEventListener('focusout', e => { if (menuAaben && e.relatedTarget && !e.relatedTarget.closest('.mg')) menuLuk(); });
// Tallet ved Lag viser, hvor mange kortlag der er slået til
const lagTal = () => { const n = $$('#lagvis .kn[aria-pressed=true]').length, b = $('#lagtal'); b.hidden = !n; b.textContent = n; }; new MutationObserver(lagTal).observe($('#lagvis'), { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
